// fizzl.eu/concordium/proof#census: the Agent Registry on mainnet, counted in the visitor's browser (5 Dec 2026).
// Not a claim with a verdict: research next to the claims. Two of Concordium's own public services, no Fizzl server:
// - the registry indexer (agent-registry-indexer.concordium.com /agents?network=mainnet): every agent, its owner,
//   card and registration time;
// - the wallet proxy (wallet-proxy.mainnet.concordium.software /v0/accTransactions): per owner account, its
//   transactions of the last 30 days (up to the latest 500), only when the visitor asks, as it is one or more
//   requests per owner.
// The same count as concordium-next submission/census-activity.py.
(function () {
  const INDEXER = 'https://agent-registry-indexer.concordium.com/agents?network=mainnet';
  const PROXY = 'https://wallet-proxy.mainnet.concordium.software/v0/accTransactions/';
  const SCAN = 'https://ccdexplorer.io/mainnet/account/';
  const DAY = 86400e3;
  // Fizzl's own mainnet accounts (seller and owner of agent #5120, test buyer, sponsor, agent, Fizzl Pay, anchor).
  const OWN = new Set([
    '45R4vB9JnXDUkYVNBrQE8yyg6o2qH32g7fX5N7i9yWxHxnFP7J', '4qqrSf3Ca8SnbsxGDQSVritpBULxGPPRzB6bVFB3KNzLkeoVoq',
    '4HxSuKYFJw4wZaDFt3buyTTX7kogz3SxWTnXwvBDAHbq9poqQJ', '3h7BKArA3F2ywwqaPTjifcbjNB7KijVyBJpQtLdMTLrqE1yq1G',
    '3h5FxEBUs4x14GbB7MJDyQ1An12Lr7d74EkqAGsnUmpkh2vcaG', '3t4YnWTTYwqLNQHcrYvE5bQWtgkfx8gMNwwm1dRbi61ofFURpp',
  ]);
  const TRANSFERS = new Set(['transfer', 'transferWithMemo', 'encryptedAmountTransfer', 'encryptedAmountTransferWithMemo', 'transferWithSchedule', 'transferWithScheduleAndMemo']);

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const short = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
  const hostOf = (u) => { try { return new URL(u).hostname; } catch { return null; } };
  const sec = $('census');
  if (!sec) return;
  const out = $('census-live');
  const btn = $('census-run');
  const status = $('census-status');
  // Folded by default; a link to #census opens it.
  const openIfLinked = () => { if (location.hash === '#census') sec.open = true; };
  openIfLinked();
  window.addEventListener('hashchange', openIfLinked);

  async function agents() {
    const all = [];
    // The indexer gives at most 500 a page, whatever the limit asks: page by what came back.
    for (let page = 0; page < 100; page++) {
      const res = await fetch(`${INDEXER}&limit=500&offset=${all.length}`);
      if (!res.ok) throw new Error(`the registry indexer answered ${res.status}`);
      const body = await res.json();
      all.push(...(body.agents || []));
      status.textContent = `Reading the registry: ${fmt(all.length)} of ${fmt(body.total)} agents…`;
      if (!body.agents || !body.agents.length || all.length >= body.total) break;
    }
    return all;
  }

  // What one account did in the last 30 days: sent CCD, received CCD, registry calls, other contract calls.
  async function activity(account, since) {
    const seen = { out: 0, in: 0, registry: 0, contract: 0, other: 0 };
    let from = null;
    for (let page = 0; page < 5; page++) {
      const res = await fetch(`${PROXY}${account}?limit=100&order=descending${from ? `&from=${from}` : ''}`);
      if (!res.ok) throw new Error(`the wallet proxy answered ${res.status}`);
      const list = (await res.json()).transactions || [];
      for (const t of list) {
        if (t.blockTime * 1000 < since) return seen;
        const d = t.details || {};
        const events = (d.events || []).join(' ');
        const self = t.origin && t.origin.type === 'self';
        if (TRANSFERS.has(d.type) || /Transferred/.test(d.description || '')) seen[self ? 'out' : 'in'] += 1;
        else if (/CIS-8/.test(events)) seen.registry += 1;
        else if (d.type === 'update' || d.type === 'initContract') seen.contract += 1;
        else seen.other += 1;
      }
      if (list.length < 100) return seen;
      from = list[list.length - 1].id;
    }
    return seen;
  }

  async function pool(items, n, fn) {
    let i = 0;
    await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }));
  }

  function table(rows) {
    const wrap = el('div', 'census-table');
    const t = el('table');
    const head = el('tr');
    for (const h of ['Owners', 'Agents', 'In the last 30 days']) head.append(el('th', '', h));
    t.append(head);
    for (const [o, a, what] of rows) {
      const tr = el('tr');
      tr.append(el('td', 'n', fmt(o)), el('td', 'n', fmt(a)), el('td', '', what));
      t.append(tr);
    }
    wrap.append(t);
    return wrap;
  }

  async function run() {
    btn.disabled = true;
    out.textContent = '';
    const t0 = performance.now();
    try {
      const list = await agents();
      const owners = new Map();
      for (const a of list) {
        const o = owners.get(a.owner_account) || { agents: 0, host: null, first: a.registered_at };
        o.agents += 1;
        o.host = o.host || hostOf(a.agent_uri);
        if (a.registered_at < o.first) o.first = a.registered_at;
        owners.set(a.owner_account, o);
      }
      const since = Date.now() - 30 * DAY;
      const fresh = list.filter((a) => Date.parse(a.registered_at) >= since);
      const top5 = [...owners.values()].map((o) => o.agents).sort((a, b) => b - a).slice(0, 5).reduce((s, x) => s + x, 0);
      const facts = el('div', 'facts-row');
      const chip = (b, t) => { const s = el('span'); s.append(el('b', '', b), document.createTextNode(` ${t}`)); return s; };
      facts.append(chip(fmt(list.length), 'agents'), chip(fmt(owners.size), 'owners'),
        chip(`${Math.round((top5 / list.length) * 1000) / 10}%`, 'of the agents held by the five largest owners'),
        chip(fmt(fresh.length), `registered in the last 30 days, ${Math.round(fresh.length / 30)} a day`));
      out.append(facts);

      const accounts = [...owners.keys()];
      const acts = new Map();
      let done = 0;
      await pool(accounts, 6, async (a) => {
        acts.set(a, await activity(a, since));
        done += 1;
        status.textContent = `Reading what each owner did on chain: ${done} of ${accounts.length}…`;
      });
      const groups = { none: [], registry: [], quiet: [], sent: [] };
      for (const [a, s] of acts) {
        if (s.out > 0) groups.sent.push(a);
        else if (!s.in && !s.registry && !s.contract && !s.other) groups.none.push(a);
        else if (!s.in && !s.contract && !s.other) groups.registry.push(a);
        else groups.quiet.push(a);
      }
      const agentsOf = (xs) => xs.reduce((s, a) => s + owners.get(a).agents, 0);
      out.append(table([
        [groups.none.length, agentsOf(groups.none), 'no transaction at all'],
        [groups.registry.length, agentsOf(groups.registry), 'only registry calls (registering and updating agents)'],
        [groups.quiet.length, agentsOf(groups.quiet), 'only received CCD or called contracts'],
        [groups.sent.length, agentsOf(groups.sent), 'sent CCD at least once'],
      ]));
      // The owners that sent CCD, grouped by the host of their agents' cards.
      const byHost = new Map();
      for (const a of groups.sent) {
        const key = OWN.has(a) ? 'Fizzl (us)' : owners.get(a).host || 'no card';
        const g = byHost.get(key) || { owners: [], transfers: 0 };
        g.owners.push(a);
        g.transfers += acts.get(a).out;
        byHost.set(key, g);
      }
      const card = el('article', 'tx wide');
      const h = el('div', 'tx-h');
      h.append(el('h3', '', 'The owners that sent CCD, by the site their agents\' cards are on'));
      const dl = el('dl', 'facts');
      for (const [host, g] of [...byHost].sort((x, y) => y[1].owners.length - x[1].owners.length)) {
        const dd = el('dd');
        g.owners.slice(0, 6).forEach((a, i) => {
          if (i) dd.append(document.createTextNode(', '));
          const l = el('a', '', short(a));
          l.href = SCAN + a; l.target = '_blank'; l.rel = 'noopener';
          dd.append(l);
        });
        if (g.owners.length > 6) dd.append(document.createTextNode(` and ${g.owners.length - 6} more`));
        dd.append(document.createTextNode(` · ${fmt(g.transfers)} transfer${g.transfers === 1 ? '' : 's'}`));
        dl.append(el('dt', '', `${host} (${g.owners.length})`), dd);
      }
      card.append(h, dl);
      const box = el('div', 'txs');
      box.append(card);
      out.append(box);
      $('census-line').textContent = `${fmt(list.length)} agents from ${fmt(owners.size)} owners. In the last 30 days ${groups.none.length} owners made no transaction at all, and ${groups.sent.length} sent CCD. Counted just now.`;
      status.textContent = `Counted just now in ${(Math.round((performance.now() - t0) / 100) / 10).toFixed(1)} s, from Concordium's registry indexer and wallet proxy.`;
    } catch (e) {
      status.textContent = '';
      out.append(el('p', 'err', `${e.message}. Try again in a minute.`));
    }
    btn.disabled = false;
  }

  btn.addEventListener('click', run);
})();
