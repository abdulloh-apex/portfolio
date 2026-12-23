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
  { id: 'discord', icon: 'discord', name: 'Discord', handle: 'abdulloh.apex', href: 'https://discord.com/users/1573153257931407382' },
  { id: 'github', icon: 'github', name: 'GitHub', handle: 'abdulloh-apex', href: 'https://github.com/abdulloh-apex' },
];

const HUB = 'https://abdulloh-apex.github.io/ad-games/';
const GAMES = [
  { id: 'rift', size: 'xl', name: 'Rift Rush', genre: 'Arena shooter', url: HUB, desc: 'My most ambitious game: fast-paced arena duels and team battles against other players or bots, with ranked matches for those who seek a genuine challenge.' },
  { id: 'blocks', name: 'Block Burst', genre: 'Puzzle', url: HUB + 'blocks/', desc: 'Drop blocks, clear lines and chain together enormous combos.' },
  { id: 'merge', name: 'Gem Merge', genre: 'Puzzle', url: HUB + 'merge/', desc: 'Slide matching gems together and merge them all the way up to the crown.' },
  { id: 'stack', name: 'Sky Stack', genre: 'Arcade', url: HUB + 'stack/', desc: 'A one-tap game: place each block perfectly and build a tower to the sky.' },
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

// Websites shown right after Rift Rush, each with a link to the live site.
const SITES = [
  { id: 'dragon-hall', name: 'Dragon Hall', live: 'https://abdulloh-apex.github.io/dragon-hall/', tags: ['3D', 'three.js', 'Gallery'], desc: 'A three-dimensional gallery in which visitors walk through a hall of golden dragon paintings.' },
  { id: 'umbra', name: 'Umbra', live: 'https://abdulloh-apex.github.io/space/', tags: ['Website', 'React', 'Lenis'], desc: 'A website for dark-sky stargazing trips, built around seven nights beneath an untouched night sky.' },
  { id: 'waterline', name: 'Waterline', live: 'https://abdulloh-apex.github.io/waterline/', tags: ['Website', 'React', 'GSAP'], desc: 'A calm lakeside website with four atmospheric modes: rain, frost, mist and dust.' },
  { id: 'course-of-empire', name: 'The Course of Empire', live: 'https://abdulloh-apex.github.io/the-course-of-empire/', tags: ['3D', 'Museum', 'React'], desc: 'A three-dimensional museum presenting Thomas Cole\u2019s series The Course of Empire (1833\u20131836).' },
];

/* Icons ----------------------------------------------------------------- */
const brand = { gmail: si.siGmail, instagram: si.siInstagram, youtube: si.siYoutube, telegram: si.siTelegram, discord: si.siDiscord, github: si.siGithub };
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
${Object.entries(brand).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${v.path}"/></symbol>`).join('\n')}
<symbol id="i-arrow" viewBox="0 0 16 16"><path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;
const use = (id, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

/* Markup ---------------------------------------------------------------- */
function roundIcons(extraClass = '') {
  const items = SOCIAL.map((s) => {
    const label = `${s.name}: ${s.handle} (opens in a new tab)`;
    const cls = `icon-btn${s.id === 'channel' ? ' icon-btn--channel' : ''}`;
    return `<li><a class="${cls}" href="${esc(s.href)}" ${ext} aria-label="${esc(label)}" title="${esc(`${s.name}: ${s.handle}`)}">${use(s.icon)}</a></li>`;
  }).join('');
  return `<ul class="icon-row${extraClass ? ` ${extraClass}` : ''}" aria-label="Social links">${items}</ul>`;
}

function connectGrid() {
  const items = SOCIAL.map((s) => {
    const inner = `<span class="link-top"><span class="link-icon">${use(s.icon)}</span>${use('arrow', 'link-arrow')}</span>
      <span class="link-text"><span class="link-name">${esc(s.name)}</span><span class="link-handle">${esc(s.handle)}</span></span>`;
    const cls = `link-card${s.wide ? ' link-card--wide' : ''}`;
    const el = `<a class="${cls}" href="${esc(s.href)}" ${ext} aria-label="${esc(`${s.name}: ${s.handle} (opens in a new tab)`)}">${inner}</a>`;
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
function siteCard(p) {
  const tags = p.tags.map((t) => `<li>${esc(t)}</li>`).join('');
  return `<article class="game game--site" aria-labelledby="p-${p.id}">
        <div class="game-media"><img src="assets/img/games/${p.id}.webp" alt="Screenshot of the ${esc(p.name)} website" width="800" height="450" loading="lazy" decoding="async"></div>
        <div class="game-body"><ul class="game-tags" aria-label="Tags">${tags}</ul><h3 id="p-${p.id}">${esc(p.name)}</h3><p class="game-desc">${esc(p.desc)}</p>
          <div class="game-actions">
            <a class="pill pill--solid pill--sm" href="${esc(p.live)}" ${ext} aria-label="${esc(`Visit site: ${p.name} (opens in a new tab)`)}">Visit site ${use('arrow')}</a>
          </div>
        </div>
      </article>`;
}
function games() {
  const list = [gameCard(GAMES[0]), ...SITES.map(siteCard), ...GAMES.slice(1).map(gameCard)];
  const cards = list.join('\n      ');
  const n = String(list.length).padStart(2, '0');
  return `<div class="games-strip">
    <div class="wrap strip-head" data-reveal>
      <p class="strip-hint"><span class="hint-scroll">Keep scrolling to move through every project</span><span class="hint-swipe">Swipe to see every project</span></p>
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
