# WASEELA: Final Project (WAD-CS324)

WASEELA helps households in Multan, Lahore and Islamabad find AC technicians, electricians and plumbers. This final project builds on Assignment 3 and adds:

1. **AI Repair Helper (chatbot)** on the Find Worker page. The user types or speaks a problem ("My AC is leaking water in Multan"). The server loads every worker from MongoDB and sends the message plus the workers to Gemini. Gemini writes a short safety tip and picks up to 3 matching workers, and the page shows them as cards with a Call button.
2. **Voice Profile Maker** on the Create Profile page. A worker taps the mic and talks about their work. The browser turns the speech into text, Gemini turns the text into form fields, and the worker checks the form and presses **Create My Profile**.
3. **MongoDB Atlas**: every profile is saved in the database. A new profile appears on Find Worker right away, and the chatbot can suggest it.

**It always answers.** If Gemini is slow, out of quota or has a wrong key, the server falls back to simple keyword matching (`helpers/matching.js`), so the user still gets workers back. The page then shows the note "Quick keyword match (AI was busy)".

**Tech:** HTML, CSS, JavaScript (no React) · Node.js + Express · MongoDB Atlas + Mongoose · Google Gemini (`@google/genai`) · dotenv · Vercel.

---

## Folder structure

```text
Final_Project/
├── server.js              Express app: API routes + serves the website
├── db.js                  connects to MongoDB Atlas (one shared connection)
├── models/Worker.js       Mongoose schema for a worker profile
├── routes/
│   ├── workers.js         GET /api/workers (list), POST /api/workers (create)
│   ├── chat.js            POST /api/chat (AI Repair Helper)
│   └── voice.js           POST /api/voice-profile (Voice Profile Maker)
├── ai/
│   ├── gemini.js          askGeminiForJson(): the ONE function that calls Gemini
│   └── prompts.js         all prompts and JSON shapes sent to Gemini
├── helpers/
│   ├── labels.js          turns codes ("ac", "i9") into words for the page
│   └── matching.js        keyword backup used when Gemini fails
├── scripts/
│   ├── seed.js            adds 9 starter workers (npm run seed)
│   └── check-setup.js     checks your MongoDB + Gemini keys (npm run check)
├── tests/
│   ├── matching.test.js   keyword backup tests (no keys needed)
│   └── api.test.js        API tests, plus full AI feature tests when keys exist
├── public/                the website (Assignment 3 pages + new AI parts)
│   ├── index.html, index.css
│   ├── assets/images/
│   └── pages/
│       ├── html/          Find-worker.html (chatbot), Create-Profile.html (voice)
│       ├── css/ai.css     styles for chatbot + voice card
│       └── js/
│           ├── Script.js          directory: now loads workers from /api/workers
│           ├── speech.js          Web Speech API helper (mic → text)
│           ├── chatbot.js         chatbot UI → /api/chat
│           ├── voice-profile.js   voice card → /api/voice-profile → fills form
│           └── create-profile.js  form → /api/workers (saves to MongoDB)
├── .env.example
└── package.json
```

## How a request flows

**Chatbot:** `chatbot.js` → `POST /api/chat` → `routes/chat.js` loads workers from MongoDB → `ai/gemini.js` sends the prompt from `ai/prompts.js` → Gemini returns JSON `{ reply, service, area, matchedWorkerIds }` → the server keeps only ids that really exist in the database → the browser shows the reply and worker cards.

**Voice profile:** `speech.js` (mic → text) → `voice-profile.js` → `POST /api/voice-profile` → Gemini returns JSON `{ name, phone, serviceCategory, areaCategory, experience, languages, skills, about }` → the form is filled and highlighted → the worker presses Create → `create-profile.js` → `POST /api/workers` → saved in MongoDB.

---

## Setup (run on your computer)

You need Node.js 22 or newer.

1. Open a terminal in this folder and install the packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```text
   GEMINI_API_KEY=your_gemini_api_key
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/waseela?retryWrites=true&w=majority
   # optional: GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   - Put a database name (for example `/waseela`) in the URI before the `?`.
   - In MongoDB Atlas, go to **Network Access** and add `0.0.0.0/0` (allow from anywhere). Vercel needs this.
3. Check that both keys work:
   ```bash
   npm run check
   ```
   You should see `OK MongoDB connected` and `OK Gemini answered`. If Gemini says the model is not found, set `GEMINI_MODEL` in `.env` to a model your key can use.
4. Add the starter workers (safe to run more than once):
   ```bash
   npm run seed
   ```
5. Start the site:
   ```bash
   npm start
   ```
   Open http://localhost:3000. Voice input works in **Chrome or Edge** (allow the microphone).

## Tests and checks

| Command                       | What it checks                                                                                                                                                                        | Needs keys?               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `npm run check`               | MongoDB connects and Gemini answers                                                                                                                                                   | yes                       |
| `npm test`                    | Keyword backup, API validation, pages load                                                                                                                                            | no (AI tests are skipped) |
| `npm test` with `.env` filled | **Both AI features end to end**: creates a profile → it is listed → the chatbot suggests it → deletes it; then a voice text becomes a filled profile. Fails if Gemini did not answer. | yes                       |

Manual check in the browser:

1. **Create Profile** → type or speak _"My name is Ahmed Khan, my number is 0300 1234567. I repair ACs in Multan for 7 years and do gas refilling. I speak Urdu and Punjabi."_ → **Fill form with AI** → tick the box → **Create My Profile**.
2. **Find Worker** → Ahmed appears in the directory → in the AI Repair Helper type _"AC gas refilling needed in Multan"_ → Ahmed should be one of the suggested cards.

## Deploy on Vercel (website)

1. Push this folder to GitHub (`.env` and `node_modules` are ignored by `.gitignore`).
2. On vercel.com, click **Add New → Project** and import the repository.
3. If the repo holds several assignments, set **Root Directory** to this folder (for example `Final_Project`).
4. Leave Framework Preset as detected (Express) and the build settings empty.
5. Under **Environment Variables**, add `GEMINI_API_KEY` and `MONGODB_URI` (and `GEMINI_MODEL` if you used it).
6. Click **Deploy**. Then open `https://your-app.vercel.app/api/health`. It should show `{"ok":true,...}`.
7. If you change environment variables later, redeploy.

