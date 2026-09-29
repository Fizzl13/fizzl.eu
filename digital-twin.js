// FIZZL Digital Twin — live integratie voor fizzl.eu
// Praat met de echte backend op Render (server/api.js), i.p.v. het oude
// statische demo-antwoord uit script.js.

const API_BASE = "https://digital-twin-ztpp.onrender.com";
const STORAGE_KEY = "fizzl-dt-conversation-id";

function getConversationId() {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

function addMessage(container, role, text, meta) {
  const row = document.createElement("div");
  row.className = "dt-msg dt-msg--" + role;

  const bubble = document.createElement("div");
  bubble.className = "dt-bubble";
  bubble.textContent = text;
  row.appendChild(bubble);

  if (meta) {
    const metaEl = document.createElement("div");
    metaEl.className = "dt-meta";
    metaEl.textContent = meta;
    row.appendChild(metaEl);
  }

  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
  return row;
}

function initDigitalTwin() {
  const form = document.getElementById("dt-form");
  const input = document.getElementById("dt-input");
  const messages = document.getElementById("dt-messages");
  const clearBtn = document.getElementById("dt-clear");
  const chips = document.querySelectorAll("[data-dt-question]");

  if (!form || !input || !messages) return; // widget niet op deze pagina

  async function ask(question) {
    question = question.trim();
    if (!question) return;

    addMessage(messages, "user", question);
    input.value = "";
    input.disabled = true;

    const thinking = addMessage(messages, "twin", "Thinking…");
    thinking.classList.add("dt-msg--thinking");

    // Render's gratis instance kan in slaapstand staan en tot ~50s nodig
    // hebben om op te starten bij de eerste vraag na inactiviteit.
    const warmupNotice = setTimeout(() => {
      thinking.querySelector(".dt-bubble").textContent =
        "The Digital Twin is starting up (the first question after a period of inactivity may take a moment)…";
    }, 6000);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, conversationId: getConversationId() }),
        signal: controller.signal
      });

      const data = await res.json();
      thinking.remove();

      if (!res.ok) {
        addMessage(
          messages,
          "twin",
          "The Digital Twin is temporarily unavailable. Please try again shortly.",
          `STATUS ${res.status}`
        );
        return;
      }

      addMessage(messages, "twin", data.answer, data.confidence ? `CONFIDENCE: ${data.confidence}` : null);
      document.dispatchEvent(new CustomEvent("twin-answer", { detail: data }));
    } catch (err) {
      thinking.remove();
      const reason = err.name === "AbortError" ? "TIMEOUT" : "OFFLINE";
      addMessage(
        messages,
        "twin",
        "The Digital Twin is temporarily unavailable. Please try again shortly.",
        reason
      );
    } finally {
      clearTimeout(timeout);
      clearTimeout(warmupNotice);
      input.disabled = false;
      input.focus();
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    ask(input.value);
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => ask(chip.dataset.dtQuestion));
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      try {
        await fetch(`${API_BASE}/api/chat?conversationId=${encodeURIComponent(getConversationId())}`, {
          method: "DELETE"
        });
      } catch (_) {
        // best effort — lokale sessie sowieso resetten
      }
      localStorage.removeItem(STORAGE_KEY);
      messages.innerHTML = "";
      addMessage(messages, "twin", "Hi. Ask me about Frits' work experience, skills or background.");
    });
  }
}

document.addEventListener("DOMContentLoaded", initDigitalTwin);
