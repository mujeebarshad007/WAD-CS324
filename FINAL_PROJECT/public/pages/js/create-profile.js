// create-profile.js
// Sends the Create Profile form to our server (POST /api/workers).
// The server saves it in MongoDB, so the new worker shows on Find Worker
// and the AI Repair Helper can suggest them straight away.

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("profile-form");
  if (!form) {
    return;
  }
  const status = document.getElementById("profile-status");

  // Shows a message under the form. type is "success" or "error".
  function showStatus(type, text) {
    status.className = "form-status " + type;
    status.textContent = text;
  }

  // The "submit" event only fires when all "required" fields are filled,
  // because the browser checks them first (HTML validation).
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // we send the data with fetch instead of reloading

    const profile = {
      name: document.getElementById("name").value,
      phone: document.getElementById("phone").value,
      serviceCategory: document.getElementById("service").value,
      areaCategory: document.getElementById("area").value,
      experience: document.getElementById("experience").value,
      languages: document.getElementById("languages").value,
      skills: document.getElementById("skills").value,
      about: document.getElementById("about").value,
    };

    const buttons = form.querySelectorAll("button");
    buttons.forEach((button) => (button.disabled = true));
    showStatus("", "Saving your profile...");

    try {
      const response = await fetch("/api/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await response.json();

      if (!response.ok) {
        showStatus("error", data.error || "Could not save the profile.");
        return;
      }

      showStatus("success", "Profile saved! " + data.worker.name + " is now listed on Find Worker and the AI helper can suggest you.");
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = "Find-worker.html#ai-helper";
      link.textContent = " See it on Find Worker";
      status.appendChild(link);

      form.reset();
      form.querySelectorAll(".ai-filled").forEach((field) => field.classList.remove("ai-filled"));
    } catch (error) {
      showStatus("error", "Could not reach the server. Check your internet and try again.");
    } finally {
      buttons.forEach((button) => (button.disabled = false));
    }
  });
});
