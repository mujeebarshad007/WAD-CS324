// tests/api.test.js
// Starts the Express server and checks the API answers correctly.
// Part 1 needs no keys. Part 2 (the real AI features) runs only when
// MONGODB_URI and GEMINI_API_KEY are in your .env file.

const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const app = require("../server");
const Worker = require("../models/Worker");

let server;
let baseUrl;

// Small helper: sends JSON to our API and returns { status, body }
async function postJson(path, data) {
  const response = await fetch(baseUrl + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return { status: response.status, body: await response.json() };
}

test.before(() => {
  // Port 0 = let the computer choose any free port
  server = app.listen(0);
  baseUrl = "http://localhost:" + server.address().port;
});

test.after(async () => {
  server.close();
  await mongoose.disconnect();
});

// ---------- Part 1: no keys needed ----------

test("health route works", async () => {
  const response = await fetch(baseUrl + "/api/health");
  const body = await response.json();
  assert.strictEqual(body.ok, true);
});

test("the website pages are served", async () => {
  const response = await fetch(baseUrl + "/pages/html/Find-worker.html");
  assert.strictEqual(response.status, 200);
});

test("creating a profile with missing fields is rejected", async () => {
  const result = await postJson("/api/workers", { name: "A" });
  assert.strictEqual(result.status, 400);
  assert.ok(result.body.errors.length >= 4);
});

test("chat rejects an empty message", async () => {
  const result = await postJson("/api/chat", { message: "   " });
  assert.strictEqual(result.status, 400);
});

test("voice profile rejects empty text", async () => {
  const result = await postJson("/api/voice-profile", { transcript: "" });
  assert.strictEqual(result.status, 400);
});

// ---------- Part 2: real database + Gemini ----------

const hasKeys = Boolean(process.env.MONGODB_URI && process.env.GEMINI_API_KEY);
const skipReason = hasKeys ? false : "add MONGODB_URI and GEMINI_API_KEY to .env to run this";

test("FEATURE: a new profile is saved and the chatbot suggests it", { skip: skipReason, timeout: 60000 }, async () => {
  // 1. Create a worker through the API (like the Create Profile form does)
  const created = await postJson("/api/workers", {
    name: "Test Window AC Expert",
    phone: "03009998877",
    serviceCategory: "ac",
    areaCategory: "i9",
    experience: 40,
    languages: "Urdu, English",
    skills: "Window AC repair, Window AC gas refilling",
    about: "Specialist in window AC repair in I-9 Islamabad.",
  });
  assert.strictEqual(created.status, 201, JSON.stringify(created.body));
  const newId = created.body.worker.id;

  try {
    // 2. It now appears in the worker list
    const listResponse = await fetch(baseUrl + "/api/workers");
    const list = await listResponse.json();
    assert.ok(list.workers.some((worker) => worker.id === newId), "new worker should be listed");

    // 3. Ask the chatbot for exactly this kind of repair
    const chat = await postJson("/api/chat", { message: "I need someone for window AC repair in I-9 Islamabad" });
    assert.strictEqual(chat.status, 200);
    console.log("   chatbot source:", chat.body.source, "| reply:", chat.body.reply);
    assert.ok(chat.body.reply.length > 0, "chatbot should reply");
    assert.ok(chat.body.workers.length > 0, "chatbot should suggest workers");
    assert.ok(chat.body.workers.every((worker) => worker.serviceCategory === "ac"), "only AC workers");
    assert.ok(chat.body.workers.some((worker) => worker.id === newId), "the new profile should be suggested");
    assert.strictEqual(chat.body.source, "ai", "Gemini should answer (source 'fallback' means Gemini failed: run npm run check)");
  } finally {
    // 4. Clean up: delete the test worker
    await Worker.deleteOne({ _id: newId });
  }
});

test("FEATURE: voice text becomes a filled profile", { skip: skipReason, timeout: 60000 }, async () => {
  const result = await postJson("/api/voice-profile", {
    transcript:
      "Assalam o alaikum, mera naam Kamran Ali hai. My number is zero three zero zero one two three four five six seven. I am a plumber in Lahore Johar Town for nine years. I fix pipe leaks and geysers. I speak Urdu and Punjabi.",
  });
  assert.strictEqual(result.status, 200);
  const profile = result.body.profile;
  console.log("   voice source:", result.body.source, "| profile:", JSON.stringify(profile));
  assert.strictEqual(profile.serviceCategory, "plumbing");
  assert.strictEqual(profile.areaCategory, "johar-town");
  assert.strictEqual(profile.phone, "03001234567");
  assert.strictEqual(profile.experience, 9);
  assert.strictEqual(result.body.source, "ai", "Gemini should answer (source 'fallback' means Gemini failed: run npm run check)");
});
