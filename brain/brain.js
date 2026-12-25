// Fizzl brain: the anonymous shape of the private memory repository every agent session starts with, as a 3D brain.
// graph.json (made by fizzl-brain/scripts/public-graph.py) holds per file only a category, its length in lines, how
// many days ago it changed and which files it points to. No names, no text.
// The cortex is procedural (folds from layered sine noise, a midline fissure, cerebellum and stem): a thin glass
// surface that catches the light on its folds, with a dust of points on it;
// the files are neurons placed in a region per category; links are curved axons with impulses running along them.
(function () {
  'use strict';
  var stage = document.getElementById('stage');
  var probe = document.createElement('canvas');
  if (!window.THREE || !(probe.getContext('webgl') || probe.getContext('experimental-webgl'))) {
    document.getElementById('fallback').hidden = false;
    return;
  }
  var THREE = window.THREE;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = Math.min(innerWidth, innerHeight) < 700;
  var LOW = matchMedia('(min-width:560px) and (max-height:500px) and (pointer:coarse)'); // a phone on its side, as in the CSS

  var GROUPS = {
    core:     { name: 'Core',      one: 'Core file', color: '#61f5c3', at: [1.02, 0.28, 0.0],   spread: 0.20, about: 'The map every session reads first, the standing rules, decisions and lessons learned.' },
    projects: { name: 'Projects',  one: 'Project',   color: '#6fc3ff', at: [0.05, 0.62, 0.0],   spread: 0.34, about: 'One file per project in progress: status, next step, deadlines.' },
    contacts: { name: 'Contacts',  one: 'Contact',   color: '#ffb46b', at: [0.38, -0.30, 0.0],  spread: 0.26, sides: 0.74, about: 'One file per company or person: what was agreed and what is still open.' },
    sessions: { name: 'Sessions',  one: 'Session',   color: '#c39bff', at: [-0.98, 0.20, 0.0],  spread: 0.30, about: 'Conversation history: what was asked, chosen and done in each session.' },
    routines: { name: 'Routines',  one: 'Routine',   color: '#ff6f96', at: [-1.06, -0.60, 0.0], spread: 0.16, sides: 0.32, about: 'The scheduled tasks (monitor, checks, reminders) and what each may and may not do.' },
    services: { name: 'Services',  one: 'Service',   color: '#f4dd72', at: [0.62, 0.22, 0.0],   spread: 0.16, sides: 0.58, about: 'The live services: where they run, what they cost, how they are checked.' },
    craft:    { name: 'Craft',     one: 'Craft file', color: '#a6f56b', at: [0.92, -0.18, 0.52], spread: 0.08, about: 'How the agent does recurring craft work, such as making videos.' }
  };

  // ---------- renderer, scene, camera ----------
  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);
  var canvas = renderer.domElement;
  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020708, 0.055);
  var camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60);
  var brain = new THREE.Group();
  scene.add(brain);

  // A soft round texture for points, glows and impulses.
  function radial(stops) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    var t = new THREE.CanvasTexture(c); return t;
  }
  var glowTex = radial([[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(255,255,255,.85)'], [0.35, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]);
  var dotTex = radial([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]);

  // ---------- the cortex: a procedural brain surface as points ----------
  var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(20261118);
  // The grooves of the cerebrum (0 none, 1 deepest): narrow winding lines where a warped wave crosses zero, as real sulci
  // wander, and the two large ones every brain has (the lateral fissure along the side and the central sulcus).
  function groove(x, y, z) {
    var u = x + 0.13 * Math.sin(5.1 * y + 2.0 * z + 0.6) + 0.05 * Math.sin(11.0 * z + 4.0 * x), v = y + 0.13 * Math.sin(4.7 * z + 2.3 * x + 1.9) + 0.05 * Math.sin(12.0 * x + 3.0 * y), w = z + 0.13 * Math.sin(5.6 * x + 1.6 * y + 3.1);
    var a = Math.sin(9.4 * u) * Math.cos(8.8 * v) + Math.sin(9.1 * v) * Math.cos(8.6 * w) + Math.sin(8.9 * w) * Math.cos(9.4 * u);
    var g = Math.exp(-Math.pow(a / 0.28, 2));
    var side = Math.min(1, Math.max(0, (Math.abs(z) - 0.3) * 4));
    var lat = Math.exp(-Math.pow((y + 0.07 + 0.30 * x + 0.03 * Math.sin(9 * x)) / 0.05, 2)) * side * Math.min(1, Math.max(0, (x + 0.55) * 4)) * Math.min(1, Math.max(0, (0.95 - x) * 4));
    var cen = Math.exp(-Math.pow((x - 0.16 + 0.34 * y + 0.05 * Math.sin(8 * y + 1)) / 0.045, 2)) * Math.min(1, Math.max(0, (y - 0.02) * 5));
    return Math.min(1, Math.max(g, lat * 1.0, cen * 0.9));
  }
  function folds(x, y, z) {
    // Layered warped sines: ridges (gyri) and grooves (sulci) that wander like real ones.
    var a = Math.sin(8.5 * x + 2.6 * Math.sin(5.3 * y + 1.7)) + Math.sin(8.5 * y + 2.6 * Math.sin(5.3 * z + 0.4)) + Math.sin(8.5 * z + 2.6 * Math.sin(5.3 * x + 2.2));
    var b = Math.sin(17 * x + 3 * Math.sin(9 * z)) * Math.sin(17 * y + 3 * Math.sin(9 * x)) * 0.5;
    return (a / 3) * 0.75 + b * 0.25;
  }
  function cerebrum(dx, dy, dz) {
    var x = dx * 1.42, y = dy * 1.0, z = dz * 1.08;
    z *= 1 - 0.13 * Math.max(0, -dx) - 0.06 * Math.max(0, dx);           // narrower at the back and the front
    y *= 1 + 0.10 * Math.max(0, dx) * Math.max(0, dy);                    // a higher forehead
    if (y < -0.32) y = -0.32 + (y + 0.32) * 0.5;                          // a flatter base
    if (dy < 0.05 && Math.abs(dz) > 0.35 && dx > -0.45) y -= 0.16 * Math.max(0, 1 - Math.abs(dx - 0.25) / 0.7) * Math.min(1, (Math.abs(dz) - 0.35) * 3); // temporal lobes
    var fiss = Math.exp(-Math.pow(z / 0.11, 2)) * Math.max(0, dy + 0.1); // midline fissure
    y -= 0.16 * fiss;
    z += (z >= 0 ? 1 : -1) * 0.035;                                       // the two hemispheres stand apart
    var d = groove(x, y, z), f = 0.62 - 1.35 * d + 0.12 * folds(x, y, z);
    var k = 1.012 - 0.062 * d;
    return { p: [x * k, y * k, z * k], f: f, fiss: fiss };
  }
  function cerebellum(dx, dy, dz) {
    var x = -1.02 + dx * 0.48, y = -0.6 + dy * 0.3, z = dz * 0.82;
    z += (dz >= 0 ? 1 : -1) * 0.03;
    var f = Math.sin(60 * y + 4 * Math.sin(6 * z)) * 0.8 + folds(x, y, z) * 0.2;
    var k = 1 + 0.025 * f;
    return { p: [-1.02 + (x + 1.02) * k, -0.6 + (y + 0.6) * k, z * k], f: f, fiss: 0 };
  }
  var pos = [], nrm = [], shade = [];
  function addPoint(r, nx, ny, nz) {
    pos.push(r.p[0], r.p[1], r.p[2]);
    var l = Math.hypot(nx, ny, nz) || 1; nrm.push(nx / l, ny / l, nz / l);
    shade.push(Math.max(0.06, 0.5 + 0.62 * r.f - 0.55 * r.fiss));
  }
  function dir() { var u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u); return [s * Math.cos(t), u, s * Math.sin(t)]; }
  var N1 = small ? 9000 : 17000, N2 = small ? 2200 : 4200, N3 = small ? 500 : 900;
  for (var i = 0; i < N1; i++) { var d = dir(); var r = cerebrum(d[0], d[1], d[2]); if (r.p[0] < -0.55 && r.p[1] < -0.36) continue; addPoint(r, d[0] / 1.42, d[1], d[2] / 1.08); }
  for (i = 0; i < N2; i++) { d = dir(); if (d[1] > 0.55) continue; r = cerebellum(d[0], d[1], d[2]); addPoint(r, d[0] / 0.48, d[1] / 0.3, d[2] / 0.82); }
  for (i = 0; i < N3; i++) {                                               // the brain stem
    var t = rnd(), a = rnd() * Math.PI * 2, rad = 0.17 - 0.05 * t;
    var cx = -0.52 + 0.1 * t, cy = -0.45 - 0.95 * t;
    addPoint({ p: [cx + Math.cos(a) * rad * 0.8, cy, Math.sin(a) * rad], f: 0.2 * Math.sin(30 * cy), fiss: 0 }, Math.cos(a), 0, Math.sin(a));
  }
  var cortexGeo = new THREE.BufferGeometry();
  cortexGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  cortexGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  cortexGeo.setAttribute('shade', new THREE.Float32BufferAttribute(shade, 1));
  var cortexMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uSize: { value: (small ? 15 : 17) * renderer.getPixelRatio() }, uTex: { value: dotTex }, uDim: { value: 1 }, uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#0f6b57') }, uRidge: { value: new THREE.Color('#9dfbe0') } },
    vertexShader: [
      'attribute float shade; varying float vA; varying float vS; uniform float uSize; uniform float uTime;',
      'void main(){',
      '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
      '  vec3 n = normalize(normalMatrix * normal);',
      '  float rim = 1.0 - abs(dot(n, normalize(-mv.xyz)));',
      '  float wave = 0.5 + 0.5 * sin(uTime * 0.9 + position.x * 3.0 + position.y * 2.0);',
      '  vA = (0.10 + 0.9 * pow(rim, 1.7)) * shade * (0.85 + 0.15 * wave);',
      '  vS = shade;',
      '  gl_PointSize = uSize * (0.55 + 0.45 * shade) / -mv.z;',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n'),
    fragmentShader: [
      'uniform sampler2D uTex; uniform float uDim; uniform vec3 uDeep; uniform vec3 uRidge; varying float vA; varying float vS;',
      'void main(){ vec4 t = texture2D(uTex, gl_PointCoord); vec3 c = mix(uDeep, uRidge, clamp(vS,0.0,1.0)); gl_FragColor = vec4(c, t.a * vA * 0.5 * uDim); }'].join('\n')
  });
  brain.add(new THREE.Points(cortexGeo, cortexMat));

  // The same surface as thin glass: the folds catch a light from above, the edge glows, the middle stays clear enough to
  // look inside. Two passes, the far side first, so the back of the brain shows faintly through the front.
  var glassU = { uDim: cortexMat.uniforms.uDim, uLight: { value: new THREE.Vector3(-0.45, 0.8, 0.4).normalize() } };
  function glassMat(side, strength) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: side,
      uniforms: Object.assign({ uK: { value: strength } }, glassU),
      vertexShader: 'attribute float shade; varying vec3 vN; varying vec3 vV; varying float vS; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vV = -mv.xyz; vS = shade; gl_Position = projectionMatrix * mv; }',
      fragmentShader: [
        'uniform vec3 uLight; uniform float uDim; uniform float uK; varying vec3 vN; varying vec3 vV; varying float vS;',
        'void main(){',
        '  vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n;',
        '  float f = clamp(1.0 - dot(n, v), 0.0, 1.0);',
        '  float lit = max(0.0, dot(n, uLight));',
        '  float spec = pow(max(0.0, dot(reflect(-uLight, n), v)), 26.0);',
        '  float ridge = smoothstep(0.25, 1.0, vS);',
        '  vec3 c = vec3(0.03, 0.21, 0.17) * (0.25 + 1.05 * lit) * ridge + vec3(0.16, 0.78, 0.60) * pow(f, 2.6) * (0.25 + 0.75 * ridge) + vec3(0.60, 1.0, 0.86) * spec * 0.30 * ridge;',
        '  c *= uK * uDim; float a = max(c.r, max(c.g, c.b));',                // light only: the page behind stays visible
        '  gl_FragColor = vec4(c / max(a, 1e-4), a);',
        '}'].join('\n')
    });
  }
  function shell(fn, cols, rows) {
    var g = new THREE.SphereGeometry(1, cols, rows), p = g.attributes.position, sh = [], k;
    for (k = 0; k < p.count; k++) {
      var l = Math.hypot(p.getX(k), p.getY(k), p.getZ(k)), z = p.getZ(k) / l, q = fn(p.getX(k) / l, p.getY(k) / l, Math.abs(z) < 1e-9 ? 0 : z); // the seam falls in one half
      p.setXYZ(k, q.p[0], q.p[1], q.p[2]); sh.push(Math.max(0.06, 0.5 + 0.62 * q.f - 0.55 * q.fiss));
    }
    g.setAttribute('shade', new THREE.Float32BufferAttribute(sh, 1));
    g.computeVertexNormals();
    var N = g.attributes.normal, w = cols + 1;                              // one normal where the sphere's first and last column meet
    for (k = 0; k <= rows; k++) {
      var a = k * w, b = a + cols, nx = N.getX(a) + N.getX(b), ny = N.getY(a) + N.getY(b), nz = N.getZ(a) + N.getZ(b), m = Math.hypot(nx, ny, nz) || 1;
      N.setXYZ(a, nx / m, ny / m, nz / m); N.setXYZ(b, nx / m, ny / m, nz / m);
    }
    return g;
  }
  [shell(cerebrum, small ? 200 : 320, small ? 130 : 210), shell(cerebellum, small ? 72 : 120, small ? 60 : 110)].forEach(function (g) {
    var back = new THREE.Mesh(g, glassMat(THREE.BackSide, 0.16)), front = new THREE.Mesh(g, glassMat(THREE.FrontSide, 0.6));
    back.renderOrder = -2; front.renderOrder = -1;                      // before the neurons, so those keep their colour
    brain.add(back); brain.add(front);
  });

  // Faint dust inside the skull, drifting, and a deep glow at the centre.
  var dustPos = [];
  for (i = 0; i < (small ? 500 : 1100); i++) { d = dir(); var s = Math.cbrt(rnd()) * 0.92; r = cerebrum(d[0], d[1], d[2]); dustPos.push(r.p[0] * s, r.p[1] * s, r.p[2] * s); }
  var dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.012, map: dotTex, color: 0x61f5c3, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  brain.add(dust);
  var core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x1c8f73, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
  core.scale.set(3.6, 2.6, 1); brain.add(core);

  // Stars far away, for depth.
  var starPos = [];
  for (i = 0; i < (small ? 400 : 900); i++) { d = dir(); var rr = 14 + rnd() * 16; starPos.push(d[0] * rr, d[1] * rr, d[2] * rr); }
  var starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.06, map: dotTex, color: 0x9fd9cc, transparent: true, opacity: 0.5, depthWrite: false, fog: false })));

  // ---------- the files: neurons ----------
  var nodes = [], edges = [], groupCount = {}, hitMeshes = [], tags = [];
  var neuronGeo = new THREE.SphereGeometry(1, 24, 18);
  var hitGeo = new THREE.SphereGeometry(1, 8, 6);
  var tip = document.getElementById('tip'), card = document.getElementById('card'), legend = document.getElementById('legend');

  function inside(p) { // keep a neuron inside the skull (an ellipsoid a little smaller than the cortex)
    var e = (p.x * p.x) / (1.25 * 1.25) + (p.y * p.y) / (0.86 * 0.86) + (p.z * p.z) / (0.95 * 0.95);
    if (e > 1) p.multiplyScalar(1 / Math.sqrt(e));
    if (p.y < -0.42 && p.x > -0.6) p.y = -0.42;
  }

  // A neuron: a small lit cell with a bright nucleus and a coloured rim, darker when it lies deeper in the brain.
  function cellMat(col) {
    return new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uCol: { value: col }, uOp: { value: 1 }, uFlash: { value: 0 }, uNear: cellDepth.uNear, uLight: glassU.uLight },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vD; uniform float uNear; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vV = -mv.xyz; vD = clamp((-mv.z - uNear) / 2.4, 0.0, 1.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: [
        'uniform vec3 uCol; uniform vec3 uLight; uniform float uOp; uniform float uFlash; varying vec3 vN; varying vec3 vV; varying float vD;',
        'void main(){',
        '  vec3 n = normalize(vN), v = normalize(vV); float face = clamp(dot(n, v), 0.0, 1.0), lit = max(0.0, dot(n, uLight));',
        '  float rim = pow(1.0 - face, 2.2), spec = pow(max(0.0, dot(reflect(-uLight, n), v)), 34.0), nucleus = smoothstep(0.80, 1.0, face);',
        '  vec3 c = uCol * (0.24 + 0.72 * lit) + uCol * rim * 0.8 + vec3(1.0) * spec * 0.75;',
        '  c += mix(uCol, vec3(1.0), 0.45) * nucleus * (0.22 + 1.1 * uFlash);',
        '  gl_FragColor = vec4(c * mix(1.12, 0.42, vD), uOp);',
        '}'].join('\n')
    });
  }
  var cellDepth = { uNear: { value: 3.4 } };

  function build(data) {
    var byGroup = {};
    data.nodes.forEach(function (n) { (byGroup[n.group] = byGroup[n.group] || []).push(n); });
    Object.keys(byGroup).forEach(function (g) {
      var list = byGroup[g], G = GROUPS[g] || GROUPS.core; groupCount[g] = list.length;
      list.forEach(function (n, k) {
        // Spread a group over a small ball around its region (both hemispheres where the region has two sides).
        var side = G.sides ? (k % 2 ? -1 : 1) : 0;
        var m = G.sides ? Math.floor(k / 2) : k, cnt = G.sides ? Math.ceil(list.length / 2) : list.length;
        var phi = Math.acos(1 - 2 * (m + 0.5) / Math.max(1, cnt)), th = Math.PI * (1 + Math.sqrt(5)) * m;
        var rad = G.spread * (cnt > 1 ? 0.55 + 0.45 * (m / cnt) : 0);
        var p = new THREE.Vector3(G.at[0] + rad * Math.sin(phi) * Math.cos(th), G.at[1] + rad * Math.cos(phi) * 0.7, (side ? side * G.sides : G.at[2]) + rad * Math.sin(phi) * Math.sin(th));
        if (!G.sides && g !== 'craft' && g !== 'core' && Math.abs(p.z) < 0.08) p.z += (k % 2 ? -1 : 1) * 0.12;
        if (n.label === 'The map') p.set(1.08, 0.36, 0);
        inside(p);
        var size = 0.019 + 0.0115 * Math.sqrt(Math.min(n.lines, 600) / 60);
        if (n.label === 'The map') size *= 1.4;
        nodes.push({ d: n, g: g, G: G, p: p, size: size, flash: 0, links: [], fresh: n.age != null && n.age < 1 ? 1 : n.age != null && n.age < 7 ? 0.5 : 0 });
      });
    });
    // Push neurons apart a little so none overlap.
    for (var it = 0; it < 60; it++) for (var a = 0; a < nodes.length; a++) for (var b = a + 1; b < nodes.length; b++) {
      var A = nodes[a], B = nodes[b], dv = A.p.clone().sub(B.p), dist = dv.length(), min = (A.size + B.size) * 2.6 + 0.05;
      if (dist < min && dist > 1e-6) { dv.multiplyScalar((min - dist) / dist * 0.5); A.p.add(dv); B.p.sub(dv); inside(A.p); inside(B.p); }
    }
    var byId = {}; nodes.forEach(function (n) { byId[n.d.id] = n; });

    nodes.forEach(function (n) {
      var col = new THREE.Color(n.G.color);
      var body = new THREE.Mesh(neuronGeo, cellMat(col));
      body.scale.setScalar(n.size); body.position.copy(n.p); brain.add(body);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.position.copy(n.p); brain.add(glow);
      var hit = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
      hit.scale.setScalar(Math.max(n.size * 2.6, 0.075)); hit.position.copy(n.p); hit.userData.node = n; brain.add(hit); hitMeshes.push(hit);
      n.body = body; n.glow = glow; n.col = col;
    });

    // Axons: the explicit links, curved through the inside of the brain.
    function axon(a, b, kind) {
      var mid = a.p.clone().add(b.p).multiplyScalar(0.5);
      var ctrl = mid.clone().multiplyScalar(kind === 'link' ? 0.55 : 0.85);
      ctrl.y += kind === 'link' ? 0.08 : 0;
      var curve = new THREE.QuadraticBezierCurve3(a.p, ctrl, b.p);
      var pts = curve.getPoints(kind === 'link' ? 40 : 16), cols = [];
      pts.forEach(function (_, k) { var c = a.col.clone().lerp(b.col, k / (pts.length - 1)); cols.push(c.r, c.g, c.b); });
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      var base = kind === 'link' ? 0.2 : 0.07;
      var line = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: base, depthWrite: false, blending: THREE.AdditiveBlending }));
      brain.add(line);
      var e = { a: a, b: b, curve: curve, line: line, base: base, kind: kind };
      edges.push(e); a.links.push(e); b.links.push(e);
      return e;
    }
    var linked = {};
    data.edges.forEach(function (e) { var a = byId[e[0]], b = byId[e[1]]; if (a && b) { axon(a, b, 'link'); linked[a.d.id + '-' + b.d.id] = linked[b.d.id + '-' + a.d.id] = 1; } });
    // Dendrites: every file to the biggest file of its region, and each region to the map. Faint: structure, not links.
    var map = nodes.filter(function (n) { return n.d.label === 'The map'; })[0];
    Object.keys(byGroup).forEach(function (g) {
      var members = nodes.filter(function (n) { return n.g === g; });
      var hub = members.reduce(function (x, y) { return y.d.lines > x.d.lines ? y : x; });
      if (g === 'core' && map) hub = map;
      members.forEach(function (n) { if (n !== hub && !linked[n.d.id + '-' + hub.d.id]) axon(n, hub, 'tie'); });
      if (map && hub !== map && !linked[hub.d.id + '-' + map.d.id]) axon(hub, map, 'tie');
    });

    // Region names and the named core files float next to the brain.
    Object.keys(byGroup).forEach(function (g) {
      var G = GROUPS[g] || GROUPS.core, members = nodes.filter(function (n) { return n.g === g; });
      var c = new THREE.Vector3(); members.forEach(function (n) { c.add(n.p); }); c.multiplyScalar(1 / members.length);
      c.y += g === 'routines' ? -0.36 : g === 'contacts' ? -0.36 : 0.36;
      if (g !== 'core') addTag(G.name, c, G.color, false);
    });
    nodes.forEach(function (n) { if (n.d.label && n.d.label !== 'Readme' && n.d.label !== 'Index') addTag(n.d.label, n.p.clone().add(new THREE.Vector3(0, n.size + 0.06, 0)), '#eafff7', true); });

    // Legend chips.
    Object.keys(GROUPS).forEach(function (g) {
      if (!groupCount[g]) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.style.setProperty('--c', GROUPS[g].color);
      b.innerHTML = '<i></i>' + GROUPS[g].name + ' <em>' + groupCount[g] + '</em>';
      b.addEventListener('click', function () { focusGroup(focus.group === g ? null : g); });
      b.dataset.g = g; legend.appendChild(b);
    });

    // Stats.
    var st = data.stats, el = document.getElementById('stats');
    var fmt = function (v) { return v >= 10000 ? Math.round(v / 1000) + 'k' : String(v); };
    el.querySelector('[data-k=files]').textContent = st.files;
    el.querySelector('[data-k=links]').textContent = st.links;
    el.querySelector('[data-k=words]').textContent = fmt(st.words);
    el.querySelector('[data-k=commits]').textContent = fmt(st.commits);
    if (st.since) el.querySelector('[data-k=since]').textContent = new Date(st.since + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    el.hidden = false;
    generated = data.generated;
  }
  var generated = null;

  function addTag(text, pos, color, root) {
    var el = document.createElement('div'); el.className = 'btag' + (root ? ' root' : ''); el.textContent = text; el.style.setProperty('--c', color);
    document.body.appendChild(el); tags.push({ el: el, p: pos, root: root, w: 0, h: 0, o: 0 });
  }

  // ---------- impulses: signals running along the axons ----------
  var impulses = [], IMAX = reduced ? 0 : small ? 26 : 46;
  var impMat = function (c) { return new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }); };
  function pickEdge() {
    var pool = focus.node ? focus.node.links : focus.group ? edges.filter(function (e) { return e.a.g === focus.group || e.b.g === focus.group; }) : edges;
    if (!pool.length) return null;
    for (var k = 0; k < 6; k++) { // favour real links and recently changed files
      var e = pool[Math.floor(Math.random() * pool.length)];
      var w = (e.kind === 'link' ? 0.75 : 0.25) + 0.25 * Math.max(e.a.fresh, e.b.fresh);
      if (Math.random() < w) return e;
    }
    return pool[0];
  }
  function spawn(imp) {
    var e = pickEdge(); if (!e) { imp.s.visible = false; imp.e = null; return; }
    imp.e = e; imp.t = 0; imp.dir = Math.random() < 0.5; imp.speed = (e.kind === 'link' ? 0.45 : 0.6) + Math.random() * 0.4;
    imp.s.material.color.copy(imp.dir ? e.b.col : e.a.col).lerp(new THREE.Color('#ffffff'), 0.35); imp.s.visible = true;
  }

  // ---------- focus: a neuron or a region ----------
  var focus = { node: null, group: null };
  function applyFocus() {
    var n0 = focus.node, g0 = focus.group;
    var on = function (n) { return !n0 && !g0 ? true : n0 ? (n === n0 || n0.links.some(function (e) { return e.a === n || e.b === n; })) : n.g === g0; };
    nodes.forEach(function (n) { n.dim = on(n) ? 1 : 0.12; });
    edges.forEach(function (e) {
      var lit = !n0 && !g0 ? 1 : n0 ? (e.a === n0 || e.b === n0 ? 2.2 : 0.06) : (e.a.g === g0 && e.b.g === g0 ? 2 : e.a.g === g0 || e.b.g === g0 ? 1.2 : 0.06);
      e.line.material.opacity = Math.min(0.95, e.base * lit * (lit > 1 ? 1.7 : 1));
    });
    cortexMat.uniforms.uDim.value = n0 || g0 ? 0.65 : 1;
    [].forEach.call(legend.querySelectorAll('.chip'), function (b) { b.classList.toggle('on', b.dataset.g === (g0 || (n0 && n0.g))); });
    legend.classList.toggle('filtering', !!(g0 || n0));
    impulses.forEach(function (imp) { imp.t = 1; });
  }
  function ago(days) {
    if (days == null) return 'unknown';
    var h = days * 24;
    if (h < 1) return 'under an hour ago';
    if (h < 24) return Math.round(h) + (Math.round(h) === 1 ? ' hour ago' : ' hours ago');
    var d = Math.round(days); return d + (d === 1 ? ' day ago' : ' days ago');
  }
  function title(n) { return n.d.label && n.d.label !== 'Readme' && n.d.label !== 'Index' ? n.d.label : n.d.label === 'Index' ? n.G.name + ' index' : n.G.one; }
  function focusNode(n) {
    focus.node = n; focus.group = null; applyFocus();
    if (!n) { card.hidden = true; place(); return; }
    // Turn the brain so the chosen neuron faces the viewer, clear of the card.
    var want = Math.atan2(n.p.x, n.p.z); want += Math.round((yaw - want) / (Math.PI * 2)) * Math.PI * 2;
    sound.select(n); yawTo = want; pitchTo = Math.max(-0.5, Math.min(0.6, Math.atan2(n.p.y, 3) + 0.15)); vYaw = vPitch = 0;
    var real = n.links.filter(function (e) { return e.kind === 'link'; }).length;
    card.style.setProperty('--c', n.G.color);
    card.innerHTML = '<button type="button" aria-label="Close">×</button><div class="kind"><i></i>' + n.G.name + '</div><h2>' + title(n) + '</h2>' +
      '<dl><dt>Length</dt><dd>' + n.d.lines + ' lines</dd><dt>Last change</dt><dd>' + ago(n.d.age) + '</dd><dt>Links to other files</dt><dd>' + real + '</dd></dl>' +
      '<p>' + n.G.about + ' Its name and text stay private.</p>';
    card.hidden = false;
    card.querySelector('button').onclick = function () { focusNode(null); };
    place();
  }
  function focusGroup(g) {
    focus.group = g; focus.node = null; applyFocus();
    if (!g) { card.hidden = true; place(); return; }
    sound.region(g);
    var G = GROUPS[g], members = nodes.filter(function (n) { return n.g === g; });
    var lines = members.reduce(function (s, n) { return s + n.d.lines; }, 0);
    var newest = Math.min.apply(null, members.map(function (n) { return n.d.age == null ? 1e9 : n.d.age; }));
    card.style.setProperty('--c', G.color);
    card.innerHTML = '<button type="button" aria-label="Close">×</button><div class="kind"><i></i>Region</div><h2>' + G.name + '</h2>' +
      '<dl><dt>Files</dt><dd>' + members.length + '</dd><dt>Lines</dt><dd>' + lines.toLocaleString('en-GB') + '</dd><dt>Newest change</dt><dd>' + ago(newest === 1e9 ? null : newest) + '</dd></dl>' +
      '<p>' + G.about + '</p>';
    card.hidden = false;
    card.querySelector('button').onclick = function () { focusGroup(null); };
    place();
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { focusNode(null); } });

  // ---------- controls: drag to turn, wheel or pinch to zoom, auto-turn when idle ----------
  var yawTo = null, pitchTo = null, yaw = -0.55, pitch = 0.22, vYaw = 0, vPitch = 0, dist = 4.6, distTo = 4.6, fitDist = 4.6, idle = 0;
  var pointers = new Map(), downAt = null, moved = 0, pinch0 = 0, dist0 = dist, mouse = new THREE.Vector2(), hover = null, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { downAt = { x: e.clientX, y: e.clientY }; moved = 0; lastX = e.clientX; lastY = e.clientY; }
    if (pointers.size === 2) { var v = Array.from(pointers.values()); pinch0 = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); dist0 = distTo; }
    canvas.classList.add('dragging'); idle = 0; yawTo = pitchTo = null;
  });
  canvas.addEventListener('pointermove', function (e) {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var v = Array.from(pointers.values()), dd = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y);
      if (pinch0) distTo = Math.max(2.4, Math.min(fitDist * 1.8, dist0 * pinch0 / dd)); moved = 99; return;
    }
    if (pointers.size === 1) {
      var dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      vYaw = dx * 0.0055; vPitch = dy * 0.0045; yaw += vYaw; pitch = Math.max(-1.1, Math.min(1.1, pitch + vPitch)); idle = 0;
      hideTip(); return;
    }
    if (e.pointerType === 'mouse') { mouse.set(e.clientX, e.clientY); pickHover(); }
  });
  function up(e) {
    pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0;
    if (!pointers.size) {
      canvas.classList.remove('dragging');
      var finger = e.pointerType !== 'mouse';
      if (downAt && e.type === 'pointerup' && moved < (finger ? 12 : 7)) { var n = pick(e.clientX, e.clientY) || (finger ? near(e.clientX, e.clientY, 26) : null); if (n) focusNode(focus.node === n ? null : n); else if (focus.node || focus.group) focusNode(null); }
      downAt = null;
    }
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', function () { if (!pointers.size) { hover = null; hideTip(); canvas.classList.remove('over'); } });
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); distTo = Math.max(2.4, Math.min(fitDist * 1.8, distTo * (1 + Math.sign(e.deltaY) * 0.09))); idle = 0; }, { passive: false });

  var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(hitMeshes, false); return hits.length ? hits[0].object.userData.node : null;
  }
  // A fingertip is bigger than a neuron: the nearest one within r pixels, on the side that faces the viewer.
  function near(x, y, r) {
    var best = null, w = innerWidth, h = innerHeight, q = new THREE.Vector3();
    nodes.forEach(function (n) {
      n.body.getWorldPosition(q); if (q.distanceTo(camera.position) > dist + 0.35) return;
      q.project(camera);
      var d = Math.hypot((q.x * 0.5 + 0.5) * w - x, (-q.y * 0.5 + 0.5) * h - y);
      if (d < r) { r = d; best = n; }
    });
    return best;
  }
  function pickHover() {
    var n = pick(mouse.x, mouse.y);
    canvas.classList.toggle('over', !!n);
    if (n !== hover) { hover = n; if (n) sound.hover(); }
    if (!n) return hideTip();
    tip.style.setProperty('--c', n.G.color);
    tip.innerHTML = '<b>' + title(n) + '</b><br>' + n.d.lines + ' lines · changed ' + ago(n.d.age);
    tip.style.left = mouse.x + 'px'; tip.style.top = mouse.y + 'px'; tip.classList.add('show');
  }
  function hideTip() { tip.classList.remove('show'); }


  // ---------- sound: a generated sci-fi ambience (Web Audio, no files), off until the visitor turns it on ----------
  var sound = (function () {
    var ctx = null, master = null, verb = null, on = false, lastPing = 0, nodesAudio = [];
    var SCALE = { core: 0, projects: 2, contacts: 4, sessions: 7, routines: 9, services: 12, craft: 14 }; // a pentatonic step per region
    function impulse(seconds, decay) {
      var len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
      return buf;
    }
    function build() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      verb = ctx.createConvolver(); verb.buffer = impulse(5, 2.6);
      var wet = ctx.createGain(); wet.gain.value = 0.55; verb.connect(wet); wet.connect(master);
      // Drone: detuned saws and a fifth through a slowly breathing low-pass, over a sub sine.
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; lp.Q.value = 6;
      var dg = ctx.createGain(); dg.gain.value = 0.16; lp.connect(dg); dg.connect(master); dg.connect(verb);
      [[55, 'sawtooth', -7], [55, 'sawtooth', 7], [82.41, 'sawtooth', 3], [110, 'triangle', -4]].forEach(function (v) {
        var o = ctx.createOscillator(); o.type = v[1]; o.frequency.value = v[0]; o.detune.value = v[2]; o.connect(lp); o.start(); nodesAudio.push(o);
      });
      var sub = ctx.createOscillator(), sg = ctx.createGain(); sub.frequency.value = 27.5; sg.gain.value = 0.22; sub.connect(sg); sg.connect(master); sub.start(); nodesAudio.push(sub);
      var lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.045; lfoG.gain.value = 210; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start(); nodesAudio.push(lfo);
      // Air: filtered noise swept high, like a ship's ventilation far away.
      var nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0);
      for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      var ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.4;
      var ng = ctx.createGain(); ng.gain.value = 0.018; ns.connect(bp); bp.connect(ng); ng.connect(verb); ng.connect(master); ns.start(); nodesAudio.push(ns);
      var lfo2 = ctx.createOscillator(), l2g = ctx.createGain(); lfo2.frequency.value = 0.03; l2g.gain.value = 1400; lfo2.connect(l2g); l2g.connect(bp.frequency); lfo2.start(); nodesAudio.push(lfo2);
      // A high glassy pad that drifts in and out.
      var pad = ctx.createOscillator(), pg = ctx.createGain(), pl = ctx.createOscillator(), plg = ctx.createGain();
      pad.type = 'sine'; pad.frequency.value = 659.25; pg.gain.value = 0.0; pl.frequency.value = 0.07; plg.gain.value = 0.018;
      pl.connect(plg); plg.connect(pg.gain); pad.connect(pg); pg.connect(verb); pad.start(); pl.start(); nodesAudio.push(pad, pl);
    }
    function tone(freq, gain, len, type) {
      if (!on || !ctx) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.004, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(verb); g.connect(master); o.start(t); o.stop(t + len + 0.05);
    }
    function note(g, oct) { return 220 * Math.pow(2, ((SCALE[g] || 0) + 12 * (oct || 1)) / 12); }
    return {
      toggle: function () {
        if (!ctx) build();
        on = !on;
        if (ctx.state === 'suspended') ctx.resume();
        var t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(on ? 0.5 : 0, t + (on ? 2.5 : 0.6));
        if (on) setTimeout(function () { tone(note('core', 1), 0.05, 2.5); tone(note('sessions', 1), 0.035, 3); }, 300);
        return on;
      },
      // A neuron receives a signal: a soft ping in its region's pitch (at most a few per second).
      ping: function (n) { if (!on) return; var now = performance.now(); if (now - lastPing < 260 || Math.random() < 0.55) return; lastPing = now; tone(note(n.g, 1 + (Math.random() < 0.3 ? 1 : 0)), 0.03 + 0.03 * n.fresh, 1.6, 'sine'); },
      select: function (n) { if (!on) return; tone(note(n.g, 0), 0.07, 2.4, 'triangle'); tone(note(n.g, 1) * 1.5, 0.04, 2.8, 'sine'); },
      region: function (g) { if (!on) return; [0, 1, 2].forEach(function (k) { setTimeout(function () { tone(note(g, 1) * [1, 1.25, 1.5][k], 0.04, 2.2, 'sine'); }, k * 110); }); },
      hover: function () { tone(1760, 0.012, 0.12, 'sine'); },
      pause: function (p) { if (ctx) { if (p) ctx.suspend(); else if (on) ctx.resume(); } }
    };
  })();
  var sndBtn = document.getElementById('sound');
  sndBtn.addEventListener('click', function () {
    var on = sound.toggle(); sndBtn.setAttribute('aria-pressed', String(on)); sndBtn.classList.toggle('on', on);
    sndBtn.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
  });


  // Keep the intro clear of the numbers bar on short screens: step down (shorter lead, no lead, smaller title)
  // until there is a gap. Phones have their own layout.
  var introEl = document.querySelector('.intro'), statsEl = document.getElementById('stats');
  function fitIntro() {
    var root = document.documentElement;
    root.classList.remove('fit-1', 'fit-2', 'fit-3', 'fit-4');
    if (innerWidth <= 800 || LOW.matches || statsEl.hidden) return;
    for (var s = 1; s <= 4 && introEl.getBoundingClientRect().bottom > statsEl.getBoundingClientRect().top - 16; s++) root.classList.add('fit-' + s);
  }
  addEventListener('resize', fitIntro);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitIntro);
  var lead = document.getElementById('lead');
  lead.addEventListener('click', function () { lead.classList.toggle('open'); });
  var about = document.getElementById('about'), aboutBtn = document.getElementById('about-open');
  function showAbout(v) { about.hidden = !v; aboutBtn.setAttribute('aria-expanded', String(v)); if (v) about.querySelector('.about-close').focus(); }
  aboutBtn.addEventListener('click', function () { showAbout(about.hidden); });
  about.querySelector('.about-close').addEventListener('click', function () { showAbout(false); aboutBtn.focus(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !about.hidden) showAbout(false); });
  if (location.hash === '#about') showAbout(true);

  // ---------- frame loop ----------
  // Where the brain sits. Wide screens: right of the text. Phones: in the free part of the screen, between the title and the
  // numbers, or above the card when one is open (the title and the numbers then step aside). Phones on their side: between
  // the title and the regions, or the open card.
  var offX = 0, offXTo = 0, offY = 0, offYTo = 0;
  function place() {
    var w = stage.clientWidth, h = stage.clientHeight, low = LOW.matches, phone = low || w <= 800, picked = phone && !card.hidden, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    document.documentElement.classList.toggle('picked', picked);
    // Far enough that the whole brain (about 3.1 units long) fits the width, at least 4.9.
    var fit = Math.max(4.9, 1.5 / (tan * (w / h)));
    if (low) {
      var l = introEl.getBoundingClientRect().right + 6, r = (picked ? card : legend).getBoundingClientRect().left - 6;
      if (!(r - l > 120)) r = w - 16;
      fit = Math.max(1.6 * w / ((r - l) * tan * (w / h)), 1.22 * h / (tan * (h - 90)));
      offXTo = w / 2 - (l + r) / 2; offYTo = h / 2 - (82 + h - 8) / 2;
    } else if (phone) {
      var introB = introEl.getBoundingClientRect().bottom;
      document.documentElement.style.setProperty('--intro-b', introB + 'px');
      var top = picked ? 84 : introB + 8, bottom = picked ? card.getBoundingClientRect().top - 8 : statsEl.hidden ? h - 100 : statsEl.getBoundingClientRect().top - 8;
      fit = Math.max(1.6 / (tan * (w / h)), 1.22 * h / (tan * Math.max(120, bottom - top))); // and its 2.4 units of height fit the gap
      offXTo = 0; offYTo = h / 2 - (top + bottom) / 2;
    } else { offXTo = w > 900 ? -w * 0.14 : 0; offYTo = w > 900 ? 0 : -h * 0.115; }
    distTo = Math.max(2.4, Math.min(fit * 1.8, distTo * fit / fitDist)); fitDist = fit;
    scene.fog.density = 0.055 * 4.6 / fit;
  }
  function look(k) { // moves the picture k of the way to its place
    var w = stage.clientWidth, h = stage.clientHeight;
    offX += (offXTo - offX) * k; offY += (offYTo - offY) * k;
    camera.setViewOffset(w, h, offX, offY, w, h);
  }
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    place(); look(1);
  }
  addEventListener('resize', resize); resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { tags.forEach(function (t) { t.w = 0; }); resize(); });
  addEventListener('resize', function () { tags.forEach(function (t) { t.w = 0; }); });

  var clock = new THREE.Clock(), running = true, raf = 0, tmp = new THREE.Vector3();
  document.addEventListener('visibilitychange', function () { running = !document.hidden; sound.pause(document.hidden); cancelAnimationFrame(raf); if (running) { clock.getDelta(); loop(); } });
  function loop() {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    var dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    idle += dt;
    if (yawTo != null) { yaw += (yawTo - yaw) * Math.min(1, dt * 3.2); pitch += (pitchTo - pitch) * Math.min(1, dt * 3.2); if (Math.abs(yawTo - yaw) < 0.002) yawTo = pitchTo = null; }
    if (!pointers.size) { yaw += vYaw; pitch = Math.max(-1.1, Math.min(1.1, pitch + vPitch)); vYaw *= 0.93; vPitch *= 0.9; }
    if (!reduced && idle > 2.5 && !focus.node) yaw += dt * 0.09 * Math.min(1, (idle - 2.5) / 2);
    dist += (distTo - dist) * Math.min(1, dt * 6);
    if (Math.abs(offYTo - offY) > 0.2 || Math.abs(offXTo - offX) > 0.2) look(Math.min(1, dt * 6));
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist + 0.05, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(0, -0.05, 0);
    cortexMat.uniforms.uTime.value = time; cellDepth.uNear.value = dist - 1.2;
    dust.rotation.y = time * 0.02;
    core.material.opacity = 0.18 + 0.05 * Math.sin(time * 0.8);

    nodes.forEach(function (n) {
      var breathe = n.fresh ? 1 + 0.18 * n.fresh * Math.sin(time * 2.4 + n.d.id) : 1;
      n.flash *= Math.pow(0.04, dt);
      var g = n.size * (4.2 + 2 * n.fresh) * breathe * (1 + n.flash * 0.9) * (focus.node === n ? 1.5 : 1);
      n.glow.scale.set(g, g, 1);
      n.glow.material.opacity = (0.16 + 0.2 * n.fresh + 0.4 * n.flash) * (n.dim == null ? 1 : n.dim);
      n.body.material.uniforms.uOp.value = n.dim == null ? 1 : Math.max(0.1, n.dim);
      n.body.material.uniforms.uFlash.value = n.flash;
    });

    for (var k = 0; k < IMAX; k++) {
      var imp = impulses[k];
      if (!imp) { imp = impulses[k] = { s: new THREE.Sprite(impMat(0xffffff)), t: Math.random() }; imp.s.scale.set(0.07, 0.07, 1); brain.add(imp.s); spawn(imp); }
      if (!imp.e) { if (Math.random() < 0.02) spawn(imp); continue; }
      imp.t += dt * imp.speed;
      if (imp.t >= 1) { var hitN = imp.dir ? imp.e.a : imp.e.b; hitN.flash = 1; if (imp.e.kind === 'link') sound.ping(hitN); spawn(imp); continue; }
      imp.e.curve.getPoint(imp.dir ? 1 - imp.t : imp.t, tmp); imp.s.position.copy(tmp);
      var sc = (imp.e.kind === 'link' ? 0.085 : 0.05) * (0.6 + 0.4 * Math.sin(imp.t * Math.PI));
      imp.s.scale.set(sc, sc, 1); imp.s.material.opacity = Math.sin(imp.t * Math.PI) * (imp.e.kind === 'link' ? 1 : 0.55);
    }

    // Floating labels: projected each frame, faded when they are on the far side of the brain.
    var w = innerWidth, h = innerHeight;
    brain.updateMatrixWorld();
    var placed = [], own = function (t) { return !!focus.group && t.el.textContent === GROUPS[focus.group].name; };
    (focus.group ? tags.slice().sort(function (a, b) { return own(b) - own(a); }) : tags).forEach(function (t) { // the chosen region's label first
      tmp.copy(t.p).applyMatrix4(brain.matrixWorld);
      var depth = tmp.clone().sub(camera.position).length();
      tmp.project(camera);
      var x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
      var far = Math.max(0, Math.min(1, (depth - (dist - 0.6)) / 1.4));
      var o = (1 - far * 0.5) * (t.root ? 0.95 : 1);
      if (focus.group && !t.root) o *= own(t) ? 1.2 : 0.3;
      if (!t.w) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; }
      // A label that would cover an earlier one fades out (region names come first).
      var bx = x - t.w / 2, by = y - t.h / 2, hit = placed.some(function (q) { return bx < q[0] + q[2] + 6 && bx + t.w + 6 > q[0] && by < q[1] + q[3] + 4 && by + t.h + 4 > q[1]; });
      if (!hit) placed.push([bx, by, t.w, t.h]);
      t.o += ((hit || tmp.z >= 1 ? 0 : o) - t.o) * Math.min(1, dt * 8);
      t.el.style.opacity = t.o.toFixed(2);
      t.el.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)';
    });
    if (hover && !pointers.size) pickHover();

    renderer.render(scene, camera);
  }

  fetch('graph.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (data) {
    build(data); applyFocus(); fitIntro(); resize(); loop();
  }).catch(function () { document.getElementById('fallback').hidden = false; loop(); });
})();
