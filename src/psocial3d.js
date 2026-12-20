// 3D particle social links: each logo is built from thousands of glowing points that float above a
// round platform. The logo spins, a band of light scans through it, comets orbit it and sparks rise
// from the platform. The cursor or a finger blasts the particles apart and they fly back; switching
// logos breaks the old one into a whirl and builds the next one from the bottom up.
// Written from scratch with three.js.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points,
  Group, Vector2, Vector3, Matrix4, Raycaster, Ray, Mesh, PlaneGeometry, Color, MathUtils,
  CustomBlending, OneFactor, AddEquation,
} from 'three';

const VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  attribute float aEnergy;
  uniform float uTime;
  uniform float uScale;
  uniform float uHover;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uDrift;
  uniform float uScan;
  uniform float uWave;
  uniform float uWaveAmp;
  varying float vAlpha;
  varying float vSeed;
  varying float vHeat;
  void main() {
    vec3 p = position;
    // A tiny idle drift, so the points shimmer even when nothing touches them.
    p += uDrift * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 31.0), sin(uTime * 0.9 + aSeed * 23.0));
    // A ripple running outward across the platform.
    float wave = uWaveAmp * exp(-pow((length(position.xz) - uWave) * 5.0, 2.0));
    p.y += wave * 0.09;
    // A band of light sweeping up through the logo.
    float scan = exp(-pow((position.y - uScan) * 8.0, 2.0));
    float heat = clamp(aEnergy + scan * 0.85 + wave * 0.9, 0.0, 1.6);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale * (1.0 + uHover * 0.15 + heat * 0.85) / -mv.z;
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.4 + aSeed * 2.6) + aSeed * 61.0);
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, -mv.z); // light fog: far points fade into the dark
    vAlpha = twinkle * mix(0.18, 1.0, fog) * (1.0 + heat * 0.7);
    vSeed = aSeed;
    vHeat = heat;
  }`;

const FRAG = /* glsl */ `
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform vec3 uColHot;
  uniform float uOpacity;
  uniform float uHover;
  varying float vAlpha;
  varying float vSeed;
  varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    a *= vAlpha * uOpacity * (1.0 + uHover * 0.25);
    vec3 col = mix(uColB, uColA, smoothstep(0.3, 0.85, vSeed));
    col = mix(col, uColHot, clamp(vHeat, 0.0, 1.0) * 0.8);
    gl_FragColor = vec4(col * a, a); // premultiplied, added on top: a soft glow
  }`;

const ADD = { transparent: true, depthWrite: false, depthTest: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendEquation: AddEquation };

function pointsMaterial({ colA, colB, opacity, scale, drift = 0.007 }) {
  return new ShaderMaterial({
    ...ADD,
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: scale },
      uHover: { value: 0 },
      uFogNear: { value: 6 },
      uFogFar: { value: 11 },
      uDrift: { value: drift },
      uScan: { value: 99 },
      uWave: { value: 0 },
      uWaveAmp: { value: 0 },
      uColA: { value: new Color(colA) },
      uColB: { value: new Color(colB) },
      uColHot: { value: new Color(0xa6dcff) },
      uOpacity: { value: opacity },
    },
  });
}

// Sparks that rise from the platform and fade, moved entirely on the GPU.
const SPARK_VERT = /* glsl */ `
  attribute float aSeed;
  attribute vec3 aOrbit; // start angle, radius, speed
  uniform float uTime;
  uniform float uScale;
  uniform float uBase;
  uniform float uRise;
  varying float vA;
  void main() {
    float t = fract(aSeed + uTime * (0.045 + aOrbit.z * 0.055));
    float ang = aOrbit.x + uTime * (aOrbit.z - 0.5) * 0.5;
    float rad = aOrbit.y * (1.0 + t * 0.3);
    vec3 p = vec3(cos(ang) * rad, uBase + t * uRise, sin(ang) * rad);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uScale * (0.55 + aOrbit.z * 0.9) / -mv.z;
    vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.5, 1.0, t)) * (0.4 + aOrbit.z * 0.5);
  }`;
const SPARK_FRAG = /* glsl */ `
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vA;
    gl_FragColor = vec4(vec3(0.62, 0.78, 1.0) * a, a);
  }`;

// Draw a logo into a small canvas and turn its filled pixels into 3D points: part of them trace the
// outline on the front and back faces, the rest fill the volume between, so it reads as solid in 3D.
function sampleShape(draw, n, { size = 240, half = 1.32, depth = 0.34, edgeShare = 0.5 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  draw(g, size);
  const data = g.getImageData(0, 0, size, size).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < size && y < size && data[(y * size + x) * 4 + 3] > 110;
  const fill = [];
  const edge = [];
  let x0 = size, x1 = 0, y0 = size, y1 = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!on(x, y)) continue;
      fill.push(x, y);
      if (!on(x + 1, y) || !on(x - 1, y) || !on(x, y + 1) || !on(x, y - 1)) edge.push(x, y);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const out = new Float32Array(n * 3);
  if (!fill.length) return out;
  const cx = (x0 + x1 + 1) / 2;
  const cy = (y0 + y1 + 1) / 2;
  const k = half / (Math.max(x1 - x0, y1 - y0) / 2 || 1);
  for (let i = 0; i < n; i++) {
    const fromEdge = edge.length && Math.random() < edgeShare;
    const list = fromEdge ? edge : fill;
    const j = (Math.random() * (list.length / 2)) | 0;
    const px = list[j * 2] + Math.random();
    const py = list[j * 2 + 1] + Math.random();
    out[i * 3] = (px - cx) * k;
    out[i * 3 + 1] = -(py - cy) * k;
    out[i * 3 + 2] = fromEdge
      ? (Math.random() < 0.5 ? -1 : 1) * depth * 0.5 * (0.75 + Math.random() * 0.25)
      : (Math.random() - 0.5) * depth;
  }
  return out;
}

const iconDrawer = (d) => (g, size) => {
  const s = (size * 0.9) / 24;
  g.translate(size * 0.05, size * 0.05);
  g.scale(s, s);
  g.fillStyle = '#fff';
  g.fill(new Path2D(d));
};
const imageDrawer = (img) => (g, size) => {
  const w = size * 0.96;
  const h = (w * img.naturalHeight) / img.naturalWidth;
  g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
};
const circleDrawer = (g, size) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2); g.fill(); };

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function cloud(geoAttrs) {
  const g = new BufferGeometry();
  for (const [name, arr, size] of geoAttrs) g.setAttribute(name, new BufferAttribute(arr, size));
  return g;
}

export async function initParticles(canvas, { stage, items, index = 0, reduced = false, onReady } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const lite = coarse || small;
  const N = lite ? 7600 : 14000; // logo particles
  const M = lite ? 1300 : 2600; // platform particles
  const K = lite ? 260 : 420; // particles per orbiting comet
  const S = lite ? 130 : 240; // rising sparks
  const T = lite ? 140 : 260; // far stars

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  const scaleBase = (lite ? 18 : 16) * pixelRatio;

  // Shapes ------------------------------------------------------------------
  const shapes = await Promise.all(items.map(async (it) => {
    if (it.image) {
      const img = await loadImage(it.image);
      return sampleShape(img ? imageDrawer(img) : circleDrawer, N, { half: 1.55, depth: 0.3, edgeShare: 0.55 });
    }
    const d = document.querySelector(`#i-${it.icon} path`)?.getAttribute('d');
    return sampleShape(d ? iconDrawer(d) : circleDrawer, N);
  }));

  // Logo particles ------------------------------------------------------------
  const logo = new Group();
  scene.add(logo);
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const heat = new Float32Array(N); // lights up where the cursor hits, then cools down
  const delay = new Float32Array(N); // when each point starts moving into the new logo
  let target = shapes[index];
  const seed = new Float32Array(N);
  const sizes = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    // Start scattered in a loose cloud, so the first logo assembles itself when the section appears.
    const r = 2.2 + Math.random() * 2.4;
    const a = Math.random() * Math.PI * 2;
    const b = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(b) * Math.cos(a);
    pos[i * 3 + 1] = r * Math.cos(b) * 0.6;
    pos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    seed[i] = Math.random();
    sizes[i] = 0.7 + Math.pow(Math.random(), 4) * 2;
  }
  const geo = cloud([['position', pos, 3], ['aSeed', seed, 1], ['aSize', sizes, 1], ['aEnergy', heat, 1]]);
  const posAttr = geo.getAttribute('position');
  const heatAttr = geo.getAttribute('aEnergy');
  const logoMat = pointsMaterial({ colA: 0xeef3ff, colB: 0x7d9ff5, opacity: lite ? 1.15 : 1.1, scale: scaleBase });
  const logoPts = new Points(geo, logoMat);
  logoPts.frustumCulled = false;
  logo.add(logoPts);

  // Round platform: a disc of faint dust with three brighter rings, slowly turning -------------
  const platform = new Group();
  platform.position.y = -1.38;
  scene.add(platform);
  const pp = new Float32Array(M * 3);
  const ps = new Float32Array(M);
  const pz = new Float32Array(M);
  const rings = [1.12, 1.62, 2.08];
  for (let i = 0; i < M; i++) {
    const onRing = Math.random() < 0.5;
    const r = onRing ? rings[i % 3] + (Math.random() - 0.5) * 0.025 : Math.sqrt(Math.random()) * 2.15;
    const a = Math.random() * Math.PI * 2;
    pp[i * 3] = Math.cos(a) * r;
    pp[i * 3 + 1] = (Math.random() - 0.5) * (onRing ? 0.012 : 0.04);
    pp[i * 3 + 2] = Math.sin(a) * r;
    ps[i] = Math.random() * (onRing ? 1 : 0.35);
    pz[i] = onRing ? 0.9 + Math.random() * 0.8 : 0.5 + Math.random() * 0.6;
  }
  const platMat = pointsMaterial({ colA: 0xc9d8fb, colB: 0x3f68d6, opacity: 0.7, scale: scaleBase * 1.1 });
  const platPts = new Points(cloud([['position', pp, 3], ['aSeed', ps, 1], ['aSize', pz, 1], ['aEnergy', new Float32Array(M), 1]]), platMat);
  platPts.frustumCulled = false;
  platform.add(platPts);
  // Soft light pooled on the platform under the logo.
  const glow = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    ...ADD,
    uniforms: { uStrength: { value: 0.2 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uStrength; varying vec2 vUv;
      void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a = a * a * uStrength;
        gl_FragColor = vec4(vec3(0.35, 0.5, 1.0) * a, a); }`,
  }));
  glow.rotation.x = -Math.PI / 2;
  glow.scale.setScalar(5.2);
  platform.add(glow);

  // Two comets orbit the logo on tilted paths, each trailing a fading tail -------------------------
  const orbitMat = pointsMaterial({ colA: 0xf2f6ff, colB: 0x86a8ff, opacity: 0.9, scale: scaleBase, drift: 0.004 });
  const comets = [
    { tilt: 1.18, roll: 0.32, speed: 0.55, radius: 1.8 },
    { tilt: -1.05, roll: -0.5, speed: -0.42, radius: 1.66 },
  ].map((o) => {
    const p = new Float32Array(K * 3);
    const sd = new Float32Array(K);
    const sz = new Float32Array(K);
    for (let i = 0; i < K; i++) {
      const lead = i < K * 0.82; // most points form the comet and its tail; the rest trace the path faintly
      const u = lead ? Math.pow(Math.random(), 1.7) * 2.4 : Math.random() * Math.PI * 2;
      const ang = -u * Math.sign(o.speed);
      const spread = lead ? 0.035 * (1 + u) : 0.02;
      const r = o.radius + (Math.random() - 0.5) * spread;
      p[i * 3] = Math.cos(ang) * r;
      p[i * 3 + 1] = (Math.random() - 0.5) * spread;
      p[i * 3 + 2] = Math.sin(ang) * r;
      sd[i] = lead ? 0.5 + Math.random() * 0.5 : Math.random() * 0.4;
      sz[i] = lead ? 0.45 + 1.8 * Math.pow(1 - u / 2.4, 3) : 0.35 + Math.random() * 0.25;
    }
    const tiltG = new Group();
    tiltG.rotation.set(o.tilt, 0, o.roll);
    const spinG = new Group();
    const pts = new Points(cloud([['position', p, 3], ['aSeed', sd, 1], ['aSize', sz, 1], ['aEnergy', new Float32Array(K), 1]]), orbitMat);
    pts.frustumCulled = false;
    spinG.add(pts);
    tiltG.add(spinG);
    scene.add(tiltG);
    return { ...o, tiltG, spinG };
  });

  // Sparks rising from the platform --------------------------------------------------------------
  const sp = new Float32Array(S * 3);
  const sSeed = new Float32Array(S);
  const sOrbit = new Float32Array(S * 3);
  for (let i = 0; i < S; i++) {
    sSeed[i] = Math.random();
    sOrbit[i * 3] = Math.random() * Math.PI * 2;
    sOrbit[i * 3 + 1] = 0.25 + Math.sqrt(Math.random()) * 1.9;
    sOrbit[i * 3 + 2] = Math.random();
  }
  const sparkMat = new ShaderMaterial({
    ...ADD,
    vertexShader: SPARK_VERT,
    fragmentShader: SPARK_FRAG,
    uniforms: { uTime: { value: 0 }, uScale: { value: scaleBase * 1.6 }, uBase: { value: -1.38 }, uRise: { value: 3.6 } },
  });
  const sparks = new Points(cloud([['position', sp, 3], ['aSeed', sSeed, 1], ['aOrbit', sOrbit, 3]]), sparkMat);
  sparks.frustumCulled = false;
  scene.add(sparks);

  // Far stars: still, but they shift with the camera, which gives the scene depth -------------------
  const st = new Float32Array(T * 3);
  const stSeed = new Float32Array(T);
  const stSize = new Float32Array(T);
  for (let i = 0; i < T; i++) {
    st[i * 3] = (Math.random() - 0.5) * 22;
    st[i * 3 + 1] = -3 + Math.random() * 9;
    st[i * 3 + 2] = -4 - Math.random() * 9;
    stSeed[i] = Math.random();
    stSize[i] = 0.5 + Math.pow(Math.random(), 3) * 1.6;
  }
  const starMat = pointsMaterial({ colA: 0xdfe7ff, colB: 0x5f82e0, opacity: 0.55, scale: scaleBase, drift: 0 });
  starMat.uniforms.uFogNear.value = 80;
  starMat.uniforms.uFogFar.value = 90;
  const stars = new Points(cloud([['position', st, 3], ['aSeed', stSeed, 1], ['aSize', stSize, 1], ['aEnergy', new Float32Array(T), 1]]), starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // Framing: keep the logo and platform in view on any screen shape. -------------------------
  let dist = 8;
  const camBase = new Vector3();
  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
    // Fit the logo and platform: a little air above the logo on wide stages, a larger logo on tall ones.
    const fitW = camera.aspect < 0.8 ? 3.9 : 4.8;
    dist = Math.max(4.95 / 2 / t, fitW / 2 / (t * camera.aspect));
    camBase.set(0, dist * 0.13, dist);
    camera.updateProjectionMatrix();
    for (const m of [logoMat, platMat, orbitMat]) {
      m.uniforms.uFogNear.value = dist - 1.2;
      m.uniforms.uFogFar.value = dist + 3.4;
    }
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  // Pointer and touch: particles are blasted away from it ---------------------------------------
  const ndc = new Vector2();
  const lastNdc = new Vector2();
  let pointerOn = false;
  let mouse = false;
  let speed = 0; // how fast the pointer moves: faster sweeps hit harder
  let burst = 0; // a click or tap sends out a shock wave for a moment
  const raycaster = new Raycaster();
  const inv = new Matrix4();
  const ray = new Ray();
  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (!pointerOn) lastNdc.copy(ndc);
    pointerOn = true;
    mouse = e.pointerType === 'mouse';
  };
  stage.addEventListener('pointermove', aim, { passive: true });
  stage.addEventListener('pointerdown', (e) => { aim(e); burst = 1; waveAt = clock; }, { passive: true });
  const off = (e) => { if (e.type === 'pointerleave' || e.pointerType !== 'mouse') pointerOn = false; };
  stage.addEventListener('pointerleave', off);
  stage.addEventListener('pointerup', off);
  stage.addEventListener('pointercancel', off);

  // Timeline of the logo's own motion -------------------------------------------------------------
  let clock = 0;
  let switchAt = -10;
  let switchDir = 1;
  let spin = 0; // extra turn added by a switch, eases out
  let turn = 0; // the showcase spin: a full turn every few seconds
  let turnFrom = 0;
  let turnTo = 0;
  let turnAt = -1;
  let turnDir = 1;
  let nextTurn = 3.2;
  const TURN = 2.4;
  let scanAt = -10;
  let waveAt = -10;

  function show(i, dir = 1) {
    target = shapes[i];
    switchAt = clock;
    switchDir = dir;
    spin += dir * (reduced ? 0.15 : 1.1);
    const energy = reduced ? 0.25 : 1;
    for (let p = 0; p < N; p++) {
      const j = p * 3;
      const x = pos[j], y = pos[j + 1], z = pos[j + 2];
      const len = Math.hypot(x, y, z) || 1;
      const out = (0.07 + Math.random() * 0.12) * energy;
      vel[j] += (x / len) * out + (Math.random() - 0.5) * 0.08 * energy;
      vel[j + 1] += (y / len) * out + (Math.random() - 0.5) * 0.08 * energy;
      vel[j + 2] += (z / len) * out + (Math.random() - 0.4) * 0.14 * energy;
      // The new logo builds itself from the bottom up.
      delay[p] = reduced ? 0 : 0.2 + ((target[j + 1] + 1.6) / 3.2) * 0.8 + Math.random() * 0.12;
      heat[p] = Math.max(heat[p], 0.55 * energy);
    }
    waveAt = clock;
    scanAt = clock + (reduced ? 99 : 1.05);
    nextTurn = Math.max(nextTurn, clock + 3.4);
  }

  // Physics at a fixed 60 steps a second, whatever the screen's refresh rate. ---------------------
  let hover = 0;
  function step() {
    const since = clock - switchAt;
    const damp = 0.885;
    let ox = 0, oy = 0, oz = 0, dx = 0, dy = 0, dz = 0;
    const active = pointerOn;
    if (active) {
      raycaster.setFromCamera(ndc, camera);
      inv.copy(logo.matrixWorld).invert();
      ray.copy(raycaster.ray).applyMatrix4(inv);
      ({ x: ox, y: oy, z: oz } = ray.origin);
      ({ x: dx, y: dy, z: dz } = ray.direction);
      speed += (Math.min(1, ndc.distanceTo(lastNdc) * 55) - speed) * 0.35;
      lastNdc.copy(ndc);
    } else speed *= 0.9;
    // How close the pointer passes to the logo's middle, for the hover glow.
    const tc = -(ox * dx + oy * dy + oz * dz);
    const centre = active ? Math.hypot(ox + dx * tc, oy + dy * tc, oz + dz * tc) : 9;
    hover += ((centre < 1.4 ? 1 : 0) - hover) * 0.08;

    const calm = reduced ? 0.45 : 1;
    const R = (coarse ? 0.9 : 0.78) * (1 + burst * 0.9);
    const R2 = R * R;
    const push = (coarse ? 0.1 : 0.085) * (1 + speed * 1.6 + burst * 2.4) * calm;
    const swirl = reduced ? 0 : 0.9;
    const whirl = reduced ? 0 : 0.0075 * Math.max(0, 1 - since / 1.25) * switchDir;
    for (let p = 0; p < N; p++) {
      const j = p * 3;
      const px = pos[j], py = pos[j + 1], pz = pos[j + 2];
      const ramp = MathUtils.smoothstep(since - delay[p], 0, 0.95);
      // Hot points drift a little longer before the spring brings them home.
      const k = (0.003 + 0.043 * ramp) * (1 - 0.55 * Math.min(1, heat[p]));
      let vx = vel[j] + (target[j] - px) * k;
      let vy = vel[j + 1] + (target[j + 1] - py) * k;
      let vz = vel[j + 2] + (target[j + 2] - pz) * k;
      if (whirl) { vx -= pz * whirl; vz += px * whirl; vy += 0.16 * Math.abs(whirl); }
      if (active) {
        // Distance from this point to the pointer's line of sight.
        const qx = px - ox, qy = py - oy, qz = pz - oz;
        const t = qx * dx + qy * dy + qz * dz;
        const cx = qx - t * dx, cy = qy - t * dy, cz = qz - t * dz;
        const d2 = cx * cx + cy * cy + cz * cz;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 1e-4;
          const f = (1 - d / R) ** 2 * push;
          const ux = cx / d, uy = cy / d, uz = cz / d;
          // Blast outward, spin around the pointer and fling some points toward or away from the viewer.
          const depth = (seed[p] - 0.5) * 2.4 * f;
          vx += ux * f + (dy * uz - dz * uy) * f * swirl + dx * depth;
          vy += uy * f + (dz * ux - dx * uz) * f * swirl + dy * depth;
          vz += uz * f + (dx * uy - dy * ux) * f * swirl + dz * depth;
          heat[p] = Math.min(1.5, heat[p] + f * 16);
        }
      }
      heat[p] *= 0.962;
      vel[j] = vx * damp; vel[j + 1] = vy * damp; vel[j + 2] = vz * damp;
      pos[j] = px + vel[j]; pos[j + 1] = py + vel[j + 1]; pos[j + 2] = pz + vel[j + 2];
    }
    burst *= 0.86;
  }

  // Loop: runs only while the section is on screen and the tab is visible. ----------------------
  let raf = 0;
  let running = false;
  let last = 0;
  let acc = 0;
  let ready = false;
  const sway = reduced ? 0.12 : 0.3;
  const cam = new Vector2();
  const lean = new Vector2();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    const tm = reduced ? clock * 0.5 : clock;

    // Showcase spin: a full turn with a smooth start and stop, then a pause facing the viewer.
    if (!reduced && turnAt < 0 && clock >= nextTurn && hover < 0.5) {
      turnFrom = turn; turnTo = turn + Math.PI * 2 * turnDir; turnAt = clock;
      turnDir = -turnDir;
      scanAt = clock + TURN * 0.62;
      waveAt = clock + TURN * 0.35;
    }
    if (turnAt >= 0) {
      const u = Math.min(1, (clock - turnAt) / TURN);
      turn = turnFrom + (turnTo - turnFrom) * easeInOut(u);
      if (u >= 1) { turn = 0; turnAt = -1; nextTurn = clock + 3.4; }
    }
    spin *= Math.pow(0.04, dt);

    // The logo leans a little toward a mouse that hovers it; the camera drifts with the mouse.
    const fine = pointerOn && mouse && !reduced;
    lean.x += ((fine ? ndc.x * hover : 0) - lean.x) * Math.min(1, dt * 4);
    lean.y += ((fine ? ndc.y * hover : 0) - lean.y) * Math.min(1, dt * 4);
    cam.x += ((fine ? ndc.x : 0) - cam.x) * Math.min(1, dt * 2.2);
    cam.y += ((fine ? ndc.y : 0) - cam.y) * Math.min(1, dt * 2.2);
    camera.position.set(camBase.x + cam.x * 0.45, camBase.y + cam.y * 0.25, camBase.z);
    camera.lookAt(0, -0.45, 0);
    camera.updateMatrixWorld();

    logo.rotation.y = Math.sin(tm * 0.33) * sway + spin + turn + lean.x * 0.32;
    logo.rotation.x = Math.sin(tm * 0.21) * 0.06 - 0.04 - lean.y * 0.18;
    logo.position.y = 0.28 + Math.sin(tm * 0.8) * (reduced ? 0.03 : 0.07);
    logo.scale.setScalar(1 + hover * 0.035);

    acc += dt;
    let steps = 0;
    while (acc >= 1 / 60 && steps < 3) { logo.updateMatrixWorld(); step(); acc -= 1 / 60; steps++; }
    if (steps === 3) acc = 0;
    posAttr.needsUpdate = true;
    heatAttr.needsUpdate = true;

    platform.rotation.y += dt * (reduced ? 0.03 : 0.09);
    for (const c of comets) c.spinG.rotation.y += dt * c.speed * (reduced ? 0.3 : 1);
    for (const c of comets) c.tiltG.position.y = logo.position.y;

    const scanU = (clock - scanAt) / 1.3;
    logoMat.uniforms.uScan.value = scanU >= 0 && scanU <= 1 ? -1.9 + scanU * 3.8 : 99;
    const waveU = (clock - waveAt) / 1.6;
    platMat.uniforms.uWave.value = Math.max(0, waveU) * 2.5;
    platMat.uniforms.uWaveAmp.value = waveU >= 0 && waveU <= 1 && !reduced ? Math.sin(waveU * Math.PI) * 1.1 : 0;

    for (const m of [logoMat, orbitMat, starMat]) m.uniforms.uTime.value = clock;
    platMat.uniforms.uTime.value = clock + 7;
    sparkMat.uniforms.uTime.value = reduced ? clock * 0.35 : clock;
    logoMat.uniforms.uHover.value = hover;
    glow.material.uniforms.uStrength.value = 0.18 + hover * 0.1 + platMat.uniforms.uWaveAmp.value * 0.06;
    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
  }
  function setActive(on) {
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
  }

  await (renderer.compileAsync ? Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]) : null);
  return { show, setActive, particles: N };
}
