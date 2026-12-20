// db.js
// Connects our app to MongoDB Atlas using mongoose.
// We keep ONE connection and reuse it, because on Vercel the same
// function can handle many requests and connecting every time is slow.

const mongoose = require("mongoose");

// Holds the "connecting..." promise so we only connect once
let connectionPromise = null;

async function connectToDatabase() {
  // readyState 1 means "already connected", so there is nothing to do
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Add it to your .env file.");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        // Give up after 10 seconds instead of waiting forever
        serverSelectionTimeoutMS: 10000,
      })
      .catch((error) => {
        // If connecting failed, forget the promise so the next request tries again
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
}

module.exports = { connectToDatabase };
