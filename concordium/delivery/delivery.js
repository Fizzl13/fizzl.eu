// Check a Fizzl Pay delivery proof in the browser (Q53): the answer's hash, the Merkle path, the day's root, and that
// root on Concordium mainnet. The same scheme as x402-doctor lib/delivery-proof.js and the Trust Index anchor.
(() => {
  'use strict';
  const PROOF = 'https://buy.fizzl.eu/v1/delivery-proof';
  const PROXY = 'https://wallet-proxy.mainnet.concordium.software';
  const ACCOUNT = '3t4YnWTTYwqLNQHcrYvE5bQWtgkfx8gMNwwm1dRbi61ofFURpp';
  const EXPLORER = (tx) => `https://ccdexplorer.io/mainnet/transaction/${tx}`;
  const $ = (id) => document.getElementById(id);
  const enc = new TextEncoder();
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const fromHex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
  const sha = async (...parts) => {
    const len = parts.reduce((n, p) => n + p.length, 0);
    const all = new Uint8Array(len);
    let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    return new Uint8Array(await crypto.subtle.digest('SHA-256', all));
  };
  const short = (h) => (h && h.length > 20 ? `${h.slice(0, 10)}…${h.slice(-8)}` : h || '');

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
    return li;
  }
  const link = (text, href) => { const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; return a; };
  function done(ok, text) {
    verdict.hidden = false;
    verdict.className = ok ? 'verdict ok' : 'verdict bad';
    verdict.textContent = text;
  }

  // The FZDL anchors on chain, day -> { root, count, tx }.
  async function anchors() {
    const res = await fetch(`${PROXY}/v1/accTransactions/${ACCOUNT}?order=d&limit=1000`);
    if (!res.ok) throw new Error(`wallet proxy HTTP ${res.status}`);
    const body = await res.json();
    const out = new Map();
    for (const t of [...(body.transactions || [])].reverse()) {
      const d = t.details || {};
      if (d.type !== 'registerData' || d.outcome !== 'success' || !/^78/.test(d.registeredData || '')) continue;
      const b = fromHex(d.registeredData);
      if (b[1] !== b.length - 2) continue;
      let o;
      try { o = JSON.parse(new TextDecoder().decode(b.subarray(2))); } catch { continue; }
      if (!o || (o.FZDL !== 1 && o.FZDL !== 2) || out.has(o.day)) continue;
      // Version 2 (PQ step 2b) adds "pq" = sha256(root (32 bytes) || ML-DSA-65 signature bytes) before "verify".
      if (o.FZDL === 2 && !/^[0-9a-f]{64}$/.test(String(o.pq))) continue;
      const exact = o.FZDL === 2
        ? JSON.stringify({ FZDL: 2, index: 'Fizzl deliveries', day: o.day, records: o.records, root: o.root, pq: o.pq, verify: 'fizzl.eu/concordium' })
        : JSON.stringify({ FZDL: 1, index: 'Fizzl deliveries', day: o.day, records: o.records, root: o.root, verify: 'fizzl.eu/concordium' });
      if (exact !== new TextDecoder().decode(b.subarray(2))) continue;
      out.set(o.day, { root: o.root, count: o.records, tx: t.transactionHash, pq: o.FZDL === 2 ? o.pq : null });
    }
    return out;
  }

  async function check() {
    list.textContent = '';
    verdict.hidden = true;
    $('check').disabled = true;
    try {
      let reply;
      try { reply = JSON.parse($('reply').value); } catch { item('bad', 'The text is not JSON', 'Paste the whole reply Fizzl Pay gave, as it came.'); return done(false, 'Nothing checked.'); }
      const del = reply && reply.delivery;
      if (!del || !/^(fzp|x402r):[0-9a-f]{64}$/.test(del.key || '') || !/^\d{4}-\d{2}-\d{2}$/.test(del.day || '')) {
        item('bad', 'No delivery block in this reply', 'Replies from Fizzl Pay carry "delivery" with a key and a day (from 12 Dec 2026).');
        return done(false, 'Nothing checked.');
      }
      // 1. The answer you hold.
      const text = typeof reply.answer === 'string' ? reply.answer : JSON.stringify(reply.answer ?? null);
      const mine = hex(await sha(enc.encode(text)));
      const sameAsReply = mine === del.body_sha256;
      item(sameAsReply ? 'ok' : 'bad', sameAsReply ? 'Your answer hashes to the hash in the reply' : 'Your answer does not hash to the hash in the reply', `sha256 ${short(mine)}`);
      // 2. The proof from Fizzl Pay.
      const res = await fetch(`${PROOF}?key=${encodeURIComponent(del.key)}&day=${del.day}`);
      const p = await res.json().catch(() => null);
      if (!res.ok || !p || !p.record) { item('bad', 'Fizzl Pay has no proof for this payment', (p && p.error) || `HTTP ${res.status}`); return done(false, 'Not proven.'); }
      const inRecord = p.record.body_sha256 === mine;
      // The record names what was bought only as a hash of its URL (a record can be read by its public payment tx).
      const url = reply.endpoint && typeof reply.endpoint.url === 'string' ? reply.endpoint.url : null;
      // Salted with resource_salt, which only the buyer got in its reply: sha256(salt ":" url).
      const salt = typeof del.resource_salt === 'string' && /^[0-9a-f]{32}$/.test(del.resource_salt) ? del.resource_salt : null;
      const urlOk = url ? hex(await sha(enc.encode(salt ? `${salt}:${url}` : url))) === p.record.resource_sha256 : null;
      item(inRecord && urlOk !== false ? 'ok' : 'bad', !inRecord ? 'The record holds another answer\'s hash' : urlOk === false ? 'The record is for another endpoint' : 'The record holds the hash of your answer', `record ${short(p.record.body_sha256)} · ${url ? `${url} ${urlOk ? '(its hash matches)' : '(its hash does not match)'}` : 'endpoint hash ' + short(p.record.resource_sha256)} · HTTP ${p.record.status}`);
      // 3. Leaf and path to the day's root.
      let h = await sha(new Uint8Array([0]), enc.encode(JSON.stringify([p.key, p.record])));
      for (const step of p.path || []) {
        const sib = fromHex(step.h);
        h = step.s === 'L' ? await sha(new Uint8Array([1]), sib, h) : await sha(new Uint8Array([1]), h, sib);
      }
      const inTree = hex(h) === p.root;
      item(inTree ? 'ok' : 'bad', inTree ? `The record is in the day's tree (${p.count} deliveries on ${p.day})` : 'The path does not lead to the root', `root ${short(p.root)}${p.root_final ? '' : ' · the day is not over yet (UTC); its root can still change'}`);
      // 4. Jev's verdict, inside the leaf.
      const j = p.record.jev;
      if (j) item(j.verdict === 'delivered' ? 'ok' : j.verdict === 'unclear' ? 'wait' : 'bad', `TypeSafe Jev: ${j.verdict === 'delivered' ? 'the answer is what was paid for' : j.verdict === 'unclear' ? 'unclear whether this is what was paid for' : 'not what was paid for'}`, `p ${j.p} · ${j.by} · question ${j.q}`);
      else item('wait', 'TypeSafe Jev gave no verdict for this payment', 'The hash proof stands on its own.');
      // 5. The root on Concordium.
      let onChain = false;
      if (!p.root_final) item('wait', 'Not anchored yet', 'The day\'s root goes on Concordium mainnet the morning after (UTC). Check again then.');
      else {
        const a = (await anchors().catch(() => null))?.get(p.day);
        if (!a) item('wait', 'No anchor for this day found on Concordium yet', 'It is registered the morning after; try again later.');
        else {
          onChain = a.root === p.root;
          const d = document.createElement('span');
          d.append('transaction ', link(short(a.tx), EXPLORER(a.tx)), ` · ${a.count} deliveries`);
          item(onChain ? 'ok' : 'bad', onChain ? 'Concordium mainnet holds this root for that day' : 'Concordium holds another root for that day', d);
        }
      }
      const ok = sameAsReply && inRecord && urlOk !== false && inTree;
      done(ok, ok ? (onChain ? 'Proven: this exact answer was delivered for this payment, and the day\'s root is on Concordium.' : 'Proven against Fizzl Pay\'s day root; the Concordium anchor follows the morning after.') : 'Not proven: see the red lines above.');
    } catch (err) {
      item('bad', 'The check could not finish', String(err && err.message || err));
      done(false, 'Not proven.');
    } finally {
      $('check').disabled = false;
    }
  }
  $('check').addEventListener('click', check);
})();
