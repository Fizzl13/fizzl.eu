// fizzl.eu/concordium: the motion. A Merkle tree that grows into a block on a chain (the hero), one payment as an
// animated flow (check, pay, prove), numbers that count up, and bars that fill. All of it
// stops with prefers-reduced-motion and pauses while out of sight.
(function () {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const MINT = '97,245,195';

  // ---- Count-ups, bars -------------------------------------------------------------------------
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function countUp(el) {
    const to = Number(el.dataset.count);
    if (!Number.isFinite(to) || reduce || to === 0) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const dur = to > 1000 ? 1600 : 1100;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      if (Number(el.dataset.count) !== to) return; // ccd-live.js has put today's number there meanwhile
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  window.ccdCountUp = countUp;
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      seen.unobserve(el);
      el.classList.add('in');
      for (const c of el.querySelectorAll('[data-count]')) countUp(c);
      for (const i of el.querySelectorAll('.bt i[data-w]')) i.style.width = `${i.dataset.w}%`;
      el.dispatchEvent(new CustomEvent('ccd:seen'));
    }
  }, { rootMargin: '0px 0px -15% 0px' });
  for (const el of document.querySelectorAll('.rv')) seen.observe(el);

  // ---- Hero: a Merkle tree whose root rises towards Concordium's mark, which stands above this canvas with its clear
  // space kept free (BRAND.md): the block fades out before the top edge ----------------------------------------------
  const canvas = $('hero-tree');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const LEAVES = 16, LEVELS = Math.log2(LEAVES) + 1, CYCLE = 7200;
    let W = 0, H = 0, nodes = [], visible = true, raf = 0;
    const start = performance.now();
    function layout() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const yLeaf = H - 12, yRoot = H * 0.34;
      let level = Array.from({ length: LEAVES }, (_, i) => ({ x: 8 + (W - 16) * (i + 0.5) / LEAVES, y: yLeaf }));
      nodes = [level];
      for (let l = 1; level.length > 1; l++) {
        const next = [];
        for (let i = 0; i < level.length; i += 2) next.push({ x: (level[i].x + level[i + 1].x) / 2, y: yLeaf - (yLeaf - yRoot) * (l / (LEVELS - 1)), kids: [level[i], level[i + 1]] });
        nodes.push(next);
        level = next;
      }
    }
    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    const clamp = (k) => Math.max(0, Math.min(1, k));
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const growEnd = 0.62, lvT = (l) => (l / (LEVELS - 1)) * growEnd; // levels light up from the leaves to the root
      const fade = t > 0.92 ? (1 - t) / 0.08 : 1;
      for (let l = 1; l < nodes.length; l++) for (const n of nodes[l]) for (const k of n.kids) {
        const p = clamp((t - lvT(l - 1)) / (lvT(l) - lvT(l - 1)));
        ctx.strokeStyle = `rgba(${MINT},0.16)`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(n.x, n.y); ctx.stroke();
        if (p > 0) {
          ctx.strokeStyle = `rgba(${MINT},${0.7 * fade})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x + (n.x - k.x) * p, k.y + (n.y - k.y) * p); ctx.stroke();
        }
      }
      for (let l = 0; l < nodes.length; l++) for (const n of nodes[l]) {
        const on = t >= lvT(l);
        ctx.beginPath(); ctx.arc(n.x, n.y, l === LEVELS - 1 ? 9 : l === 0 ? 5 : 6, 0, Math.PI * 2);
        ctx.fillStyle = '#020708'; ctx.fill();
        ctx.fillStyle = `rgba(${MINT},${on ? 0.8 * fade + 0.2 : 0.2})`; ctx.fill();
      }
      // The day's root becomes a block and rises towards Concordium.
      const root = nodes[LEVELS - 1][0], k = clamp((t - growEnd) / 0.26);
      if (k > 0) {
        const y = root.y - 17 + (2 - (root.y - 17)) * easeOut(k), a = 1 - clamp((k - 0.7) / 0.3);
        if (a > 0.02) {
          ctx.fillStyle = `rgba(10,28,27,${a})`; ctx.strokeStyle = `rgba(${MINT},${a})`; ctx.lineWidth = 2;
          roundRect(root.x - 46, y, 92, 34, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = `rgba(${MINT},${a})`; ctx.font = '500 14px "IBM Plex Sans", Arial, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('today', root.x, y + 22);
        }
      }
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function frame(now) {
      raf = 0;
      if (!visible) return;
      draw(((now - start) % CYCLE) / CYCLE);
      raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
    let onScreen = true;
    layout();
    window.addEventListener('resize', () => { layout(); if (reduce) draw(0.7); });
    if (reduce) draw(0.7);
    else {
      new IntersectionObserver((e) => { onScreen = e[e.length - 1].isIntersecting; visible = onScreen && !document.hidden; wake(); }).observe(canvas);
      document.addEventListener('visibilitychange', () => { visible = onScreen && !document.hidden; wake(); });
      wake();
    }
  }

  // ---- One payment, as a flow -------------------------------------------------------------------------------------
  const svg = $('flow-svg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const NODES = {
      agent: { t: 'AI agent', s: 'wants an answer', k: 'Buyer' },
      seller: { t: 'Paid API', s: 'x402, badge in its card', st: 'badge in its card', k: 'Seller' },
      doctor: { t: 'x402 Doctor', s: 'checks the seller', k: 'Check' },
      registry: { t: 'Agent Registry', s: 'Concordium mainnet', k: 'Identity' },
      phone: { t: "Owner's phone", s: 'Concordium app', k: 'Approve' },
      facilitator: { t: 'Facilitator', s: 'sponsors the fee', k: 'Pay' },
      chain: { t: 'Concordium', s: 'memo = receipt', k: 'Prove' },
    };
    const LAYOUTS = {
      wide: { w: 1010, h: 520, bw: 180, bh: 104, at: { doctor: [300, 30], registry: [580, 30], agent: [30, 208], seller: [800, 208], phone: [300, 386], facilitator: [580, 386], chain: [800, 386] } },
      tall: { w: 420, h: 712, bw: 186, bh: 104, at: { doctor: [4, 46], registry: [230, 46], agent: [4, 228], seller: [230, 228], phone: [4, 410], chain: [230, 410], facilitator: [117, 592] } },
    };
    const STEPS = [
      { a: 'seller', b: 'agent', p: 'check', tag: '402 · $0.05 in CCD', text: 'The seller answers 402: pay about 5 cents in CCD, with a Verified by Concordium badge in its card.' },
      { a: 'agent', b: 'doctor', p: 'check', tag: 'is this seller real?', text: 'Before paying, the agent asks x402 Doctor: is this seller who its badge says?' },
      { a: 'doctor', b: 'registry', p: 'check', tag: 'badge · card hash · payTo', text: "Doctor reads Concordium's Agent Registry: is the agent Active, is this the card pinned on chain, is the payTo bound to the agent?" },
      { a: 'registry', b: 'doctor', p: 'check', tag: 'Active ✓ hash ✓ payTo ✓', text: 'The registry answers: Active, the card hash matches the chain, the payTo is the key the agent bound.' },
      { a: 'doctor', b: 'agent', p: 'check', tag: 'go ✓', text: 'Doctor says go. A copied card, a revoked agent or a swapped payout would have been a clear "don\'t pay".' },
      { a: 'agent', b: 'phone', p: 'pay', tag: 'approve $0.05?', text: "The agent holds no key. The owner gets the payment on the phone and approves it in the Concordium app." },
      { a: 'phone', b: 'facilitator', p: 'pay', tag: 'signed transfer, fee sponsored', text: 'The signed CCD transfer goes to the facilitator, which pays the fee: the buyer pays only the price.' },
      { a: 'facilitator', b: 'chain', p: 'pay', tag: 'sponsored · fee paid', text: 'The facilitator signs as sponsor, pays the fee, and the transfer is finalized on Concordium mainnet.' },
      { a: 'chain', b: 'seller', p: 'prove', tag: 'paid · memo = receipt', text: "The seller is paid. The memo is the fingerprint of the receipt: what was bought, for how much, from whom." },
      { a: 'seller', b: 'agent', p: 'prove', tag: 'answer + receipt', text: "The answer arrives with a receipt the chain can prove. A complaint about this seller now counts only from people who really paid it." },
    ];
    const tabs = document.querySelectorAll('.flow-tabs button');
    let L, rects, edges, packet, tag, tagText, tagBox, step = -1, running = false, timer = 0, raf2 = 0;
    const el = (n, attrs, parent) => { const e = document.createElementNS(NS, n); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
    // The wide picture needs about 850 px for its labels to stay readable; below that the boxes stand under each other.
    const room = () => svg.parentElement.clientWidth;
    function build() {
      const tall = room() < 900;
      svg.classList.toggle('tall', tall);
      L = tall ? LAYOUTS.tall : LAYOUTS.wide;
      svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
      svg.textContent = '';
      const gEdges = el('g', {}, svg), gNodes = el('g', {}, svg);
      rects = {};
      for (const [id, [x, y]] of Object.entries(L.at)) {
        rects[id] = { x, y, w: L.bw, h: L.bh, cx: x + L.bw / 2, cy: y + L.bh / 2 };
        const g = el('g', { class: 'node', 'data-id': id }, gNodes);
        el('rect', { x, y, width: L.bw, height: L.bh, rx: 16 }, g);
        const n = NODES[id];
        el('text', { x: x + 16, y: y + 26, class: 'k' }, g).textContent = n.k;
        el('text', { x: x + 16, y: y + 56, class: 't' }, g).textContent = n.t;
        el('text', { x: x + 16, y: y + 80, class: 's' }, g).textContent = (tall && n.st) || n.s;
      }
      edges = STEPS.map((s) => {
        const [p, q] = ends(rects[s.a], rects[s.b]);
        return { p, q, line: el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'edge' }, gEdges) };
      });
      packet = el('circle', { r: 7, class: 'packet', cx: -20, cy: -20 }, svg);
      tag = el('g', { class: 'tag', opacity: 0 }, svg);
      tagBox = el('rect', { rx: 10, height: 28 }, tag);
      tagText = el('text', { 'text-anchor': 'middle' }, tag);
    }
    // Where a line between two boxes leaves each box.
    // The offset is to the right of the direction of travel, so A→B and B→A run side by side.
    function ends(A, B) {
      const dx = B.cx - A.cx, dy = B.cy - A.cy, len = Math.hypot(dx, dy) || 1;
      const off = 9;
      const nx = (-dy / len) * off, ny = (dx / len) * off;
      const clip = (R, sx, sy) => { const tx = (R.w / 2) / Math.abs(sx || 1e-9), ty = (R.h / 2) / Math.abs(sy || 1e-9); return Math.min(tx, ty); };
      const ka = clip(A, dx / len, dy / len), kb = clip(B, dx / len, dy / len);
      return [[A.cx + (dx / len) * (ka + 4) + nx, A.cy + (dy / len) * (ka + 4) + ny], [B.cx - (dx / len) * (kb + 4) + nx, B.cy - (dy / len) * (kb + 4) + ny]];
    }
    const nodeEl = (id) => svg.querySelector(`.node[data-id="${id}"]`);
    function show(i) {
      step = i;
      const s = STEPS[i];
      for (const n of svg.querySelectorAll('.node')) n.classList.toggle('on', n.dataset.id === s.a || n.dataset.id === s.b);
      edges.forEach((e, j) => { e.line.classList.toggle('on', j === i); e.line.classList.toggle('done', j < i); });
      $('flow-text').textContent = s.text;
      for (const c of document.querySelectorAll('#flow [data-phase]')) c.classList.toggle('on', c.dataset.phase === s.p);
      for (const b of tabs) b.setAttribute('aria-pressed', String(b.dataset.phase === s.p));
      const e = edges[i];
      tagText.textContent = s.tag;
      const w = Math.max(90, s.tag.length * (L === LAYOUTS.tall ? 8.5 : 7.4) + 24);
      // The label sits on the line. On a phone two boxes stand close together: there it goes above or below them.
      const flat = Math.abs(e.p[1] - e.q[1]) < 30, tight = flat && Math.abs(e.p[0] - e.q[0]) < w + 12;
      const mx = Math.max(w / 2 + 4, Math.min(L.w - w / 2 - 4, (e.p[0] + e.q[0]) / 2));
      const my = (e.p[1] + e.q[1]) / 2 + (tight ? (e.q[0] > e.p[0] ? -1 : 1) * (L.bh / 2 + 24) : 0);
      tagBox.setAttribute('x', mx - w / 2); tagBox.setAttribute('y', my - 14); tagBox.setAttribute('width', w);
      tagText.setAttribute('x', mx); tagText.setAttribute('y', my + 5);
      tag.setAttribute('opacity', 1);
      if (reduce) { packet.setAttribute('cx', e.q[0]); packet.setAttribute('cy', e.q[1]); return; }
      const t0 = performance.now(), dur = 1100;
      cancelAnimationFrame(raf2);
      const go = (t) => {
        const k = Math.min(1, (t - t0) / dur), m = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        packet.setAttribute('cx', e.p[0] + (e.q[0] - e.p[0]) * m);
        packet.setAttribute('cy', e.p[1] + (e.q[1] - e.p[1]) * m);
        if (k < 1) raf2 = requestAnimationFrame(go);
      };
      raf2 = requestAnimationFrame(go);
    }
    function loop() {
      clearTimeout(timer);
      if (!running) return;
      const next = (step + 1) % STEPS.length;
      show(next);
      timer = setTimeout(loop, next === STEPS.length - 1 ? 4200 : 2900);
    }
    build();
    let lastW = room();
    window.addEventListener('resize', () => { if (Math.abs(room() - lastW) > 40) { lastW = room(); build(); if (step >= 0) show(step); } });
    if (reduce) show(0);
    new IntersectionObserver((e) => {
      const vis = e[e.length - 1].isIntersecting;
      if (vis && !running && !reduce) { running = true; loop(); }
      if (!vis && running) { running = false; clearTimeout(timer); }
    }, { threshold: 0.3 }).observe(svg);
    // The buttons under the picture jump to that part of the payment.
    for (const b of tabs) b.addEventListener('click', () => { const i = STEPS.findIndex((s) => s.p === b.dataset.phase); if (running) { step = i - 1; loop(); } else show(i); });
  }
})();
