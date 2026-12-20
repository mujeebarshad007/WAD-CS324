// helpers/labels.js
// The database stores short codes like "ac" or "i9".
// These lists turn the codes into words people can read.

const SERVICE_LABELS = {
  ac: "AC technician",
  electrical: "Electrician",
  plumbing: "Plumber",
};

const AREA_LABELS = {
  gulgasht: "Gulgasht, Multan",
  "johar-town": "Johar Town, Lahore",
  i9: "I-9, Islamabad",
};

// Makes a small coloured circle with the worker's initials (SVG).
// Used when a worker has no photo, so cards never repeat the same picture.
function initialsAvatar(name) {
  const parts = String(name || "?").trim().split(/\s+/);
  const initials = (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">' +
    '<rect width="128" height="128" fill="#125a47"/>' +
    '<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Arial" font-size="48" font-weight="bold" fill="#d7f78b">' +
    initials + "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Turns a worker from the database into a simple object for the browser.
// The browser's Script.js expects fields like id, service and area.
function toPublicWorker(worker) {
  return {
    id: String(worker._id),
    name: worker.name,
    phone: worker.phone,
    serviceCategory: worker.serviceCategory,
    service: SERVICE_LABELS[worker.serviceCategory],
    areaCategory: worker.areaCategory,
    area: AREA_LABELS[worker.areaCategory],
    experience: worker.experience,
    languages: worker.languages,
    skills: worker.skills,
    about: worker.about,
    image: worker.image || initialsAvatar(worker.name),
  };
}

module.exports = { SERVICE_LABELS, AREA_LABELS, toPublicWorker, initialsAvatar };
