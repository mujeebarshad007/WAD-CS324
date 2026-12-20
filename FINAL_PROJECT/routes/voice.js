// routes/voice.js
// POST /api/voice-profile -> Voice Profile Maker
//
// The browser turns the worker's speech into text (Web Speech API)
// and sends that text here. Gemini reads it and fills the profile fields.
// We DO NOT save anything here: the worker checks the form and presses
// "Create My Profile", which uses POST /api/workers.

const express = require("express");
const { askGeminiForJson } = require("../ai/gemini");
const { VOICE_SYSTEM_PROMPT, VOICE_RESPONSE_SCHEMA } = require("../ai/prompts");
const { extractProfileFromText } = require("../helpers/matching");
const { SERVICE_LABELS, AREA_LABELS } = require("../helpers/labels");

const router = express.Router();

// Makes sure Gemini's answer has safe values.
// Unknown values become null or empty so the form leaves them blank.
function cleanAiProfile(result) {
  const experience = Number(result.experience);
  return {
    name: String(result.name || "").trim() || null,
    phone: String(result.phone || "").replace(/[^0-9+]/g, "") || null,
    serviceCategory: SERVICE_LABELS[result.serviceCategory] ? result.serviceCategory : null,
    areaCategory: AREA_LABELS[result.areaCategory] ? result.areaCategory : null,
    experience: Number.isInteger(experience) && experience >= 0 && experience <= 60 ? experience : null,
    languages: Array.isArray(result.languages) ? result.languages.map(String) : [],
    skills: Array.isArray(result.skills) ? result.skills.map(String).slice(0, 5) : [],
    about: String(result.about || "").trim(),
  };
}

router.post("/", async (req, res) => {
  const transcript = String((req.body && req.body.transcript) || "").trim();

  if (transcript.length < 5) {
    return res.status(400).json({ error: "Please say or type a few sentences about your work first." });
  }
  if (transcript.length > 3000) {
    return res.status(400).json({ error: "The text is too long (max 3000 characters)." });
  }

  try {
    const result = await askGeminiForJson(VOICE_SYSTEM_PROMPT, transcript, VOICE_RESPONSE_SCHEMA);
    res.json({ profile: cleanAiProfile(result), source: "ai" });
  } catch (error) {
    console.error("Voice profile: Gemini error, using pattern backup:", error.message);
    res.json({ profile: extractProfileFromText(transcript), source: "fallback" });
  }
});

module.exports = router;
