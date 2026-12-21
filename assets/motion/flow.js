// Flow menu: a liquid glass bead that hangs under the section you are on.
// Inspired by a "flow tab bar" design; rebuilt in SVG (no WebGL, so it never
// competes with the 3D dragon and the AD animation for the graphics card).
// Colours live in assets/motion/flow.css.
(function () {
  const nav = document.querySelector('.site-header .nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  if (!links.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  const ICONS = {
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6"/>',
    journey: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19c4 0 3-7 6-7s2-7 4-7"/>',
    judo: '<circle cx="12" cy="15" r="5"/><path d="M8.5 3l2.5 7.2"/><path d="M15.5 3L13 10.2"/><path d="M10.5 15l1-1v3"/>',
    security: '<path d="M12 3l8 3v6c0 5-3.6 8-8 9-4.4-1-8-4-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    projects: '<path d="M7 8h10a5 5 0 0 1 5 5v.5a3 3 0 0 1-5.2 2L15 13.5H9l-1.8 2a3 3 0 0 1-5.2-2V13a5 5 0 0 1 5-5z"/><path d="M8 10.5v4"/><path d="M6 12.5h4"/><circle cx="16.5" cy="12" r=".6"/>',
    goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
    ideas: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
  };
  const keyOf = (a) => {
    const h = (a.getAttribute('href') || '').replace('#', '');
    return h === 'security' ? 'security' : h;
  };
  const keys = links.map(keyOf);

  // Colours from CSS variables, turned into [r, g, b].
  const probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.append(probe);
  function rgb(v) {
    probe.style.color = v || '#9fb9f5';
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [159, 185, 245];
    return [+m[0], +m[1], +m[2]];
  }
  const css = getComputedStyle(document.documentElement);
  const COL = keys.map((k) => rgb(css.getPropertyValue('--flow-' + k).trim()));
  const glassTop = css.getPropertyValue('--flow-glass-top').trim() || 'rgba(40,62,120,.62)';
  const glassBot = css.getPropertyValue('--flow-glass-bot').trim() || 'rgba(6,12,30,.86)';
  const rimCol = css.getPropertyValue('--flow-rim').trim() || '#c9d8fb';
  probe.remove();

  // ---- Build the SVG -------------------------------------------------------
  const R = 25;                 // bead radius
  const PX = 20;                // glass padding left and right of the links
  const PH = 44;                // glass height
  const M = 60;                 // margin round the drawing
  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('flow');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <filter id="flowGoo" x="-20%" y="-60%" width="140%" height="260%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/>
        <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"/>
      </filter>
      <filter id="flowRim" x="-20%" y="-60%" width="140%" height="260%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/>
        <feColorMatrix in="b" mode="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 22 -10" result="g"/>
        <feMorphology in="g" operator="erode" radius="1.1" result="e"/>
        <feComposite in="g" in2="e" operator="out"/>
      </filter>
      <linearGradient id="flowGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${glassTop}"/>
        <stop offset="1" stop-color="${glassBot}"/>
      </linearGradient>
      <linearGradient id="flowRimFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/>
        <stop offset=".55" stop-color="#fff" stop-opacity=".35"/>
        <stop offset="1" stop-color="#fff" stop-opacity=".55"/>
      </linearGradient>
      <radialGradient id="flowLight"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="flowHalo"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="flowSweep" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <filter id="flowEdge" x="-20%" y="-60%" width="140%" height="260%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" mode="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" result="g"/>
        <feMorphology in="g" operator="erode" radius="1.1" result="e"/>
        <feComposite in="g" in2="e" operator="out"/>
      </filter>
      <g id="flowShape"><rect class="fp" fill="#fff"/><g filter="url(#flowGoo)" fill="#fff"><rect class="fs"/><ellipse class="ff"/><ellipse class="fb"/></g></g>
      <mask id="flowMask" maskUnits="userSpaceOnUse"><use href="#flowShape"/></mask>
      <mask id="flowRimMask" maskUnits="userSpaceOnUse"><rect class="fm" fill="url(#flowRimFade)"/></mask>
    </defs>
    <circle class="fhalo" fill="url(#flowHalo)"/>
    <g mask="url(#flowMask)">
      <rect class="fglass" fill="url(#flowGlass)"/>
      <circle class="flight" fill="url(#flowLight)"/>
      <rect class="fsweep" fill="url(#flowSweep)"/>
    </g>
    <g mask="url(#flowRimMask)" opacity=".6"><g filter="url(#flowEdge)"><use href="#flowShape"/></g></g>
    <circle class="fring" fill="none" stroke-width="1.4"/>`;
  nav.prepend(svg);
  nav.classList.add('has-flow');
  const $ = (s) => svg.querySelector(s);
  const pill = $('.fp'), strip = $('.fs'), foot = $('.ff'), bead = $('.fb'), glass = $('.fglass'), light = $('.flight'), halo = $('.fhalo');
  const sweep = $('.fsweep'), ring = $('.fring'), rimMaskRect = $('.fm');

  const icon = document.createElement('div');
  icon.className = 'flow-icon';
  icon.setAttribute('aria-hidden', 'true');
  nav.append(icon);
  function setIcon(i) {
    const k = keys[i];
    icon.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[k] || ICONS.about}</svg>`;
    icon.querySelectorAll('path,circle').forEach((p) => p.setAttribute('pathLength', '1'));
  }

  // ---- Layout --------------------------------------------------------------
  let W = 0, H = 0, ox = 0, oy = 0, pillTop = 0, pillBot = 0, centers = [];
  function layout() {
    const w = nav.offsetWidth, h = nav.offsetHeight;
    if (!w) return;
    pillTop = h / 2 - PH / 2; pillBot = pillTop + PH;
    ox = PX + M; oy = -(pillTop - M);
    W = w + 2 * (PX + M); H = PH + 2 * M + 2 * R + 10;
    Object.assign(svg.style, { left: -ox + 'px', top: (pillTop - M) + 'px', width: W + 'px', height: H + 'px' });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const py = pillTop + oy;
    for (const el of [pill]) { el.setAttribute('x', M); el.setAttribute('y', py); el.setAttribute('width', w + 2 * PX); el.setAttribute('height', PH); el.setAttribute('rx', PH / 2); }
    // the melting part only uses the straight middle of the bar, so the round ends stay clean
    strip.setAttribute('x', M + PH / 2 + 4); strip.setAttribute('y', py + PH * 0.3);
    strip.setAttribute('width', Math.max(0, w + 2 * PX - PH - 8)); strip.setAttribute('height', PH * 0.7 - 2);
    for (const el of [glass, rimMaskRect]) { el.setAttribute('x', 0); el.setAttribute('y', 0); el.setAttribute('width', W); el.setAttribute('height', H); }
    rimMaskRect.setAttribute('y', py - 2); rimMaskRect.setAttribute('height', PH + 2 * R + 14);
    sweep.setAttribute('y', py - 4); sweep.setAttribute('height', PH + 2 * R + 14); sweep.setAttribute('width', 120);
    centers = links.map((a) => a.offsetLeft + a.offsetWidth / 2);
    draw(performance.now());
  }

  // ---- State and motion ----------------------------------------------------
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let cur = -1;            // tab the bead is at (or heading to)
  let x = 0;               // bead x, in nav coordinates
  let depth = 0;           // 0 = sunk in the glass, 1 = hanging out fully
  let col = [159, 185, 245];
  let move = null;         // { t0, D, x0, x1, c0, c1, d0, show }
  let land = -1e9;         // when the bead last landed
  let raf = 0;

  function go(i) {
    if (i === cur && move) return;
    const now = performance.now();
    const x1 = i >= 0 ? centers[i] : x;
    const dist = Math.abs(x1 - x);
    const c1 = i >= 0 ? COL[i] : col;
    if (reduce) { cur = i; x = x1; col = c1; depth = i >= 0 ? 1 : 0; if (i >= 0) setIcon(i); land = now; draw(now); return; }
    const D = i < 0 ? 450 : cur < 0 ? 650 : 700 + 300 * clamp(dist / 420, 0, 1);
    move = { t0: now, D, x0: cur < 0 ? x1 : x, x1, c0: col.slice(), c1, d0: depth, from: cur, to: i, swapped: false };
    if (cur < 0 && i >= 0) { x = x1; setIcon(i); move.swapped = true; }
    cur = i;
    kick();
  }

  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    const busy = step(now);
    draw(now);
    if (busy || now - land < 1400) kick();
  }

  // Bounce for landing: overshoot then settle.
  function back(t) { const s = 1.9; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); }

  function step(now) {
    if (!move) return false;
    const p = clamp((now - move.t0) / move.D, 0, 1);
    const m = move;
    if (m.to < 0) {                     // just sink away
      depth = m.d0 * (1 - ease(p));
    } else if (m.from < 0) {            // appear from the glass
      depth = back(p);
    } else {
      // sink 0..0.25, travel 0.15..0.85, rise 0.72..1
      const sink = clamp(p / 0.25, 0, 1), rise = clamp((p - 0.72) / 0.28, 0, 1);
      depth = rise > 0 ? 0.12 + 0.88 * back(rise) : m.d0 + (0.12 - m.d0) * ease(sink);
      const tp = ease(clamp((p - 0.15) / 0.7, 0, 1));
      x = m.x0 + (m.x1 - m.x0) * tp;
      col = m.c0.map((c, k) => c + (m.c1[k] - c) * tp);
      if (!m.swapped && p > 0.55) { setIcon(m.to); m.swapped = true; }
    }
    if (m.to >= 0 && m.from < 0) col = m.c1;
    if (p >= 1) { move = null; if (m.to >= 0) land = now; return false; }
    return true;
  }

  function draw(now) {
    if (!W) return;
    const bx = x + ox, by0 = pillBot + oy;
    const d = Math.max(0, depth);
    const travel = move && move.from >= 0 && move.to >= 0 ? Math.sin(Math.PI * clamp(((now - move.t0) / move.D - 0.15) / 0.7, 0, 1)) : 0;
    const cy = by0 - R * 0.35 + d * (R * 0.85);
    const ry = R * (0.55 + 0.45 * Math.min(1, d));
    const rx = ry * (1 + 0.9 * travel);
    bead.setAttribute('cx', bx); bead.setAttribute('cy', cy);
    bead.setAttribute('rx', d <= 0.001 ? 0 : rx); bead.setAttribute('ry', d <= 0.001 ? 0 : ry);
    // wide shoulder where the bead melts into the bar
    const k = Math.min(1, d);
    // keep the shoulder on the straight part of the bar, so the round ends stay clean
    const fr = R * (1.25 + 1.05 * k) * (1 + 0.5 * travel);
    const L = M + PH / 2 + 4, Rt = W - M - PH / 2 - 4;
    const fa = Math.min(bx - R * 0.6, Math.max(L, bx - fr)), fb = Math.max(bx + R * 0.6, Math.min(Rt, bx + fr));
    foot.setAttribute('cx', (fa + fb) / 2); foot.setAttribute('cy', by0 - 4);
    foot.setAttribute('rx', k <= 0.001 ? 0 : (fb - fa) / 2); foot.setAttribute('ry', k <= 0.001 ? 0 : 6 + 9 * k);
    const c = `rgb(${col.map((v) => Math.round(v)).join(',')})`;
    const vis = cur >= 0 ? Math.min(1, d * 1.4) : Math.min(1, d);
    light.setAttribute('cx', bx); light.setAttribute('cy', cy - 2); light.setAttribute('r', R * 1.7);
    light.style.opacity = (0.35 + 0.5 * vis).toFixed(3);
    lightStops(c);
    halo.setAttribute('cx', bx); halo.setAttribute('cy', cy + 6); halo.setAttribute('r', 70);
    halo.style.opacity = (0.55 * vis).toFixed(3);
    // landing ring and light sweep
    const since = (now - land) / 1000;
    if (since >= 0 && since < 0.8 && cur >= 0) {
      const k = since / 0.8;
      ring.setAttribute('cx', bx); ring.setAttribute('cy', cy); ring.setAttribute('r', R + 22 * ease(k));
      ring.setAttribute('stroke', c); ring.style.opacity = (0.55 * (1 - k)).toFixed(3);
    } else ring.style.opacity = 0;
    if (since >= 0.1 && since < 1.3) {
      const k = (since - 0.1) / 1.2;
      sweep.setAttribute('x', M - 120 + (W - 2 * M + 240) * ease(k));
      sweep.style.opacity = Math.sin(Math.PI * k).toFixed(3);
    } else sweep.style.opacity = 0;
    // icon rides inside the bead; strokes redraw as it surfaces
    const iconScale = 0.6 + 0.5 * Math.min(1, d);
    icon.style.transform = `translate3d(${x}px, ${cy - oy}px, 0) scale(${iconScale.toFixed(3)})`;
    icon.style.opacity = cur >= 0 ? clamp((d - 0.55) / 0.35, 0, 1).toFixed(3) : 0;
    const draw01 = move && move.to >= 0 ? clamp(((now - move.t0) / move.D - 0.6) / 0.4, 0, 1) : 1;
    icon.querySelectorAll('path,circle').forEach((p) => { p.style.strokeDashoffset = (1 - ease(draw01)).toFixed(3); });
    // links the bead passes under lift a little
    links.forEach((a, k) => {
      const near = travel > 0 ? Math.max(0, 1 - Math.abs(centers[k] - x) / 46) * travel : 0;
      a.style.translate = near > 0.01 ? `0 ${(-3 * near).toFixed(2)}px` : '';
    });
  }
  let lastC = '';
  function lightStops(c) {
    if (c === lastC) return;
    lastC = c;
    svg.querySelectorAll('#flowLight stop, #flowHalo stop').forEach((s) => s.setAttribute('stop-color', c));
  }

  // ---- Follow the active section (set by the page's own scroll tracking) ----
  function activeIndex() { return links.findIndex((a) => a.classList.contains('is-active')); }
  const mo = new MutationObserver(() => { const i = activeIndex(); if (i !== cur) go(i); });
  links.forEach((a) => mo.observe(a, { attributes: true, attributeFilter: ['class'] }));

  layout();
  const i0 = activeIndex();
  if (i0 >= 0) { cur = -1; go(i0); }
  function relayout() { layout(); if (cur >= 0 && !move) { x = centers[cur]; draw(performance.now()); } }
  addEventListener('resize', relayout);
  if (window.ResizeObserver) { const ro = new ResizeObserver(relayout); ro.observe(nav); links.forEach((a) => ro.observe(a)); }
  addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); if (cur >= 0 && !move) { x = centers[cur]; draw(performance.now()); } });
})();
