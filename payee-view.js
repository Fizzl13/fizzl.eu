// payee-view.js: "Who really gets the money?", ERC-8478 payee verification made visible.
// The visitor gives a paid x402 endpoint; x402 Doctor's free web check (POST /api/diagnose, CORS for fizzl.eu) reads
// its 402 and the seller's ERC-8004 identity, and its payee-identity check says per payment option whether the payTo
// is bound to that agent. This draws each payout address, a line to the agent and the outcome (one of the ERC's nine).
// An endpoint without an identity gets the addresses with a dashed line to a question mark: nothing on chain ties them
// to an agent. The same file on fizzl.eu and ai.fizzl.eu.
(function () {
  const root = document.getElementById('payee-view');
  if (!root) return;
  const API = 'https://x402-doctor.fizzl.eu/api/diagnose';
  const nl = () => document.documentElement.lang === 'nl';
  const t = (en, du) => (nl() ? du : en);
  const $ = (sel) => root.querySelector(sel);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const short = (a) => (a && a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a || '');
  const NET = {
    'eip155:8453': 'Base', 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp': 'Solana', 'xrpl:0': 'XRP Ledger',
    'algorand:wGHE2Pwdvd7S12BL5FaOP20EGYesN73k': 'Algorand', 'algorand:wGHE2Pwdvd7S12BL5FaOP20EGYesN73ktiC1qzkkit8=': 'Algorand',
    'stellar:pubnet': 'Stellar', 'eip155:196': 'X Layer', 'eip155:4663': 'Robinhood Chain', 'eip155:1': 'Ethereum',
    'eip155:137': 'Polygon', 'eip155:42161': 'Arbitrum', 'eip155:10': 'Optimism', base: 'Base', solana: 'Solana',
  };
  const netName = (n) => NET[n] || n;
  // The nine outcomes of ERC-8478: tone and a plain line each.
  const OUT = {
    'verified-wallet': ['ok', ['is the agent\'s registered wallet', 'is de geregistreerde wallet van de agent']],
    'verified-delegation': ['ok', ['signed over by the agent wallet', 'ondertekend door de agent-wallet']],
    'owner-only': ['warn', ['is the identity\'s owner, not a registered agent wallet: never counted as verified', 'is de eigenaar van de identiteit, geen geregistreerde agent-wallet: telt nooit als geverifieerd']],
    'no-agent-wallet': ['warn', ['the agent registered no wallet, so nothing can confirm this address', 'de agent registreerde geen wallet, dus niets kan dit adres bevestigen']],
    mismatch: ['bad', ['is not the agent\'s wallet and has no signed delegation', 'is niet de wallet van de agent en heeft geen ondertekende delegatie']],
    'invalid-delegation': ['bad', ['has a delegation, but it does not hold', 'heeft een delegatie, maar die klopt niet']],
    'endpoint-unlisted': ['bad', ['the agent\'s registration does not list this endpoint', 'de registratie van de agent noemt dit endpoint niet']],
    'not-read': ['idle', ['could not be read: never a pass or a fail', 'kon niet gelezen worden: nooit goed of fout']],
    'no-identity': ['idle', ['no ERC-8004 identity named', 'geen ERC-8004-identiteit genoemd']],
  };

  const urlIn = $('.pv-url'), methodIn = $('.pv-method'), btn = $('.pv-check'), out = $('.pv-out');

  function idle(text) {
    out.className = 'pv-out';
    out.replaceChildren(el('p', 'tl-muted pv-idle', text || t('Pick one of Fizzl\'s services or paste a paid x402 endpoint, then check it.', 'Kies een dienst van Fizzl of plak een betaald x402-endpoint en controleer het.')));
  }

  function row(p, i, bound) {
    const [tone, line] = OUT[p.outcome] || OUT['not-read'];
    const r = el('div', `pv-row pv-${bound ? tone : 'none'}`);
    r.style.setProperty('--d', `${reduced ? 0 : 150 + i * 220}ms`);
    const left = el('div', 'pv-pay');
    left.append(el('small', '', netName(p.network)), el('strong', '', short(p.payTo)));
    left.title = p.payTo;
    const link = el('div', 'pv-link');
    link.append(el('i'));
    const verdict = el('div', 'pv-verdict');
    verdict.append(el('span', `ap-chip ap-${bound ? ({ ok: 'ok', warn: 'warn', bad: 'bad' }[tone] || 'idle') : 'idle'}`, bound ? p.outcome : t('no identity', 'geen identiteit')), el('span', 'pv-line', bound ? (p.reason && tone === 'bad' && p.outcome !== 'mismatch' ? `${line[nl() ? 1 : 0]}: ${p.reason}` : line[nl() ? 1 : 0]) : t('nothing on chain ties this address to an agent', 'niets op de chain koppelt dit adres aan een agent')));
    r.append(left, link, verdict);
    return r;
  }

  function render(report) {
    const payee = (report.checks || []).find((c) => c.id === 'payee-identity');
    const agent = (report.checks || []).find((c) => c.id === 'agent-identity');
    const accepts = (report.challenge && report.challenge.accepts) || [];
    const payees = payee && payee.payees && payee.payees.length ? payee.payees : accepts.filter((a) => a && a.payTo).map((a) => ({ network: a.network, payTo: a.payTo, outcome: 'no-identity' }));
    if (!payees.length) {
      out.className = 'pv-out pv-warn';
      out.replaceChildren(el('strong', '', t('No x402 payment request found.', 'Geen x402-betaalverzoek gevonden.')), el('p', 'tl-muted', t('This URL did not answer with a payable 402. The full check says why.', 'Deze URL antwoordde niet met een betaalbare 402. De volledige check zegt waarom.')), docLink(report));
      return;
    }
    const bound = Boolean(payee);
    const id = payees.find((p) => p.identity)?.identity;
    const tones = payees.map((p) => (OUT[p.outcome] || OUT['not-read'])[0]);
    const allOk = bound && tones.every((x) => x === 'ok');
    const anyBad = bound && tones.includes('bad');

    const head = el('div', `pv-head pv-${!bound ? 'none' : allOk ? 'ok' : anyBad ? 'bad' : 'warn'}`);
    head.append(
      el('span', `ip-verdict ip-${!bound ? 'warn' : allOk ? 'good' : anyBad ? 'bad' : 'warn'}`, !bound ? t('UNBOUND', 'NIET GEBONDEN') : allOk ? t('BOUND', 'GEBONDEN') : anyBad ? t('NOT BOUND', 'NIET GEBONDEN') : t('PARTLY', 'DEELS')),
      el('strong', '', !bound
        ? t('The seller\'s server alone says where the money goes.', 'Alleen de server van de verkoper zegt waar het geld heen gaat.')
        : allOk ? t('Every payout address is bound to this agent on chain.', 'Elk betaaladres is op de chain aan deze agent gebonden.')
          : anyBad ? t('Not every payout address belongs to this agent. An agent that verifies payees refuses those.', 'Niet elk betaaladres hoort bij deze agent. Een agent die ontvangers controleert, weigert die.')
            : t('Some payout addresses can\'t be confirmed.', 'Sommige betaaladressen zijn niet te bevestigen.')),
    );

    const stage = el('div', 'pv-stage');
    const rows = el('div', 'pv-rows');
    payees.forEach((p, i) => rows.append(row(p, i, bound)));
    const card = el('div', `pv-agent ${bound ? '' : 'pv-unknown'}`);
    if (bound && id) {
      const chain = String(id.registry || '').split(':')[1];
      card.append(
        el('small', '', t('ERC-8004 AGENT', 'ERC-8004-AGENT')),
        el('strong', '', `#${id.agentId}`),
        el('span', 'tl-muted', `${netName(`eip155:${chain}`)}${id.block ? ` · ${t('block', 'blok')} ${Number(id.block).toLocaleString(nl() ? 'nl-NL' : 'en-US')}` : ''}`),
        el('span', 'pv-wallet', id.agentWallet ? `${t('agent wallet', 'agent-wallet')} ${short(id.agentWallet)}` : t('no agent wallet registered', 'geen agent-wallet geregistreerd')),
      );
    } else {
      card.append(el('strong', 'pv-q', '?'), el('span', 'tl-muted', t('no ERC-8004 identity', 'geen ERC-8004-identiteit')));
    }
    stage.append(rows, card);

    const notes = el('div', 'pv-notes');
    if (agent && agent.message) notes.append(el('p', 'tl-muted', agent.message));
    if (!bound) notes.append(el('p', 'tl-muted', t('ERC-8478 fixes this with one rule: before paying, check that payTo is the wallet the agent registered on ERC-8004, or covered by a payee delegation that wallet signed.', 'ERC-8478 lost dit op met één regel: controleer vóór het betalen of payTo de wallet is die de agent op ERC-8004 registreerde, of gedekt is door een delegatie die die wallet ondertekende.')));
    notes.append(docLink(report));

    out.className = 'pv-out pv-done';
    out.replaceChildren(head, stage, notes);
  }

  const docLink = (report) => Object.assign(el('a', 'project-link pv-doc', t('FULL CHECK IN X402 DOCTOR ↗', 'VOLLEDIGE CHECK IN X402 DOCTOR ↗')), { href: report.share_url || `https://x402-doctor.fizzl.eu/?url=${encodeURIComponent(urlIn.value.trim())}`, target: '_blank', rel: 'noopener' });

  async function check() {
    const url = urlIn.value.trim();
    if (!/^https:\/\/\S+$/i.test(url)) { idle(t('Paste an https:// URL of a paid x402 endpoint.', 'Plak een https://-URL van een betaald x402-endpoint.')); return; }
    btn.disabled = true;
    btn.textContent = t('CHECKING…', 'CONTROLEREN…');
    out.className = 'pv-out pv-busy';
    out.replaceChildren(el('span', 'ip-scan'), el('p', 'tl-muted pv-idle', t('Reading the 402, the ERC-8004 registry and every payout address…', 'Leest de 402, het ERC-8004-register en elk betaaladres…')));
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, method: methodIn.value }) });
      const body = await res.json().catch(() => ({}));
      if (res.status === 429) throw new Error(t('The free checks for this hour are used up on your connection. Try again later.', 'De gratis checks van dit uur zijn op voor jouw verbinding. Probeer het later opnieuw.'));
      if (!res.ok) throw new Error(body.error || t(`The check answered ${res.status}.`, `De check antwoordde ${res.status}.`));
      render(body);
    } catch (err) {
      out.className = 'pv-out pv-warn';
      out.replaceChildren(el('p', 'tl-muted pv-idle', err.message));
    } finally {
      btn.disabled = false;
      btn.textContent = t('CHECK WHO GETS PAID →', 'CONTROLEER WIE BETAALD WORDT →');
    }
  }

  for (const c of root.querySelectorAll('.pv-ex')) c.addEventListener('click', () => {
    urlIn.value = c.dataset.url;
    methodIn.value = c.dataset.method || 'GET';
    for (const o of root.querySelectorAll('.pv-ex')) o.classList.toggle('active', o === c);
    check();
  });
  urlIn.addEventListener('input', () => { for (const o of root.querySelectorAll('.pv-ex')) o.classList.remove('active'); });
  urlIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
  btn.addEventListener('click', check);
  idle();
})();
