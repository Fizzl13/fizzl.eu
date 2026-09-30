// The ReplyDesk widget: sends the customer message to the live ReplyDesk demo
// (replydesk-kvu8.onrender.com) and shows the draft it returns. The company,
// policies and prompt live on that server; this page only sends the message.
(() => {
  const API = "https://replydesk-kvu8.onrender.com/api/draft";
  const button = document.getElementById("generateDemo");
  if (!button) return;
  const $ = (id) => document.getElementById(id);
  const status = $("demoResult"), box = $("demoDraft");
  const nl = () => document.documentElement.lang === "nl";
  const say = (en, nlText) => (nl() ? nlText : en);

  button.addEventListener("click", async () => {
    const message = $("demoMessage").value.trim();
    if (!message) { status.textContent = say("Type a customer message first.", "Typ eerst een klantbericht."); return; }
    button.disabled = true;
    box.hidden = true;
    status.hidden = false;
    status.textContent = say("Drafting… the first draft can take up to 30 seconds while the demo wakes up.", "Bezig… het eerste concept kan tot 30 seconden duren terwijl de demo opstart.");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, language: $("demoLang").value, caseType: $("demoCase").value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || say("The demo is not available right now. Try again in a minute.", "De demo is nu niet beschikbaar. Probeer het over een minuut nog eens."));
      $("demoSubject").textContent = data.subject;
      $("demoText").textContent = data.draft;
      const checks = data.check_before_sending.length ? data.check_before_sending : [say("Nothing to check.", "Niets te controleren.")];
      $("demoChecks").replaceChildren(...checks.map((c) => Object.assign(document.createElement("li"), { textContent: c })));
      status.hidden = true;
      box.hidden = false;
    } catch (err) {
      status.textContent = err instanceof TypeError ? say("Could not reach the demo. Check your connection and try again.", "De demo is niet bereikbaar. Controleer je verbinding en probeer het opnieuw.") : err.message;
    } finally {
      button.disabled = false;
    }
  });
})();
