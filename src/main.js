import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initBirthday } from './birthday.js';
import { applyTimeline } from './timeline.mjs';
import { initParticleSocial } from './psocial.js';
import { initSound } from './sound.js';

// Move date, time in the US, grade and year: filled before any text is split for animation.
applyTimeline();

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const pad2 = (n) => String(n).padStart(2, '0');

/* Notched frame ------------------------------------------------------- */
const frame = $('.frame');
const stages = $$('.stage, .stage-bg');
const framePath = $('.frame-line path');

function notchedPath(w, h, r, top, bottom, s) {
  const p = [`M ${r} 0`];
  if (top.w > 0) {
    const a = w / 2 - top.w / 2, b = w / 2 + top.w / 2, d = top.d;
    p.push(`L ${a - s} 0`, `C ${a - s * 0.42} 0 ${a - s * 0.58} ${d} ${a} ${d}`, `L ${b} ${d}`, `C ${b + s * 0.58} ${d} ${b + s * 0.42} 0 ${b + s} 0`);
  }
  p.push(`L ${w - r} 0`, `A ${r} ${r} 0 0 1 ${w} ${r}`, `L ${w} ${h - r}`, `A ${r} ${r} 0 0 1 ${w - r} ${h}`);
  if (bottom.w > 0) {
    const a = w / 2 - bottom.w / 2, b = w / 2 + bottom.w / 2, d = h - bottom.d;
    p.push(`L ${b + s} ${h}`, `C ${b + s * 0.42} ${h} ${b + s * 0.58} ${d} ${b} ${d}`, `L ${a} ${d}`, `C ${a - s * 0.58} ${d} ${a - s * 0.42} ${h} ${a - s} ${h}`);
  }
  p.push(`L ${r} ${h}`, `A ${r} ${r} 0 0 1 0 ${h - r}`, `L 0 ${r}`, `A ${r} ${r} 0 0 1 ${r} 0`, 'Z');
  return p.join(' ');
}

function layoutFrame() {
  const w = frame.clientWidth;
  const h = frame.clientHeight;
  const phone = matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches;
  const wide = matchMedia('(min-width: 1101px)').matches;
  const notchD = parseFloat(getComputedStyle(root).getPropertyValue('--notch-d')) || 58;
  const nav = wide ? $('.site-header .nav') : $('.site-header .brand');
  const topW = nav ? nav.getBoundingClientRect().width + (wide ? 64 : 56) : 0;
  const r = phone ? 22 : 28;
  const d = notchedPath(w, h, r, { w: topW, d: notchD }, { w: phone ? 0 : 150, d: 38 }, phone ? 26 : 38);
  framePath.setAttribute('d', d);
  for (const el of stages) {
    el.style.clipPath = `path('${d}')`;
    el.style.borderRadius = '0';
  }
}
layoutFrame();
new ResizeObserver(layoutFrame).observe(frame);
document.fonts?.ready.then(layoutFrame);

/* Smooth scrolling ---------------------------------------------------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(target) {
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { offset: target.id === 'hero' ? 0 : -10, duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  if (target.id !== 'hero') {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}

/* Header and menu ----------------------------------------------------- */
const header = $('.site-header');
const hero = $('#hero');
const menu = $('#menu');
const menuBtn = $('.menu-btn');
const setMenu = (open) => {
  menu.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (lenis) open ? lenis.stop() : lenis.start();
  if (open) {
    $('.menu-close').focus();
    if (!reduced) gsap.fromTo($$('#menu nav a'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05, ease: 'power3.out', overwrite: true });
  } else menuBtn.focus({ preventScroll: true });
};
menuBtn.addEventListener('click', () => setMenu(true));
$('.menu-close').addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false); });

$$('a[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id && id.startsWith('#') ? $(id) : null;
  if (!target) return;
  e.preventDefault();
  if (menu.classList.contains('is-open')) setMenu(false);
  scrollToTarget(target);
}));

/* The bar stays put while scrolling. There is no scroll listener: two IntersectionObservers
   report only when something actually changes, and a class is written only when its value changes. */
