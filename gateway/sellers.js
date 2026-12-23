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
  // or with test money is a "warn" or even a "pass". So this sorts every way to pay (each x402 option, MPP, Lightning)
  // into open (any agent), circle, special (its own kind of agent), test (test money), refused (Doctor only warns, but
  // the standard x402 client throws on it) or dead, and the best one decides.
  // Returns { tone, title, text, points, next }: next is what helps this seller ('fix', 'start' or 'badge').
  const TESTNET = /sepolia|devnet|edgenet|testnet|fuji|amoy|preprod|preview|^xrpl:1$|^cip34:0-[12]$|^solana:(EtWTRABZ|wnK3YuJP)|^algorand:SGO1|^tron:(3448148188|2494104990|nile|shasta|0xcd8690dc|0x94a9059e)$|^ccd:4221332d|^lnbtc:000000000933ea01|^eip155:(84532|80002|43113|181228|5042002|11155111|421614|11155420|1301|4801|1328|998|14601|97|10143|42431)$/i;
  function waysToPay(r, fails) {
    const list = (v) => (Array.isArray(v) ? v : []), is = (c, id) => c.id === id && !c.mirror;
    const about = (c, i) => c.option === i || c.id === `accepts[${i}]` || String(c.id).startsWith(`accepts[${i}]-`);
    const noVersion = fails.some((c) => is(c, 'protocol-version'));   // a header x402 clients can't place: none of its options work
    // An x402 v2 request outside the PAYMENT-REQUIRED header isn't seen by v2 clients.
    const v2 = Number(r.challenge && r.challenge.x402Version) >= 2;
    const unseen = r.checks.some((c) => c.status === 'warn' && (is(c, 'challenge-header') || (v2 && is(c, 'protocol-version'))));
    const refuses = (o, warns) => unseen
      || (warns('scheme') && (/^(eip-?3009|transferwithauthorization|exact_gasfree|exact_permit)$/i.test(o.scheme) || o.scheme === 'auth-capture'))
      || (v2 && /^(exact|upto)$/.test(o.scheme) && !String(o.network).includes(':'))
      || (warns('amount') && !/^\d+$/.test(o.amount ?? o.maxAmountRequired))
      || (warns('asset') && !/^(xrpl|nano|cloudflare)/.test(o.network) && !/^(0x[\da-f]{40}|[1-9a-hj-np-z]{32,44}|\d+|[\w.-]+\.near)$/i.test(o.asset));
    const x402 = list(r.challenge && r.challenge.accepts).map((o, i) => {
      const mine = r.checks.filter((c) => about(c, i)), warns = (field) => mine.some((c) => c.status === 'warn' && c.id === `accepts[${i}]-${field}`);
      const circle = o && o.scheme === 'exact' && o.extra && o.extra.name === 'GatewayWalletBatched';
      if (!o || noVersion || mine.some((c) => c.status === 'fail') || (circle && warns('extra'))) return 'dead';
      if (TESTNET.test(o.network)) return 'test';
      if (refuses(o, warns)) return 'refused';
      if (circle) return 'circle';
      return /^(exact|upto)$/.test(o.scheme) && !warns('scheme') && o.network !== 'cloudflare:402' ? 'open' : 'special';
    });
    // An answer that isn't 402 to a made-up credential (…-bad-credential) is a bug, but it stops nobody who really pays.
    const oneGood = r.checks.some((c) => c.id === 'mpp-fields' && c.status !== 'fail');
    const badFields = fails.some((c) => /^mpp-(amount|recipient|currency|chain|stripe)$/.test(c.id));
    const mpp = list(r.mpp).map((c) => {
      const expired = fails.some((f) => f.id === 'mpp-expires' && c.expires && f.message.includes(c.expires));
      if (c.error || expired || !c.id || !c.realm || !c.intent || !/^[^A-Z]+$/.test(c.method || '') || (badFields && !oneGood)) return 'dead';
      return TESTNET.test(`eip155:${c.request && c.request.methodDetails && c.request.methodDetails.chainId}`) ? 'test' : 'open';
    });
    const badInvoice = fails.some((c) => c.group === 'l402' && c.id !== 'l402-bad-credential');
    const l402 = list(r.l402).map(() => (badInvoice ? 'dead' : r.checks.some((c) => c.id === 'l402-network' && c.status === 'warn') ? 'test' : 'open'));
    return { x402, mpp, l402 };
  }

  function verdict(r) {
    const fails = r.checks.filter((c) => c.status === 'fail'), warns = r.checks.filter((c) => c.status === 'warn');
    const terms = (list) => list.filter((c) => c.group !== 'discovery'), find = (...ids) => r.checks.filter((c) => ids.includes(c.id));
    const ways = waysToPay(r, fails), all = [...ways.x402, ...ways.mpp, ...ways.l402], can = (kind) => all.includes(kind);

    if (can('open')) {
      if (terms(fails).length) return { tone: 'warn', title: 'Some agents can pay, but something is broken.', points: fails, next: 'fix' };
      if (terms(warns).length) return { tone: 'warn', title: 'Yes, but this can put some agents off.', points: [...fails, ...terms(warns)], next: 'fix' };
      if (fails.length) return { tone: 'warn', title: 'Yes, but agents may not find you.', points: fails, next: 'fix' };
      const only = ways.x402.some((w) => w === 'open' || w === 'circle' || w === 'special') ? '' : ` You take ${ways.mpp.includes('open') ? 'MPP' : 'Lightning'} only; most agents that buy pay with x402.`;
      return { tone: 'good', title: 'Yes. An agent can pay this.', text: `x402 Doctor found no problem in your payment terms; it doesn’t judge your price.${only}${warns.length ? ' To be found by more agents:' : ''}`, points: warns, next: 'badge' };
    }
    if (can('circle')) return { tone: 'warn', title: 'Only agents with a Circle balance can pay.', points: [...fails, ...find('circle-gateway')], next: 'fix' };
    if (can('special')) {
      return { tone: 'warn', title: 'Only specially built agents can pay.', text: 'Most agents pay with the “exact” scheme on a chain such as Base or Solana. Add an option like that to reach them.',
        points: [...fails, ...r.checks.filter((c) => /^accepts\[\d+\]-scheme$/.test(c.id) && c.status !== 'pass')], next: 'fix' };
    }
    if (can('test')) return { tone: 'bad', title: 'Not yet. You only take test money.', text: 'Agents that buy pay with real money, most often USDC on Base or Solana. Add an option on a main network.', points: fails, next: 'fix' };
    if (can('refused')) {
      const why = warns.filter((c) => !c.mirror && /^(challenge-header|protocol-version|accepts\[\d+\]-(scheme|network|amount|asset))$/.test(c.id));
      return { tone: 'bad', title: 'No. Standard x402 agents refuse this.', points: [...fails, ...why], next: 'fix' };
    }
    if (r.challenge || all.length) return { tone: 'bad', title: 'No. This stops the payment.', points: [...fails, ...find('circle-gateway').length ? warns.filter((c) => /^accepts\[\d+\]-extra$/.test(c.id)) : []], next: 'fix' };

    const unread = terms(fails).filter((c) => c.id !== 'returns-402');
    if (unread.length) return { tone: 'bad', title: 'No. Your payment request can’t be read.', points: unread, next: 'fix' };
    if (fails.length) {
      const got = (Array.isArray(r.probes) ? r.probes : []).map((p) => p.status);
      const free = got.some((s) => s >= 200 && s < 300) && !got.some((s) => s === 401 || s === 403 || s >= 500);
      return free ? { tone: 'bad', title: 'No. This address never asks for money.', points: fails, next: 'start' } : { tone: 'bad', title: 'No. An agent gets no price here.', points: fails, next: 'fix' };
    }
    return { tone: 'wait', title: 'I couldn’t see your price.', points: [...find('mcp-payment-required').filter((c) => c.status !== 'pass'), ...find('mcp-paid-tools'), ...find('returns-402')].slice(0, 1), next: '' };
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
