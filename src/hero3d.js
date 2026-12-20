// Hero centrepiece: the AD monogram as an extruded platinum emblem, ringed in navy lacquer,
// lit by a cool studio environment, with drifting light particles and shader smoke.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, Sprite, Color, Vector2,
  Shape, Path, ExtrudeGeometry, TorusGeometry, PlaneGeometry, BoxGeometry, BufferGeometry,
  BufferAttribute, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, SpriteMaterial,
  CanvasTexture, PMREMGenerator, DirectionalLight, PointLight, AmbientLight,
  ACESFilmicToneMapping, SRGBColorSpace, AdditiveBlending, BackSide, DoubleSide, MathUtils,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import logo from './logo-shape.json';

const PLATINUM = new Color().setRGB(0.84, 0.88, 0.96);

function tracePath(p, cmds) {
  p.moveTo(cmds[0][0], cmds[0][1]);
  for (let i = 1; i < cmds.length; i++) {
    const c = cmds[i];
    if (c[0] === 'L') p.lineTo(c[1], c[2]);
    else p.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
  }
}

function monogramShapes() {
  return logo.shapes.map((s) => {
    const shape = new Shape();
    tracePath(shape, s.o);
    for (const h of s.h) {
      const hole = new Path();
      tracePath(hole, h);
      shape.holes.push(hole);
    }
    return shape;
  });
}

// A dark navy room with a few cool softboxes, baked to a PMREM map: this is what the metal reflects.
function studioEnvironment(renderer) {
  const env = new Scene();
  env.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: 0x01030a, side: BackSide })));
  const panel = (w, h, hex, power, pos) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(power), side: DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(9, 2.2, 0xe4ecff, 5, [0, 7, 4]);
  panel(1.4, 9, 0xf4f7ff, 3.2, [-7, 1, 3]);
  panel(12, 5, 0xc4d4f5, 1.1, [0, 1.5, 10]);
  panel(1.2, 9, 0x5b86f0, 5, [7.5, -0.5, 1.5]);
  panel(10, 1.2, 0x1d3c8c, 2.6, [0, -6.5, 3]);
  panel(5, 5, 0x0e1d45, 1.6, [0, 1, -9]);
  panel(2.5, 2.5, 0xa8c2ff, 3, [4, 4, 7]);
  const pmrem = new PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  return tex;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(176,200,255,0.85)');
  r.addColorStop(0.24, 'rgba(84,124,235,0.36)');
  r.addColorStop(0.58, 'rgba(22,44,120,0.10)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const NOISE = /* glsl */ `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 5; i++) { v += a*noise(p); p = m*p; a *= 0.5; }
    return v;
  }
`;

function smokeMaterial({ intensity, seed, centre, radius, bottomBias }) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uIntensity: { value: intensity },
      uSeed: { value: seed },
      uCentre: { value: new Vector2(...centre) },
      uRadius: { value: radius },
      uBottom: { value: bottomBias },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime, uAspect, uIntensity, uSeed, uRadius, uBottom;
      uniform vec2 uCentre;
      ${NOISE}
      void main(){
        vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.4 + uSeed;
        float t = uTime * 0.035;
        vec2 q = vec2(fbm(p + vec2(0.0, -t)), fbm(p + vec2(5.2, 1.3) + t*0.6));
        vec2 r = vec2(fbm(p + 3.6*q + vec2(1.7, 9.2) - vec2(t*0.8, t*1.6)), fbm(p + 3.6*q + vec2(8.3, 2.8) + t));
        float f = fbm(p + 3.0*r);
        vec2 d = (vUv - uCentre) * vec2(uAspect, 1.0);
        float mask = smoothstep(uRadius, 0.0, length(d));
        mask *= mix(1.0, smoothstep(0.62, 0.05, vUv.y), uBottom);
        float s = smoothstep(0.32, 0.92, f) * mask;
        vec3 col = mix(vec3(0.015, 0.04, 0.12), vec3(0.42, 0.58, 0.98), smoothstep(0.45, 0.95, f*f + 0.2*length(r)));
        gl_FragColor = vec4(col * s * uIntensity, 1.0);
      }`,
  });
}

