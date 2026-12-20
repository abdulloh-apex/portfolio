// Background music: "Midnight in Versailles" by Noah Chfiri, looping without a gap.
// Off by default (browsers block music that starts by itself). Every [data-sound-toggle] button
// controls the same music, and the visitor's choice is remembered for their next visit.
// Web Audio is used so the loop is sample-accurate and the fades work everywhere, iPhone included.

const SRC = 'audio/midnight-in-versailles.m4a';
const KEY = 'ad-sound';
const VOLUME = 0.28; // soft
const FADE_IN = 1.8; // seconds
const FADE_OUT = 0.9;

const store = {
  get() { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } },
  set(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ } },
};

// Skip the near-silent edges of the file (encoder padding), so the loop joins with no gap.
function loopPoints(buffer) {
  const limit = 0.0015;
  const chans = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));
  const loud = (i) => chans.some((d) => Math.abs(d[i]) > limit);
  let a = 0;
  let b = buffer.length - 1;
  while (a < b && !loud(a)) a++;
  while (b > a && !loud(b)) b--;
  return { start: a / buffer.sampleRate, end: (b + 1) / buffer.sampleRate };
}

export function initSound() {
  const buttons = [...document.querySelectorAll('[data-sound-toggle]')];
  if (!buttons.length) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  let want = store.get();
  let playing = false;
  let ctx = null;
  let gain = null;
  let source = null;
  let loading = null;
  let suspendTimer = 0;

  const render = () => buttons.forEach((b) => {
    b.setAttribute('aria-pressed', String(want));
    b.querySelectorAll('[data-sound-state]').forEach((s) => { s.textContent = want ? 'On' : 'Off'; });
    b.classList.toggle('is-playing', playing);
  });

  // Must run inside the tap or key press: that is what lets the browser start audio.
  function unlock() {
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function load() {
    loading ??= fetch(SRC)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((data) => new Promise((res, rej) => ctx.decodeAudioData(data, res, rej)))
      .catch(() => null);
    return loading;
  }

  function ramp(to, seconds) {
    const now = ctx.currentTime;
    const g = gain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.setTargetAtTime(to, now, seconds / 4); // smooth ease, settles after about `seconds`
  }

  async function play() {
    unlock();
    if (!ctx) return;
    clearTimeout(suspendTimer);
    const buffer = await load();
    if (!buffer || !want) return;
    if (!source) {
      const { start, end } = loopPoints(buffer);
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = end;
      source.connect(gain);
      source.start(0, start);
    }
    if (ctx.state !== 'running') await ctx.resume().catch(() => {});
    if (!want) return;
    ramp(VOLUME, FADE_IN);
    playing = true;
    render();
  }

  function stop() {
    playing = false;
    render();
    if (!ctx) return;
    ramp(0, FADE_OUT);
    clearTimeout(suspendTimer);
    // Once faded out, pause the audio clock: no work is done while the music is off.
    suspendTimer = setTimeout(() => { if (!want) ctx.suspend().catch(() => {}); }, FADE_OUT * 1000 + 300);
  }

  buttons.forEach((b) => b.addEventListener('click', () => {
    want = !want;
    store.set(want);
    render();
    if (want) play(); else stop();
  }));

  // Remembered "On": the music can only start after the visitor's first tap, click or key press.
  if (want) {
    const events = ['pointerup', 'touchend', 'keydown'];
    const kick = (e) => {
      if (e.target.closest?.('[data-sound-toggle]')) return; // that button handles itself
      events.forEach((t) => removeEventListener(t, kick, true));
      if (want) play();
    };
    events.forEach((t) => addEventListener(t, kick, true));
  }
  render();
}
