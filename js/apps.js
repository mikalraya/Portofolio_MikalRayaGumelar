/* =========================================================================
   APPS (window.PF.apps)
   Content data + behaviour for each app: Projects (filter, detail page),
   Certificates (Files views, Quick Look sheet), Experience (folds),
   Skills (search), Messages (composer → WhatsApp / Email), Music player,
   share sheet and CV download.
   ========================================================================= */
(function () {
  'use strict';

  const PF = window.PF;
  const ui = PF.ui;
  const { $, $$, el, t } = ui;

  /* ---------------------------------------------------------------------
     Data — project details (used by the detail page). No fake URLs:
     add `github` / `demo` to a project and its buttons light up.
     ------------------------------------------------------------------- */
  // const projectLinks = { github: '#', demo: '#' };
  const projectsData = {
    'jastru': {
      title: 'Jastru.ID',
      sub: 'PT Indobuzz · 2025',
      image: 'assets/projects/jastru.png',
      fallback: 'JD',
      description: 'Berperan sebagai UI/UX Designer, Frontend Developer, dan Quality Assurance dalam pengembangan aplikasi Jastru.ID bersama PT Indobuzz. Bertanggung jawab dalam merancang antarmuka dan pengalaman pengguna, mengimplementasikan desain ke dalam frontend, serta melakukan pengujian fitur untuk memastikan sistem berjalan sesuai dengan kebutuhan dan rancangan yang telah ditentukan.',
      role: ['UI/UX Designer', 'Frontend Developer', 'Quality Assurance'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['UI/UX Design', 'Frontend Development', 'Functional Testing', 'Quality Assurance', 'Problem Solving'],
      // github: projectLinks.github,
      // demo: projectLinks.demo,
    },
    'bengkel-one': {
      title: 'Bengkel.One',
      sub: 'PT Teknologi Mudah Terhubung',
      image: 'assets/projects/bengkel.one.png',
      fallback: 'BO',
      description: 'Web-based workshop information system used to support vehicle registration, service management, sparepart inventory, service monitoring, payment recording, and receipt management.',
      role: ['Full Stack Developer Intern'],
      techLabel: 'Technology',
      tech: ['PHP', 'Laravel', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
      featuresLabel: 'Features',
      features: ['Customer Management', 'Vehicle Management', 'Service Management', 'Sparepart Management', 'Stock Management', 'Service Monitoring', 'Payment Recording', 'Receipt Management'],
    },
    // 'creative-works': {
    //   title: 'Creative Works',
    //   sub: 'Freelance Photography & Videography · 2021 – 2024',
    //   image: 'assets/projects/creative-works.jpg',
    //   fallback: 'CW',
    //   description: 'Berpengalaman sebagai freelance fotografer dan videografer dengan menangani berbagai kebutuhan dokumentasi dan produksi konten visual. Bertanggung jawab dalam proses pengambilan foto dan video, penyesuaian konsep sesuai kebutuhan klien, hingga proses penyuntingan hasil dokumentasi.',
    //   role: ['Freelance Photographer', 'Freelance Videographer'],
    //   techLabel: null,
    //   tech: [],
    //   featuresLabel: 'Focus Areas',
    //   features: ['Photography', 'Videography', 'Video Editing', 'Client Communication', 'Visual Content Production'],
    // },
    'infaq': {
      title: 'Infaq Niaga',
      sub: 'PT Teknologi Mudah Terhubung',
      image: 'assets/projects/infaq.png',
      fallback: 'IN',
      description: 'Berperan sebagai Frontend Developer dalam pengembangan sistem Infaq Niaga. Bertanggung jawab dalam pembuatan tampilan (UI) sistem, mengimplementasikan desain ke dalam antarmuka yang sesuai dengan kebutuhan dan alur yang telah ditentukan.',
      role: ['Frontend Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Frontend Development', 'UI Implementation'],
    },
    'kas-bb': {
      title: 'Kas Bengkel',
      sub: 'PT Teknologi Mudah Terhubung',
      image: 'assets/projects/kas bb.png',
      fallback: 'KB',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem Kas Bengkel. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
    },
    'phri': {
      title: 'PHRI Subang',
      sub: 'PT Teknologi Mudah Terhubung',
      image: 'assets/projects/phri.png',
      fallback: 'PS',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem PHRI Subang. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
    },
    'khimiya': {
      title: 'Khimiya',
      sub: 'Personal Project',
      image: 'assets/projects/khimiya.png',
      fallback: 'KH',
      description: 'Merupakan projek pribadi yang dirancang untuk mengelola produk dan keuangan warung milik orang tua. Sistem ini dibuat untuk membantu pencatatan produk serta pengelolaan keuangan usaha agar lebih terstruktur.',
      role: ['Full Stack Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Product Management', 'Financial Management'],
    },
  };

  const certsData = {
    'mos-excel': { title: 'Microsoft Office Specialist (MOS) Excel', sub: '2023', image: 'assets/img/excel.jpeg' },
    'data-analyst': { title: 'Associate Data Analyst Certification', sub: '2026', image: 'assets/img/data-analyst.jpg' },
    'toeic': { title: 'Test of English for International Communication (TOEIC)', sub: '2026', image: 'assets/img/toeic.png' },
  };

  const CV_URL = 'assets/dokumen/Curriculum Vitae-Mikal Raya Gumelar.pdf';
  const CV_FILENAME = 'Curriculum Vitae - Mikal Raya Gumelar.pdf';
  const WHATSAPP_NUMBER = '6289512413003'; // +62 895-1241-3003
  const EMAIL_ADDRESS = 'mikalraya02@gmail.com';
  const baseUrl = () => location.href.split('#')[0];

  /* =====================================================================
     Projects
     =================================================================== */
  const hasProject = (key) => Object.prototype.hasOwnProperty.call(projectsData, key);
  const cardFor = (key) => $(`.tc-card[data-project="${key}"]`);

  function projectEntries() {
    return Object.keys(projectsData).map((key) => ({
      key,
      title: projectsData[key].title,
      sub: projectsData[key].sub,
      search: (cardFor(key) && cardFor(key).dataset.search) || '',
    }));
  }

  function fillProject(key) {
    const d = projectsData[key];
    if (!d) return;
    const card = cardFor(key);
    $('#pd-title').textContent = d.title;
    $('#pdNavTitle').textContent = d.title;
    $('#pdSub').textContent = d.sub;
    $('#pdDesc').textContent = d.description;
    ui.setImage($('#pdImage'), d.image, `Tampilan project ${d.title}`);
    $('#pdFallback').textContent = d.fallback;

    const icon = $('#pdIcon');
    const cardIcon = card && card.querySelector('.tc-app');
    const colours = cardIcon ? cardIcon.getAttribute('style') || '' : '';
    icon.setAttribute('style', colours);
    icon.textContent = d.fallback;
    $('#pdHero').setAttribute('style', colours); // hero gradient = project colour pair

    // "Get" (demo) and "Source" — real links only
    let anyLink = false;
    [[$('#pdDemo'), d.demo], [$('#pdSource'), d.github]].forEach(([a, url]) => {
      const ok = Boolean(url && url !== '#');
      if (ok) anyLink = true;
      a.href = ok ? url : '#';
      a.setAttribute('aria-disabled', String(!ok));
      if (ok) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
    });
    $('#pdLinkNote').hidden = anyLink;

    // info strip
    const strip = $('#pdStrip');
    strip.innerHTML = '';
    const kicker = card ? card.querySelector('.tc-kicker').textContent : '';
    [[t('pd.category'), kicker], [t('pd.by'), d.sub.split('·')[0].trim()], [t('pd.role'), d.role.length > 1 ? `${d.role.length}×` : d.role[0]]].forEach(([label, value]) => {
      const cell = el('div');
      cell.append(el('span', null, label), el('strong', null, value));
      strip.appendChild(cell);
    });

    fillChips($('#pdRole'), d.role);
    $('#pdTechWrap').hidden = !(d.tech && d.tech.length);
    if (d.tech && d.tech.length) { $('#pdTechLabel').textContent = d.techLabel || 'Technology'; fillChips($('#pdTech'), d.tech); }
    $('#pdFeaturesWrap').hidden = !(d.features && d.features.length);
    if (d.features && d.features.length) {
      $('#pdFeaturesLabel').textContent = d.featuresLabel || 'Features';
      const list = $('#pdFeatures');
      list.innerHTML = '';
      d.features.forEach((f) => {
        const li = el('li', 'row');
        const tile = el('span', 'tile-icon');
        tile.style.setProperty('--tile', 'var(--green)');
        tile.appendChild(ui.makeIcon('i-check'));
        const body = el('span', 'row-body');
        body.appendChild(el('span', 'row-title', f));
        li.append(tile, body);
        list.appendChild(li);
      });
    }

    // more projects
    const more = $('#pdMore');
    more.innerHTML = '';
    Object.keys(projectsData).filter((k) => k !== key).forEach((k) => {
      const p = projectsData[k];
      const b = el('button', 'more-card pressable');
      b.type = 'button';
      const media = el('span', 'media');
      const otherIcon = cardFor(k) && cardFor(k).querySelector('.tc-app');
      if (otherIcon) media.setAttribute('style', otherIcon.getAttribute('style') || '');
      const img = el('img');
      img.src = p.image; img.alt = ''; img.loading = 'lazy';
      media.appendChild(img);
      b.append(media, el('strong', null, p.title), el('span', null, p.sub));
      b.addEventListener('click', () => PF.os.openProject(k));
      more.appendChild(b);
      ui.trackImage(img);
    });
  }
  function fillChips(ul, items) {
    ul.innerHTML = '';
    items.forEach((i) => ul.appendChild(el('li', null, i)));
  }

  function initProjects() {
    $$('.tc-card').forEach((card) => {
      const key = card.dataset.project;
      card.addEventListener('click', () => PF.os.openProject(key, card));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); PF.os.openProject(key, card); } });
      ui.contextMenu.bind(card, () => [
        { label: t('menu.details'), icon: 'i-eye', onSelect: () => PF.os.openProject(key, card) },
        { label: t('menu.shareProject'), icon: 'i-share', onSelect: () => shareSheet({ title: projectsData[key].title, url: `${baseUrl()}#/projects/${key}`, image: projectsData[key].image }) },
      ]);
    });

    // segmented category filter
    const bar = $('#projectFilter');
    const segs = $$('button', bar);
    const select = (seg, focus) => {
      segs.forEach((s) => { const on = s === seg; s.setAttribute('aria-selected', String(on)); s.tabIndex = on ? 0 : -1; });
      bar.style.setProperty('--index', String(segs.indexOf(seg)));
      const f = seg.dataset.filter;
      let visible = 0;
      $$('.tc-card').forEach((c) => {
        const ok = f === 'all' || (c.dataset.categories || '').split(' ').includes(f);
        c.classList.toggle('is-filtered', !ok);
        if (ok) visible++;
      });
      $('#projectEmpty').hidden = visible > 0;
      ui.stagger($('#projectGrid'));
      ui.haptic(5);
      if (focus) seg.focus();
    };
    segs.forEach((s, i) => { s.tabIndex = i === 0 ? 0 : -1; s.addEventListener('click', () => select(s)); });
    bar.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = segs.findIndex((s) => s.getAttribute('aria-selected') === 'true');
      e.preventDefault();
      select(segs[(i + (e.key === 'ArrowRight' ? 1 : segs.length - 1)) % segs.length], true);
    });
  }

  /* =====================================================================
     Certificates (Files)
     =================================================================== */
  function quickLook(key) {
    const d = certsData[key];
    if (!d) return;
    const wrap = el('div');
    const media = el('div', 'ql-image media');
    const spin = el('span', 'spinner'); spin.setAttribute('data-spinner', '');
    const img = el('img');
    img.addEventListener('error', () => { img.style.display = 'none'; media.classList.add('img-fallback'); });
    const fb = el('span', 'fallback'); fb.appendChild(ui.makeIcon('i-award'));
    media.append(spin, img, fb);
    const meta = el('div', 'ql-meta');
    meta.append(el('h3', 't-title-3', d.title), el('p', null, d.sub));
    const actions = el('div', 'ql-actions');
    const openImg = el('a', 'btn btn-filled btn-sm', t('ql.open'));
    openImg.href = d.image; openImg.target = '_blank'; openImg.rel = 'noopener noreferrer';
    const copy = el('button', 'btn btn-tinted btn-sm', t('share.copy'));
    copy.type = 'button';
    copy.addEventListener('click', () => PF.os.copyLink(`${baseUrl()}#/certificates`));
    actions.append(openImg, copy);
    wrap.append(media, meta, actions, el('p', 'ql-hint', t('ql.hint')));
    ui.initSpinners(wrap);
    ui.sheet.open({ title: t('app.certificates'), content: wrap, start: 'medium' });
    ui.setImage(img, d.image, `Sertifikat ${d.title}`);
  }

  function initFiles() {
    $$('.cert-card').forEach((c) => c.addEventListener('click', () => quickLook(c.dataset.cert)));
    const view = $('#filesView');
    const btns = $$('button', view);
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      view.style.setProperty('--index', String(i));
      $('#filesRoot').dataset.view = b.dataset.view;
      ui.haptic(5);
    }));
  }

  /* =====================================================================
     Experience (fold cards)
     =================================================================== */
  function initTimeline() {
    $$('.tl-toggle').forEach((btn) => btn.addEventListener('click', () => {
      const card = btn.closest('.tl-card');
      const open = card.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(open));
    }));
  }

  /* =====================================================================
     Skills (Settings search)
     =================================================================== */
  function initSkills() {
    const input = $('#skillSearch');
    const row = $('#skillSearchRow');
    const clear = $('#skillSearchClear');
    const rows = $$('#app-skills .skill-list .row');
    const run = () => {
      const q = input.value.trim().toLowerCase();
      clear.hidden = !q;
      let any = 0;
      rows.forEach((r) => { const ok = !q || r.textContent.toLowerCase().includes(q); r.classList.toggle('is-filtered', !ok); if (ok) any++; });
      $$('#app-skills .skill-list').forEach((list) => {
        const header = list.previousElementSibling;
        const hasAny = $$('.row', list).some((r) => !r.classList.contains('is-filtered'));
        if (header) header.classList.toggle('is-filtered', !hasAny);
      });
      $('#skillEmpty').hidden = any > 0;
      sync();
    };
    const sync = () => row.classList.toggle('is-active', document.activeElement === input || input.value.length > 0);
    input.addEventListener('input', run);
    input.addEventListener('focus', sync);
    input.addEventListener('blur', () => setTimeout(sync, 0));
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); input.value = ''; run(); input.blur(); } });
    clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });
    $('#skillSearchCancel').addEventListener('click', () => { input.value = ''; run(); input.blur(); sync(); });
  }

  /* =====================================================================
     Messages — composer hands off to WhatsApp or Email (no backend)
     =================================================================== */
  function initMessages() {
    const form = $('#composer');
    const nameInput = $('#contactName');
    const msg = $('#contactMessage');
    const send = $('#sendMessageBtn');
    const log = $('#chatLog');
    const scroller = $('#chatScroll');

    const autosize = () => { msg.style.height = 'auto'; msg.style.height = `${Math.min(120, msg.scrollHeight)}px`; send.disabled = !msg.value.trim(); };
    msg.addEventListener('input', autosize);
    msg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = msg.value.trim();
      if (!message) { PF.os.islandToast(t('toast.empty')); msg.focus(); return; }
      const name = nameInput.value.trim();
      const greeting = name ? `Halo Mikal, saya ${name}.` : 'Halo Mikal,';
      const text = `${greeting}\n\n${message}`;

      const bubble = el('p', 'bubble bubble--out', message);
      log.appendChild(bubble);
      const meta = el('p', 'bubble-meta', t('chat.delivered'));
      log.appendChild(meta);
      msg.value = '';
      autosize();
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: ui.reduceMotion() ? 'auto' : 'smooth' });
      ui.haptic(10);

      ui.actionSheet.open({
        title: t('action.send.title'),
        actions: [
          { label: t('action.wa'), icon: 'i-phone', onSelect: () => {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
            ui.banner.show({ title: t('banner.sent.title'), body: t('banner.sent.wa'), icon: 'i-message-fill', tint: 'ai-messages' });
          } },
          { label: t('action.mail'), icon: 'i-mail', onSelect: () => {
            const subject = name ? `Pesan dari ${name} — Portfolio` : 'Pesan dari Portfolio';
            window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
            ui.banner.show({ title: t('banner.sent.title'), body: t('banner.sent.mail'), icon: 'i-mail', tint: 'ai-mail' });
          } },
        ],
      });
    });

    $$('.contact-card').forEach((rowEl) => {
      const label = rowEl.querySelector('.row-sub').textContent;
      ui.contextMenu.bind(rowEl, () => {
        const items = [];
        if (rowEl.tagName === 'A') items.push({ label: `${t('menu.open')} ${label}`, icon: 'i-external', onSelect: () => rowEl.click() });
        items.push({ label: `${t('menu.copy')} ${label}`, icon: 'i-copy', onSelect: async () => { const ok = await ui.copyText(rowEl.dataset.copy); PF.os.islandToast(ok ? `${label} · ${t('toast.copiedItem')}` : 'Could not copy'); } });
        return items;
      });
    });
  }

  /* =====================================================================
     Music
     =================================================================== */
  const music = (function () {
    const TRACK_URL = encodeURI('assets/music/Lomba Sihir - Ribuan Memori Official Lyric Video.mp3');
    const audio = new Audio(TRACK_URL);
    audio.preload = 'none';
    audio.volume = 0.7;

    function reflect(playing) {
      $$('[data-action="toggle-music"]').forEach((b) => {
        b.setAttribute('aria-pressed', String(playing));
        b.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
        ui.setIcon(b.querySelector('svg'), playing ? 'i-pause' : 'i-play');
      });
      document.body.classList.toggle('is-playing', playing);
      if (PF.os && PF.os.islandRest) PF.os.islandRest();
    }
    function toggle() {
      if (audio.paused) audio.play().catch(() => ui.banner.show({ title: t('app.music'), body: t('toast.audio'), icon: 'i-music', tint: 'ai-music' }));
      else audio.pause();
    }
    const seekBy = (s) => { if (audio.duration) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + s)); };

    function init() {
      audio.addEventListener('play', () => reflect(true));
      audio.addEventListener('pause', () => reflect(false));
      audio.addEventListener('ended', () => reflect(false));

      const repeat = $('#repeatBtn');
      repeat.addEventListener('click', () => { audio.loop = !audio.loop; repeat.setAttribute('aria-pressed', String(audio.loop)); });
      const like = $('#likeBtn');
      like.addEventListener('click', () => { like.setAttribute('aria-pressed', String(like.getAttribute('aria-pressed') !== 'true')); ui.haptic(8); });
      $('#shuffleBtn').dataset.action = 'shuffle';

      const fill = $('#progressFill');
      const cur = $('#progressCurrent');
      const total = $('#progressTotal');
      const track = $('#progressTrack');
      const fmt = (s) => (!isFinite(s) || s < 0 ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
      audio.addEventListener('loadedmetadata', () => { total.textContent = fmt(audio.duration); });
      audio.addEventListener('timeupdate', () => {
        const r = audio.duration ? audio.currentTime / audio.duration : 0;
        fill.style.transform = `scaleX(${r})`;
        cur.textContent = fmt(audio.currentTime);
        track.setAttribute('aria-valuenow', String(Math.round(r * 100)));
      });
      const seekFrom = (e) => {
        if (!audio.duration) return;
        const rect = track.getBoundingClientRect();
        audio.currentTime = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * audio.duration;
      };
      let seeking = false;
      track.addEventListener('pointerdown', (e) => { seeking = true; try { track.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } seekFrom(e); });
      track.addEventListener('pointermove', (e) => { if (seeking) seekFrom(e); });
      track.addEventListener('pointerup', () => { seeking = false; });
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); }
      });

      // two volume controls (Music app + Control Center) stay in sync
      const vols = [$('#volumeRange'), $('#ccVolume')];
      const syncVol = (src) => {
        vols.forEach((v) => { if (v !== src) v.value = src.value; v.style.setProperty('--val', `${src.value}%`); });
        $('.cc-slider').style.setProperty('--v', String(src.value / 100));
        audio.volume = src.value / 100;
      };
      vols.forEach((v) => v.addEventListener('input', () => syncVol(v)));
      syncVol(vols[0]);
      audio.muted = document.documentElement.classList.contains('is-muted');
    }
    return { init, toggle, seekBy, setMuted: (m) => { audio.muted = m; } };
  })();

  /* =====================================================================
     Share sheet (detents) + CV download
     =================================================================== */
  function shareSheet({ title, url, image = 'assets/img/profile-photo2.jpeg' }) {
    const wrap = el('div');
    const head = el('div', 'share-head');
    const img = el('img'); img.src = image; img.alt = '';
    const txt = el('div');
    txt.append(el('strong', null, title), el('span', null, url));
    head.append(img, txt);
    const grid = el('div', 'share-apps');
    const tile = (label, iconCls, glyph, opts) => {
      const n = el(opts.href ? 'a' : 'button', 'app-tile pressable');
      if (opts.href) { n.href = opts.href; if (opts.external) { n.target = '_blank'; n.rel = 'noopener noreferrer'; } } else n.type = 'button';
      if (opts.action) n.dataset.action = opts.action;
      const ic = el('span', `app-icon ${iconCls}`); ic.appendChild(ui.makeIcon(glyph));
      n.append(ic, el('span', 'app-label', label));
      n.addEventListener('click', () => { if (opts.onClick) opts.onClick(); ui.sheet.close(); });
      return n;
    };
    grid.append(
      tile('WhatsApp', 'ai-whatsapp', 'i-phone', { href: `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`, external: true }),
      tile(t('share.mail'), 'ai-mail', 'i-mail', { href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}` }),
      tile(t('share.copy'), 'ai-files', 'i-link', { onClick: () => PF.os.copyLink(url) }),
      tile(t('share.print'), 'ai-skills', 'i-printer', { action: 'print' }),
    );
    if (navigator.share) {
      grid.appendChild(tile(t('share.more'), 'ai-switch', 'i-ellipsis', { onClick: () => navigator.share({ title, url }).catch(() => {}) }));
    }
    wrap.append(head, grid);
    ui.sheet.open({ title: t('share.title'), content: wrap, start: 'medium' });
  }

  async function downloadCv() {
    const ok = await ui.alert({
      title: t('alert.cv.title'),
      message: t('alert.cv.msg'),
      actions: [{ label: t('common.cancel'), value: false, style: 'cancel' }, { label: t('alert.cv.ok'), value: true, preferred: true }],
    });
    if (!ok) return;
    const a = el('a');
    a.href = encodeURI(CV_URL);
    a.download = CV_FILENAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    PF.os.islandToast(t('toast.downloading'), 1800);
    ui.banner.show({ title: t('app.resume'), body: t('banner.cv'), icon: 'i-download', tint: 'ai-files' });
  }

  function action(name, node) {
    if (name === 'download-cv') downloadCv();
    else if (name === 'toggle-music') music.toggle();
    else if (name === 'music-rewind') music.seekBy(-10);
    else if (name === 'music-skip') music.seekBy(10);
    else if (name === 'share') {
      const appEl = node.closest('.app');
      const app = appEl ? appEl.dataset.app : (PF.os.state.app || 'about');
      shareSheet({ title: `Mikal Raya Gumelar — ${t(`app.${app}`)}`, url: `${baseUrl()}#/${app}` });
    } else if (name === 'share-project') {
      const key = PF.os.state.sub;
      if (key) shareSheet({ title: projectsData[key].title, url: `${baseUrl()}#/projects/${key}`, image: projectsData[key].image });
    }
  }

  /* =====================================================================
     Lifecycle hooks used by the OS
     =================================================================== */
  function onOpen(app, win) {
    $$('.stagger', win).forEach((s) => ui.stagger(s));
    if (app === 'education') {
      const ring = $('.ring', win);
      ring.style.setProperty('--ring-in', '0');
      requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty('--ring-in', '1')));
      $$('[data-count]', win).forEach((n) => ui.countUp(n, 1100));
    }
  }
  function refresh(app, win) { onOpen(app, win); }

  function init() {
    $$('.media img').forEach((img) => ui.trackImage(img));
    initProjects();
    initFiles();
    initTimeline();
    initSkills();
    initMessages();
    music.init();
  }

  PF.apps = { init, hasProject, projectEntries, fillProject, onOpen, refresh, action, setMuted: music.setMuted, downloadCv };
})();
