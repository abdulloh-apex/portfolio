// A real 3D dragon ("Dragon" from Animated Monsters by Quaternius, CC0) that keeps flying around
// the page and plays with the pointer. three.js r170 is vendored in ./vendor (MIT).
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) start();

function start() {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';
  document.body.append(cv);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); }
  catch { cv.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const FOV = 30, DIST = 30;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  cam.position.set(0, 0, DIST);

  scene.add(new THREE.HemisphereLight(0xbfd6ff, 0x0a1430, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(6, 10, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4f86ff, 3.2); rim.position.set(-10, 4, -8); scene.add(rim);
  const under = new THREE.PointLight(0x7dd3fc, 30, 30); scene.add(under);

  let W = 0, H = 0, unit = 1; // world units per CSS pixel on the z = 0 plane
  const size = () => {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    unit = (2 * DIST * Math.tan((FOV * Math.PI) / 360)) / H;
    if (rig) fit();
  };

  const rig = new THREE.Group(); scene.add(rig);
  let model = null, mixer = null, span = 1;
  const fit = () => { if (!model) return; const px = W < 760 ? 120 : 190; const s = (px * unit) / span; model.scale.setScalar(s); };
  size(); addEventListener('resize', size);

  const COLORS = {
    Main: { color: 0x1d4ed8, roughness: 0.42, metalness: 0.25 },
    Belly: { color: 0x9cc7ff, roughness: 0.55, metalness: 0.05 },
    Wings: { color: 0x2f6fe8, roughness: 0.5, metalness: 0.15, emissive: 0x0b2a7a, emissiveIntensity: 0.35 },
    Claws: { color: 0xe8eef8, roughness: 0.35, metalness: 0.1 },
    Eyes: { color: 0xfff3b0, roughness: 0.2, metalness: 0, emissive: 0xffd666, emissiveIntensity: 1.4 },
  };

  new GLTFLoader().load(new URL('./dragon.glb', import.meta.url).href, (g) => {
    model = g.scene;
    model.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const out = mats.map((m) => { const c = COLORS[m.name] || COLORS.Main; return new THREE.MeshStandardMaterial({ ...c, side: THREE.DoubleSide, flatShading: true }); });
      o.material = Array.isArray(o.material) ? out : out[0];
      o.frustumCulled = false;
    });
    const box = new THREE.Box3().setFromObject(model), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    span = Math.max(sz.x, sz.z, sz.y);
    model.position.sub(c); // centre the dragon on its pivot
    const pivot = new THREE.Group(); pivot.add(model); pivot.rotation.x = 0.95; // lean forward into a flying pose
    rig.add(pivot); model = pivot; fit();
    mixer = new THREE.AnimationMixer(g.scene);
    const fly = g.animations.find((a) => /fly/i.test(a.name)) || g.animations[0];
    if (fly) mixer.clipAction(fly).play();
  });

  // Flight: wander the screen, chase and circle the pointer while it moves, loop when clicked near.
  const pos = { x: -120, y: innerHeight * 0.3 };
  let vx = 2.4, vy = 0, t = 0, mouse = null, lastMove = -1e9, loop = 0, bank = 0, prevAng = 0;
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  addEventListener('pointerdown', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); if (Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < 160) loop = 75; });

  const dir = new THREE.Vector3(), tgt = new THREE.Vector3();
  const clock = new THREE.Clock();
  let vis = !document.hidden; document.addEventListener('visibilitychange', () => (vis = !document.hidden));

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!vis) return;
    const k = dt * 60; t += k;
    const active = mouse && now - lastMove < 2600;
    let tx, ty;
    if (active) { const r = 110, a = t * 0.035; tx = mouse.x + Math.cos(a) * r; ty = mouse.y + Math.sin(a * 1.3) * r * 0.6; }
    else { tx = W * (0.5 + 0.38 * Math.sin(t * 0.0042) + 0.06 * Math.sin(t * 0.017)); ty = H * (0.48 + 0.3 * Math.sin(t * 0.0063 + 1.2) + 0.05 * Math.cos(t * 0.021)); }
    const sp = active ? 5 : 2.8;
    const dx = tx - pos.x, dy = ty - pos.y, d = Math.hypot(dx, dy) || 1;
    vx += ((dx / d) * sp - vx) * 0.04 * k; vy += ((dy / d) * sp - vy) * 0.04 * k;
    if (loop > 0) { const a = Math.atan2(vy, vx) + 0.15 * k, m = Math.hypot(vx, vy) + 0.1; vx = Math.cos(a) * m; vy = Math.sin(a) * m; loop -= k; }
    pos.x += vx * k; pos.y += vy * k + Math.sin(t * 0.05) * 0.4 * k;

    // place in 3D and face the way it flies, leaning into turns
    rig.position.set((pos.x - W / 2) * unit, (H / 2 - pos.y) * unit, 0);
    const ang = Math.atan2(-vy, vx); let turn = ang - prevAng; prevAng = ang;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    bank += (THREE.MathUtils.clamp(-turn * 18, -0.7, 0.7) - bank) * 0.08 * k;
    dir.set(vx, -vy, Math.hypot(vx, vy) * 0.45).normalize();
    tgt.copy(rig.position).add(dir);
    rig.lookAt(tgt); rig.rotateZ(bank);
    under.position.set(rig.position.x, rig.position.y - 2, 4);

    if (mixer) mixer.update(dt * (active ? 1.35 : 1));
    renderer.render(scene, cam);
  };
  requestAnimationFrame(frame);
}
