/* =========================================================================
   UI KIT (window.PF.ui)
   Helpers, i18n, the overlay layer stack (Esc, focus trap, inert), and the
   reusable overlay components: bottom sheet with detents, action sheet,
   alert, context menu, notification banner, spinner, count-up.
   ========================================================================= */
(function () {
  'use strict';

  const PF = (window.PF = window.PF || {});
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const screen = $('#screen');
  /* Motion curves come from tokens.css so CSS transitions and Web Animations
     share one feel (physical springs via linear() where supported). */
  const cssVar = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const EASE = cssVar('--ease-sheet', 'cubic-bezier(0.32, 0.72, 0, 1)');
  const BOUNCE = cssVar('--ease-spring', 'cubic-bezier(0.34, 1.56, 0.64, 1)');

  const reduceMotion = () => document.documentElement.classList.contains('reduce-motion');
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* Light haptic tick where supported (Android); silently ignored elsewhere */
  function haptic(ms = 8) {
    const activated = !navigator.userActivation || navigator.userActivation.hasBeenActive;
    if (navigator.vibrate && activated && !document.documentElement.classList.contains('is-muted')) {
      try { navigator.vibrate(ms); } catch (e) { /* ignore */ }
    }
  }

  function makeIcon(id, cls) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `icon${cls ? ` ${cls}` : ''}`);
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
  }
  function setIcon(svg, id) { const u = svg && svg.querySelector('use'); if (u) u.setAttribute('href', `#${id}`); }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* The device may be scaled (desktop frame) — convert client coords to the
     screen's own coordinate space so overlays and FLIP math stay exact. */
  function screenScale() {
    const r = screen.getBoundingClientRect();
    return r.width / screen.offsetWidth || 1;
  }
  function localRect(node, relTo = screen) {
    const s = screenScale();
    const r = node.getBoundingClientRect();
    const o = relTo.getBoundingClientRect();
    return { x: (r.left - o.left) / s, y: (r.top - o.top) / s, w: r.width / s, h: r.height / s };
  }
  function localPoint(clientX, clientY) {
    const s = screenScale();
    const o = screen.getBoundingClientRect();
    return { x: (clientX - o.left) / s, y: (clientY - o.top) / s };
  }

  /* ---------------------------------------------------------------------
     i18n — interface strings only; portfolio content stays as written.
     ------------------------------------------------------------------- */
  const STRINGS = {
    en: {
      'stage.eyebrow': 'Interactive portfolio', 'stage.full': 'Open Full Layout', 'stage.phone': 'Phone View', 'stage.jump': 'Jump to',
      'keys.search': 'Spotlight search', 'keys.home': 'Back / Home', 'keys.prevnext': 'Previous / next app',
      'a11y.lock': 'Lock screen', 'a11y.openMessages': 'Open Messages', 'a11y.openProjects': 'Open Projects', 'a11y.cc': 'Open Control Center',
      'island.open': 'Open to work', 'status.available': 'Available for work',
      'lock.role': 'Role', 'lock.location': 'Location', 'lock.status': 'Status', 'lock.hint': 'Swipe up or scroll to unlock',
      'time.now': 'now',
      'app.home': 'Home', 'app.about': 'About', 'app.projects': 'Projects', 'app.experience': 'Experience', 'app.education': 'Education',
      'app.skills': 'Skills', 'app.certificates': 'Certificates', 'app.contact': 'Messages', 'app.music': 'Music', 'app.resume': 'Resume',
      'widget.profile': 'Profile', 'widget.featured': 'Featured', 'widget.glance': 'At a Glance', 'widget.stack': 'Tech Stack',
      'widget.nowPlaying': 'Now Playing', 'widget.latest': 'Latest',
      'stat.projects': 'Projects', 'stat.tools': 'Tools', 'stat.certs': 'Certificates',
      'spotlight.pill': 'Search', 'spotlight.placeholder': 'Search portfolio', 'spotlight.suggest': 'Suggestions',
      'common.done': 'Done', 'common.cancel': 'Cancel', 'common.view': 'View', 'common.open': 'Open',
      'ca.message': 'message', 'ca.call': 'call', 'ca.mail': 'mail',
      'about.profile': 'Profile', 'about.photos': 'Photos', 'about.share': 'Share Profile', 'about.copy': 'Copy Profile Link', 'about.print': 'Print Portfolio',
      'filter.all': 'All', 'empty.title': 'No results found', 'empty.filter': 'Try another category.', 'empty.spelling': 'Check the spelling or try a new search.',
      'pd.get': 'Get', 'pd.source': 'Source', 'pd.noLinks': "Demo and source links aren't published yet.", 'pd.more': 'More Projects',
      'pd.role': 'Role', 'pd.category': 'Category', 'pd.by': 'By',
      'exp.lede': 'Work, projects and organisations — newest first.', 'exp.highlights': 'Highlights',
      'edu.summary': 'Summary', 'edu.gpa': 'Grade point average', 'edu.history': 'History',
      'skills.search': 'Search skills', 'skills.profile': 'Technical, analysis & soft skills', 'prefs.title': 'Preferences',
      'cc.title': 'Control Center', 'cc.dark': 'Dark Mode', 'cc.text': 'Larger Text', 'cc.motion': 'Reduce Motion', 'cc.mute': 'Mute Sound',
      'cc.lang': 'Language', 'cc.motionShort': 'Motion', 'cc.muteShort': 'Mute', 'cc.textShort': 'Text Size', 'cc.switcher': 'Switcher',
      'cc.fullscreen': 'Full Screen', 'cc.hint': 'Swipe up or tap outside to close',
      'cc.lock': 'Lock Screen', 'cc.fullLayout': 'Full Layout',
      'files.certs': 'Certifications', 'files.docs': 'Documents', 'files.pdf': 'PDF Document',
      'chat.stamp': 'iMessage · Today', 'chat.hi': 'Hi! Thanks for stopping by my portfolio.',
      'chat.reach': 'Reach me on WhatsApp, Instagram or email — or type a message below and send it through WhatsApp or Email.',
      'chat.tip': 'Tip: long-press (or right-click) a contact to copy it.', 'chat.name': 'Your name (optional)', 'chat.placeholder': 'Message',
      'switcher.empty': 'No recent apps',
      /* JS-only strings */
      'lang.name': 'English', 'lang.short': 'EN',
      'alert.cv.title': 'Download CV?', 'alert.cv.msg': '"Curriculum Vitae - Mikal Raya Gumelar.pdf" will be saved to your device.', 'alert.cv.ok': 'Download',
      'alert.print.title': 'Print Portfolio?', 'alert.print.msg': "Your browser's print dialog will open with a print-friendly layout.", 'alert.print.ok': 'Print',
      'toast.copied': 'Link copied', 'toast.copiedItem': 'Copied', 'toast.downloading': 'Downloading CV…', 'toast.searchFocused': 'Search focused',
      'toast.updated': 'Up to date', 'toast.fullscreen': 'Full screen unavailable', 'toast.audio': 'Audio tidak bisa diputar di browser ini',
      'toast.empty': 'Write a message first', 'toast.light': 'Light Mode', 'toast.dark': 'Dark Mode', 'toast.lang': 'Language: English',
      'banner.sent.title': 'Messages', 'banner.sent.wa': 'Opening WhatsApp with your message…', 'banner.sent.mail': 'Opening your email app…',
      'banner.cv': 'Your CV download has started.', 'banner.refresh': 'Everything is up to date.',
      'action.send.title': 'Send this message via', 'action.wa': 'WhatsApp', 'action.mail': 'Email',
      'menu.open': 'Open', 'menu.share': 'Share', 'menu.copy': 'Copy', 'menu.edit': 'Edit Home Screen', 'menu.details': 'View Details', 'menu.shareProject': 'Share Project',
      'share.title': 'Share', 'share.copy': 'Copy Link', 'share.more': 'More', 'share.print': 'Print', 'share.mail': 'Mail',
      'ql.open': 'Open Image', 'ql.hint': 'Drag up for a larger preview', 'chat.delivered': 'Delivered',
      'spot.apps': 'Apps', 'spot.projects': 'Projects', 'spot.experience': 'Experience', 'spot.education': 'Education', 'spot.skills': 'Skills',
      'spot.certificates': 'Certificates', 'spot.contact': 'Contact', 'spot.about': 'About',
    },
    id: {
      'stage.eyebrow': 'Portofolio interaktif', 'stage.full': 'Buka Tata Letak Penuh', 'stage.phone': 'Tampilan Ponsel', 'stage.jump': 'Lompat ke',
      'keys.search': 'Cari (Spotlight)', 'keys.home': 'Kembali / Beranda', 'keys.prevnext': 'App sebelum / berikutnya',
      'a11y.lock': 'Kunci layar', 'a11y.openMessages': 'Buka Pesan', 'a11y.openProjects': 'Buka Proyek', 'a11y.cc': 'Buka Pusat Kontrol',
      'island.open': 'Siap bekerja', 'status.available': 'Tersedia untuk bekerja',
      'lock.role': 'Peran', 'lock.location': 'Lokasi', 'lock.status': 'Status', 'lock.hint': 'Geser ke atas atau scroll untuk membuka',
      'time.now': 'sekarang',
      'app.home': 'Beranda', 'app.about': 'Tentang', 'app.projects': 'Proyek', 'app.experience': 'Pengalaman', 'app.education': 'Pendidikan',
      'app.skills': 'Keahlian', 'app.certificates': 'Sertifikat', 'app.contact': 'Pesan', 'app.music': 'Musik', 'app.resume': 'CV',
      'widget.profile': 'Profil', 'widget.featured': 'Unggulan', 'widget.glance': 'Sekilas', 'widget.stack': 'Tech Stack',
      'widget.nowPlaying': 'Sedang Diputar', 'widget.latest': 'Terbaru',
      'stat.projects': 'Proyek', 'stat.tools': 'Tools', 'stat.certs': 'Sertifikat',
      'spotlight.pill': 'Cari', 'spotlight.placeholder': 'Cari di portofolio', 'spotlight.suggest': 'Saran',
      'common.done': 'Selesai', 'common.cancel': 'Batal', 'common.view': 'Lihat', 'common.open': 'Buka',
      'ca.message': 'pesan', 'ca.call': 'telepon', 'ca.mail': 'email',
      'about.profile': 'Profil', 'about.photos': 'Foto', 'about.share': 'Bagikan Profil', 'about.copy': 'Salin Tautan Profil', 'about.print': 'Cetak Portofolio',
      'filter.all': 'Semua', 'empty.title': 'Tidak ada hasil', 'empty.filter': 'Coba kategori lain.', 'empty.spelling': 'Periksa ejaan atau coba kata lain.',
      'pd.get': 'Buka', 'pd.source': 'Kode', 'pd.noLinks': 'Tautan demo dan kode sumber belum dipublikasikan.', 'pd.more': 'Proyek Lainnya',
      'pd.role': 'Peran', 'pd.category': 'Kategori', 'pd.by': 'Oleh',
      'exp.lede': 'Kerja, proyek, dan organisasi — terbaru di atas.', 'exp.highlights': 'Sorotan',
      'edu.summary': 'Ringkasan', 'edu.gpa': 'Indeks prestasi kumulatif', 'edu.history': 'Riwayat',
      'skills.search': 'Cari keahlian', 'skills.profile': 'Keahlian teknis, analisis & soft skill', 'prefs.title': 'Preferensi',
      'cc.title': 'Pusat Kontrol', 'cc.dark': 'Mode Gelap', 'cc.text': 'Teks Lebih Besar', 'cc.motion': 'Kurangi Gerakan', 'cc.mute': 'Bisukan Suara',
      'cc.lang': 'Bahasa', 'cc.motionShort': 'Gerakan', 'cc.muteShort': 'Bisu', 'cc.textShort': 'Ukuran Teks', 'cc.switcher': 'Pengalih',
      'cc.fullscreen': 'Layar Penuh', 'cc.hint': 'Geser ke atas atau ketuk di luar untuk menutup',
      'cc.lock': 'Kunci Layar', 'cc.fullLayout': 'Tata Letak Penuh',
      'files.certs': 'Sertifikasi', 'files.docs': 'Dokumen', 'files.pdf': 'Dokumen PDF',
      'chat.stamp': 'iMessage · Hari ini', 'chat.hi': 'Halo! Terima kasih sudah mampir ke portofolio saya.',
      'chat.reach': 'Hubungi saya lewat WhatsApp, Instagram, atau email — atau tulis pesan di bawah lalu kirim lewat WhatsApp atau Email.',
      'chat.tip': 'Tips: tekan lama (atau klik kanan) kontak untuk menyalinnya.', 'chat.name': 'Nama kamu (opsional)', 'chat.placeholder': 'Pesan',
      'switcher.empty': 'Belum ada app terbaru',
      'lang.name': 'Bahasa Indonesia', 'lang.short': 'ID',
      'alert.cv.title': 'Unduh CV?', 'alert.cv.msg': '"Curriculum Vitae - Mikal Raya Gumelar.pdf" akan disimpan ke perangkatmu.', 'alert.cv.ok': 'Unduh',
      'alert.print.title': 'Cetak Portofolio?', 'alert.print.msg': 'Dialog cetak browser akan terbuka dengan tata letak siap cetak.', 'alert.print.ok': 'Cetak',
      'toast.copied': 'Tautan disalin', 'toast.copiedItem': 'Disalin', 'toast.downloading': 'Mengunduh CV…', 'toast.searchFocused': 'Pencarian aktif',
      'toast.updated': 'Sudah terbaru', 'toast.fullscreen': 'Layar penuh tidak tersedia', 'toast.audio': 'Audio tidak bisa diputar di browser ini',
      'toast.empty': 'Tulis pesan dulu, ya', 'toast.light': 'Mode Terang', 'toast.dark': 'Mode Gelap', 'toast.lang': 'Bahasa: Indonesia',
      'banner.sent.title': 'Pesan', 'banner.sent.wa': 'Membuka WhatsApp dengan pesanmu…', 'banner.sent.mail': 'Membuka aplikasi email…',
      'banner.cv': 'Unduhan CV sudah dimulai.', 'banner.refresh': 'Semua sudah terbaru.',
      'action.send.title': 'Kirim pesan ini lewat', 'action.wa': 'WhatsApp', 'action.mail': 'Email',
      'menu.open': 'Buka', 'menu.share': 'Bagikan', 'menu.copy': 'Salin', 'menu.edit': 'Edit Layar Utama', 'menu.details': 'Lihat Detail', 'menu.shareProject': 'Bagikan Proyek',
      'share.title': 'Bagikan', 'share.copy': 'Salin Tautan', 'share.more': 'Lainnya', 'share.print': 'Cetak', 'share.mail': 'Email',
      'ql.open': 'Buka Gambar', 'ql.hint': 'Tarik ke atas untuk pratinjau lebih besar', 'chat.delivered': 'Terkirim',
      'spot.apps': 'App', 'spot.projects': 'Proyek', 'spot.experience': 'Pengalaman', 'spot.education': 'Pendidikan', 'spot.skills': 'Keahlian',
      'spot.certificates': 'Sertifikat', 'spot.contact': 'Kontak', 'spot.about': 'Tentang',
    },
  };
  let lang = 'en';
  try { const saved = localStorage.getItem('portfolio-lang'); if (saved === 'id' || saved === 'en') lang = saved; } catch (e) { /* ignore */ }

  const t = (key) => (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;

  function applyI18n(root = document) {
    $$('[data-i18n]', root).forEach((n) => { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-placeholder]', root).forEach((n) => { n.placeholder = t(n.dataset.i18nPlaceholder); });
    $$('[data-i18n-label]', root).forEach((n) => { n.setAttribute('aria-label', t(n.dataset.i18nLabel)); });
    $$('[data-lang-label]', root).forEach((n) => { n.textContent = t('lang.name'); });
    $$('[data-lang-short]', root).forEach((n) => { n.textContent = t('lang.short'); });
  }
  function setLang(next) {
    lang = next === 'id' ? 'id' : 'en';
    try { localStorage.setItem('portfolio-lang', lang); } catch (e) { /* ignore */ }
    applyI18n();
    document.dispatchEvent(new CustomEvent('pf:lang', { detail: lang }));
  }
  const getLang = () => lang;

  /* ---------------------------------------------------------------------
     Layer stack — every modal overlay registers here.
     Esc closes the top layer; Tab is trapped inside it; everything else in
     the screen becomes inert.
     ------------------------------------------------------------------- */
  const layers = [];
  const baseRegions = () => [$('#lock'), $('#sidebar'), $('#workspace'), $('#homeIndicator'), $('#island')].filter(Boolean);

  function syncInert() {
    const top = layers[layers.length - 1];
    baseRegions().forEach((r) => { r.inert = layers.length > 0; });
    layers.forEach((l) => { l.root.inert = l !== top; });
    $$('.stage-panel').forEach((p) => { p.inert = layers.length > 0; });
    screen.classList.toggle('is-overlay', layers.some((l) => l.dark));
  }
  function pushLayer(layer) { layers.push(layer); syncInert(); }
  function popLayer(layer) {
    const i = layers.indexOf(layer);
    if (i > -1) layers.splice(i, 1);
    syncInert();
  }
  const topLayer = () => layers[layers.length - 1];
  const hasLayer = () => layers.length > 0;

  function focusables(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter((n) => !n.closest('[hidden]') && !n.closest('[inert]') && n.getClientRects().length);
  }

  document.addEventListener('keydown', (e) => {
    const top = topLayer();
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); top.close(); return; }
    if (e.key !== 'Tab') return;
    const items = focusables(top.root);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (!top.root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }, true);

  function showRoot(root) {
    clearTimeout(root._hide);
    root.hidden = false;
    void root.offsetWidth; // commit the visible frame so the transition runs
    root.classList.add('is-open');
  }
  function hideRoot(root, ms = 460) {
    root.classList.remove('is-open');
    clearTimeout(root._hide);
    root._hide = setTimeout(() => { root.hidden = true; }, reduceMotion() ? 170 : ms);
  }
  function restoreFocus(node) {
    if (node && typeof node.focus === 'function' && document.contains(node)) node.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------------
     Bottom sheet with detents (medium ≈ half screen, large ≈ full)
     ------------------------------------------------------------------- */
  const sheet = (function () {
    const root = $('#sheetRoot');
    const panel = $('#sheet');
    const title = $('#sheetTitle');
    const body = $('#sheetBody');
    let isOpen = false;
    let detent = 'medium';
    let lastFocus = null;
    let onClose = null;
    const layer = { root, close: () => close() };

    const offsets = () => {
      const h = panel.offsetHeight;
      const screenH = screen.offsetHeight;
      return { large: 0, medium: Math.max(0, h - screenH * 0.56), closed: h + 40 };
    };
    function setDetent(name, animate = true) {
      detent = name;
      panel.dataset.detent = name;
      if (!animate) panel.classList.add('is-dragging');
      panel.style.setProperty('--offset', `${offsets()[name]}px`);
      if (!animate) requestAnimationFrame(() => panel.classList.remove('is-dragging'));
    }

    function open({ title: heading = '', content, start = 'medium', onClose: cb } = {}) {
      if (isOpen) close(true);
      isOpen = true;
      lastFocus = document.activeElement;
      onClose = cb || null;
      title.textContent = heading;
      body.innerHTML = '';
      if (content) body.appendChild(content);
      body.scrollTop = 0;
      root.hidden = false;
      panel.style.setProperty('--drag-y', '0px');
      panel.classList.add('is-dragging');
      panel.style.setProperty('--offset', `${offsets().closed}px`);
      void panel.offsetWidth;
      panel.classList.remove('is-dragging');
      showRoot(root);
      setDetent(start);
      pushLayer(layer);
      haptic(6);
      requestAnimationFrame(() => { const f = $('[data-dismiss].btn-round', root); if (f) f.focus({ preventScroll: true }); });
    }
    function close(silent) {
      if (!isOpen) return;
      isOpen = false;
      panel.style.setProperty('--drag-y', '0px');
      panel.style.setProperty('--offset', `${offsets().closed}px`);
      hideRoot(root, 480);
      popLayer(layer);
      if (onClose) onClose();
      if (!silent) restoreFocus(lastFocus);
    }

    $$('[data-dismiss]', root).forEach((n) => n.addEventListener('click', () => close()));

    /* drag between detents (pointer: grab/head anywhere; body only at medium
       or when scrolled to the top with a mouse) */
    let startY = 0; let dy = 0; let tracking = false; let dragging = false; let lastY = 0; let lastT = 0; let v = 0;
    panel.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('button, a, input, textarea')) return;
      const inBody = e.target.closest('.sheet-body');
      if (inBody && detent === 'large' && (e.pointerType !== 'mouse' || body.scrollTop > 0)) return;
      tracking = true; dragging = false; startY = lastY = e.clientY; lastT = performance.now(); dy = 0; v = 0;
      try { panel.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    panel.addEventListener('pointermove', (e) => {
      if (!tracking) return;
      const s = screenScale();
      const d = (e.clientY - startY) / s;
      if (!dragging) { if (Math.abs(d) < 6) return; dragging = true; panel.classList.add('is-dragging'); }
      const base = offsets()[detent];
      dy = base + d < 0 ? -Math.sqrt(-(base + d)) * 3 - base : d; // rubber-band above the large detent
      const now = performance.now();
      v = (e.clientY - lastY) / s / Math.max(1, now - lastT);
      lastY = e.clientY; lastT = now;
      panel.style.setProperty('--drag-y', `${dy}px`);
    });
    const release = () => {
      if (!tracking) return;
      tracking = false;
      if (!dragging) return;
      dragging = false;
      panel.classList.remove('is-dragging');
      const o = offsets();
      const projected = o[detent] + dy + v * 220;
      panel.style.setProperty('--drag-y', '0px');
      const candidates = [['large', o.large], ['medium', o.medium], ['closed', o.closed]];
      candidates.sort((a, b) => Math.abs(a[1] - projected) - Math.abs(b[1] - projected));
      const next = candidates[0][0];
      if (next === 'closed') close(); else { setDetent(next); haptic(5); }
    };
    panel.addEventListener('pointerup', release);
    panel.addEventListener('pointercancel', release);
    window.addEventListener('resize', () => { if (isOpen) setDetent(detent, false); });

    return { open, close, setDetent, get isOpen() { return isOpen; } };
  })();

  /* ---------------------------------------------------------------------
     Action sheet
     ------------------------------------------------------------------- */
  const actionSheet = (function () {
    const root = $('#actionSheet');
    const list = $('#actionList');
    const header = $('#actionHeader');
    let isOpen = false; let lastFocus = null; let onCloseCb = null;
    const layer = { root, close: () => close() };

    function open({ title = '', message = '', actions = [], onClose } = {}) {
      if (isOpen) close(false);
      isOpen = true;
      lastFocus = document.activeElement;
      onCloseCb = onClose || null;
      $('#actionTitle').textContent = title;
      $('#actionMessage').textContent = message;
      header.hidden = !title && !message;
      list.innerHTML = '';
      actions.forEach((a) => {
        const b = el('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        if (a.icon) b.appendChild(makeIcon(a.icon));
        b.appendChild(document.createTextNode(a.label));
        if (a.destructive) b.classList.add('is-destructive');
        b.addEventListener('click', () => { close(false); setTimeout(() => a.onSelect && a.onSelect(), 0); });
        list.appendChild(b);
      });
      showRoot(root);
      pushLayer(layer);
      haptic(6);
      requestAnimationFrame(() => (list.querySelector('button') || $('#actionCancel')).focus({ preventScroll: true }));
    }
    function close(restore = true) {
      if (!isOpen) return;
      isOpen = false;
      hideRoot(root, 480);
      popLayer(layer);
      if (onCloseCb) onCloseCb();
      if (restore) restoreFocus(lastFocus);
    }
    $('#actionCancel').addEventListener('click', () => close());
    $('[data-dismiss]', root).addEventListener('click', () => close());
    list.addEventListener('keydown', (e) => arrowNav(e, list));
    return { open, close };
  })();

  function arrowNav(e, container) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = $$('button', container);
    const i = items.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? items[(i + 1) % items.length] : items[(i - 1 + items.length) % items.length];
    e.preventDefault();
    next.focus();
  }

  /* ---------------------------------------------------------------------
     Alert → Promise<value>
     ------------------------------------------------------------------- */
  const alert = (function () {
    const root = $('#alertRoot');
    const actionsEl = $('#alertActions');
    let resolver = null; let lastFocus = null; let cancelValue = false;
    const layer = { root, close: () => finish(cancelValue) };
    function finish(value) {
      if (!resolver) return;
      const r = resolver; resolver = null;
      hideRoot(root, 300);
      popLayer(layer);
      restoreFocus(lastFocus);
      r(value);
    }
    $('[data-dismiss]', root).addEventListener('click', () => finish(cancelValue));
    return function ({ title, message = '', actions = [] }) {
      if (resolver) finish(cancelValue);
      lastFocus = document.activeElement;
      $('#alertTitle').textContent = title;
      const msg = $('#alertMessage');
      msg.textContent = message;
      msg.hidden = !message;
      actionsEl.innerHTML = '';
      const cancel = actions.find((a) => a.style === 'cancel');
      cancelValue = cancel ? cancel.value : false;
      let preferred = null;
      actions.forEach((a) => {
        const b = el('button', null, a.label);
        b.type = 'button';
        if (a.preferred) { b.classList.add('is-preferred'); preferred = b; }
        if (a.style === 'destructive') b.classList.add('is-destructive');
        b.addEventListener('click', () => finish(a.value));
        actionsEl.appendChild(b);
      });
      showRoot(root);
      pushLayer(layer);
      haptic(10);
      requestAnimationFrame(() => (preferred || actionsEl.querySelector('button')).focus({ preventScroll: true }));
      return new Promise((resolve) => { resolver = resolve; });
    };
  })();

  /* ---------------------------------------------------------------------
     Context menu (right-click, context-menu key, 480ms long-press)
     ------------------------------------------------------------------- */
  const contextMenu = (function () {
    const root = $('#contextRoot');
    const menu = $('#contextMenu');
    let isOpen = false; let lastFocus = null;
    const layer = { root, close: () => close() };

    function open(clientX, clientY, items, source) {
      if (isOpen || !items.length) return;
      isOpen = true;
      lastFocus = source || document.activeElement;
      menu.innerHTML = '';
      items.forEach((it) => {
        const b = el('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        b.appendChild(el('span', null, it.label));
        if (it.icon) b.appendChild(makeIcon(it.icon));
        b.addEventListener('click', () => { close(false); setTimeout(() => it.onSelect && it.onSelect(), 0); });
        menu.appendChild(b);
      });
      root.hidden = false;
      const p = localPoint(clientX, clientY);
      const W = screen.offsetWidth; const H = screen.offsetHeight;
      const w = menu.offsetWidth; const h = menu.offsetHeight;
      const left = clamp(p.x, 12, W - w - 12);
      let top = p.y + 12;
      if (top + h > H - 16) top = Math.max(16, p.y - h - 12);
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
      menu.style.setProperty('--origin', `${p.x - left}px ${p.y < top ? 0 : h}px`);
      showRoot(root);
      pushLayer(layer);
      haptic(12);
      requestAnimationFrame(() => { const f = menu.querySelector('button'); if (f) f.focus({ preventScroll: true }); });
    }
    function close(restore = true) {
      if (!isOpen) return;
      isOpen = false;
      hideRoot(root, 260);
      popLayer(layer);
      if (restore) restoreFocus(lastFocus);
    }
    $('[data-dismiss]', root).addEventListener('click', () => close());
    root.addEventListener('contextmenu', (e) => { e.preventDefault(); close(); });
    menu.addEventListener('keydown', (e) => arrowNav(e, menu));

    function bind(node, getItems) {
      let timer = null; let sx = 0; let sy = 0; let suppress = false;
      node.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        clearTimeout(timer);
        let x = e.clientX; let y = e.clientY;
        if (!x && !y) { const r = node.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
        if (e.pointerType === 'touch') suppress = true;
        open(x, y, getItems(), node);
      });
      node.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        sx = e.clientX; sy = e.clientY;
        clearTimeout(timer);
        timer = setTimeout(() => { suppress = true; open(sx, sy, getItems(), node); }, 480);
      });
      node.addEventListener('pointermove', (e) => {
        if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { clearTimeout(timer); timer = null; }
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => node.addEventListener(type, () => { clearTimeout(timer); timer = null; }));
      node.addEventListener('click', (e) => {
        if (suppress) { e.preventDefault(); e.stopImmediatePropagation(); suppress = false; }
      }, true);
    }
    return { open, close, bind, get isOpen() { return isOpen; } };
  })();

  /* ---------------------------------------------------------------------
     Notification banner (drops from the top; tap / swipe up to dismiss)
     ------------------------------------------------------------------- */
  const banner = (function () {
    const node = $('#banner');
    const icon = $('#bannerIcon');
    let timer = null;
    function show({ title = 'Portfolio', body = '', icon: iconId = 'i-check', tint = 'ai-projects', ms = 3200 } = {}) {
      $('#bannerTitle').textContent = title;
      $('#bannerBody').textContent = body;
      icon.className = `banner-icon app-icon ${tint}`;
      setIcon(icon.querySelector('svg'), iconId);
      node.classList.add('is-visible');
      clearTimeout(timer);
      timer = setTimeout(hide, ms);
    }
    function hide() { node.classList.remove('is-visible'); }
    node.addEventListener('click', hide);
    let sy = null;
    node.addEventListener('touchstart', (e) => { sy = e.touches[0].clientY; }, { passive: true });
    node.addEventListener('touchend', (e) => { if (sy !== null && sy - e.changedTouches[0].clientY > 16) hide(); sy = null; });
    return { show, hide };
  })();

  /* ---------------------------------------------------------------------
     Small utilities
     ------------------------------------------------------------------- */
  function initSpinners(root = document) {
    $$('[data-spinner]', root).forEach((s) => {
      if (s.childElementCount) return;
      for (let i = 0; i < 12; i++) { const b = document.createElement('i'); b.style.setProperty('--i', String(i)); s.appendChild(b); }
    });
  }

  function trackImage(img) {
    const wrap = img.closest('.media');
    if (!wrap) return;
    const done = () => wrap.classList.remove('is-loading');
    if (img.complete && img.getAttribute('src')) { done(); return; }
    wrap.classList.add('is-loading');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  }
  function setImage(img, src, alt) {
    const wrap = img.parentElement;
    wrap.classList.remove('img-fallback');
    img.style.display = '';
    img.alt = alt || '';
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    trackImage(img);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // fallback for non-secure contexts
      const ta = el('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }

  /* Numbers that count up (used by widgets and the GPA ring) */
  function countUp(node, duration = 900) {
    const target = parseFloat(node.dataset.count);
    const decimals = parseInt(node.dataset.decimals || '0', 10);
    if (isNaN(target)) return;
    if (reduceMotion()) { node.textContent = target.toFixed(decimals); return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Stagger: give children an index and flip the container to .is-in */
  function stagger(container) {
    if (!container) return;
    Array.from(container.children).forEach((c, i) => c.style.setProperty('--i', String(Math.min(i, 10))));
    container.classList.remove('is-in');
    void container.offsetWidth;
    container.classList.add('is-in');
  }

  PF.ui = {
    $, $$, el, clamp, haptic, makeIcon, setIcon, reduceMotion, screen, EASE, BOUNCE,
    screenScale, localRect, localPoint,
    t, applyI18n, setLang, getLang,
    pushLayer, popLayer, topLayer, hasLayer, showRoot, hideRoot, restoreFocus, focusables,
    sheet, actionSheet, alert, contextMenu, banner,
    initSpinners, trackImage, setImage, copyText, countUp, stagger,
  };
})();
