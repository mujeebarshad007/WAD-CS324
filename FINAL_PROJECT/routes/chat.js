// routes/chat.js
// POST /api/chat -> the AI Repair Helper (chatbot)
//
// Flow:
//   1. read the user's message from the browser
//   2. load all workers from MongoDB
//   3. send the message + workers to Gemini, which picks the best workers
//   4. send the reply and the matching worker cards back to the browser
//   If Gemini fails, we use simple keyword matching so the user still gets an answer.

const express = require("express");
const Worker = require("../models/Worker");
const { connectToDatabase } = require("../db");
const { toPublicWorker, AREA_LABELS } = require("../helpers/labels");
const { findMatchingWorkers } = require("../helpers/matching");
const { askGeminiForJson } = require("../ai/gemini");
const { CHAT_SYSTEM_PROMPT, buildChatUserPrompt, CHAT_RESPONSE_SCHEMA } = require("../ai/prompts");

const router = express.Router();

// Keeps only the last few chat messages, with safe lengths
function cleanHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }
  return history.slice(-6).map((item) => ({
    role: item.role === "assistant" ? "assistant" : "user",
    text: String(item.text || "").slice(0, 500),
  }));
}

// Smaller worker objects for the prompt (Gemini does not need photos or phones)
function toPromptWorker(worker) {
  return {
    id: worker.id,
    name: worker.name,
    service: worker.serviceCategory,
    area: worker.areaCategory,
    experience: worker.experience,
    skills: worker.skills,
    languages: worker.languages,
    about: worker.about.slice(0, 200),
  };
}

// Asks Gemini to answer and choose workers
async function getAiAnswer(message, history, workers) {
  const userPrompt = buildChatUserPrompt(message, history, workers.map(toPromptWorker));
  const result = await askGeminiForJson(CHAT_SYSTEM_PROMPT, userPrompt, CHAT_RESPONSE_SCHEMA);

  // Safety check: keep only ids that really exist in our database
  const ids = Array.isArray(result.matchedWorkerIds) ? result.matchedWorkerIds : [];
  const matchedWorkers = [];
  ids.forEach((id) => {
    const worker = workers.find((item) => item.id === id);
    if (worker && !matchedWorkers.includes(worker) && matchedWorkers.length < 3) {
      matchedWorkers.push(worker);
    }
  });

  return {
    reply: String(result.reply || "Here is what I found."),
    service: result.service,
    area: result.area,
    workers: matchedWorkers,
    source: "ai",
  };
}

// Backup answer that uses keywords only (no AI)
function getKeywordAnswer(message, workers) {
  const match = findMatchingWorkers(message, workers);

  if (!match.service) {
    return {
      reply: "Tell me what needs repair, for example: \"My AC is not cooling in Multan\" or \"Bathroom tap is leaking in Lahore\".",
      service: "unknown",
      area: match.area || "unknown",
      workers: [],
      source: "fallback",
    };
  }

  const servicePhrases = { ac: "an AC technician", electrical: "an electrician", plumbing: "a plumber" };
  let reply = "It sounds like you need " + servicePhrases[match.service] + ".";
  if (match.area) {
    reply += " I looked for workers near " + AREA_LABELS[match.area] + " first.";
  }
  if (match.workers.length === 0) {
    reply += " Sorry, no worker for this service is listed yet.";
  } else {
    reply += " Here are the best matches from our directory.";
  }

  return {
    reply,
    service: match.service,
    area: match.area || "unknown",
    workers: match.workers,
    source: "fallback",
  };
}

router.post("/", async (req, res) => {
  const message = String((req.body && req.body.message) || "").trim();
  const history = cleanHistory(req.body && req.body.history);

  if (message === "") {
    return res.status(400).json({ error: "Please type a message." });
  }
  if (message.length > 1000) {
    return res.status(400).json({ error: "Message is too long (max 1000 characters)." });
  }

  // Step 1: load workers from the database
  let workers;
  try {
    await connectToDatabase();
    const workerDocs = await Worker.find().lean();
    workers = workerDocs.map(toPublicWorker);
  } catch (error) {
    console.error("Chat: database error:", error.message);
    return res.status(500).json({ error: "Could not reach the worker database. Please try again." });
  }

  // Step 2: ask Gemini; if anything goes wrong, use the keyword backup
  try {
    const answer = await getAiAnswer(message, history, workers);
    res.json(answer);
  } catch (error) {
    console.error("Chat: Gemini error, using keyword backup:", error.message);
    res.json(getKeywordAnswer(message, workers));
  }
});

module.exports = router;
