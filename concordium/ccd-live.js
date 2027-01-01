// fizzl.eu/concordium: the live parts, all read from public sources in the browser.
// - The Trust Index anchors: RegisterData transactions of the anchor account, from Concordium's wallet proxy.
// - x402 Doctor's own badge (agent #5120), checked by Concordium's own check-badge service.
// - A seller's record: x402 Doctor sends the record and its Merkle path (GET /api/trust/proof); this page hashes the
//   record, climbs the path, reads the anchor transaction from the chain itself and compares the roots. Doctor can't
//   make a record pass that isn't in the root registered that day.
// Anchor data, version 1 (until 5 Dec 2026): 45 bytes, "FZTI" || 0x01 || day (uint32 BE, YYYYMMDD) || root (32) ||
// count (uint32 BE). Version 2 (from 6 Dec 2026): a CBOR text string (0x78, length, UTF-8) holding exactly
// "FZTI/2 x402 Trust Index <day>: <count> records, root <root>. Verify: fizzl.eu/concordium". Version 3 (from 7 Dec 2026): the same
// CBOR text string holding {"FZTI":3,"index":"x402 Trust Index","day","records","root","verify":"fizzl.eu/concordium"},
// which CCDScan's site shows as JSON (it showed the version 2 line as "(unrecognized CBOR format: ...)").
(function () {
  const DOCTOR = 'https://x402-doctor.fizzl.eu';
  const PROXY = 'https://wallet-proxy.mainnet.concordium.software';
  const BADGE_CHECK = 'https://agent-registry-mcp.concordium.com/v1/check-badge/';
  const ACCOUNT = '3t4YnWTTYwqLNQHcrYvE5bQWtgkfx8gMNwwm1dRbi61ofFURpp';
  const DOCTOR_BADGE = 'Mf22oVsbu3vf4Jb1cga49';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const explorer = (tx) => `https://ccdexplorer.io/mainnet/transaction/${tx}`; // CCDExplorer: CCDScan's pages failed on phones (28 Nov)
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const short = (h, a = 10, b = 6) => `${h.slice(0, a)}…${h.slice(-b)}`;
  const n = (x) => Number(x).toLocaleString('en-US');

  const hexToBytes = (hex) => new Uint8Array(hex.match(/../g).map((b) => parseInt(b, 16)));
  const bytesToHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  function parseAnchor(hex) {
    if (typeof hex !== 'string' || !/^([0-9a-f]{2})+$/i.test(hex)) return null;
    const b = hexToBytes(hex.toLowerCase());
    if (b.length === 45 && String.fromCharCode(b[0], b[1], b[2], b[3]) === 'FZTI' && b[4] === 1) {
      const u32 = (o) => ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
      const d = String(u32(5));
      return { version: 1, day: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`, root: bytesToHex(b.slice(9, 41)), count: u32(41), hex: hex.toLowerCase() };
    }
    if (b.length > 2 && b[0] === 0x78 && b[1] === b.length - 2) {
      let text = '';
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(b.slice(2)); } catch { return null; }
      const m = /^FZTI\/2 x402 Trust Index (\d{4}-\d{2}-\d{2}): (\d{1,9}) records, root ([0-9a-f]{64})\. Verify: fizzl\.eu\/concordium$/.exec(text);
      if (m) return { version: 2, day: m[1], root: m[3], count: Number(m[2]), text, hex: hex.toLowerCase() };
      // Version 3 (from 7 Dec 2026): the same CBOR text string holding exactly this compact JSON object.
      let o = null;
      try { o = JSON.parse(text); } catch { return null; }
      if (!o || typeof o !== 'object' || Array.isArray(o) || (o.FZTI !== 3 && o.FZTI !== 4)) return null;
      if (typeof o.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.day) || typeof o.root !== 'string' || !/^[0-9a-f]{64}$/.test(o.root)) return null;
      if (!Number.isInteger(o.records) || o.records < 0 || o.records > 999999999) return null;
      // Version 4 (PQ step 2b): version 3 plus "pq" = sha256(root (32 bytes) || ML-DSA-65 signature bytes), so the
      // line commits to the day's post-quantum cosignature.
      if (o.FZTI === 4) {
        if (typeof o.pq !== 'string' || !/^[0-9a-f]{64}$/.test(o.pq)) return null;
        if (JSON.stringify({ FZTI: 4, index: 'x402 Trust Index', day: o.day, records: o.records, root: o.root, pq: o.pq, verify: 'fizzl.eu/concordium' }) !== text) return null;
        return { version: 4, day: o.day, root: o.root, count: o.records, pq: o.pq, text, hex: hex.toLowerCase() };
      }
      if (JSON.stringify({ FZTI: 3, index: 'x402 Trust Index', day: o.day, records: o.records, root: o.root, verify: 'fizzl.eu/concordium' }) !== text) return null;
      return { version: 3, day: o.day, root: o.root, count: o.records, text, hex: hex.toLowerCase() };
    }
    return null;
  }

  async function sha256(...parts) {
    const all = new Uint8Array(parts.reduce((k, p) => k + p.length, 0));
    let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    return new Uint8Array(await crypto.subtle.digest('SHA-256', all));
  }
  async function getJson(url) {
    const res = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) }); // a server that never answers must not keep a button waiting
    let body = null;
    try { body = await res.json(); } catch { /* not JSON */ }
    return { status: res.status, ok: res.ok, body };
  }
  const ago = (iso) => {
    const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (!Number.isFinite(m)) return '';
    if (m < 60) return `${Math.max(1, m)} min ago`;
    if (m < 48 * 60) return `${Math.round(m / 60)} h ago`;
    return `${Math.round(m / 1440)} days ago`;
  };

  // ---- The anchors: the live strip in the hero, the counter, and the table ----------------------------------------
  let anchorRows = [], anchorsRead = false; // the lines read from Concordium, newest first: the XRP Ledger's line is held against them
  async function loadAnchors() {
    const tbody = $('anchors');
    anchorsRead = false;
    try {
      const { ok, body } = await getJson(`${PROXY}/v1/accTransactions/${ACCOUNT}?order=d&limit=1000`);
      if (!ok) throw new Error('wallet proxy');
      const seen = new Set();
      const rows = [];
      for (const t of body.transactions || []) {
        const d = t.details || {};
        if (d.type !== 'registerData' || d.outcome !== 'success') continue;
        const a = parseAnchor(d.registeredData);
        if (!a || seen.has(a.day)) continue;
        seen.add(a.day);
        rows.push({ ...a, tx: t.transactionHash, height: t.blockHeight, time: typeof t.blockTime === 'number' ? new Date(t.blockTime * 1000).toISOString() : null });
      }
      if (!rows.length) throw new Error('none');
      anchorRows = rows;
      anchorsRead = true;
      const top = rows[0];
      const live = $('live');
      if (live) {
        const txt = $('live-text');
        txt.textContent = '';
        txt.append('Today\'s root ', el('code', '', short(top.root, 8, 6)), ` · ${n(top.count)} records · block `, el('b', '', n(top.height)), ` · finalized ${top.time ? ago(top.time) : ''}`);
        live.href = explorer(top.tx);
        live.target = '_blank';
        live.rel = 'noopener';
        live.hidden = false;
      }
      const k = $('kpi-records');
      if (k) {
        k.dataset.count = String(top.count);
        k.textContent = n(top.count);
        $('kpi-records-l').textContent = `x402 records in the Trust Index anchored on Concordium for ${top.day}, under one Merkle root`;
      }
      if (tbody) {
        tbody.textContent = '';
        // The table folds: the latest SHOWN anchors, the rest behind "Show all".
        const SHOWN = 3, more = $('anchors-more');
        for (const [i, r] of rows.entries()) {
          const tr = el('tr');
          if (i >= SHOWN) { tr.className = 'more'; tr.hidden = !more || more.getAttribute('aria-expanded') !== 'true'; }
          tr.append(el('td', '', r.day), el('td', 'n', n(r.count)));
          const root = el('td'); root.append(el('code', '', short(r.root)));
          const tx = el('td'); const a = el('a', '', `${r.tx.slice(0, 10)}… ↗`); Object.assign(a, { href: explorer(r.tx), target: '_blank', rel: 'noopener' }); tx.append(a);
          tr.append(root, tx);
          tbody.append(tr);
        }
        if (more && rows.length > SHOWN) {
          const label = () => { more.textContent = more.getAttribute('aria-expanded') === 'true' ? `Show only the latest ${SHOWN}` : `Show all ${rows.length} anchors`; };
          more.onclick = () => {
            const open = more.getAttribute('aria-expanded') !== 'true';
            more.setAttribute('aria-expanded', String(open));
            for (const tr of tbody.querySelectorAll('tr.more')) tr.hidden = !open;
            label();
          };
          label();
          more.hidden = false;
        }
      }
    } catch {
      if (tbody && !anchorRows.length) { tbody.textContent = ''; const tr = el('tr'); const td = el('td', 'wait', 'Concordium\'s wallet proxy could not be reached; try again later.'); td.colSpan = 4; tr.append(td); tbody.append(tr); }
    }
    window.ccdAnchors = anchorRows; // for recount.js, also when nothing could be read
    document.dispatchEvent(new Event('ccd-anchors'));
  }

  // ---- Concordium's own check of a badge, line by line -------------------------------------------------------------
  const LABELS = {
    on_chain_agent_found: "Agent found in Concordium's Agent Registry",
    status_active: 'Status Active: not revoked',
    has_agent_uri: 'The registry entry points at an Agent Card',
    card_fetched: 'The Agent Card was fetched',
    hash_matches_on_chain: 'Card hash = the hash pinned on chain',
    badge_present: 'The badge is in the card',
    badge_well_formed: 'The badge is well formed',
    token_address_matches: 'The badge names this registry entry',
    owner_matches: 'The owner account matches (identity-verified)',
    contracts_match: "Concordium's own registry contracts",
    verify_present: 'A verification link is present',
    extension_conformant: 'The card extension conforms',
    verification_present: 'A verification block is present',
    verify_url_matches: 'The verification link points at Concordium',
  };
  let badgeRun = 0;
  // The answer's lines come in one by one: their room is kept free, so nothing below them moves (a link to #verify).
  function holdRoom(list) {
    list.textContent = '';
    for (const text of ['Agent #5120 on mainnet', ...Object.values(LABELS)]) { const li = el('li'); li.append(el('span', 'm', '✓'), el('span', '', text)); list.append(li); }
    list.style.minHeight = '';
    list.style.minHeight = `${list.offsetHeight}px`;
    list.textContent = '';
    list.append(el('li', 'wait', "Asking Concordium's Agent Registry…"));
  }
  async function checkBadge(badge) {
    const run = ++badgeRun;
    const list = $('bp-checks'), stamp = $('bp-stamp');
    $('bp-badge').textContent = badge;
    stamp.hidden = true; stamp.className = 'stamp';
    holdRoom(list);
    let body;
    try {
      const r = await getJson(BADGE_CHECK + encodeURIComponent(badge));
      body = r.body;
      if (!body || typeof body !== 'object') throw new Error(`answered ${r.status}`);
    } catch (err) {
      if (run !== badgeRun) return;
      list.textContent = '';
      list.style.minHeight = '';
      list.append(el('li', 'no in', `Concordium's check could not be reached (${err.message}).`));
      return;
    }
    if (run !== badgeRun) return;
    list.textContent = '';
    const checks = body.checks || {};
    const keys = Object.keys(checks).filter((k) => typeof checks[k] === 'boolean');
    if (body.token_id != null) {
      let host = '';
      try { host = body.agent_uri ? ` · ${new URL(body.agent_uri).host}` : ''; } catch { host = ''; }
      const li = el('li', 'ok'); li.append(el('span', 'm', '#'), el('span', '', `Agent #${body.token_id} on ${body.network || 'mainnet'}${host}`)); list.append(li);
      requestAnimationFrame(() => li.classList.add('in'));
    }
    for (const k of keys) {
      const ok = checks[k] === true;
      const li = el('li', ok ? 'ok' : 'no');
      li.append(el('span', 'm', ok ? '✓' : '✗'), el('span', '', LABELS[k] || k.replace(/_/g, ' ')));
      list.append(li);
      await sleep(110);
      if (run !== badgeRun) return;
      li.classList.add('in');
    }
    for (const issue of body.issues || []) {
      const li = el('li', 'no'); li.append(el('span', 'm', '!'), el('span', '', String(issue.message || issue.code || issue))); list.append(li);
      requestAnimationFrame(() => li.classList.add('in'));
    }
    if (!keys.length && body.badge_valid == null) {
      const li = el('li', 'no in'); li.append(el('span', 'm', '✗'), el('span', '', String(body.error || body.message || 'Concordium does not know this badge.'))); list.append(li);
    }
    await sleep(250);
    if (run !== badgeRun) return;
    list.style.minHeight = '';
    stamp.hidden = false;
    stamp.firstChild.textContent = body.badge_valid === true ? 'Verified' : 'Not valid';
    stamp.classList.toggle('bad', body.badge_valid !== true);
    requestAnimationFrame(() => stamp.classList.add('in'));
  }
  const panel = $('badge');
  if (panel) {
    holdRoom($('bp-checks'));
    panel.addEventListener('ccd:seen', () => checkBadge(DOCTOR_BADGE), { once: true });
    if (reduce || !('IntersectionObserver' in window)) checkBadge(DOCTOR_BADGE);
    $('bp-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const b = $('bp-input').value.trim();
      if (/^[A-Za-z0-9:/._-]{8,120}$/.test(b)) checkBadge(b);
    });
  }

  // ---- A record, proven in the browser ----------------------------------------------------------------------------
  const form = $('v-form'), steps = $('v-steps'), out = $('v-out'), proof = $('v-proof');
  // The proof (path + bytes) folds: closed by default, the steps above already say what was checked.
  const proofLabel = () => { $('v-proof-s').textContent = proof.open ? 'Hide the proof' : 'Show the proof: the path to the root and the bytes on chain'; };
  proof.addEventListener('toggle', proofLabel);
  function step(text) {
    const li = el('li');
    const m = el('span', 'm wait', '…');
    const t = el('span', '', text);
    li.append(m, t);
    steps.append(li);
    // ok: true ✓, false ✗, null – (does not apply, e.g. a day before the post-quantum cosignature).
    return { done(ok, more) { m.className = `m ${ok === null ? 'na' : ok ? 'ok' : 'bad'}`; m.textContent = ok === null ? '–' : ok ? '✓' : '✗'; if (more) t.textContent = more; } };
  }
  const LETTERS = { g: 'go', c: 'caution', n: 'no go', x: 'unreachable', '-': 'not checked' };
  function recordView(p) {
    const r = p.record || {};
    const box = el('div', 'rec');
    const add = (k, v) => { box.append(el('div', '', k)); const d = el('div'); if (v instanceof Node) d.append(v); else d.append(el('b', '', v)); box.append(d); };
    add('Endpoint', p.key);
    add('Verdict that day', r.v === 'go' ? 'go: safe to pay' : r.v === 'caution' ? 'caution' : r.v === 'no_go' ? "no go: don't pay" : String(r.v ?? 'not judged'));
    const h = String(r.h || '');
    const wrap = el('div'), s = el('div', 'strip');
    for (const ch of h) { const i = el('i', /[gcnx]/.test(ch) ? ch : ''); i.title = LETTERS[ch] || ch; s.append(i); }
    wrap.append(s, el('span', 'muted', `${h.split('').filter((c) => c === 'g' || c === 'c').length} of ${h.split('').filter((c) => c !== '-').length} days payable (oldest left)`));
    add('30-day history', wrap);
    if (typeof r.p === 'number') add('Price', `$${r.p}`);
    if (Array.isArray(r.n) && r.n.length) add('Networks', `${r.n.length}: ${[...new Set(r.n.map((x) => x.split(':')[0]))].join(', ')}`);
    if (r.pt) add('Payout addresses', `${Object.keys(r.pt).length} fingerprinted, so a changed payTo shows the next day`);
    if (r.dn || r.dp) add('Paid by a third party', [r.dn && `nohumans.directory on ${r.dn[0]}`, r.dp && `PayAPI Market on ${r.dp[0]}`].filter(Boolean).join('; '));
    add('Place in the tree', `leaf ${n(p.index + 1)} of ${n(p.count)}, ${p.path.length} hashes to the root`);
    return box;
  }
  // One rung of the ladder; the hash text is built from parts, never from markup.
  function ladderRow(cls, lv, hash, note) {
    const li = el('li', cls);
    li.append(el('span', 'lv', lv));
    const h = el('span', 'h', hash);
    if (note) h.append(' ', el('i', '', note));
    li.append(h);
    $('v-ladder').append(li);
    requestAnimationFrame(() => li.classList.add('in'));
    return li;
  }
  // hex: the bytes, shown in pairs; text (version 2): shown as it is.
  function seg(label, hex, desc, cls, text) {
    const d = el('div', `seg ${cls || ''}`);
    d.append(el('div', 'sl', label), el('div', 'sv', text ?? hex.match(/../g).join(' ')), el('div', 'sd', desc));
    $('v-bytes').append(d);
    requestAnimationFrame(() => d.classList.add('in'));
    return d;
  }
  // ---- PQ step 3: the day's ML-DSA-65 cosignature, checked in the browser ------------------------------------------
  // From 18 Dec 2026 each anchored root is also signed with ML-DSA-65 (NIST FIPS 204) over the UTF-8 bytes
  // "agent-os-pq-attestation-v1:<root>" (Agent OS pq-hybrid-v1). x402-doctor serves the signature and public key
  // (/api/v1/anchor-pq); the page trusts neither blindly: the key must hash to Fizzl's anchor key id pinned here, the
  // signature is checked over the root read from the chain, and from FZTI 4 the line on chain must commit to it
  // (pq = sha256(root || signature)). The library (verify only) loads from this site, only when the check runs.
  const PQ_ANCHOR_KEY_ID = '4ea8590d7bd6192ef58fac7a5e530639bb090e63d125aa44572df98ed2d7965a';
  const PQ_PREFIX = 'agent-os-pq-attestation-v1:';
  let mlDsa = null;
  function loadMlDsa() {
    if (!mlDsa) mlDsa = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = '/concordium/vendor/ml-dsa65-0.7.1.min.js';
      s.integrity = 'sha256-GIeNLe/atSq1VdgUIMcbccxrJ8QH41k+l6LZUf06+4I=';
      s.onload = () => (window.FizzlMlDsa65 ? resolve(window.FizzlMlDsa65) : reject(new Error('the ML-DSA library did not start')));
      s.onerror = () => { mlDsa = null; reject(new Error('the ML-DSA library did not load')); };
      document.head.append(s);
    });
    return mlDsa;
  }
  const b64uToBytes = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
  // ---- A second opinion: X Layer checks the same signature ----------------------------------------------------------
  // X Layer (OKX's chain, id 196) has a contract built into its nodes that verifies ML-DSA-65: input public key (1952
  // bytes) || signature (3309) || message, output one 32-byte word, 1 or 0. eth_call only reads: nothing is sent to the
  // chain, paid or stored. It shows the visitor's IP address to that node, so it runs only when they press the button.
  // No answer is no verdict: the browser's own check above stands on its own.
  const XLAYER_RPC = 'https://rpc.xlayer.tech';
  const XLAYER_ML_DSA = '0x786c617965720000000000000000000000000100';
  async function askXLayer(pub, sig, message) {
    const res = await fetch(XLAYER_RPC, {
      method: 'POST', headers: { 'content-type': 'application/json' }, referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: XLAYER_ML_DSA, data: `0x${bytesToHex(pub)}${bytesToHex(sig)}${bytesToHex(message)}` }, 'latest'] }),
    });
    const { result, error } = await res.json();
    if (!res.ok || error || typeof result !== 'string') return null;
    if (/^0x0{63}1$/.test(result)) return true;
    if (/^0x0{64}$/.test(result)) return false;
    return null;
  }
  function offerXLayer(pub, sig, message) {
    // The last row of the steps: the answer takes the button's place.
    const row = el('li'), box = el('div'), b = el('button', 'more-btn', 'Ask X Layer too');
    b.type = 'button'; b.style.marginTop = '4px';
    row.append(el('span', 'm wait', '?'), box);
    box.append(b, el('p', 'muted', "X Layer, OKX's blockchain, can check this signature as well. Pressing the button sends the signature, its public key and the signed text to its public node, which then sees your IP address, as any website does."));
    b.addEventListener('click', async () => {
      row.remove();
      const s6 = step('Asking X Layer to check the same signature…');
      // The pressed button is gone: the keyboard goes on from the new row, and a screen reader hears its answer.
      const li = steps.lastElementChild;
      li.tabIndex = -1; li.lastElementChild.setAttribute('role', 'status'); li.focus({ preventScroll: true });
      let ok = null;
      try { ok = await askXLayer(pub, sig, message); } catch { /* no answer: no verdict */ }
      s6.done(ok, ok ? 'X Layer accepts it too: its built-in ML-DSA-65 check says the signature over this root is valid. Nothing was written to X Layer.'
        : ok === false ? 'X Layer does not accept this signature, although your browser did. The two should agree: don\'t rely on it until they do.'
          : 'X Layer gave no usable answer right now. That says nothing about the signature: your browser\'s own check above stands.');
    }, { once: true });
    steps.append(row);
  }

  async function checkPq(day, onChain) {
    const s5 = step('Checking the post-quantum cosignature (ML-DSA-65, NIST FIPS 204), in your browser…');
    try {
      const r = await getJson(`${DOCTOR}/api/v1/anchor-pq?day=${encodeURIComponent(day)}`);
      const env = r.body && r.body.pq_cosignature;
      if (r.status === 404 || (r.ok && !env)) { s5.done(null, day < '2026-12-18' ? 'This day was anchored before the post-quantum cosignature (they start on 18 Dec 2026).' : 'x402 Doctor has no cosignature for this day yet. That says nothing about the record: try again later.'); return; }
      if (!r.ok || !env || typeof env.publicKeyBase64Url !== 'string' || typeof env.signatureBase64Url !== 'string') { s5.done(false, 'x402 Doctor did not send the cosignature right now; try again later.'); return; }
      if (env.algorithm !== 'ML-DSA-65' || env.domainPrefix !== PQ_PREFIX) { s5.done(false, 'The cosignature is not an ML-DSA-65 attestation in the expected format.'); return; }
      const pub = b64uToBytes(env.publicKeyBase64Url), sig = b64uToBytes(env.signatureBase64Url);
      if (bytesToHex(await sha256(pub)) !== PQ_ANCHOR_KEY_ID) { s5.done(false, "Signed by a key that is not Fizzl's anchor key: don't rely on it."); return; }
      const lib = await loadMlDsa();
      const message = new TextEncoder().encode(PQ_PREFIX + onChain.root);
      const ok = lib.verify(sig, message, pub);
      if (!ok) { s5.done(false, 'The ML-DSA-65 signature does not verify over the root on chain.'); return; }
      const keyNote = `Fizzl's anchor key ${PQ_ANCHOR_KEY_ID.slice(0, 8)}…`;
      if (onChain.pq) {
        const binds = bytesToHex(await sha256(hexToBytes(onChain.root), sig)) === onChain.pq;
        s5.done(binds, binds
          ? `The ML-DSA-65 signature over this root verifies with ${keyNote}, and the line on chain commits to exactly this signature.`
          : 'The signature verifies, but the line on chain commits to a different signature.');
        if (binds) offerXLayer(pub, sig, message);
      } else {
        s5.done(true, `The ML-DSA-65 signature over this root verifies with ${keyNote}. (This day's line on chain predates the on-chain commitment to the signature.)`);
        offerXLayer(pub, sig, message);
      }
    } catch (err) {
      s5.done(false, `Could not check the post-quantum cosignature: ${err.message}.`);
    }
  }

  async function verify(url) {
    const go = $('v-go');
    if (go.disabled) return;   // one check at a time
    go.disabled = true;
    steps.hidden = false; steps.textContent = '';
    out.textContent = '';
    proof.hidden = true; proof.open = false; proofLabel(); $('v-ladder').textContent = ''; $('v-bytes').textContent = '';
    try {
      const s1 = step('Asking x402 Doctor for the record and its path to the root…');
      const { status, body } = await getJson(`${DOCTOR}/api/trust/proof?url=${encodeURIComponent(url)}`);
      if (status === 404 && body && body.found === false) {
        s1.done(false, body.reason || 'Not in the anchored Trust Index.');
        out.append(el('div', 'verdict bad', `Not in the Trust Index anchored for ${body.day}. The index lists every paid x402 endpoint the daily scan finds in the public catalogs; one added later is in the next day's.`));
        return;
      }
      if (!status || status >= 400 || !body || !body.found) throw new Error((body && body.error) || `x402 Doctor answered ${status}`);
      s1.done(true, `x402 Doctor sent the record of ${body.day} for ${body.key}, and a path of ${body.path.length} hashes.`);

      const s2 = step('Hashing the record and climbing the path, in your browser…');
      const parsed = JSON.parse(body.leaf_json);
      if (!Array.isArray(parsed) || parsed[0] !== body.key) throw new Error('the record is not for this endpoint');
      proof.hidden = false;
      let h = await sha256(new Uint8Array([0]), new TextEncoder().encode(body.leaf_json));
      ladderRow('leaf', 'LEAF', bytesToHex(h), '= sha256(00 ‖ record)');
      for (let i = 0; i < body.path.length; i++) {
        const st = body.path[i];
        const sib = hexToBytes(st.h);
        h = st.s === 'L' ? await sha256(new Uint8Array([1]), sib, h) : await sha256(new Uint8Array([1]), h, sib);
        await sleep(70);
        const last = i === body.path.length - 1;
        ladderRow(last ? 'root' : '', last ? 'ROOT' : `${st.s === 'L' ? '◀' : '▶'} ${i + 1}`, bytesToHex(h), last ? '' : `with ${st.h.slice(0, 8)}…`);
      }
      const computed = bytesToHex(h);
      s2.done(true, `Your browser computed the root ${computed.slice(0, 16)}…`);

      const s3 = step('Reading the anchor transaction from Concordium…');
      const chain = await getJson(`${PROXY}/v0/submissionStatus/${body.anchor.tx}`);
      const c = chain.body || {};
      const onChain = c.status === 'finalized' && c.outcome === 'success' && c.sender === ACCOUNT ? parseAnchor(c.registeredData) : null;
      if (!onChain) { s3.done(false, 'That transaction is not a finalized Trust Index anchor from the anchor account.'); throw new Error('not an anchor'); }
      s3.done(true, `Transaction ${body.anchor.tx.slice(0, 10)}… is finalized on mainnet, sent by the anchor account.`);
      const x = onChain.hex;
      let rootSeg;
      if (onChain.version >= 2) {
        $('v-bytes-h').textContent = onChain.version >= 3 ? `On chain: the anchor transaction, one JSON text (${x.length / 2} bytes)` : `On chain: the anchor transaction, one line of text (${x.length / 2} bytes)`;
        seg('CBOR', x.slice(0, 4), `a text string of ${parseInt(x.slice(2, 4), 16)} bytes`);
        await sleep(180);
        seg('FORMAT', '', `the x402 Trust Index, version ${onChain.version}`, '', onChain.version >= 3 ? `"FZTI": ${onChain.version}, "index": "x402 Trust Index"` : 'FZTI/2 x402 Trust Index');
        await sleep(180);
        seg('DAY', '', 'the day', '', onChain.day);
        await sleep(180);
        seg('COUNT', '', 'records under the root', '', `${onChain.count} records`);
        await sleep(180);
        rootSeg = seg('ROOT', '', 'the Merkle root of every record that day', '', onChain.root);
        await sleep(180);
        if (onChain.pq) {
          seg('PQ', '', 'sha256(root + the ML-DSA-65 signature): the post-quantum cosignature, committed on chain', '', onChain.pq);
          await sleep(180);
        }
        seg('VERIFY', '', 'where to check it', '', 'fizzl.eu/concordium');
      } else {
        $('v-bytes-h').textContent = 'On chain: the 45 bytes of the anchor transaction (version 1)';
        seg('MAGIC', x.slice(0, 8), '"FZTI": the x402 Trust Index');
        await sleep(180);
        seg('VERSION', x.slice(8, 10), 'version 1');
        await sleep(180);
        seg('DAY', x.slice(10, 18), onChain.day);
        await sleep(180);
        rootSeg = seg('ROOT', x.slice(18, 82), 'the Merkle root of every record that day');
        await sleep(180);
        seg('COUNT', x.slice(82, 90), `${n(onChain.count)} records`);
      }
      await sleep(350);

      const s4 = step('Comparing the two roots…');
      const match = onChain.root === computed && onChain.day === body.day;
      if (match) rootSeg.classList.add('match');
      s4.done(match, match ? 'The root your browser computed is byte for byte the root on chain.' : 'The roots differ: this record is not the one registered that day.');
      const v = el('div', `verdict ${match ? 'ok' : 'bad'}`);
      if (match) {
        v.append(`✓ Proven: this is ${body.key}'s record as registered on Concordium for ${body.day}. `);
        const a = el('a', '', 'See the transaction ↗');
        Object.assign(a, { href: explorer(body.anchor.tx), target: '_blank', rel: 'noopener' });
        v.append(a);
      } else v.textContent = "Don't rely on this record: it does not match the root on chain.";
      out.append(v);
      if (match) out.append(recordView(body));
      if (match) await checkPq(body.day, onChain);
    } catch (err) {
      out.append(el('div', 'verdict bad', `Could not check it: ${err.message}. Try again in a minute.`));
    } finally {
      go.disabled = false;
    }
  }
  if (form) {
    form.addEventListener('submit', (e) => { e.preventDefault(); const u = $('v-url').value.trim(); if (u) verify(u); });
    for (const b of document.querySelectorAll('#v-chips button')) b.addEventListener('click', () => {
      if ($('v-go').disabled) return;
      for (const o of document.querySelectorAll('#v-chips button')) o.classList.toggle('active', o === b);
      $('v-url').value = b.dataset.url;
      verify(b.dataset.url);
    });
  }

  // ---- The same line on the XRP Ledger -----------------------------------------------------------------------------
  // The anchor account's newest transaction whose memo (type "fizzl/fzti") holds a line, read from a public server and
  // held against the line Concordium has for that day, letter by letter. The server sees the visitor's IP address, so it
  // is asked only when they press the button. No answer is no verdict.
  const XRPL_RPC = 'https://xrplcluster.com';
  const XRPL_ACCOUNT = 'rwgo2hdRXMbd8aXBimpcFVUzQ1nn15J8y5';
  const XRPL_MEMO = '66697A7A6C2F667A7469'; // "fizzl/fzti"
  async function newestXrplLine() {
    const res = await fetch(XRPL_RPC, {
      method: 'POST', headers: { 'content-type': 'application/json' }, referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ method: 'account_tx', params: [{ account: XRPL_ACCOUNT, limit: 200, api_version: 2 }] }),
    });
    const { result } = await res.json();
    if (!res.ok || !result || !Array.isArray(result.transactions)) return null;
    for (const t of result.transactions) {
      const tx = t.tx_json || {};
      // Anyone can send this account a transaction with a memo: only what the account itself sent, and only once final.
      if (t.validated !== true || tx.Account !== XRPL_ACCOUNT || !t.meta || t.meta.TransactionResult !== 'tesSUCCESS' || !/^[0-9A-F]{64}$/.test(t.hash)) continue;
      for (const { Memo: m } of tx.Memos || []) {
        if (!m || m.MemoType !== XRPL_MEMO || !/^([0-9A-F]{2})+$/.test(m.MemoData || '')) continue;
        let text, line;
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(hexToBytes(m.MemoData)); line = JSON.parse(text); } catch { continue; }
        if (line && /^\d{4}-\d{2}-\d{2}$/.test(line.day)) return { text, day: line.day, hash: t.hash, ledger: t.ledger_index };
      }
    }
    return null;
  }
  const xrplGo = $('xrpl-go');
  if (xrplGo) {
    $('xrpl-ask').hidden = false;
    xrplGo.addEventListener('click', async () => {
      const said = $('xrpl-out');
      xrplGo.disabled = true;
      said.textContent = 'Reading the XRP Ledger…';
      let x = null;
      try { x = await newestXrplLine(); } catch { /* no answer: no verdict */ }
      let c = x && anchorRows.find((r) => r.day === x.day);
      // Not read yet, or this page was opened before that day's line: ask Concordium once more.
      if (x && !c) { await loadAnchors(); c = anchorRows.find((r) => r.day === x.day); }
      said.textContent = !x ? 'The XRP Ledger server gave no usable answer right now. That says nothing about the line: try again later.'
        : !c ? `The line of ${x.day} is on the XRP Ledger, in ledger ${n(x.ledger)}. ${anchorsRead ? 'Concordium has no line of that day yet' : "Concordium's line of that day could not be read just now"}, so they are not compared. `
          : c.text === x.text ? `✓ The same line. The memo in ledger ${n(x.ledger)} and Concordium's line of ${x.day} (${n(c.count)} records) are equal, letter for letter. `
            : `✗ Not the same line. The memo in ledger ${n(x.ledger)} differs from what Concordium has for ${x.day}. Don't rely on either until I have explained it. `;
      if (x) { const a = el('a', '', 'See the transaction ↗'); Object.assign(a, { href: `https://livenet.xrpl.org/transactions/${x.hash}`, target: '_blank', rel: 'noopener' }); said.append(a); }
      xrplGo.disabled = false;
      // The pressed button was switched off meanwhile: give the keyboard its place back, unless the visitor moved on.
      if (document.activeElement === document.body) xrplGo.focus({ preventScroll: true });
    });
  }

  // A link to a folded part opens it, and finds it again once the table above it is filled in. Not when the visitor
  // already moved, nor after a reload or Back: the browser then puts them back where they were.
  let moved = (performance.getEntriesByType('navigation')[0] || {}).type !== 'navigate';
  for (const ev of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(ev, () => { moved = true; }, { once: true, passive: true });
  const linked = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; return t; };
  addEventListener('hashchange', linked);
  linked();
  loadAnchors().finally(() => { const t = !moved && linked(); if (t) t.scrollIntoView(); });
})();
