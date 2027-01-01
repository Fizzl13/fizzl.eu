// fizzl.eu/concordium: recount a whole day of the x402 Trust Index in the browser.
// The day's file (one line per record) comes from the dataset on Hugging Face, and only after the button is pressed. A
// worker, which is this same file, hashes every line, folds the hashes two by two into one root, and this page holds
// that root against the one ccd-live.js read from Concordium. The same sums as scripts/recount.mjs in x402-doctor:
// leaf = sha256(0x00 || line), node = sha256(0x01 || left || right), an odd node at the end of a level moves up.
// The picture: one dot per record, tinted by the first byte of its hash; every step halves the dots, until one is left.
// That one is then put next to the one on Concordium.
(function () {
  const FILES = 'https://huggingface.co/datasets/x402Fizzl/x402-trust-index/resolve/main/days';

  if (typeof document === 'undefined') { worker(); return; }

  // ---- In the worker ---------------------------------------------------------------------------------------------
  function worker() {
    const K = new Int32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
    const W = new Int32Array(64), H = new Int32Array(8);
    let msg = new Uint8Array(4096);
    // sha256 of the first `len` bytes of msg, into out at `at`. The browser's own sha256 takes one call per record, which
    // is slow for 300,000 of them; the first record is hashed by both, and the count stops when they don't agree.
    function sha(len, out, at) {
      const end = (len + 72) & ~63;
      msg.fill(0, len, end);
      msg[len] = 0x80;
      const bits = len * 8;
      msg[end - 4] = bits >>> 24; msg[end - 3] = bits >>> 16; msg[end - 2] = bits >>> 8; msg[end - 1] = bits;
      H[0] = 0x6a09e667; H[1] = 0xbb67ae85; H[2] = 0x3c6ef372; H[3] = 0xa54ff53a; H[4] = 0x510e527f; H[5] = 0x9b05688c; H[6] = 0x1f83d9ab; H[7] = 0x5be0cd19;
      for (let o = 0; o < end; o += 64) {
        for (let i = 0, p = o; i < 16; i++, p += 4) W[i] = (msg[p] << 24) | (msg[p + 1] << 16) | (msg[p + 2] << 8) | msg[p + 3];
        for (let i = 16; i < 64; i++) {
          const x = W[i - 15], y = W[i - 2];
          W[i] = (W[i - 16] + W[i - 7] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10))) | 0;
        }
        let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
        for (let i = 0; i < 64; i++) {
          const t = (h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
          const u = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
          h = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
        }
        H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
      }
      for (let i = 0, p = at; i < 8; i++) { const v = H[i]; out[p++] = v >>> 24; out[p++] = v >>> 16; out[p++] = v >>> 8; out[p++] = v; }
    }
    const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

    let bytes = null, starts = null, own = null; // the day's lines; starts[i] is where line i begins, with the end of the last one behind it

    async function load(url) {
      const res = await fetch(url, { signal: AbortSignal.timeout(120000) }).catch((e) => { throw Object.assign(e, { why: 'no_answer' }); });
      if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { why: res.status === 404 ? 'no_file' : 'no_answer' });
      const total = Number(res.headers.get('content-length')) || 0;
      let got = 0, told = 0;
      const counted = res.body.pipeThrough(new TransformStream({ transform(part, c) { got += part.length; if (got - told > 65536) { told = got; postMessage({ t: 'down', got, total }); } c.enqueue(part); } }));
      const parts = [];
      let size = 0;
      const reader = counted.pipeThrough(new DecompressionStream('gzip')).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 3e8) throw new Error('too large');
        parts.push(value);
      }
      bytes = new Uint8Array(size);
      let o = 0;
      for (const p of parts) { bytes.set(p, o); o += p.length; }
      const at = [];
      for (let s = 0; s < size;) { at.push(s); const e = bytes.indexOf(10, s); s = e < 0 ? size : e + 1; }
      if (!at.length) throw new Error('empty');
      at.push(bytes[size - 1] === 10 ? size : size + 1); // as if the last line ended with a line feed too
      starts = Uint32Array.from(at);
      own = mine();
      return got;
    }

    // My own record, for "change one": the line of x402 Doctor's preflight, and the last digit of its price.
    function mine() {
      const want = new TextEncoder().encode('["https://x402-doctor.fizzl.eu/api/v1/preflight",');
      for (let i = 0; i + 1 < starts.length; i++) {
        const s = starts[i];
        let k = 0;
        while (k < want.length && bytes[s + k] === want[k]) k++;
        if (k < want.length) continue;
        const line = new TextDecoder().decode(bytes.subarray(s, starts[i + 1] - 1));
        const m = /"p":(0\.\d*[1-9])(?=[,}])/.exec(line);
        if (!m || /[^\x20-\x7e]/.test(line.slice(0, m.index))) return null; // so that characters and bytes count the same
        const at = s + m.index + m[0].length - 1, digit = bytes[at] - 48, other = digit === 9 ? 8 : digit + 1;
        return { index: i, at, digit, other, before: m[1], after: m[1].slice(0, -1) + other };
      }
      return null;
    }

    async function count(changed) {
      const t0 = performance.now(), many = starts.length - 1;
      let level = new Uint8Array(many * 32), sums = 0;
      for (let i = 0; i < many; i++) {
        const s = starts[i], len = starts[i + 1] - 1 - s;
        if (len + 73 > msg.length) msg = new Uint8Array(len * 2 + 128);
        msg[0] = 0;
        msg.set(bytes.subarray(s, s + len), 1);
        if (!i) {
          const check = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', msg.slice(0, len + 1))));
          sha(len + 1, level, 0);
          if (hex(level.subarray(0, 32)) !== check) throw new Error('sha256');
        } else sha(len + 1, level, i * 32);
        sums++;
      }
      const tell = (k, c) => { const tint = new Uint8Array(c); for (let i = 0; i < c; i++) tint[i] = level[i * 32]; postMessage({ t: 'level', k, tint }, [tint.buffer]); };
      tell(0, many);
      let c = many;
      for (let k = 1; c > 1; k++) {
        const up = (c + 1) >> 1, next = new Uint8Array(up * 32);
        for (let i = 0; i < up; i++) {
          const l = i * 64;
          if (2 * i + 1 < c) { msg[0] = 1; msg.set(level.subarray(l, l + 64), 1); sha(65, next, i * 32); sums++; } else next.set(level.subarray(l, l + 32), i * 32);
        }
        level = next; c = up;
        tell(k, c);
      }
      postMessage({ t: 'root', root: hex(level), many, sums, ms: Math.round(performance.now() - t0), size: bytes.length, own, changed });
    }

    onmessage = async ({ data }) => {
      try {
        if (data.url) { await load(data.url); await count(false); }
        else if (data.change && own) { bytes[own.at] = 48 + own.other; try { await count(true); } finally { bytes[own.at] = 48 + own.digit; } }
        else if (data.again) await count(false);
      } catch (e) { postMessage({ t: 'error', code: e.why || 'failed' }); }
    };
  }

  // ---- On the page -----------------------------------------------------------------------------------------------
  const script = document.currentScript.src; // the worker is this same file, also under the name the deploy gives it
  const $ = (id) => document.getElementById(id);
  const form = $('r-form'), pick = $('r-day'), go = $('r-go'), map = $('r-map'), cap = $('r-cap'), roots = $('r-roots'), out = $('r-out'), change = $('r-change');
  if (!form) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (x) => Number(x).toLocaleString('en-US');
  const short = (root) => `${root.slice(0, 8)}…${root.slice(-6)}`;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });
  const shortDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const longDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const FIRST = '2026-12-31'; // older days are on GitHub, where a browser may not fetch them from another site
  const able = typeof DecompressionStream === 'function' && typeof Worker === 'function' && typeof AbortSignal.timeout === 'function' && window.isSecureContext;
  const OLD = 'This browser is too old to unpack the file. The script below does the same count.';

  let days = [], run = 0, hand = null, shown = null; // shown: what the picture shows now, to draw it again at another width

  // The picture. Cells of one size that fill the canvas: as many columns as make them about square.
  const INK = [6, 20, 19], LOW = [18, 62, 54], MINT = [97, 245, 195], CORAL = [255, 114, 97];
  function grid(c, w, h) {
    if (c > 64) { const cols = Math.ceil(Math.sqrt((c * w) / h)); return [cols, Math.ceil(c / cols)]; }
    let best = [c, 1], low = Infinity;
    for (let rows = 1; rows <= c; rows++) {
      const cols = Math.ceil(c / rows), cost = (cols * rows - c) / c + Math.abs(Math.log((w / cols) / (h / rows))) * 0.35;
      if (cost < low) { low = cost; best = [cols, rows]; }
    }
    return best;
  }
  function draw(what) {
    shown = what;
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(map.clientWidth * ratio), h = Math.round(map.clientHeight * ratio);
    if (!w || !h) return;
    if (map.width !== w || map.height !== h) { map.width = w; map.height = h; }
    const g = map.getContext('2d');
    if (what.ends) { ends(g, w, h, ratio, what.ends); return; }
    const { tint, upTo = tint.length, bad = -1, dim = 1 } = what;
    const img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer);
    const c = tint.length, [cols, rows] = grid(c, w, h), cw = w / cols, ch = h / rows;
    const gap = Math.min(cw, ch) >= 40 * ratio ? 6 * ratio : Math.min(cw, ch) >= 5 ? Math.max(1, Math.round(Math.min(cw, ch) / 9)) : 0;
    const mix = (from, to, t) => (255 << 24) | (Math.round(from[2] + (to[2] - from[2]) * t) << 16) | (Math.round(from[1] + (to[1] - from[1]) * t) << 8) | Math.round(from[0] + (to[0] - from[0]) * t);
    const shade = new Uint32Array(256), ground = mix(INK, INK, 0), wrong = mix(CORAL, CORAL, 0);
    for (let i = 0; i < 256; i++) shade[i] = c === 1 ? mix(MINT, MINT, 0) : mix(INK, [0, 1, 2].map((k) => LOW[k] + (MINT[k] - LOW[k]) * (i / 255) ** 1.7), dim);
    const col = new Int32Array(w);
    for (let x = 0; x < w; x++) { const k = Math.floor(x / cw); col[x] = k && x - k * cw < gap ? -1 : k; }
    for (let y = 0; y < h; y++) {
      const r = Math.floor(y / ch), off = y * w;
      if (r && y - r * ch < gap) { px.fill(ground, off, off + w); continue; }
      for (let x = 0; x < w; x++) { const i = col[x] < 0 ? c : r * cols + col[x]; px[off + x] = i >= upTo ? ground : i === bad ? wrong : shade[tint[i]]; }
    }
    g.putImageData(img, 0, 0);
    if (bad >= 0 && bad < upTo && Math.min(cw, ch) < 26 * ratio) { // one dot among thousands: ring it
      const x = (bad % cols + 0.5) * cw, y = (Math.floor(bad / cols) + 0.5) * ch, rad = 15 * ratio;
      g.fillStyle = '#ff7261'; g.beginPath(); g.arc(x, y, Math.max(cw / 2, 3 * ratio), 0, 7); g.fill();
      g.strokeStyle = '#ff7261'; g.lineWidth = 2.5 * ratio; g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke();
    }
  }
  // The last picture: the browser's fingerprint next to the one on Concordium, side by side or, on a phone, stacked.
  function ends(g, w, h, ratio, { mine, chain, same }) {
    g.fillStyle = '#061413'; g.fillRect(0, 0, w, h);
    const wide = w > h * 1.4, gap = 64 * ratio, tw = wide ? (w - gap) / 2 : w, th = wide ? h : (h - gap) / 2;
    const tile = (x, y, color, name, root) => {
      g.fillStyle = color; g.fillRect(x, y, tw, th);
      g.fillStyle = '#02100c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `500 ${17 * ratio}px "IBM Plex Sans",Arial,sans-serif`;
      g.fillText(name, x + tw / 2, y + th / 2 - 30 * ratio);
      g.font = `600 ${Math.min(44 * ratio, tw / 9.5)}px "IBM Plex Sans Condensed",Arial,sans-serif`;
      g.fillText(short(root), x + tw / 2, y + th / 2 + 12 * ratio);
    };
    tile(0, 0, same ? '#61f5c3' : '#ff7261', 'Made by your browser', mine);
    tile(w - tw, h - th, '#61f5c3', 'On Concordium', chain);
    g.fillStyle = same ? '#61f5c3' : '#ff7261';
    g.font = `600 ${44 * ratio}px "IBM Plex Sans Condensed",Arial,sans-serif`;
    g.fillText(same ? '=' : '≠', w / 2, h / 2);
  }
  new ResizeObserver(() => { if (shown) draw(shown); }).observe(map);

  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const day = () => days.find((d) => d.day === pick.value);

  // Before the button: the day's dots, unlit.
  function rest() {
    const d = day();
    if (!d) return;
    const tint = new Uint8Array(d.count);
    for (let i = 0, s = 7; i < tint.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; tint[i] = s >>> 16; }
    draw({ tint, dim: 0.34 });
    cap.textContent = `One dot for each of the ${num(d.count)} records of ${longDay(d.day)}. Not counted yet.`;
    if (!able) cap.textContent = OLD;
  }

  function offer() {
    const all = (window.ccdAnchors || []).filter((a) => a.day >= FIRST);
    if (days.length) return;
    if (!all.length) { if (able) cap.textContent = "Concordium's wallet proxy could not be read, so there is nothing to compare with right now. Reload the page to try again, or use the script below."; return; }
    days = all;
    const today = new Date().toISOString().slice(0, 10);
    for (const d of days) pick.append(Object.assign(el('option', '', `${shortDay(d.day)} · ${num(d.count)}${innerWidth < 350 ? '' : ' records'}`), { value: d.day }));
    pick.value = (days.find((d) => d.day < today) || days[0]).day; // today's file can still be on its way
    pick.disabled = false;
    go.disabled = !able;
    rest();
  }

  function clear() { roots.hidden = true; roots.textContent = ''; out.textContent = ''; change.hidden = true; }
  function say(ok, text) { const v = el('div', ok ? 'verdict' : 'verdict bad', text); out.textContent = ''; out.append(v); return v; }

  function row(name, root, ok, link) {
    const dt = el('dt', '', name), dd = el('dd', ok ? 'ok' : 'bad');
    if (link) { const a = Object.assign(el('a', '', root), { href: link, target: '_blank', rel: 'noopener' }); dd.append(a); } else dd.textContent = root;
    roots.append(dt, dd);
  }

  function start(message, d) {
    const mine = ++run, levels = [], had = [go, change].includes(document.activeElement);
    clear();
    go.disabled = pick.disabled = change.disabled = true;
    const end = () => {
      go.disabled = pick.disabled = change.disabled = false;
      // A button that is switched off loses the keyboard's place: give it back, to the next thing to press.
      if (had && (!document.activeElement || document.activeElement === document.body)) (change.hidden ? go : change).focus({ preventScroll: true });
    };
    hand.onerror = () => { if (mine === run) { end(); rest(); say(false, 'The count could not start in this browser. The script below does the same.'); } };
    hand.onmessage = async ({ data: m }) => {
      if (mine !== run) return;
      if (m.t === 'down') { cap.textContent = `Downloading the day's file: ${(m.got / 1e6).toFixed(1)}${m.total ? ` of ${(m.total / 1e6).toFixed(1)}` : ''} MB`; return; }
      if (m.t === 'level') { levels[m.k] = m.tint; return; }
      if (m.t === 'error') {
        end(); rest();
        say(false, m.code === 'no_file' ? `The file of ${longDay(d.day)} isn't on Hugging Face yet. It follows within a day; pick an earlier day.` : m.code === 'no_answer' ? 'Hugging Face did not answer. Nothing was counted; try again in a moment.' : 'The file could not be read, so nothing was counted. Try again, or use the script below.');
        return;
      }
      if (m.t === 'root') { try { await show(m, levels, d); } finally { end(); } }
    };
    hand.postMessage(message);
  }

  async function show(m, levels, d) {
    const bad = m.changed ? m.own.index : -1;
    if (!reduce) {
      const first = levels[0], t0 = performance.now(), T = m.changed ? 700 : 1500;
      for (let t = 0; t < 1;) {
        await frame();
        t = Math.min(1, (performance.now() - t0) / T);
        const upTo = Math.round(first.length * t);
        draw({ tint: first, upTo, bad });
        cap.textContent = `Every record gets a fingerprint: ${num(upTo)} of ${num(first.length)}`;
      }
      await wait(m.changed ? 1100 : 350);
      for (let k = 1; k < levels.length; k++) {
        draw({ tint: levels[k], bad: bad < 0 ? -1 : bad >> k });
        cap.textContent = `Two by two into one: ${num(levels[k].length)} left`;
        await wait(k < 8 ? 110 : 190);
      }
      await wait(400);
    }
    const same = m.root === d.root && m.many === d.count;
    draw({ ends: { mine: m.root, chain: d.root, same } });
    cap.textContent = `${num(m.many)} records, ${num(m.sums)} fingerprints, ${(m.ms / 1000).toFixed(1)} seconds of work for your browser.`;
    row('Made by your browser', m.root, same);
    row('On Concordium', d.root, true, `https://ccdexplorer.io/mainnet/transaction/${d.tx}`);
    roots.hidden = false;
    if (m.changed) say(false, `DIFFERENT. I changed one digit in one of ${num(m.many)} records: the price of my own preflight, from $${m.own.before} to $${m.own.after}. That changed every fingerprint above it, up to the last one.`);
    else if (same) say(true, `SAME. No record of ${longDay(d.day)} was changed, added or removed since that day. It doesn't say that each test was right.`);
    else say(false, `DIFFERENT. This file does not give the fingerprint that is on Concordium (${num(m.many)} records here, ${num(d.count)} there). Please tell me: frits@fizzl.eu.`);
    change.hidden = !m.own || !(same || m.changed);
    change.textContent = m.changed ? 'Put it back and count again' : 'Now change one record';
    change.onclick = () => start(m.changed ? { again: true } : { change: true }, d);
  }

  pick.addEventListener('change', () => { run++; clear(); rest(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = day();
    if (!d || go.disabled) return;
    if (hand) hand.terminate(); // and with it the file of the day before
    hand = new Worker(script);
    cap.textContent = "Asking Hugging Face for the day's file…";
    start({ url: `${FILES}/trust-records-${d.day}.ndjson.gz` }, d);
  });
  if (!able) cap.textContent = OLD;
  document.addEventListener('ccd-anchors', offer);
  if (window.ccdAnchors) offer();
})();
