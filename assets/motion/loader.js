/*
  Loading screen and small "still loading" badge.
  Loader design from Uiverse.io by Nawsome - https://uiverse.io/Nawsome/spicy-wolverine-85
  MIT License, Copyright (c) Nawsome
*/
(function () {
  var root = document.documentElement;
  var screen = document.getElementById('ad-ld-screen');
  var text = screen && screen.querySelector('.ad-ld-text');
  var done = false;
  var BARS = '<div class="ad-ld" aria-hidden="true"><div class="ad-ld__bar"></div><div class="ad-ld__bar"></div><div class="ad-ld__bar"></div><div class="ad-ld__bar"></div><div class="ad-ld__bar"></div><div class="ad-ld__ball"></div></div>';

  function setText(main, sub) {
    if (!text) return;
    text.innerHTML = '';
    text.append(main);
    if (sub) { var s = document.createElement('small'); s.textContent = sub; text.append(s); }
  }

  function finish() {
    if (done) return;
    done = true;
    root.classList.add('ad-ld-done');
    if (screen) setTimeout(function () { screen.remove(); }, 700);
    setTimeout(watchDragon, 1500);
  }

  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish);
  setTimeout(function () { if (!done) setText('Almost there', 'Your connection is slow, showing the page now'); }, 9000);
  setTimeout(finish, 12000);
  setTimeout(function () { if (!done && navigator.onLine !== false) setText('Loading', 'Slow connection, hang on a moment'); }, 3500);

  // Small badge in the corner while something big is still on its way.
  var mini = null;
  var reasons = {};
  function miniUpdate() {
    var keys = Object.keys(reasons);
    if (!keys.length) { if (mini) mini.classList.remove('is-on'); return; }
    if (!mini) {
      mini = document.createElement('div');
      mini.className = 'ad-ld-mini';
      mini.setAttribute('role', 'status');
      mini.innerHTML = '<div class="ad-ld-mini__box">' + BARS + '</div><span></span>';
      document.body.append(mini);
      void mini.offsetWidth;
    }
    mini.querySelector('span').textContent = reasons.offline || reasons[keys[0]];
    mini.classList.add('is-on');
  }
  function show(key, label) { reasons[key] = label; miniUpdate(); }
  function hide(key) { delete reasons[key]; miniUpdate(); }

  function watchDragon() {
    if (window.__dragonReady) return;
    show('dragon', 'Loading the dragon');
    window.addEventListener('ad-dragon-ready', function () { hide('dragon'); }, { once: true });
    setTimeout(function () { hide('dragon'); }, 30000);
  }

  function offline() {
    if (!done) setText('You are offline', 'Waiting for the connection to come back');
    else show('offline', 'Offline, waiting for the connection');
  }
  window.addEventListener('offline', offline);
  window.addEventListener('online', function () { hide('offline'); if (!done) setText('Loading'); });
  if (navigator.onLine === false) offline();

  // Preview the loader on purpose: add ?loader=1 to the address.
  if (/[?&]loader=1\b/.test(location.search)) {
    done = true;
    root.classList.remove('ad-ld-done');
    if (screen) screen.classList.add('is-shown');
    setTimeout(function () { done = false; finish(); }, 6000);
  }
})();
