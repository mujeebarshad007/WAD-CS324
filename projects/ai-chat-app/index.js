import { generateText } from "ai";
const result = await generateText({
  model: "google/gemini-2.5-flash",
  prompt: "Hey How are You Bro!",
});

console.log(result);
