const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjd3JrcWNvZWhtcGZ0ZHd3a3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNDgxNjAsImV4cCI6MjExMTcyNDE2MH0.jOqumWIX9lEGFMnO-CvPZExtZHdAJIYyrzVqTJi7xGA';
// Game ideas board: anyone can share an idea and like ideas.
// Emails are never sent back to visitors. The owner (signed in to the AD Games hub
// as owner in this browser) sees emails and can delete ideas.
const URL = 'https://qcwrkqcoehmpftdwwkwj.supabase.co';

const root = document.getElementById('ideas');
if (root) init();

async function rpc(fn, args = {}) {
  const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(fn + ' ' + r.status);
  return r.json();
}

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function device() {
  try {
    let d = localStorage.getItem('ad-ideas-device');
    if (!d) { d = uuid(); localStorage.setItem('ad-ideas-device', d); }
    return d;
  } catch { return uuid(); }
}

const ERR = {
  name: 'Please write a name between 2 and 40 letters.',
  email: 'Please check your email address.',
  length: 'Your idea needs at least 5 letters (and at most 4000).',
  rude: 'Please keep it friendly. Some words are not allowed.',
  link: 'Links are not allowed. Please describe your idea in words.',
  slow: 'You are sending ideas very fast. Please wait a few minutes.',
  dup: 'That idea is already on the board.',
  device: 'Something went wrong. Refresh the page and try again.',
};
const LINK = /(https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|xyz|ru|me|ly|co|app|dev|link|site|info|tk)\b|t\.me|discord\.gg)/i;

