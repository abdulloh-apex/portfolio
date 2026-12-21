// A blue dragon that keeps flying around the page and plays with the pointer. Plain canvas, no dependencies.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';
  document.body.append(cv);
  const x = cv.getContext('2d');
  const small = () => innerWidth < 760;
  let W, H, dpr, S;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.6); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; S = small() ? .62 : 1; };
  size(); addEventListener('resize', size);

  const N = 48, GAP = 9;
  const seg = Array.from({ length: N }, (_, i) => ({ x: -60 - i * GAP, y: H * .3, a: 0 }));
  const head = seg[0];
  let vx = 2.2, vy = 0, t = 0, mouse = null, lastMove = -1e9, loop = 0;
  const trail = [];
  addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  addEventListener('pointerdown', (e) => { mouse = { x: e.clientX, y: e.clientY }; lastMove = performance.now();
    if (Math.hypot(e.clientX - head.x, e.clientY - head.y) < 140 * S) loop = 70; });

  const width = (i) => { const u = i / (N - 1); const w = u < .08 ? 10 + u * 40 : 11.5 * Math.sin(Math.PI * Math.min(1, (u - .02) * 1.15)) + 1.2; return Math.max(1.2, w) * S; };

  function step(now) {
    t += 1;
    // where to fly: chase the pointer (and circle it) while it is active, otherwise wander the screen
    let tx, ty;
    const active = mouse && now - lastMove < 2600;
    if (active) { const r = 70 * S, k = t * .045; tx = mouse.x + Math.cos(k) * r; ty = mouse.y + Math.sin(k * 1.3) * r * .7; }
    else { tx = W * (.5 + .4 * Math.sin(t * .0047) + .06 * Math.sin(t * .019)); ty = H * (.5 + .34 * Math.sin(t * .0069 + 1.2) + .05 * Math.cos(t * .023)); }
    const sp = (active ? 4.6 : 2.6) * S;
    let dx = tx - head.x, dy = ty - head.y; const d = Math.hypot(dx, dy) || 1;
    vx += (dx / d * sp - vx) * .045; vy += (dy / d * sp - vy) * .045;
    if (loop > 0) { const ang = Math.atan2(vy, vx) + .16; const m = Math.hypot(vx, vy) + .15; vx = Math.cos(ang) * m; vy = Math.sin(ang) * m; loop--; }
    // gentle swim wave
    const n = Math.hypot(vx, vy) || 1, wav = Math.sin(t * .07) * 3.2 * S;
    head.x += vx + (-vy / n) * wav; head.y += vy + (vx / n) * wav;
    head.a = Math.atan2(vy, vx);
    for (let i = 1; i < N; i++) { const p = seg[i - 1], s = seg[i]; const ax = s.x - p.x, ay = s.y - p.y, l = Math.hypot(ax, ay) || 1; const g = GAP * S;
      s.x = p.x + ax / l * g; s.y = p.y + ay / l * g; s.a = Math.atan2(p.y - s.y, p.x - s.x); }
    if (t % 2 === 0) trail.push({ x: seg[N - 1].x, y: seg[N - 1].y, l: 1 });
    for (const p of trail) { p.l -= .025; p.y -= .3; }
    while (trail.length && trail[0].l <= 0) trail.shift();
  }

  const side = (i, k) => { const s = seg[i], w = width(i) * k; return [s.x + Math.cos(s.a + Math.PI / 2) * w, s.y + Math.sin(s.a + Math.PI / 2) * w]; };

  function leg(i, flip, ph) {
    const s = seg[i], w = width(i), sw = Math.sin(t * .18 + ph) * .6;
    const ba = s.a + (Math.PI / 2) * flip, bx = s.x + Math.cos(ba) * w * .8, by = s.y + Math.sin(ba) * w * .8;
    const ka = s.a + Math.PI + flip * (1.1 + sw * .4), kx = bx + Math.cos(ka) * 20 * S, ky = by + Math.sin(ka) * 20 * S;
    const fa = ka - flip * .8, fx = kx + Math.cos(fa) * 13 * S, fy = ky + Math.sin(fa) * 13 * S;
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#2f6fe8'; x.lineWidth = 4.6 * S;
    x.beginPath(); x.moveTo(bx, by); x.lineTo(kx, ky); x.lineTo(fx, fy); x.stroke();
    x.strokeStyle = '#cfe3ff'; x.lineWidth = 1.2 * S;
    for (const c of [-.5, 0, .5]) { x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + Math.cos(fa + c) * 5 * S, fy + Math.sin(fa + c) * 5 * S); x.stroke(); }
  }

  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    // sparkle trail from the tail
    for (const p of trail) { x.fillStyle = `rgba(150,200,255,${p.l * .7})`; x.beginPath(); x.arc(p.x, p.y, 1.6 * S * p.l + .4, 0, 7); x.fill(); }
    // legs under the body
    // body outline
    const L = [], R = [];
    for (let i = 0; i < N; i++) { L.push(side(i, 1)); R.push(side(i, -1)); }
    const g = x.createLinearGradient(seg[0].x, seg[0].y, seg[N - 1].x, seg[N - 1].y);
    g.addColorStop(0, '#3b82f6'); g.addColorStop(.45, '#1d4ed8'); g.addColorStop(1, '#0ea5e9');
    x.save(); x.shadowColor = 'rgba(59,130,246,.75)'; x.shadowBlur = 22 * S;
    x.beginPath(); x.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < N; i++) x.lineTo(L[i][0], L[i][1]);
    for (let i = N - 1; i >= 0; i--) x.lineTo(R[i][0], R[i][1]);
    x.closePath(); x.fillStyle = g; x.fill(); x.restore();
    // pale belly stripe
    x.strokeStyle = 'rgba(191,219,254,.55)'; x.lineWidth = 2.2 * S; x.beginPath();
    for (let i = 2; i < N - 4; i++) { const p = side(i, -.45); i === 2 ? x.moveTo(p[0], p[1]) : x.lineTo(p[0], p[1]); } x.stroke();
    // scales
    x.strokeStyle = 'rgba(147,197,253,.35)'; x.lineWidth = 1 * S;
    for (let i = 3; i < N - 3; i += 2) { const s = seg[i], w = width(i) * .55; x.beginPath(); x.arc(s.x, s.y, w, s.a + Math.PI * .6, s.a + Math.PI * 1.4); x.stroke(); }
    // back spines and flame-like mane near the neck
    for (let i = 2; i < N - 2; i += 2) { const s = seg[i], w = width(i), a = s.a - Math.PI / 2, h = (i < 9 ? 11 : 7) * S * (1 - i / N) + 2 * S;
      const bx = s.x + Math.cos(a) * w, by = s.y + Math.sin(a) * w, wob = Math.sin(t * .2 + i) * .25;
      x.fillStyle = i < 9 ? 'rgba(125,211,252,.9)' : 'rgba(96,165,250,.85)';
      x.beginPath(); x.moveTo(bx + Math.cos(s.a) * 3 * S, by + Math.sin(s.a) * 3 * S);
      x.lineTo(bx + Math.cos(a + wob - .5) * h, by + Math.sin(a + wob - .5) * h);
      x.lineTo(bx - Math.cos(s.a) * 4 * S, by - Math.sin(s.a) * 4 * S); x.fill(); }
    // tail fin
    { const s = seg[N - 1], a = s.a + Math.PI; x.fillStyle = 'rgba(125,211,252,.85)';
      x.beginPath(); x.moveTo(s.x, s.y); x.quadraticCurveTo(s.x + Math.cos(a + .9) * 20 * S, s.y + Math.sin(a + .9) * 20 * S, s.x + Math.cos(a) * 26 * S, s.y + Math.sin(a) * 26 * S);
      x.quadraticCurveTo(s.x + Math.cos(a - .9) * 20 * S, s.y + Math.sin(a - .9) * 20 * S, s.x, s.y); x.fill(); }
    leg(9, 1, 0); leg(9, -1, Math.PI); leg(27, 1, Math.PI); leg(27, -1, 0);
    // head
    x.save(); x.translate(head.x, head.y); x.rotate(head.a); x.scale(S * 1.45, S * 1.45);
    // whiskers
    x.strokeStyle = 'rgba(186,230,253,.8)'; x.lineWidth = 1.1;
    for (const f of [1, -1]) { x.beginPath(); x.moveTo(14, 4 * f);
      x.bezierCurveTo(4, 18 * f + Math.sin(t * .1) * 6, -22, 14 * f + Math.cos(t * .08) * 8, -40, 22 * f + Math.sin(t * .09 + f) * 10); x.stroke(); }
    // horns
    x.fillStyle = '#e0f2fe';
    for (const f of [1, -1]) { x.beginPath(); x.moveTo(-4, 5 * f); x.quadraticCurveTo(-16, 14 * f, -26, 12 * f); x.quadraticCurveTo(-14, 8 * f, -2, 2 * f); x.fill(); }
    // skull and snout
    const hg = x.createLinearGradient(-10, 0, 26, 0); hg.addColorStop(0, '#1d4ed8'); hg.addColorStop(1, '#60a5fa');
    x.fillStyle = hg; x.shadowColor = 'rgba(59,130,246,.9)'; x.shadowBlur = 16;
    x.beginPath(); x.moveTo(-10, -10); x.quadraticCurveTo(6, -13, 14, -7); x.lineTo(27, -4); x.quadraticCurveTo(31, 0, 27, 3);
    const jaw = 4 + Math.max(0, Math.sin(t * .05)) * 3; x.lineTo(16, jaw); x.lineTo(22, jaw + 3); x.quadraticCurveTo(6, 13, -10, 10); x.closePath(); x.fill(); x.shadowBlur = 0;
    // brow, eye and nostril
    x.strokeStyle = 'rgba(224,242,254,.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-2, -9); x.quadraticCurveTo(7, -12, 13, -6); x.stroke();
    x.fillStyle = '#fef9c3'; x.shadowColor = '#fde68a'; x.shadowBlur = 10; x.beginPath(); x.ellipse(6, -5, 3, 1.8, -.2, 0, 7); x.fill(); x.shadowBlur = 0;
    x.fillStyle = '#0b1220'; x.beginPath(); x.ellipse(6.6, -5, .9, 1.6, 0, 0, 7); x.fill();
    x.fillStyle = '#0b1220'; x.beginPath(); x.arc(25, -2, 1, 0, 7); x.fill();
    x.restore();
  }

  let vis = !document.hidden; document.addEventListener('visibilitychange', () => (vis = !document.hidden));
  const frame = (now) => { requestAnimationFrame(frame); if (!vis) return; step(now); draw(); };
  requestAnimationFrame(frame);
})();
