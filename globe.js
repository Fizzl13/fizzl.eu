// The hero globe, drawn in the browser with Three.js instead of a 3.4 MB background video: a dotted sphere with
// payment arcs and pulses travelling along them, in the same look as globe-poster.jpg (which stays as the hero's
// background until the globe is ready, and is all that shows without WebGL or with reduced motion).
// Paused while the hero is off screen or the tab is hidden; at most 2× device pixels.
(function () {
  var hero = document.querySelector('.hero');
  if (!hero) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var probe = document.createElement('canvas');
  var gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl) return;

  function start() {
    var THREE = window.THREE;
    if (!THREE) return;
    var MINT = new THREE.Color('#61f5c3');
    var canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    // A round, soft dot for every point.
    var dotCanvas = document.createElement('canvas');
    dotCanvas.width = dotCanvas.height = 64;
    var g = dotCanvas.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    var dotTex = new THREE.CanvasTexture(dotCanvas);

    var globe = new THREE.Group();
    scene.add(globe);
    var R = 1;

    // Dots spread evenly over the sphere (Fibonacci lattice).
    var COUNT = 1500, pos = new Float32Array(COUNT * 3), golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < COUNT; i++) {
      var y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      pos[i * 3] = Math.cos(th) * r * R; pos[i * 3 + 1] = y * R; pos[i * 3 + 2] = Math.sin(th) * r * R;
    }
    var dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: MINT, size: 0.1, map: dotTex, transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true }));
    globe.add(dots);

    // A faint inner body so the back dots read as further away.
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), new THREE.MeshBasicMaterial({ color: 0x03201a, transparent: true, opacity: 0.55 })));

    // The outline: a circle that always faces the camera.
    var ringPts = [];
    for (var k = 0; k <= 128; k++) { var a = (k / 128) * Math.PI * 2; ringPts.push(new THREE.Vector3(Math.cos(a) * R * 1.003, Math.sin(a) * R * 1.003, 0)); }
    var outline = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.3 }));
    scene.add(outline);

    // Payment arcs between fixed points (seeded, so every visit looks the same), each with a pulse.
    var seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function onSphere(lat, lon) { var phi = (90 - lat) * Math.PI / 180, the = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-Math.sin(phi) * Math.cos(the), Math.cos(phi), Math.sin(phi) * Math.sin(the)).multiplyScalar(R); }
    var arcs = [], ARCS = 11;
    var nodeMat = new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.55 });
    var pulseMat = new THREE.SpriteMaterial({ map: dotTex, color: 0xd8fff1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    function node(p) {
      var c = [];
      for (var m = 0; m <= 32; m++) { var b = (m / 32) * Math.PI * 2; c.push(new THREE.Vector3(Math.cos(b) * 0.028, Math.sin(b) * 0.028, 0)); }
      var ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(c), nodeMat);
      ring.position.copy(p.clone().multiplyScalar(1.004));
      ring.lookAt(p.clone().multiplyScalar(2));
      globe.add(ring);
      var d = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: MINT, transparent: true, depthWrite: false }));
      d.scale.setScalar(0.03); d.position.copy(p.clone().multiplyScalar(1.004)); globe.add(d);
    }
    for (var n = 0; n < ARCS; n++) {
      var a0 = onSphere(rand() * 120 - 55, rand() * 360 - 180), a1 = onSphere(rand() * 120 - 55, rand() * 360 - 180);
      if (a0.angleTo(a1) < 0.5 || a0.angleTo(a1) > 2.4) { n--; continue; }
      var mid = a0.clone().add(a1).normalize().multiplyScalar(R * (1.12 + a0.angleTo(a1) * 0.12));
      var curve = new THREE.QuadraticBezierCurve3(a0, mid, a1);
      var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(64)), new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.4 }));
      globe.add(line);
      node(a0); node(a1);
      var pulse = new THREE.Sprite(pulseMat);
      pulse.scale.setScalar(0.07);
      globe.add(pulse);
      arcs.push({ curve: curve, pulse: pulse, speed: 0.11 + rand() * 0.08, phase: rand() });
    }

    globe.rotation.x = 0.32;

    // Size and place: right of the text on wide screens (as in the poster), centred behind it on phones.
    var visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var visibleW = visibleH * camera.aspect, wide = camera.aspect > 1.1;
      var s = wide ? visibleH * 0.37 : Math.min(visibleW * 0.46, visibleH * 0.3);
      globe.scale.setScalar(s); outline.scale.setScalar(s);
      var x = wide ? visibleW * 0.14 : 0, y = wide ? 0 : -visibleH * 0.04;
      globe.position.set(x, y, 0); outline.position.set(x, y, 0);
    }
    layout();
    window.addEventListener('resize', layout, { passive: true });

    var running = true, onScreen = true, last = performance.now(), t = 0, shown = false;
    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      globe.rotation.y += dt * 0.06;
      for (var q = 0; q < arcs.length; q++) {
        var A = arcs[q], u = (t * A.speed + A.phase) % 1;
        A.pulse.position.copy(A.curve.getPoint(u));
        A.pulse.material.opacity = Math.sin(u * Math.PI);
      }
      renderer.render(scene, camera);
      if (!shown) { shown = true; canvas.classList.add('on'); }
      requestAnimationFrame(frame);
    }
    function setRunning() {
      var want = onScreen && !document.hidden;
      if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!want) running = false;
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; setRunning(); }).observe(hero);
    document.addEventListener('visibilitychange', setRunning);
    requestAnimationFrame(frame);
  }

  function load() {
    if (window.THREE) return start();
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.async = true;
    s.onload = start;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') setTimeout(load, 0);
  else window.addEventListener('load', function () { if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1500 }); else setTimeout(load, 200); });
})();
