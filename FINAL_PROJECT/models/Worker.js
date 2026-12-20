// models/Worker.js
// A mongoose "model" describes what one worker document looks like in MongoDB.
// MongoDB saves these in a collection called "workers".

const mongoose = require("mongoose");

const workerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },

    // Only these three services are allowed
    serviceCategory: {
      type: String,
      required: true,
      enum: ["ac", "electrical", "plumbing"],
    },

    // Only these three areas are allowed (same values as the filters on Find Worker)
    areaCategory: {
      type: String,
      required: true,
      enum: ["gulgasht", "johar-town", "i9"],
    },

    experience: { type: Number, required: true, min: 0, max: 60 },
    languages: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    about: { type: String, default: "", trim: true },
    image: { type: String, default: "" },
  },
  {
    // Adds createdAt and updatedAt dates automatically
    timestamps: true,
  }
);

// "models.Worker ||" stops mongoose from creating the model twice
// (this can happen when tests or Vercel load the file again)
const Worker = mongoose.models.Worker || mongoose.model("Worker", workerSchema);

module.exports = Worker;
