// A tab on the right edge with a small swarm of wallets in it: the way to x402 Doctor's payer check, where the whole swarm
// is in 3D. Pointed at (or reached with the Tab key) it slides open, and the loose bubbles turn out to hang on one wallet
// that filled them all. A tap goes straight there. Where the page's margin is wide enough it stays on the screen; on a
// narrower one it takes a free spot at the edge, where it covers no text or button, and scrolls away with the page. The look
// is in style.css (.swarm-slot, .swarm-tab); without this script the menu still has the link.
(() => {
  const slot = document.createElement("div"), tab = document.createElement("a"), root = document.documentElement;
  slot.className = "swarm-slot"; tab.className = "swarm-tab";
  tab.href = "https://x402-doctor.fizzl.eu/payer-check";
  tab.innerHTML = '<canvas aria-hidden="true"></canvas><b class="swarm-name" aria-hidden="true">Payer check</b><span class="swarm-copy"><strong>Is this wallet part of a swarm?</strong> <span>See in 3D who filled it with USDC on Base. Free, 3 checks a day.</span> <i>Open the payer check →</i></span>';
  slot.append(tab);
  // Right after the menu, so that the Tab key reaches it there and not at the end of the page.
  const menu = document.querySelector(".page > nav");
  if (menu) menu.after(slot); else document.body.append(slot);
  const canvas = tab.firstChild, c = canvas.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)");
  let W = 0, H = 0, strip = 0, open = 0, last = 0, spin = 0, frame = 0, seen = true;

  // A glass bubble, drawn once: a bright rim, almost nothing inside, a glint.
  const bubble = (rim, heart = .1) => {
    const b = document.createElement("canvas"), s = b.width = b.height = 64, g = b.getContext("2d");
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 31);
    fill.addColorStop(0, `rgba(${rim},${heart})`); fill.addColorStop(.62, `rgba(${rim},${heart + .1})`); fill.addColorStop(.9, `rgba(${rim},.95)`); fill.addColorStop(1, `rgba(${rim},0)`);
    g.fillStyle = fill; g.fillRect(0, 0, s, s);
    const glint = g.createRadialGradient(23, 20, 0, 23, 20, 9);
    glint.addColorStop(0, "rgba(255,255,255,.95)"); glint.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = glint; g.fillRect(0, 0, s, s);
    return b;
  };
  const wallet = bubble("120,246,208"), funder = bubble("247,182,92", .6);
  // The wallets: spread evenly over a ball (golden angle), each at its own distance and size.
  const wallets = Array.from({ length: 38 }, (_, i) => {
    const y = 1 - (i + .5) / 19, a = i * 2.39996, r = Math.sqrt(1 - y * y), far = .55 + .45 * ((i * 7) % 11) / 10;
    return { x: Math.cos(a) * r * far, y: y * far, z: Math.sin(a) * r * far, size: 3 + ((i * 5) % 7) * .75, drift: i * 1.7 };
  });

  const size = () => {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = box.width; H = box.height; strip = parseFloat(getComputedStyle(tab).getPropertyValue("--strip"));
    canvas.width = W * dpr; canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = (t) => {
    const e = open * open * (3 - 2 * open), cx = strip / 2 + (78 - strip / 2) * e, shut = strip * .43, cy = shut + 17 + (H / 2 - shut - 17) * e, R = shut + (68 - shut) * e;
    c.clearRect(0, 0, W, H);
    const cos = Math.cos(spin), sin = Math.sin(spin);
    const at = wallets.map((w) => {
      const loose = 1 - e, x = w.x * cos - w.z * sin, z = w.x * sin + w.z * cos, near = 1 / (1.7 - z * .6);
      return { x: cx + (x * 1.55 * near + Math.sin(t * .5 + w.drift) * .13 * loose) * R, y: cy + (w.y * (1.5 + .6 * loose) * near + Math.cos(t * .4 + w.drift) * .16 * loose) * R, z, s: w.size * near * (1.15 + .75 * e) * 1.5 };
    }).sort((a, b) => a.z - b.z);
    if (e > .01) { c.lineWidth = 1; for (const p of at) { c.strokeStyle = `rgba(247,182,92,${(.12 + .2 * (p.z + 1) / 2) * e})`; c.beginPath(); c.moveTo(cx, cy); c.lineTo(p.x, p.y); c.stroke(); } }
    let placed = e < .01;
    for (const p of at) {
      if (!placed && p.z > 0) { placed = true; c.globalAlpha = e; c.drawImage(funder, cx - 20, cy - 20, 40, 40); }
      c.globalAlpha = .4 + .6 * (p.z + 1) / 2; c.drawImage(wallet, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
    }
    c.globalAlpha = 1;
  };
  const wanted = () => tab.matches(":focus-visible") || (tab.matches(":hover:not(.shut)") && matchMedia("(hover:hover)").matches);
  const step = (now) => {
    frame = 0;
    const dt = Math.min((now - last) / 1000, .1);
    if (dt >= .03) { // about 30 pictures a second is enough for something this small
      last = now;
      open = Math.max(0, Math.min(1, open + (wanted() ? 1 : -1) * dt / .5));
      spin += dt * (.28 + .5 * open);
      if (!root.classList.contains("menu-open")) draw(now / 1000);
    }
    run();
  };
  const run = () => { if (!frame && !document.hidden && !still.matches && seen) frame = requestAnimationFrame(step); };
  const quiet = () => { if (still.matches) { open = wanted() ? 1 : 0; draw(0); } };
  const redraw = () => { size(); if (still.matches) quiet(); else draw(last / 1000); };

  // Free spots at the right edge, on a screen too narrow for a tab that stays: where in the first screens does no text, button
  // or field reach the strip? Heights are from the top of the page.
  const busy = (edge, deep) => {
    const rows = [], add = (r) => { if (r.width && r.right > edge && r.bottom + scrollY > 0 && r.top + scrollY < deep) rows.push([r.top + scrollY, r.bottom + scrollY]); };
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n; (n = texts.nextNode());) {
      if (!n.data.trim() || slot.contains(n) || n.parentElement.closest("script,style,noscript")) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) add(r);
    }
    for (const x of document.querySelectorAll("a,button,input,select,textarea,summary,nav")) if (!slot.contains(x)) for (const r of x.getClientRects()) add(r);
    return rows.sort((a, b) => a[0] - b[0]);
  };
  const free = (rows, high, from, to, near) => {
    let best = null, top = from;
    const gap = (end) => { if (end - top >= high) { const at = Math.max(top, Math.min(end - high, near - high / 2)); if (best === null || Math.abs(at + high / 2 - near) < Math.abs(best + high / 2 - near)) best = at; } };
    for (const [a, b] of rows) { gap(Math.min(a - 8, to)); top = Math.max(top, b + 8); }
    gap(to);
    return best;
  };
  let was = "", stood = null;
  const place = () => {
    const wide = root.clientWidth, side = wide >= 1364;
    slot.className = side ? "swarm-slot side" : "swarm-slot"; slot.hidden = false;
    if (!side) {
      const high = parseFloat(getComputedStyle(slot).getPropertyValue("--high")), screen = innerHeight, rows = busy(wide - (wide > 640 ? 46 : 40) - 8, screen * 3), near = stood ?? screen * .54; // where it stood, if that is still free
      let at = free(rows, high, 0, screen, near);
      if (at === null && (at = free(rows, 64, 0, screen, near)) !== null) slot.classList.add("small");
      if (at === null) at = free(rows, high, 0, screen * 3, near);
      slot.hidden = at === null; // the menu still has the link
      slot.style.top = `${at}px`; stood = at === null ? null : at + (slot.classList.contains("small") ? 32 : high / 2);
    } else { slot.style.top = ""; stood = null; }
    const now = slot.className + wide;
    if (now !== was && !slot.hidden) { was = now; redraw(); }
    run();
  };
  place();
  let later = 0;
  const soon = () => { clearTimeout(later); later = setTimeout(place, 150); };
  addEventListener("resize", () => { stood = null; soon(); }); addEventListener("load", soon); document.fonts?.ready.then(soon); setTimeout(soon, 4000); // numbers that came in later
  if (window.ResizeObserver) new ResizeObserver(soon).observe(document.body);
  if (window.IntersectionObserver) new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; run(); }).observe(slot);
  document.addEventListener("visibilitychange", run);
  for (const on of ["pointerenter", "pointerleave", "focus", "blur"]) tab.addEventListener(on, () => { tab.classList.remove("shut"); quiet(); run(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tab.matches(":hover")) { tab.classList.add("shut"); quiet(); } });
})();
