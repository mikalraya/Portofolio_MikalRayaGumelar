/* =========================================================================
   OS (window.PF.os)
   Layout + device scale, clock, splash, lock/unlock, router (deep links +
   browser Back), app windows with spatial zoom transitions (FLIP), pushed
   detail pages, edge swipe-back, home indicator, home pages + Spotlight
   pull-down, edit mode, Dynamic Island, Control Center, App Switcher,
   Spotlight search, preferences and keyboard shortcuts.
   ========================================================================= */
(function () {
  'use strict';

  const PF = window.PF;
  const ui = PF.ui;
  const { $, $$, el, t, clamp } = ui;
  const html = document.documentElement;
  const screen = $('#screen');
  const device = $('#device');
  const workspace = $('#workspace');
  const home = $('#home');
  const lock = $('#lock');
  const sidebar = $('#sidebar');

  const APPS = ['about', 'projects', 'experience', 'education', 'skills', 'certificates', 'contact', 'music'];
  const APP_META = {
    about: { icon: 'ai-about', glyph: 'i-user', tile: 'var(--gray)' },
    projects: { icon: 'ai-projects', glyph: 'i-code', tile: 'var(--accent)' },
    experience: { icon: 'ai-exp', glyph: 'i-briefcase', tile: 'var(--orange)' },
    education: { icon: 'ai-edu', glyph: 'i-cap', tile: 'var(--teal)' },
    skills: { icon: 'ai-skills', glyph: 'i-zap', tile: 'var(--gray)' },
    certificates: { icon: 'ai-files', glyph: 'i-folder', tile: 'var(--accent)' },
    contact: { icon: 'ai-messages', glyph: 'i-message-fill', tile: 'var(--green)' },
    music: { icon: 'ai-music', glyph: 'i-music', tile: 'var(--pink)' },
  };
  /* old single-page anchors (#about, #certifications …) keep working */
  const LEGACY = { about: 'about', experience: 'experience', projects: 'projects', skills: 'skills', education: 'education', certifications: 'certificates', certificates: 'certificates', contact: 'contact', music: 'music' };

  const appWin = (id) => $(`#app-${id}`);
  const appLabel = (id) => t(`app.${id}`);
  const state = { locked: true, app: null, sub: null, recents: [], editing: false };
  let pendingGesture = null; // set by swipe gestures so the close animation continues from the finger

  /* =====================================================================
     Layout: phone (framed / full) vs tablet (iPadOS split view)
     =================================================================== */
  const FRAME_W = 393 + 26;
  const FRAME_H = 852 + 26;
  function layoutPref() {
    try { return localStorage.getItem('portfolio-layout') === 'full' ? 'full' : 'phone'; } catch (e) { return 'phone'; }
  }
  function applyLayout() {
    const w = window.innerWidth;
    let layout = 'phone'; let frame = 'framed';
    if (w < 768) { frame = 'full'; }
    else if (w < 1024 || layoutPref() === 'full') { layout = 'tablet'; frame = 'full'; }
    html.dataset.layout = layout;
    html.dataset.frame = frame;
    if (frame === 'framed') {
      const panels = w >= 1240 ? 2 * (290 + 56) : 0;
      const scale = Math.min(1, (window.innerHeight - 40) / FRAME_H, (w - panels - 40) / FRAME_W);
      device.style.setProperty('--device-scale', scale.toFixed(4));
    } else {
      device.style.removeProperty('--device-scale');
    }
    updateLayoutTile();
    islandRest();
  }
  /* Control Center "layout" tile: only on screens wide enough to switch */
  function updateLayoutTile() {
    const tile = $('.cc-layout');
    if (!tile) return;
    tile.hidden = window.innerWidth < 1024;
    const framed = html.dataset.frame === 'framed';
    $('#ccLayoutLabel').textContent = framed ? t('cc.fullLayout') : t('stage.phone');
    ui.setIcon($('#ccLayoutIcon'), framed ? 'i-monitor' : 'i-smartphone');
  }
  function setLayout(pref) {
    try { localStorage.setItem('portfolio-layout', pref); } catch (e) { /* ignore */ }
    const run = () => applyLayout();
    if (document.startViewTransition && !ui.reduceMotion()) document.startViewTransition(run); else run();
  }

  /* =====================================================================
     Clock (status bar, lock screen, "Today" header)
     =================================================================== */
  let clockTimer = null;
  function tickClock() {
    const now = new Date();
    const locale = ui.getLang() === 'id' ? 'id-ID' : 'en-US';
    const time = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).format(now);
    const date = new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(now);
    const today = new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(now).toUpperCase();
    $$('[data-clock="time"]').forEach((n) => { n.textContent = time; });
    $$('[data-clock="date"]').forEach((n) => { n.textContent = date; });
    $$('[data-clock="today"]').forEach((n) => { n.textContent = today; });
    clearTimeout(clockTimer);
    clockTimer = setTimeout(tickClock, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 30);
  }

  /* =====================================================================
     Screen state + inert bookkeeping
     =================================================================== */
  function setScreenState() {
    screen.dataset.state = state.locked ? 'locked' : state.app ? 'app' : 'home';
    lock.inert = !state.locked;
    home.inert = state.locked || !!state.app;
    sidebar.inert = state.locked;
    $$('[data-nav]').forEach((n) => {
      const on = !state.locked && (n.dataset.nav === (state.app || 'home'));
      n.classList.toggle('is-active', on);
      if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
    });
    islandRest();
  }

  /* =====================================================================
     Lock screen
     =================================================================== */
  function enterHome() {
    const items = [...$$('.home-page > *', home), ...$$('.dock .app-tile', home)];
    items.forEach((n, i) => n.style.setProperty('--i', String(i % 14)));
    home.classList.remove('is-entering');
    void home.offsetWidth;
    home.classList.add('is-entering');
    setTimeout(() => home.classList.remove('is-entering'), 1200);
    $$('.widget-stats [data-count]').forEach((n) => ui.countUp(n));
  }

  function unlock({ instant = false } = {}) {
    if (!state.locked) return;
    state.locked = false;
    setScreenState();
    setTimeout(() => lock.style.removeProperty('--lock-y'), 500);
    if (!instant) { enterHome(); ui.haptic(10); }
    const route = parse(location.hash);
    if (route.view === 'lock') history.replaceState({ depth: depth(), from: '#/' }, '', '#/home');
    if (html.dataset.frame === 'full') islandToast(t('island.open'), 2400, 'status');
    requestAnimationFrame(() => {
      if (state.app) return;
      const first = $('.home-page .app-tile, .home-page .widget', home);
      if (lock.contains(document.activeElement) || document.activeElement === document.body) first && first.focus({ preventScroll: true });
    });
  }

  function lockScreen() {
    closeAllLayers();
    closeIslandPanel();
    exitEdit();
    state.locked = true;
    setScreenState();
    ui.haptic(14);
    requestAnimationFrame(() => $('#unlockBtn').focus({ preventScroll: true }));
  }

  function initLock() {
    let g = null;
    lock.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a')) return;
      g = { y: e.clientY, lastY: e.clientY, t: performance.now(), v: 0, moved: false };
      try { lock.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    lock.addEventListener('pointermove', (e) => {
      if (!g) return;
      const s = ui.screenScale();
      const d = (e.clientY - g.y) / s;
      if (!g.moved && Math.abs(d) < 5) return;
      g.moved = true;
      lock.classList.add('is-dragging');
      lock.style.setProperty('--lock-y', `${d < 0 ? d : d * 0.18}px`);
      const now = performance.now();
      g.v = (e.clientY - g.lastY) / s / Math.max(1, now - g.t);
      g.lastY = e.clientY; g.t = now;
    });
    const end = (e) => {
      if (!g) return;
      const s = ui.screenScale();
      const d = (e.clientY - g.y) / s;
      lock.classList.remove('is-dragging');
      if (!g.moved) unlock();
      else if (d < -screen.offsetHeight * 0.15 || g.v < -0.45) unlock();
      else lock.style.removeProperty('--lock-y');
      g = null;
    };
    lock.addEventListener('pointerup', end);
    lock.addEventListener('pointercancel', () => { g = null; lock.classList.remove('is-dragging'); lock.style.removeProperty('--lock-y'); });
    lock.addEventListener('wheel', (e) => { if (state.locked && e.deltaY > 10) unlock(); }, { passive: true });
    $('#unlockBtn').addEventListener('click', (e) => { e.stopPropagation(); unlock(); });
  }

  /* =====================================================================
     Router — #/home, #/<app>, #/projects/<key>; history keeps depth + parent
     =================================================================== */
  function parse(hash) {
    const h = (hash || '').replace(/^#\/?/, '');
    if (!h || h === 'lock') return { view: 'lock' };
    const [a, sub] = h.split('/');
    if (a === 'home') return { view: 'home' };
    const app = APPS.includes(a) ? a : LEGACY[a];
    if (!app) return { view: 'home' };
    if (app === 'projects' && sub && PF.apps && PF.apps.hasProject(decodeURIComponent(sub))) {
      return { view: 'app', app, sub: decodeURIComponent(sub) };
    }
    return { view: 'app', app };
  }
  const toHash = (r) => (r.view === 'lock' ? '#/' : r.view === 'home' ? '#/home' : `#/${r.app}${r.sub ? `/${encodeURIComponent(r.sub)}` : ''}`);
  const depth = () => (history.state && history.state.depth) || 0;

  function go(route, { replace = false, source = null } = {}) {
    const hash = toHash(route);
    if (hash !== location.hash) {
      if (replace) history.replaceState({ depth: depth(), from: history.state && history.state.from }, '', hash);
      else history.pushState({ depth: depth() + 1, from: location.hash || '#/home' }, '', hash);
    }
    render(route, { source });
  }

  function render(route, { source = null, instant = false } = {}) {
    if (route.view === 'lock') { if (!state.locked) lockScreen(); return; }
    if (state.locked) unlock({ instant: true });
    closeIslandPanel();
    if (route.view === 'home') { if (state.app) closeApp(); return; }
    let justOpened = false;
    if (state.app !== route.app) {
      if (state.app) switchApp(route.app); else openApp(route.app, source, { instant });
      justOpened = true;
    }
    if (route.app === 'projects') showDetail(route.sub || null, { source, instant: instant || justOpened });
  }

  function back() {
    if (state.app === 'projects' && state.sub) {
      const parent = { view: 'app', app: 'projects' };
      if (depth() > 0 && history.state && history.state.from === toHash(parent)) history.back();
      else go(parent, { replace: true });
      return;
    }
    if (state.app) {
      if (depth() > 0 && history.state && (history.state.from === '#/home' || history.state.from === '#/' || !history.state.from)) history.back();
      else go({ view: 'home' }, { replace: true });
    }
  }

  window.addEventListener('popstate', () => render(parse(location.hash)));

  /* =====================================================================
     App windows — open (zoom out of the icon), close (back into it)
     =================================================================== */
  const screenRadius = () => (html.dataset.frame === 'framed' ? 55 : 0);

  function isVisibleIn(node, container) {
    if (!node || !container.contains(node) && !screen.contains(node)) return false;
    const r = node.getBoundingClientRect();
    const c = container.getBoundingClientRect();
    return r.width > 4 && r.right > c.left + 4 && r.left < c.right - 4 && r.bottom > c.top && r.top < c.bottom;
  }
  /* best on-screen icon for an app (home page, dock, sidebar) */
  function findIcon(app) {
    const candidates = [
      ...$$(`.home-pages [data-open="${app}"] .app-icon, .home-pages [data-open="${app}"].widget`, home),
      ...$$(`.dock [data-open="${app}"] .app-icon`, home),
      ...$$(`.sidebar [data-nav="${app}"] .tile-icon`),
    ];
    return candidates.find((n) => isVisibleIn(n, html.dataset.layout === 'tablet' ? screen : workspace)) || null;
  }

  function launchCover(win, app) {
    let cover = win.querySelector(':scope > .app-launch');
    if (!cover) {
      cover = el('div', `app-launch ${APP_META[app].icon}`);
      cover.setAttribute('aria-hidden', 'true');
      cover.appendChild(ui.makeIcon(APP_META[app].glyph));
      win.appendChild(cover);
    }
    return cover;
  }

  /* Corner radius of a source shape in screen-local px (handles % radii and
     scaled ancestors such as the receding home screen). */
  function sourceRadius(node, rect) {
    const v = getComputedStyle(node).borderTopLeftRadius;
    if (v.endsWith('%')) return (parseFloat(v) / 100) * rect.w;
    return (parseFloat(v) || 0) * (rect.w / (node.offsetWidth || rect.w));
  }

  /* Spatial morph keyframes. The window keeps a UNIFORM scale (content is
     never squashed) and a clip-path inset reveals it from the source's exact
     shape — the way an app grows out of its icon on iOS.
     rect = source box in the same coordinate space as `node`. */
  function morph(node, rect, radius, endRadius) {
    const W = node.offsetWidth; const H = node.offsetHeight;
    const s = Math.max(rect.w / W, rect.h / H);
    const cx = Math.max(0, (W - rect.w / s) / 2);
    const cy = Math.max(0, (H - rect.h / s) / 2);
    const tx = rect.x + rect.w / 2 - (s * W) / 2;
    const ty = rect.y + rect.h / 2 - (s * H) / 2;
    return {
      small: { transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`, clipPath: `inset(${cy}px ${cx}px ${cy}px ${cx}px round ${radius / s}px)` },
      full: { transformOrigin: '0 0', transform: 'translate(0px, 0px) scale(1)', clipPath: `inset(0px 0px 0px 0px round ${endRadius}px)` },
    };
  }
  const OPEN_MS = 620;
  const CLOSE_MS = 560;
  function animating(node, anim) {
    node.classList.add('is-animating');
    const off = () => node.classList.remove('is-animating');
    anim.addEventListener('finish', off);
    anim.addEventListener('cancel', off);
    return anim;
  }

  function openApp(app, source, { instant = false } = {}) {
    const win = appWin(app);
    if (!win) return;
    state.app = app;
    state.sub = null;
    state.recents = [app, ...state.recents.filter((a) => a !== app)].slice(0, 8);
    win.getAnimations().forEach((a) => a.cancel());
    win.classList.remove('is-closing', 'has-detail', 'expand-mode');
    win.classList.add('is-open');
    win.inert = false;
    win.removeAttribute('aria-hidden');
    home.classList.add('is-behind');
    setScreenState();

    let src = source;
    if (src && !src.matches('.app-icon, .tile-icon, .widget')) src = src.querySelector('.app-icon, .tile-icon') || src;
    if (!src || !isVisibleIn(src, html.dataset.layout === 'tablet' ? screen : workspace)) src = null;

    if (!instant) {
      if (ui.reduceMotion()) {
        win.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      } else if (!src) {
        animating(win, win.animate(
          [{ opacity: 0, transform: 'scale(0.94)', transformOrigin: '50% 50%' }, { opacity: 1, transform: 'scale(1)', transformOrigin: '50% 50%' }],
          { duration: 460, easing: ui.EASE },
        ));
      } else {
        const r = ui.localRect(src, workspace);
        const m = morph(win, r, sourceRadius(src, r), screenRadius());
        animating(win, win.animate([m.small, m.full], { duration: OPEN_MS, easing: ui.EASE }));
        // the icon artwork dissolves into the app while it grows
        launchCover(win, app).animate(
          [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }],
          { duration: OPEN_MS, easing: 'linear' },
        );
      }
      ui.haptic(6);
    }
    if (PF.apps) PF.apps.onOpen(app, win);
    setTimeout(() => {
      const title = win.querySelector('.app-page[data-page="root"] .large-title, .app-page[data-page="root"] h2');
      if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    }, instant ? 0 : 380);
  }

  function finishClose(win) {
    win.classList.remove('is-open', 'is-closing', 'has-detail', 'expand-mode', 'is-dragging');
    win.style.transform = '';
    win.style.transformOrigin = '';
    win.style.opacity = '';
    win.inert = true;
    win.setAttribute('aria-hidden', 'true');
    const detail = win.querySelector('.app-page--detail');
    if (detail) { detail.style.transform = ''; detail.inert = true; }
    const root = win.querySelector('.app-page[data-page="root"]');
    if (root) { root.style.transform = ''; root.inert = false; }
  }

  function closeApp() {
    const app = state.app;
    if (!app) return;
    const win = appWin(app);
    state.app = null;
    state.sub = null;
    setScreenState();
    win.getAnimations().forEach((a) => a.cancel());
    win.classList.add('is-closing');
    home.classList.remove('is-behind');

    const gesture = pendingGesture; pendingGesture = null;
    const target = findIcon(app);
    // if a home-indicator drag left the window shrunk, continue from there
    const dragged = win.style.transform ? ui.localRect(win, workspace) : null;
    let anim;
    if (gesture && gesture.type === 'edge') {
      const W = win.offsetWidth;
      anim = win.animate([{ transform: `translateX(${gesture.dx}px)` }, { transform: `translateX(${W}px)` }], { duration: 420, easing: ui.EASE, fill: 'forwards' });
    } else if (ui.reduceMotion()) {
      anim = win.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
    } else if (!target) {
      anim = win.animate(
        [{ opacity: 1, transform: 'scale(1)', transformOrigin: '50% 50%' }, { opacity: 0, transform: 'scale(0.92)', transformOrigin: '50% 50%' }],
        { duration: 380, easing: ui.EASE, fill: 'forwards' },
      );
    } else {
      // the home screen is scaling back from 0.92 — aim for where the icon lands
      let r = ui.localRect(target, workspace);
      if (target.closest('.home')) {
        const W = workspace.offsetWidth; const H = workspace.offsetHeight;
        const ox = W * 0.5; const oy = H * 0.45; const k = 0.92;
        r = { x: ox + (r.x - ox) / k, y: oy + (r.y - oy) / k, w: r.w / k, h: r.h / k };
      }
      const m = morph(win, r, sourceRadius(target, ui.localRect(target, workspace)) / (target.closest('.home') ? 0.92 : 1), screenRadius());
      const from = dragged ? morph(win, dragged, screenRadius() || 40, screenRadius()).small : m.full;
      if (dragged) from.clipPath = `inset(0px 0px 0px 0px round ${(screenRadius() || 40) / (dragged.w / win.offsetWidth)}px)`;
      anim = win.animate([from, m.small], { duration: CLOSE_MS, easing: ui.EASE, fill: 'forwards' });
      launchCover(win, app).animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.78 }, { opacity: 1 }],
        { duration: CLOSE_MS, easing: 'linear', fill: 'forwards' },
      );
    }
    animating(win, anim);
    win.style.transform = '';
    win.style.transformOrigin = '';
    anim.onfinish = () => {
      finishClose(win);
      win.getAnimations().forEach((a) => a.cancel());
      win.querySelectorAll(':scope > .app-launch').forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
    };
    if (target) setTimeout(() => { const tile = target.closest('a, button'); if (tile && !home.inert) tile.focus({ preventScroll: true }); }, 60);
  }

  /* app → app (Spotlight, switcher, prev/next): cross-fade + scale */
  function switchApp(next) {
    const prev = state.app;
    const prevWin = appWin(prev);
    prevWin.getAnimations().forEach((a) => a.cancel());
    prevWin.classList.add('is-closing');
    const anim = prevWin.animate(
      [{ opacity: 1, transform: 'scale(1)', transformOrigin: '50% 50%' }, { opacity: 0, transform: 'scale(0.95)', transformOrigin: '50% 50%' }],
      { duration: 340, easing: ui.EASE, fill: 'forwards' },
    );
    anim.onfinish = () => { finishClose(prevWin); anim.cancel(); };
    state.app = null;
    openApp(next, null);
  }

  function stepApp(delta) {
    if (state.locked) unlock();
    const i = state.app ? APPS.indexOf(state.app) : (delta > 0 ? -1 : 0);
    const next = APPS[(i + delta + APPS.length) % APPS.length];
    go({ view: 'app', app: next });
  }
  function shuffleApp() {
    const pool = APPS.filter((a) => a !== state.app);
    go({ view: 'app', app: pool[Math.floor(Math.random() * pool.length)] });
  }

  /* =====================================================================
     Pushed detail page (Projects → project). From a Today card the card
     itself expands into the page; otherwise it slides in from the right.
     =================================================================== */
  function showDetail(key, { source = null, instant = false } = {}) {
    const win = appWin('projects');
    const page = win.querySelector('.app-page--detail');
    const root = win.querySelector('.app-page[data-page="root"]');
    if (key) {
      const changed = state.sub !== key;
      state.sub = key;
      if (changed) PF.apps.fillProject(key);
      if (win.classList.contains('has-detail')) {
        if (changed) { page.querySelector('.app-scroll').scrollTop = 0; page.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' }); }
        return;
      }
      page.querySelector('.app-scroll').scrollTop = 0;
      const card = source && source.closest && source.closest('.tc-card');
      if (instant || ui.reduceMotion()) {
        page.style.transition = 'none';
        win.classList.add('has-detail', 'expand-mode');
        void page.offsetWidth;
        page.style.transition = '';
        if (ui.reduceMotion() && !instant) page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
      } else if (card && isVisibleIn(card, win)) {
        const r = ui.localRect(card, win);
        page.style.transition = 'none';
        win.classList.add('has-detail', 'expand-mode');
        void page.offsetWidth;
        page.style.transition = '';
        const m = morph(page, r, sourceRadius(card, r), 0);
        animating(page, page.animate([m.small, m.full], { duration: OPEN_MS, easing: ui.EASE }));
      } else {
        win.classList.remove('expand-mode');
        win.classList.add('has-detail');
      }
      page.inert = false;
      root.inert = true;
      setTimeout(() => { const h = $('#pd-title'); h.tabIndex = -1; h.focus({ preventScroll: true }); }, instant ? 0 : 420);
    } else if (state.sub || win.classList.contains('has-detail')) {
      const prevKey = state.sub;
      state.sub = null;
      root.inert = false;
      page.inert = true;
      const gesture = pendingGesture; pendingGesture = null;
      const card = prevKey && win.querySelector(`.tc-card[data-project="${prevKey}"]`);
      const done = (anim) => {
        page.style.transition = 'none';
        win.classList.remove('has-detail', 'expand-mode');
        page.style.transform = '';
        root.style.transform = '';
        void page.offsetWidth;
        page.style.transition = '';
        if (anim) anim.cancel();
      };
      if (gesture && gesture.type === 'edge') {
        const W = win.offsetWidth;
        const a = page.animate([{ transform: `translateX(${gesture.dx}px)` }, { transform: `translateX(${W}px)` }], { duration: 420, easing: ui.EASE, fill: 'forwards' });
        root.style.transform = '';
        a.onfinish = () => done(a);
      } else if (!ui.reduceMotion() && win.classList.contains('expand-mode') && card && isVisibleIn(card, win)) {
        const r = ui.localRect(card, win);
        const m = morph(page, r, sourceRadius(card, r), 0);
        const a = animating(page, page.animate([m.full, m.small], { duration: CLOSE_MS, easing: ui.EASE, fill: 'forwards' }));
        a.onfinish = () => done(a);
      } else {
        win.classList.remove('expand-mode', 'has-detail');
      }
      if (card) setTimeout(() => card.focus({ preventScroll: true }), 300);
    }
  }

  function openProject(key, source) {
    if (state.locked) unlock();
    go({ view: 'app', app: 'projects', sub: key }, { source });
  }

  /* =====================================================================
     Scroll effects: progressive navbar glass, small title, hero shrink
     =================================================================== */
  function bindScrollEffects(scroller) {
    const page = scroller.closest('.app-page');
    const nav = page.querySelector('.navbar');
    const title = scroller.querySelector('.large-title');
    const hero = scroller.querySelector('.detail-hero');
    let ticking = false;
    const update = () => {
      ticking = false;
      const st = scroller.scrollTop;
      if (hero) {
        const p = clamp(st / Math.max(1, hero.offsetHeight - nav.offsetHeight), 0, 1);
        scroller.style.setProperty('--hero', p.toFixed(3));
        nav.style.setProperty('--nav-glass', clamp((p - 0.75) * 4, 0, 1).toFixed(3));
        nav.style.setProperty('--nav-title', clamp((p - 0.85) * 6, 0, 1).toFixed(3));
        nav.classList.toggle('is-solid', p > 0.85);
        return;
      }
      nav.style.setProperty('--nav-glass', clamp(st / 36, 0, 1).toFixed(3));
      if (title) {
        const threshold = title.offsetTop + title.offsetHeight - nav.offsetHeight;
        nav.style.setProperty('--nav-title', clamp((st - threshold + 6) / 18, 0, 1).toFixed(3));
        title.style.setProperty('--stretch', clamp(-st / 120, 0, 1).toFixed(3));
      }
    };
    scroller.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Pull to refresh with a rubber-band feel (touch) */
  function bindPullToRefresh(scroller) {
    const app = scroller.closest('.app');
    const title = scroller.querySelector('.large-title');
    let startY = null; let pull = 0; let busy = false;
    scroller.addEventListener('touchstart', (e) => {
      if (busy || scroller.scrollTop > 0 || e.touches.length !== 1) { startY = null; return; }
      startY = e.touches[0].clientY; pull = 0;
      scroller.classList.remove('is-releasing');
    }, { passive: true });
    scroller.addEventListener('touchmove', (e) => {
      if (startY === null) return;
      const d = (e.touches[0].clientY - startY) / ui.screenScale();
      if (d <= 0 || scroller.scrollTop > 0) { if (pull === 0) startY = null; return; }
      e.preventDefault();
      pull = Math.min(120, d * 0.45);
      scroller.style.setProperty('--pull-y', `${pull}px`);
      scroller.style.setProperty('--pull', clamp(pull / 64, 0, 1).toFixed(3));
      if (title) title.style.setProperty('--stretch', clamp(pull / 120, 0, 1).toFixed(3));
    }, { passive: false });
    const release = () => {
      if (startY === null) return;
      startY = null;
      scroller.classList.add('is-releasing');
      if (title) title.style.setProperty('--stretch', '0');
      if (pull >= 64) {
        busy = true;
        scroller.classList.add('is-refreshing');
        scroller.style.setProperty('--pull-y', '56px');
        ui.haptic(10);
        setTimeout(() => {
          if (PF.apps) PF.apps.refresh(app.dataset.app, app);
          islandToast(t('toast.updated'), 1600);
          scroller.style.setProperty('--pull-y', '0px');
          scroller.style.setProperty('--pull', '0');
          scroller.classList.remove('is-refreshing');
          busy = false;
        }, 900);
      } else {
        scroller.style.setProperty('--pull-y', '0px');
        scroller.style.setProperty('--pull', '0');
      }
      pull = 0;
    };
    scroller.addEventListener('touchend', release);
    scroller.addEventListener('touchcancel', release);
  }

  /* =====================================================================
     Gestures: edge swipe-back, home indicator
     =================================================================== */
  function initEdgeSwipe() {
    $$('.edge-swipe').forEach((edge) => {
      const win = edge.closest('.app');
      let g = null;
      edge.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const detail = win.classList.contains('has-detail') ? win.querySelector('.app-page--detail') : null;
        g = { x: e.clientX, lastX: e.clientX, t: performance.now(), v: 0, dx: 0, target: detail || win, detail: !!detail };
        g.target.classList.add('is-dragging');
        win.classList.add('is-dragging');
        try { edge.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      edge.addEventListener('pointermove', (e) => {
        if (!g) return;
        const s = ui.screenScale();
        g.dx = Math.max(0, (e.clientX - g.x) / s);
        const now = performance.now();
        g.v = (e.clientX - g.lastX) / s / Math.max(1, now - g.t);
        g.lastX = e.clientX; g.t = now;
        g.target.style.transform = `translateX(${g.dx}px)`;
        if (g.detail) {
          const root = win.querySelector('.app-page[data-page="root"]');
          root.style.transform = `translateX(${-28 + (28 * g.dx) / win.offsetWidth}%)`;
        }
      });
      const end = () => {
        if (!g) return;
        const W = win.offsetWidth;
        const commit = g.dx > W * 0.33 || g.v > 0.5;
        g.target.classList.remove('is-dragging');
        win.classList.remove('is-dragging');
        if (commit) {
          pendingGesture = { type: 'edge', dx: g.dx };
          g.target.style.transform = '';
          back();
        } else {
          const from = g.target.style.transform;
          g.target.style.transform = '';
          g.target.animate([{ transform: from }, { transform: 'translateX(0px)' }], { duration: 480, easing: ui.EASE });
          if (g.detail) win.querySelector('.app-page[data-page="root"]').style.transform = '';
        }
        g = null;
      };
      edge.addEventListener('pointerup', end);
      edge.addEventListener('pointercancel', end);
    });
  }

  function initHomeIndicator() {
    const hi = $('#homeIndicator');
    let g = null;
    hi.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      g = { y: e.clientY, dy: 0, moved: false };
      try { hi.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    hi.addEventListener('pointermove', (e) => {
      if (!g) return;
      g.dy = Math.min(0, (e.clientY - g.y) / ui.screenScale());
      if (Math.abs(g.dy) > 6) g.moved = true;
      if (g.moved && state.app) {
        const H = screen.offsetHeight;
        const k = 1 - Math.min(0.5, Math.abs(g.dy) / H);
        appWin(state.app).style.transform = `translateY(${g.dy * 0.6}px) scale(${k})`;
        appWin(state.app).style.transformOrigin = '50% 100%';
      }
    });
    const end = () => {
      if (!g) return;
      const H = screen.offsetHeight;
      const win = state.app && appWin(state.app);
      const dy = g.dy; const moved = g.moved;
      g = null;
      // going home keeps the shrunk transform: closeApp() continues the morph from it
      if (!moved) { if (state.app) goHome(); return; }
      if (Math.abs(dy) > H * 0.38) {
        if (win) { const from = win.style.transform; win.style.transform = ''; win.style.transformOrigin = ''; win.animate([{ transform: from, transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }], { duration: 420, easing: ui.EASE }); }
        openSwitcher();
      } else if (Math.abs(dy) > 40) { if (state.app) goHome(); else openSwitcher(); }
      else if (win) { const from = win.style.transform; win.style.transform = ''; win.style.transformOrigin = ''; win.animate([{ transform: from, transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }], { duration: 480, easing: ui.EASE }); }
    };
    hi.addEventListener('pointerup', end);
    hi.addEventListener('pointercancel', end);
  }

  function goHome() {
    if (state.locked) { unlock(); return; }
    if (!state.app) return;
    if (depth() > 0 && history.state && history.state.from === '#/home' && !state.sub) history.back();
    else go({ view: 'home' }, { replace: false });
  }

  /* =====================================================================
     Home screen: pages + dots, pull-down Spotlight, edit mode
     =================================================================== */
  function initHome() {
    const pages = $('#homePages');
    const dots = $$('#pageDots button');
    pages.addEventListener('scroll', () => {
      const i = Math.round(pages.scrollLeft / Math.max(1, pages.clientWidth));
      dots.forEach((d, j) => d.setAttribute('aria-selected', String(i === j)));
    }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => pages.scrollTo({ left: i * pages.clientWidth, behavior: ui.reduceMotion() ? 'auto' : 'smooth' })));

    // pull down (vertical drag) on the home pages → Spotlight
    let g = null; let suppress = false;
    pages.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || state.editing) return;
      g = { x: e.clientX, y: e.clientY, pull: 0, vertical: null };
    });
    pages.addEventListener('pointermove', (e) => {
      if (!g) return;
      const s = ui.screenScale();
      const dx = (e.clientX - g.x) / s; const dy = (e.clientY - g.y) / s;
      if (g.vertical === null && Math.hypot(dx, dy) > 8) g.vertical = Math.abs(dy) > Math.abs(dx) && dy > 0;
      if (!g.vertical) return;
      g.pull = clamp(dy / 90, 0, 1);
      home.style.setProperty('--pull', g.pull.toFixed(3));
      if (g.pull > 0.15) suppress = true;
    });
    const end = () => {
      if (!g) return;
      if (g.vertical && g.pull >= 1) openSpotlight();
      home.style.setProperty('--pull', '0');
      g = null;
      setTimeout(() => { suppress = false; }, 0);
    };
    pages.addEventListener('pointerup', end);
    pages.addEventListener('pointercancel', end);
    pages.addEventListener('pointerleave', end);
    pages.addEventListener('click', (e) => { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);

    // long-press / right-click on icons + widgets → quick actions & edit mode
    $$('.home .app-tile, .home .widget').forEach((tile) => {
      ui.contextMenu.bind(tile, () => {
        const items = [];
        const app = tile.dataset.open;
        if (app) items.push({ label: t('menu.open'), icon: 'i-external', onSelect: () => tile.click() });
        if (app) items.push({ label: t('menu.share'), icon: 'i-share', onSelect: () => copyLink(`${location.href.split('#')[0]}#/${app}`) });
        items.push({ label: t('menu.edit'), icon: 'i-pencil', onSelect: enterEdit });
        return items;
      });
    });
    home.addEventListener('click', (e) => {
      if (!state.editing) return;
      if (e.target.closest('#editDone')) return;
      e.preventDefault(); e.stopPropagation();
      if (!e.target.closest('.app-tile, .widget')) exitEdit();
    }, true);
    $('#editDone').addEventListener('click', exitEdit);
  }
  function enterEdit() {
    state.editing = true;
    home.classList.add('is-editing');
    $('#editDone').hidden = false;
    ui.haptic(15);
  }
  function exitEdit() {
    if (!state.editing) return;
    state.editing = false;
    home.classList.remove('is-editing');
    $('#editDone').hidden = true;
  }

  /* =====================================================================
     Dynamic Island
     =================================================================== */
  const island = $('#island');
  const islandPill = $('#islandPill');
  const islandPanel = $('#islandPanel');
  const islandLabel = $('#islandLabel');
  let islandTimer = null;

  function islandRest() {
    if (islandTimer) return;
    const playing = document.body.classList.contains('is-playing');
    const framed = html.dataset.frame === 'framed';
    let mode = 'idle';
    if (playing) mode = 'music';
    else if (framed && !state.locked) mode = 'status';
    island.dataset.mode = mode;
    islandLabel.textContent = mode === 'music' ? 'Ribuan Memori' : t('island.open');
    islandPill.setAttribute('aria-label', mode === 'music' ? 'Now playing: Ribuan Memori — open Music' : `${t('status.available')} — ${t('common.open')}`);
  }
  function islandToast(text, ms = 1800, mode = 'toast') {
    clearTimeout(islandTimer);
    island.dataset.mode = mode;
    islandLabel.textContent = text;
    ui.haptic(6);
    islandTimer = setTimeout(() => { islandTimer = null; islandRest(); }, ms);
  }
  function closeIslandPanel() {
    if (islandPanel.hidden) return;
    islandPanel.hidden = true;
    islandPill.setAttribute('aria-expanded', 'false');
  }
  function initIsland() {
    islandPill.addEventListener('click', () => {
      if (island.dataset.mode === 'music') { closeIslandPanel(); if (state.locked) unlock(); go({ view: 'app', app: 'music' }); return; }
      const open = islandPanel.hidden;
      islandPanel.hidden = !open;
      islandPill.setAttribute('aria-expanded', String(open));
      if (open) ui.haptic(8);
    });
    islandPanel.addEventListener('click', (e) => { if (e.target.closest('a, button')) setTimeout(closeIslandPanel, 0); });
    document.addEventListener('pointerdown', (e) => { if (!island.contains(e.target)) closeIslandPanel(); });
  }

  /* =====================================================================
     Control Center
     =================================================================== */
  const cc = $('#controlCenter');
  let ccOpen = false; let ccFocus = null;
  const ccLayer = { root: cc, dark: true, close: () => closeCC() };
  function openCC() {
    if (ccOpen) return;
    closeAllLayers();
    ccOpen = true;
    ccFocus = document.activeElement;
    $$('.cc-tile', cc).forEach((n, i) => n.style.setProperty('--i', String(i)));
    syncPrefs();
    ui.showRoot(cc);
    ui.pushLayer(ccLayer);
    ui.haptic(8);
    requestAnimationFrame(() => { const f = $('.cc-toggle', cc); if (f) f.focus({ preventScroll: true }); });
  }
  function closeCC() {
    if (!ccOpen) return;
    ccOpen = false;
    ui.hideRoot(cc, 320);
    ui.popLayer(ccLayer);
    ui.restoreFocus(ccFocus);
  }
  function initCC() {
    let g = null;
    cc.addEventListener('pointerdown', (e) => { if (e.target === cc || e.target.classList.contains('cc-hint')) g = { y: e.clientY }; });
    cc.addEventListener('pointerup', (e) => {
      if (!g) return;
      const dy = (e.clientY - g.y) / ui.screenScale();
      g = null;
      closeCC(); // tap outside the tiles or swipe up closes
      void dy;
    });
    // vertical volume tile
    const tile = $('.cc-slider', cc);
    const range = $('#ccVolume');
    const setFromY = (clientY) => {
      const r = tile.getBoundingClientRect();
      const v = clamp(1 - (clientY - r.top) / r.height, 0, 1);
      range.value = String(Math.round(v * 20) * 5);
      range.dispatchEvent(new Event('input', { bubbles: true }));
    };
    let dragging = false;
    tile.addEventListener('pointerdown', (e) => { dragging = true; try { tile.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } setFromY(e.clientY); });
    tile.addEventListener('pointermove', (e) => { if (dragging) setFromY(e.clientY); });
    tile.addEventListener('pointerup', () => { dragging = false; });
    range.addEventListener('input', () => tile.style.setProperty('--v', String(range.value / 100)));
    tile.style.setProperty('--v', String(range.value / 100));
    // status bar right side (and a pull-down from the top-right) opens it
    $('.sb-right').addEventListener('click', openCC);
    let pull = null;
    screen.addEventListener('pointerdown', (e) => {
      if (html.dataset.frame !== 'framed' || ccOpen) return;
      const p = ui.localPoint(e.clientX, e.clientY);
      if (p.y < 44 && p.x > screen.offsetWidth * 0.62) pull = { y: e.clientY };
    });
    screen.addEventListener('pointermove', (e) => {
      if (pull && (e.clientY - pull.y) / ui.screenScale() > 34) { pull = null; openCC(); }
    });
    screen.addEventListener('pointerup', () => { pull = null; });
  }

  /* =====================================================================
     App switcher — stacked cards of recently opened apps
     =================================================================== */
  const sw = $('#switcher');
  const swTrack = $('#switcherTrack');
  let swOpen = false; let swFocus = null;
  const swLayer = { root: sw, dark: true, close: () => closeSwitcher() };

  function buildCard(app) {
    const card = el('div', 'sw-card');
    card.dataset.app = app;
    const head = el('div', 'sw-head');
    const icon = el('span', `app-icon ${APP_META[app].icon}`);
    icon.appendChild(ui.makeIcon(APP_META[app].glyph));
    head.append(icon, el('span', null, appLabel(app)));
    const preview = el('button', 'sw-preview');
    preview.type = 'button';
    preview.setAttribute('aria-label', `${t('common.open')} ${appLabel(app)}`);
    const clone = el('div', 'sw-clone');
    const src = appWin(app);
    const copy = src.cloneNode(true);
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    copy.removeAttribute('id');
    copy.querySelectorAll('.edge-swipe, .app-launch').forEach((n) => n.remove());
    copy.classList.add('is-open');
    copy.classList.remove('is-closing');
    copy.style.cssText = '';
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    clone.style.width = `${workspace.offsetWidth}px`;
    clone.style.height = `${workspace.offsetHeight}px`;
    clone.appendChild(copy);
    preview.appendChild(clone);
    card.append(head, preview);
    // keep the original scroll position in the snapshot
    requestAnimationFrame(() => {
      const scrollers = $$('.app-scroll', src); const copies = $$('.app-scroll', copy);
      copies.forEach((c, i) => { if (scrollers[i]) c.scrollTop = scrollers[i].scrollTop; });
      clone.style.transform = `scale(${preview.offsetWidth / workspace.offsetWidth})`;
    });
    preview.addEventListener('click', () => {
      closeSwitcher(false);
      if (state.app !== app) go({ view: 'app', app });
    });
    // swipe the card up to remove it from recents
    let g = null;
    card.addEventListener('pointerdown', (e) => { g = { y: e.clientY, x: e.clientX, dy: 0, vertical: null }; });
    card.addEventListener('pointermove', (e) => {
      if (!g) return;
      const dy = (e.clientY - g.y) / ui.screenScale(); const dx = (e.clientX - g.x) / ui.screenScale();
      if (g.vertical === null && Math.hypot(dx, dy) > 8) { g.vertical = Math.abs(dy) > Math.abs(dx); if (g.vertical) { card.classList.add('is-dragging'); try { card.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } } }
      if (!g.vertical) return;
      g.dy = Math.min(0, dy);
      card.style.transform = `translateY(${g.dy}px)`;
      card.style.opacity = String(1 - Math.min(0.8, -g.dy / 400));
    });
    const end = () => {
      if (!g) return;
      card.classList.remove('is-dragging');
      if (g.vertical && g.dy < -110) {
        card.style.transform = 'translateY(-120%)';
        card.style.opacity = '0';
        state.recents = state.recents.filter((a) => a !== app);
        if (state.app === app) { state.app && (pendingGesture = null); closeApp(); history.replaceState({ depth: depth(), from: '#/' }, '', '#/home'); }
        setTimeout(() => { card.remove(); $('#switcherEmpty').hidden = state.recents.length > 0; }, 280);
        preview.addEventListener('click', (ev) => ev.stopImmediatePropagation(), { capture: true, once: true });
      } else if (g.vertical) {
        card.style.transform = ''; card.style.opacity = '';
        preview.addEventListener('click', (ev) => ev.stopImmediatePropagation(), { capture: true, once: true });
      }
      g = null;
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    return card;
  }

  function openSwitcher() {
    if (state.locked) unlock({ instant: true });
    closeAllLayers();
    swOpen = true;
    swFocus = document.activeElement;
    swTrack.innerHTML = '';
    state.recents.forEach((app) => swTrack.appendChild(buildCard(app)));
    $('#switcherEmpty').hidden = state.recents.length > 0;
    ui.showRoot(sw);
    ui.pushLayer(swLayer);
    ui.haptic(10);
    requestAnimationFrame(() => {
      const current = state.app && swTrack.querySelector(`[data-app="${state.app}"]`);
      if (current) current.scrollIntoView({ inline: 'center', block: 'nearest' });
      const f = swTrack.querySelector('.sw-preview') || $('.switcher-bar button', sw);
      f.focus({ preventScroll: true });
    });
  }
  function closeSwitcher(restore = true) {
    if (!swOpen) return;
    swOpen = false;
    ui.hideRoot(sw, 320);
    ui.popLayer(swLayer);
    if (restore) ui.restoreFocus(swFocus);
  }
  function initSwitcher() {
    sw.addEventListener('click', (e) => { if (e.target === sw || e.target === swTrack || e.target.id === 'switcherEmpty') closeSwitcher(); });
  }

  /* =====================================================================
     Spotlight search
     =================================================================== */
  const sp = $('#spotlight');
  const spInput = $('#spotlightInput');
  const spResults = $('#spotlightResults');
  const spSuggest = $('#spotlightSuggest');
  let spOpen = false; let spFocus = null; let spIndex = [];
  const spLayer = { root: sp, close: () => closeSpotlight() };

  function buildIndex() {
    const entries = [];
    const textOf = (root, sel) => { const n = root.querySelector(sel); return n ? n.textContent.trim() : ''; };
    APPS.forEach((app) => entries.push({ group: 'apps', app, title: appLabel(app), sub: '', hay: `${appLabel(app)} ${app}`, run: () => openFromSearch(app) }));
    (PF.apps ? PF.apps.projectEntries() : []).forEach((p) => entries.push({ group: 'projects', app: 'projects', title: p.title, sub: p.sub, hay: `${p.title} ${p.sub} ${p.search}`, run: () => { closeSpotlight(false); openProject(p.key); } }));
    $$('#app-experience .tl-item').forEach((n) => entries.push({ group: 'experience', app: 'experience', title: textOf(n, '.tl-title'), sub: `${textOf(n, '.tl-org')} · ${textOf(n, '.tl-date')}`, hay: `${n.dataset.search} ${n.textContent}`, run: () => openFromSearch('experience', n) }));
    $$('#app-education .tl-item').forEach((n) => entries.push({ group: 'education', app: 'education', title: textOf(n, '.tl-title'), sub: `${textOf(n, '.tl-org')} · ${textOf(n, '.tl-date')}`, hay: `${n.dataset.search} ${n.textContent}`, run: () => openFromSearch('education', n) }));
    $$('#app-skills .skill-list .row').forEach((n) => {
      const header = n.closest('.list').previousElementSibling;
      entries.push({ group: 'skills', app: 'skills', title: textOf(n, '.row-title'), sub: header ? header.textContent.trim() : '', hay: n.textContent, run: () => openFromSearch('skills', n) });
    });
    $$('#app-certificates .file').forEach((n) => entries.push({ group: 'certificates', app: 'certificates', title: textOf(n, '.file-text strong'), sub: textOf(n, '.file-text span'), hay: `${n.dataset.search} ${n.textContent}`, run: () => openFromSearch('certificates', n) }));
    $$('#app-contact .contact-card').forEach((n) => entries.push({ group: 'contact', app: 'contact', title: textOf(n, '.row-title'), sub: textOf(n, '.row-sub'), hay: `${n.textContent} contact kontak`, run: () => openFromSearch('contact', n) }));
    $$('#app-about [data-search]').forEach((n) => {
      const header = n.previousElementSibling;
      entries.push({ group: 'about', app: 'about', title: header && header.classList.contains('group-header') ? header.textContent.trim() : 'Mikal Raya Gumelar', sub: n.textContent.trim().slice(0, 80), hay: `${n.dataset.search} ${n.textContent}`, run: () => openFromSearch('about', n) });
    });
    spIndex = entries.map((e) => ({ ...e, hay: e.hay.toLowerCase() }));
  }

  function openFromSearch(app, node) {
    closeSpotlight(false);
    if (state.app !== app) go({ view: 'app', app });
    if (!node) return;
    setTimeout(() => {
      const fold = node.querySelector('.tl-card--fold');
      if (fold && !fold.classList.contains('is-expanded')) fold.querySelector('.tl-toggle').click();
      node.scrollIntoView({ block: 'center', behavior: ui.reduceMotion() ? 'auto' : 'smooth' });
      node.classList.remove('is-flash');
      void node.offsetWidth;
      node.classList.add('is-flash');
    }, 520);
  }

  function highlight(text, q) {
    const frag = document.createDocumentFragment();
    const i = q ? text.toLowerCase().indexOf(q) : -1;
    if (i < 0) { frag.appendChild(document.createTextNode(text)); return frag; }
    frag.appendChild(document.createTextNode(text.slice(0, i)));
    frag.appendChild(el('mark', null, text.slice(i, i + q.length)));
    frag.appendChild(document.createTextNode(text.slice(i + q.length)));
    return frag;
  }

  function renderSpotlight() {
    const q = spInput.value.trim().toLowerCase();
    $('#spotlightClear').hidden = !q;
    spResults.innerHTML = '';
    const showSuggest = !q;
    spSuggest.hidden = !showSuggest;
    $('.spotlight-label', sp).hidden = !showSuggest;
    $('#spotlightEmpty').hidden = true;
    if (showSuggest) return;
    const tokens = q.split(/\s+/).filter(Boolean);
    const hits = spIndex.filter((e) => tokens.every((tk) => e.hay.includes(tk)));
    if (!hits.length) { $('#spotlightEmpty').hidden = false; return; }
    const groups = {};
    hits.forEach((h) => { (groups[h.group] = groups[h.group] || []).push(h); });
    Object.keys(groups).forEach((g) => {
      const wrap = el('div', 'spot-group');
      wrap.appendChild(el('h3', 'group-header', t(`spot.${g}`)));
      const list = el('ul', 'list');
      groups[g].slice(0, 6).forEach((h) => {
        const li = el('li');
        const b = el('button', 'row spot-row');
        b.type = 'button';
        const tile = el('span', 'tile-icon');
        tile.style.setProperty('--tile', APP_META[h.app].tile);
        tile.appendChild(ui.makeIcon(APP_META[h.app].glyph === 'i-message-fill' ? 'i-message' : APP_META[h.app].glyph));
        const body = el('span', 'row-body');
        const text = el('span', 'row-text');
        const title = el('span', 'row-title'); title.appendChild(highlight(h.title, tokens[0]));
        text.appendChild(title);
        if (h.sub) text.appendChild(el('span', 'row-sub', h.sub));
        body.append(text, ui.makeIcon('i-chevron-right', 'row-chevron'));
        b.append(tile, body);
        b.addEventListener('click', h.run);
        li.appendChild(b);
        list.appendChild(li);
      });
      wrap.appendChild(list);
      spResults.appendChild(wrap);
    });
  }

  function openSpotlight() {
    if (state.locked) unlock();
    if (spOpen) { spInput.focus(); return; }
    closeAllLayers();
    spOpen = true;
    spFocus = document.activeElement;
    buildIndex();
    spSuggest.innerHTML = '';
    ['about', 'projects', 'contact', 'skills'].forEach((app) => {
      const b = el('button', 'app-tile pressable');
      b.type = 'button';
      const icon = el('span', `app-icon ${APP_META[app].icon}`);
      icon.appendChild(ui.makeIcon(APP_META[app].glyph));
      b.append(icon, el('span', 'app-label', appLabel(app)));
      b.addEventListener('click', () => openFromSearch(app));
      spSuggest.appendChild(b);
    });
    spInput.value = '';
    renderSpotlight();
    ui.showRoot(sp);
    ui.pushLayer(spLayer);
    spInput.focus({ preventScroll: true });
  }
  function closeSpotlight(restore = true) {
    if (!spOpen) return;
    spOpen = false;
    spInput.blur();
    ui.hideRoot(sp, 320);
    ui.popLayer(spLayer);
    if (restore) ui.restoreFocus(spFocus);
  }
  function initSpotlight() {
    spInput.addEventListener('input', renderSpotlight);
    spInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const first = $('.spot-row', spResults); if (first) first.click(); }
    });
    $('#spotlightClear').addEventListener('click', () => { spInput.value = ''; renderSpotlight(); spInput.focus(); });
    $('#spotlightCancel').addEventListener('click', () => closeSpotlight());
  }

  function closeAllLayers() {
    let guard = 6;
    while (ui.hasLayer() && guard--) ui.topLayer().close();
  }

  /* =====================================================================
     Preferences: theme, text size, motion, sound, language
     =================================================================== */
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  function isDark() {
    const a = html.getAttribute('data-theme');
    return a ? a === 'dark' : darkQuery.matches;
  }
  function updateMeta() {
    const manual = html.getAttribute('data-theme');
    $$('meta[name="theme-color"]').forEach((m) => {
      const dark = manual ? manual === 'dark' : (m.media || '').includes('dark');
      m.content = dark ? '#000000' : '#F2F2F7';
    });
  }
  function setPref(name, on) {
    if (name === 'dark') {
      const run = () => { html.setAttribute('data-theme', on ? 'dark' : 'light'); store('portfolio-theme', on ? 'dark' : 'light'); updateMeta(); syncPrefs(); };
      if (document.startViewTransition && !ui.reduceMotion()) document.startViewTransition(run); else run();
      islandToast(t(on ? 'toast.dark' : 'toast.light'), 1400);
    } else if (name === 'text') {
      html.classList.toggle('text-large', on);
      store('portfolio-text', on ? 'large' : 'normal');
    } else if (name === 'motion') {
      html.classList.toggle('reduce-motion', on);
      store('portfolio-motion', on ? 'reduced' : 'full');
    } else if (name === 'mute') {
      html.classList.toggle('is-muted', on);
      store('portfolio-mute', on ? '1' : null);
      if (PF.apps) PF.apps.setMuted(on);
    }
    syncPrefs();
  }
  function getPref(name) {
    if (name === 'dark') return isDark();
    if (name === 'text') return html.classList.contains('text-large');
    if (name === 'motion') return html.classList.contains('reduce-motion');
    if (name === 'mute') return html.classList.contains('is-muted');
    return false;
  }
  function syncPrefs() {
    $$('[data-pref]').forEach((inp) => { inp.checked = getPref(inp.dataset.pref); });
    $$('[data-pref-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(getPref(b.dataset.prefToggle))));
  }
  function initPrefs() {
    const m = read('portfolio-motion');
    if (m === 'reduced' || (m !== 'full' && motionQuery.matches)) html.classList.add('reduce-motion');
    if (read('portfolio-mute') === '1') html.classList.add('is-muted');
    $$('[data-pref]').forEach((inp) => inp.addEventListener('change', () => setPref(inp.dataset.pref, inp.checked)));
    $$('[data-pref-toggle]').forEach((b) => b.addEventListener('click', () => setPref(b.dataset.prefToggle, !getPref(b.dataset.prefToggle))));
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', () => { syncPrefs(); updateMeta(); });
    updateMeta();
    syncPrefs();
  }
  function toggleLang() {
    ui.setLang(ui.getLang() === 'en' ? 'id' : 'en');
    tickClock();
    islandToast(t('toast.lang'), 1500);
  }

  /* =====================================================================
     Shared actions
     =================================================================== */
  async function copyLink(url = location.href) {
    const ok = await ui.copyText(url);
    islandToast(ok ? t('toast.copied') : 'Could not copy', 1600);
  }
  async function confirmPrint() {
    const ok = await ui.alert({
      title: t('alert.print.title'),
      message: t('alert.print.msg'),
      actions: [{ label: t('common.cancel'), value: false, style: 'cancel' }, { label: t('alert.print.ok'), value: true, preferred: true }],
    });
    if (ok) window.print();
  }
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => islandToast(t('toast.fullscreen')));
      else islandToast(t('toast.fullscreen'));
    } else if (document.exitFullscreen) document.exitFullscreen();
  }

  function handleAction(action, node) {
    switch (action) {
      case 'back': back(); break;
      case 'go-home': closeSwitcher(false); if (state.app) go({ view: 'home' }); break;
      case 'lock': lockScreen(); break;
      case 'control-center': ccOpen ? closeCC() : openCC(); break;
      case 'app-switcher': openSwitcher(); break;
      case 'spotlight': openSpotlight(); break;
      case 'layout-full': setLayout('full'); break;
      case 'layout-phone': setLayout('phone'); break;
      case 'layout-toggle': closeCC(); setLayout(html.dataset.frame === 'framed' ? 'full' : 'phone'); break;
      case 'copy-link': copyLink(); break;
      case 'print': confirmPrint(); break;
      case 'language': toggleLang(); break;
      case 'fullscreen': toggleFullscreen(); break;
      case 'prev-app': closeSwitcher(false); stepApp(-1); break;
      case 'next-app': closeSwitcher(false); stepApp(1); break;
      case 'shuffle': closeSwitcher(false); shuffleApp(); break;
      default: if (PF.apps) PF.apps.action(action, node);
    }
  }

  function initDelegation() {
    document.addEventListener('click', (e) => {
      const act = e.target.closest('[data-action]');
      if (act) { e.preventDefault(); handleAction(act.dataset.action, act); return; }
      const open = e.target.closest('[data-open]');
      if (open) {
        e.preventDefault();
        const app = open.dataset.open;
        if (state.locked || open.hasAttribute('data-unlock')) { unlock(); setTimeout(() => go({ view: 'app', app }), ui.reduceMotion() ? 0 : 320); return; }
        if (ccOpen) closeCC();
        go({ view: 'app', app }, { source: open.querySelector('.app-icon, .tile-icon') || open });
        return;
      }
      const proj = e.target.closest('[data-open-project]');
      if (proj) { e.preventDefault(); openProject(proj.dataset.openProject, proj); return; }
      const nav = e.target.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        if (nav.dataset.nav === 'home') { if (state.app) go({ view: 'home' }); }
        else go({ view: 'app', app: nav.dataset.nav }, { source: nav.querySelector('.tile-icon') });
      }
    });
  }

  /* =====================================================================
     Keyboard
     =================================================================== */
  function initKeys() {
    document.addEventListener('keydown', (e) => {
      if (ui.hasLayer()) return; // layers handle their own keys
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.key === 'Escape') {
        if (!islandPanel.hidden) { closeIslandPanel(); return; }
        if (state.editing) { exitEdit(); return; }
        if (typing) { document.activeElement.blur(); return; }
        if (state.app) { e.preventDefault(); back(); }
        return;
      }
      if (typing) return;
      if (state.locked && ['Enter', ' ', 'ArrowUp', 'PageDown'].includes(e.key) && !e.target.closest('button, a')) { e.preventDefault(); unlock(); return; }
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openSpotlight(); return; }
      if (e.key === '[') { stepApp(-1); return; }
      if (e.key === ']') { stepApp(1); }
    });
  }

  /* Subtle wallpaper parallax following the pointer (desktop) */
  function initParallax() {
    const mesh = $('.wallpaper-mesh');
    let raf = null;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || ui.reduceMotion() || raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        mesh.style.setProperty('--px', `${(e.clientX / window.innerWidth - 0.5) * -16}px`);
        mesh.style.setProperty('--py', `${(e.clientY / window.innerHeight - 0.5) * -16}px`);
      });
    }, { passive: true });
  }

  /* =====================================================================
     Boot
     =================================================================== */
  function init() {
    applyLayout();
    let resizeTimer = null;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(applyLayout, 80); });
    tickClock();

    APPS.forEach((a) => { const w = appWin(a); if (w) { w.inert = true; w.setAttribute('aria-hidden', 'true'); } });
    $$('.app-page--detail').forEach((p) => { p.inert = true; });
    $$('.app-scroll').forEach((s) => { bindScrollEffects(s); if (!s.classList.contains('music-scroll') && !s.classList.contains('detail-scroll')) bindPullToRefresh(s); });

    initLock();
    initHome();
    initEdgeSwipe();
    initHomeIndicator();
    initIsland();
    initCC();
    initSwitcher();
    initSpotlight();
    initPrefs();
    initDelegation();
    initKeys();
    initParallax();
    document.addEventListener('pf:lang', () => { islandRest(); tickClock(); updateLayoutTile(); });

    // legacy single-page anchors → new routes
    const legacy = location.hash.replace(/^#/, '');
    if (legacy && !legacy.startsWith('/') && LEGACY[legacy]) history.replaceState({ depth: 0 }, '', `#/${LEGACY[legacy]}`);
    else if (legacy === 'home') history.replaceState({ depth: 0 }, '', '#/home');
    else history.replaceState({ depth: 0, from: null }, '', location.hash || location.pathname + location.search);

    const route = parse(location.hash);
    if (route.view === 'lock') { state.locked = true; setScreenState(); }
    else { state.locked = false; setScreenState(); render(route, { instant: true }); }

    // splash: at most ~1s, never blocks the content underneath
    const splash = $('#splash');
    const hideSplash = () => splash.classList.add('is-done');
    setTimeout(hideSplash, 850);
  }

  PF.os = {
    init, go, back, openProject, islandToast, islandRest, copyLink, unlock, lockScreen,
    openSpotlight, openSwitcher, openCC, state, APPS, APP_META, appWin, setPref, getPref,
  };
})();