Vercel runs `server.js` as a function (we export `app` and skip `app.listen` there) and serves the `public/` folder directly.

---

## AI prompts

### A. Prompts the app sends to Gemini at runtime

These are copied exactly from `ai/prompts.js`. If you change a prompt there, update it here too.

**Chatbot: system prompt**

```text
You are the WASEELA Repair Helper, a friendly assistant on a website that connects households in Pakistan with local AC technicians, electricians and plumbers.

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
- Do not write phone numbers in the reply; the website shows worker cards with contact details.
```

**Chatbot: user prompt template**

```text
CONVERSATION SO FAR:
{last 6 messages}

USER MESSAGE:
{message}

WORKERS (from the database):
{workers as JSON: id, name, service, area, experience, skills, languages, about}
```

**Voice profile: system prompt**

```text
You fill in a worker profile form for WASEELA from what a worker said out loud. The text comes from speech recognition, so it may be in English or Roman Urdu and may have small spelling mistakes.

Return these fields:
- name: the worker's full name, or "" if not said.
- phone: a Pakistani mobile number as 11 digits like 03001234567 (turn spoken numbers into digits), or "" if not said.
- serviceCategory: "ac" for AC/air conditioner work, "electrical" for electrician work, "plumbing" for plumber work, or "unknown".
- areaCategory: "gulgasht" for Gulgasht/Multan, "johar-town" for Johar Town/Lahore, "i9" for I-9/Islamabad, or "unknown".
- experience: years of experience as a whole number, or -1 if not said.
- languages: languages the worker speaks, e.g. ["Urdu", "Punjabi"], or [].
- skills: 2-5 short skill phrases taken from what they said, e.g. ["AC gas refilling", "Water-leak repair"], or [].
- about: 1-2 clear English sentences describing their work, based only on what they said.

Never invent details that were not said. The worker will check the form before saving.
```

**Voice profile: user prompt:** the speech transcript.

Both calls use `responseMimeType: "application/json"` with a JSON schema, so Gemini must answer in our exact shape.

### B. Prompts I used to build this project with AI (assignment rule 4c)

| #   | Tool   | Prompt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Claude | "Keeping in mind the instructions of assignment 4 (a fully functional website with HTML, CSS and JavaScript; AI agent integration where data is passed to the agent and the response is displayed; database integration on MongoDB Atlas; deployment on Vercel; I must understand and explain all code and provide all prompts), I want a strong AI feature with no complexity. I have my Gemini API key and MongoDB URI. I have two ideas: an AI helper chatbot and a voice input profile maker. I want them to always work, with no 'no response'. First inspect the project and present a short plan and proposed file structure, then implement one small step at a time, explaining the code in simple language. Use only the minimum necessary packages, small functions and clear names. Add a concise README with setup, environment variable names, testing/deployment steps, and a section for the AI prompts I used. Include tests/checks for both features. Use Express.js, MongoDB and dotenv, no React. Everything should be dynamic: a created profile is added to the database, and if I tell the chatbot I want to repair my AC, it matches a worker." |
| 2   | Claude | "Just make it, no permissions, go ahead."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 3   |        | _(add any more prompts you use here)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

---

## Viva quick guide

- **Where is the AI called?** Only in `ai/gemini.js` → `askGeminiForJson(systemPrompt, userPrompt, schema)`. Both features call this one function.
- **What data is passed to the agent?** For the chatbot: the user's message, the last 6 chat messages and all workers from MongoDB. For voice: the speech transcript.
- **How is the response displayed?** Gemini returns JSON. `chatbot.js` builds chat bubbles and worker cards with `document.createElement` (and `textContent`, which is safe from HTML injection). `voice-profile.js` puts each field into the form and highlights it.
- **Why a JSON schema?** It makes Gemini answer in a fixed shape, so our code can read `result.reply` and `result.matchedWorkerIds` without guessing.
- **Can the AI invent a worker?** No. `routes/chat.js` keeps only ids that exist in the workers we loaded from the database.
- **What if Gemini fails?** The `try/catch` in each route uses `helpers/matching.js` (keyword scores) instead, so the user still gets an answer.
- **How does voice work?** The browser's Web Speech API (`SpeechRecognition`) turns the mic into text for free, with no key needed. Only the text is sent to our server.
- **Why does the voice route not save?** AI can make mistakes, so the worker must check the form first. Saving happens only through `POST /api/workers`, which validates every field.
- **Why `.env` / dotenv?** It keeps secrets out of the code and out of GitHub. On Vercel, the same names are set in Environment Variables.
- **Why cache the DB connection (`db.js`)?** Vercel reuses the function for many requests, and connecting every time would be slow.
- **Status codes used:** 200 OK, 201 Created, 400 bad input, 500 server/database error.

## Limits

- Areas are the three cities used since Assignment 3 (Gulgasht Multan, Johar Town Lahore, I-9 Islamabad). To add one, add it to `AREA_LABELS` in `helpers/labels.js`, the `enum` in `models/Worker.js`, the two `<select>` lists and the prompts.
- Matching uses the written service, area and skills. It is not a map or distance search, and it does not verify identity or availability.
