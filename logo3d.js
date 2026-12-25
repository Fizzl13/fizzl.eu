// The Fizzl logo in 3D, in the contact card: a slab of dark glass with a mint edge, the name on both sides, and bubbles
// that rise from the dot on the i. It turns by itself; sideways with a finger or the mouse turns it by hand, up and down
// still scrolls the page, and a tap makes it spin and fizz. logo-512.png stands in its place until it is ready, and stays
// without WebGL, in data-saver mode or with reduced motion. Three.js is the file globe.js loads; it is only fetched here
// when the card comes near and it isn't there yet. Draws only while on screen, at most 2 device pixels a dot.
(function () {
  var THREE_URL = document.currentScript.dataset.three || '/vendor/three.min.js'; // from the page, so the deploy can give it a hash (speed.py)
  'use strict';
  var root = document.getElementById('logo3d');
  if (!root || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var probe = document.createElement('canvas'), gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl) return;
  var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); // a browser keeps only so many of them

  var near = new IntersectionObserver(function (e) {
    if (!e[e.length - 1].isIntersecting) return;
    near.disconnect();
    if (window.THREE) return start();
    var s = document.querySelector('script[src*="three.min."]'); // on its way for the globe
    if (s) return s.addEventListener('load', start);
    s = document.createElement('script');
    s.src = THREE_URL;
    s.async = true;
    s.onload = start;
    s.onerror = function () { s.remove(); };
    document.head.appendChild(s);
  }, { rootMargin: '500px 0px' });
  near.observe(root);

  function start() {
    var THREE = window.THREE;
    if (!THREE) return;
    var canvas = document.createElement('canvas'), renderer;
    canvas.setAttribute('aria-hidden', 'true'); // the picture under it carries the name
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return; }
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0, 0);
    root.appendChild(canvas);

    var col = function (hex) { return new THREE.Color(hex).convertSRGBToLinear(); };
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 40), logo = new THREE.Group();
    camera.position.set(0, 0, 12.4);
    scene.add(logo);

    // What the glass mirrors: a dark room with a tall window, a strip light above and a mint panel low behind.
    (function () {
      var room = new THREE.Scene(), flat = function (hex, k) { return new THREE.MeshBasicMaterial({ color: col(hex).multiplyScalar(k), side: THREE.DoubleSide }); };
      room.add(new THREE.Mesh(new THREE.BoxGeometry(24, 24, 24), flat('#0d1a1b', 1)));
      [[4, 9, -8, 3, 5, '#e6fff7', 7], [1.2, 9, 8, 2, 5, '#bfffe9', 7], [12, 2.4, 0, 10, 2, '#d5efff', 5], [9, 3, 0, -5, -9, '#61f5c3', 3], [7, 3.4, -4, 7, 9, '#9fd9cb', 1.6], [5, 2, 6, -7, 8, '#2f8f74', 2.2], [3, 3, 7, -6, 5, '#2f8f74', 2]].forEach(function (p) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(p[0], p[1]), flat(p[5], p[6]));
        m.position.set(p[2], p[3], p[4]); m.lookAt(0, 0, 0); room.add(m);
      });
      var pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(room, 0.03).texture;
      pm.dispose();
    })();
    var sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(-3, 5, 7); scene.add(sun);

    // The logo's own drawing (512 × 512) in units of 128 points, the middle at zero.
    var X = function (x) { return (x - 256) / 128; }, Y = function (y) { return (256 - y) / 128; };
    var glass = new THREE.MeshPhysicalMaterial({ color: col('#07201d'), metalness: 0.55, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1 });
    var bone = new THREE.MeshPhysicalMaterial({ color: col('#dfe8e4'), metalness: 0.05, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.75 });
    var mint = new THREE.MeshPhysicalMaterial({ color: col('#48ecb6'), emissive: col('#61f5c3'), emissiveIntensity: 0.34, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.4 });
    var deep = new THREE.MeshStandardMaterial({ color: col('#2a6b58'), emissive: col('#2a6b58'), emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.3 });

    // A rounded square: half its width s, the radius of its corners r.
    function square(s, r, path) {
      path.moveTo(-s + r, -s); path.lineTo(s - r, -s); path.absarc(s - r, -s + r, r, -Math.PI / 2, 0); path.lineTo(s, s - r); path.absarc(s - r, s - r, r, 0, Math.PI / 2);
      path.lineTo(-s + r, s); path.absarc(-s + r, s - r, r, Math.PI / 2, Math.PI); path.lineTo(-s, -s + r); path.absarc(-s + r, -s + r, r, Math.PI, Math.PI * 1.5);
      return path;
    }
    function slab(shape, depth, bevel, material) {
      var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 6, curveSegments: 20 });
      g.translate(0, 0, -depth / 2);
      return new THREE.Mesh(g, material);
    }
    function frame(outer, ro, inner, ri) { var s = square(outer, ro, new THREE.Shape()); s.holes.push(square(inner, ri, new THREE.Path())); return s; }
    logo.add(slab(square(1.93, 0.88, new THREE.Shape()), 0.34, 0.06, glass));
    logo.add(slab(frame(2, 0.95, 1.9, 0.85), 0.28, 0.035, mint));
    logo.add(slab(frame(1.905, 0.855, 1.855, 0.805), 0.45, 0.012, deep));

    // The letters: strokes 26 points wide with round ends, half sunk into the glass.
    var R = 13 / 128, FRONT = 0.235, ball = new THREE.SphereGeometry(1, 28, 20);
    function stroke(group, points) { // straight from point to point, round corners
      points.forEach(function (p, i) {
        var a = new THREE.Vector3(X(p[0]), Y(p[1]), FRONT), m = new THREE.Mesh(ball, bone);
        m.scale.setScalar(R); m.position.copy(a); group.add(m);
        if (!i) return;
        var b = new THREE.Vector3(X(points[i - 1][0]), Y(points[i - 1][1]), FRONT), d = b.clone().sub(a);
        var c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, d.length(), 28, 1, true), bone);
        c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); group.add(c);
      });
    }
    function bend(group, x, y, r, from, to) { // a quarter round (x, y), angles in radians, 0 = right, up is a quarter
      var arc = new THREE.EllipseCurve(X(x), Y(y), r / 128, r / 128, from, to, to < from), curve = new THREE.CatmullRomCurve3(arc.getPoints(24).map(function (p) { return new THREE.Vector3(p.x, p.y, FRONT); }));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, R, 28, false), bone));
    }
    var DOTS = [[178, 224, 15], [201, 199, 8.4], [220, 179.5, 5]], FIZZ = 16, sides = [];
    [0, Math.PI].forEach(function (turn) {
      var side = new THREE.Group(); side.rotation.y = turn; logo.add(side);
      stroke(side, [[107, 344], [107, 236]]); bend(side, 141, 236, 34, Math.PI, Math.PI / 2 - 0.12); stroke(side, [[145, 202.2]]); stroke(side, [[84, 260], [136, 260]]); // f
      stroke(side, [[178, 274], [178, 344]]); // i
      [0, 91].forEach(function (dx) { stroke(side, [[217 + dx, 267], [275 + dx, 267], [217 + dx, 344], [275 + dx, 344]]); }); // zz
      stroke(side, [[398, 195], [398, 318]]); bend(side, 424, 318, 26, Math.PI, Math.PI * 1.5); stroke(side, [[424, 344]]); // l
      DOTS.forEach(function (d) { var m = new THREE.Mesh(ball, mint); m.scale.setScalar(d[2] / 128); m.position.set(X(d[0]), Y(d[1]), FRONT + 0.03); side.add(m); });
      var fizz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mint, FIZZ); fizz.frustumCulled = false; side.add(fizz); sides.push(fizz);
    });

    // Bubbles: from the dot on the i along the other two, then up past the edge of the glass.
    var seeds = []; for (var i = 0; i < FIZZ; i++) seeds.push([i / FIZZ, Math.random(), Math.random() * 6.28, 0.6 + Math.random() * 0.8]);
    var M = new THREE.Matrix4(), rush = 0, flow = 0;
    function bubbles(dt) {
      flow += dt * (0.13 + rush * 0.5);
      sides.forEach(function (mesh, n) {
        seeds.forEach(function (s, k) {
          var t = (flow + s[0] + n * 0.37) % 1, out = Math.min(1, t * 3), size = (0.022 + 0.026 * s[1]) * Math.min(1, t * 8) * Math.min(1, (1 - t) * 4) * (1 + rush * 0.5);
          M.makeScale(size, size, size);
          M.setPosition(X(178) + 0.42 * out + 0.10 * Math.sin(t * 9 * s[3] + s[2]) * out + (s[1] - 0.5) * 0.5 * t, Y(224) + 0.36 * out + 2.1 * t * t, FRONT + 0.05 + 0.32 * t + 0.08 * Math.cos(t * 7 + s[2]));
          mesh.setMatrixAt(k, M);
        });
        mesh.instanceMatrix.needsUpdate = true;
      });
    }

    // By itself it lingers where a side faces you. `at` is the angle before that.
    var at = -0.5, spin = 0, tilt = 0, aim = 0, drag = null, seen = false, dead = false, raf = 0, last = 0, shown = false, slow = 0, count = 0, sharp = 2;
    function step(dt) {
      if (!drag) { at += dt * 0.42 + spin * dt; spin *= Math.exp(-dt * 1.7); }
      rush *= Math.exp(-dt * 1.1); tilt += (aim - tilt) * (1 - Math.exp(-dt * 5));
      logo.rotation.y = at - 0.42 * Math.sin(2 * at);
      logo.rotation.x = 0.10 + tilt + 0.03 * Math.sin(last / 1700);
      logo.position.y = 0.05 * Math.sin(last / 1300);
      bubbles(dt);
    }
    function size() {
      if (dead) return;
      var w = root.clientWidth || 1, h = root.clientHeight || 1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, sharp)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.render(scene, camera);
    }
    function draw(now) {
      raf = 0; if (dead || !seen || document.hidden) return;
      var real = last ? (now - last) / 1000 : 0.016; last = now;
      step(Math.min(0.05, real)); renderer.render(scene, camera);
      if (!shown) { shown = true; root.classList.add('on'); }
      // Below 25 pictures a second for a while: less sharp, once. One long pause doesn't count as slow.
      count++; slow += (Math.min(real, 0.1) - slow) * 0.06;
      if (count > 40 && slow > 0.04 && sharp > 1) { sharp = 1; size(); }
      go();
    }
    function go() { if (!raf && !dead && seen && !document.hidden) raf = requestAnimationFrame(draw); }
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; last = 0; go(); }).observe(root);
    document.addEventListener('visibilitychange', function () { last = 0; go(); });
    if (window.ResizeObserver) new ResizeObserver(size).observe(root);
    window.addEventListener('resize', size); // also a zoom, or another screen: the same box, other device pixels
    canvas.addEventListener('webglcontextlost', function () { dead = true; root.classList.remove('on'); canvas.remove(); });

    canvas.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { drag = null; return; } // a second finger zooms the page
      if (e.button) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, v: 0, far: 0 }; spin = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.pointerType === 'mouse' && !e.buttons) { drag = null; return; } // released where the page didn't hear it
      var dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t);
      at += dx * 0.011; drag.v = drag.v * 0.6 + (dx * 11 / dt) * 0.4; drag.x = e.clientX; drag.t = e.timeStamp;
      drag.far = Math.max(drag.far, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
    }, { passive: true });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (e.type === 'pointercancel') return;
      if (d.far < 8) { spin = 5.4; rush = 1; } else if (e.timeStamp - d.t < 90) spin = Math.max(-9, Math.min(9, d.v));
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = canvas.getBoundingClientRect(); aim = ((e.clientY - r.top) / r.height - 0.5) * 0.5; });
    canvas.addEventListener('pointerleave', function () { aim = 0; });
    size();
  }
})();
