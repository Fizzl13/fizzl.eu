// The page for sellers (fizzl.eu/gateway/): the free check, today's reasons why agents walk away, and the mail link.
(function () {
  const DOCTOR = 'https://x402-doctor.fizzl.eu';
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const track = (name, data) => { if (window.gtag) window.gtag('event', name, data); };

  // ---- The check: x402 Doctor's free diagnosis (POST /api/diagnose), in a seller's words. Nothing is paid. ----
  const box = $('answer'), input = $('checkUrl'), go = $('checkGo');
  // Doctor numbers the payment options from 0 ("accepts[0]: …"); a seller counts from 1.
  const plain = (s) => String(s || '')
    .replace(/accepts\[(\d+)\]\.([\w.]*\w)/g, (m, n, field) => `${field} in payment option ${Number(n) + 1}`)
    .replace(/accepts\[(\d+)\]/g, (m, n) => `payment option ${Number(n) + 1}`)
    .replace(/^payment option/, 'Payment option');
  const link = (text, href) => { const a = el('a', text); a.href = href; if (!href.startsWith('/') && !href.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };

  // Can an agent pay? Doctor's own verdict (pass, warn, fail) says whether something is wrong, not whether a payment
  // would go through: one broken option next to a good one is a "fail", and an API payable only with a Circle balance
  // or with test money is a "warn" or even a "pass". So this reads which agents can pay which option (`wallets`).
  // Returns { tone, title, text, points, next }: next is what helps this seller ('fix', 'start' or 'badge').
  function verdict(r) {
    const fails = r.checks.filter((c) => c.status === 'fail'), warns = r.checks.filter((c) => c.status === 'warn');
    const terms = (list) => list.filter((c) => c.group !== 'discovery'), find = (id) => r.checks.filter((c) => c.id === id);
    const agents = (Array.isArray(r.wallets) ? r.wallets : []).filter((w) => w.agent), yes = (w) => (w && w.yes) || [];
    const real = (w) => yes(w).filter((n) => !/\(testnet\)$/.test(n)), agent = (name) => agents.find((w) => w.wallet === name);
    const options = (r.challenge && r.challenge.accepts) || [];
    const broken = new Set(fails.map((c) => (Number.isInteger(c.option) ? c.option : Number((/^accepts\[(\d+)\]/.exec(c.id) || [])[1]))).filter(Number.isInteger));
    const x402 = agent('x402 agents'), other = (kind) => Array.isArray(r[kind]) && r[kind].length > 0 && !fails.some((c) => c.group === kind);
    const payable = (options.length > broken.size && (real(x402).length > 0 || real(agent('x402 Lightning agents')).length > 0)) || other('mpp') || other('l402');

    if (payable) {
      if (fails.length) return { tone: 'warn', title: 'Some agents can pay, but something is broken.', points: fails, next: 'fix' };
      if (terms(warns).length) return { tone: 'warn', title: 'Yes, but this can put some agents off.', points: terms(warns), next: 'fix' };
      const only = r.challenge ? '' : other('mpp') ? ' You take MPP only; most agents that buy pay with x402.' : ' You take Lightning only; most agents that buy pay with x402.';
      return { tone: 'good', title: 'Yes. An agent can pay this.', text: `x402 Doctor found no problem in your payment terms; it doesn’t judge your price.${only}${warns.length ? ' To be found by more agents:' : ''}`, points: warns, next: 'badge' };
    }
    if (r.challenge || (r.mpp && r.mpp.length) || (r.l402 && r.l402.length)) {
      if (fails.length) return { tone: 'bad', title: 'No. This stops the payment.', points: fails, next: 'fix' };
      if (real(agent('Circle Gateway agents')).length) return { tone: 'warn', title: 'Only agents with a Circle balance can pay.', points: find('circle-gateway'), next: 'fix' };
      if (agents.some((w) => yes(w).length)) return { tone: 'bad', title: 'Not yet. You only take test money.', points: find('testnet-only'), next: 'fix' };
      return { tone: 'warn', title: 'Only specially built agents can pay.', points: terms(warns).length ? terms(warns) : find('wallets'), next: 'fix' };
    }
    const unread = fails.filter((c) => c.id !== 'returns-402');
    if (unread.length) return { tone: 'bad', title: 'No. Your payment request can’t be read.', points: unread, next: 'fix' };
    if (fails.length) {
      const free = (r.probes || []).some((p) => p.status >= 200 && p.status < 300);
      return free ? { tone: 'bad', title: 'No. This address never asks for money.', points: fails, next: 'start' } : { tone: 'bad', title: 'No. An agent gets no price here.', points: fails, next: 'fix' };
    }
    const why = [...find('mcp-paid-tools'), ...find('returns-402')].slice(0, 1);
    return { tone: 'wait', title: 'I couldn’t see your price.', points: why, next: '' };
  }

  function show({ tone, title, text, points = [], links = [] }) {
    box.dataset.tone = tone; box.hidden = false;
    const parts = [el('h2', title)], top = points.slice(0, 3);
    if (text) parts.push(el('p', text));
    if (points.length > top.length) parts.push(el('p', `The first ${top.length} of ${points.length} points:`));
    if (top.length) {
      const ul = el('ul');
      for (const c of top) {
        const li = el('li', plain(c.message));
        if (c.hint) { const s = el('span'); s.append(el('b', c.status === 'fail' ? 'What to change: ' : 'Tip: '), plain(c.hint)); li.append(s); }
        ul.append(li);
      }
      parts.push(ul);
    }
    if (links.length) { const d = el('div', '', 'more'); d.append(...links); parts.push(d); }
    box.replaceChildren(...parts);
  }

  let asked = 0, busy = '';
  async function check(raw) {
    let url = raw.trim();
    if (!url) return;
    if (!/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(url)) { url = `https://${url}`; input.value = url; }
    if (busy === url) return;                       // a second press while the same check runs
    const mine = ++asked;
    busy = url; go.textContent = 'Checking…';
    show({ tone: 'wait', title: 'Calling your API…', text: 'The way a buying agent does. This takes a few seconds.' });
    try {
      const res = await fetch(`${DOCTOR}/api/diagnose`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }), signal: AbortSignal.timeout ? AbortSignal.timeout(60000) : undefined });
      const r = await res.json().catch(() => ({}));
      if (mine !== asked) return;
      if (!res.ok || !Array.isArray(r.checks)) {
        show(res.status === 429 ? { tone: 'wait', title: 'That’s a lot of checks', text: 'Wait a minute and try again.' } : { tone: 'wait', title: 'I couldn’t check that', text: r.error || 'Try again in a moment.' });
        return;
      }
      const v = verdict(r), at = encodeURIComponent(r.url || url);
      const next = { fix: () => link('Let me fix it', '/audit/'), start: () => link('Start charging', '#ways'), badge: () => link('Show it with a badge ↗', `${DOCTOR}/trust?url=${at}`) }[v.next];
      track('seller_check', { result: v.tone });
      show({ ...v, links: [link('Full report ↗', `${DOCTOR}/?url=${at}`), ...(next ? [next()] : [])] });
    } catch (e) {
      if (mine === asked) show({ tone: 'wait', title: 'I couldn’t check that', text: e && e.name === 'TimeoutError' ? 'It took longer than a minute. Is your API awake?' : 'x402 Doctor didn’t answer. Try again in a moment.' });
    } finally {
      if (mine === asked) { busy = ''; go.textContent = 'Check it free'; }
    }
  }
  $('checkForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) input.blur();   // puts the phone's keyboard away
    check(input.value);
  });
  $('checkMine').addEventListener('click', () => { input.value = 'https://forge.fizzl.eu/p/btw-nl?amount=100&rate=21&mode=excl'; check(input.value); });

  // ---- Why agents walk away: the page carries the scan of the day it was written; this puts in the latest one. ----
  const GROUPS = { offline: ['unreachable', 'server_error', 'host_disabled', 'retired'], price: ['price_very_high', 'price_above_advertised', 'price_far_above_advertised'], terms: ['challenge_mismatch', 'invalid_challenge', 'no_payable_option'] };
  const fmt = (n) => n.toLocaleString('en-US');
  fetch(`${DOCTOR}/api/trust/summary`).then((r) => (r.ok ? r.json() : null)).then((d) => {
    const l = d && d.latest, day = d && new Date(d.updated);
    if (!l || !Array.isArray(d.reasons) || !(l.go > 0) || isNaN(day)) return;
    const n = Object.fromEntries(d.reasons.map((r) => [r.code, Number(r.count) || 0]));
    const rows = [...document.querySelectorAll('[data-why]')].map((li) => ({ li, n: (GROUPS[li.dataset.why] || [li.dataset.why]).reduce((s, c) => s + (n[c] || 0), 0) }));
    const top = Math.max(...rows.map((r) => r.n));
    if (!(top > 0)) return;
    $('whyAll').textContent = fmt(l.go + l.caution + l.no_go + l.unreachable);
    $('whyBad').textContent = fmt(l.caution + l.no_go + l.unreachable);
    $('whyDay').textContent = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    for (const r of rows) { r.li.querySelector('b').textContent = fmt(r.n); r.li.querySelector('i').style.setProperty('--w', (r.n / top).toFixed(3)); r.li.hidden = !r.n; }
    $('whyList').append(...rows.sort((a, b) => b.n - a.n).map((r) => r.li));
  }).catch(() => {});

  // ---- ?ref=<name> (from an outreach message) goes into the mail's subject and the analytics events. ----
  let ref = '';
  try { ref = (new URLSearchParams(location.search).get('ref') || '').replace(/[^\w.-]/g, '').slice(0, 40); } catch (e) { /* no ref */ }
  $('mailInterest').href = `mailto:frits@fizzl.eu?subject=${encodeURIComponent(`Selling to AI agents${ref ? ` (${ref})` : ''}`)}&body=${encodeURIComponent('My API: \n\nWhat goes wrong: \n')}`;
  for (const a of document.querySelectorAll('.js-interest')) a.addEventListener('click', () => track('seller_interest', { ref: ref || 'direct', target: a.textContent.trim() }));
})();
