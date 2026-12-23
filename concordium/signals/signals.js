// Check a day of Ichimoku Signal lists in the browser (FZIS): each list's fingerprint as a leaf, the day's Merkle root,
// that root on Concordium mainnet, and after 24 hours the public top 3's fingerprint from its revealed picks. The same
// scheme as ichimoku-signal signal-anchor.js and concordium-next tools/trust-anchor/signals.mjs.
(() => {
  'use strict';
  const SOURCE = 'https://ichimoku-signal.fizzl.eu/track-record/anchor/';
  const PROXY = 'https://wallet-proxy.mainnet.concordium.software';
  const ACCOUNT = '3t4YnWTTYwqLNQHcrYvE5bQWtgkfx8gMNwwm1dRbi61ofFURpp';
  const LISTS = { early: '04:00 UTC list (private)', hour: '1-hour list (private)', top3: 'public top 3', wide: 'wide top 10 (private)' };
  const EXPLORER = (tx) => `https://ccdexplorer.io/mainnet/transaction/${tx}`;
  const $ = (id) => document.getElementById(id);
  const enc = new TextEncoder();
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const fromHex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
  const sha = async (...parts) => {
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    return new Uint8Array(await crypto.subtle.digest('SHA-256', all));
  };
  const short = (h) => (h && h.length > 20 ? `${h.slice(0, 10)}…${h.slice(-8)}` : h || '');
  const line = (day, root, lists) => JSON.stringify({ FZIS: 1, index: 'Ichimoku signals', day, lists, root, verify: 'ichimoku-signal.fizzl.eu/track-record' });

  const list = $('checks');
  const verdict = $('verdict');
  function item(state, title, detail) {
    const li = document.createElement('li');
    li.className = state;
    const m = document.createElement('span');
    m.className = 'm';
    m.textContent = state === 'ok' ? '✓' : state === 'bad' ? '✕' : '…';
    const body = document.createElement('div');
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = title;
    body.append(t);
    if (detail) {
      const d = document.createElement('div');
      d.className = 'd';
      if (detail instanceof Node) d.append(detail); else d.textContent = detail;
      body.append(d);
    }
    li.append(m, body);
    list.append(li);
  }
  const link = (text, href) => { const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; return a; };
  function done(ok, text) {
    verdict.hidden = false;
    verdict.className = ok ? 'verdict ok' : 'verdict bad';
    verdict.textContent = text;
  }

  // The day's first exact FZIS line on chain, or null.
  async function onChain(day) {
    const res = await fetch(`${PROXY}/v1/accTransactions/${ACCOUNT}?order=d&limit=1000`);
    if (!res.ok) throw new Error(`wallet proxy HTTP ${res.status}`);
    const body = await res.json();
    for (const t of [...(body.transactions || [])].reverse()) {
      const d = t.details || {};
      if (d.type !== 'registerData' || d.outcome !== 'success' || !/^78/.test(d.registeredData || '')) continue;
      const b = fromHex(d.registeredData);
      if (b[1] !== b.length - 2) continue;
      const text = new TextDecoder().decode(b.subarray(2));
      let o;
      try { o = JSON.parse(text); } catch { continue; }
      if (!o || o.FZIS !== 1 || o.day !== day || text !== line(o.day, o.root, o.lists)) continue;
      return { root: o.root, lists: o.lists, tx: t.transactionHash, time: t.blockTime };
    }
    return null;
  }

  async function check() {
    list.textContent = '';
    verdict.hidden = true;
    $('check').disabled = true;
    try {
      const day = $('day').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) { item('bad', 'Pick a day', ''); return done(false, 'Nothing checked.'); }
      const res = await fetch(SOURCE + day);
      const v = await res.json().catch(() => null);
      if (!res.ok || !v || !Array.isArray(v.leaves)) { item('bad', `Ichimoku Signal has no lists for ${day}`, (v && v.error) || `HTTP ${res.status}`); return done(false, 'Nothing checked.'); }
      // 1. Each list's fingerprint, as a leaf; the root from the leaves, computed here.
      const leaves = [...v.leaves].filter((l) => LISTS[l.list] && /^[0-9a-f]{64}$/.test(l.commitment || '')).sort((a, b) => (a.list < b.list ? -1 : 1));
      for (const l of leaves) item('ok', `${LISTS[l.list]}: fixed at ${l.picked_at ? new Date(l.picked_at).toUTCString().slice(17, 22) + ' UTC' : '?'}`, `fingerprint ${short(l.commitment)}`);
      let level = [];
      for (const l of leaves) level.push(await sha(new Uint8Array([0]), enc.encode(JSON.stringify([l.list, l.commitment]))));
      while (level.length > 1) {
        const next = [];
        for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? await sha(new Uint8Array([1]), level[i], level[i + 1]) : level[i]);
        level = next;
      }
      const root = level.length ? hex(level[0]) : '';
      const rootOk = root === v.root && leaves.length === v.leaves.length;
      item(rootOk ? 'ok' : 'bad', rootOk ? `The ${leaves.length} fingerprints make the day's root` : 'The fingerprints do not make the root Ichimoku Signal gives', `root ${short(root)}${v.final ? '' : ' · the day is not final yet (a list may still pick)'}`);
      // 2. After 24 hours: the public top 3's fingerprint from its revealed salt and picks.
      const top = leaves.find((l) => l.list === 'top3');
      let revealOk = null;
      if (v.reveal && v.reveal.top3 && top) {
        const mine = hex(await sha(enc.encode(JSON.stringify({ salt: v.reveal.top3.salt, picks: v.reveal.top3.picks }))));
        revealOk = mine === top.commitment;
        item(revealOk ? 'ok' : 'bad', revealOk ? 'The revealed top 3 matches its fingerprint' : 'The revealed top 3 does not match its fingerprint', (v.reveal.top3.picks || []).map((p) => `${p.pair} ${p.direction}`).join(', '));
      } else if (top) item('wait', 'The top 3 is still hidden', 'Its picks and salt show 24 hours after the pick; check again then.');
      // 3. The root on Concordium.
      let chainOk = false;
      const a = await onChain(day).catch(() => null);
      if (!a) item('wait', 'No anchor for this day found on Concordium yet', 'It is registered from about 12:35 UTC, once every list has picked (at the latest from 14:00 UTC).');
      else {
        chainOk = a.root === root && a.lists === leaves.length;
        const d = document.createElement('span');
        d.append('transaction ', link(short(a.tx), EXPLORER(a.tx)), a.time ? ` · ${new Date(a.time * 1000).toUTCString().slice(5, 22)} UTC` : '');
        item(chainOk ? 'ok' : 'bad', chainOk ? 'Concordium mainnet holds this root for that day' : 'Concordium holds another root for that day', d);
      }
      const ok = rootOk && revealOk !== false && (!a || chainOk);
      done(ok, !ok ? 'Not proven: see the red lines above.' : chainOk ? `Proven: the day's lists were fixed by the time of the Concordium transaction${revealOk ? ', and the revealed top 3 is the one fixed then' : ''}.` : 'The fingerprints make the root; its Concordium anchor follows this afternoon.');
    } catch (err) {
      item('bad', 'The check could not finish', String((err && err.message) || err));
      done(false, 'Not proven.');
    } finally {
      $('check').disabled = false;
    }
  }
  const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  $('day').value = y;
  $('day').max = new Date().toISOString().slice(0, 10);
  $('check').addEventListener('click', check);
})();
