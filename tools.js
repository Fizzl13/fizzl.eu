// FIZZL Tools for AI agents: live free demos of the five x402 services.
(function () {
  const API = {
    ichimoku: 'https://ichimoku-signal.fizzl.eu',
    doctor: 'https://x402-doctor.fizzl.eu',
    presign: 'https://presign-guard.fizzl.eu',
    plaintext: 'https://plaintext.fizzl.eu',
    buy: 'https://buy.fizzl.eu',
  };
  const $ = (id) => document.getElementById(id);
  if (!$('tools')) return;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const badge = (tone, text) => el('span', `tl-badge tl-${tone}`, text);
  const muted = (text) => el('span', 'tl-muted', text);
  async function getJson(url, init) {
    const res = await fetch(url, init);
    let body = null;
    try { body = await res.json(); } catch { /* not JSON */ }
    if (!res.ok) throw new Error((body && body.error) || `The service answered ${res.status}. Try again in a minute.`);
    return body;
  }
  const post = (url, data) => getJson(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });

  // Tabs; each demo loads the first time its tab opens.
  const loaded = {};
  const loaders = { ichimoku: () => { loadTrend('BTC-USDT'); loadSetup(); }, presign: () => checkToken('base', '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'), buy: () => pickFor('weather forecast for Amsterdam tomorrow'), plaintext: () => showScenario(0) };
  let opened = false;
  function openTab(name) {
    opened = true;
    for (const t of document.querySelectorAll('.tl-tab')) { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); }
    for (const p of document.querySelectorAll('.tl-panel')) p.hidden = p.id !== `tl-${name}`;
    if (!loaded[name] && loaders[name]) { loaded[name] = true; loaders[name](); }
  }
  // A tab click puts its name in the address bar, so the link opens that tool.
  for (const t of document.querySelectorAll('.tl-tab')) t.addEventListener('click', () => {
    openTab(t.dataset.tab);
    try { history.replaceState(null, '', `#${t.dataset.tab}`); } catch { /* file:// or a sandbox */ }
  });
  // Direct links to one tool: fizzl.eu/#doctor (or #tl-doctor) opens that tab.
  const TABS = ['presign', 'buy', 'doctor', 'ichimoku', 'plaintext'];
  function openFromHash() {
    const name = decodeURIComponent(location.hash.slice(1)).toLowerCase().replace(/^tl-/, '');
    if (!TABS.includes(name)) return false;
    openTab(name);
    // Straight to the tabs, below the fixed menu bar.
    const tabs = document.querySelector('.tl-tabs') || $('tools');
    const nav = document.querySelector('nav');
    window.scrollTo(0, tabs.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight : 0) - 12);
    // On a phone the tab row scrolls sideways: bring the opened tab into view.
    const tab = document.querySelector(`.tl-tab[data-tab="${name}"]`);
    if (tab && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = tab.offsetLeft - tabs.offsetLeft - 20;
    return true;
  }
  window.addEventListener('hashchange', openFromHash);
  const chips = (container, onPick) => {
    for (const c of container.querySelectorAll('.dt-chip')) c.addEventListener('click', () => {
      for (const o of container.querySelectorAll('.dt-chip')) o.classList.toggle('active', o === c);
      onPick(c);
    });
  };

  // Ichimoku: free daily trend + yesterday's #1 setup.
  const WHY = { above_cloud: 'Price above the cloud: uptrend', below_cloud: 'Price below the cloud: downtrend', in_cloud: 'Price inside the cloud: no clear trend' };
  const TONE = { bullish: 'good', bearish: 'bad', neutral: 'neutral' };
  let trendReq = 0;
  async function loadTrend(pair) {
    const mine = ++trendReq;
    $('tl-trend').replaceChildren(muted('Loading…'));
    try {
      const d = await getJson(`${API.ichimoku}/api/trend/${encodeURIComponent(pair)}`);
      if (mine !== trendReq) return;
      $('tl-trend').replaceChildren(badge(TONE[d.signal] || 'neutral', d.signal), muted(`${pair.replace('-USDT', '')} · daily chart · ${WHY[d.cloud_position] || d.cloud_position}`));
    } catch (err) { if (mine === trendReq) $('tl-trend').replaceChildren(muted(err.message)); }
  }
  async function loadSetup() {
    try {
      const d = await getJson(`${API.ichimoku}/setups/preview`);
      const s = d.setup;
      if (!s) { $('tl-setup').textContent = 'No setup met the filters 24 hours ago.'; return; }
      const r = d.since;
      const since = !r ? '' : r.result === 'open' ? ` Since then: ${r.r >= 0 ? '+' : ''}${r.r} R, still open.` : ` Since then: ${r.result.replace(/_/g, ' ')}, ${r.r >= 0 ? '+' : ''}${r.r} R.`;
      $('tl-setup').textContent = `${s.pair.replace('-USDT', '')} ${s.direction}: entry ${s.entry}, stop ${s.stop}, target ${s.target_1} (risk/reward ${s.risk_reward_1}).${since}`;
    } catch (err) { $('tl-setup').textContent = err.message; }
  }
  chips($('tl-coins'), (c) => loadTrend(c.dataset.pair));

  // x402 Doctor: free endpoint check.
  const MARK = { pass: ['✓', 'good'], warn: ['!', 'warn'], fail: ['✕', 'bad'], info: ['·', 'neutral'] };
  $('tl-diagnose').addEventListener('click', async () => {
    const url = $('tl-url').value.trim();
    const btn = $('tl-diagnose');
    if (!url) return;
    btn.disabled = true; btn.textContent = 'CHECKING…';
    $('tl-doctor-out').hidden = false;
    $('tl-doctor-overall').replaceChildren(muted('Calling the endpoint the way a paying agent would…'));
    $('tl-doctor-checks').replaceChildren();
    try {
      const r = await post(`${API.doctor}/api/diagnose`, { url });
      const [, tone] = MARK[r.overall] || MARK.info;
      const counts = ['fail', 'warn', 'pass'].map((s) => `${r.checks.filter((c) => c.status === s).length} ${s}`).join(' · ');
      $('tl-doctor-overall').replaceChildren(badge(tone, r.overall), muted(counts));
      const order = { fail: 0, warn: 1, pass: 2, info: 3 };
      $('tl-doctor-checks').replaceChildren(...[...r.checks].sort((a, b) => order[a.status] - order[b.status]).slice(0, 8).map((c) => {
        const [mark, t] = MARK[c.status] || MARK.info;
        const li = el('li');
        li.append(el('b', `tl-${t}`, mark), el('span', '', c.message));
        return li;
      }));
    } catch (err) {
      $('tl-doctor-overall').replaceChildren(muted(err.message));
    } finally { btn.disabled = false; btn.textContent = 'CHECK ENDPOINT →'; }
  });

  // presign-guard: free quick token verdict.
  const VERDICT = { green: 'good', orange: 'warn', red: 'bad' };
  async function checkToken(chain, address) {
    $('tl-token-out').replaceChildren(muted('Checking…'));
    try {
      const d = await getJson(`${API.presign}/v1/token/quick?chain=${encodeURIComponent(chain)}&address=${encodeURIComponent(address)}`);
      $('tl-token-out').replaceChildren(badge(VERDICT[d.verdict] || 'neutral', d.verdict), muted(`${d.grade || ''} · ${chain} · the reasons and market data are in the paid check ($0.01)`));
    } catch (err) { $('tl-token-out').replaceChildren(muted(err.message)); }
  }
  chips($('tl-tokens'), (c) => { $('tl-token').value = ''; checkToken(c.dataset.chain, c.dataset.address); });
  $('tl-token-go').addEventListener('click', () => {
    const a = $('tl-token').value.trim();
    if (!a) return;
    for (const o of $('tl-tokens').querySelectorAll('.dt-chip')) o.classList.remove('active');
    checkToken(a.startsWith('0x') ? 'base' : 'solana', a);
  });
  $('tl-token').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('tl-token-go').click(); });

  // Fizzl Buy: the free pick (which paid API it would buy for a need, and why); buying itself is $0.02 over x402.
  const hostOf = (u) => { try { return new URL(u).host; } catch { return u; } };
  let pickReq = 0;
  async function pickFor(need) {
    const req = ++pickReq;
    $('tl-pick-out').replaceChildren(muted('Searching the x402 Bazaar for a seller with a good track record…'));
    $('tl-pick-more').replaceChildren();
    try {
      const d = await getJson(`${API.buy}/v1/pick?need=${encodeURIComponent(need)}`);
      if (req !== pickReq) return;
      if (!d.pick) { $('tl-pick-out').replaceChildren(badge('neutral', 'none'), muted('No paid API with a good track record answers this within $0.01. Try other words.')); return; }
      const r = d.pick.record || {};
      $('tl-pick-out').replaceChildren(badge('good', hostOf(d.pick.url)), muted(`$${d.pick.price_usd} · paid out on ${r.payableDays} of the last ${r.days} days`));
      const line = (mark, text) => { const li = el('li'); li.append(el('b', 'tl-good', mark), el('span', '', text)); return li; };
      const about = String(d.pick.description || '');
      $('tl-pick-more').replaceChildren(
        line('→', about.length > 160 ? `${about.slice(0, 157).trimEnd()}…` : about),
        ...(d.alternatives || []).map((a) => line('·', `Next if it doesn't deliver: ${hostOf(a.url)} ($${a.price_usd})`)),
        line('$', 'Fizzl Buy buys it for $0.02 and returns the checked answer; nothing is charged when no service delivers.'),
      );
    } catch (err) { if (req === pickReq) $('tl-pick-out').replaceChildren(muted(err.message)); }
  }
  chips($('tl-needs'), (c) => { $('tl-need').value = ''; pickFor(c.dataset.need); });
  $('tl-need-go').addEventListener('click', () => {
    const need = $('tl-need').value.trim();
    if (need.length < 3) return;
    for (const o of $('tl-needs').querySelectorAll('.dt-chip')) o.classList.remove('active');
    pickFor(need);
  });
  $('tl-need').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('tl-need-go').click(); });

  // PlainText is paused from 16 Oct until 1 Nov 2026 (Render's free hours used up); after that the notice goes by itself.
  const PLAIN_BACK = Date.parse('2026-11-01T00:00:00Z');
  if (Date.now() >= PLAIN_BACK) document.querySelectorAll('.tl-paused').forEach((el) => el.remove());

  // PlainText: the fixed sample approvals of the free demo.
  const SCENARIOS = [
    { function: 'approve', token: 'USDC', spender: '0x7a3f...92e1', spender_verified: false, approved_amount: 'unlimited', duration: 'until manually revoked', spender_age_days: 4 },
    { function: 'setApprovalForAll', collection: 'BoredApeYachtClub', operator: '0x1e0049...marketplace', operator_verified: true, operator_label: 'OpenSea Seaport 1.6', approved: 'all tokens', duration: 'until manually revoked' },
    { function: 'permit2', token: 'ETH (wrapped)', spender: 'Uniswap Universal Router', spender_verified: true, approved_amount: '0.5 ETH', duration: 'expires in 30 minutes' },
  ];
  let scenario = 0;
  function showScenario(i) {
    scenario = i;
    $('tl-scenario-json').textContent = JSON.stringify(SCENARIOS[i], null, 2);
    $('tl-plain-out').hidden = true;
  }
  chips($('tl-scenarios'), (c) => showScenario(Number(c.dataset.scenario)));
  // PlainText answers e.g. SAFE, CAUTION, RISK or RISKY; unknown words stay neutral.
  const PLAIN_TONE = { safe: 'good', low: 'good', ok: 'good', caution: 'warn', medium: 'warn', warning: 'warn', review: 'warn', risk: 'bad', risky: 'bad', high: 'bad', danger: 'bad', dangerous: 'bad', revoke: 'bad' };
  $('tl-explain').addEventListener('click', async () => {
    const btn = $('tl-explain');
    btn.disabled = true; btn.textContent = 'EXPLAINING…';
    $('tl-plain-out').hidden = false;
    $('tl-plain-verdict').replaceChildren(muted('The AI reads the approval…'));
    $('tl-plain-text').textContent = '';
    try {
      const d = await post(`${API.plaintext}/api/demo-explain`, { data: SCENARIOS[scenario] });
      const v = String(d.verdict || '');
      $('tl-plain-verdict').replaceChildren(badge(PLAIN_TONE[v.toLowerCase().split(/\W/)[0]] || 'neutral', v || 'explained'));
      $('tl-plain-text').textContent = d.explanation || '';
    } catch (err) {
      $('tl-plain-verdict').replaceChildren(muted(Date.now() < PLAIN_BACK ? 'PlainText is offline until 1 November.' : err.message));
    } finally { btn.disabled = false; btn.textContent = 'EXPLAIN IT →'; }
  });

  // A link to one tool opens it; otherwise start the first demo once the section is near the screen.
  if (!openFromHash()) {
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); if (!opened) openTab('presign'); }
    }, { rootMargin: '300px' }) : null;
    if (io) io.observe($('tools')); else openTab('presign');
  }
})();
