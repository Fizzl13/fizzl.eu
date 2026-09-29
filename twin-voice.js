// Talk to the Digital Twin widget: the microphone turns speech into a
// question, and answers can be read aloud with a male voice. Both use the
// browser's own speech features; the buttons only appear where it has them.
(() => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const form = document.getElementById("dt-form");
  const input = document.getElementById("dt-input");
  const mic = document.getElementById("dt-mic");
  const speakBtn = document.getElementById("dt-speak");
  if (!form || !input || !mic || !speakBtn) return;

  // Speech recognition needs the language up front. The EN | NL switch sets
  // it; by default Dutch for Dutch browsers, otherwise English.
  const langBox = document.getElementById("dt-voice-lang");
  let voiceLang = (navigator.language || "en").toLowerCase().startsWith("nl") ? "nl" : "en";
  try { voiceLang = localStorage.getItem("fizzl-dt-voice-lang") || localStorage.getItem("fizzl-lang") || voiceLang; } catch (e) {}
  const listenLang = () => (voiceLang === "nl" ? "nl-NL" : "en-US");
  const placeholder = input.placeholder;
  let rec = null;
  let listening = false;
  let spokenQuestion = false;
  let readAloud = false;
  try { readAloud = localStorage.getItem("fizzl-dt-read-aloud") === "on"; } catch (e) {}

  // Browsers don't say which voices are male, so pick by the names the common
  // systems use (Apple, Microsoft, Google). If a language has no male voice,
  // the first voice for it gets a lower pitch.
  const MALE = /\b(daniel|alex|aaron|arthur|fred|gordon|oliver|reed|rocko|eddy|evan|nathan|tom|thomas|james|david|mark|guy|george|ryan|william|brian|christopher|eric|roger|andrew|xander|maarten|frank|arnaud|colin|male)\b/i;
  const FEMALE = /female|samantha|karen|moira|tessa|victoria|fiona|susan|zira|hazel|claire|ellen|fenna|colette|flo|shelley|sandy|grandma|kathy|aria|jenny|emma|sonia|libby/i;

  function pickVoice(language) {
    const voices = synth.getVoices().filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(language));
    const male = voices.find((v) => MALE.test(v.name) && !FEMALE.test(v.name));
    return { voice: male || voices.find((v) => !FEMALE.test(v.name)) || voices[0], male: Boolean(male) };
  }

  function speak(text, language) {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === "nl" ? "nl-NL" : "en-US";
    const picked = pickVoice(language === "nl" ? "nl" : "en");
    if (picked.voice) u.voice = picked.voice;
    u.pitch = picked.male ? 1 : 0.8;
    synth.speak(u);
  }

  function setListening(on) {
    listening = on;
    mic.setAttribute("aria-pressed", String(on));
    mic.setAttribute("aria-label", on ? "Stop listening" : "Ask by voice");
    mic.title = mic.getAttribute("aria-label");
    input.placeholder = on ? (voiceLang === "nl" ? "Ik luister…" : "Listening…") : placeholder;
  }

  function listen() {
    if (synth) synth.cancel();
    rec = new Recognition();
    rec.lang = listenLang();
    rec.interimResults = true;
    let heard = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) heard += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      input.value = (heard + interim).trim();
    };
    rec.onerror = (e) => {
      heard = "";
      if (e.error === "not-allowed" || e.error === "service-not-allowed") input.placeholder = "Microphone blocked — allow it in your browser settings";
    };
    rec.onend = () => {
      setListening(false);
      if (heard.trim()) {
        input.value = heard.trim();
        spokenQuestion = true;
        form.requestSubmit();
      }
    };
    rec.start();
    setListening(true);
  }

  function showVoiceLang() {
    langBox.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vl === voiceLang)));
  }

  if (Recognition) {
    mic.hidden = false;
    if (langBox) {
      langBox.hidden = false;
      showVoiceLang();
      langBox.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
        voiceLang = b.dataset.vl;
        try { localStorage.setItem("fizzl-dt-voice-lang", voiceLang); } catch (e) {}
        showVoiceLang();
      }));
    }
    mic.addEventListener("click", () => (listening ? rec.stop() : listen()));
  }

  if (synth) {
    synth.getVoices();
    speakBtn.hidden = false;
    speakBtn.setAttribute("aria-pressed", String(readAloud));
    speakBtn.addEventListener("click", () => {
      readAloud = !readAloud;
      speakBtn.setAttribute("aria-pressed", String(readAloud));
      if (!readAloud) synth.cancel();
      try { localStorage.setItem("fizzl-dt-read-aloud", readAloud ? "on" : "off"); } catch (e) {}
    });
    // A spoken question gets a spoken answer; with "read aloud" on, every answer does.
    document.addEventListener("twin-answer", (e) => {
      if ((readAloud || spokenQuestion) && e.detail && e.detail.answer) speak(e.detail.answer, e.detail.language);
      spokenQuestion = false;
    });
    document.getElementById("dt-clear")?.addEventListener("click", () => synth.cancel());
  }
})();
