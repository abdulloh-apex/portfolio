// Controller for the 3D particle social links: arrows, swipe and keys switch the platform, the logo
// is a real link (opens in a new tab), and the 3D scene loads only when the section comes near.
// Everything here works without WebGL; the particles are an enhancement on top.

export const PSOCIAL_ITEMS = [
  { id: 'telegram', name: 'Telegram', icon: 'telegram', href: 'https://t.me/abdulloh_dovlatboev' },
  { id: 'instagram', name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/abdulloh.apex' },
  { id: 'youtube', name: 'YouTube', icon: 'youtube', href: 'https://www.youtube.com/@abdullohdovlatboev' },
  { id: 'github', name: 'GitHub', icon: 'github', href: 'https://github.com/abdulloh-apex' },
  { id: 'discord', name: 'Discord', icon: 'discord', href: 'https://discord.com/users/1573153257931407382' },
  { id: 'portfolio', name: 'Portfolio', image: 'img/logo.png', href: 'https://abdulloh-apex.github.io/portfolio/' },
];

const pad2 = (n) => String(n).padStart(2, '0');

function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

export function initParticleSocial({ reduced = false, gsap = null } = {}) {
  const root = document.querySelector('.particle-social');
  if (!root) return;
  const items = PSOCIAL_ITEMS;
  const n = items.length;
  const stage = root.querySelector('.ps-stage');
  const canvas = root.querySelector('.ps-canvas');
  const link = root.querySelector('.ps-hit');
  const label = root.querySelector('.ps-label');
  const live = root.querySelector('[data-ps-live]');
  const nameEl = root.querySelector('.ps-name');
  const brackets = root.querySelectorAll('.ps-br');
  const count = root.querySelector('.ps-count');
  const timer = root.querySelector('.ps-timer');
  const timerBar = timer?.querySelector('i');
  const prev = root.querySelector('.ps-prev');
  const next = root.querySelector('.ps-next');
  const fallback = root.querySelector('.ps-fallback');
  let index = 0;
  let scene = null;
  let onScreen = false;

  const drawFallback = () => {
    const it = items[index];
    fallback.innerHTML = it.image
      ? `<img src="${it.image}" alt="" width="474" height="248">`
      : `<svg viewBox="0 0 24 24"><use href="#i-${it.icon}"/></svg>`;
  };

  // The name decodes itself letter by letter, like a signal coming through.
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>+*';
  let decodeRaf = 0;
  function decode(text) {
    cancelAnimationFrame(decodeRaf);
    const t0 = performance.now();
    const dur = 560;
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / dur);
      const fixed = Math.floor(u * text.length);
      let out = '';
      for (let c = 0; c < text.length; c++) out += c < fixed || text[c] === ' ' ? text[c] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      label.textContent = out;
      if (u < 1) decodeRaf = requestAnimationFrame(tick);
    };
    decodeRaf = requestAnimationFrame(tick);
  }

  function show(i, dir = 1, auto = false) {
    index = (i + n) % n;
    const it = items[index];
    link.href = it.href;
    link.setAttribute('aria-label', `Open ${it.name} (opens in a new tab)`);
    live.textContent = it.name;
    count.textContent = `${pad2(index + 1)} / ${pad2(n)}`;
    if (!auto) autoT = 0;
    if (gsap && !reduced) {
      gsap.timeline()
        .to(label, { xPercent: -30 * dir, autoAlpha: 0, duration: 0.2, ease: 'power2.in', overwrite: true })
        .add(() => decode(it.name))
        .fromTo(label, { xPercent: 30 * dir }, { xPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' });
      // The brackets spring open and snap shut around the new name.
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(brackets[0], { x: -16, duration: 0.22, ease: 'power2.out' }, 0)
        .to(brackets[1], { x: 16, duration: 0.22, ease: 'power2.out' }, 0)
        .to(brackets, { x: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }, 0.24);
      gsap.fromTo(count, { y: 8 * dir, autoAlpha: 0.2 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out', overwrite: true });
      nameEl.classList.remove('is-flash');
      void nameEl.offsetWidth;
      nameEl.classList.add('is-flash');
    } else label.textContent = it.name;
    if (scene) scene.show(index, dir); else drawFallback();
  }

  // Auto-play: the platform moves on to the next logo every few seconds while nobody is using it.
  const AUTO = 7;
  let autoT = 0;
  let autoLast = 0;
  let autoRaf = 0;
  let autoOn = false;
  let held = false;
  const autoTick = (now) => {
    autoRaf = requestAnimationFrame(autoTick);
    const dt = Math.min(0.1, (now - autoLast) / 1000);
    autoLast = now;
    if (!held) autoT += dt;
    if (timerBar) timerBar.style.transform = `scaleX(${Math.min(1, autoT / AUTO)})`;
    if (autoT >= AUTO) { autoT = 0; show(index + 1, 1, true); }
  };
  const setAuto = (on) => {
    if (reduced || on === autoOn) return;
    autoOn = on;
    if (on) { autoLast = performance.now(); autoRaf = requestAnimationFrame(autoTick); } else cancelAnimationFrame(autoRaf);
  };
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') held = true; });
  stage.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') held = false; });
  stage.addEventListener('pointerdown', () => { autoT = 0; }, { passive: true });
  root.addEventListener('focusin', () => { held = true; });
  root.addEventListener('focusout', () => { held = false; });

  prev.addEventListener('click', () => show(index - 1, -1));
  next.addEventListener('click', () => show(index + 1, 1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1, -1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1, 1); }
  });

  // Swipe left or right on phones. The stage only claims sideways moves (touch-action: pan-y),
  // so scrolling up and down still works over it.
  let start = null;
  let swiped = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    start = { x: e.clientX, y: e.clientY, t: performance.now() };
  }, { passive: true });
  stage.addEventListener('pointerup', (e) => {
    if (!start || e.pointerType === 'mouse') return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3 && performance.now() - start.t < 900) {
      swiped = true;
      show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      setTimeout(() => { swiped = false; }, 400);
    }
    start = null;
  }, { passive: true });
  stage.addEventListener('pointercancel', () => { start = null; });
  // A swipe that ends on the logo must not also open the link.
  link.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); swiped = false; } });

  // Load the 3D scene shortly before the section scrolls into view; run it only while visible.
  const sync = () => {
    scene?.setActive(onScreen && !document.hidden);
    setAuto(onScreen && !document.hidden);
  };
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0 }).observe(stage);
  // The controls arrive once the section is well in view: arrows from the sides, the name from below.
  if (gsap && !reduced) {
    const parts = [nameEl, count, timer].filter(Boolean);
    gsap.set(prev, { x: -36, autoAlpha: 0 });
    gsap.set(next, { x: 36, autoAlpha: 0 });
    gsap.set(parts, { y: 18, autoAlpha: 0 });
    const enter = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      enter.disconnect();
      gsap.to([prev, next], { x: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', delay: 0.25, clearProps: 'transform' });
      gsap.to(parts, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: 0.09, delay: 0.4 });
    }, { threshold: 0.3 });
    enter.observe(stage);
  }

  const useFallback = () => { stage.classList.add('is-fallback'); drawFallback(); };
  if (!webgl()) { useFallback(); }
  else {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import('./psocial3d.js')
        .then(({ initParticles }) => initParticles(canvas, {
          stage, items, index, reduced,
          onReady: () => canvas.classList.add('is-ready'),
        }))
        .then((s) => { scene = s; scene.show(index, 1); sync(); })
        .catch(useFallback);
    }, { rootMargin: '120% 0px' });
    near.observe(stage);
  }

}
