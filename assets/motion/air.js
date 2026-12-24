// Where may the dragon fly? Finds the free places on the screen, so that it never stops in front of a text.
const SEL = '.film .ln.on,.film .keep.on,.hero-t h1,.hero-t .lead,.hero-t .go,.hero-b,.split .col,.intro>*,.walk article>*,.cards article.on>div,.step-b,.hint,.wall-t>*,.hub>*,.after>*,.bday>*,.ideas-t>*,.ideas-g>*,footer';
const NX = 28, NY = 16; let rects = [], free = [], last = -1e9, W = 1, H = 1;
function scan(px) {
  W = innerWidth; H = innerHeight; const small = W < 901; let cover = 0; rects = [];
  if (small) for (const s of document.querySelectorAll('.stage')) { const r = s.getBoundingClientRect(); if (r.height && r.top < 80 && r.bottom > cover) cover = r.bottom; }
  for (const e of document.querySelectorAll(SEL)) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > H) continue; const y = small && !e.closest('.hero') ? Math.max(r.top, cover) : r.top; if (y < r.bottom) rects.push([r.left, y, r.right, r.bottom]); }
  free = []; const ix = px * 0.42, iy = px * 0.3; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5) / NX * W, y = (j + 0.5) / NY * H; if (y < 70 + iy * 0.7 || x < ix * 0.5 || x > W - ix * 0.5) continue; if (!rects.some((r) => x > r[0] - ix && x < r[2] + ix && y > r[1] - iy && y < r[3] + iy)) free.push(x, y); }
}
// the free place that is nearest to where it wants to go
export function clear(x, y, px, now = performance.now()) {
  if (now - last > 220) { last = now; scan(px); } if (x < 0 || x > W || y < -50 || y > H + 80 || !free.length) return [x, y];
  let b = 0, bd = 1e12; for (let i = 0; i < free.length; i += 2) { const dx = free[i] - x, dy = free[i + 1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } } return bd < (W / NX) ** 2 ? [x, y] : [free[b], free[b + 1]];
}
// when it has to cross a text it goes behind it
export function layer(cv, x, y, px) { const a = px * 0.4, b = px * 0.3, hit = rects.some((r) => x > r[0] - a && x < r[2] + a && y > r[1] - b && y < r[3] + b), z = hit ? 'behind' : 'front'; if (cv._z === z) return; cv._z = z; if (W < 901) cv.style.opacity = hit ? '0.14' : '1'; else { cv.style.opacity = '1'; cv.style.zIndex = hit ? '0' : '40'; } }
