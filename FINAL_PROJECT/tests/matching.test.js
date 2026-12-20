// tests/matching.test.js
// Tests the keyword backup (helpers/matching.js).
// These need NO database and NO API key, so they always run.

const test = require("node:test");
const assert = require("node:assert");
const { detectService, detectArea, findMatchingWorkers, extractProfileFromText } = require("../helpers/matching");

const sampleWorkers = [
  { id: "1", name: "AC Multan", serviceCategory: "ac", areaCategory: "gulgasht", experience: 5 },
  { id: "2", name: "AC Lahore", serviceCategory: "ac", areaCategory: "johar-town", experience: 20 },
  { id: "3", name: "Plumber Lahore", serviceCategory: "plumbing", areaCategory: "johar-town", experience: 8 },
];

test("detects the service from English and Roman Urdu", () => {
  assert.strictEqual(detectService("My AC is not cooling"), "ac");
  assert.strictEqual(detectService("bathroom tap is leaking"), "plumbing");
  assert.strictEqual(detectService("bijli ka switch kharab hai"), "electrical");
  assert.strictEqual(detectService("hello"), null);
});

test("does not mistake words like 'place' for AC", () => {
  assert.strictEqual(detectService("a nice place"), null);
});

test("detects the area", () => {
  assert.strictEqual(detectArea("I live in Multan"), "gulgasht");
  assert.strictEqual(detectArea("Johar Town Lahore"), "johar-town");
  assert.strictEqual(detectArea("sector I-9 Islamabad"), "i9");
});

test("puts workers in the user's area first", () => {
  const result = findMatchingWorkers("AC repair in Multan", sampleWorkers);
  assert.strictEqual(result.workers[0].name, "AC Multan");
  assert.ok(result.workers.every((worker) => worker.serviceCategory === "ac"));
});

test("pulls profile details out of spoken text", () => {
  const profile = extractProfileFromText(
    "My name is Ahmed Khan, my number is 0300 1234567. I repair AC in Multan for 7 years. I speak Urdu and Punjabi."
  );
  assert.strictEqual(profile.name, "Ahmed Khan");
  assert.strictEqual(profile.phone, "03001234567");
  assert.strictEqual(profile.serviceCategory, "ac");
  assert.strictEqual(profile.areaCategory, "gulgasht");
  assert.strictEqual(profile.experience, 7);
  assert.deepStrictEqual(profile.languages, ["Urdu", "Punjabi"]);
});

test("'Need Plumber in I9' finds plumbing in I-9", () => {
  assert.strictEqual(detectService("Need Plumber in I9"), "plumbing");
  assert.strictEqual(detectArea("Need Plumber in I9"), "i9");
});
