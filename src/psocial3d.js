// 3D particle social links: each logo is built from thousands of glowing points that float above a
// round platform, scatter away from the cursor or finger and fly back, and break apart and re-form
// when the logo changes. Written from scratch with three.js.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points,
  Group, Vector2, Vector3, Matrix4, Raycaster, Ray, Mesh, PlaneGeometry, Color, MathUtils,
  CustomBlending, OneFactor, AddEquation,
} from 'three';

const VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uScale;
  uniform float uHover;
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 p = position;
    // A tiny idle drift, so the logo shimmers even when nothing touches it.
    p += 0.007 * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 31.0), sin(uTime * 0.9 + aSeed * 23.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale * (1.0 + uHover * 0.2) / -mv.z;
    float twinkle = 0.72 + 0.28 * sin(uTime * (1.4 + aSeed * 2.6) + aSeed * 61.0);
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, -mv.z); // light fog: far points fade into the dark
    vAlpha = twinkle * mix(0.18, 1.0, fog);
    vSeed = aSeed;
  }`;

const FRAG = /* glsl */ `
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform float uOpacity;
  uniform float uHover;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    a *= vAlpha * uOpacity * (1.0 + uHover * 0.3);
    vec3 col = mix(uColB, uColA, smoothstep(0.3, 0.85, vSeed));
    gl_FragColor = vec4(col * a, a); // premultiplied, added on top: a soft glow
  }`;

function pointsMaterial({ colA, colB, opacity, scale }) {
  return new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendEquation: AddEquation,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: scale },
      uHover: { value: 0 },
      uFogNear: { value: 6 },
      uFogFar: { value: 11 },
      uColA: { value: new Color(colA) },
      uColB: { value: new Color(colB) },
      uOpacity: { value: opacity },
    },
  });
}

// Draw a logo into a small canvas and turn its filled pixels into 3D points: part of them trace the
// outline on the front and back faces, the rest fill the volume between, so it reads as solid in 3D.
function sampleShape(draw, n, { size = 180, half = 1.32, depth = 0.34, edgeShare = 0.4 } = {}) {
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

export async function initParticles(canvas, { stage, items, index = 0, reduced = false, onReady } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const lite = coarse || small;
  const N = lite ? 4200 : 7600; // logo particles
  const M = lite ? 1300 : 2600; // platform particles

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);

  // Shapes ------------------------------------------------------------------
  const shapes = await Promise.all(items.map(async (it) => {
    if (it.image) {
      const img = await loadImage(it.image);
      return sampleShape(img ? imageDrawer(img) : circleDrawer, N, { half: 1.55, depth: 0.3, edgeShare: 0.45 });
    }
    const d = document.querySelector(`#i-${it.icon} path`)?.getAttribute('d');
    return sampleShape(d ? iconDrawer(d) : circleDrawer, N);
  }));

  // Logo particles ------------------------------------------------------------
  const logo = new Group();
  scene.add(logo);
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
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
    sizes[i] = 0.75 + Math.pow(Math.random(), 4) * 2.1;
  }
  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(pos, 3);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
  geo.setAttribute('aSize', new BufferAttribute(sizes, 1));
  const scaleBase = (lite ? 19 : 16) * pixelRatio;
  const logoMat = pointsMaterial({ colA: 0xeef3ff, colB: 0x7d9ff5, opacity: 1, scale: scaleBase });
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
  const pgeo = new BufferGeometry();
  pgeo.setAttribute('position', new BufferAttribute(pp, 3));
  pgeo.setAttribute('aSeed', new BufferAttribute(ps, 1));
  pgeo.setAttribute('aSize', new BufferAttribute(pz, 1));
  const platMat = pointsMaterial({ colA: 0xc9d8fb, colB: 0x3f68d6, opacity: 0.7, scale: scaleBase });
  const platPts = new Points(pgeo, platMat);
  platPts.frustumCulled = false;
  platform.add(platPts);
  // Soft light pooled on the platform under the logo.
  const glow = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendEquation: AddEquation,
    uniforms: { uStrength: { value: 0.2 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uStrength; varying vec2 vUv;
      void main(){ float d = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a = a * a * uStrength;
        gl_FragColor = vec4(vec3(0.35, 0.5, 1.0) * a, a); }`,
  }));
  glow.rotation.x = -Math.PI / 2;
  glow.scale.setScalar(5.2);
  platform.add(glow);

  // Framing: keep the logo and platform in view on any screen shape. -------------------------
  let dist = 8;
  function resize() {
    const w = stage.clientWidth || 1;
    const h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
    // Fit the logo and platform: a little air above the logo on wide stages, a larger logo on tall ones.
    const fitW = camera.aspect < 0.8 ? 3.9 : 4.8;
    dist = Math.max(4.95 / 2 / t, fitW / 2 / (t * camera.aspect));
    camera.position.set(0, dist * 0.13, dist);
    camera.lookAt(0, -0.45, 0);
    camera.updateProjectionMatrix();
    for (const m of [logoMat, platMat]) {
      m.uniforms.uFogNear.value = dist - 1.2;
      m.uniforms.uFogFar.value = dist + 3.4;
    }
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  // Pointer and touch: particles scatter away from it ------------------------------------------
  const ndc = new Vector2();
  let pointerOn = false;
  let burst = 0; // a tap pushes harder for a moment
  const raycaster = new Raycaster();
  const inv = new Matrix4();
  const ray = new Ray();
  const local = new Vector3();
  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointerOn = true;
  };
  stage.addEventListener('pointermove', aim, { passive: true });
  stage.addEventListener('pointerdown', (e) => { aim(e); if (e.pointerType !== 'mouse') burst = 1; }, { passive: true });
  const off = (e) => { if (e.type === 'pointerleave' || e.pointerType !== 'mouse') pointerOn = false; };
  stage.addEventListener('pointerleave', off);
  stage.addEventListener('pointerup', off);
  stage.addEventListener('pointercancel', off);

  // Switching: the particles burst apart, then the springs pull them into the next logo. ----------
  let switchAt = -10;
  let spin = 0;
  function show(i, dir = 1) {
    target = shapes[i];
    switchAt = clock;
    spin += dir * (reduced ? 0.15 : 0.9);
    const energy = reduced ? 0.25 : 1;
    for (let p = 0; p < N; p++) {
      const j = p * 3;
      const x = pos[j], y = pos[j + 1], z = pos[j + 2];
      const len = Math.hypot(x, y, z) || 1;
      const out = (0.06 + Math.random() * 0.1) * energy;
      vel[j] += (x / len) * out + (Math.random() - 0.5) * 0.08 * energy;
      vel[j + 1] += (y / len) * out + (Math.random() - 0.5) * 0.08 * energy;
      vel[j + 2] += (z / len) * out + (Math.random() - 0.4) * 0.14 * energy;
    }
  }

  // Physics at a fixed 60 steps a second, whatever the screen's refresh rate. ---------------------
  let clock = 0;
  let hover = 0;
  function step() {
    const since = clock - switchAt;
    const ramp = MathUtils.smoothstep(since, 0.12, 1.5);
    const kSpring = 0.004 + 0.042 * ramp;
    const damp = 0.885;
    let mx = 0, my = 0, active = false;
    const R = coarse ? 0.78 : 0.62;
    const push = (coarse ? 0.07 : 0.055) * (1 + burst * 1.5);
    if (pointerOn) {
      raycaster.setFromCamera(ndc, camera);
      inv.copy(logo.matrixWorld).invert();
      ray.copy(raycaster.ray).applyMatrix4(inv);
      if (Math.abs(ray.direction.z) > 1e-4) {
        const t = -ray.origin.z / ray.direction.z;
        ray.at(t, local);
        mx = local.x; my = local.y; active = true;
      }
    }
    hover += ((active && Math.hypot(mx, my) < 1.35 ? 1 : 0) - hover) * 0.08;
    const R2 = R * R;
    for (let p = 0; p < N; p++) {
      const j = p * 3;
      const px = pos[j], py = pos[j + 1], pz = pos[j + 2];
      let vx = vel[j] + (target[j] - px) * kSpring;
      let vy = vel[j + 1] + (target[j + 1] - py) * kSpring;
      let vz = vel[j + 2] + (target[j + 2] - pz) * kSpring;
      if (active) {
        const dx = px - mx, dy = py - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) + 1e-4;
          const f = (1 - d / R) ** 2 * push;
          vx += (dx / d) * f;
          vy += (dy / d) * f;
          vz += (seed[p] - 0.35) * f * 1.6;
        }
      }
      vel[j] = vx * damp; vel[j + 1] = vy * damp; vel[j + 2] = vz * damp;
      pos[j] = px + vel[j]; pos[j + 1] = py + vel[j + 1]; pos[j + 2] = pz + vel[j + 2];
    }
    burst *= 0.9;
  }

  // Loop: runs only while the section is on screen and the tab is visible. ----------------------
  let raf = 0;
  let running = false;
  let last = 0;
  let acc = 0;
  let ready = false;
  const sway = reduced ? 0.12 : 0.42;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    acc += dt;
    let steps = 0;
    while (acc >= 1 / 60 && steps < 3) { logo.updateMatrixWorld(); step(); acc -= 1 / 60; steps++; }
    if (steps === 3) acc = 0;
    posAttr.needsUpdate = true;

    spin *= Math.pow(0.04, dt);
    const tm = reduced ? clock * 0.5 : clock;
    logo.rotation.y = Math.sin(tm * 0.33) * sway + spin;
    logo.rotation.x = Math.sin(tm * 0.21) * 0.06 - 0.04;
    logo.position.y = 0.28 + Math.sin(tm * 0.8) * (reduced ? 0.03 : 0.07);
    platform.rotation.y += dt * (reduced ? 0.03 : 0.09);
    logoMat.uniforms.uTime.value = clock;
    platMat.uniforms.uTime.value = clock + 7;
    logoMat.uniforms.uHover.value = hover;
    glow.material.uniforms.uStrength.value = 0.18 + hover * 0.08;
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