function emberField(count) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = -3.5 + Math.random() * 5.5;
    seed[i] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: 1 }, uSize: { value: 26 }, uFade: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uPR, uSize;
      varying float vAlpha;
      void main(){
        vec3 p = position;
        float speed = 0.08 + aSeed * 0.16;
        p.y = mod(p.y + uTime * speed + 4.0, 8.0) - 4.0;
        p.x += sin(uTime * 0.21 + aSeed * 40.0) * 0.35 + sin(p.y * 0.8 + aSeed * 9.0) * 0.12;
        p.z += cos(uTime * 0.17 + aSeed * 23.0) * 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPR * (0.25 + aSeed * aSeed) / -mv.z;
        float edge = smoothstep(4.0, 2.6, abs(p.y));
        vAlpha = edge * (0.25 + 0.75 * pow(abs(sin(uTime * (0.4 + aSeed) + aSeed * 31.0)), 3.0));
      }`,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying float vAlpha;
      uniform float uFade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vec3(0.74, 0.83, 1.0) * a * vAlpha * uFade, 1.0);
      }`,
  });
  return new Points(geo, mat);
}

export function initHero(canvas, { box = null, onReady, reducedMotion = false, getProgress = null } = {}) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const lowPower = coarse || small;

  const renderer = new WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio || 1, lowPower ? 1.6 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  const exposure = lowPower ? 1.3 : 1.05;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 9);

  // Emblem -----------------------------------------------------------------
  const emblem = new Group();
  scene.add(emblem);
  const depth = 0.26;
  const geo = new ExtrudeGeometry(monogramShapes(), {
    depth,
    curveSegments: lowPower ? 14 : 22,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.02,
    bevelOffset: -0.02,
    bevelSegments: lowPower ? 4 : 7,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  const faceMetal = new MeshPhysicalMaterial({
    color: PLATINUM, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.2,
  });
  const edgeMetal = new MeshPhysicalMaterial({
    color: PLATINUM.clone().multiplyScalar(0.95), metalness: 1, roughness: 0.12, envMapIntensity: 1.35,
  });
  const monogram = new Mesh(geo, [faceMetal, edgeMetal]);
  emblem.add(monogram);

  // Navy lacquer ring and a fine metal orbit, set at an angle around the emblem
  const navyLacquer = new MeshPhysicalMaterial({
    color: 0x0b1d4a, metalness: 0.7, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5,
  });
  const ringA = new Mesh(new TorusGeometry(1.42, 0.028, lowPower ? 16 : 24, lowPower ? 160 : 240), navyLacquer);
  ringA.rotation.set(1.18, 0.0, 0.32);
  const ringB = new Mesh(new TorusGeometry(1.62, 0.011, 12, lowPower ? 160 : 240), edgeMetal);
  ringB.rotation.set(1.3, 0.25, -0.5);
  const rings = new Group();
  rings.add(ringA, ringB);
  emblem.add(rings);

  // Lights: the environment does most of the work; these add a key and a rim.
  const key = new DirectionalLight(0xeef3ff, 2.2);
  key.position.set(3, 4, 6);
  const rim = new DirectionalLight(0x4f7dff, 3.4);
  rim.position.set(-5, 1.5, -4);
  const fill = new DirectionalLight(0x7aa2ff, 0.8);
  fill.position.set(0, -4, 3);
  const core = new PointLight(0x6f9bff, 2.2, 7, 1.6);
  core.position.set(0.4, 0.3, 2.6);
  scene.add(key, rim, fill, core, new AmbientLight(0x050c22, 0.6));

  // Glow behind the emblem
  const glow = new Sprite(new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
  glow.position.z = -1.6;
  scene.add(glow);

  // Smoke: one layer behind, one thin layer low in front for depth
  const smokeBack = new Mesh(new PlaneGeometry(1, 1), smokeMaterial({ intensity: 0.62, seed: 0.0, centre: [0.5, 0.5], radius: 0.78, bottomBias: 0 }));
  smokeBack.position.z = -2.6;
  const smokeFront = new Mesh(new PlaneGeometry(1, 1), smokeMaterial({ intensity: 0.26, seed: 7.3, centre: [0.5, 0.18], radius: 0.95, bottomBias: 1 }));
  smokeFront.position.z = 1.6;
  scene.add(smokeBack, smokeFront);

  // Embers
  const embers = emberField(lowPower ? 220 : 520);
  scene.add(embers);

  // Post-processing on capable screens only
  let composer = null;
  let bloom = null;
  if (!lowPower) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new Vector2(256, 256), 0.3, 0.6, 0.88);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  // Layout -----------------------------------------------------------------
  let width = 1, height = 1, emblemScale = 1, emblemX = 0, emblemY = 0;
  const planeFit = (mesh, z) => {
    const dist = camera.position.z - z;
    const h = 2 * dist * Math.tan(MathUtils.degToRad(camera.fov / 2));
    mesh.scale.set(h * camera.aspect * 1.25, h * 1.25, 1);
    mesh.material.uniforms.uAspect.value = camera.aspect;
  };
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    composer?.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const unit = visH / height; // world units per CSS pixel at the emblem's depth
    const portrait = camera.aspect < 0.9;
    // Fit the emblem (and, on narrow screens, its ring) inside the layout box the page provides.
    const b = box ? box.getBoundingClientRect() : { left: rect.left + width * 0.35, top: rect.top + height * 0.32, width: width * 0.3, height: height * 0.36 };
    const needW = logo.aspect * (portrait ? 1.62 : 1.0);
    emblemScale = Math.min((b.width * unit) / needW, b.height * unit);
    emblemX = (b.left + b.width / 2 - rect.left - width / 2) * unit;
    emblemY = (height / 2 - (b.top + b.height / 2 - rect.top)) * unit;
    emblem.scale.setScalar(emblemScale);
    glow.scale.set(emblemScale * 5.4, emblemScale * 5.4, 1);
    planeFit(smokeBack, smokeBack.position.z);
    planeFit(smokeFront, smokeFront.position.z);
    embers.material.uniforms.uPR.value = renderer.getPixelRatio();
    embers.material.uniforms.uSize.value = (portrait ? 30 : 26) * (height / 800 + 0.4);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  if (box) ro.observe(box);

  // Input: pointer on desktop, tilt on phones ---------------------------------
  const target = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    target.x = (e.clientX / innerWidth) * 2 - 1;
    target.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  let base = null;
  const onTilt = (e) => {
    if (e.gamma == null || e.beta == null) return;
    if (!base) base = { b: e.beta, g: e.gamma };
    target.x = MathUtils.clamp((e.gamma - base.g) / 25, -1, 1);
    target.y = MathUtils.clamp((e.beta - base.b) / 25, -1, 1);
  };
  if ('DeviceOrientationEvent' in window) {
    const D = window.DeviceOrientationEvent;
    if (typeof D.requestPermission === 'function') {
      const ask = () => {
        D.requestPermission().then((s) => { if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => {});
      };
      canvas.closest('.hero')?.addEventListener('click', ask, { once: true });
    } else if (coarse) {
      addEventListener('deviceorientation', onTilt);
    }
  }

  // Loop -------------------------------------------------------------------
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(canvas);
  let last = performance.now();
  // Seconds of animation actually drawn. The intro starts on the first frame that is shown,
  // so a slow first frame (shader compile on a laptop GPU, a background tab) can't skip it.
  let elapsed = 0;
  let frames = 0, slowFrames = 0, degraded = false, ready = false;
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  let progress = 0;
  // Reduce motion: play a calm version (short fade-in, slow sway, slowly turning rings)
  // instead of freezing the emblem. Follows the system setting live.
  let calm = reducedMotion;
  const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  calmQuery.addEventListener?.('change', (e) => { calm = e.matches; });

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = ready ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    elapsed += dt;
    const t = elapsed;
    const intro = easeOut(MathUtils.clamp((t - 0.15) / (calm ? 1.1 : 2.4), 0, 1));
    // Scroll progress through the hero: 0 at rest, 1 when the hero has been read and is leaving.
    const p = getProgress ? MathUtils.clamp(getProgress(), 0, 1) : MathUtils.clamp(scrollY / Math.max(1, height), 0, 1);
    const amp = calm ? 0.35 : 1; // how far the emblem sways
    const tm = calm ? t * 0.55 : t; // how fast everything drifts
    const follow = calm ? 0 : 1; // pointer/tilt parallax and the scroll fly-away
    progress += (p - progress) * Math.min(1, dt * 5);
    const sp = follow * progress;
    const eased = sp * sp * (3 - 2 * sp);
    const fade = 1 - MathUtils.smoothstep(sp, 0.45, 1) * 0.88;

    look.x += (target.x - look.x) * Math.min(1, dt * 2.4);
    look.y += (target.y - look.y) * Math.min(1, dt * 2.4);

    // On scroll the emblem turns, comes toward the viewer, then drifts up and away.
    emblem.rotation.y = amp * Math.sin(tm * 0.32) * 0.42 * (1 - eased * 0.6) + follow * look.x * 0.32 + eased * 2.6 + (1 - intro) * (calm ? -0.25 : -0.9);
    emblem.rotation.x = amp * Math.sin(tm * 0.23) * 0.06 + follow * look.y * 0.18 - eased * 0.42;
    emblem.rotation.z = amp * Math.sin(tm * 0.17) * 0.025 + eased * 0.12;
    emblem.position.x = emblemX * (1 - eased * 0.5) + eased * 0.35;
    emblem.position.y = emblemY + amp * Math.sin(tm * 0.6) * 0.06 + eased * eased * 1.9;
    emblem.position.z = eased * 1.7;
    emblem.scale.setScalar(emblemScale * (0.86 + 0.14 * intro));
    rings.rotation.y = tm * 0.12 + eased * 1.4;
    rings.rotation.z = amp * Math.sin(tm * 0.1) * 0.2;

    camera.position.x = look.x * 0.28 * follow;
    camera.position.y = -look.y * 0.18 * follow;
    camera.lookAt(0, 0, 0);

    renderer.toneMappingExposure = (0.05 + exposure * intro) * (0.35 + 0.65 * fade);
    core.intensity = (2 + Math.sin(t * 1.7) * 0.5) * intro * (1 - eased * 0.8);
    if (bloom) bloom.strength = 0.3 * (1 - eased * 0.75);
    glow.material.opacity = (0.78 + Math.sin(t * 1.3) * 0.08) * intro * (1 - eased) * (1 - eased);
    glow.position.x = emblem.position.x;
    glow.position.y = emblem.position.y;
    // Parallax: smoke lags behind the emblem, particles rush past it.
    smokeBack.position.y = eased * 0.7;
    smokeFront.position.y = eased * -0.4;
    embers.position.y = eased * 2.6;
    embers.position.z = eased * 1.2;
    smokeBack.material.uniforms.uTime.value = tm + 10;
    smokeFront.material.uniforms.uTime.value = tm + 40;
    smokeBack.material.uniforms.uIntensity.value = 0.62 * intro * fade;
    smokeFront.material.uniforms.uIntensity.value = 0.26 * intro * (1 - eased);
    embers.material.uniforms.uTime.value = tm + 5;
    embers.material.uniforms.uFade.value = intro * (0.4 + 0.6 * fade);
    embers.rotation.y = look.x * 0.05;

    if (composer) composer.render(); else renderer.render(scene, camera);

    if (!ready) { ready = true; onReady?.(); }
    // Drop quality once if the device is struggling
    if (!degraded && t > 1.5 && t < 8) {
      frames++;
      if (dt > 1 / 38) slowFrames++;
      if (frames > 90 && slowFrames / frames > 0.5) {
        degraded = true;
        composer = null;
        pixelRatio = Math.min(pixelRatio, 1);
        renderer.setPixelRatio(pixelRatio);
        resize();
      }
    }
  }
  // Compile the shaders before the first frame (in parallel where the browser can), so the
  // intro starts smoothly instead of after a long first-frame hitch. Never wait more than 1.5 s.
  const warm = renderer.compileAsync ? renderer.compileAsync(scene, camera).catch(() => {}) : Promise.resolve();
  Promise.race([warm, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    last = performance.now();
    requestAnimationFrame(frame);
  });
  return { renderer };
}
