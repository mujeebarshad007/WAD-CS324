// ai/gemini.js
// One small function that sends a prompt to Google Gemini and returns JSON.
// Both AI features (chatbot and voice profile) use this function.

const { GoogleGenAI } = require("@google/genai");

// You can change the model in .env with GEMINI_MODEL, otherwise this one is used
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// Stop waiting for Gemini after 40 seconds, so the user is never stuck
const TIMEOUT_MS = 40000;

// systemPrompt = the rules for the AI (who it is, what it must do)
// userPrompt   = the actual data for this request
// schema       = the exact JSON shape we want back
async function askGeminiForJson(systemPrompt, userPrompt, schema) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing. Add it to your .env file.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      // Ask Gemini to answer ONLY in JSON that follows our schema
      responseMimeType: "application/json",
      responseJsonSchema: schema,
      temperature: 0.3, // low = more focused, less random answers
      abortSignal: AbortSignal.timeout(TIMEOUT_MS),
    },
  });

  // response.text is a JSON string, so we turn it into a JavaScript object
  return JSON.parse(response.text);
}

module.exports = { askGeminiForJson };
