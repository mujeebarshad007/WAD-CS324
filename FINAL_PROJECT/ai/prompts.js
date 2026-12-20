// ai/prompts.js
// All the prompts we send to Gemini are kept in this one file,
// so they are easy to read, change and copy into the README.

// ---------- 1. AI Repair Helper (chatbot) ----------

const CHAT_SYSTEM_PROMPT = `You are the WASEELA Repair Helper, a friendly assistant on a website that connects households in Pakistan with local AC technicians, electricians and plumbers.

Your job:
1. Understand the user's repair problem. They may write in English or Roman Urdu.
2. Give a short, safe tip (2-4 sentences). Never claim a sure diagnosis. For gas smell, sparks, burning smell or water near electricity, tell them to switch off power/gas and call a professional.
3. Decide the service: "ac", "electrical", "plumbing", or "unknown".
4. Decide the area if the user said one: "gulgasht" (Multan), "johar-town" (Lahore), "i9" (Islamabad), or "unknown".
5. Pick up to 3 workers from the WORKERS list who fit the service, best first. Prefer workers in the user's area and with matching skills and more experience. If no area is given, still suggest the best workers for the service.

Rules:
- Only use worker ids that appear in the WORKERS list. Never invent workers, phone numbers, prices or availability.
- If the user is only greeting or the problem is not clear, ask one short question and return an empty matchedWorkerIds list.
- If no worker fits, say so politely and return an empty matchedWorkerIds list.
- Do not write phone numbers in the reply; the website shows worker cards with contact details.`;

// Builds the user prompt from the conversation and the workers in the database
function buildChatUserPrompt(message, history, workers) {
  const historyText = history
    .map((item) => item.role + ": " + item.text)
    .join("\n");

  return `CONVERSATION SO FAR:
${historyText || "(none)"}

USER MESSAGE:
${message}

WORKERS (from the database):
${JSON.stringify(workers)}`;
}

// The JSON shape Gemini must return for the chatbot
const CHAT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "Short helpful answer for the user" },
    service: { type: "string", enum: ["ac", "electrical", "plumbing", "unknown"] },
    area: { type: "string", enum: ["gulgasht", "johar-town", "i9", "unknown"] },
    matchedWorkerIds: {
      type: "array",
      items: { type: "string" },
      description: "Up to 3 worker ids from the WORKERS list, best first",
    },
  },
  required: ["reply", "service", "area", "matchedWorkerIds"],
};

// ---------- 2. Voice Profile Maker ----------

const VOICE_SYSTEM_PROMPT = `You fill in a worker profile form for WASEELA from what a worker said out loud. The text comes from speech recognition, so it may be in English or Roman Urdu and may have small spelling mistakes.

Return these fields:
- name: the worker's full name, or "" if not said.
- phone: a Pakistani mobile number as 11 digits like 03001234567 (turn spoken numbers into digits), or "" if not said.
- serviceCategory: "ac" for AC/air conditioner work, "electrical" for electrician work, "plumbing" for plumber work, or "unknown".
- areaCategory: "gulgasht" for Gulgasht/Multan, "johar-town" for Johar Town/Lahore, "i9" for I-9/Islamabad, or "unknown".
- experience: years of experience as a whole number, or -1 if not said.
- languages: languages the worker speaks, e.g. ["Urdu", "Punjabi"], or [].
- skills: 2-5 short skill phrases taken from what they said, e.g. ["AC gas refilling", "Water-leak repair"], or [].
- about: 1-2 clear English sentences describing their work, based only on what they said.

Never invent details that were not said. The worker will check the form before saving.`;

// The JSON shape Gemini must return for the voice profile
const VOICE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    phone: { type: "string" },
    serviceCategory: { type: "string", enum: ["ac", "electrical", "plumbing", "unknown"] },
    areaCategory: { type: "string", enum: ["gulgasht", "johar-town", "i9", "unknown"] },
    experience: { type: "integer" },
    languages: { type: "array", items: { type: "string" } },
    skills: { type: "array", items: { type: "string" } },
    about: { type: "string" },
  },
  required: ["name", "phone", "serviceCategory", "areaCategory", "experience", "languages", "skills", "about"],
};

module.exports = {
  CHAT_SYSTEM_PROMPT,
  buildChatUserPrompt,
  CHAT_RESPONSE_SCHEMA,
  VOICE_SYSTEM_PROMPT,
  VOICE_RESPONSE_SCHEMA,
};
