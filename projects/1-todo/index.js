import express from "express";
import "dotenv/config";
import mongoose from "mongoose";

const PORT = 3000;

// Step 1: Instantiate app
const app = express();

// Temporary todos SCHEMA BANA RAHa

const todoSchema = new mpngoose.todoSchema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Todo = mongoos.model("Todo", todoSchema);
// Step 2: View engine configuration
app.set("view engine", "ejs");

// Step 3: Static files
app.use(express.static("public"));

// Step 4: API endpoint
app.get("/", async (req, res) => {
  const todo = {
    title: "SOme todo",
    description: "",
  };
});

// Step 5: Database connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected Database");

    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Error connecting to database:", error);
  });
