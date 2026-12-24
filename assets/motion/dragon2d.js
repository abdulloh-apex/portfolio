// Backup dragon for computers that can't run the 3D one next to the AD emblem (no second WebGL
// context, weak graphics, or reduce-motion turned on). It draws frames rendered from the same
// "Demon Dragon Full Texture" model by endlessvoidmc (CC BY 4.0, recoloured blue) on a plain 2D canvas,
// with the same moves: cruise, circle, dive, swoop past, hover, and hover with blue fire.
import { clear, layer } from './air.js';
const log = (m) => window.__dragonLog?.(m);

export async function start2d({ calm = false } = {}) {
  const base = new URL('.', import.meta.url).href;
  let meta;
  try { meta = await (await fetch(base + 'dragon-sheet.json')).json(); }
  catch (e) { log('2D: could not load the frame list: ' + e.message); return; }
  const sheet = new Image(); sheet.decoding = 'async'; sheet.src = base + 'dragon-sheet.webp';
  try { await sheet.decode(); } catch (e) { log('2D: could not load the dragon picture'); return; }
  log('2D dragon running' + (calm ? ' (calm, because reduce motion is on)' : ''));

  const cv = document.createElement('canvas');
  cv.className = 'dragon'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;transition:opacity .35s';
  document.body.append(cv);
  const g = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; };
  size(); addEventListener('resize', size);
  const targetPx = () => (W < 760 ? 200 : 400);

  // soft sprites drawn once
  const dot = (r, stops) => { const c = document.createElement('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d'), gr = x.createRadialGradient(r, r, 0, r, r, r); for (const [o, s] of stops) gr.addColorStop(o, s); x.fillStyle = gr; x.fillRect(0, 0, r * 2, r * 2); return c; };
  const flame = dot(32, [[0, 'rgba(235,245,255,1)'], [0.25, 'rgba(120,180,255,0.85)'], [1, 'rgba(0,0,0,0)']]);
  const glowS = dot(128, [[0, 'rgba(90,150,255,0.42)'], [0.4, 'rgba(40,90,220,0.13)'], [1, 'rgba(0,0,0,0)']]);
  const mistS = dot(128, [[0, 'rgba(160,190,255,0.07)'], [1, 'rgba(160,190,255,0)']]);

  const parts = []; // {x,y,vx,vy,life,max,size,kind}
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pos = { x: -300, y: H * 0.35 }, vel = { x: 3, y: 0 }, anchor = { x: 0, y: 0 };
  let mode = 'cruise', timer = 0, phase = 0, last = '', face = 1, t = 0, flap = 0, ang = 0, jaw = 0;
  const MODES = ['cruise', 'circle', 'dive', 'breath', 'rest', 'swoop'];
  const next = (forced) => {
    let m = forced; if (!m) do { m = MODES[(Math.random() * MODES.length) | 0]; } while (m === last);
    last = m; mode = m; phase = 0;
    if (m === 'cruise') timer = rnd(8, 12);
    if (m === 'circle') { timer = rnd(6, 9); anchor.x = rnd(0.3, 0.7) * W; anchor.y = rnd(0.35, 0.65) * H; }
    if (m === 'dive') { timer = 12; anchor.x = rnd(0.2, 0.8) * W; anchor.y = 0.08 * H; }
    if (m === 'breath') { timer = 10; anchor.x = rnd(0.25, 0.75) * W; anchor.y = rnd(0.3, 0.6) * H; }
    if (m === 'rest') { timer = rnd(5, 7); anchor.x = rnd(0.2, 0.8) * W; anchor.y = rnd(0.3, 0.6) * H; }
    if (m === 'swoop') { timer = 11; face = pos.x < W / 2 ? -1 : 1; anchor.x = face < 0 ? -0.35 * W : 1.35 * W; anchor.y = rnd(0.3, 0.6) * H; }
  };
  next();
  const steer = (tx, ty, speed, ease, k) => {
    [tx, ty] = clear(tx, ty, targetPx());
    if (calm) speed *= 0.5;
    const dx = tx - pos.x, dy = ty - pos.y, d = Math.hypot(dx, dy) || 1, s = Math.min(speed, d * 0.05 + 0.4);
    vel.x += ((dx / d) * s - vel.x) * ease * k; vel.y += ((dy / d) * s - vel.y) * ease * k; return d;
  };

  let mouse = null, lastMove = -1e9;
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  addEventListener('pointerdown', (e) => {
    mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now();
    if (mode !== 'breath' && Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < targetPx() * 0.6) { next('breath'); anchor.x = pos.x; anchor.y = pos.y; }
  });

  let prev = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    if (document.hidden) return;
    const k = dt * 60; t += dt; timer -= dt;
    const active = !calm && mouse && now - lastMove < 2600 && mode !== 'breath';
    let hovering = false;
    if (active) { const a = t * 1.9, r = targetPx() * 0.6; steer(mouse.x + Math.cos(a) * r, mouse.y + Math.sin(a * 1.3) * r * 0.5, 6.5, 0.05, k); }
    else if (mode === 'cruise') steer(W * (0.5 + 0.38 * Math.sin(t * 0.25) + 0.06 * Math.sin(t * 1.1)), H * (0.48 + 0.28 * Math.sin(t * 0.37 + 1.2)), 3.2, 0.03, k);
    else if (mode === 'circle') { const a = t * 1.1, r = Math.min(W, H) * 0.24; steer(anchor.x + Math.cos(a) * r, anchor.y + Math.sin(a) * r * 0.55, 4.2, 0.045, k); }
    else if (mode === 'dive') {
      if (phase === 0 && steer(anchor.x, anchor.y, 4.5, 0.04, k) < 70) { phase = 1; anchor.x = W - anchor.x; anchor.y = H * 1.05; }
      else if (phase === 1 && steer(anchor.x, anchor.y, 12, 0.06, k) < 140) { phase = 2; anchor.x = anchor.x < W / 2 ? W * 0.15 : W * 0.85; anchor.y = H * 0.4; }
      else if (phase === 2 && steer(anchor.x, anchor.y, 5, 0.04, k) < 90) timer = 0;
    } else if (mode === 'swoop') {
      if (phase === 0 && steer(anchor.x, anchor.y, 7, 0.04, k) < 90) {
        phase = 1; pos.x = face < 0 ? 1.3 * W : -0.3 * W; pos.y = rnd(0.25, 0.65) * H; vel.x = face < 0 ? -9 : 9; vel.y = 0;
        anchor.x = face < 0 ? -0.4 * W : 1.4 * W; anchor.y = pos.y + rnd(-0.12, 0.12) * H;
      } else if (phase === 1 && steer(anchor.x, anchor.y, 10, 0.03, k) < 160) next('cruise');
    } else {
      const d = steer(anchor.x, anchor.y + Math.sin(t * 1.6) * 10, 3.5, 0.05, k);
      if (d < 80) { hovering = true; vel.x *= Math.pow(0.9, k); vel.y *= Math.pow(0.9, k); }
      if (mode === 'breath' && hovering) { phase += dt; if (phase > 5) timer = 0; }
    }
    const roaring = mode === 'breath' && hovering && phase > 0.7 && phase < 4.1;
    const firing = mode === 'breath' && hovering && phase > 1.15 && phase < 3.9;
    jaw += ((roaring ? 1 : 0) - jaw) * Math.min(1, 0.15 * k);
    if (timer <= 0 && !active) next();
    pos.x += vel.x * k; pos.y += vel.y * k;
    layer(cv, pos.x, pos.y, targetPx());

    const sp = Math.hypot(vel.x, vel.y);
    if (hovering) face = pos.x < W / 2 ? 1 : -1; else if (sp > 0.6) face = vel.x >= 0 ? 1 : -1;
    const want = hovering || sp < 0.6 ? 0 : Math.max(-0.6, Math.min(0.6, Math.atan2(vel.y, Math.abs(vel.x))));
    ang += (want - ang) * Math.min(1, 0.08 * k);
    flap = (flap + dt * (active ? 1.25 : calm ? 0.45 : 0.65)) % 1;

    // draw
    const cw = meta.cw, ch = meta.ch, n = meta.frames, s = (targetPx() * 1.15) / cw;
    const f0 = ((Math.floor(flap * n) % n) + n) % n || 0, fi = f0 + (jaw > 0.5 && meta.mouth[f0 + n] ? n : 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const px = targetPx();
    g.globalCompositeOperation = 'lighter';
    const gs = px * (1.5 + 0.12 * Math.sin(t * 1.3)) * (firing ? 1.25 : 1);
    g.drawImage(glowS, pos.x - gs, pos.y - gs, gs * 2, gs * 2);
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) { const ms = px * (0.9 + 0.2 * i); g.drawImage(mistS, pos.x - ms + Math.sin(t * 0.3 + i) * px * 0.3, pos.y - ms * 0.6 + Math.cos(t * 0.27 + i * 2) * px * 0.12, ms * 2, ms * 1.2); }

    g.save(); g.translate(pos.x, pos.y); g.rotate(face > 0 ? ang : -ang); g.scale(face * s, s);
    g.drawImage(sheet, (fi % meta.cols) * cw, Math.floor(fi / meta.cols) * ch, cw, ch, -cw / 2, -ch / 2, cw, ch);
    g.restore();

    // the mouth in screen space, from the frame's own mouth point
    const m = meta.mouth[fi] || [cw / 2, ch / 2];
    let mx = (m[0] - cw / 2) * s * face, my = (m[1] - ch / 2) * s;
    const ca = Math.cos(face > 0 ? ang : -ang), sa = Math.sin(face > 0 ? ang : -ang);
    const mouthX = pos.x + mx * ca - my * sa, mouthY = pos.y + mx * sa + my * ca;
    if (firing && !calm) for (let i = 0; i < 4; i++) parts.push({ x: mouthX, y: mouthY, vx: face * rnd(380, 560) * px / 400, vy: rnd(-40, 110) * px / 400, life: rnd(0.5, 0.85), max: 0.85, size: px * 0.09, kind: 0 });
    if (Math.random() < 0.5 * k) parts.push({ x: pos.x + rnd(-0.3, 0.3) * px, y: pos.y + rnd(-0.15, 0.15) * px, vx: rnd(-20, 20), vy: -rnd(10, 30), life: rnd(1.2, 2.2), max: 2.2, size: px * 0.025, kind: 1 });
    g.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      const drag = Math.pow(p.kind ? 0.985 : 0.975, k); p.vx *= drag; p.vy = p.vy * drag - (p.kind ? 4 : 60) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.life / p.max * 1.5), r = p.size * (p.kind ? 1 : 1 + (1 - p.life / p.max) * 1.4);
      g.globalAlpha = a; g.drawImage(flame, p.x - r, p.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  requestAnimationFrame(frame);
}
