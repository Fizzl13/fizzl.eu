// trust-live.js: the x402 Trust Index, live. x402 Doctor checks every paid x402 endpoint it can find once a day;
// this shows the latest scan from the same data as atlas.fizzl.eu (GET /api/trust/atlas, ~240 KB gzipped, loaded
// when the section comes into view): the totals, what changed since the previous scan per seller (a ticker), 30
// days of verdicts as a chart (filtered by the network a seller accepts) and a seller lookup with its endpoints
// (GET /api/trust/seller). The same file on fizzl.eu and ai.fizzl.eu.
(function () {
  const root = document.getElementById('trust-live');
  if (!root) return;
  const API = 'https://x402-doctor.fizzl.eu';
  const nl = () => document.documentElement.lang === 'nl';
  const t = (en, du) => (nl() ? du : en);
  const $ = (sel) => root.querySelector(sel);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
  const fmt = (n) => Number(n).toLocaleString(nl() ? 'nl-NL' : 'en-US');
  const NET_NAMES = { eip155: 'EVM (Base & co)', solana: 'Solana', xrpl: 'XRP Ledger', algorand: 'Algorand', tempo: 'Tempo (MPP)', stellar: 'Stellar', aptos: 'Aptos', sui: 'Sui', near: 'NEAR' };
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let data = null, net = -1;

  function countUp(node, to, suffix = '') {
    if (reduced) { node.textContent = fmt(to) + suffix; return; }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 1200);
      node.textContent = fmt(p < 1 ? Math.round(to * (1 - (1 - p) ** 3)) : to) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const onNet = (s) => net < 0 || (data.sellers[s][5] & (1 << net)) !== 0;
  // The map carries at most 1,000 endpoints of one seller, as a sample. The true counts of those sellers are beside it (seller_days).
  const exact = () => new Map(data.seller_days || []);

  // Per day: go, caution, no-go, unreachable, counted over the endpoints of sellers that accept the network.
  function daily() {
    const days = data.days.map(() => ({ g: 0, c: 0, n: 0, x: 0 })), whole = exact();
    for (const [s, counts] of whole) if (onNet(s)) counts.forEach(([g, c, n, x], i) => { const d = days[i]; d.g += g; d.c += c; d.n += n; d.x += x; });
    for (const e of data.endpoints) {
      if (whole.has(e[0]) || !onNet(e[0])) continue;
      const h = e[1];
      for (let i = 0; i < h.length; i++) { const k = h[i]; if (k !== '-') days[i][k]++; }
    }
    return days;
  }

  // What changed since each endpoint's previous scan, per seller: payable again, or stopped answering.
  function changes() {
    const fixed = new Map(), broke = new Map();
    for (const e of data.endpoints) {
      const h = e[1], now = h[h.length - 1];
      if (now === '-') continue;
      let prev = null;
      for (let i = h.length - 2; i >= 0; i--) if (h[i] !== '-') { prev = h[i]; break; }
      if (!prev) continue;
      const map = (prev === 'n' || prev === 'x') && (now === 'g' || now === 'c') ? fixed : (prev === 'g' || prev === 'c') && (now === 'n' || now === 'x') ? broke : null;
      if (map) map.set(e[0], (map.get(e[0]) || 0) + 1);
    }
    // Of a sampled seller the change is an estimate: as large a share of all its endpoints.
    const whole = exact(), sampled = new Map();
    for (const e of data.endpoints) if (whole.has(e[0])) sampled.set(e[0], (sampled.get(e[0]) || 0) + 1);
    const list = (map, up) => [...map].map(([s, n]) => ({ site: data.sellers[s][0], n: sampled.has(s) ? Math.round((n * data.sellers[s][2]) / sampled.get(s)) : n, about: sampled.has(s), up }));
    return [...list(fixed, true), ...list(broke, false)].sort((a, b) => b.n - a.n).slice(0, 24);
  }

  function renderStats() {
    const days = daily(), today = days[days.length - 1];
    const scanned = today.g + today.c + today.n + today.x;
    const sellers = data.sellers.filter((_, i) => onNet(i));
    countUp($('[data-stat="endpoints"]'), sellers.reduce((sum, s) => sum + s[2], 0));
    countUp($('[data-stat="payable"]'), scanned ? Math.round(((today.g + today.c) / scanned) * 1000) / 10 : 0, '%');
    countUp($('[data-stat="sellers"]'), sellers.length);
    countUp($('[data-stat="scanned"]'), scanned);
  }

  function renderTicker() {
    const items = changes();
    const track = $('.tlv-track');
    if (!items.length) { track.replaceChildren(el('span', 'tlv-item', t('No changes since the previous scan.', 'Geen veranderingen sinds de vorige scan.'))); return; }
    const make = () => items.map((c) => {
      const s = el('span', `tlv-item ${c.up ? 'tlv-up' : 'tlv-down'}`);
      s.append(el('b', '', c.up ? '▲' : '▼'), el('span', '', c.site), el('em', '', `${c.about ? t('about ', 'ongeveer ') : ''}${c.up ? t(`${fmt(c.n)} payable again`, `${fmt(c.n)} weer betaalbaar`) : t(`${fmt(c.n)} stopped answering`, `${fmt(c.n)} gestopt met antwoorden`)}`));
      return s;
    });
    track.replaceChildren(...make(), ...make()); // twice, for a seamless loop
    track.style.animationDuration = `${Math.max(30, items.length * 4)}s`;
  }

  function renderChart() {
    const days = daily();
    const svg = $('.tlv-chart');
    const W = 600, H = 220, pad = 4, bw = W / days.length;
    const max = Math.max(1, ...days.map((d) => d.g + d.c + d.n + d.x));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.replaceChildren();
    days.forEach((d, i) => {
      let y = H;
      const g = svgEl('g', { class: 'tlv-bar', tabindex: '0' });
      for (const [k, cls] of [['g', 'go'], ['c', 'caution'], ['n', 'nogo'], ['x', 'down']]) {
        const h = (d[k] / max) * (H - 8);
        if (h <= 0) continue;
        y -= h;
        g.append(svgEl('rect', { x: (i * bw + pad / 2).toFixed(1), y: y.toFixed(1), width: (bw - pad).toFixed(1), height: h.toFixed(1), class: `tlv-${cls}`, style: reduced ? '' : `animation-delay:${i * 18}ms` }));
      }
      const total = d.g + d.c + d.n + d.x;
      const label = `${data.days[i]}: ${fmt(total)} ${t('checked', 'gecontroleerd')} · ${fmt(d.g)} go · ${fmt(d.c)} ${t('caution', 'let op')} · ${fmt(d.n)} no-go · ${fmt(d.x)} ${t('unreachable', 'onbereikbaar')}`;
      g.append(svgEl('rect', { x: (i * bw).toFixed(1), y: 0, width: bw.toFixed(1), height: H, class: 'tlv-hit' }));
      const title = svgEl('title', {}); title.textContent = label; g.append(title);
      const show = () => { $('.tlv-tip').textContent = label; };
      g.addEventListener('mouseenter', show); g.addEventListener('focus', show); g.addEventListener('click', show);
      svg.append(g);
    });
    const last = days.length - 1, d = days[last];
    $('.tlv-tip').textContent = `${data.days[last]}: ${fmt(d.g + d.c + d.n + d.x)} ${t('checked', 'gecontroleerd')} · ${fmt(d.g)} go · ${fmt(d.c)} ${t('caution', 'let op')} · ${fmt(d.n)} no-go · ${fmt(d.x)} ${t('unreachable', 'onbereikbaar')}`;
  }

  function renderNets() {
    const box = $('.tlv-nets');
    const chip = (i, label) => {
      const b = el('button', `dt-chip${i === net ? ' active' : ''}`, label);
      b.type = 'button';
      b.addEventListener('click', () => { net = i; renderNets(); renderStats(); renderChart(); });
      return b;
    };
    box.replaceChildren(chip(-1, t('All networks', 'Alle netwerken')), ...data.networks.map((n, i) => [i, n]).filter(([i]) => data.sellers.some((s) => s[5] & (1 << i))).map(([i, n]) => chip(i, NET_NAMES[n] || n)));
  }

  // Seller lookup: the atlas row (size, kind, price, 30 days) at once, then its endpoints from /api/trust/seller.
  const VERDICT = { go: 'good', caution: 'warn', no_go: 'bad', unreachable: 'bad', not_scanned: 'neutral' };
  let lookupReq = 0;
  async function lookup(raw) {
    const q = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    const out = $('.tlv-seller');
    if (!q) return;
    const idx = data.sellers.findIndex((s) => s[0] === q || q.endsWith(`.${s[0]}`));
    const mine = ++lookupReq;
    out.hidden = false;
    if (idx < 0) { out.replaceChildren(el('p', 'tl-muted', t(`No scanned endpoints for ${q} in the index.`, `Geen gescande endpoints voor ${q} in de index.`))); return; }
    const s = data.sellers[idx];
    const strip = el('div', 'tlv-strip');
    const perDay = data.days.map(() => ({ ok: 0, all: 0 }));
    const whole = exact().get(idx);
    if (whole) whole.forEach(([g, c, n, x], i) => { perDay[i].ok = g + c; perDay[i].all = g + c + n + x; });
    else for (const e of data.endpoints) if (e[0] === idx) for (let i = 0; i < e[1].length; i++) { const k = e[1][i]; if (k !== '-') { perDay[i].all++; if (k === 'g' || k === 'c') perDay[i].ok++; } }
    perDay.forEach((d, i) => {
      const cell = el('i', d.all === 0 ? 'tlv-none' : d.ok === d.all ? 'tlv-all' : d.ok === 0 ? 'tlv-zero' : 'tlv-some');
      cell.title = `${data.days[i]}: ${d.all ? `${d.ok}/${d.all} ${t('payable', 'betaalbaar')}` : t('not scanned', 'niet gescand')}`;
      strip.append(cell);
    });
    const head = el('div', 'tlv-seller-head');
    head.append(el('strong', '', s[0]), el('span', 'tl-muted', `${fmt(s[2])} ${t('endpoints', 'endpoints')} · ${data.categories[s[1]]?.name || ''}${s[4] ? ` · ${t('median', 'mediaan')} $${s[4]}` : ''}`));
    const list = el('ul', 'tlv-eps');
    out.replaceChildren(head, strip, el('div', 'tlv-strip-legend tl-muted', t('30 days, one square a day: all payable, some, none, not scanned', '30 dagen, één vakje per dag: alles betaalbaar, een deel, niets, niet gescand')), list);
    list.append(el('li', 'tl-muted', t('Loading its endpoints…', 'Endpoints laden…')));
    try {
      const res = await fetch(`${API}/api/trust/seller?host=${encodeURIComponent(s[0])}`);
      const body = await res.json();
      if (mine !== lookupReq) return;
      if (!res.ok) throw new Error(body.error || res.status);
      list.replaceChildren(...body.endpoints.slice(0, 8).map((ep) => {
        const li = el('li');
        const a = Object.assign(el('a', '', ep.url.replace(/^https:\/\//, '')), { href: `${API}/?url=${encodeURIComponent(ep.url)}`, target: '_blank', rel: 'noopener' });
        li.append(el('span', `ap-chip ap-${VERDICT[ep.verdict] === 'good' ? 'ok' : VERDICT[ep.verdict] || 'warn'}`, ep.verdict.replace('_', '-')), a, el('span', 'tl-muted', ep.price_usd ? `$${ep.price_usd}` : ''));
        return li;
      }), ...(body.total > 8 ? [el('li', 'tl-muted', t(`and ${fmt(body.total - 8)} more`, `en nog ${fmt(body.total - 8)}`))] : []));
    } catch (err) {
      if (mine === lookupReq) list.replaceChildren(el('li', 'tl-muted', t('Its endpoint list is not available right now.', 'De lijst met endpoints is nu niet beschikbaar.')));
    }
  }

  async function load() {
    try {
      const res = await fetch(`${API}/api/trust/atlas`);
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
    } catch {
      $('.tlv-tip').textContent = t('The Trust Index is loading on the server. Try again in a minute.', 'De Trust Index laadt op de server. Probeer het over een minuut opnieuw.');
      return;
    }
    root.classList.add('tlv-ready');
    $('.tlv-updated').textContent = `${t('Scan of', 'Scan van')} ${data.days[data.days.length - 1]}`;
    const dl = $('#tlvSellers');
    dl.replaceChildren(...data.sellers.slice(0, 600).map((s) => Object.assign(document.createElement('option'), { value: s[0] })));
    renderNets(); renderStats(); renderTicker(); renderChart();
  }

  $('.tlv-find').addEventListener('click', () => lookup($('.tlv-q').value));
  $('.tlv-q').addEventListener('keydown', (e) => { if (e.key === 'Enter') lookup($('.tlv-q').value); });
  $('.tlv-track').addEventListener('click', (e) => { const item = e.target.closest('.tlv-item'); const site = item && item.querySelector('span')?.textContent; if (site && data) { $('.tlv-q').value = site; lookup(site); } });
  // Load when the section comes near the screen, not with the page.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '400px' });
    io.observe(root);
  } else load();
})();
