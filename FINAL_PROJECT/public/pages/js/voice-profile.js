// voice-profile.js
// Voice Profile Maker on the Create Profile page.
// 1. The worker taps "Start speaking" and talks about their work.
// 2. The browser turns speech into text (see speech.js).
// 3. When the worker pauses for 3 seconds (or taps Stop) the text is sent to
//    POST /api/voice-profile automatically. "Fill form with AI" does the same by hand.
// 4. Gemini returns the profile fields and we put them into the form.
// 5. The worker checks the form and presses "Create My Profile" to save.

document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.getElementById("voice-start");
  if (!startButton) {
    return;
  }
  const fillButton = document.getElementById("voice-fill");
  const transcriptBox = document.getElementById("voice-transcript");
  const languageSelect = document.getElementById("voice-language");
  const voiceStatus = document.getElementById("voice-status");
  const voiceBars = document.getElementById("voice-bars");

  let recognition = null;
  let isFilling = false; // true while we wait for the AI, stops double filling

  // Puts one value into a form field and highlights it
  function setField(id, value) {
    if (value === null || value === undefined || value === "") {
      return false; // nothing to fill
    }
    const field = document.getElementById(id);
    field.value = value;
    field.classList.add("ai-filled");
    return true;
  }

  // Fills the Create Profile form with the AI's answer
  function fillForm(profile) {
    let filledCount = 0;
    const fields = [
      ["name", profile.name],
      ["phone", profile.phone],
      ["service", profile.serviceCategory],
      ["area", profile.areaCategory],
      ["experience", profile.experience],
      ["languages", profile.languages.join(", ")],
      ["skills", profile.skills.join(", ")],
      ["about", profile.about],
    ];
    fields.forEach((pair) => {
      if (setField(pair[0], pair[1])) {
        filledCount = filledCount + 1;
      }
    });
    return filledCount;
  }

  function stopListeningUI() {
    recognition = null;
    startButton.textContent = "🎤 Start speaking";
    voiceBars.classList.remove("listening");
  }

  // Sends the text to the server, then fills the form with the AI's answer
  async function fillFormFromText() {
    if (isFilling) {
      return;
    }
    const transcript = transcriptBox.value.trim();
    if (transcript.length < 5) {
      voiceStatus.textContent =
        "Please speak or type a few sentences about your work first.";
      return;
    }

    isFilling = true;
    fillButton.disabled = true;
    voiceStatus.textContent = "AI is reading what you said...";

    try {
      const response = await fetch("/api/voice-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: transcript }),
      });
      const data = await response.json();

      if (!response.ok) {
        voiceStatus.textContent =
          data.error || "Something went wrong. Please try again.";
        return;
      }

      const filledCount = fillForm(data.profile);
      let message =
        "Filled " +
        filledCount +
        ' of 8 fields. Please check them, complete any empty ones, and press "Create My Profile".';
      if (data.source === "fallback") {
        message =
          "AI was busy, so a quick reader filled " +
          filledCount +
          " of 8 fields. Please check them and complete the empty ones.";
      }
      voiceStatus.textContent = message;
      document.getElementById("details").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      voiceStatus.textContent =
        "Could not reach the server. Check your internet and try again.";
    } finally {
      isFilling = false;
      fillButton.disabled = false;
    }
  }

  if (!isSpeechSupported()) {
    startButton.disabled = true;
    voiceStatus.textContent =
      "Voice input works in Google Chrome or Edge. You can type about your work below instead.";
  }

  // Start / stop the microphone
  startButton.addEventListener("click", () => {
    if (recognition) {
      recognition.stop(); // onStop below runs and fills the form
      return;
    }

    // Keep anything already written, and add the new speech after it
    const textBefore = transcriptBox.value.trim();

    recognition = startSpeechToText(
      languageSelect.value,
      true,
      (spokenText) => {
        transcriptBox.value = (textBefore + " " + spokenText).trim();
      },
      (error) => {
        // Listening has ended (we pressed Stop, there was silence, or an error)
        stopListeningUI();

        const heardSomething = transcriptBox.value.trim().length >= 5;
        if (
          error === "not-allowed" ||
          error === "service-not-allowed" ||
          error === "audio-capture"
        ) {
          voiceStatus.textContent = speechErrorMessage(error);
        } else if (heardSomething) {
          // Fill the form by ourselves, the worker does not need to press anything
          fillFormFromText();
        } else if (error) {
          voiceStatus.textContent = speechErrorMessage(error);
        } else {
          voiceStatus.textContent =
            "I didn't hear anything. Tap the mic and try again.";
        }
      },
      3000, // stop automatically after 3 seconds of silence
    );

    if (!recognition) {
      voiceStatus.textContent =
        "Voice input could not start. Use Google Chrome, or type instead.";
      return;
    }

    startButton.textContent = "⏹ Stop and fill";
    voiceBars.classList.add("listening");
    voiceStatus.textContent =
      "Listening... say your name, phone, service, area, experience and languages. It stops by itself when you pause.";
  });

  // "Fill form with AI" button (for typed text, or to fill again)
  fillButton.addEventListener("click", () => {
    if (recognition) {
      recognition.stop(); // stopping also fills the form
      return;
    }
    fillFormFromText();
  });
});
