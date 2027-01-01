// interactive.js: the same file on fizzl.eu and its subdomains (ai, cv, lab, projects).
//  1. Reactive visuals: a network of light points in the hero that follows the pointer,
//     cards that tilt with a glow under the cursor, blocks that slide in on scroll and
//     numbers that count up.
//  2. Command bar: press / or Ctrl+K (or tap >_) to jump anywhere.
//  3. Live numbers: today's API requests from AI agents to the four x402 services and
//     the daily BTC trend, from x402-doctor.fizzl.eu/api/stats (totals only).
// Everything respects "reduce motion", and the page works the same without it.
(() => {
  if (window.__fizzlInteractive) return;
  window.__fizzlInteractive = true;
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const nl = () => doc.lang === "nl";
  const T = (en, nlText) => (nl() ? nlText : en);
  const mint = (getComputedStyle(doc).getPropertyValue("--mint") || "").trim() || "#61f5c3";
  const HOME = "https://fizzl.eu/";

  const css = document.createElement("style");
  css.textContent = `
.fx-net{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;mix-blend-mode:screen}
.fx-tilt{transition:transform .25s ease;transform-style:preserve-3d;will-change:transform}
.fx-glow{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(320px circle at var(--gx,50%) var(--gy,50%),color-mix(in srgb,${mint} 16%,transparent),transparent 62%);z-index:0}
.fx-tilt:hover>.fx-glow{opacity:1}
.fx-reveal{opacity:0;translate:0 22px;transition:opacity .7s ease,translate .7s cubic-bezier(.2,.7,.2,1)}
.fx-reveal.fx-in{opacity:1;translate:0 0}
.fx-dock{position:fixed;right:16px;bottom:16px;z-index:9990;display:flex;align-items:center;gap:8px;font:600 11px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em}
.fx-live,.fx-cmd-btn{display:flex;align-items:center;gap:8px;height:34px;padding:0 13px;border:1px solid color-mix(in srgb,${mint} 38%,transparent);border-radius:999px;background:rgba(2,9,10,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#dfe9e6;text-decoration:none;cursor:pointer;box-shadow:0 8px 30px rgba(0,0,0,.35)}
.fx-cmd-btn{padding:0 12px;color:${mint};font:inherit}
.fx-live[hidden]{display:none}
.fx-live:hover,.fx-cmd-btn:hover{border-color:${mint}}
.fx-live i{width:7px;height:7px;border-radius:50%;background:${mint};box-shadow:0 0 0 0 ${mint};animation:fxPulse 2s infinite}
.fx-live b{color:#fff;font-weight:700}.fx-live .fx-sep{opacity:.35}
.fx-short{display:none}.fx-up{color:${mint}}.fx-down{color:#ff7a7a}
@keyframes fxPulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,${mint} 60%,transparent)}100%{box-shadow:0 0 0 9px transparent}}
.fx-pal-wrap{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;background:rgba(1,5,6,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.fx-pal{width:min(620px,100%);border:1px solid color-mix(in srgb,${mint} 40%,transparent);border-radius:16px;background:#050d0e;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.03) inset;overflow:hidden;font:14px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e8f0ee}
.fx-pal-in{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.07)}
.fx-pal-in span{color:${mint}}
.fx-pal input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font:inherit;font-size:16px}
.fx-pal ul{list-style:none;margin:0;padding:6px;max-height:min(52vh,420px);overflow:auto}
.fx-pal li{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;cursor:pointer}
.fx-pal li small{color:#7f908c;white-space:nowrap}
.fx-pal li[aria-selected=true]{background:color-mix(in srgb,${mint} 13%,transparent);color:#fff}
.fx-pal li[aria-selected=true] small{color:${mint}}
.fx-pal-foot{display:flex;gap:14px;padding:9px 18px;border-top:1px solid rgba(255,255,255,.07);color:#6f7f7b;font-size:11px}
@media (max-width:600px){.fx-live .fx-long{display:none}.fx-live .fx-short{display:inline}.fx-pal-wrap{padding-top:8vh}}
@media (max-width:600px),(max-height:480px),(hover:none){.fx-dock{display:none}}
@media (prefers-reduced-motion: reduce){.fx-live i{animation:none}.fx-reveal{translate:none;transition:opacity .01s}}`;
  document.head.append(css);

  /* ---------- 1a. Light network in the hero ---------- */
  const hero = document.querySelector(".hero:not(.hero-globe)"); // the globe is enough
  if (hero) {
    const canvas = document.createElement("canvas");
    canvas.className = "fx-net";
    canvas.setAttribute("aria-hidden", "true");
    if (getComputedStyle(hero).position === "static") hero.style.position = "relative";
    hero.prepend(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, pts = [], visible = true, raf = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const hex = mint.replace("#", "");
    const rgb = hex.length === 6 ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",") : "97,245,195";

    function resize() {
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(28, Math.min(80, Math.round((w * h) / 17000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: Math.random() * 1.4 + 0.6 }));
      if (reduce) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const link = Math.min(140, Math.max(90, w / 10));
      for (const p of pts) {
        if (!reduce) {
          if (pointer.active) {
            const dx = pointer.x - p.x, dy = pointer.y - p.y, d = Math.hypot(dx, dy);
            if (d < 190 && d > 1) { p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012; }
          }
          p.vx *= 0.985; p.vy *= 0.985;
          if (Math.hypot(p.vx, p.vy) < 0.08) { p.vx += (Math.random() - 0.5) * 0.04; p.vy += (Math.random() - 0.5) * 0.04; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link) {
            ctx.strokeStyle = `rgba(${rgb},${(1 - d / link) * 0.32})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (pointer.active) {
          const d = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (d < 170) {
            ctx.strokeStyle = `rgba(${rgb},${(1 - d / 170) * 0.7})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${rgb},0.85)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (pointer.active) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 90);
        g.addColorStop(0, `rgba(${rgb},0.16)`); g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 90, 0, Math.PI * 2); ctx.fill();
      }
    }

    const loop = () => { draw(); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!reduce && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const move = (e) => {
      const r = hero.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
      if (reduce && pointer.active) draw();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    hero.addEventListener("pointerleave", () => { pointer.active = false; });
    new ResizeObserver(resize).observe(hero);
    // A busy browser can report "out of view" and "back in view" together: the last report is how it is now.
    new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; start(); }).observe(hero);
    document.addEventListener("visibilitychange", start);
    resize(); start();
  }

  /* ---------- 1b. Tilting cards with a glow ---------- */
  if (finePointer && !reduce) {
    document.querySelectorAll("article, .card, .stat, .tl-stats > div").forEach((el) => {
      if (el.closest(".fx-pal-wrap")) return;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.classList.add("fx-tilt");
      const glow = document.createElement("span");
      glow.className = "fx-glow";
      glow.setAttribute("aria-hidden", "true");
      el.prepend(glow);
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        const max = r.width > 520 ? 2.5 : 5;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
        el.style.setProperty("--gx", `${px * 100}%`);
        el.style.setProperty("--gy", `${py * 100}%`);
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- 1c. Slide in on scroll, count numbers up ---------- */
  const countUp = (el) => {
    const node = [...el.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue));
    const m = node && node.nodeValue.match(/^(\s*\$?)(\d+(?:\.\d+)?)(.*)$/s);
    if (!m || reduce) return;
    const [, pre, num, post] = m;
    const target = parseFloat(num), decimals = (num.split(".")[1] || "").length, t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
      node.nodeValue = pre + (decimals ? v.toFixed(decimals) : Math.round(v)) + post;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealables = [...document.querySelectorAll("main h2, section h2, article, .card, .stat, .tl-stats > div, .demo-window, .tl-step, .featured-project, .contact, .cta")]
    .filter((el, i, all) => !el.closest(".hero") && !el.closest("nav") && all.indexOf(el) === i && !all.some((o) => o !== el && o.contains(el) && o.matches("article, .card, .demo-window, .featured-project, .contact, .cta")));
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("fx-in");
      en.target.querySelectorAll(".stat strong, .tl-stats strong").forEach(countUp);
      io.unobserve(en.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  revealables.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return; // already on screen at load: leave it be
    el.classList.add("fx-reveal");
    io.observe(el);
  });
  document.querySelectorAll(".hero .stat strong").forEach(countUp);

  /* ---------- 2. Command bar ---------- */
  const go = (url) => () => { location.href = url; };
  const click = (sel) => () => document.querySelector(sel)?.click();
  const COMMANDS = [
    { k: "home fizzl start", en: "Home: fizzl.eu", nl: "Home: fizzl.eu", run: go(HOME) },
    { k: "tools x402 agents services", en: "Tools for AI agents", nl: "Tools voor AI-agents", run: go(HOME + "#tools") },
    { k: "ai", en: "AI: ai.fizzl.eu", nl: "AI: ai.fizzl.eu", run: go("https://ai.fizzl.eu/") },
    { k: "projects projecten portfolio", en: "Projects", nl: "Projecten", run: go("https://projects.fizzl.eu/") },
    { k: "cv resume experience ervaring", en: "CV and experience", nl: "Cv en ervaring", run: go("https://cv.fizzl.eu/") },
    { k: "lab experiments experimenten", en: "AI Lab", nl: "AI Lab", run: go("https://lab.fizzl.eu/") },
    { k: "trust city stad 3d sellers winkels shops verkopers amsterdam", en: "Trust City: walk past the sellers", nl: "Trust City: loop langs de verkopers", hint: "3D", run: go("https://x402-doctor.fizzl.eu/trust/city") },
    { k: "trust index sellers verkopers endpoints list lijst", en: "Trust Index: who can be paid today", nl: "Trust Index: wie vandaag betaald kan worden", hint: "x402", run: go("https://x402-doctor.fizzl.eu/trust") },
    { k: "recount narekenen concordium anchor anker proof bewijs blockchain merkle", en: "Recount a day of my records", nl: "Reken een dag van mijn metingen na", run: go(HOME + "concordium/#recount") },
    { k: "quantum check wallet address adres post-quantum", en: "Quantum check for a wallet", nl: "Quantumcheck voor een wallet", run: go("https://x402-doctor.fizzl.eu/quantum-check") },
    { k: "vault kluis wallet x layer xlayer post-quantum agent", en: "Agent Vault on X Layer", nl: "Agent Vault op X Layer", run: go("https://x402-doctor.fizzl.eu/vault") },
    { k: "rob my agent beroof steal key sleutel solana", en: "Rob my agent", nl: "Beroof mijn agent", run: go("https://x402-doctor.fizzl.eu/rob") },
    { k: "game spel play spelen pay or walk away drainer", en: "Game: Pay or walk away?", nl: "Spel: Pay or walk away?", run: go("https://x402-doctor.fizzl.eu/game") },
    { k: "exam examen safety veiligheid models modellen", en: "Agent Safety exam", nl: "Veiligheidsexamen voor agents", run: go("https://exam.fizzl.eu/") },
    { k: "wallet portemonnee agent pay betalen mcp", en: "Fizzl Agent Wallet", nl: "Fizzl Agent Wallet", run: go("https://wallet.fizzl.eu/") },
    { k: "forge tools build bouwen", en: "x402 Forge", nl: "x402 Forge", run: go("https://forge.fizzl.eu/") },
    { k: "research onderzoek articles artikelen", en: "Research", nl: "Onderzoek", run: go(HOME + "research/") },
    { k: "atlas x402 map kaart galaxy sterren stars market markt", en: "x402 Atlas: the market as a galaxy", nl: "x402 Atlas: de markt als sterrenstelsel", hint: "live", run: go("https://atlas.fizzl.eu/") },
    { k: "demo twin digital code", en: "Demo: Digital Twin", nl: "Demo: Digital Twin", hint: "↗", run: go("https://projects.fizzl.eu/digital-twin/") },
    { k: "demo replydesk mail email customer service klantenservice code", en: "Demo: ReplyDesk", nl: "Demo: ReplyDesk", hint: "↗", run: go("https://projects.fizzl.eu/replydesk/") },
    { k: "demo process agent automation code", en: "Demo: AI Process Agent", nl: "Demo: AI Process Agent", hint: "↗", run: go("https://projects.fizzl.eu/process-agent/") },
    { k: "ichimoku signal trading btc crypto", en: "Ichimoku Signal", nl: "Ichimoku Signal", hint: "x402", run: go("https://ichimoku-signal.fizzl.eu/") },
    { k: "doctor x402 check endpoint", en: "x402 Doctor", nl: "x402 Doctor", hint: "x402", run: go("https://x402-doctor.fizzl.eu/") },
    { k: "presign guard wallet safety token", en: "presign-guard", nl: "presign-guard", hint: "x402", run: go("https://presign-guard.fizzl.eu/") },
    { k: "github code source", en: "GitHub", nl: "GitHub", hint: "↗", run: go("https://github.com/Fizzl13") },
    { k: "linkedin", en: "LinkedIn", nl: "LinkedIn", hint: "↗", run: go("https://www.linkedin.com/in/fritszwager") },
    { k: "x twitter", en: "X / Twitter", nl: "X / Twitter", hint: "↗", run: go("https://x.com/x402fizzl") },
    { k: "contact email mail", en: "Email Frits", nl: "Mail Frits", run: go("mailto:frits@fizzl.eu") },
    { k: "nl nederlands dutch taal language", en: "Nederlands", nl: "Nederlands", hint: "NL", run: click('.lang-switch [data-lang="nl"]') },
    { k: "en english engels taal language", en: "English", nl: "English", hint: "EN", run: click('.lang-switch [data-lang="en"]') },
  ];
  if (document.getElementById("volumeToggle")) COMMANDS.push({ k: "sound geluid audio music muziek", en: "Sound on / off", nl: "Geluid aan / uit", run: click("#volumeToggle") });

  let pal = null, lastFocus = null;
  function openPalette() {
    if (pal) return;
    lastFocus = document.activeElement;
    pal = document.createElement("div");
    pal.className = "fx-pal-wrap";
    pal.innerHTML = `<div class="fx-pal" role="dialog" aria-modal="true" aria-label="${T("Command bar", "Commandobalk")}">
      <div class="fx-pal-in"><span>&gt;_</span><input type="text" role="combobox" aria-expanded="true" aria-controls="fx-pal-list" autocomplete="off" spellcheck="false" placeholder="${T("Go to…", "Ga naar…")}"></div>
      <ul id="fx-pal-list" role="listbox"></ul>
      <div class="fx-pal-foot"><span>↑↓ ${T("choose", "kies")}</span><span>↵ ${T("open", "open")}</span><span>esc ${T("close", "sluit")}</span></div></div>`;
    document.body.append(pal);
    const input = pal.querySelector("input"), list = pal.querySelector("ul");
    let items = [], sel = 0;
    const render = () => {
      const q = input.value.trim().toLowerCase();
      const words = q.split(/\s+/).filter(Boolean);
      items = COMMANDS.filter((c) => !words.length || words.every((w) => (c.k + " " + c.en + " " + c.nl).toLowerCase().includes(w)));
      sel = Math.min(sel, items.length - 1);
      list.replaceChildren(...items.map((c, i) => {
        const li = document.createElement("li");
        li.id = "fx-opt-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === sel));
        li.append(Object.assign(document.createElement("span"), { textContent: nl() ? c.nl : c.en }), Object.assign(document.createElement("small"), { textContent: c.hint || "" }));
        li.addEventListener("click", () => run(i));
        li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; mark(); } });
        return li;
      }));
      input.setAttribute("aria-activedescendant", items.length ? "fx-opt-" + sel : "");
    };
    const mark = () => { list.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", String(i === sel))); list.children[sel]?.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", "fx-opt-" + sel); };
    const run = (i) => { const c = items[i]; closePalette(); c && c.run(); };
    input.addEventListener("input", () => { sel = 0; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % items.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; mark(); }
      else if (e.key === "Enter") { e.preventDefault(); run(sel); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
      else if (e.key === "Tab") e.preventDefault();
    });
    pal.addEventListener("pointerdown", (e) => { if (e.target === pal) closePalette(); });
    render();
    input.focus();
  }
  function closePalette() {
    if (!pal) return;
    pal.remove(); pal = null;
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !pal)) { e.preventDefault(); pal ? closePalette() : openPalette(); }
  });

  /* ---------- 3. Live numbers ---------- */
  const dock = document.createElement("div");
  dock.className = "fx-dock";
  const live = document.createElement("a");
  live.className = "fx-live";
  live.href = HOME + "#tools";
  live.hidden = true;
  const cmdBtn = document.createElement("button");
  cmdBtn.type = "button";
  cmdBtn.className = "fx-cmd-btn";
  cmdBtn.textContent = ">_";
  cmdBtn.addEventListener("click", openPalette);
  dock.append(live, cmdBtn);
  document.body.append(dock);
  const setCmdLabel = () => { cmdBtn.title = T("Command bar (/ or Ctrl+K)", "Commandobalk (/ of Ctrl+K)"); cmdBtn.setAttribute("aria-label", cmdBtn.title); };
  setCmdLabel();

  let stats = null, shown = 0;
  const fmt = (n) => n.toLocaleString(nl() ? "nl-NL" : "en-US");
  function renderLive() {
    if (!stats || !stats.today) return;
    const n = stats.today.requests, trend = stats.btc && stats.btc.signal;
    // A page with its own place for the number ([data-live-requests], under the globe on fizzl.eu) needs no pill.
    const place = document.querySelector("[data-live-requests]");
    if (place) { place.hidden = false; count(place.querySelector("b"), n); return; }
    const word = { bullish: T("bullish", "stijgend"), bearish: T("bearish", "dalend"), neutral: T("neutral", "neutraal") }[trend];
    live.replaceChildren();
    const add = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; live.append(el); return el; };
    add("i", "");
    add("span", "LIVE");
    add("span", "·", "fx-sep");
    const num = add("b", fmt(shown));
    add("span", T("agent requests today", "agent-verzoeken vandaag"), "fx-long");
    add("span", T("today", "vandaag"), "fx-short");
    if (word) {
      add("span", "·", "fx-sep fx-long");
      add("span", `BTC ${trend === "bullish" ? "▲" : trend === "bearish" ? "▼" : "■"} ${word}`, "fx-long " + (trend === "bullish" ? "fx-up" : trend === "bearish" ? "fx-down" : ""));
    }
    live.title = T("API requests from AI agents to my four x402 services today (UTC), and the daily BTC trend from Ichimoku Signal", "API-verzoeken van AI-agents aan mijn vier x402-services vandaag (UTC), en de dagelijkse BTC-trend van Ichimoku Signal");
    live.hidden = false;
    count(num, n);
  }
  function count(num, to) {
    const from = shown, t0 = performance.now();
    if (reduce || from === to) { shown = to; num.textContent = fmt(to); return; }
    const step = (t) => { const k = Math.min(1, (t - t0) / 1400); shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); num.textContent = fmt(shown); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  async function loadStats() {
    try {
      const res = await fetch("https://x402-doctor.fizzl.eu/api/stats");
      if (!res.ok) return;
      stats = await res.json();
      renderLive();
    } catch (e) { /* offline or blocked: the pill just stays hidden */ }
  }
  loadStats();
  setInterval(() => { if (!document.hidden) loadStats(); }, 60000);
  // Follow the NL | EN switch.
  new MutationObserver(() => { setCmdLabel(); if (stats) { const s = shown; renderLive(); shown = s; } }).observe(doc, { attributes: true, attributeFilter: ["lang"] });
})();
