// Extra motion layer for the portfolio. Plain JS, no dependencies.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = 'assets/img/games/';

  /* 1. Moving background pictures behind each section */
  const BG = { about: ['rift', 'dash'], journey: ['kart', 'obby'], judo: ['judo', 'judo'], projects: ['mystery', 'pool'], goals: ['obby', 'chess'], connect: ['cards', 'word'] };
  for (const [id, imgs] of Object.entries(BG)) {
    const sec = document.getElementById(id); if (!sec) continue;
    const bg = document.createElement('div'); bg.className = 'mx-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = imgs.map((n) => `<i style="background-image:url('${G}${n}.webp')"></i>`).join('') + '<b></b><b></b>';
    sec.prepend(bg);
  }

  /* 2. Marquee bands between sections */
  const band = (before, words, rev) => {
    const at = document.getElementById(before); if (!at) return;
    const m = document.createElement('div'); m.className = 'mx-marquee' + (rev ? ' rev' : ''); m.setAttribute('aria-hidden', 'true');
    const row = words.map((w, i) => (i % 2 ? `<em>${w}</em>` : w)).map((w) => `<span>${w}</span>`).join('');
    m.innerHTML = `<div>${row}${row}</div>`; at.before(m);
  };
  band('projects', ['AD Games', 'Rift Rush', 'Block Burst', 'Gem Merge', 'Sky Stack', 'Crown Chess', 'Judo Clash', 'Rift Kart', 'Sky Rift Obby', 'Shadow Manor', 'Crown Pool', 'Crown Dash'], false);
  band('goals', ['Cyber security', 'Judo', 'Building games', 'Improving my English', 'Uzbekistan to the US', 'Always learning'], true);

  /* Credit for the 3D dragon model */
  const foot = document.querySelector('footer, [role="contentinfo"]');
  if (foot) { const c = document.createElement('p'); c.className = 'mx-credit'; c.innerHTML = 'Dragon model: <a href="https://sketchfab.com/3d-models/demon-dragon-full-texture-19035a72cdcb4abfa2c161de32823e6b" target="_blank" rel="noopener">Demon Dragon Full Texture</a> by endlessvoidmc, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, recoloured blue.'; foot.append(c); }

  /* 3. Scroll progress bar */
  const bar = document.createElement('div'); bar.className = 'mx-progress'; document.body.append(bar);
  const onScroll = () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (reduced) return;

  /* 4. Parallax: background pictures move slower than the page */
  const bgs = $$('.mx-bg');
  const para = () => { const vh = innerHeight; for (const b of bgs) { const r = b.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue; const p = (r.top + r.height / 2 - vh / 2) / vh; b.style.translate = `0 ${p * -60}px`; } };
  addEventListener('scroll', () => requestAnimationFrame(para), { passive: true }); para();

  /* 5. Star field behind everything */
  const sc = document.createElement('canvas'); sc.className = 'mx-stars'; sc.setAttribute('aria-hidden', 'true'); document.body.prepend(sc);
  const sx = sc.getContext('2d'); let W, H, stars = [], scrollY0 = scrollY;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { W = sc.width = innerWidth * dpr; H = sc.height = innerHeight * dpr; const n = Math.round(innerWidth * innerHeight / 9000);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * .8 + .2, t: Math.random() * 6.28 })); };
  size(); addEventListener('resize', size);
  let shoot = null, last = 0;
  const draw = (now) => { requestAnimationFrame(draw); if (document.hidden || now - last < 33) return; last = now;
    const dy = (scrollY - scrollY0) * dpr; scrollY0 = scrollY; sx.clearRect(0, 0, W, H);
    for (const s of stars) { s.y -= dy * s.z * .25; s.y = ((s.y % H) + H) % H; s.t += .03 * s.z;
      const a = .25 + .55 * s.z * (.6 + .4 * Math.sin(s.t)); sx.fillStyle = `rgba(190,215,255,${a})`; sx.fillRect(s.x, s.y, 1.4 * s.z * dpr, 1.4 * s.z * dpr); }
    if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .7, y: Math.random() * H * .4, l: 0 };
    if (shoot) { shoot.l += 1; const k = shoot.l * 14 * dpr, g = sx.createLinearGradient(shoot.x + k, shoot.y + k * .45, shoot.x + k - 140 * dpr, shoot.y + k * .45 - 63 * dpr);
      g.addColorStop(0, 'rgba(220,235,255,.9)'); g.addColorStop(1, 'rgba(220,235,255,0)'); sx.strokeStyle = g; sx.lineWidth = 1.5 * dpr; sx.beginPath();
      sx.moveTo(shoot.x + k, shoot.y + k * .45); sx.lineTo(shoot.x + k - 140 * dpr, shoot.y + k * .45 - 63 * dpr); sx.stroke(); if (shoot.l > 40) shoot = null; }
  };
  requestAnimationFrame(draw);

  /* 6. Cyber section: falling code and network lines */
  const sec = document.getElementById('security');
  if (sec) { const c = document.createElement('canvas'); c.className = 'mx-code'; c.setAttribute('aria-hidden', 'true'); sec.prepend(c);
    const x = c.getContext('2d'), CH = '01ABCDEF<>/{}#$%&*'; let cw, ch, cols = [], vis = false, lt = 0;
    const rs = () => { cw = c.width = sec.clientWidth * dpr; ch = c.height = sec.clientHeight * dpr; cols = Array.from({ length: Math.ceil(cw / (18 * dpr)) }, () => Math.random() * ch); };
    rs(); new ResizeObserver(rs).observe(sec); new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(sec);
    const tick = (now) => { requestAnimationFrame(tick); if (!vis || now - lt < 50) return; lt = now;
      x.fillStyle = 'rgba(2,5,13,.16)'; x.fillRect(0, 0, cw, ch); x.font = `${13 * dpr}px ui-monospace,monospace`;
      cols.forEach((y, i) => { x.fillStyle = Math.random() < .04 ? '#e8f0ff' : 'rgba(79,134,255,.75)'; x.fillText(CH[(Math.random() * CH.length) | 0], i * 18 * dpr, y);
        cols[i] = y > ch && Math.random() > .97 ? 0 : y + 16 * dpr; }); };
    requestAnimationFrame(tick); }

  /* 7a. Text bounces where it is clicked, in a ripple from the click */
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('h1,h2,h3,p,li,dt,dd,strong,em,figcaption,blockquote');
    if (!el) return;
    let parts = [...el.querySelectorAll('span,div')].filter((n) => !n.children.length && n.textContent.trim() && n.textContent.length <= 24);
    if (parts.length < 2 || parts.length > 160) parts = null;
    if (parts) {
      for (const p of parts) { const r = p.getBoundingClientRect(); const d = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY);
        if (getComputedStyle(p).display === 'inline') p.style.display = 'inline-block';
        p.animate([{ translate: '0 0' }, { translate: '0 -0.42em', offset: .32 }, { translate: '0 0.08em', offset: .66 }, { translate: '0 0' }],
          { duration: 640, delay: Math.min(d * 1.3, 500), easing: 'cubic-bezier(.3,.7,.3,1)', composite: 'add' }); }
    } else {
      el.animate([{ translate: '0 0' }, { translate: '0 -9px', offset: .3 }, { translate: '0 2px', offset: .65 }, { translate: '0 0' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.3,1)', composite: 'add' });
    }
  });


  /* 7c. Apple-style scroll: section titles zoom in, lead lines light up word by word, pictures drift */
  if (!reduced) {
    const heads = $$('.sec-head .h2');
    const leads = $$('.sec-head .lead, .quote').filter((el) => !el.classList.contains('about-lead') && !el.closest('[data-split]'));
    for (const el of leads) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
      const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      for (const n of nodes) {
        const frag = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const w = document.createElement('span'); w.className = 'mx-w'; w.textContent = part; frag.append(w);
        }
        n.replaceWith(frag);
      }
      el.classList.add('mx-lit'); el._w = [...el.querySelectorAll('.mx-w')]; el._lit = -1;
    }
    const pics = $$('.hub-shot img');
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = () => {
      requestAnimationFrame(tick);
      const vh = innerHeight;
      for (const h of heads) {
        const r = h.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) continue;
        const p = ease(clamp((vh * 0.98 - r.top) / (vh * 0.6)));
        const v = (0.84 + 0.16 * p).toFixed(3);
        if (h._s !== v) { h._s = v; h.style.scale = v; h.style.transformOrigin = '0% 100%'; h.style.opacity = (0.2 + 0.8 * p).toFixed(3); }
      }
      for (const el of leads) {
        const r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) continue;
        const n = el._w.length, q = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.32));
        const lit = Math.round(q * (n + 3) * 4) / 4; if (lit === el._lit) continue; el._lit = lit;
        el._w.forEach((w, i) => { w.style.opacity = (0.18 + 0.82 * clamp(lit - i)).toFixed(2); });
      }
      for (const im of pics) {
        const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
        const p = clamp((vh - r.top) / (vh + r.height));
        im.style.scale = '1.1'; im.style.translate = `0 ${((0.5 - p) * 46).toFixed(1)}px`;
      }
    };
    requestAnimationFrame(tick);
  }

  /* 7b. Letters, words, buttons, icons and cards push away from the pointer, then spring back.
     Each piece gets one additive animation on `translate`, so the site's own hover lifts and
     animations still work underneath it. */
  if (!reduced) {
    const TEXT = 'h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,blockquote,label';
    const ELEM = 'a,button,.pill,.icon-btn,img,figure,article,.game,.link-card,.hub-shot,.medal-card';
    const SKIP = '.mx-marquee,.stage,canvas,input,textarea,select,.mx-credit,[contenteditable]';
    const R = 120, state = new Map(), prepared = new WeakSet();
    let ptr = null, moved = 0;
    const leafs = (el) => [...el.querySelectorAll('span,div,em,strong,b,i')].filter((n) => !n.children.length && n.textContent.trim() && n.textContent.length <= 24);
    const splitText = (el, chars) => {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() && !n.parentElement.closest('svg,script,style,.mx-w') ? 1 : 2) });
      const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      for (const n of nodes) {
        const frag = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const w = document.createElement('span'); w.className = 'mx-w';
          if (chars) for (const ch of part) { const c = document.createElement('span'); c.className = 'mx-c'; c.textContent = ch; w.append(c); }
          else w.textContent = part;
          frag.append(w);
        }
        n.replaceWith(frag);
      }
    };
    const piecesOf = (tb) => {
      if (tb.closest('[data-split]:not([data-revealed])')) return [];
      if (!prepared.has(tb)) {
        prepared.add(tb);
        const have = leafs(tb), len = tb.textContent.replace(/\s/g, '').length;
        const covered = have.reduce((a, n) => a + n.textContent.replace(/\s/g, '').length, 0);
        if (len && len < 1500 && covered < len * 0.7) {
          const head = /^H[1-5]$/.test(tb.tagName);
          if (head && !tb.hasAttribute('aria-label')) tb.setAttribute('aria-label', tb.textContent.replace(/\s+/g, ' ').trim());
          splitText(tb, head);
        }
      }
      return [...tb.querySelectorAll('.mx-c')].length ? [...tb.querySelectorAll('.mx-c')] : leafs(tb);
    };
    const add = (el, max) => {
      if (state.has(el) || state.size > 500) return;
      if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
      state.set(el, { x: 0, y: 0, vx: 0, vy: 0, max, a: null, h: el.matches(ELEM) ? 1 : 0.45 });
    };
    const elemMax = (el) => { const r = el.getBoundingClientRect(), w = Math.max(r.width, r.height); return w < 90 ? 14 : w < 260 ? 9 : w < 600 ? 5 : 0; };
    const gather = () => {
      const seen = new Set();
      for (let i = 0; i < 9; i++) {
        const a = (i / 8) * Math.PI * 2, rr = i ? R * 0.55 : 0;
        const hit = document.elementFromPoint(ptr.x + Math.cos(a) * rr, ptr.y + Math.sin(a) * rr);
        if (!hit || seen.has(hit) || hit.closest(SKIP)) continue; seen.add(hit);
        const tb = hit.closest(TEXT);
        if (tb && tb.textContent.length < 1500) for (const p of piecesOf(tb)) add(p, p.classList.contains('mx-c') || p.textContent.length <= 2 ? 22 : 14);
        const eb = hit.closest(ELEM);
        if (eb && !(tb && tb.contains(eb) && eb.tagName === 'A' && eb.textContent.trim())) { const m = elemMax(eb); if (m) add(eb, m); }
      }
    };
    addEventListener('pointermove', (e) => { ptr = { x: e.clientX, y: e.clientY }; moved = performance.now(); }, { passive: true });
    document.addEventListener('pointerleave', () => (ptr = null));
    addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') ptr = null; });
    addEventListener('blur', () => (ptr = null));
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (ptr && now - moved < 1200) gather();
      if (!state.size) return;
      const rows = [];
      for (const [el, s] of state) {   // read everything first, then write, so the page lays out once
        if (!el.isConnected) { state.delete(el); continue; }
        const r = el.getBoundingClientRect();
        rows.push([el, s, r.left + r.width / 2 - s.x, r.top + r.height / 2 - s.y, r.width / 2, r.height / 2]);
      }
      for (const [el, s, cx, cy, hw, hh] of rows) {
        let tx = 0, ty = 0;
        if (ptr) { const dx = cx - ptr.x, dy = cy - ptr.y, d = Math.hypot(dx, dy) || 1;
          // a button or link under the pointer stays put so it can be clicked; only its neighbours move
          const inside = Math.abs(dx) < hw && Math.abs(dy) < hh;
          if (d < R && d > 4 && !(inside && s.h === 1)) { const f = (1 - d / R) ** 1.6 * s.max; tx = (dx / d) * f * s.h; ty = (dy / d) * f; } }
        s.vx = (s.vx + (tx - s.x) * 0.16) * 0.74; s.vy = (s.vy + (ty - s.y) * 0.16) * 0.74;
        s.x += s.vx; s.y += s.vy;
        if (!tx && !ty && Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.08) {
          if (s.a) s.a.cancel(); state.delete(el); continue;
        }
        const v = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`, kf = [{ translate: v }, { translate: v }];
        if (!s.a) s.a = el.animate(kf, { duration: 1, fill: 'forwards', composite: 'add' }); else s.a.effect.setKeyframes(kf);
      }
    };
    requestAnimationFrame(tick);
  }

  if (!fine) return;

  /* 7. Soft light that follows the pointer */
  const spot = document.createElement('div'); spot.className = 'mx-spot'; document.body.append(spot);
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; spot.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => spot.classList.remove('on'));
  const follow = () => { px += (tx - px) * .12; py += (ty - py) * .12; spot.style.transform = `translate3d(${px}px,${py}px,0)`; requestAnimationFrame(follow); };
  follow();

  /* 8. Game cards tilt toward the pointer, with a light sheen */
  for (const g of $$('.game')) { const m = $('.game-media', g); if (!m) continue;
    const sh = document.createElement('span'); sh.className = 'mx-shine'; m.append(sh);
    g.addEventListener('pointermove', (e) => { const r = m.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      m.style.transform = `perspective(900px) rotateY(${(u - .5) * 8}deg) rotateX(${(.5 - v) * 6}deg)`; m.style.setProperty('--mx', u * 100 + '%'); m.style.setProperty('--my', v * 100 + '%'); });
    g.addEventListener('pointerleave', () => { m.style.transform = ''; }); }

})();
