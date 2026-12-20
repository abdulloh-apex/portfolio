// Birthday countdown: a flip clock in the About section and a small badge in the footer.
// Only the month and day are used. No year or age is ever shown.
const MONTH = 11; // December (0-based)
const DAY = 28;
const MESSAGE = 'Today is my birthday! \u{1F389}';
const UNITS = [
  ['d', 'Days'],
  ['h', 'Hours'],
  ['m', 'Minutes'],
  ['s', 'Seconds'],
];
const FLIP_MS = 680;
const CALM_MS = 420;
const pad2 = (n) => String(n).padStart(2, '0');

function nextBirthday(now) {
  const today = now.getMonth() === MONTH && now.getDate() === DAY;
  let target = new Date(now.getFullYear(), MONTH, DAY);
  if (!today && now >= target) target = new Date(now.getFullYear() + 1, MONTH, DAY);
  return { today, target };
}

function split(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}

/* One split-flap digit ------------------------------------------------------ */
const HALF = (cls) => `<span class="fd-half ${cls}"><b></b><i class="fd-shade"></i></span>`;
function makeDigit() {
  const el = document.createElement('span');
  el.className = 'fd';
  el.innerHTML = HALF('fd-top') + HALF('fd-bottom') + `<span class="fd-leaf">${HALF('fd-top fd-front')}${HALF('fd-bottom fd-back')}</span>`;
  const [top, bottom, leaf] = el.children;
  return { el, top, bottom, leaf, front: leaf.children[0], back: leaf.children[1], value: null, anims: [], token: 0 };
}
const text = (half, v) => { half.firstChild.textContent = v; };
const shade = (half) => half.lastChild;

// animate: false (just set the value), 'full' (the split-flap flip with its little bounce),
// or 'calm' for reduce motion: a shorter, softer flip with no bounce, instead of no movement at all.
function setDigit(d, v, animate) {
  if (d.value === v) return;
  const prev = d.value;
  d.value = v;
  d.anims.forEach((a) => a.cancel());
  d.anims = [];
  const token = ++d.token;
  if (!animate || prev === null || !d.leaf.animate) {
    [d.top, d.bottom, d.front, d.back].forEach((h) => text(h, v));
    d.leaf.style.visibility = 'hidden';
    return;
  }
  // The new top waits underneath; the old top falls forward and shows the new bottom on its back.
  text(d.top, v);
  text(d.bottom, prev);
  text(d.front, prev);
  text(d.back, v);
  d.leaf.style.visibility = 'visible';
  const calm = animate === 'calm';
  const o = { duration: calm ? CALM_MS : FLIP_MS, fill: 'both' };
  d.anims = [
    d.leaf.animate(calm ? [
      { transform: 'rotateX(0deg)', easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
      { transform: 'rotateX(-180deg)' },
    ] : [
      { transform: 'rotateX(0deg)', easing: 'cubic-bezier(0.5, 0.02, 0.86, 0.4)' },
      { transform: 'rotateX(-180deg)', offset: 0.68, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
      { transform: 'rotateX(-169deg)', offset: 0.83, easing: 'cubic-bezier(0.6, 0, 0.8, 0.5)' },
      { transform: 'rotateX(-180deg)' },
    ], o),
    shade(d.front).animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.4 }, { opacity: 0.55 }], o),
    shade(d.back).animate([{ opacity: 0.6 }, { opacity: 0.6, offset: 0.36 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], o),
    shade(d.top).animate([{ opacity: 0.6 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }], o),
    shade(d.bottom).animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.6 }, { opacity: 0, offset: 0.72 }, { opacity: 0 }], o),
  ];
  d.anims[0].onfinish = () => {
    if (token !== d.token) return;
    text(d.bottom, v);
    text(d.front, v);
    d.leaf.style.visibility = 'hidden';
    d.anims.forEach((a) => a.cancel());
    d.anims = [];
  };
}