function ago(iso) {
  const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = s / 60; if (m < 60) return `${Math.floor(m)} min ago`;
  const h = m / 60; if (h < 24) return `${Math.floor(h)} h ago`;
  const d = h / 24; if (d < 7) return `${Math.floor(d)} day${d >= 2 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function init() {
  const dev = device();
  const form = root.querySelector('#idea-form');
  const msg = root.querySelector('.idea-msg');
  const list = root.querySelector('#ideas-list');
  const count = root.querySelector('#ideas-count');
  const ownerBox = root.querySelector('.ideas-owner');
  const sortBtns = root.querySelectorAll('.ideas-sort button');
  let ideas = [];
  let sort = 'new';
  let shown = 20;
  let owner = null;
  let emails = {};

  let me = null;
  try { const s = JSON.parse(localStorage.getItem('rv_identity') || 'null'); if (s && s.id && s.token) me = s; } catch {}

  async function checkOwner() {
    if (!me) return;
    try {
      const r = await rpc('pf_admin_ideas', { p_pid: me.id, p_token: me.token });
      if (r && r.ok) { owner = me; emails = r.emails || {}; ownerBox.hidden = false; render(); }
    } catch {}
  }

  async function load() {
    try {
      ideas = await rpc('pf_ideas_list', { p_device: dev });
      if (owner) { const r = await rpc('pf_admin_ideas', { p_pid: owner.id, p_token: owner.token }); if (r && r.ok) emails = r.emails || {}; }
      render();
    } catch {
      if (!ideas.length) { list.replaceChildren(el('li', 'ideas-empty', 'Ideas could not load right now. Check your connection.')); }
    }
  }

  function render() {
    const arr = [...ideas];
    if (sort === 'top') arr.sort((a, b) => b.likes - a.likes || new Date(b.created_at) - new Date(a.created_at));
    count.textContent = arr.length === 1 ? '1 idea' : `${arr.length} ideas`;
    if (!arr.length) { list.replaceChildren(el('li', 'ideas-empty', 'No ideas yet. Be the first to share one.')); return; }
    const items = arr.slice(0, shown).map(card);
    list.replaceChildren(...items);
    const old = root.querySelector('.ideas-more');
    if (old) old.remove();
    if (arr.length > shown) {
      const more = el('button', 'pill ideas-more', 'Show more ideas');
      more.type = 'button';
      more.addEventListener('click', () => { shown += 20; render(); });
      list.after(more);
    }
  }

  function card(it) {
    const li = el('li', 'idea-card');
    const top = el('div', 'idea-top');
    top.append(el('span', 'idea-avatar', (it.name.trim()[0] || '?').toUpperCase()));
    const who = el('div', 'idea-who');
    who.append(el('span', 'idea-name', it.name), el('span', 'idea-when', ago(it.created_at)));
    if (owner && emails[it.id]) who.append(el('span', 'idea-email', emails[it.id]));
    top.append(who);
    const text = el('p', 'idea-text', it.idea);
    li.append(top, text);
    if (it.idea.length > 420 || it.idea.split('\n').length > 6) {
      text.classList.add('is-clamped');
      const more = el('button', 'idea-more', 'Read more');
      more.type = 'button';
      more.addEventListener('click', () => {
        const open = text.classList.toggle('is-clamped');
        more.textContent = open ? 'Read more' : 'Show less';
      });
      li.append(more);
    }
    const actions = el('div', 'idea-actions');
    const like = el('button', 'idea-like');
    like.type = 'button';
    like.setAttribute('aria-pressed', it.liked ? 'true' : 'false');
    like.setAttribute('aria-label', `Like this idea from ${it.name}`);
    like.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 8 2.9 4 6.6 4c2.2 0 3.7 1.2 5.4 3.2C13.7 5.2 15.2 4 17.4 4c3.7 0 5.7 4 4.2 7.3-2.1 4.6-9.6 9.2-9.6 9.2z"/></svg>';
    const n = el('span', null, String(it.likes));
    like.append(n);
    like.addEventListener('click', async () => {
      const was = it.liked;
      it.liked = !was; it.likes += was ? -1 : 1;
      like.setAttribute('aria-pressed', it.liked ? 'true' : 'false'); n.textContent = it.likes;
      if (it.liked) { like.classList.remove('pop'); void like.offsetWidth; like.classList.add('pop'); }
      try {
        const r = await rpc('pf_idea_like', { p_id: it.id, p_device: dev });
        if (r && r.ok) { it.liked = r.liked; it.likes = r.likes; }
        else { it.liked = was; it.likes += was ? 1 : -1; }
      } catch { it.liked = was; it.likes += was ? 1 : -1; }
      like.setAttribute('aria-pressed', it.liked ? 'true' : 'false'); n.textContent = it.likes;
    });
    actions.append(like);
    if (owner) {
      const del = el('button', 'idea-del', 'Delete');
      del.type = 'button';
      del.addEventListener('click', async () => {
        if (!confirm(`Delete this idea from ${it.name}? This cannot be undone.`)) return;
        del.disabled = true;
        try {
          const r = await rpc('pf_admin_delete', { p_pid: owner.id, p_token: owner.token, p_id: it.id });
          if (r && r.ok) { ideas = ideas.filter((x) => x.id !== it.id); render(); return; }
        } catch {}
        del.disabled = false;
        alert('Could not delete it. Try again.');
      });
      actions.append(del);
    }
    li.append(actions);
    return li;
  }

  function say(t, kind) { msg.textContent = t; msg.className = 'idea-msg' + (kind ? ' is-' + kind : ''); }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const idea = form.elements.idea.value.trim();
    if (form.elements.website.value) { say('Thanks! Your idea was shared.', 'good'); form.reset(); return; }
    if (name.length < 2 || name.length > 40) return say(ERR.name, 'bad');
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return say(ERR.email, 'bad');
    if (idea.length < 5) return say(ERR.length, 'bad');
    if (LINK.test(name + ' ' + idea)) return say(ERR.link, 'bad');
    const btn = form.querySelector('.idea-send');
    btn.disabled = true; say('Sending…');
    try {
      const r = await rpc('pf_idea_post', { p_name: name, p_email: email, p_idea: idea, p_device: dev });
      if (r && r.ok) {
        form.elements.idea.value = '';
        say('Thanks! Your idea is on the board.', 'good');
        sort = 'new'; sortBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.sort === 'new' ? 'true' : 'false'));
        await load();
      } else say(ERR[r && r.error] || 'Could not send it. Try again.', 'bad');
    } catch { say('Could not send it. Check your connection and try again.', 'bad'); }
    btn.disabled = false;
  });

  const counter = root.querySelector('.idea-count');
  form.elements.idea.addEventListener('input', () => { counter.textContent = `${form.elements.idea.value.length} / 4000`; });

  sortBtns.forEach((b) => b.addEventListener('click', () => {
    sort = b.dataset.sort;
    sortBtns.forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    render();
  }));

  load().then(checkOwner);
  setInterval(() => { if (!document.hidden) load(); }, 60000);
}
