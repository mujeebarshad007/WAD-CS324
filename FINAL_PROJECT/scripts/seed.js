// scripts/seed.js
// Adds starter workers to MongoDB so the website is not empty.
// Run it with:  npm run seed
// It is safe to run many times: a worker with the same phone number is not added twice.

require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const Worker = require("../models/Worker");
const { connectToDatabase } = require("../db");

const starterWorkers = [
  // The three workers from Assignment 3
  { name: "Muhammad Imran", phone: "03123456789", serviceCategory: "ac", areaCategory: "gulgasht", image: "/assets/images/ac technician1.jpg", experience: 12, languages: ["Urdu", "Saraiki"], skills: ["AC cleaning and servicing", "Cooling checks", "Water-leak repairs"], about: "AC servicing, cooling checks and water-leak repairs in Multan." },
  { name: "Ali Raza", phone: "03987654321", serviceCategory: "electrical", areaCategory: "johar-town", image: "/assets/images/electrician.jpg", experience: 8, languages: ["Urdu", "Sindhi"], skills: ["Switch and socket replacement", "Fan and light installation", "Household wiring checks"], about: "Household electrician for switches, fans, lights and wiring checks." },
  { name: "Saad Bashir", phone: "03896745231", serviceCategory: "plumbing", areaCategory: "i9", image: "/assets/images/plumber.jpeg", experience: 6, languages: ["Urdu", "Punjabi"], skills: ["Tap and pipe repairs", "Water-leak checks", "Bathroom fittings"], about: "Plumber for taps, pipes, leaks and bathroom fittings." },

  // Extra demo workers so the chatbot has more choices
  { name: "Usman Khalid", phone: "03011112222", serviceCategory: "ac", areaCategory: "johar-town", experience: 9, languages: ["Urdu", "Punjabi"], skills: ["AC gas refilling", "Split AC installation", "Inverter AC repair"], about: "Installs and repairs split and inverter ACs, including gas refilling." },
  { name: "Bilal Ahmed", phone: "03022223333", serviceCategory: "ac", areaCategory: "i9", experience: 5, languages: ["Urdu", "English"], skills: ["AC servicing", "Compressor checks", "Thermostat repair"], about: "AC servicing and compressor problems in Islamabad." },
  { name: "Hamza Tariq", phone: "03033334444", serviceCategory: "electrical", areaCategory: "gulgasht", experience: 11, languages: ["Urdu", "Saraiki"], skills: ["UPS and inverter wiring", "Breaker and DB box repair", "Short circuit fixing"], about: "Fixes short circuits, breakers and UPS wiring in Multan." },
  { name: "Faisal Mehmood", phone: "03044445555", serviceCategory: "electrical", areaCategory: "i9", experience: 4, languages: ["Urdu", "Pashto"], skills: ["Light and fan fitting", "Socket repair", "Meter wiring"], about: "Light, fan and socket work for homes and shops." },
  { name: "Kashif Iqbal", phone: "03055556666", serviceCategory: "plumbing", areaCategory: "gulgasht", experience: 14, languages: ["Urdu", "Saraiki"], skills: ["Geyser installation", "Water tank cleaning", "Drain unblocking"], about: "Geyser fitting, tank cleaning and blocked drains in Multan." },
  { name: "Adeel Shah", phone: "03066667777", serviceCategory: "plumbing", areaCategory: "johar-town", experience: 7, languages: ["Urdu", "Punjabi"], skills: ["Pipe leak repair", "Toilet and flush repair", "Water motor fitting"], about: "Pipe leaks, toilets and water motors in Lahore." },
];

async function seed() {
  await connectToDatabase();

  let added = 0;
  for (const worker of starterWorkers) {
    // Only insert if no worker has this phone number yet
    const result = await Worker.updateOne(
      { phone: worker.phone },
      { $setOnInsert: worker },
      { upsert: true }
    );
    if (result.upsertedCount === 1) {
      added = added + 1;
    }
  }

  const total = await Worker.countDocuments();
  console.log(`Seed finished: ${added} new workers added, ${total} workers in the database.`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
