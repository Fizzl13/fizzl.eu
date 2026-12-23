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

  function show(tone, title, text, problems, links) {
    box.dataset.tone = tone; box.hidden = false;
    const parts = [el('h2', title)];
    if (text) parts.push(el('p', text));
    if (problems && problems.length) {
      const ul = el('ul');
      for (const c of problems) {
        const li = el('li', plain(c.message));
        if (c.hint) { const s = el('span'); s.append(el('b', c.status === 'fail' ? 'What to change: ' : 'Tip: '), plain(c.hint)); li.append(s); }
        ul.append(li);
      }
      parts.push(ul);
    }
    if (links && links.length) { const d = el('div', '', 'more'); d.append(...links); parts.push(d); }
    box.replaceChildren(...parts);
  }

  let asked = 0;
  async function check(raw) {
    let url = raw.trim();
    if (!url) return;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) { url = `https://${url}`; input.value = url; }
    const mine = ++asked;
    go.disabled = true; go.textContent = 'Checking…';
    show('wait', 'Calling your API…', 'The way a buying agent does. This takes a few seconds.');
    try {
      const res = await fetch(`${DOCTOR}/api/diagnose`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }), signal: AbortSignal.timeout ? AbortSignal.timeout(60000) : undefined });
      const r = await res.json().catch(() => ({}));
      if (mine !== asked) return;
      if (!res.ok || !Array.isArray(r.checks)) {
        show('wait', res.status === 429 ? 'That’s a lot of checks' : 'I couldn’t check that', res.status === 429 ? 'Wait a minute and try again.' : r.error || 'Try again in a moment.');
        return;
      }
      const fails = r.checks.filter((c) => c.status === 'fail'), warns = r.checks.filter((c) => c.status === 'warn');
      const all = fails.length ? fails : warns, top = all.slice(0, 3);
      const rest = all.length > top.length ? `The first ${top.length} of ${all.length} points:` : '';
      const report = link('Full report ↗', `${DOCTOR}/?url=${encodeURIComponent(r.url || url)}`);
      track('seller_check', { result: r.overall });
      if (r.overall === 'fail' && !r.challenge) show('bad', 'No. An agent finds nothing to pay here.', rest, top, [report, link('Start charging', '#ways')]);
      else if (r.overall === 'fail') show('bad', 'No. This stops the payment.', rest, top, [report, link('Let me fix it', '/audit/')]);
      else if (r.overall === 'warn') show('warn', 'Yes, but this can put some agents off.', rest, top, [report, link('Let me fix it', '/audit/')]);
      else show('good', 'Yes. An agent can pay this.', 'x402 Doctor found nothing that would stop a buyer.', [], [report, link('Show it with a badge ↗', `${DOCTOR}/trust?url=${encodeURIComponent(r.url || url)}`)]);
    } catch (e) {
      if (mine === asked) show('wait', 'I couldn’t check that', e && e.name === 'TimeoutError' ? 'It took longer than a minute. Is your API awake?' : 'x402 Doctor didn’t answer. Try again in a moment.');
    } finally {
      if (mine === asked) { go.disabled = false; go.textContent = 'Check it free'; }
    }
  }
  $('checkForm').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); check(input.value); });
  $('checkMine').addEventListener('click', () => { input.value = 'https://forge.fizzl.eu/p/btw-nl?amount=100&rate=21&mode=excl'; check(input.value); });

  // ---- Why agents walk away: the page carries the scan of the day it was written; this puts in the latest one. ----
  const GROUPS = { offline: ['unreachable', 'server_error', 'host_disabled'], price: ['price_very_high', 'price_above_advertised', 'price_far_above_advertised'], terms: ['challenge_mismatch', 'invalid_challenge', 'no_payable_option'] };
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
