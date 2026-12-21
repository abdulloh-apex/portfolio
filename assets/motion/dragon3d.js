// Picks how to show the dragon on this computer.
// 3D (dragon-webgl.js) when the computer can run it next to the AD emblem, otherwise the 2D backup
// (dragon2d.js), which uses frames rendered from the same model. A computer where 3D failed once
// remembers that and goes straight to 2D next time.
// Add ?debug=1 to the address to see a box that says what happened. ?dragon=3d or ?dragon=2d forces one.
const q = new URLSearchParams(location.search);
const debug = q.has('debug');
const forced = q.get('dragon');
const KEY = 'ad-dragon-mode';
const lines = [];
let box = null;
window.__dragonLog = (m) => {
  const line = `${(performance.now() / 1000).toFixed(1)}s  ${m}`;
  lines.push(line); if (lines.length > 14) lines.shift();
  if (/dragon running/.test(m) && !window.__dragonReady) { window.__dragonReady = true; window.dispatchEvent(new Event('ad-dragon-ready')); }
  if (debug) console.log('[dragon]', m);
  if (!debug) return;
  if (!box) {
    box = document.createElement('pre');
    box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;max-width:min(560px,92vw);margin:0;padding:10px 12px;border-radius:12px;background:rgba(4,10,26,.92);border:1px solid rgba(140,180,255,.35);color:#cfe0ff;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;pointer-events:none';
    (document.body || document.documentElement).append(box);
  }
  box.textContent = 'Dragon check\n' + lines.join('\n');
};
const log = window.__dragonLog;

function webglInfo() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'no WebGL';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown graphics';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
  } catch (e) { return 'WebGL check failed'; }
}

// The hero's AD emblem comes first: wait until it is up (or has fallen back to its picture).
function emblemSettled() {
  const em = document.getElementById('emblem'), root = document.documentElement;
  const ok = () => !em || em.classList.contains('is-ready') || root.classList.contains('no-webgl');
  return new Promise((res) => {
    if (ok()) return res();
    const mo = new MutationObserver(() => { if (ok()) { mo.disconnect(); res(); } });
    if (em) mo.observe(em, { attributes: true, attributeFilter: ['class'] });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    setTimeout(() => { mo.disconnect(); res(); }, 7000);
  });
}

let switched = false;
function use2d(reason, remember) {
  if (switched) return; switched = true;
  log('Using the 2D dragon: ' + reason);
  if (remember) { try { localStorage.setItem(KEY, '2d'); } catch {} }
  import('./dragon2d.js').then((m) => m.start2d({ calm })).catch((e) => log('2D dragon failed to load: ' + e.message));
}

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const run = async () => {
  let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
  if (forced === '3d') { try { localStorage.removeItem(KEY); } catch {} saved = null; }
  log(`page loaded. reduce motion: ${calm ? 'on' : 'off'}. graphics: ${webglInfo()}`);
  await emblemSettled();
  const em = document.getElementById('emblem');
  log('AD animation: ' + (document.documentElement.classList.contains('no-webgl') ? 'picture (no 3D)' : em && em.classList.contains('is-ready') ? '3D running' : 'not ready yet'));
  if (forced === '2d') return use2d('asked for in the address', false);
  if (forced !== '3d') {
    if (saved === '2d') return use2d('3D did not work on this computer before', false);
    if (calm) return use2d('reduce motion is on in this computer\'s settings', false);
  }
  let running = false;
  const watch = setInterval(() => { if (lines.some((l) => l.includes('3D dragon running'))) { running = true; clearInterval(watch); } }, 500);
  setTimeout(() => { clearInterval(watch); if (!running && !switched) use2d('the 3D dragon did not start within 25 seconds', false); }, 25000);
  try {
    const m = await import('./dragon-webgl.js');
    log('3D: code loaded, starting');
    m.start((reason, remember) => use2d(reason, remember));
  } catch (e) { use2d('the 3D code could not load (' + e.message + ')', false); }
};
run();
