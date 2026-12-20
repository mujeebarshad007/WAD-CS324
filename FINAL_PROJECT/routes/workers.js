// routes/workers.js
// API for worker profiles:
//   GET  /api/workers  -> list all workers from MongoDB
//   POST /api/workers  -> save a new worker profile in MongoDB

const express = require("express");
const Worker = require("../models/Worker");
const { connectToDatabase } = require("../db");
const { SERVICE_LABELS, AREA_LABELS, toPublicWorker } = require("../helpers/labels");

const router = express.Router();

// Turns "Urdu, Punjabi" or ["Urdu", "Punjabi"] into a clean array
function toList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter((item) => item !== "");
  }
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter((item) => item !== "");
  }
  return [];
}

// Checks the form data. Returns a list of error messages
// (an empty list means everything is fine) and the cleaned profile.
function validateProfile(body) {
  const errors = [];

  const name = String(body.name || "").trim();
  const phone = String(body.phone || "").replace(/[\s-]/g, "");
  const serviceCategory = body.serviceCategory;
  const areaCategory = body.areaCategory;
  const experience = Number(body.experience);
  const about = String(body.about || "").trim();

  if (name.length < 2 || name.length > 60) {
    errors.push("Name must be 2 to 60 characters.");
  }
  // Pakistani mobile: 03XXXXXXXXX or +923XXXXXXXXX
  if (!/^(\+92|0)3\d{9}$/.test(phone)) {
    errors.push("Phone must look like 03001234567.");
  }
  if (!SERVICE_LABELS[serviceCategory]) {
    errors.push("Choose a service.");
  }
  if (!AREA_LABELS[areaCategory]) {
    errors.push("Choose a service area.");
  }
  if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
    errors.push("Experience must be a whole number from 0 to 60.");
  }
  if (about.length > 1000) {
    errors.push("About must be under 1000 characters.");
  }

  const profile = {
    name,
    phone,
    serviceCategory,
    areaCategory,
    experience,
    languages: toList(body.languages),
    skills: toList(body.skills),
    about,
  };

  return { errors, profile };
}

// GET /api/workers
router.get("/", async (req, res) => {
  try {
    await connectToDatabase();
    // .lean() gives plain objects, which are faster to read
    const workers = await Worker.find().sort({ createdAt: 1 }).lean();
    res.json({ workers: workers.map(toPublicWorker) });
  } catch (error) {
    console.error("GET /api/workers failed:", error.message);
    res.status(500).json({ error: "Could not load workers. Please try again." });
  }
});

// POST /api/workers
router.post("/", async (req, res) => {
  const { errors, profile } = validateProfile(req.body || {});
  if (errors.length > 0) {
    // 400 = the user sent wrong data
    return res.status(400).json({ error: errors.join(" "), errors });
  }

  try {
    await connectToDatabase();
    const worker = await Worker.create(profile);
    // 201 = created
    res.status(201).json({ worker: toPublicWorker(worker) });
  } catch (error) {
    console.error("POST /api/workers failed:", error.message);
    res.status(500).json({ error: "Could not save the profile. Please try again." });
  }
});

module.exports = router;
module.exports.validateProfile = validateProfile;
