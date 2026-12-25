// The hero globe, drawn in the browser with Three.js: the Earth as dots of light (land only), lit from one side, with an
// atmosphere, and agent payments that fly between cities as comets and land with a ripple. globe-poster.webp shows the
// same globe and stays as the hero's background until this one is ready; it is all that shows without WebGL or with
// reduced motion. Paused while the hero is off screen or the tab is hidden; at most 2× device pixels.
(function () {
  var THREE_URL = document.currentScript.dataset.three || '/vendor/three.min.js'; // from the page, so the deploy can give it a hash (speed.py)
  var hero = document.querySelector('.hero');
  if (!hero) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var probe = document.createElement('canvas');
  var gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
  if (!gl) return;

  // Which points of the lattice are land: one bit a point (video/globe-mask.mjs; Natural Earth coastlines, public domain).
  var COUNT = 20000, LAND = 'AAAAAAAAAACAABAAEAJCQkAICIkJJSGhJoSEhJAQAAJCQkIOCIUBOCMAJoDAABgQABNAZwJOhIERuDECB+LMTJiJMTdxZ/SM5JhROjJrZ/voaV1trad99vXPttbfv9tbf3vq7//trbc/9/f/9tb73ttbf2vq/e/tvbs9t//n9tTfn9rbd2tq70/trb81tffn9tTentr7d2Nq70/N7bs1tffn5NTcn1rbc2Nq7k6pqTk9JXfnzJTcnZITc2ZKzsypiTk7LSfm3JTcndMTcmZazs75CTk7Jyfm3JScnfMTcmZezsz5GTkzb3fk7LycnbdzcnbOzsr5eTk7b6fk7LycnbPzcnbOTs7ZeTk7b+fk7JyclbPzcnbOzsvZeTkrZ+fl7LyclZNzcnZOzsrZOTsrJ+fl7JyclbPzdlZOzsrZOTsrJ+flrJycl7NzclZOzsrJOTkrZ8fFrJycFbNzclbOzopZOTkrZ8fErJydlTNjclbOzopZOTkrZsfEjJycFTNzcl5MjohZOTkrJsbFjJicFbPyck5MjIoZOTkvJmfljJgYFTPyckZMzMoZOTkqJ2TljJwYlTNyYk5OzsoZOTkqJ2TFjJwYlbNyckZOzMoZGTEqJ2TknIyYlTNyckROyIoZGTEqJ+TknIyUFTMyYkxOyIsZOTErZ+XEnJyQEbMyYkZMyIl5ESEjZmXEvJiQkbMyYl5MyolZESErZmXEvJiQEbMyQlZMyohZMSEvZmWErJiUEbNiQlZMyghZMSkrZmWErJiUkbNiUl5MyghZMSkrZ+WErJiUkbJiUlZOyghZOSkjZ+WkrJyUEbJyUlZKyklJOSkjJeWkpJyUkZJyUlLOyklJOSkjJeWkpJSUkYJyUlJKyklJOSkjBeWkpJyVkZJyUlJKyklJKSkjBeWkpJQUk5JSUlYKyklJKSojJeWkpBSUk5JyUlZKyklJKSkiJaWgpBSUg5JSUEZKykFJKSgDJeWgrJSUg5JSUkxKSkFJKSkDJaWkqJSUgpJSVgZKSkFJKSkDJaWsKJSUgpJSUgZKSllQKSkBJSUkLJSUoJJSUiZKSkhQKCsBJSUkDJSVgKBQUgJKSkhYKCsBJSUkDJWUgqBQUgJKSkgYKisBQaEkBJSUgrBQVgLKSkgYKCsBQakkBJSVgHBQVgKCSkkIKCsBYaEkBJSVgBBQVgKCQkkICCsBoaEkBASVghBQVgJCQlkICCkFoaAsBASEohAQVgJCQlkICCgFIaCsBISEohAQUgpCQ1EICAlFIaCkBISGohAQUApCQEAJCAlFISCkBISEghAQEkpCQEEJCA1FISCgFISAgBAQEopCUEAJCA0hISAkFISgkBIQEopCUEAJCEEhISAkFYWAkhIQgkJCUEgKCEEhJSAkFYSgkBIQgkJCUEgKCkElISgEBYSgkBQUgkJKUGgKCEEhKSAUBYSgkBQQgkpKUCgKCEUhKSAEhZSgkBQQgkJSQAgKCEEhKQAElZSgUBQQikJSAAgqSEEhKAAEhaSAEBSAikpSAAgqQEEhKAAUhaAAEFSAikJQAAgKQAEgKAAVlaAAEFSAikBQAAgqQQEgKAAVhaAAEBSAikBQAAoqQQEgqAAVhaAAEFSAikBQACoKQQUgqAAVgaAAVBSAikBRASoKRQEgqAAVgaAAFBSAikBQASoKQQEoKAAVgaAAVBSAAlBQISoCQQEoKAAVoaICVBSIAlBRICpCRYEoKAAFoaACVASAAlFQACpCQYWoKBAFoqBAFISAClFQIgpGQYWoCAEFoqIAFIyCClFQAgpGQQEoCAEFoqAEFIyCAlAQAgpEQQkoGAEVoOAEFIyCElEQAgpEQQkoGAEFoCAEFIiCElAwAipAQQmoGAUFoCAEVIiCElAxAgpAQQgoEAUloGIEFIiCElAQKgpAQQg4EBUloCBEFICCEFAgCgpAwQg4ABUloCBUFICCEVAACkpAQQgoAAUhoAAUFICCEFAACkpAQSgoAAUhoAAUFICCEFAACkpAASgoAAUhoAAUFIiCEFAACkJAgSgoEAUhoAAUFIgCUFAACkJAgSgoFAUhoAAUFIgCUVAgCkJAASgoFAWgoAAUlIgCUVAoCkBEASgoFAWioEAUhIgCUFAoCkBEASgoFQWioEAUgIgCUFAoCkREgSggFQWioFAUgIgCUVAoCkREgSgAEwWioFAUiIgCUUAqCkREgSgAEQWigFAUiIgCUQAiCkREoSgQEQWigFAUiIgCUSAiCkREoSgQEQWiAFAUiIgCUSAiCkQFoSgQEQWiQlQUiIgCUSAiCkQFoCgQEQWiQkQUiIpCUSAiCkSFoCgQEQWiQkAUiApBUSAiCkSFgCgQEQWiQEAUiApBUSAiCkSFgCgQEQKiQEAUiAoBUSAiCkSFgCgQEQKiQEAUiAoBUSAiBkSBgCgQFQKiQEAUiAoBUSAiBESBgCgQFQKiQEQMiAIBUSAiBESBgCgQFQKiQEQMiAIBUSAiBESBgAgQBQKiQEQIiAIBUSAqBESBgBgQBQKiQEQIiAIBESAKBESBgBgQBQKiQEQIgAIBESAKBESBgBAABQIiQAQIgAIBEQAKBECBgBAABQIiAAQIgAIBEQACBECAiBAAAQIgAAAIgAAAIQACBEAAABAAAQIgAAQIgAAAIAACBEAAABAAAQAgAAQIgQAAIAACBEAACBAAAQAgAAQIgAAAIAACAEAACBACAQAAAAQAgAAAAAACAEAAAAACAQAAAAQAgAAAAAACAEAAAAAAAQAAAAQAgAAAAAACAIAAAAACAQBAAAAAAAAAAAACAIAAAAACAQAAAAQAAAAAAAACAAAAAAACAQAAAAQAAQAAAAACAAAAAAACAQAAAAQAAAAAAAACAAAAAAACAQAAAAQAAAAAAAACAAAACAAAAQAAAAQAAAAAAAACAAAADAAAAAAAAAQAAAAAAAAAAAAACAAAAAAAAAQAAAAAAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
  // [latitude, longitude] of the cities the payments fly between.
  var CITIES = [[52.4, 4.9], [40.7, -74], [37.8, -122.4], [1.3, 103.8], [35.7, 139.7], [51.5, -0.1], [-23.6, -46.6], [25.2, 55.3], [19.1, 72.9], [47.4, 8.5], [-33.9, 151.2], [6.5, 3.4], [55.7, 12.6], [43.7, -79.4], [37.6, 127], [-1.3, 36.8], [19.4, -99.1], [59.3, 18.1], [22.3, 114.2], [-26.2, 28]];
  var ROUTES = [[0, 1], [1, 2], [0, 7], [7, 8], [3, 4], [5, 6], [9, 11], [2, 16], [8, 3], [12, 13], [14, 3], [10, 18], [15, 0], [17, 7], [19, 15], [6, 1], [1, 5], [18, 14]];

  function start() {
    var THREE = window.THREE;
    if (!THREE) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'globe-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { return; }
    hero.insertBefore(canvas, hero.firstChild);
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 10);
    var ADD = THREE.AdditiveBlending;
    var SUN = new THREE.Vector3(-0.55, 0.62, 0.56).normalize(); // where the light comes from, seen from the viewer
    var shared = { uSun: { value: SUN }, uTime: { value: 0 }, uPx: { value: 1 } };

    // spin turns the Earth; globe holds the tilt, the place on the page and the lean towards the pointer.
    var globe = new THREE.Group(), spin = new THREE.Group();
    globe.add(spin); scene.add(globe);

    // Every shader gets the point on the unit sphere as its normal, turned to the viewer.
    var HEAD = 'uniform vec3 uSun; uniform float uTime; varying vec3 vN; varying vec3 vV;\n';
    function mat(o) {
      o.uniforms = Object.assign({ uSun: shared.uSun, uTime: shared.uTime, uPx: shared.uPx }, o.uniforms || {});
      o.transparent = true; o.depthWrite = false;
      return new THREE.ShaderMaterial(o);
    }
    var SPHERE_V = HEAD + 'void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';

    // The atmosphere: light that leaks around the edge, strongest where the sun stands.
    var air = new THREE.Mesh(new THREE.SphereGeometry(1.22, 64, 48), mat({
      side: THREE.BackSide, blending: ADD, vertexShader: SPHERE_V,
      fragmentShader: HEAD + 'void main(){ float d = max(0.0, -dot(vN, vV)); float a = pow(smoothstep(0.0, 0.62, d), 3.2); float lit = 0.28 + 0.72 * smoothstep(-0.5, 0.9, dot(-normalize(vec3(-vN.xy, 0.0)), normalize(vec3(uSun.xy, 0.0)))); gl_FragColor = vec4(vec3(0.16, 0.95, 0.70) * a * lit, a * lit * 0.62); }'
    }));
    globe.add(air);
    // The sea: dark glass with a lit side, a bright rim and a soft reflection of the sun.
    var sea = new THREE.Mesh(new THREE.SphereGeometry(0.994, 72, 54), mat({
      vertexShader: SPHERE_V,
      fragmentShader: HEAD + [
        'void main(){',
        '  float f = clamp(1.0 - dot(vN, vV), 0.0, 1.0);',
        '  float day = smoothstep(-0.55, 1.0, dot(vN, uSun));',
        '  vec3 c = mix(vec3(0.004, 0.022, 0.022), vec3(0.018, 0.115, 0.098), day);',
        '  c += vec3(0.22, 1.0, 0.76) * pow(f, 3.4) * (0.16 + 0.75 * day);',
        '  c += vec3(0.55, 1.0, 0.86) * pow(max(0.0, dot(reflect(-uSun, vN), vV)), 22.0) * 0.13;',
        '  gl_FragColor = vec4(c, 0.93);',
        '}'].join('\n')
    }));
    sea.material.depthWrite = true; // the Earth hides the payments on its far side
    globe.add(sea);

    // The land: one flat disc of light a point, lying on the sphere (so it narrows towards the edge).
    var bin = window.atob(LAND), pos = [], rnd = [], golden = Math.PI * (3 - Math.sqrt(5)), seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < COUNT; i++) {
      if (!(bin.charCodeAt(i >> 3) >> (i & 7) & 1)) continue;
      var y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r); rnd.push(rand());
    }
    var landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    landGeo.setAttribute('rnd', new THREE.Float32BufferAttribute(rnd, 1));
    var land = new THREE.Points(landGeo, mat({
      vertexShader: HEAD + [
        'attribute float rnd; uniform float uPx; varying float vR;',
        'void main(){',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vN = normalize(normalMatrix * position); vV = normalize(-mv.xyz); vR = rnd;',
        '  gl_PointSize = uPx * 0.0225 / -mv.z; gl_Position = projectionMatrix * mv;',
        '}'].join('\n'),
      fragmentShader: HEAD + [
        'varying float vR;',
        'void main(){',
        '  vec3 n = normalize(vN); float face = dot(n, vV);',
        '  if (face < 0.02) discard;',
        '  vec2 p = (gl_PointCoord * 2.0 - 1.0) * vec2(1.0, -1.0);',
        '  vec2 ax = length(n.xy) > 0.001 ? normalize(n.xy) : vec2(1.0, 0.0);',
        '  float along = dot(p, ax) / max(0.18, n.z), across = dot(p, vec2(-ax.y, ax.x));',
        '  float d = length(vec2(along, across));',
        '  float disc = 1.0 - smoothstep(0.60, 0.92, d);',
        '  float day = smoothstep(-0.65, 0.85, dot(n, uSun));',
        '  float spark = step(0.93, vR) * (0.5 + 0.5 * sin(uTime * (0.6 + vR) + vR * 90.0));',
        '  vec3 c = mix(vec3(0.06, 0.44, 0.35), vec3(0.46, 1.0, 0.82), day) + spark * vec3(0.45, 0.4, 0.4);',
        '  float a = disc * (0.34 + 0.66 * day + 0.3 * spark) * smoothstep(0.02, 0.30, face);',
        '  gl_FragColor = vec4(c, a);',
        '}'].join('\n')
    }));
    spin.add(land);

    // A payment: an arc between two cities. The comet flies it (uHead 0 to 1), the trail fades, the landing ripples.
    function onSphere(c) { var la = c[0] * Math.PI / 180, lo = c[1] * Math.PI / 180; return new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)); }
    function arcOf(from, to) {
      var c = new THREE.Curve(), ang = from.angleTo(to), h = 0.05 + ang * 0.17;
      c.ang = ang;
      c.getPoint = function (t) {
        var s = Math.sin(ang), k = Math.sin((1 - t) * ang) / s, m = Math.sin(t * ang) / s;
        return from.clone().multiplyScalar(k).addScaledVector(to, m).multiplyScalar(1.002 + h * 4 * t * (1 - t));
      };
      return c;
    }
    var ARC_V = 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
    var ARC_F = [
      'uniform float uHead; uniform float uFade; varying float vU;',
      'void main(){',
      '  float back = uHead - vU;',
      '  float line = step(0.0, back) * 0.30;',
      '  float tail = back < 0.0 ? 0.0 : exp(-back * 5.0);',
      '  float tip = exp(-back * back * 2600.0);',
      '  float a = (line + tail * 0.9 + tip) * uFade;',
      '  gl_FragColor = vec4(mix(vec3(0.30, 0.95, 0.72), vec3(0.90, 1.0, 0.96), clamp(tail * tail + tip, 0.0, 1.0)), min(1.0, a));',
      '}'].join('\n');
    var RING_F = 'uniform float uAge; varying vec2 vP; void main(){ float d = length(vP); float r = uAge; float q = (d - r) * 14.0; float ring = exp(-q * q) * (1.0 - uAge); float core = exp(-d * d * 90.0) * 0.95; gl_FragColor = vec4(vec3(0.55, 1.0, 0.85), clamp(ring + core, 0.0, 1.0)); }';
    var ringGeo = new THREE.PlaneGeometry(0.2, 0.2);
    function pin(p) {
      var m = new THREE.Mesh(ringGeo, mat({ uniforms: { uAge: { value: 1 } }, blending: ADD, vertexShader: 'varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: RING_F }));
      m.position.copy(p).multiplyScalar(1.004); m.lookAt(p.clone().multiplyScalar(2)); spin.add(m);
      return m.material.uniforms.uAge;
    }
    var pins = CITIES.map(function (c) { return pin(onSphere(c)); });
    var arcs = ROUTES.map(function (q, k) {
      var curve = arcOf(onSphere(CITIES[q[0]]), onSphere(CITIES[q[1]]));
      var m = mat({ uniforms: { uHead: { value: 0 }, uFade: { value: 0 } }, blending: ADD, vertexShader: ARC_V, fragmentShader: ARC_F });
      spin.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.0052, 6, false), m));
      return { u: m.uniforms, to: q[1], fly: 1.5 + curve.ang * 1.5, wait: 3 + rand() * 4, at: rand() * 9, k: k };
    });

    var visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z, scale = 1;
    // Size and place: right of the text on wide screens (as in the poster); on phones in its own place under the buttons.
    var place = hero.querySelector('.globe-touch');
    function layout() {
      var w = hero.clientWidth, h = hero.clientHeight, pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var visibleW = visibleH * camera.aspect, wide = camera.aspect > 1.1;
      scale = wide ? visibleH * 0.37 : Math.min(visibleW * 0.46, visibleH * 0.3);
      globe.scale.setScalar(scale);
      globe.position.set(wide ? visibleW * 0.14 : 0, wide ? 0 : -visibleH * 0.1, 0);
      if (place && place.offsetHeight) {
        var unit = visibleH / h; // world units a pixel
        scale = Math.min(place.offsetWidth, place.offsetHeight) * 0.455 * unit;
        globe.scale.setScalar(scale);
        globe.position.set((place.offsetLeft + place.offsetWidth / 2 - w / 2) * unit, (h / 2 - (place.offsetTop + place.offsetHeight / 2)) * unit, 0);
      }
      shared.uPx.value = (h * pr * scale) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    }
    layout();
    window.addEventListener('resize', layout, { passive: true });
    if ('ResizeObserver' in window) { var tall = hero.clientHeight; new ResizeObserver(function () { if (hero.clientHeight !== tall) { tall = hero.clientHeight; layout(); } }).observe(hero); } // another language: another height

    // The globe leans a little towards the pointer (mouse only).
    var lean = { x: 0, y: 0, tx: 0, ty: 0 };
    hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; lean.tx = (e.clientY / window.innerHeight - 0.5) * 0.22; lean.ty = (e.clientX / window.innerWidth - 0.5) * 0.34; }, { passive: true });

    // Drag the globe on a phone: it follows the finger and rolls on a little. Up and down is left to the page.
    var turn = 0, roll = 0, finger = null, fingerX = 0, moved = 0;
    if (place) {
      place.addEventListener('pointerdown', function (e) { if (finger !== null) return; finger = e.pointerId; fingerX = e.clientX; roll = 0; if (place.setPointerCapture) place.setPointerCapture(e.pointerId); });
      place.addEventListener('pointermove', function (e) { if (e.pointerId !== finger) return; roll = (e.clientX - fingerX) * 0.0075; fingerX = e.clientX; turn += roll; moved = performance.now(); });
      ['pointerup', 'pointercancel'].forEach(function (k) { place.addEventListener(k, function (e) { if (e.pointerId !== finger) return; finger = null; if (k === 'pointercancel' || performance.now() - moved > 80) roll = 0; }); }); // held still, or the page scrolls: no rolling on
    }

    // Draws the globe t seconds after the start; also used to make the poster.
    function draw(t) {
      shared.uTime.value = t;
      spin.rotation.y = 3.9 + t * 0.045 + turn;
      globe.rotation.set(0.42 + lean.x, lean.y, -0.1);
      for (var c = 0; c < pins.length; c++) pins[c].value = 1;
      for (var q = 0; q < arcs.length; q++) {
        var A = arcs[q], T = A.fly + A.wait, u = (t + A.at) % T, head = Math.min(1, u / A.fly);
        A.u.uHead.value = head * head * (3 - 2 * head);
        A.u.uFade.value = u < A.fly ? Math.min(1, u * 3) : Math.max(0, 1 - (u - A.fly) / 1.6);
        if (u > A.fly && u < A.fly + 1.4) pins[A.to].value = Math.min(pins[A.to].value, (u - A.fly) / 1.4);
      }
      renderer.render(scene, camera);
    }

    var running = true, onScreen = true, last = performance.now(), t = 0, shown = false, raf = 0;
    function frame(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      if (finger === null && roll) { turn += roll * Math.min(2, dt * 60); roll *= Math.pow(0.94, dt * 60); if (Math.abs(roll) < 1e-5) roll = 0; }
      lean.x += (lean.tx - lean.x) * dt * 2.5; lean.y += (lean.ty - lean.y) * dt * 2.5;
      draw(t);
      if (!shown) { shown = true; canvas.classList.add('on'); }
      raf = requestAnimationFrame(frame);
    }
    function setRunning() {
      var want = onScreen && !document.hidden;
      if (want && !running) { running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
      else if (!want) { running = false; cancelAnimationFrame(raf); }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; setRunning(); }).observe(hero);
    document.addEventListener('visibilitychange', setRunning);
    if (window.GLOBE_POSTER) { window.GLOBE_POSTER(draw); return; } // video/poster.mjs draws one frame
    raf = requestAnimationFrame(frame);
  }

  function load() {
    if (window.THREE) return start();
    var s = document.querySelector('script[src*="three.min."]'); // on its way for the logo
    if (s) return s.addEventListener('load', start);
    s = document.createElement('script');
    s.src = THREE_URL;
    s.async = true;
    s.onload = start;
    s.onerror = function () { s.remove(); }; // so the logo can try again
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') setTimeout(load, 0);
  else window.addEventListener('load', function () { if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 1500 }); else setTimeout(load, 200); });
})();