// 1. Solid bar once the hero (pinned or not) has scrolled to within 90px of the top.
let solid = null;
new IntersectionObserver(([e]) => {
  const next = !e.isIntersecting && e.boundingClientRect.top < 0;
  if (next === solid) return;
  solid = next;
  header.classList.toggle('is-solid', next);
}, { rootMargin: '-90px 0px 0px 0px' }).observe(hero);

// 2. Active section: whichever section crosses a thin line 45% down the screen.
//    Sections touch each other, so the underline never drops out between them.
const navLinks = $$('.nav a');
const navInk = $('.nav-ink');
const navSections = navLinks.map((a) => $(a.getAttribute('href')));
const inBand = new Set();
let activeIdx = null;
let hoverIdx = null;
let inkPos = [];
function placeInk() {
  if (!navInk) return;
  const i = hoverIdx ?? activeIdx;
  if (i == null || !inkPos[i]) { navInk.classList.remove('is-on'); return; }
  const [x, w] = inkPos[i];
  navInk.style.transform = `translate3d(${x}px, 0, 0) scaleX(${(w / 100).toFixed(4)})`;
  navInk.classList.add('is-on');
}
function measureInk() {
  inkPos = navLinks.map((a) => [a.offsetLeft, a.offsetWidth]);
  placeInk();
}
function setActive(i) {
  if (i === activeIdx) return;
  activeIdx = i;
  navLinks.forEach((a, k) => {
    const on = k === i;
    if (a.classList.contains('is-active') !== on) a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  placeInk();
}
const bandIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target)));
  let next = null;
  navSections.forEach((s, k) => { if (inBand.has(s)) next = k; });
  setActive(next);
}, { rootMargin: '-45% 0px -54% 0px' });
navSections.forEach((s) => s && bandIO.observe(s));
// The underline slides to a link under the pointer or keyboard focus, then back to the active one.
navLinks.forEach((a, k) => {
  a.addEventListener('pointerenter', () => { hoverIdx = k; placeInk(); });
  a.addEventListener('focus', () => { hoverIdx = k; placeInk(); });
  a.addEventListener('blur', () => { hoverIdx = null; placeInk(); });
});
$('.nav')?.addEventListener('pointerleave', () => { hoverIdx = null; placeInk(); });
if ($('.nav')) new ResizeObserver(measureInk).observe($('.nav'));
document.fonts?.ready.then(measureInk);

