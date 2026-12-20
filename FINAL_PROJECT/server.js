// server.js
// This is the main file of our backend. It uses Express to:
//   1. serve the website files (HTML, CSS, JS, images) from the "public" folder
//   2. answer API requests from the browser:
//        /api/workers        create and list worker profiles (MongoDB)
//        /api/chat           AI Repair Helper chatbot (Gemini + MongoDB)
//        /api/voice-profile  Voice Profile Maker (Gemini)

// dotenv reads the .env file and puts its values into process.env
// (for example process.env.MONGODB_URI). It must run first.
require("dotenv").config({ quiet: true });

const express = require("express");
const path = require("path");

// Create the Express app
const app = express();

// Middleware: lets Express read JSON sent by the browser (req.body)
app.use(express.json());

// Middleware: serve every file inside "public" as a normal website file.
// Example: public/index.html opens at http://localhost:3000/
app.use(express.static(path.join(__dirname, "public")));

// Our API routes. Each file in "routes" handles one part of the API.
app.use("/api/workers", require("./routes/workers"));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/voice-profile", require("./routes/voice"));

// A simple route to check that the server is running.
// Open http://localhost:3000/api/health in the browser to test it.
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "WASEELA server is running" });
});

// Start the server only when we run "node server.js" ourselves.
// On Vercel, Vercel starts the app for us, so we must not call listen() there.
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

// Export the app so Vercel (and our tests) can use it
module.exports = app;
