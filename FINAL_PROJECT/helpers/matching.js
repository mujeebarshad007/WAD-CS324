// helpers/matching.js
// Simple keyword rules that work WITHOUT the AI.
// We use them as a backup: if Gemini is slow or down, the chatbot and the
// voice profile maker still give a useful answer instead of "no response".

// Words that point to each service (English and Roman Urdu)
const SERVICE_KEYWORDS = {
  ac: ["ac", "a.c", "air condition", "technician", "aircon", "cooling", "not cooling", "compressor", "gas refill", "split", "inverter ac", "thanda"],
  electrical: ["electric", "electrician", "electricians", "wiring", "wire", "switch", "socket", "light", "bulb", "fan", "pankha", "breaker", "short circuit", "ups", "bijli", "meter"],
  plumbing: ["plumb", "plumber", "plumbers", "pipe", "tap", "drain", "toilet", "flush", "geyser", "tank", "nalka", "sink", "washroom", "bathroom", "motor", "pani"],
};

// Words that point to each area
const AREA_KEYWORDS = {
  gulgasht: ["gulgasht", "multan"],
  "johar-town": ["johar", "lahore"],
  i9: ["i-9", "i9", "i 9", "islamabad"],
};

// Checks if a keyword appears in the text as a whole word.
// Example: "ac" matches "my ac is broken" but not "place".
function containsWord(text, keyword) {
  // Escape symbols like "." so they are treated as normal letters
  const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp("(^|[^a-z0-9])" + safeKeyword + "([^a-z0-9]|$)", "i");
  return pattern.test(text);
}

// Gives each option a score = how many of its keywords appear in the text.
// Returns the option with the highest score, or null if nothing matched.
function findBestKeywordMatch(text, keywordLists) {
  let bestOption = null;
  let bestScore = 0;

  for (const option in keywordLists) {
    let score = 0;
    keywordLists[option].forEach((keyword) => {
      if (containsWord(text, keyword)) {
        score = score + 1;
      }
    });

    if (score > bestScore) {
      bestScore = score;
      bestOption = option;
    }
  }

  return bestOption;
}

function detectService(text) {
  return findBestKeywordMatch(text || "", SERVICE_KEYWORDS);
}

function detectArea(text) {
  return findBestKeywordMatch(text || "", AREA_KEYWORDS);
}

// Finds up to 3 workers for a repair request using only keywords.
// 1. keep workers with the right service (if we know the service)
// 2. put workers in the right area first
// 3. then put more experienced workers first
function findMatchingWorkers(text, workers) {
  const service = detectService(text);
  const area = detectArea(text);

  let matches = workers;
  if (service) {
    matches = matches.filter((worker) => worker.serviceCategory === service);
  }

  matches = matches.slice().sort((workerA, workerB) => {
    const aInArea = workerA.areaCategory === area ? 1 : 0;
    const bInArea = workerB.areaCategory === area ? 1 : 0;
    if (aInArea !== bInArea) {
      return bInArea - aInArea;
    }
    return workerB.experience - workerA.experience;
  });

  return { service, area, workers: matches.slice(0, 3) };
}

// Backup for the voice profile maker: pulls simple details out of the
// spoken text with patterns. The worker can fix anything in the form.
function extractProfileFromText(transcript) {
  const text = transcript || "";

  // Name: "my name is Ali Raza" or "mera naam Ali Raza hai"
  let name = null;
  const nameMatch = text.match(/(?:my name is|i am|mera naam|mera name)\s+([a-z]+(?:\s+[a-z]+)?)/i);
  if (nameMatch) {
    name = nameMatch[1].replace(/\s+(hai|and|aur)$/i, "");
  }

  // Phone: join all digits; a Pakistani mobile number has 11 digits starting with 03
  let phone = null;
  const digits = text.replace(/[^0-9]/g, "");
  const phoneMatch = digits.match(/03\d{9}/);
  if (phoneMatch) {
    phone = phoneMatch[0];
  }

  // Experience: "10 years" or "10 saal"
  let experience = null;
  const experienceMatch = text.match(/(\d{1,2})\s*(?:years?|saal|sal)/i);
  if (experienceMatch) {
    experience = Number(experienceMatch[1]);
  }

  // Languages we know about
  const knownLanguages = ["Urdu", "English", "Punjabi", "Saraiki", "Sindhi", "Pashto", "Balochi"];
  const languages = knownLanguages.filter((language) => containsWord(text, language.toLowerCase()));

  return {
    name,
    phone,
    serviceCategory: detectService(text),
    areaCategory: detectArea(text),
    experience,
    languages,
    skills: [],
    about: text.trim(),
  };
}

module.exports = {
  detectService,
  detectArea,
  findMatchingWorkers,
  extractProfileFromText,
};
