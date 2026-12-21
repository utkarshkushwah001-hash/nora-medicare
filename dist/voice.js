"use strict";

globalThis.NoraVoice = {
  connect(submit) {
    const panel = document.querySelector("#voice-dialog");
    const toggle = document.querySelector("#voice-toggle");
    const label = document.querySelector("#voice-toggle-label");
    const status = document.querySelector("#voice-status");
    const availability = document.querySelector("#voice-availability");
    const local = document.querySelector("#voice-local");
    const cloud = document.querySelector("#voice-cloud");
    const cloudNotice = document.querySelector("#voice-cloud-notice");
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const speech = window.speechSynthesis;
    const requested = navigator.languages.find(language => /^en(?:-|$)/i.test(language)) ?? "en-US";
    let localLanguage;
    let setup = 0;
    let active = false;
    let recognition;
    let utterance;
    let speechTimer;
    let session = 0;

    const errors = {
      "not-allowed": "Microphone permission was blocked. Allow it in your browser settings or keep typing.",
      "service-not-allowed": "Speech recognition is unavailable in this browser. You can keep typing.",
      "audio-capture": "I couldn’t access a microphone. Check your microphone connection or keep typing.",
      "network": "The browser speech service couldn’t connect. You can retry or keep typing.",
      "no-speech": "I didn’t hear anything. Start voice chat again when you’re ready.",
      "language-not-supported": "The browser couldn’t recognise speech in this language. You can keep typing."
    };

    function setStatus(text) {
      status.hidden = !text;
      status.textContent = text;
    }

    function stop(notice = "Voice chat stopped. The microphone is off.") {
      if (!active) return;
      active = false;
      session += 1;
      label.textContent = "Voice chat";
      toggle.removeAttribute("data-active");
      const capture = recognition;
      recognition = null;
      if (capture) capture.abort();
      window.clearTimeout(speechTimer);
      if (utterance) {
        utterance = null;
        speech.cancel();
      }
      setStatus(notice);
    }

    async function open() {
      panel.showModal();
      local.hidden = true;
      cloud.hidden = true;
      cloudNotice.hidden = true;
      if (!Recognition || !window.isSecureContext) {
        availability.textContent = "Voice input needs a supported browser and a secure page. You can keep typing.";
        return;
      }

      availability.textContent = "Checking for on-device speech recognition…";
      cloud.hidden = false;
      cloudNotice.hidden = false;
      if (typeof Recognition.available !== "function" ||
          !("processLocally" in Recognition.prototype)) {
        availability.textContent = "On-device speech recognition is unavailable in this browser.";
        return;
      }
      const check = ++setup;
      try {
        const languages = [...new Set([requested, "en-US"])];
        const models = await Promise.all(languages.map(async lang => ({
          lang, status: await Recognition.available({langs: [lang], processLocally: true})
        })));
        if (check !== setup || !panel.open) return;
        const installed = models.find(model => model.status === "available");
        const downloadable = models.find(model => ["downloadable", "downloading"].includes(model.status));
        if (installed) {
          localLanguage = installed.lang;
          local.dataset.action = "start";
          local.textContent = "Start on-device";
          availability.textContent = "On-device speech recognition is ready. Your microphone audio stays on this device.";
          local.hidden = false;
        } else if (downloadable && typeof Recognition.install === "function") {
          localLanguage = downloadable.lang;
          local.dataset.action = "install";
          local.textContent = "Install speech pack";
          availability.textContent = "Download an English speech pack to recognise speech on this device.";
          local.hidden = false;
        } else {
          availability.textContent = "On-device speech recognition is unavailable in this browser.";
        }
      } catch {
        if (check === setup && panel.open) {
          availability.textContent = "The browser couldn’t check for an on-device speech pack.";
        }
      }
    }

    async function localAction() {
      if (local.dataset.action === "start") {
        start(true, localLanguage);
        return;
      }
      local.disabled = true;
      availability.textContent = "Downloading the speech pack…";
      const lang = localLanguage;
      const check = setup;
      try {
        const installed = await Recognition.install({langs: [lang], processLocally: true});
        if (check !== setup || !panel.open) return;
        if (!installed) throw new Error("Speech pack unavailable");
        local.dataset.action = "start";
        local.textContent = "Start on-device";
        availability.textContent = "Speech pack ready. Start on-device when you’re ready to talk.";
      } catch {
        if (check === setup && panel.open) {
          availability.textContent = "The speech pack couldn’t be installed. Try again or keep typing.";
        }
      } finally {
        local.disabled = false;
      }
    }

    function start(onDevice, lang) {
      panel.close();
      active = true;
      label.textContent = "Stop voice";
      toggle.setAttribute("data-active", "");
      listen(++session, onDevice, lang);
    }

    function listen(run, onDevice, lang) {
      if (run !== session) return;
      const capture = new Recognition();
      recognition = capture;
      capture.lang = lang;
      capture.continuous = false;
      capture.interimResults = false;
      if (onDevice) capture.processLocally = true;
      let transcript = "";

      setStatus("Starting microphone…");
      capture.onaudiostart = () => {
        if (recognition === capture) setStatus("Listening… speak now.");
      };
      capture.onaudioend = () => {
        if (recognition === capture) setStatus("Microphone off. Transcribing…");
      };
      capture.onresult = event => {
        if (recognition !== capture) return;
        transcript = Array.from(event.results)
          .filter(result => result.isFinal)
          .map(result => result[0].transcript)
          .join(" ").trim();
      };
      capture.onerror = event => {
        if (recognition === capture) {
          stop(errors[event.error] ?? "Voice input stopped. You can retry or keep typing.");
        }
      };
      capture.onend = async () => {
        if (recognition !== capture) return;
        recognition = null;
        if (!transcript) {
          stop(errors["no-speech"]);
          return;
        }
        speak(await submit(transcript.slice(0, 2000)), run, onDevice, lang);
      };

      try {
        capture.start();
      } catch {
        stop("The microphone couldn’t start. Try again or keep typing.");
      }
    }

    function speak(reply, run, onDevice, lang) {
      if (run !== session) return;
      if (!reply) {
        stop();
        return;
      }

      const urgent = reply.type === "emergency" || reply.type === "urgent";
      const ended = urgent ? "Voice chat stopped. Please read the urgent guidance in the chat."
        : "No on-device English voice is available. Nora’s reply is in the chat.";
      const voices = speech?.getVoices().filter(voice => voice.localService && /^en(?:-|$)/i.test(voice.lang)) ?? [];
      const voice = voices.find(option => option.lang.toLowerCase() === lang.toLowerCase()) ?? voices[0];
      if (!voice || typeof window.SpeechSynthesisUtterance !== "function") {
        stop(ended);
        return;
      }

      const response = [reply.body, reply.question].filter(Boolean).join(" ");
      const chunks = response.match(/.{1,180}(?:\s|$)|\S{1,180}/gs) ?? [];
      const failed = urgent ? ended : "Spoken audio stopped. Nora’s reply is in the chat.";
      function speakNext() {
        if (run !== session) return;
        const chunk = chunks.shift();
        if (!chunk) {
          if (urgent) stop(ended);
          else listen(run, onDevice, lang);
          return;
        }
        const line = new window.SpeechSynthesisUtterance(chunk.trim());
        utterance = line;
        line.voice = voice;
        line.lang = voice.lang;
        line.rate = 0.96;
        line.onend = () => {
          if (utterance !== line) return;
          window.clearTimeout(speechTimer);
          utterance = null;
          speakNext();
        };
        line.onerror = () => {
          if (utterance === line) stop(failed);
        };
        speechTimer = window.setTimeout(() => stop(failed), 25000);
        try {
          speech.speak(line);
        } catch {
          stop(failed);
        }
      }

      setStatus("Nora is speaking. The microphone is off.");
      speakNext();
    }

    // Some browsers populate their device voice list after the first request.
    speech?.getVoices();
    toggle.addEventListener("click", () => active ? stop() : void open());
    local.addEventListener("click", () => void localAction());
    cloud.addEventListener("click", () => start(false, requested));
    window.addEventListener("pagehide", () => stop());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    return {stop};
  }
};
