// figures.js: the picture an article of fizzl.eu opens with, drawn from the numbers in its own legend.
//   <figure class="pic" data-pic="field" data-unit="10">
//     <ul class="key"><li data-n="1382" class="k4"><b>1,382</b> …</li> …</ul>
//     <figcaption>…</figcaption>
//   </figure>
// field: every bubble is data-unit things (1 unless told otherwise), one colour per legend line. With class "boxes" every line
//   gets a glass of its own, with class "hollow" the bubbles are empty.
// rows:  every legend line is a row of data-of bubbles, data-n of them filled.
// morse: spells data-text in Morse code.
// route: .stops are the steps, and every line of .lanes ends at step data-to; data-past: the steps it doesn't need.
// The other kinds (sizes, bars, dots, split, keys, grid, classes, nest) are HTML and doc.css alone; this file only starts them when they come into view.
// Without this file the legend and the caption still say it all.
(() => {
  const figs = [...document.querySelectorAll("figure.pic")];
  if (!figs.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const COLORS = { k1: "#45dba8", k2: "#5b9df0", k3: "#f7b65c", k4: "#ff7261", k5: "#6f8f88" };
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const colorOf = (li) => COLORS[Object.keys(COLORS).find((k) => li.classList.contains(k))] || COLORS.k1;

  // One bubble, drawn once per colour and size.
  const mix = (hex, to, part) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[16, 8, 0].map((s, i) => Math.round(((n >> s) & 255) * (1 - part) + to[i] * part)).join(",")})`;
  };
  function sprite(color, r, dpr, hollow) {
    const c = el("canvas"), size = Math.ceil((r + 1.5) * 2 * dpr), g = c.getContext("2d");
    c.width = c.height = size;
    g.scale(dpr, dpr);
    const m = size / dpr / 2;
    g.beginPath(); g.arc(m, m, r, 0, 7);
    if (hollow) {
      const rim = g.createRadialGradient(m + r * 0.18, m + r * 0.2, r * 0.35, m, m, r);
      rim.addColorStop(0, color + "12"); rim.addColorStop(0.72, color + "30"); rim.addColorStop(1, color + "b0");
      g.fillStyle = rim; g.fill();
      g.beginPath(); g.arc(m, m, r - 0.6, 0, 7);
      g.lineWidth = 1.2; g.strokeStyle = mix(color, [255, 255, 255], 0.15); g.stroke();
    } else {
      const body = g.createRadialGradient(m - r * 0.32, m - r * 0.38, r * 0.05, m, m, r);
      body.addColorStop(0, mix(color, [255, 255, 255], 0.55)); body.addColorStop(0.42, color); body.addColorStop(1, mix(color, [2, 12, 12], 0.42));
      g.fillStyle = body; g.fill();
    }
    if (r > 2.6) {
      g.beginPath(); g.ellipse(m - r * 0.36, m - r * 0.42, r * 0.24, r * 0.15, -0.7, 0, 7);
      g.fillStyle = `rgba(255,255,255,${hollow ? 0.55 : 0.75})`; g.fill();
    }
    return c;
  }

  // Places for n bubbles in a width × height box, honeycomb, and the largest radius they fit with.
  function honeycomb(n, width, height, maxR) {
    const count = (r) => {
      const step = r * 2.16, rows = Math.floor((height - 2 * r) / (step * 0.866)) + 1, cols = Math.floor((width - 2 * r - step / 2) / step) + 1;
      return rows > 0 && cols > 0 ? { step, rows, cols } : { rows: 0, cols: 0 };
    };
    let lo = 0.8, hi = maxR;
    for (let i = 0; i < 24; i++) { const r = (lo + hi) / 2, { rows, cols } = count(r); if (rows * cols >= n) lo = r; else hi = r; }
    const { step, rows, cols } = count(lo), spots = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) spots.push({ x: lo + x * step + (y % 2 ? step / 2 : 0), y: height - lo - y * step * 0.866, row: y });
    return { r: lo, spots, step };
  }

  function field(fig) {
    const lines = [...fig.querySelectorAll(".key li")], unit = Number(fig.dataset.unit) || 1;
    const boxes = fig.classList.contains("boxes"), hollow = fig.classList.contains("hollow");
    const groups = lines.map((li) => ({ li, color: colorOf(li), n: Number(li.dataset.n) ? Math.max(1, Math.round(Number(li.dataset.n) / unit)) : 0 }));
    const total = groups.reduce((s, g) => s + g.n, 0);
    const canvas = el("canvas", "pic-field"), g = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true"); // the legend and the caption say it
    fig.prepend(canvas);
    let W = 0, H = 0, dpr = 1, bubbles = [], glasses = [], sprites = [], raf = 0, on = false, only = -1, mouse = null, t0 = 0;

    function layout() {
      const w = Math.round(fig.clientWidth - parseFloat(getComputedStyle(fig).paddingLeft) * 2);
      const sharp = Math.min(2, devicePixelRatio || 1);
      if (!w || (w === W && sharp === dpr)) return false;
      W = w; dpr = sharp;
      const tall = W < 560;
      H = Math.round(boxes ? (tall ? 210 : 250) : tall ? Math.min(W * 0.92, 200 + total * 0.4) : total < 40 ? 190 : 300);
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = `${H}px`;
      const places = [];
      glasses = [];
      if (boxes) {
        const gap = 20, bw = (W - gap * (groups.length - 1)) / groups.length, pad = 14;
        const most = Math.max(...groups.map((x) => x.n)), { r, spots } = honeycomb(most, bw - pad * 2, H - pad * 2 - 34, 24);
        groups.forEach((x, i) => {
          glasses.push({ x: i * (bw + gap), w: bw });
          for (const s of spots.slice(0, x.n)) places.push({ x: i * (bw + gap) + pad + s.x, y: s.y + 34 + pad, i, r });
        });
      } else {
        const kinds = groups.filter((x) => x.n).length;
        const between = kinds > 1 ? 14 : 0;
        const along = tall ? H : W, free = along - between * (kinds - 1);
        const { r, spots } = honeycomb(total, tall ? W : free, tall ? free : H, total < 16 ? 42 : 26);
        // Along the longer side, so that a group is one block with an edge as short as it can be.
        spots.sort(tall ? (a, b) => b.y - a.y || a.x - b.x : (a, b) => a.x - b.x || b.y - a.y);
        let at = 0, shift = 0;
        groups.forEach((x, i) => {
          if (!x.n) return;
          for (const s of spots.slice(at, at + x.n)) places.push({ x: s.x + (tall ? 0 : shift), y: s.y - (tall ? shift : 0), i, r });
          at += x.n; shift += between;
        });
        const xs = places.map((p) => p.x), ys = places.map((p) => p.y);
        const dx = (W - Math.min(...xs) - Math.max(...xs)) / 2, dy = (H - Math.min(...ys) - Math.max(...ys)) / 2;
        for (const p of places) { p.x += dx; p.y += dy; }
      }
      const r = places.length ? places[0].r : 4;
      sprites = groups.map((x) => sprite(x.color, r, dpr, hollow));
      const old = bubbles;
      bubbles = places.map((p, i) => ({ ...p, tx: p.x, ty: p.y, x: on && old[i] ? p.x : p.x + Math.sin(i * 7.3) * 26, y: on && old[i] ? p.y : H + 20 + (i * 37 % 160), vx: 0, vy: 0, wait: (tall ? H - p.y : p.x) / along(tall) * 700 + (i * 53 % 160) }));
      draw();
      return true;
    }
    const along = (tall) => (tall ? H : W);

    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      glasses.forEach((b, i) => {
        g.globalAlpha = 1; g.lineWidth = 1.5; g.strokeStyle = "rgba(244,248,247,.34)"; g.fillStyle = "rgba(244,248,247,.03)";
        g.beginPath(); g.moveTo(b.x + 1, 34); g.lineTo(b.x + 1, H - 24); g.arcTo(b.x + 1, H - 1, b.x + 24, H - 1, 22); g.lineTo(b.x + b.w - 24, H - 1); g.arcTo(b.x + b.w - 1, H - 1, b.x + b.w - 1, H - 24, 22); g.lineTo(b.x + b.w - 1, 34); g.fill(); g.stroke();
        g.fillStyle = "#f4f8f7"; g.textAlign = "center"; g.font = '600 24px "IBM Plex Sans Condensed",Arial,sans-serif';
        g.fillText(groups[i].li.querySelector("b").textContent, b.x + b.w / 2, 22);
      });
      for (const b of bubbles) {
        const s = sprites[b.i], half = s.width / dpr / 2;
        g.globalAlpha = only < 0 || only === b.i ? 1 : 0.16;
        g.drawImage(s, b.x - half, b.y - half, half * 2, half * 2);
      }
      g.globalAlpha = 1;
    }
    function step(now) {
      raf = 0;
      const t = now - t0;
      let busy = false;
      for (const b of bubbles) {
        if (t < b.wait) { busy = true; continue; }
        let ax = (b.tx - b.x) * 0.035, ay = (b.ty - b.y) * 0.035;
        if (mouse) {
          const dx = b.x - mouse.x, dy = b.y - mouse.y, reach = 34 + b.r, d = Math.hypot(dx, dy) || 1;
          if (d < reach) { const f = (reach - d) / reach * 2.4; ax += dx / d * f; ay += dy / d * f; }
        }
        b.vx = (b.vx + ax) * 0.8; b.vy = (b.vy + ay) * 0.8;
        b.x += b.vx; b.y += b.vy;
        if (Math.abs(b.vx) + Math.abs(b.vy) > 0.02 || Math.abs(ax) + Math.abs(ay) > 0.007) busy = true; // also at rest against the mouse
      }
      draw();
      if (busy) wake();
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const settle = () => { for (const b of bubbles) { b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0; } draw(); };

    canvas.addEventListener("pointermove", (e) => {
      if (!on || still.matches) return;
      const box = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - box.left, y: e.clientY - box.top };
      wake();
    });
    for (const gone of ["pointerleave", "pointerup", "pointercancel"]) canvas.addEventListener(gone, () => { mouse = null; if (on) wake(); });
    groups.forEach((x, i) => {
      x.li.addEventListener("pointerenter", () => { only = x.n && groups.length > 1 ? i : -1; draw(); });
      x.li.addEventListener("pointerleave", () => { only = -1; draw(); });
    });
    layout();
    const again = () => { if (layout() && on) settle(); };
    new ResizeObserver(again).observe(fig);
    addEventListener("resize", again); // another zoom or a sharper screen at the same width
    document.fonts?.ready.then(draw);
    return (atOnce) => { on = true; if (atOnce || still.matches) return settle(); t0 = performance.now(); wake(); };
  }

  function rows(fig) {
    fig.style.setProperty("--max", Math.max(...[...fig.querySelectorAll(".key li")].map((li) => Number(li.dataset.of))));
    for (const li of fig.querySelectorAll(".key li")) {
      const line = el("span", "row"), n = Number(li.dataset.n), of = Number(li.dataset.of);
      line.setAttribute("aria-hidden", "true");
      for (let i = 0; i < of; i++) { const b = el("i", i < n ? "" : "no"); b.style.setProperty("--i", i); line.append(b); }
      li.append(line);
    }
  }

  const CODE = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----." };
  function morse(fig) {
    const out = el("div", "morse");
    out.setAttribute("aria-hidden", "true");
    let i = 0;
    for (const word of fig.dataset.text.split(" ")) {
      const w = el("span", "word");
      for (const letter of word) {
        const l = el("span", "letter"), code = el("span", "code"), name = el("b");
        for (const sign of CODE[letter.toLowerCase()]) { const s = el("i", sign === "-" ? "long" : ""); s.style.setProperty("--i", i++); code.append(s); }
        name.textContent = letter; name.style.setProperty("--i", i++);
        l.append(code, name); w.append(l);
      }
      out.append(w);
    }
    fig.style.setProperty("--n", i);
    fig.prepend(out);
  }

  function route(fig) {
    const n = fig.querySelectorAll(".stops li").length, lanes = [...fig.querySelectorAll(".lanes li")];
    fig.style.setProperty("--n", n);
    let on = false;
    lanes.forEach((li, i) => {
      const to = Number(li.dataset.to), past = (li.dataset.past || "").split(" ").map(Number), track = el("span", "track");
      track.setAttribute("aria-hidden", "true"); // the line itself says it
      for (let k = 1; k <= n; k++) {
        const stop = el("i", k > to ? "" : past.includes(k) ? "past" : "on");
        stop.textContent = k; stop.style.setProperty("--k", k - 1); track.append(stop);
      }
      track.append(el("span", "ball"));
      li.style.setProperty("--to", to); li.style.setProperty("--i", i);
      li.append(track);
      const again = () => {
        if (!on || still.matches) return;
        li.style.setProperty("--i", 0); li.classList.remove("go"); void track.offsetWidth; li.classList.add("go");
      };
      li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") again(); });
      li.addEventListener("click", again);
    });
    return () => { on = true; for (const li of lanes) li.classList.add("go"); };
  }

  const KINDS = { field, rows, morse, route };
  const starts = new Map(figs.map((fig) => [fig, KINDS[fig.dataset.pic]?.(fig)]));
  for (const fig of figs) fig.classList.add("ready");
  const show = (fig, atOnce) => { fig.classList.add("in"); starts.get(fig)?.(atOnce); };
  // As soon as its top is a quarter of the window in: that also works for a figure taller than the window.
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); show(e.target); }
  }, { rootMargin: "0px 0px -25% 0px" });
  for (const fig of figs) seen.observe(fig);
  addEventListener("beforeprint", () => { for (const fig of figs) show(fig, true); });
})();
