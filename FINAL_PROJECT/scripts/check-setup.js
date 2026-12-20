// scripts/check-setup.js
// Quick check that your .env keys work, BEFORE you open the website.
// Run it with:  npm run check
// It tells you exactly which part is broken (MongoDB or Gemini).

require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const Worker = require("../models/Worker");
const { connectToDatabase } = require("../db");
const { askGeminiForJson } = require("../ai/gemini");

async function checkMongo() {
  try {
    await connectToDatabase();
    const count = await Worker.countDocuments();
    console.log(`OK   MongoDB connected (${count} workers saved).`);
    if (count === 0) {
      console.log("     Tip: run \"npm run seed\" to add starter workers.");
    }
  } catch (error) {
    console.log("FAIL MongoDB:", error.message);
    console.log("     Check MONGODB_URI and Atlas Network Access (allow 0.0.0.0/0 for Vercel).");
    process.exitCode = 1;
  }
}

async function checkGemini() {
  try {
    const schema = { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] };
    const result = await askGeminiForJson("Reply with ok set to true.", "Health check", schema);
    console.log("OK   Gemini answered:", JSON.stringify(result));
  } catch (error) {
    console.log("FAIL Gemini:", error.message);
    console.log("     Check GEMINI_API_KEY, or set GEMINI_MODEL to a model your key can use.");
    process.exitCode = 1;
  }
}

async function main() {
  await checkMongo();
  await checkGemini();
  await mongoose.disconnect();
}

main();
