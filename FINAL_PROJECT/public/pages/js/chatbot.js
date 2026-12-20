// chatbot.js
// The AI Repair Helper on the Find Worker page.
// It sends the user's message to our server (POST /api/chat).
// The server asks Gemini, which picks workers from MongoDB.
// We then show the AI's reply and the matching worker cards.

document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  if (!chatForm) {
    return; // this page has no chatbot
  }

  const chatInput = document.getElementById("chat-input");
  const sendButton = document.getElementById("chat-send");
  const micButton = document.getElementById("chat-mic");
  const chatMessages = document.getElementById("chat-messages");
  const suggestionButtons = document.querySelectorAll(".chat-suggestion");

  // The conversation so far, sent to the server so the AI remembers context
  const history = [];

  // Adds one chat bubble. role is "user" or "assistant".
  function addMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = "chat-message " + role;
    const paragraph = document.createElement("p");
    paragraph.textContent = text; // textContent is safe: no HTML is run
    bubble.appendChild(paragraph);
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;
  }

  // Builds a small card for one worker suggested by the AI
  function createWorkerCard(worker) {
    const card = document.createElement("article");
    card.className = "chat-worker-card";

    const photo = document.createElement("img");
    photo.src = worker.image;
    photo.alt = worker.name;
    photo.width = 52;
    photo.height = 52;

    const info = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = worker.name;

    const details = document.createElement("p");
    details.textContent =
      worker.service +
      " · " +
      worker.area +
      " · " +
      worker.experience +
      " years";

    const skills = document.createElement("p");
    skills.className = "chat-worker-skills";
    skills.textContent = worker.skills.join(", ");

    const phone = document.createElement("a");
    phone.className = "action-button";
    phone.href = "tel:" + worker.phone;
    phone.textContent = "Call " + worker.phone;

    info.appendChild(name);
    info.appendChild(details);
    info.appendChild(skills);
    info.appendChild(phone);
    card.appendChild(photo);
    card.appendChild(info);
    return card;
  }

  // Shows the worker cards under the AI's message
  function addWorkerCards(bubble, workers) {
    const list = document.createElement("div");
    list.className = "chat-worker-list";
    workers.forEach((worker) => {
      list.appendChild(createWorkerCard(worker));
    });
    bubble.appendChild(list);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Sends a message to the server and shows the answer
  async function sendMessage(text) {
    const message = text.trim();
    if (message === "") {
      return;
    }

    addMessage("user", message);
    chatInput.value = "";
    sendButton.disabled = true;
    const thinkingBubble = addMessage("assistant", "Thinking...");
    thinkingBubble.classList.add("thinking");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message, history: history }),
      });
      const data = await response.json();
      thinkingBubble.remove();

      if (!response.ok) {
        addMessage(
          "assistant",
          data.error || "Something went wrong. Please try again.",
        );
        return;
      }

      const replyBubble = addMessage("assistant", data.reply);
      if (data.workers.length > 0) {
        addWorkerCards(replyBubble, data.workers);
      }
      if (data.source === "fallback") {
        const note = document.createElement("p");
        note.className = "chat-note";
        note.textContent = "Quick keyword match (AI was busy).";
        replyBubble.appendChild(note);
      }

      // Remember this turn for the next message
      history.push({ role: "user", text: message });
      history.push({ role: "assistant", text: data.reply });
    } catch (error) {
      thinkingBubble.remove();
      addMessage(
        "assistant",
        "I couldn't reach the server. Check your internet and try again.",
      );
    } finally {
      sendButton.disabled = false;
      chatInput.focus();
    }
  }

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading
    sendMessage(chatInput.value);
  });

  // Example buttons: clicking one sends its text
  suggestionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      sendMessage(button.dataset.message);
    });
  });

  // Mic button: speak instead of typing, then send automatically
  if (!isSpeechSupported()) {
    micButton.hidden = true;
  } else {
    let recognition = null;
    micButton.addEventListener("click", () => {
      if (recognition) {
        recognition.stop(); // onStop below runs and sends the message
        return;
      }
      chatInput.value = "";
      recognition = startSpeechToText(
        "en-PK",
        false,
        (text) => {
          chatInput.value = text;
        },
        (error) => {
          // Listening has ended (silence, Stop pressed, or an error)
          recognition = null;
          micButton.classList.remove("listening");
          chatInput.placeholder = "e.g. My AC is not cooling in Multan";

          const heardSomething = chatInput.value.trim() !== "";
          if (
            error === "not-allowed" ||
            error === "service-not-allowed" ||
            error === "audio-capture"
          ) {
            addMessage("assistant", speechErrorMessage(error));
          } else if (heardSomething) {
            sendMessage(chatInput.value);
          } else if (error) {
            addMessage("assistant", speechErrorMessage(error));
          } else {
            addMessage(
              "assistant",
              "I didn't hear anything. Tap the mic and try again.",
            );
          }
        },
        2500, // stop automatically after 2.5 seconds of silence
      );

      if (!recognition) {
        addMessage(
          "assistant",
          "Voice input could not start. Use Google Chrome, or type instead.",
        );
        return;
      }
      micButton.classList.add("listening");
      chatInput.placeholder = "Listening... tap the mic again to stop";
    });
  }

  addMessage(
    "assistant",
    "Assalam o Alaikum! Tell me what needs repair and where, and I'll find the right worker for you.",
  );
});
