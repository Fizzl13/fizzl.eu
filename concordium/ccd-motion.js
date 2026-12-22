// fizzl.eu/concordium: the motion. A Merkle tree that grows into a block on a chain (the hero), one payment as an
// animated flow (check, pay, prove), sections that fade in, numbers that count up, and bars that fill. All of it
// stops with prefers-reduced-motion and pauses while out of sight.
(function () {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const MINT = '97,245,195';

  // ---- Reveal on scroll, count-ups, bars -------------------------------------------------------------------------
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function countUp(el) {
    const to = Number(el.dataset.count);
    if (!Number.isFinite(to) || reduce || to === 0) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const dur = to > 1000 ? 1600 : 1100;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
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
  }, { threshold: 0.15 });
  for (const el of document.querySelectorAll('.rv')) seen.observe(el);

  // ---- Hero: a Merkle tree whose root rises into Concordium (its official white symbol, left exactly as it is, with
  // its clear space kept free: nothing is drawn over or near it) -------------------------------------------------
  const canvas = $('hero-tree');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, nodes = [], mark = null, visible = true, raf = 0;
    const LEAVES = 16;
    const HEX = '0123456789abcdef';
    const rndHex = (n) => Array.from({ length: n }, () => HEX[(Math.random() * 16) | 0]).join('');
    function layout() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W > 860;
      // Concordium's mark, where it is on screen: the tree hangs centred under it, below its clear space and caption.
      const m = $('anchor-mark');
      mark = null;
      if (wide && m && m.offsetParent) {
        const mr = m.getBoundingClientRect();
        const cap = m.querySelector('figcaption');
        const bottom = Math.max(mr.bottom, cap ? cap.getBoundingClientRect().bottom : 0);
        mark = { cx: mr.left - r.left + mr.width / 2, bottom: bottom - r.top };
      }
      const span = Math.min(W * 0.44, 660);
      const x0 = mark ? mark.cx - span / 2 : W * 0.06, x1 = mark ? mark.cx + span / 2 : W * 0.94;
      const yLeaf = H * (wide ? 0.88 : 0.9), yRoot = mark ? Math.min(mark.bottom + 60, H * 0.56) : H * 0.26;
      nodes = [];
      let level = Array.from({ length: LEAVES }, (_, i) => ({ x: x0 + (x1 - x0) * (i + 0.5) / LEAVES, y: yLeaf, l: 0, label: rndHex(4) }));
      nodes.push(level);
      let l = 0;
      while (level.length > 1) {
        l++;
        const next = [];
        for (let i = 0; i < level.length; i += 2) {
          const a = level[i], b = level[i + 1];
          next.push({ x: (a.x + b.x) / 2, y: yLeaf - (yLeaf - yRoot) * (l / Math.log2(LEAVES)), l, kids: [a, b], label: rndHex(4) });
        }
        nodes.push(next);
        level = next;
      }
    }
    const CYCLE = 7200;
    const LEVELS = Math.log2(LEAVES) + 1;
    let start = performance.now(), lastCycle = -1;
    function frame(now) {
      raf = 0;
      if (!visible) return;
      const t = ((now - start) % CYCLE) / CYCLE;
      const cycle = Math.floor((now - start) / CYCLE);
      if (cycle !== lastCycle) {
        if (lastCycle >= 0) for (const lv of nodes) for (const n of lv) n.label = rndHex(4);
        lastCycle = cycle;
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const wide = W > 860;
      const growEnd = 0.62; // levels light up from leaves to root in [0, growEnd]
      const lvT = (l) => (l / (LEVELS - 1)) * growEnd;
      // Edges
      for (let l = 1; l < nodes.length; l++) {
        for (const n of nodes[l]) {
          for (const k of n.kids) {
            const k0 = lvT(l - 1), k1 = lvT(l);
            const p = Math.max(0, Math.min(1, (t - k0) / (k1 - k0)));
            ctx.strokeStyle = `rgba(${MINT},0.10)`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(n.x, n.y); ctx.stroke();
            if (p > 0) {
              ctx.strokeStyle = `rgba(${MINT},${0.55 * (t > 0.92 ? (1 - t) / 0.08 : 1)})`;
              ctx.lineWidth = 1.6;
              ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x + (n.x - k.x) * p, k.y + (n.y - k.y) * p); ctx.stroke();
            }
          }
        }
      }
      // Nodes
      ctx.font = '10px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      for (let l = 0; l < nodes.length; l++) {
        const on = t >= lvT(l);
        const fade = t > 0.92 ? (1 - t) / 0.08 : 1;
        for (const n of nodes[l]) {
          const isRoot = l === nodes.length - 1;
          const r = isRoot ? 7 : l === 0 ? 3 : 4;
          ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
          ctx.fillStyle = on ? `rgba(${MINT},${(isRoot ? 1 : 0.85) * fade + 0.15})` : `rgba(${MINT},0.18)`;
          if (on && isRoot) { ctx.shadowColor = `rgba(${MINT},0.9)`; ctx.shadowBlur = 22; }
          ctx.fill(); ctx.shadowBlur = 0;
          if (on && (wide || l > 1)) {
            ctx.fillStyle = `rgba(${MINT},${0.45 * fade})`;
            ctx.fillText(n.label, n.x, n.y + (l === 0 ? 16 : -10));
          }
        }
      }
      // The day's root becomes a block ("FZTI") and rises into Concordium: on a wide screen up to the edge of the clear
      // space under Concordium's mark, where it fades as it is registered; on a phone up and out of the picture.
      const root = nodes[nodes.length - 1][0];
      const bw = wide ? 74 : 58, bh = wide ? 34 : 28;
      const yTop = mark ? mark.bottom + 8 : H * 0.06;
      ctx.strokeStyle = `rgba(${MINT},0.16)`; ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(root.x, root.y - 8); ctx.lineTo(root.x, yTop); ctx.stroke();
      ctx.setLineDash([]);
      const moveT = Math.max(0, Math.min(1, (t - growEnd) / 0.26));
      if (moveT > 0) {
        const y = root.y - bh / 2 + (yTop - (root.y - bh / 2)) * easeOut(moveT);
        const fade = 1 - Math.max(0, Math.min(1, (moveT - 0.7) / 0.3));
        drawBlock(root.x - bw / 2, y, bw, bh, { hash: 'FZTI' }, 0.95 * fade, fade > 0.3, false);
      }
    }
    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    function drawBlock(x, y, w, h, b, alpha, hot, landed) {
      if (alpha <= 0.02) return;
      ctx.fillStyle = `rgba(4,22,22,${Math.max(0.2, alpha)})`;
      ctx.strokeStyle = `rgba(${MINT},${hot ? 0.95 : Math.max(0.15, alpha)})`;
      ctx.lineWidth = hot ? 1.6 : 1;
      if (hot) { ctx.shadowColor = `rgba(${MINT},0.6)`; ctx.shadowBlur = landed ? 18 : 10; }
      roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = `rgba(${MINT},${hot ? 1 : Math.max(0.25, alpha)})`;
      ctx.font = `${Math.max(8, h * 0.32)}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(b.hash, x + w / 2, y + h * 0.62);
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    layout();
    window.addEventListener('resize', () => { layout(); if (reduce) draw(0.7); });
    if (reduce) draw(0.7);
    else {
      new IntersectionObserver((e) => { visible = e[0].isIntersecting && !document.hidden; if (visible && !raf) raf = requestAnimationFrame(frame); }).observe(canvas);
      document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(frame); });
      raf = requestAnimationFrame(frame);
    }
  }

  // ---- One payment, as a flow -------------------------------------------------------------------------------------
  const svg = $('flow-svg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const NODES = {
      agent: { t: 'AI agent', s: 'wants an answer', k: 'Buyer' },
      seller: { t: 'Paid API', s: 'x402, badge in its card', k: 'Seller' },
      doctor: { t: 'x402 Doctor', s: 'checks the seller', k: 'Check' },
      registry: { t: 'Agent Registry', s: 'Concordium mainnet', k: 'Identity' },
      phone: { t: "Owner's phone", s: 'Concordium app', k: 'Approve' },
      facilitator: { t: 'Facilitator', s: 'sponsors the fee', k: 'Pay' },
      chain: { t: 'Concordium', s: 'memo = receipt', k: 'Prove' },
    };
    const LAYOUTS = {
      wide: { w: 1010, h: 520, bw: 180, bh: 104, at: { doctor: [300, 30], registry: [580, 30], agent: [30, 208], seller: [800, 208], phone: [300, 386], facilitator: [580, 386], chain: [800, 386] } },
      tall: { w: 420, h: 680, bw: 172, bh: 104, at: { doctor: [12, 14], registry: [236, 14], agent: [12, 196], seller: [236, 196], phone: [12, 378], chain: [236, 378], facilitator: [124, 560] } },
    };
    const STEPS = [
      { a: 'seller', b: 'agent', p: 'check', tag: '402 · 16 CCD', text: 'The seller answers 402: pay 16 CCD (about 5 cents), with a Verified by Concordium badge in its card.' },
      { a: 'agent', b: 'doctor', p: 'check', tag: 'is this seller real?', text: 'Before paying, the agent asks x402 Doctor: is this seller who its badge says?' },
      { a: 'doctor', b: 'registry', p: 'check', tag: 'badge · card hash · payTo', text: "Doctor reads Concordium's Agent Registry: is the agent Active, is this the card pinned on chain, is the payTo bound to the agent?" },
      { a: 'registry', b: 'doctor', p: 'check', tag: 'Active ✓ hash ✓ payTo ✓', text: 'The registry answers: Active, the card hash matches the chain, the payTo is the key the agent bound.' },
      { a: 'doctor', b: 'agent', p: 'check', tag: 'go ✓', text: 'Doctor says go. A copied card, a revoked agent or a swapped payout would have been a clear "don\'t pay".' },
      { a: 'agent', b: 'phone', p: 'pay', tag: 'approve 16 CCD?', text: "The agent holds no key. The owner gets the payment on the phone and approves it in the Concordium app." },
      { a: 'phone', b: 'facilitator', p: 'pay', tag: 'signed transfer, fee sponsored', text: 'The signed CCD transfer goes to the facilitator, which pays the fee: the buyer pays only the 16 CCD.' },
      { a: 'facilitator', b: 'chain', p: 'pay', tag: 'sponsored · fee paid', text: 'The facilitator signs as sponsor, pays the fee, and the transfer is finalized on Concordium mainnet.' },
      { a: 'chain', b: 'seller', p: 'prove', tag: 'paid · memo = receipt', text: "The seller is paid. The memo is the fingerprint of the receipt: what was bought, for how much, from whom." },
      { a: 'seller', b: 'agent', p: 'prove', tag: 'answer + receipt', text: "The answer arrives with a receipt the chain can prove. A complaint about this seller now counts only from people who really paid it." },
    ];
    const PHASES = { check: 'Check', pay: 'Pay', prove: 'Prove' };
    let L, rects, edges, packet, tag, tagText, tagBox, step = -1, running = false, timer = 0, raf2 = 0;
    const el = (n, attrs, parent) => { const e = document.createElementNS(NS, n); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
    function build() {
      const tall = svg.clientWidth < 640;
      L = tall ? LAYOUTS.tall : LAYOUTS.wide;
      svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
      svg.textContent = '';
      el('title', {}, svg).textContent = 'One x402 payment on Concordium: check the seller, pay with the fee sponsored, prove it on chain';
      const gEdges = el('g', {}, svg), gNodes = el('g', {}, svg);
      rects = {};
      for (const [id, [x, y]] of Object.entries(L.at)) {
        rects[id] = { x, y, w: L.bw, h: L.bh, cx: x + L.bw / 2, cy: y + L.bh / 2 };
        const g = el('g', { class: 'node', 'data-id': id }, gNodes);
        el('rect', { x, y, width: L.bw, height: L.bh, rx: 16 }, g);
        const n = NODES[id];
        el('text', { x: x + 16, y: y + 26, class: 'k' }, g).textContent = n.k;
        el('text', { x: x + 16, y: y + 56, class: 't' }, g).textContent = n.t;
        el('text', { x: x + 16, y: y + 80, class: 's' }, g).textContent = n.s;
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
      const ph = $('flow-phase');
      ph.textContent = PHASES[s.p];
      ph.className = `phase ${s.p}`;
      $('flow-text').textContent = s.text;
      for (const c of document.querySelectorAll('#flow .card')) c.classList.toggle('on', c.dataset.phase === s.p);
      const e = edges[i];
      tagText.textContent = s.tag;
      const mx = (e.p[0] + e.q[0]) / 2, my = (e.p[1] + e.q[1]) / 2;
      const w = Math.max(90, s.tag.length * 7.4 + 24);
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
    let lastW = svg.clientWidth;
    window.addEventListener('resize', () => { if (Math.abs(svg.clientWidth - lastW) > 40) { lastW = svg.clientWidth; build(); if (step >= 0) show(step); } });
    if (reduce) show(0);
    new IntersectionObserver((e) => {
      const vis = e[0].isIntersecting;
      if (vis && !running && !reduce) { running = true; loop(); }
      if (!vis && running) { running = false; clearTimeout(timer); }
    }, { threshold: 0.3 }).observe(svg);
    // Tap a card to jump to that part of the flow.
    for (const c of document.querySelectorAll('#flow .card')) c.addEventListener('click', () => { const i = STEPS.findIndex((s) => s.p === c.dataset.phase); if (i >= 0) { step = i - 1; if (!running) show(i); else loop(); } });
  }
})();
