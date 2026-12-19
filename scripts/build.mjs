// Builds the site: bundles JS/CSS into assets/ and renders index.html from src/index.html.
// Run with `npm run build`.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as si from 'simple-icons';
import { timelineText } from '../src/timeline.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (...p) => path.join(root, ...p);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ext = 'target="_blank" rel="noopener noreferrer"';

/* Data ------------------------------------------------------------------ */
const SOCIAL = [
  { id: 'email', icon: 'gmail', name: 'Email', handle: 'abdulloh.apex@gmail.com', href: 'mailto:abdulloh.apex@gmail.com', wide: true },
  { id: 'instagram', icon: 'instagram', name: 'Instagram', handle: '@abdulloh.apex', href: 'https://www.instagram.com/abdulloh.apex' },
  { id: 'youtube', icon: 'youtube', name: 'YouTube', handle: '@abdullohdovlatboev', href: 'https://www.youtube.com/@abdullohdovlatboev' },
  { id: 'telegram', icon: 'telegram', name: 'Telegram', handle: '@Abdulloh_apex', href: 'https://t.me/Abdulloh_apex' },
  { id: 'channel', icon: 'telegram', name: 'Telegram channel', handle: '@abdulloh_dovlatboev', href: 'https://t.me/abdulloh_dovlatboev' },
  { id: 'discord', icon: 'discord', name: 'Discord', handle: 'abdulloh.apex', copy: 'abdulloh.apex' },
  { id: 'github', icon: 'github', name: 'GitHub', handle: 'abdulloh-apex', href: 'https://github.com/abdulloh-apex' },
];

const HUB = 'https://abdulloh-apex.github.io/rivals/';
const GAMES = [
  { id: 'rift', size: 'xl', name: 'Rift Rush', genre: 'Arena shooter', url: HUB, desc: 'My most ambitious game: fast-paced arena duels and team battles against other players or bots, with ranked matches for those who seek a genuine challenge.' },
  { id: 'chess', size: 'lg', name: 'Crown Chess', genre: 'Strategy', desc: 'Classic chess against computer opponents, complemented by puzzles and online matches.' },
  { id: 'judo', size: 'lg', name: 'Judo Clash', genre: 'Fighting', desc: 'Secure your grip, break your opponent\u2019s balance and execute the throw for ippon.' },
  { id: 'dash', name: 'Crown Dash', genre: 'Rhythm platformer', desc: 'Leap in time with the music and design levels of your own.' },
  { id: 'kart', name: 'Rift Kart', genre: 'Racing', desc: 'Drift boosts, rift rockets and tracks themed in neon and frost.' },
  { id: 'obby', name: 'Sky Rift Obby', genre: 'Obstacle course', desc: 'Fifty stages across five distinct worlds, with checkpoints that preserve your progress.' },
  { id: 'mystery', name: 'Shadow Manor', genre: 'Mystery', desc: 'Play as an Innocent, the Sheriff or the hidden Shade: gather coins and uncover the culprit.' },
  { id: 'pool', name: 'Crown Pool', genre: 'Billiards', desc: 'Eight-ball billiards with spin control, a dedicated cue camera and realistic physics.' },
  { id: 'cards', name: 'Crown Cards', genre: 'Card game', desc: 'Match colors and numbers at an elegantly rendered card table.' },
  { id: 'domino', name: 'Domino Duel', genre: 'Tile game', desc: 'All Fives dominoes with a spinner, played on a rich leather surface.' },
  { id: 'word', name: 'Word Crown', genre: 'Daily puzzle', desc: 'A daily puzzle built around five formal English words, complete with audio.' },
];