/* Celebration: a short burst of confetti and sparkles -------------------------- */
function celebrate(from) {
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // Pinned to the page (not the screen), so the burst stays with the card while the visitor scrolls.
  const W = document.documentElement.clientWidth;
  const H = innerHeight;
  canvas.style.top = `${Math.round(scrollY)}px`;
  canvas.style.height = `${H}px`;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.scale(dpr, dpr);
  const r = from.getBoundingClientRect();
  const ox = r.left + r.width / 2;
  const oy = Math.min(H * 0.85, Math.max(H * 0.35, r.top + r.height * 0.4));
  const colors = ['#ffffff', '#eef3ff', '#e6d3a6', '#d9c28f', '#9fb9f5', '#4a6fd6', '#2a4ea8'];
  const count = W < 700 ? 80 : 170;
  const parts = Array.from({ length: count }, (_, i) => {
    const a = ((-90 + (Math.random() * 2 - 1) * 64) * Math.PI) / 180;
    const sp = 480 + Math.random() * 640;
    return {
      x: ox + (Math.random() * 2 - 1) * Math.min(r.width, W) * 0.4, y: oy + (Math.random() * 2 - 1) * 20,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      rot: Math.random() * 6.28, vr: (Math.random() * 2 - 1) * 9, flip: Math.random() * 6.28,
      w: 6 + Math.random() * 5, h: 10 + Math.random() * 8, s: 5 + Math.random() * 5,
      color: colors[i % colors.length], spark: Math.random() < 0.3, life: 2.3 + Math.random() * 1.3,
    };
  });
  const t0 = performance.now();
  let last = t0;
  const star = (s) => {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(0, 0, s, 0);
    ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s);
    ctx.fill();
  };
  const frame = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of parts) {
      if (t > p.life) continue;
      alive++;
      p.vy += 900 * dt;
      p.vx *= 1 - 1.8 * dt;
      p.vy *= 1 - 2.1 * dt;
      p.x += p.vx * dt + Math.sin(t * 3 + p.flip) * 18 * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += 8 * dt;
      ctx.globalAlpha = Math.min(1, (p.life - t) / 0.7);
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.spark) {
        ctx.rotate(p.rot * 0.2);
        star(p.s * (0.65 + 0.35 * Math.sin(t * 11 + p.flip)));
      } else {
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (alive && t < 4.5) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

/* Wiring ---------------------------------------------------------------------- */
export function initBirthday({ reduced = false } = {}) {
  const card = document.querySelector('[data-birthday]');
  const badge = document.querySelector('[data-birthday-badge]');
  if (!card && !badge) return;
  const clock = card?.querySelector('.flipclock');
  const sr = card?.querySelector('.bday-sr');
  const badgeCount = badge?.querySelector('.bday-badge-count');
  const units = {};

  if (clock) {
    clock.textContent = '';
    UNITS.forEach(([key, label], i) => {
      if (i) {
        const sep = document.createElement('span');
        sep.className = 'fc-sep';
        sep.setAttribute('aria-hidden', 'true');
        clock.appendChild(sep);
      }
      const unit = document.createElement('div');
      unit.className = `fc-unit fc-unit--${key}`;
      const digits = document.createElement('div');
      digits.className = 'fc-digits';
      digits.setAttribute('aria-hidden', 'true');
      const cap = document.createElement('span');
      cap.className = 'fc-label';
      cap.textContent = label;
      unit.append(digits, cap);
      let pulse = null;
      if (key === 's') {
        pulse = document.createElement('i');
        pulse.className = 'fc-pulse';
        unit.prepend(pulse);
      }
      clock.appendChild(unit);
      units[key] = { digits, list: [], pulse };
    });
  }

  const fit = (u, n) => {
    while (u.list.length < n) {
      const d = makeDigit();
      u.digits.prepend(d.el);
      u.list.unshift(d);
    }
    while (u.list.length > n) u.list.shift().el.remove();
  };

  let visible = false;
  let isToday = null;
  let lastMinute = -1;
  let partyDone = false;

  const party = () => {
    if (partyDone || !isToday || reduced) return;
    const anchor = [card, badge].find((el) => el && el.getBoundingClientRect().top < innerHeight * 0.78 && el.getBoundingClientRect().bottom > 0);
    if (!anchor) return;
    const key = `ad-bday-${new Date().getFullYear()}`;
    try {
      if (sessionStorage.getItem(key)) { partyDone = true; return; }
      sessionStorage.setItem(key, '1');
    } catch { /* storage may be blocked; celebrate anyway */ }
    partyDone = true;
    celebrate(anchor);
  };

  const setToday = (on) => {
    if (on === isToday) return;
    isToday = on;
    card?.classList.toggle('is-today', on);
    badge?.classList.toggle('is-today', on);
    if (on && badgeCount) badgeCount.textContent = MESSAGE;
    if (on && sr) sr.textContent = '';
  };

  const render = (animate) => {
    const now = new Date();
    const { today, target } = nextBirthday(now);
    setToday(today);
    if (today) return;
    const p = split(target - now);
    if (clock) {
      const vals = { d: String(p.d).padStart(2, '0'), h: pad2(p.h), m: pad2(p.m), s: pad2(p.s) };
      let n = 0;
      for (const [key] of UNITS) {
        const u = units[key];
        fit(u, vals[key].length);
        n += vals[key].length;
        [...vals[key]].forEach((ch, i) => setDigit(u.list[i], ch, animate));
      }
      clock.style.setProperty('--n', n);
      if (animate === 'full' && units.s.pulse?.animate) {
        units.s.pulse.animate([
          { opacity: 0, transform: 'scale(0.92)' },
          { opacity: 1, transform: 'scale(1)', offset: 0.22 },
          { opacity: 0, transform: 'scale(1.05)' },
        ], { duration: 950, easing: 'ease-out' });
      }
    }
    if (badgeCount) badgeCount.textContent = `${p.d}d ${pad2(p.h)}h ${pad2(p.m)}m ${pad2(p.s)}s`;
    if (sr && p.m !== lastMinute) {
      lastMinute = p.m;
      sr.textContent = `${p.d} days, ${p.h} hours and ${p.m} minutes until my birthday.`;
    }
  };

  const loop = () => {
    // The flip plays whenever the clock can be seen; with reduce motion on, as a gentler flip.
    render(visible && !document.hidden ? (reduced ? 'calm' : 'full') : false);
    setTimeout(loop, 1000 - (Date.now() % 1000) + 10);
  };

  const watch = [card, badge].filter(Boolean);
  // The clock only animates while it can be seen.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.target === card) visible = e.isIntersecting;
  }, { threshold: 0 });
  // The celebration waits until the card (or the badge) sits well inside the screen.
  const seen = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) party();
  }, { rootMargin: '-12% 0px -22% 0px', threshold: 0.6 });
  watch.forEach((el) => { io.observe(el); seen.observe(el); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(false); });

  render(false);
  setTimeout(loop, 1000 - (Date.now() % 1000) + 10);
}