$$('.link-card').forEach((c) => c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`);
  c.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

initBirthday({ reduced });
initParticleSocial({ reduced, gsap });
initSound();

/* Counters ------------------------------------------------------------ */
function countUp(el, delay = 0) {
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const o = { v: 0 };
  el.textContent = '0';
  gsap.to(o, {
    v: end, duration: calm ? 0.8 : end > 20 ? 1.8 : 1.1, delay, ease: 'power2.out',
    onUpdate: () => { el.textContent = String(Math.round(o.v)); },
  });
}
function counters() {
  $$('[data-count]').forEach((el) => {
    if (el.closest('.medal-card')) return;
    ScrollTrigger.create({ trigger: el, start: 'clamp(top 90%)', once: true, onEnter: () => countUp(el) });
  });
}

/* Intro --------------------------------------------------------------- */
const introState = { done: false, onDone: null };
function intro() {
  const first = $('.name-first');
  const last = $('.name-last');
  const pieces = $$('.hero-cta, .hero-intro, .hero-social, .medal-card, .hero-line, .scroll-cue');
  // The header's contents fade in, never the header box itself: an inline transform or
  // opacity left on the fixed bar would fight its own CSS and its blur layer.
  const bar = [...header.children];
  const a = SplitText.create(first, { type: 'chars', mask: 'chars' });
  const b = SplitText.create(last, { type: 'chars', mask: 'chars' });
  // The masks stay (the name splits apart through them on scroll) but must not clip the glow.
  [...a.masks, ...b.masks].forEach((m) => { m.style.overflow = 'visible'; });
  const chars = [...a.chars, ...b.chars];
  const glow = (alpha, r = 26) => `0px 0px ${r}px rgba(150, 186, 255, ${alpha})`;
  const finish = () => {
    gsap.set(chars, { clearProps: 'textShadow,filter' });
    gsap.set(bar, { clearProps: 'transform,translate,rotate,scale,opacity,visibility' });
    introState.done = true;
    introState.onDone?.();
  };
  if (reduced) {
    // Reduce motion: the same sequence as a short, gentle fade. Letters light up one by one; nothing slides.
    gsap.set([framePath, ...bar, ...chars, ...pieces], { autoAlpha: 0 });
    gsap.set(chars, { textShadow: glow(0, 18) });
    root.classList.remove('is-loading');
    gsap.timeline({ defaults: { ease: 'power1.out' }, onComplete: finish })
      .to(framePath, { autoAlpha: 1, duration: 0.9 }, 0)
      .to(a.chars, { autoAlpha: 1, textShadow: glow(0.5, 18), duration: 0.45, stagger: 0.04 }, 0.1)
      .to(b.chars, { autoAlpha: 1, textShadow: glow(0.5, 18), duration: 0.45, stagger: 0.035 }, 0.3)
      .to(chars, { textShadow: glow(0, 18), duration: 0.9, stagger: 0.03 }, 0.6)
      .to([...bar, ...pieces], { autoAlpha: 1, duration: 0.6, stagger: 0.05 }, 0.55)
      .add(() => $$('.medal-card [data-count]').forEach((el) => countUp(el)), 0.6);
    return { a, b };
  }
  // Letters rise one by one out of a soft blur, flare with a blue glow as they land, then settle.
  const lite = matchMedia('(max-width: 860px), (pointer: coarse)').matches; // phones: no blur filter
  const len = framePath.getTotalLength();
  gsap.set(framePath, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set(chars, { yPercent: 45, autoAlpha: 0, textShadow: glow(0), ...(lite ? {} : { filter: 'blur(12px)' }) });
  gsap.set(pieces, { autoAlpha: 0, y: 18 });
  gsap.set(bar, { autoAlpha: 0, y: -10 });
  root.classList.remove('is-loading');

  const letters = (list, at, each) => {
    const t = gsap.timeline()
      .to(list, { yPercent: 0, autoAlpha: 1, duration: 1.15, stagger: each, ease: 'expo.out', ...(lite ? {} : { filter: 'blur(0px)' }) }, 0)
      .to(list, { textShadow: glow(0.9), duration: 0.32, stagger: each, ease: 'power2.out' }, 0.06)
      .to(list, { textShadow: glow(0), duration: 1.3, stagger: each, ease: 'power2.inOut' }, 0.38);
    return [t, at];
  };
  gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: finish,
  })
    .to(framePath, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }, 0)
    .add(...letters(a.chars, 0.3, 0.07))
    .add(...letters(b.chars, 0.62, 0.055))
    .to(bar, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0.9)
    .to(pieces, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.05)
    .add(() => $$('.medal-card [data-count]').forEach((el) => countUp(el)), 1.3);
  return { a, b };
}

/* Hero on scroll: the name splits apart while the emblem turns, comes closer and drifts away */
let heroST = null;
function heroScroll(split, big) {
  const spread = big ? 34 : 16;
  const left = split ? split.a.masks : [$('.name-first')];
  const right = split ? split.b.masks : [$('.name-last')];
  const ui = $$('.hero-cta, .hero-intro, .hero-social, .medal-card, .hero-line, .scroll-cue');
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .to(left, { xPercent: (i) => -(left.length - i) * spread, autoAlpha: 0, duration: 0.7, stagger: { each: 0.03, from: 'end' } }, 0)
    .to(right, { xPercent: (i) => (i + 1) * spread, autoAlpha: 0, duration: 0.7, stagger: { each: 0.03, from: 'start' } }, 0)
    .to(ui, { y: -36, autoAlpha: 0, duration: 0.35, stagger: 0.02 }, 0)
    .to('.frame-line', { autoAlpha: 0.35, duration: 0.8 }, 0.2);
  const follow = () => gsap.to(tl, { progress: heroST ? heroST.progress : 0, duration: 0.6, ease: 'power2.out', overwrite: true });
  heroST = ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: big ? '+=85%' : 'bottom top',
    pin: big,
    anticipatePin: 1,
    onUpdate: () => { if (introState.done) follow(); },
  });
  introState.onDone = follow;
  return () => { heroST = null; introState.onDone = null; };
}

/* Headlines: letters (desktop) or lines (phones) slide up through a mask, then a soft
   blue light sweeps across the words once. Pointing at a heading (mouse) sweeps it again. */
function shimmer(el) {
  if (el.classList.contains('is-shimmer')) return;
  el.classList.add('is-shimmer');
  el.addEventListener('animationend', () => el.classList.remove('is-shimmer'), { once: true });
}
function headlines(big, mouse) {
  $$('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: big ? 'lines,words,chars' : 'lines', mask: 'lines', linesClass: 'line', wordsClass: 'w', autoSplit: true,
      onSplit: (self) => gsap.fromTo(big ? self.chars : self.lines, { yPercent: 120 }, {
        yPercent: 0, duration: big ? 1.25 : 1.1, stagger: big ? 0.028 : 0.09, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        // Back to plain text once revealed (fewer elements, natural wrapping), then the sweep.
        onComplete: () => requestAnimationFrame(() => {
          self.revert();
          el.dataset.revealed = '';
          shimmer(el);
        }),
      }),
    });
    if (mouse) el.addEventListener('pointerenter', () => { if ('revealed' in el.dataset) shimmer(el); });
  });
}

/* About: pinned while its four paragraphs take turns ------------------ */
function aboutPin() {
  const wrap = $('.about');
  wrap.classList.add('is-pin');
  if (wrap.offsetHeight > innerHeight - 96) { wrap.classList.remove('is-pin'); return null; }
  const paras = $$('.about-steps > p');
  const facts = $$('.facts > div');
  const now = $('.about-now');
  let cur = -1;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    paras.forEach((p, k) => { p.classList.toggle('is-active', k === i); p.classList.toggle('is-past', k < i); });
    facts.forEach((f) => f.classList.toggle('is-on', (f.dataset.steps || '').split(' ').includes(String(i))));
    now.textContent = pad2(i + 1);
  };
  set(0);
  const lead = SplitText.create('.about-lead', { type: 'words' });
  gsap.timeline({
    scrollTrigger: {
      trigger: wrap, start: 'center center', end: () => `+=${Math.round(innerHeight * 2.4)}`,
      pin: true, scrub: 0.6, anticipatePin: 1,
      onUpdate: (self) => set(Math.min(paras.length - 1, Math.floor(self.progress * paras.length))),
    },
  })
    .fromTo(lead.words, { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: { amount: 0.25 }, ease: 'none' }, 0)
    .fromTo('.about-meter b', { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0);
  return () => {
    wrap.classList.remove('is-pin');
    paras.forEach((p) => p.classList.remove('is-active', 'is-past'));
    facts.forEach((f) => f.classList.remove('is-on'));
  };
}

/* Journey: pinned while each chapter takes the stage ------------------- */
function journeyPin() {
  const wrap = $('#journey > .wrap');
  const journey = $('.journey');
  wrap.classList.add('is-pin');
  journey.classList.add('is-pin');
  if (wrap.offsetHeight > innerHeight - 40) {
    wrap.classList.remove('is-pin');
    journey.classList.remove('is-pin');
    return null;
  }
  const steps = $$('.journey .step');
  const plates = $$('.journey-visual .jv');
  const marks = $$('.journey-nav span');
  let cur = -1;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    [steps, plates, marks].forEach((list) => list.forEach((el, k) => {
      el.classList.toggle('is-active', k === i);
      el.classList.toggle('is-past', k < i);
      el.classList.toggle('is-on', k <= i);
    }));
  };
  set(0);
  gsap.timeline({
    scrollTrigger: {
      trigger: wrap, start: 'center center', end: () => `+=${Math.round(innerHeight * 3)}`,
      pin: true, scrub: 0.5, anticipatePin: 1,
      onUpdate: (self) => set(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
    },
  }).fromTo('.journey-nav-line b', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 1 });
  return () => {
    wrap.classList.remove('is-pin');
    journey.classList.remove('is-pin');
    [steps, plates, marks].forEach((list) => list.forEach((el) => el.classList.remove('is-active', 'is-past', 'is-on')));
  };
}

function journeyTimeline() {
  gsap.to('.journey-rail i', {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.journey-steps', start: 'top 62%', end: 'bottom 62%', scrub: 0.4 },
  });
  $$('.step').forEach((s) => ScrollTrigger.create({
    trigger: s, start: 'top 62%',
    onEnter: () => s.classList.add('is-lit'), onLeaveBack: () => s.classList.remove('is-lit'),
  }));
}

/* Games: a horizontal strip (pinned on desktop, swiped on phones) ------- */
function gamesStrip(pin, animate) {
  const strip = $('.games-strip');
  const vp = $('.games-viewport');
  const track = $('.games-track');
  const cards = $$('.game', track);
  const now = $('.strip-now');
  const bar = $('.strip-bar i');
  const n = cards.length;
  const show = (p) => {
    gsap.set(bar, { scaleX: p });
    now.textContent = pad2(Math.min(n, Math.round(p * (n - 1)) + 1));
  };
  if (animate) {
    gsap.fromTo(cards, { x: pin ? 140 : 60, autoAlpha: 0, scale: 0.92 }, {
      x: 0, autoAlpha: 1, scale: 1, duration: 1.3, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: strip, start: 'top 82%', once: true },
    });
  }
  if (pin) {
    strip.classList.add('is-pin');
    const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    const move = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: strip, start: 'center center', end: () => `+=${dist()}`,
        pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => show(self.progress),
      },
    });
    // Screenshots drift inside their frames as the strip moves.
    cards.forEach((card) => gsap.fromTo($('img', card), { xPercent: 3.5 }, {
      xPercent: -3.5, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
    }));
    return () => strip.classList.remove('is-pin');
  }
  const onScroll = () => {
    const max = vp.scrollWidth - vp.clientWidth;
    show(max > 0 ? vp.scrollLeft / max : 0);
  };
  vp.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  return () => vp.removeEventListener('scroll', onScroll);
}

/* Reveals ----------------------------------------------------------------- */
// Blocks fade, slide and very slightly scale in; cards scale a little more. Transform and opacity only.
const CARD = '.panel, .hub, .birthday, .link-card, .game, .goal, .stat, .particle-social';
function reveals(calm = false) {
  const small = matchMedia('(max-width: 860px)').matches;
  const rise = calm ? 0 : small ? 26 : 36; // reduce motion: fade only, no slide, no scale
  const dur = calm ? 0.7 : 1.15;
  const scaleOf = (el) => (calm ? 1 : el.matches(CARD) ? 0.94 : 0.985);
  const hidden = { y: rise, autoAlpha: 0, scale: (i, el) => scaleOf(el), transformOrigin: '50% 80%' };
  const shown = { y: 0, autoAlpha: 1, scale: 1, duration: dur, ease: 'power3.out' };
  // Single blocks: whatever enters together arrives one after another.
  const singles = $$('[data-reveal]');
  gsap.set(singles, hidden);
  ScrollTrigger.batch(singles, {
    start: 'clamp(top 90%)', once: true, interval: 0.12,
    onEnter: (els) => gsap.to(els, { ...shown, stagger: calm ? 0.06 : 0.13, overwrite: 'auto' }),
  });
  // Groups: their children follow each other in reading order.
  $$('[data-reveal-group]').forEach((g) => {
    if (g.closest('.is-pin')) return;
    gsap.fromTo(g.children, hidden, {
      ...shown, stagger: calm ? 0.06 : 0.11,
      scrollTrigger: { trigger: g, start: 'clamp(top 88%)', once: true },
    });
  });
  // Cards arrive in small batches as they enter, a few at a time.
  const cards = $$(calm ? '.link-card, .games-track .game' : '.link-card');
  gsap.set(cards, { ...hidden, y: calm ? 0 : 44 });
  ScrollTrigger.batch(cards, {
    start: 'clamp(top 94%)', once: true,
    onEnter: (els) => gsap.to(els, { ...shown, duration: calm ? 0.6 : 1.1, stagger: calm ? 0.05 : 0.09, overwrite: 'auto' }),
  });
}

/* Light sweeps: a line draws itself where each section starts ----------- */
function sweeps() {
  $$('.sweep').forEach((sw) => {
    const line = $('.sweep-line', sw);
    const glint = $('.sweep-glint', sw);
    const cone = $('.sweep-cone', sw);
    gsap.set(glint, { left: '4%', autoAlpha: 0 });
    gsap.set(cone, { autoAlpha: 0, scaleY: 0.3 });
    gsap.timeline({ scrollTrigger: { trigger: sw.parentElement, start: 'top 80%', once: true } })
      .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'expo.inOut' }, 0)
      .to(glint, { left: '96%', duration: 1.9, ease: 'power2.inOut' }, 0.1)
      .to(glint, { autoAlpha: 1, duration: 0.4 }, 0.1)
      .to(glint, { autoAlpha: 0, duration: 0.6 }, 1.4)
      .to(cone, { autoAlpha: 1, scaleY: 1, duration: 1.4, ease: 'power2.out' }, 0.25)
      .to(cone, { autoAlpha: 0.4, duration: 1.8, ease: 'power2.inOut' }, 1.7);
  });
}

/* Parallax: glows, dust and text move at different speeds ---------------- */
function parallax() {
  $$('[data-speed]').forEach((el) => {
    const sp = parseFloat(el.dataset.speed) || 0;
    gsap.fromTo(el, { y: -sp * 90 }, {
      y: sp * 90, ease: 'none',
      scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  $$('.sec-head .lead').forEach((el) => {
    if (el.closest('.is-pin')) return;
    gsap.fromTo(el, { yPercent: 22 }, {
      yPercent: -22, ease: 'none',
      scrollTrigger: { trigger: el.closest('.sec-head'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  gsap.fromTo('.belt-band', { x: -40 }, { x: 40, ease: 'none', scrollTrigger: { trigger: '.belt', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.belt-knot', { y: 18 }, { y: -18, ease: 'none', scrollTrigger: { trigger: '.belt', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* Medal: slides and scales in, tilts under the finger or the pointer ------ */
function medalIn(big) {
  gsap.fromTo('.medal-frame', { xPercent: big ? -16 : -8, yPercent: 6, scale: 0.8, rotation: -3, autoAlpha: 0 }, {
    xPercent: 0, yPercent: 0, scale: 1, rotation: 0, autoAlpha: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '.achievement', start: 'top 96%', end: big ? 'top 42%' : 'top 55%', scrub: 0.8 },
  });
  gsap.fromTo('.achievement-cap > *', { y: 24, autoAlpha: 0 }, {
    y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: '.achievement-cap', start: 'top 94%', once: true },
  });
}

// Cards turn toward the pointer in 3D while a band of light glides across them.
function tilt(el, { inner = el, max = 8, touch = false, shine = null } = {}) {
  gsap.set(inner, { transformPerspective: 900 });
  const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3.out' });
  const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3.out' });
  let band = null, sx = null, sy = null;
  if (shine) {
    const host = document.createElement('span');
    host.className = 'tilt-shine';
    host.setAttribute('aria-hidden', 'true');
    band = document.createElement('i');
    host.append(band);
    shine.append(host);
    el.classList.add('has-shine');
    sx = gsap.quickTo(band, 'x', { duration: 0.55, ease: 'power3.out' });
    sy = gsap.quickTo(band, 'y', { duration: 0.55, ease: 'power3.out' });
  }
  let pressed = false;
  const aim = (e) => {
    if (e.pointerType !== 'mouse' && !(touch && pressed)) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry((px - 0.5) * max * 2);
    rx(-(py - 0.5) * max * 1.6);
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    if (band) { sx((px - 0.5) * r.width * 1.1); sy((py - 0.5) * r.height * 0.25); }
  };
  const down = (e) => {
    if (!touch || e.pointerType === 'mouse') return;
    pressed = true;
    el.classList.add('is-touch');
    aim(e);
  };
  const reset = () => {
    pressed = false;
    el.classList.remove('is-touch');
    rx(0);
    ry(0);
  };
  el.addEventListener('pointermove', aim);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerleave', reset);
  el.addEventListener('pointerup', reset);
  el.addEventListener('pointercancel', reset);
  return () => {
    ['pointermove', 'pointerdown', 'pointerleave', 'pointerup', 'pointercancel'].forEach((t, k) => el.removeEventListener(t, [aim, down, reset, reset, reset][k]));
    gsap.set(inner, { rotationX: 0, rotationY: 0 });
    band?.parentElement.remove();
    el.classList.remove('has-shine');
  };
}

/* Custom cursor and magnetic buttons (mouse only) -------------------------- */
function cursor() {
  const c = $('.cursor');
  const ring = $('.cursor-ring');
  const dot = $('.cursor-dot');
  const label = $('.cursor-label');
  root.classList.add('has-cursor');
  c.classList.add('is-out');
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
  const dx = gsap.quickSetter(dot, 'x', 'px');
  const dy = gsap.quickSetter(dot, 'y', 'px');
  let seen = false;
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!seen) { gsap.set([ring, dot], { x: e.clientX, y: e.clientY }); seen = true; }
    c.classList.remove('is-out');
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
  };
  const over = (e) => {
    const t = e.target.closest?.('a, button, [data-cursor], label');
    const text = t?.dataset.cursor;
    c.classList.toggle('is-link', !!t && !text);
    c.classList.toggle('is-label', !!text);
    if (text) label.textContent = text;
  };
  const out = (e) => { if (!e.relatedTarget) c.classList.add('is-out'); };
  const down = () => c.classList.add('is-down');
  const up = () => c.classList.remove('is-down');
  addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', over);
  document.addEventListener('pointerout', out);
  addEventListener('pointerdown', down);
  addEventListener('pointerup', up);
  return () => {
    root.classList.remove('has-cursor');
    removeEventListener('pointermove', move);
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointerout', out);
    removeEventListener('pointerdown', down);
    removeEventListener('pointerup', up);
  };
}

// Buttons and icons lean toward the cursor; the icon inside leans a little further, and a soft
// light follows the pointer across the button.
function magnetic() {
  const offs = $$('.pill, .icon-btn, .to-top').map((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    const icon = $('svg', el);
    const ix = icon && gsap.quickTo(icon, 'x', { duration: 0.5, ease: 'power3.out' });
    const iy = icon && gsap.quickTo(icon, 'y', { duration: 0.5, ease: 'power3.out' });
    let box = null;
    const enter = () => {
      const r = el.getBoundingClientRect();
      box = { x: r.left + r.width / 2 - gsap.getProperty(el, 'x'), y: r.top + r.height / 2 - gsap.getProperty(el, 'y'), w: r.width, h: r.height };
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!box) enter();
      const dx = e.clientX - box.x;
      const dy = e.clientY - box.y;
      xTo(dx * 0.34);
      yTo(dy * 0.42);
      if (icon) { ix(dx * 0.16); iy(dy * 0.2); }
      el.style.setProperty('--gx', `${dx * 0.66 + box.w / 2}px`);
      el.style.setProperty('--gy', `${dy * 0.58 + box.h / 2}px`);
    };
    const leave = () => { box = null; xTo(0); yTo(0); if (icon) { ix(0); iy(0); } };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set(icon ? [el, icon] : el, { x: 0, y: 0 });
    };
  });
  return () => offs.forEach((f) => f());
}

/* Lightbox for the medal photo ------------------------------------------- */
function lightbox() {
  const dlg = $('.lightbox');
  if (!dlg) return;
  const big = $('.lightbox-img', dlg);
  const veil = $('.lightbox-veil', dlg);
  const cap = $('figcaption', dlg);
  const closeBtn = $('.lightbox-close', dlg);
  let from = null;
  let busy = false;
  const large = (img) => {
    const src = img.currentSrc || img.src;
    return /\.(avif|webp)(\?|$)/.test(src) ? src.replace(/medal-\d+\./, 'medal-1200.') : 'assets/liberty-bell-medal.jpg';
  };
  const delta = (img) => {
    const a = img.getBoundingClientRect();
    const b = big.getBoundingClientRect();
    const s = gsap.getProperty(big, 'scale') || 1;
    const bw = b.width / s;
    const bx = b.left + b.width / 2 - gsap.getProperty(big, 'x');
    const by = b.top + b.height / 2 - gsap.getProperty(big, 'y');
    return { x: a.left + a.width / 2 - bx, y: a.top + a.height / 2 - by, scale: a.width / bw };
  };
  const finish = () => {
    lenis?.start();
    document.body.style.overflow = '';
    gsap.set([veil, big, cap, closeBtn], { clearProps: 'all' });
    busy = false;
  };
  const open = (trigger) => {
    if (dlg.open || busy) return;
    from = trigger;
    const img = $('img', trigger);
    big.src = img.currentSrc || img.src;
    const hi = large(img);
    if (hi !== big.src) {
      const pre = new Image();
      pre.onload = () => { if (dlg.open) big.src = hi; };
      pre.src = hi;
    }
    dlg.showModal();
    closeBtn.focus({ preventScroll: true });
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    if (reduced) return;
    busy = true;
    gsap.timeline({ onComplete: () => { busy = false; } })
      .fromTo(veil, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0)
      .fromTo(big, delta(img), { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'expo.out' }, 0)
      .fromTo([cap, closeBtn], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, 0.35);
  };
  const shut = () => {
    if (!dlg.open || busy) return;
    const done = () => { dlg.close(); finish(); from?.focus({ preventScroll: true }); };
    if (reduced || !from) { done(); return; }
    busy = true;
    gsap.timeline({ onComplete: done })
      .to([cap, closeBtn], { autoAlpha: 0, duration: 0.2 }, 0)
      .to(big, { ...delta($('img', from)), duration: 0.65, ease: 'expo.inOut' }, 0)
      .to(veil, { autoAlpha: 0, duration: 0.5, ease: 'power2.inOut' }, 0.15);
  };
  $$('[data-lightbox]').forEach((t) => t.addEventListener('click', () => open(t)));
  closeBtn.addEventListener('click', (e) => { e.stopPropagation(); shut(); });
  dlg.addEventListener('click', shut);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  dlg.addEventListener('close', () => { if (busy) finish(); });
}

/* 3D centrepiece ------------------------------------------------------ */
function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}
function startEmblem() {
  const canvas = $('#emblem');
  if (!canvas) return;
  if (!webglAvailable()) { root.classList.add('no-webgl'); return; }
  import('./hero3d.js')
    .then(({ initHero }) => initHero(canvas, {
      box: $('.hero-object'),
      reducedMotion: reduced,
      getProgress: () => (heroST ? heroST.progress : 0),
      onReady: () => canvas.classList.add('is-ready'),
    }))
    .catch(() => root.classList.add('no-webgl'));
}

/* Start --------------------------------------------------------------- */
const ready = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
ready.then(() => {
  layoutFrame();
  const split = intro();
  lightbox();

  const mm = gsap.matchMedia();
  // `all` makes the setup run on every screen. Without it GSAP only runs it when one of the
  // queries below matches, which left phones (small, touch, motion allowed) with no scroll effects.
  mm.add({
    all: 'all',
    big: '(min-width: 1024px) and (min-height: 600px)',
    mouse: '(hover: hover) and (pointer: fine)',
    reduce: '(prefers-reduced-motion: reduce)',
  }, (ctx) => {
    const { big, mouse, reduce } = ctx.conditions;
    const undo = [];
    if (reduce) {
      undo.push(gamesStrip(false, false));
      reveals(true);
      counters();
    } else {
      // Pins first, top to bottom, so every later trigger measures the final layout.
      undo.push(heroScroll(split, big));
      const aboutPinned = big ? aboutPin() : null;
      const journeyPinned = big ? journeyPin() : null;
      undo.push(aboutPinned, journeyPinned);
      undo.push(gamesStrip(big, true));
      if (!journeyPinned) journeyTimeline();
      headlines(big, mouse);
      reveals();
      sweeps();
      if (big) parallax();
      medalIn(big);
      undo.push(tilt($('.medal-frame'), { inner: $('.medal-tilt'), max: 9, touch: true, shine: $('.medal-tilt') }));
      if (mouse) {
        $$('.games-track .game').forEach((g) => undo.push(tilt(g, { max: 7, shine: g })));
        const shot = $('.hub-shot');
        if (shot) undo.push(tilt(shot, { max: 6, shine: shot }));
        undo.push(cursor(), magnetic());
      }
      counters();
    }
    gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: reduce ? true : 0.3 } });
    ScrollTrigger.sort();
    return () => undo.forEach((f) => typeof f === 'function' && f());
  });

  startEmblem();
  ScrollTrigger.refresh();
});