/* Icons ----------------------------------------------------------------- */
const brand = { gmail: si.siGmail, instagram: si.siInstagram, youtube: si.siYoutube, telegram: si.siTelegram, discord: si.siDiscord, github: si.siGithub };
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
${Object.entries(brand).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${v.path}"/></symbol>`).join('\n')}
<symbol id="i-arrow" viewBox="0 0 16 16"><path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-copy" viewBox="0 0 16 16"><rect x="5.5" y="5.5" width="8" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>
</svg>`;
const use = (id, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

/* Markup ---------------------------------------------------------------- */
function roundIcons(extraClass = '') {
  const items = SOCIAL.map((s) => {
    const label = s.copy ? `Copy Discord username ${s.handle}` : `${s.name}: ${s.handle} (opens in a new tab)`;
    const cls = `icon-btn${s.id === 'channel' ? ' icon-btn--channel' : ''}`;
    if (s.copy) {
      return `<li><button class="${cls}" type="button" data-copy="${esc(s.copy)}" aria-label="${esc(label)}" title="${esc(`${s.name}: ${s.handle}`)}">${use(s.icon)}<span class="copied-tip" aria-hidden="true">Copied!</span></button></li>`;
    }
    return `<li><a class="${cls}" href="${esc(s.href)}" ${ext} aria-label="${esc(label)}" title="${esc(`${s.name}: ${s.handle}`)}">${use(s.icon)}</a></li>`;
  }).join('');
  return `<ul class="icon-row${extraClass ? ` ${extraClass}` : ''}" aria-label="Social links">${items}</ul>`;
}

function connectGrid() {
  const items = SOCIAL.map((s) => {
    const inner = `<span class="link-top"><span class="link-icon">${use(s.icon)}</span>${use(s.copy ? 'copy' : 'arrow', 'link-arrow')}</span>
      <span class="link-text"><span class="link-name">${esc(s.name)}</span><span class="link-handle">${esc(s.handle)}</span></span>`;
    const cls = `link-card${s.wide ? ' link-card--wide' : ''}`;
    const el = s.copy
      ? `<button class="${cls}" type="button" data-copy="${esc(s.copy)}" aria-label="${esc(`Discord: copy username ${s.handle}`)}">${inner}</button>`
      : `<a class="${cls}" href="${esc(s.href)}" ${ext} aria-label="${esc(`${s.name}: ${s.handle} (opens in a new tab)`)}">${inner}</a>`;
    return `<li${s.wide ? ' class="is-wide"' : ''}>${el}</li>`;
  }).join('\n      ');
  return `<ul class="links-grid">\n      ${items}\n    </ul>`;
}

function gameCard(g) {
  const url = g.url || `${HUB}${g.id}/`;
  const size = g.size || 'sm';
  return `<a class="game game--${size}" href="${url}" ${ext} data-cursor="Play" aria-label="Play ${esc(g.name)} (opens in a new tab)">
        <div class="game-media"><img src="assets/img/games/${g.id}.webp" alt="Screenshot of ${esc(g.name)}" width="${size === 'xl' ? 1200 : 800}" height="${size === 'xl' ? 675 : 450}" loading="lazy" decoding="async"></div>
        <div class="game-body"><p class="game-genre">${esc(g.genre)}</p><h3>${esc(g.name)}</h3><p class="game-desc">${esc(g.desc)}</p><span class="game-go" aria-hidden="true">${use('arrow')}</span></div>
      </a>`;
}
function games() {
  const cards = GAMES.map(gameCard).join('\n      ');
  const n = String(GAMES.length).padStart(2, '0');
  return `<div class="games-strip">
    <div class="wrap strip-head">
      <p class="strip-hint"><span class="hint-scroll">Keep scrolling to move through every game</span><span class="hint-swipe">Swipe to see every game</span></p>
      <p class="strip-count" aria-hidden="true"><span class="strip-now">01</span> / ${n}</p>
    </div>
    <div class="games-viewport">
      <div class="games-track">
      ${cards}
      </div>
    </div>
    <div class="wrap"><div class="strip-bar" aria-hidden="true"><i></i></div></div>
  </div>`;
}

/* Build ----------------------------------------------------------------- */
const version = Date.now().toString(36);
// Start from a clean JS output folder so old hashed chunks do not pile up.
fs.rmSync(r('assets/js'), { recursive: true, force: true });
await build({
  entryPoints: [r('src/main.js')],
  bundle: true, format: 'esm', splitting: true, minify: true, target: ['es2020'],
  outdir: r('assets/js'), entryNames: '[name]', chunkNames: 'chunks/[name]-[hash]',
  legalComments: 'none', logLevel: 'warning',
});
await build({
  entryPoints: [r('src/styles.css')],
  bundle: true, minify: true, outfile: r('assets/css/site.css'),
  external: ['../fonts/*', '../img/*'], logLevel: 'warning',
});

let html = fs.readFileSync(r('src/index.html'), 'utf8');
html = html
  .replace('<!--ICONS-->', sprite)
  .replace('<!--SOCIAL_ROUND_HERO-->', roundIcons('hero-social'))
  .replaceAll('<!--SOCIAL_ROUND-->', roundIcons())
  .replace('<!--CONNECT_GRID-->', connectGrid())
  .replace('<!--GAMES-->', games())
  .replaceAll('__V__', version);
// Write today's move/grade/year text into the page so it is right even before JavaScript runs.
const t = timelineText(new Date());
html = html
  .replace(/(<span data-t="([\w-]+)">)[^<]*(<\/span>)/g, (m, open, key, close) => (key in t ? open + t[key] + close : m))
  .replace(/(<meta name="description" content="[^"]*?)\ban? \w+-grade\b/, (m, head) => head + t['grade-a']);
fs.writeFileSync(r('index.html'), html);

const kb = (f) => (fs.statSync(f).size / 1024).toFixed(1) + ' KB';
console.log('index.html', kb(r('index.html')));
for (const f of fs.readdirSync(r('assets/js'), { recursive: true })) {
  const p = r('assets/js', f);
  if (fs.statSync(p).isFile()) console.log('assets/js/' + f, kb(p));
}
console.log('assets/css/site.css', kb(r('assets/css/site.css')));
