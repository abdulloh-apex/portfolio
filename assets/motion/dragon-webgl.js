// A big blue 3D dragon that lives on the page. Each time it picks a different move: cruise, circle,
// dive, swoop past and come back, hover and rest, or hover and breathe blue fire. It chases the pointer
// while you move it, and breathes fire when you click on it.
// Model: "Demon Dragon Full Texture" by endlessvoidmc (CC BY 4.0), texture recoloured blue.
// three.js r170 (MIT) and the meshopt decoder (MIT) are vendored in ./vendor.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/libs/meshopt_decoder.module.js';
import { clear, layer } from './air.js';

// Started by dragon3d.js, which picks this 3D dragon or the 2D backup and calls fail(reason) to switch.
const log = (m) => window.__dragonLog?.(m);

function softTexture(stops, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function mistTexture(size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const r = size * (0.12 + Math.random() * 0.22), px = size / 2 + (Math.random() - 0.5) * size * 0.45, py = size / 2 + (Math.random() - 0.5) * size * 0.3;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(160,190,255,0.09)'); g.addColorStop(1, 'rgba(160,190,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, size, size);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function start(fail) {
  const cv = document.createElement('canvas');
  cv.className = 'dragon'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;transition:opacity .35s';
  document.body.append(cv);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'default' }); }
  catch (e) { cv.remove(); fail('WebGL could not start (' + (e && e.message || 'no reason given') + ')', true); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  let dead = false;
  const quit = () => { dead = true; try { renderer.dispose(); renderer.forceContextLoss(); } catch {} cv.remove(); };
  cv.addEventListener('webglcontextlost', () => { if (dead) return; quit(); fail('the dragon lost its 3D (graphics reset)', true); }, { once: true });
  const em = document.getElementById('emblem');
  if (em) {
    em.addEventListener('webglcontextlost', () => {
      // free the GPU for the emblem, and if it can't come back, show its picture instead of a blank space
      if (dead) return; quit();
      fail('the AD animation lost its 3D after the dragon started, so the computer cannot run both', true);
      let back = false; em.addEventListener('webglcontextrestored', () => (back = true), { once: true });
      setTimeout(() => { if (!back) { em.classList.remove('is-ready'); document.documentElement.classList.add('no-webgl'); } }, 2500);
    }, { once: true });
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const FOV = 30, DIST = 30;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200); cam.position.set(0, 0, DIST);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x0a1430, 2));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(6, 10, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5b8cff, 4); rim.position.set(-10, 5, -8); scene.add(rim);
  const fireLight = new THREE.PointLight(0x7cc4ff, 0, 18); scene.add(fireLight);

  let W = 0, H = 0, unit = 1;
  const rig = new THREE.Group(); scene.add(rig);
  let pivot = null, dragonModel = null, span = 1, mixer = null, current = null, mouthBone = null, jaw = null, jawRest = null, jawOpen = 0;
  const acts = {}, offFly = new THREE.Vector3(), offIdle = new THREE.Vector3();
  const targetPx = () => (W < 760 ? 190 : 380);
  const fit = () => { if (pivot) pivot.scale.setScalar((targetPx() * unit) / span); };
  const size = () => {
    W = innerWidth; H = innerHeight; renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    unit = (2 * DIST * Math.tan((FOV * Math.PI) / 360)) / H; fit();
  };
  size(); addEventListener('resize', size);

  // Atmosphere: a soft glow behind the dragon, mist that trails it, embers, and blue fire.
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTexture([[0, 'rgba(90,150,255,0.5)'], [0.4, 'rgba(40,90,220,0.16)'], [1, 'rgba(0,0,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.renderOrder = -2; glow.visible = false; scene.add(glow);
  const mistTex = mistTexture();
  const mists = Array.from({ length: 5 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, depthWrite: false, transparent: true, opacity: 0.6, rotation: Math.random() * 6 }));
    s.renderOrder = -1; s.visible = false; // no fog behind the dragon: the page has its own night
    s.userData = { ox: (Math.random() - 0.5) * 2.2, oy: (Math.random() - 0.5) * 1.2, oz: -1.5 - i * 0.3, spin: (Math.random() - 0.5) * 0.002, lag: 0.02 + Math.random() * 0.03 };
    scene.add(s); return s;
  });
  const dot = softTexture([[0, 'rgba(235,245,255,1)'], [0.25, 'rgba(120,180,255,0.9)'], [1, 'rgba(0,0,0,0)']], 64);
  const makeParticles = (n) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(9999), 3));
    const m = new THREE.PointsMaterial({ map: dot, size: 0.5, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
    return { p, n, vel: new Float32Array(n * 3), life: new Float32Array(n), i: 0 };
  };
  const fire = makeParticles(500), embers = makeParticles(160);
  const emit = (sys, at, v, life) => {
    const k = sys.i; sys.i = (sys.i + 1) % sys.n;
    sys.p.geometry.attributes.position.setXYZ(k, at.x, at.y, at.z);
    sys.vel[k * 3] = v.x; sys.vel[k * 3 + 1] = v.y; sys.vel[k * 3 + 2] = v.z; sys.life[k] = life;
  };
  const stepParticles = (sys, dt, drag, rise) => {
    const a = sys.p.geometry.attributes.position, d = Math.pow(drag, dt * 60);
    for (let k = 0; k < sys.n; k++) {
      if (sys.life[k] <= 0) continue;
      sys.life[k] -= dt;
      if (sys.life[k] <= 0) { a.setXYZ(k, 9999, 9999, 9999); continue; }
      sys.vel[k * 3] *= d; sys.vel[k * 3 + 1] = sys.vel[k * 3 + 1] * d + rise * dt; sys.vel[k * 3 + 2] *= d;
      a.setXYZ(k, a.getX(k) + sys.vel[k * 3] * dt, a.getY(k) + sys.vel[k * 3 + 1] * dt, a.getZ(k) + sys.vel[k * 3 + 2] * dt);
    }
    a.needsUpdate = true;
  };

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const base = import.meta.url;
  new THREE.TextureLoader().load(new URL('./dragon-blue.webp', base).href, (blueTex) => {
    blueTex.flipY = false; blueTex.colorSpace = THREE.SRGBColorSpace;
    log('3D: picture loaded, loading the model');
    loader.load(new URL('./dragon.glb', base).href, (g) => {
      const model = g.scene;
      model.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = false;
          const m = o.material;
          // only the recoloured picture is needed; dropping the other two 1024px maps keeps the dragon light on the GPU
          for (const k of ['map', 'metalnessMap', 'roughnessMap', 'aoMap']) if (m[k] && m[k] !== blueTex) m[k].dispose?.();
          m.map = blueTex; m.metalnessMap = m.roughnessMap = m.aoMap = null; m.metalness = 0.15; m.roughness = 0.55; m.needsUpdate = true;
        }
        if (/^firebreath/i.test(o.name)) mouthBone = o;
        if (/^jaw_?01/i.test(o.name)) jaw = o;
      });
      if (!mouthBone) model.traverse((o) => { if (!mouthBone && /^head/i.test(o.name)) mouthBone = o; });
      mixer = new THREE.AnimationMixer(model);
      for (const clip of g.animations) acts[/fly/i.test(clip.name) ? 'fly' : /idle/i.test(clip.name) ? 'idle' : 'run'] = mixer.clipAction(clip);
      // the clips sit at different heights, so find the middle of each pose and keep the dragon centred
      const measure = (a) => {
        mixer.stopAllAction(); a.play(); const c = new THREE.Vector3(), v = new THREE.Vector3(); let w = 0;
        for (let i = 0; i < 4; i++) {
          mixer.setTime((a.getClip().duration * i) / 4); model.updateMatrixWorld(true);
          const b = new THREE.Box3().setFromObject(model, true); c.add(b.getCenter(v)); w = Math.max(w, b.max.x - b.min.x, b.max.z - b.min.z);
        }
        return { off: c.multiplyScalar(-0.25), w };
      };
      const mf = measure(acts.fly); span = mf.w; offFly.copy(mf.off); offIdle.copy(mf.off);
      mixer.stopAllAction(); mixer.setTime(0); current = null; play('fly', 0);
      if (jaw) jawRest = jaw.quaternion.clone();
      model.position.copy(offFly); dragonModel = model;
      pivot = new THREE.Group(); pivot.add(model); rig.add(pivot); fit();
      next();
      log('3D dragon running');
    }, undefined, (e) => { if (!dead) { quit(); fail('could not load the dragon model (' + (e && e.message || e) + ')', false); } });
  }, undefined, () => { if (!dead) { quit(); fail('could not load the dragon picture', false); } });
  function play(name, fade = 0.6) {
    const a = acts[name] || acts.fly; if (!a || a === current) return;
    a.reset().play(); if (current) current.crossFadeTo(a, fade, false); current = a;
  }

  // A different move each time, never the same one twice in a row.
  const pos = new THREE.Vector2(-300, innerHeight * 0.35), vel = new THREE.Vector2(3, 0), anchor = new THREE.Vector2();
  let away = false, mode = 'cruise', timer = 0, phase = 0, last = '', faceSide = 1, hoverTilt = 0;
  const MODES = ['cruise', 'circle', 'dive', 'breath', 'rest', 'swoop'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function next(forced) {
    let m = forced; if (!m) do { m = MODES[(Math.random() * MODES.length) | 0]; } while (m === last);
    last = m; mode = m; phase = 0;
    if (m === 'cruise') timer = rnd(8, 12);
    if (m === 'circle') { timer = rnd(6, 9); anchor.set(rnd(0.3, 0.7) * W, rnd(0.35, 0.65) * H); }
    if (m === 'dive') { timer = 12; anchor.set(rnd(0.2, 0.8) * W, 0.08 * H); }
    if (m === 'breath') { timer = 10; anchor.set(rnd(0.25, 0.75) * W, rnd(0.3, 0.6) * H); }
    if (m === 'rest') { timer = rnd(5, 7); anchor.set(rnd(0.2, 0.8) * W, rnd(0.3, 0.6) * H); }
    if (m === 'swoop') { timer = 11; faceSide = pos.x < W / 2 ? -1 : 1; anchor.set(faceSide < 0 ? -0.35 * W : 1.35 * W, rnd(0.3, 0.6) * H); }
  }

  let mouse = null, lastMove = -1e9;
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  addEventListener('pointerdown', (e) => {
    mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now();
    if (pivot && mode !== 'breath' && Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < targetPx() * 0.6) { next('breath'); anchor.set(pos.x, pos.y); }
  });

  const tmp = new THREE.Vector3(), dir3 = new THREE.Vector3(), look = new THREE.Vector3(1, 0, 0.4), mouth = new THREE.Vector3();
  const clock = new THREE.Clock(); let t = 0, bank = 0, prevAng = 0, vis = !document.hidden;
  document.addEventListener('visibilitychange', () => (vis = !document.hidden));

  function steer(tx, ty, speed, ease, k) {
    [tx, ty] = clear(tx, ty, targetPx());
    const dx = tx - pos.x, dy = ty - pos.y, d = Math.hypot(dx, dy) || 1, s = Math.min(speed, d * 0.05 + 0.4);
    vel.x += ((dx / d) * s - vel.x) * ease * k; vel.y += ((dy / d) * s - vel.y) * ease * k; return d;
  }

  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (dead || !vis || !pivot) return;
    const home = document.documentElement.classList.contains('dragon-home'); if (home) { away = true; return; } if (away) { away = false; pos.set(-220, H * 0.35); vel.set(7, 0); next('cruise'); }
    const k = dt * 60; t += dt; timer -= dt;
    const active = mouse && now - lastMove < 2600 && mode !== 'breath';
    let hovering = false;

    if (active) {
      const a = t * 1.9, r = targetPx() * 0.6;
      steer(mouse.x + Math.cos(a) * r, mouse.y + Math.sin(a * 1.3) * r * 0.5, 6.5, 0.05, k); play('fly');
    } else if (mode === 'cruise') {
      steer(W * (0.5 + 0.38 * Math.sin(t * 0.25) + 0.06 * Math.sin(t * 1.1)), H * (0.48 + 0.28 * Math.sin(t * 0.37 + 1.2)), 3.2, 0.03, k); play('fly');
    } else if (mode === 'circle') {
      const a = t * 1.1, r = Math.min(W, H) * 0.24;
      steer(anchor.x + Math.cos(a) * r, anchor.y + Math.sin(a) * r * 0.55, 4.2, 0.045, k); play('fly');
    } else if (mode === 'dive') {
      // climb high, then fall steeply across the screen, then pull up
      if (phase === 0 && steer(anchor.x, anchor.y, 4.5, 0.04, k) < 70) { phase = 1; anchor.set(W - anchor.x, H * 1.05); }
      else if (phase === 1 && steer(anchor.x, anchor.y, 12, 0.06, k) < 140) { phase = 2; anchor.set(anchor.x < W / 2 ? W * 0.15 : W * 0.85, H * 0.4); }
      else if (phase === 2 && steer(anchor.x, anchor.y, 5, 0.04, k) < 90) timer = 0;
      play('fly');
    } else if (mode === 'swoop') {
      // leave the screen, then rush back in from the other side
      if (phase === 0 && steer(anchor.x, anchor.y, 7, 0.04, k) < 90) {
        phase = 1; pos.set(faceSide < 0 ? 1.3 * W : -0.3 * W, rnd(0.25, 0.65) * H); vel.set(faceSide < 0 ? -9 : 9, 0);
        anchor.set(faceSide < 0 ? -0.4 * W : 1.4 * W, pos.y + rnd(-0.12, 0.12) * H);
      } else if (phase === 1 && steer(anchor.x, anchor.y, 10, 0.03, k) < 160) next('cruise');
      play('fly');
    } else if (mode === 'rest' || mode === 'breath') {
      const d = steer(anchor.x, anchor.y + Math.sin(t * 1.6) * 10, 3.5, 0.05, k);
      if (d < 80) { hovering = true; vel.multiplyScalar(Math.pow(0.9, k)); }
      if (mode === 'breath' && hovering) {
        phase += dt;
        if (phase > 1.15 && phase < 3.9 && mouthBone) {
          mouthBone.getWorldPosition(mouth);
          for (let i = 0; i < 4; i++) {
            dir3.set(faceSide * (6 + Math.random() * 3), -1.2 - Math.random() * 1.2, (Math.random() - 0.3) * 2).multiplyScalar(unit * 55);
            dir3.x += (Math.random() - 0.5) * unit * 70; dir3.y += (Math.random() - 0.5) * unit * 70;
            emit(fire, mouth, dir3, 0.5 + Math.random() * 0.35);
          }
          fireLight.position.copy(mouth); fireLight.intensity = 60 + Math.random() * 25;
        }
        if (phase > 5) timer = 0;
      }
    }
    const roaring = mode === 'breath' && hovering && phase > 0.7 && phase < 4.1;
    if (!(mode === 'breath' && phase > 1.15 && phase < 3.9)) fireLight.intensity *= Math.pow(0.85, k);
    jawOpen += ((roaring ? 1 : 0) - jawOpen) * Math.min(1, 0.12 * k);
    if (timer <= 0 && !active) next();

    pos.x += vel.x * k; pos.y += vel.y * k;
    layer(cv, pos.x, pos.y, targetPx());
    rig.position.set((pos.x - W / 2) * unit, (H / 2 - pos.y) * unit, 0);

    // face the way it flies; when hovering, turn side-on toward the middle of the screen
    const sp = vel.length();
    if (hovering) faceSide = pos.x < W / 2 ? 1 : -1;
    else if (sp > 0.6) faceSide = vel.x >= 0 ? 1 : -1;
    const ang = Math.atan2(-vel.y, vel.x), turn = Math.atan2(Math.sin(ang - prevAng), Math.cos(ang - prevAng)); prevAng = ang;
    bank += (THREE.MathUtils.clamp(-turn * 16, -0.6, 0.6) - bank) * 0.08 * k;
    hoverTilt += ((hovering ? 1 : 0) - hoverTilt) * 0.05 * k;
    if (sp > 0.6 && !hovering) dir3.set(vel.x, -vel.y * 0.8, sp * 0.35).normalize();
    else dir3.set(faceSide, 0, 0.45).normalize();
    look.lerp(dir3, Math.min(1, 0.12 * k)).normalize();
    tmp.copy(rig.position).add(look); rig.lookAt(tmp); rig.rotateZ(bank * (1 - hoverTilt));

    // atmosphere follows the dragon
    const px = targetPx() * unit;
    glow.position.set(rig.position.x, rig.position.y, -2);
    const gs = px * (1.6 + 0.15 * Math.sin(t * 1.3)) + fireLight.intensity * px * 0.012;
    glow.scale.set(gs, gs, 1);
    for (const m of mists) {
      const u = m.userData, s = px * 1.4;
      tmp.set(rig.position.x + u.ox * s * 0.5, rig.position.y + u.oy * s * 0.5, u.oz);
      m.position.lerp(tmp, Math.min(1, u.lag * k));
      m.scale.set(s, s * 0.6, 1); m.material.rotation += u.spin * k;
    }
    if (Math.random() < 0.6 * k) {
      tmp.set(rig.position.x + (Math.random() - 0.5) * px * 0.6, rig.position.y + (Math.random() - 0.5) * px * 0.3, (Math.random() - 0.5) * 2);
      emit(embers, tmp, dir3.set((Math.random() - 0.5) * unit * 20, unit * (10 + Math.random() * 20), 0), 1.2 + Math.random());
    }
    stepParticles(fire, dt, 0.975, unit * 60);
    stepParticles(embers, dt, 0.985, unit * 8);
    fire.p.material.size = px * 0.1;
    embers.p.material.size = px * 0.025;

    dragonModel.position.lerp(current === acts.idle ? offIdle : offFly, Math.min(1, 0.06 * k));
    if (jaw && jawRest) jaw.quaternion.copy(jawRest);
    mixer.update(dt * (active ? 2.7 : mode === 'dive' && phase === 1 ? 1.4 : 2.1));
    if (jaw && jawOpen > 0.01) jaw.rotateX(-0.75 * jawOpen);
    renderer.render(scene, cam);
  };
  requestAnimationFrame(frame);
}
