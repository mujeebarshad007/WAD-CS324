// speech.js
// Small helper for voice input, used by the chatbot and the voice profile maker.
// It uses the browser's built-in Web Speech API (no extra package, no API key).
// It works in Google Chrome and Edge. In other browsers the user can still type.

// Returns true if this browser can turn speech into text
function isSpeechSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

// Starts listening to the microphone.
//   language   -> "en-PK" (English) or "ur-PK" (Urdu)
//   keepGoing  -> true = keep listening across pauses, false = stop after one sentence
//   onText     -> called again and again with the text heard so far
//   onStop     -> called ONCE when listening has ended (with an error name, or null)
//   silenceMs  -> stop automatically after this many milliseconds of silence
// Returns a small handle { stop() }, or null if voice input cannot start.
function startSpeechToText(language, keepGoing, onText, onStop, silenceMs) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = language;
  recognition.continuous = keepGoing;
  recognition.interimResults = true; // show words while the person is still talking

  const WAIT_FOR_FIRST_WORD_MS = 8000; // give up if nobody speaks at all
  const MAX_LISTEN_MS = 90000; // never listen longer than 90 seconds

  let lastError = null;
  let finished = false; // makes sure onStop runs only one time
  let stoppedByUs = false;
  let silenceTimer = null;
  let forceTimer = null;

  // Ends the session: clears every timer and tells the page we are done
  function finish() {
    if (finished) {
      return;
    }
    finished = true;
    clearTimeout(silenceTimer);
    clearTimeout(forceTimer);
    clearTimeout(maxTimer);
    // "aborted" just means WE stopped it, so it is not a real error
    if (lastError === "aborted" && stoppedByUs) {
      lastError = null;
    }
    onStop(lastError);
  }

  // Asks the browser to stop. Some browsers never send the "end" event,
  // so after 1.5 seconds we force it to finish.
  function stop() {
    if (finished) {
      return;
    }
    stoppedByUs = true;
    try {
      recognition.stop();
    } catch (error) {
      // already stopped, nothing to do
    }
    clearTimeout(forceTimer);
    forceTimer = setTimeout(() => {
      try {
        recognition.abort();
      } catch (error) {
        // ignore
      }
      finish();
    }, 1500);
  }

  const maxTimer = setTimeout(stop, MAX_LISTEN_MS);

  // Restarts the "stop after silence" countdown
  function startSilenceTimer(ms) {
    if (!silenceMs) {
      return;
    }
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(stop, ms);
  }

  recognition.onresult = (event) => {
    // Join every piece of speech heard so far into one string
    let text = "";
    for (let i = 0; i < event.results.length; i++) {
      text = text + event.results[i][0].transcript + " ";
    }
    onText(text.trim());
    startSilenceTimer(silenceMs); // the person spoke, so wait again
  };

  recognition.onerror = (event) => {
    lastError = event.error; // e.g. "not-allowed" when the mic is blocked
  };

  recognition.onend = finish;

  try {
    recognition.start();
  } catch (error) {
    clearTimeout(maxTimer);
    return null;
  }

  startSilenceTimer(WAIT_FOR_FIRST_WORD_MS);
  return { stop: stop };
}

// Turns an error name into a message people understand
function speechErrorMessage(errorName) {
  if (errorName === "not-allowed" || errorName === "service-not-allowed") {
    return "Microphone is blocked. Allow the mic in your browser settings, or type instead.";
  }
  if (errorName === "no-speech") {
    return "I didn't hear anything. Tap the mic and try again.";
  }
  if (errorName === "network") {
    return "The browser's voice service could not connect. Check your internet, use Google Chrome (not Brave or Chromium), or type instead.";
  }
  if (errorName === "audio-capture") {
    return "No microphone was found. Plug one in, or type instead.";
  }
  return "Voice input stopped. You can try again or type instead.";
}
