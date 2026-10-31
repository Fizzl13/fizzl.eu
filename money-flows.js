// money-flows.js: "Where the money goes", the x402 payments x402 Doctor counts on-chain, as a moving flow map.
// Left: the networks; right: the payout addresses paid most in the last 7 complete days, plus all others together.
// Each band is as wide as the money (or the number of payments) that went that way; the dots run faster and denser
// where more payments were made. Data: GET x402-doctor.fizzl.eu/api/trust/payments?network=… (CORS *), one call per
// network, loaded when the section scrolls into view. A network that answers no list yet is left out.
// The same file on fizzl.eu and ai.fizzl.eu.
(function () {
  const root = document.getElementById('money-flows');
  if (!root) return;
  const API = 'https://x402-doctor.fizzl.eu/api/trust/payments?network=';
  const NETS = [
    { id: 'base', label: 'Base', color: '#5b8def', explorer: 'https://basescan.org/address/' },
    { id: 'solana', label: 'Solana', color: '#b88cf6', explorer: 'https://solscan.io/account/' },
    { id: 'xrpl', label: 'XRP Ledger', color: '#e6edf0', explorer: 'https://xrpscan.com/account/' },
    { id: 'algorand', label: 'Algorand', color: '#61f5c3', explorer: 'https://allo.info/account/' },
    { id: 'stellar', label: 'Stellar', color: '#fdba74', explorer: 'https://stellar.expert/explorer/public/account/' },
    { id: 'xlayer', label: 'X Layer', color: '#94a3b8', explorer: 'https://www.oklink.com/xlayer/address/' },
  ];
  const SVGNS = 'http://www.w3.org/2000/svg';
  const nl = () => document.documentElement.lang === 'nl';
  const t = (en, du) => (nl() ? du : en);
  const $ = (sel) => root.querySelector(sel);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const svgEl = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const fmt = (n) => Math.round(n).toLocaleString(nl() ? 'nl-NL' : 'en-US');
  const usd = (n) => (n >= 100 ? `$${fmt(n)}` : `$${n.toFixed(2)}`);
  const short = (a) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);
  const isFizzl = (s) => s.name === 'Fizzl' || (s.hosts || []).some((h) => /(^|\.)fizzl\.eu$/.test(h));
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let nets = [];        // networks with a list: { ...NET, total, days, sellers }
  let metric = 'usd';   // 'usd' or 'payments'
  let focus = null;     // a network id to highlight, or null
  let bands = [];       // drawn bands, for the dots: { net, x0, x1, y0, y1, w, rate }
  let visible = false;

  // ---- data ----
  async function load() {
    const lists = await Promise.all(NETS.map((n) => fetch(API + n.id).then((r) => (r.ok ? r.json() : null)).catch(() => null)));
    nets = NETS.map((n, i) => ({ ...n, list: lists[i] })).filter((n) => n.list && n.list.sellers && n.list.sellers.length)
      .map((n) => ({ ...n, days: n.list.days.length, total: n.list.total || { payments: n.list.sellers.reduce((a, s) => a + s.payments, 0), usd: n.list.sellers.reduce((a, s) => a + s.usd, 0), payers: null }, paid: n.list.paid, sellers: n.list.sellers }));
    if (!nets.length) throw new Error(t('The payment counts are not available right now. Try again later.', 'De betalingstellingen zijn nu niet beschikbaar. Probeer het later opnieuw.'));
    renderStats();
    renderChips();
    render();
    root.classList.add('mf-ready');
    const latest = nets.map((n) => n.list.as_of).filter(Boolean).sort().pop();
    if (latest) $('.mf-updated').textContent = `${t('Counted', 'Geteld')} ${latest.slice(0, 16).replace('T', ' ')} UTC`;
  }

  function countUp(node, to, money) {
    const start = performance.now(), dur = reduced ? 0 : 1200;
    const step = (now) => {
      const k = dur ? Math.min(1, (now - start) / dur) : 1;
      const v = to * (1 - Math.pow(1 - k, 3));
      node.textContent = money ? `$${fmt(v)}` : fmt(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function renderStats() {
    const sum = (f) => nets.reduce((a, n) => a + (f(n) || 0), 0);
    countUp($('[data-mf="usd"]'), sum((n) => n.total.usd), true);
    countUp($('[data-mf="payments"]'), sum((n) => n.total.payments));
    countUp($('[data-mf="paid"]'), sum((n) => n.paid));
    $('[data-mf="nets"]').textContent = String(nets.length);
  }
  function renderChips() {
    const box = $('.mf-nets');
    const chip = (id, label, color) => {
      const b = el('button', `dt-chip${focus === id ? ' active' : ''}`, label);
      b.type = 'button';
      if (color) b.prepend(Object.assign(el('i', 'mf-dot'), { style: `background:${color}` }));
      b.addEventListener('click', () => { focus = focus === id ? null : id; renderChips(); render(); });
      return b;
    };
    box.replaceChildren(chip(null, t('All networks', 'Alle netwerken')), ...nets.map((n) => chip(n.id, n.label, n.color)));
  }

  // ---- layout and drawing ----
  const val = (x) => (metric === 'usd' ? x.usd : x.payments);
  function render() {
    const svg = $('.mf-svg');
    const W = svg.clientWidth || 900;
    const narrow = W < 640;
    const H = narrow ? 460 : 520;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    const canvas = $('.mf-dots');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.height = `${H}px`;
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);

    // The receivers: the top ones over all networks, and one node for every other paid address.
    const topN = narrow ? 6 : 9;
    const all = nets.flatMap((n) => n.sellers.map((s) => ({ ...s, net: n })));
    all.sort((a, b) => val(b) - val(a));
    const top = all.slice(0, topN);
    const rest = nets.map((n) => {
      const shown = top.filter((s) => s.net === n).reduce((a, s) => a + val(s), 0);
      return { net: n, v: Math.max(0, val(n.total) - shown) };
    });
    const restTotal = rest.reduce((a, r) => a + r.v, 0);

    const padTop = 18, padBottom = 18, gapL = 12, gapR = narrow ? 10 : 12;
    const xL = narrow ? 86 : 120, xR = W - (narrow ? 118 : 210), nodeW = 10;
    const leftTotal = nets.reduce((a, n) => a + val(n.total), 0);
    const rightCount = top.length + (restTotal > 0 ? 1 : 0);
    const minH = 4;
    const scaleL = (H - padTop - padBottom - gapL * (nets.length - 1) - minH * nets.length) / leftTotal;
    const scaleR = (H - padTop - padBottom - gapR * (rightCount - 1) - minH * rightCount) / leftTotal;

    // Left nodes.
    let y = padTop;
    const left = nets.map((n) => { const h = minH + val(n.total) * scaleL; const node = { n, y, h, cursor: y }; y += h + gapL; return node; });
    // Right nodes.
    y = padTop;
    const right = top.map((s) => { const h = minH + val(s) * scaleR; const node = { s, y, h, cursor: y }; y += h + gapR; return node; });
    let restNode = null;
    if (restTotal > 0) restNode = { rest: true, y, h: minH + restTotal * scaleR, cursor: y };

    svg.replaceChildren();
    const gBands = svgEl('g', { class: 'mf-bands' });
    const gNodes = svgEl('g', { class: 'mf-nodes' });
    svg.append(gBands, gNodes);
    bands = [];
    const band = (ln, rn, v, net, hover) => {
      if (v <= 0) return;
      const wl = Math.max(1, (v / val(ln.n.total)) * ln.h);
      const wr = Math.max(1, rn.rest ? (v / restTotal) * rn.h : rn.h);
      const y0 = ln.cursor, y1 = rn.cursor;
      ln.cursor += wl; rn.cursor += wr;
      const x0 = xL + nodeW, x1 = xR, mx = (x0 + x1) / 2;
      const d = `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1} L${x1},${y1 + wr} C${mx},${y1 + wr} ${mx},${y0 + wl} ${x0},${y0 + wl} Z`;
      const p = svgEl('path', { d, fill: net.color, class: 'mf-band' });
      if (focus && focus !== net.id) p.classList.add('mf-dim');
      p.addEventListener('mouseenter', hover);
      p.addEventListener('click', hover);
      gBands.append(p);
      const count = rn.rest ? restPayments(net) : rn.s.payments;
      bands.push({ net, x0, x1, y0: y0 + wl / 2, y1: y1 + wr / 2, wl, wr, rate: Math.log10(1 + count) });
    };
    const restPayments = (net) => Math.max(0, net.total.payments - top.filter((s) => s.net === net).reduce((a, s) => a + s.payments, 0));

    for (const rn of right) band(left.find((l) => l.n === rn.s.net), rn, val(rn.s), rn.s.net, () => detail(rn.s));
    if (restNode) for (const r of rest) band(left.find((l) => l.n === r.net), restNode, r.v, r.net, () => detailRest(r.net));

    // Node bars and labels; a label moves off its node's middle only as far as needed to stay clear of the next.
    const spread = (centers, gap) => {
      const ys = centers.slice();
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap);
      const over = ys.length ? ys[ys.length - 1] - (H - 14) : 0;
      if (over > 0) { ys[ys.length - 1] -= over; for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - gap); }
      return ys.map((y) => Math.max(10, y));
    };
    const labelGap = 30;
    const leftY = spread(left.map((l) => l.y + l.h / 2), labelGap);
    const rightY = spread([...right.map((r) => r.y + r.h / 2), ...(restNode ? [restNode.y + restNode.h / 2] : [])], labelGap);
    const text = (x, yy, str, cls, anchor) => { const e = svgEl('text', { x, y: yy, class: cls, 'text-anchor': anchor || 'start' }); e.textContent = str; return e; };
    left.forEach((l, i) => {
      const dim = focus && focus !== l.n.id;
      gNodes.append(svgEl('rect', { x: xL, y: l.y, width: nodeW, height: l.h, rx: 2, fill: l.n.color, class: dim ? 'mf-dim' : '' }));
      const cy = leftY[i];
      gNodes.append(text(xL - 10, cy - 2, l.n.label, `mf-label${dim ? ' mf-dim' : ''}`, 'end'));
      gNodes.append(text(xL - 10, cy + 12, metric === 'usd' ? usd(l.n.total.usd) : fmt(l.n.total.payments), `mf-sub${dim ? ' mf-dim' : ''}`, 'end'));
    });
    right.forEach((r, i) => {
      const dim = focus && focus !== r.s.net.id;
      const g = svgEl('g', { class: `mf-recv${dim ? ' mf-dim' : ''}`, tabindex: '0' });
      g.append(svgEl('rect', { x: xR, y: r.y, width: nodeW, height: r.h, rx: 2, fill: r.s.net.color }));
      const cy = rightY[i];
      if (Math.abs(cy - (r.y + r.h / 2)) > 3) g.append(svgEl('path', { d: `M${xR + nodeW + 1},${r.y + r.h / 2} L${xR + nodeW + 7},${cy - 6}`, class: 'mf-lead' }));
      g.append(text(xR + nodeW + 10, cy - 2, isFizzl(r.s) ? 'Fizzl' : short(r.s.pay_to), 'mf-label'));
      g.append(text(xR + nodeW + 10, cy + 12, narrow ? (metric === 'usd' ? usd(r.s.usd) : fmt(r.s.payments)) : metric === 'usd' ? `${usd(r.s.usd)} · ${fmt(r.s.payments)} ${t('payments', 'betalingen')}` : `${fmt(r.s.payments)} ${t('payments', 'betalingen')} · ${usd(r.s.usd)}`, 'mf-sub'));
      g.addEventListener('mouseenter', () => detail(r.s));
      g.addEventListener('click', () => detail(r.s));
      g.addEventListener('focus', () => detail(r.s));
      gNodes.append(g);
    });
    if (restNode) {
      gNodes.append(svgEl('rect', { x: xR, y: restNode.y, width: nodeW, height: restNode.h, rx: 2, fill: '#3b4a4a' }));
      const cy = rightY[rightY.length - 1];
      const others = nets.reduce((a, n) => a + n.paid, 0) - top.length;
      gNodes.append(text(xR + nodeW + 10, cy - 2, narrow ? t(`${fmt(others)} others`, `${fmt(others)} andere`) : t(`${fmt(others)} other addresses`, `${fmt(others)} andere adressen`), 'mf-label'));
      gNodes.append(text(xR + nodeW + 10, cy + 12, metric === 'usd' ? usd(restTotal) : `${fmt(restTotal)} ${t('payments', 'betalingen')}`, 'mf-sub'));
      const hit = svgEl('rect', { x: xR, y: restNode.y, width: W - xR, height: Math.max(restNode.h, 28), fill: 'transparent', class: 'mf-hit' });
      hit.addEventListener('mouseenter', () => detailRest(focus ? nets.find((n) => n.id === focus) : nets[0]));
      gNodes.append(hit);
    }
    if (!$('.mf-detail').dataset.set) detail(top[0]);
  }

  // ---- the detail card ----
  function detail(s) {
    if (!s) return;
    const box = $('.mf-detail');
    box.dataset.set = '1';
    const n = s.net;
    const flags = [];
    if (s.closed_loop) flags.push(el('li', 'mf-flag mf-warn', t('Sent USDC back to payers that paid it: part of this may be the seller paying itself.', 'Stuurde USDC terug naar betalers die het betaalden: een deel kan de verkoper zijn die zichzelf betaalt.')));
    if (s.payers_wide) flags.push(el('li', 'mf-flag', t(`${s.payers_wide} of its ${s.payers} payers pay 10 or more sellers: checkers or agent fleets.`, `${s.payers_wide} van de ${s.payers} betalers betalen 10 of meer verkopers: checkers of agentvloten.`)));
    const avg = s.payments ? s.usd / s.payments : 0;
    const a = Object.assign(el('a', 'mf-link', t('VIEW ON THE EXPLORER ↗', 'BEKIJK IN DE EXPLORER ↗')), { href: n.explorer + s.pay_to, target: '_blank', rel: 'noopener' });
    box.replaceChildren(
      el('div', 'mf-detail-net', n.label),
      el('strong', 'mf-detail-addr', isFizzl(s) ? `Fizzl · ${short(s.pay_to)}` : short(s.pay_to)),
      (() => {
        const grid = el('div', 'mf-detail-grid');
        for (const [v, k] of [[usd(s.usd), t('received', 'ontvangen')], [fmt(s.payments), t('payments', 'betalingen')], [s.payers_at_least ? `${fmt(s.payers)}+` : fmt(s.payers), t('payers', 'betalers')], [`$${avg < 0.01 ? avg.toFixed(4) : avg.toFixed(2)}`, t('per payment', 'per betaling')]]) {
          const d = el('div'); d.append(el('b', '', v), el('small', '', k)); grid.append(d);
        }
        return grid;
      })(),
      ...(flags.length ? [(() => { const u = el('ul', 'mf-flags'); u.append(...flags); return u; })()] : []),
      el('p', 'tl-muted mf-days', t(`Last ${n.days} complete days on ${n.label}.`, `Laatste ${n.days} volle dagen op ${n.label}.`)),
      a,
    );
  }
  function detailRest(net) {
    const box = $('.mf-detail');
    box.dataset.set = '1';
    box.replaceChildren(
      el('div', 'mf-detail-net', net.label),
      el('strong', 'mf-detail-addr', t('All other payout addresses', 'Alle andere betaaladressen')),
      el('p', 'tl-muted', t(`${fmt(net.paid)} payout addresses on ${net.label} were paid in the last ${net.days} days: ${usd(net.total.usd)} in ${fmt(net.total.payments)} payments.`, `${fmt(net.paid)} betaaladressen op ${net.label} werden betaald in de laatste ${net.days} dagen: ${usd(net.total.usd)} in ${fmt(net.total.payments)} betalingen.`)),
    );
  }

  // ---- the moving dots ----
  const dots = [];
  function bez(p0, p1, p2, p3, k) { const m = 1 - k; return m * m * m * p0 + 3 * m * m * k * p1 + 3 * m * k * k * p2 + k * k * k * p3; }
  let last = 0;
  function frame(now) {
    if (!visible) { last = 0; return; }
    requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const canvas = $('.mf-dots');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bands) {
      if (focus && focus !== b.net.id) continue;
      if (Math.random() < b.rate * dt * 2.2) dots.push({ b, k: 0, off: Math.random() - 0.5, v: 0.22 + Math.random() * 0.12 });
    }
    for (let i = dots.length - 1; i >= 0; i--) {
      const d = dots[i];
      d.k += d.v * dt;
      if (d.k >= 1 || (focus && focus !== d.b.net.id)) { dots.splice(i, 1); continue; }
      const b = d.b, mx = (b.x0 + b.x1) / 2;
      const x = bez(b.x0, mx, mx, b.x1, d.k);
      const w = b.wl + (b.wr - b.wl) * d.k;
      const yy = bez(b.y0, b.y0, b.y1, b.y1, d.k) + d.off * Math.max(0, w - 3);
      ctx.globalAlpha = Math.sin(Math.PI * d.k) * 0.95;
      ctx.fillStyle = b.net.color;
      ctx.beginPath();
      ctx.arc(x, yy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---- wiring ----
  for (const b of root.querySelectorAll('.mf-metric .dt-chip')) b.addEventListener('click', () => {
    metric = b.dataset.metric;
    for (const o of root.querySelectorAll('.mf-metric .dt-chip')) o.classList.toggle('active', o === b);
    dots.length = 0;
    render();
  });
  let resizeTimer = null;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (nets.length) { dots.length = 0; render(); } }, 200); });

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    load().catch((err) => { $('.mf-detail').replaceChildren(el('p', 'tl-muted', err.message)); });
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) start();
        const was = visible;
        visible = e.isIntersecting && !reduced;
        if (visible && !was) requestAnimationFrame(frame);
      }
    }, { rootMargin: '200px' }).observe(root);
  } else { start(); }
})();
