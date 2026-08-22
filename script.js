/* =========================================================================
   Mikal Raya Gumelar — Portfolio
   Vanilla JavaScript interactions. No frameworks, no build step.
   ========================================================================= */

(function () {
  'use strict';

  /* -----------------------------------------------------------------------
     Shared state / element lookups
     --------------------------------------------------------------------- */
  const SECTION_IDS = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'contact'];
  const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  const content = document.getElementById('content');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const bottomNowTitle = document.getElementById('bottomNowTitle');

  let currentSectionIndex = 0;
  let portfolioAudio = null; // shared <audio>-less Audio() instance, set up in initMusicPlayer()
  let suppressScrollSpy = false; // true while a clicked nav link's smooth-scroll is still in flight
  let scrollIdleTimer = null;

  /* Project detail data — used by the modal. No fake URLs: "#" = not provided. */
  const projectLinks = { github: '#', demo: '#' };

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
      sub: 'Web-based Information System · 2025',
      image: 'assets/projects/bengkel.one.png',
      fallback: 'BO',
      description: 'Web-based workshop information system used to support vehicle registration, service management, sparepart inventory, service monitoring, payment recording, and receipt management.',
      role: ['Full Stack Developer Intern'],
      techLabel: 'Technology',
      tech: ['PHP', 'Laravel', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
      featuresLabel: 'Features',
      features: ['Customer Management', 'Vehicle Management', 'Service Management', 'Sparepart Management', 'Stock Management', 'Service Monitoring', 'Payment Recording', 'Receipt Management'],
      // github: projectLinks.github,
      // demo: projectLinks.demo,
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
    //   // github: projectLinks.github,
    //   // demo: projectLinks.demo,
    // },
    'infaq': {
      title: 'Infaq Niaga',
      sub: 'Web-based Information System',
      image: 'assets/projects/infaq.png',
      fallback: 'IN',
      description: 'Berperan sebagai Frontend Developer dalam pengembangan sistem Infaq Niaga. Bertanggung jawab dalam pembuatan tampilan (UI) sistem, mengimplementasikan desain ke dalam antarmuka yang sesuai dengan kebutuhan dan alur yang telah ditentukan.',
      role: ['Frontend Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Frontend Development', 'UI Implementation'],
      // github: projectLinks.github,
      // demo: projectLinks.demo,
    },
    'kas-bb': {
      title: 'Kas Bengkel',
      sub: 'Web-based Information System',
      image: 'assets/projects/kas bb.png',
      fallback: 'KB',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem Kas Bengkel. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
      // github: projectLinks.github,
      // demo: projectLinks.demo,
    },
    'phri': {
      title: 'PHRI Subang',
      sub: 'Web-based Information System',
      image: 'assets/projects/phri.png',
      fallback: 'PS',
      description: 'Berperan sebagai Full Stack Developer dalam pengembangan sistem PHRI Subang. Bertanggung jawab memastikan frontend dan backend berjalan normal sesuai alur yang telah ditentukan, serta memastikan integrasi dengan database berjalan lancar.',
      role: ['Full Stack Developer'],
      techLabel: null,
      tech: [],
      featuresLabel: 'Focus Areas',
      features: ['Full Stack Development', 'Frontend', 'Backend', 'Database Integration'],
      // github: projectLinks.github,
      // demo: projectLinks.demo,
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
      // github: projectLinks.github,
      // demo: projectLinks.demo,
    },
  };

  /* Certificate data — used by the certificate modal. */
  const certsData = {
    'mos-excel': {
      title: 'Microsoft Office Specialist (MOS) Excel',
      sub: '2023',
      image: 'assets/img/excel.jpeg',
    },
    'data-analyst': {
      title: 'Associate Data Analyst Certification',
      sub: '2026',
      image: 'assets/img/data-analyst.jpg',
    },
    'toeic': {
      title: 'Test of English for International Communication (TOEIC)',
      sub: '2026',
      image: 'assets/img/toeic.png',
    },
  };

  /* -----------------------------------------------------------------------
     Utilities
     --------------------------------------------------------------------- */
  // Updates the sidebar's active link + bottom-bar "now playing" label.
  // Shared by the IntersectionObserver (free scrolling) and by
  // scrollToSection() (clicking a link) so the highlight is always right
  // immediately on click, instead of waiting on scroll-intersection timing —
  // which can never fire for a short last section that can't scroll all
  // the way to the top of the viewport (exactly what made Contact never
  // light up: it's the final section, so scrollIntoView runs out of room).
  function setActiveSection(index) {
    if (index < 0 || index === currentSectionIndex) return;
    currentSectionIndex = index;
    const id = sections[index].id;
    navLinks.forEach((link) => link.classList.toggle('active', link.dataset.section === id));
    bottomNowTitle.textContent = document.querySelector(`.nav-link[data-section="${id}"] span`).textContent;
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const index = sections.findIndex((s) => s.id === id);
    if (index > -1) setActiveSection(index);
    // While the smooth-scroll animation is in flight, sections it passes
    // over would otherwise flash "active" via the IntersectionObserver
    // below (a race between the animation and the observer's callbacks) —
    // suppressScrollSpy blocks that until the scroll actually settles.
    suppressScrollSpy = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function navigate(delta) {
    const target = Math.min(sections.length - 1, Math.max(0, currentSectionIndex + delta));
    scrollToSection(sections[target].id);
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2200);
  }

  function closeAllPopovers(except) {
    document.querySelectorAll('.popover').forEach((pop) => {
      if (pop === except) return;
      pop.hidden = true;
      const btn = document.querySelector(`[aria-controls="${pop.id}"]`) ||
        document.getElementById(pop.id)?.previousElementSibling;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  /* -----------------------------------------------------------------------
     Sidebar navigation (click-to-scroll)
     --------------------------------------------------------------------- */
  function initNavigation() {
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.dataset.section;
        scrollToSection(id);
        closeMobileSidebar();
      });
    });

    // Any element marked data-nav-link (e.g. the hero "Contact Me" button)
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.getAttribute('href').replace('#', '');
        scrollToSection(id);
      });
    });

    // Topbar back/forward + bottom-bar prev/next all move between sections
    document.getElementById('navBackBtn').addEventListener('click', () => navigate(-1));
    document.getElementById('navFwdBtn').addEventListener('click', () => navigate(1));
    document.getElementById('prevBtn').addEventListener('click', () => navigate(-1));
    document.getElementById('nextBtn').addEventListener('click', () => navigate(1));

    // Bottom-bar shuffle: jump to a random section
    document.getElementById('shuffleBtn').addEventListener('click', () => {
      if (sections.length < 2) return;
      let randomIndex;
      do { randomIndex = Math.floor(Math.random() * sections.length); }
      while (randomIndex === currentSectionIndex);
      scrollToSection(sections[randomIndex].id);
    });
  }

  /* -----------------------------------------------------------------------
     Scroll spy — highlight active sidebar link + update bottom bar
     --------------------------------------------------------------------- */
  function initScrollSpy() {
    const observer = new IntersectionObserver(
      (entries) => {
        if (suppressScrollSpy) return; // a clicked link's own scroll is still animating — ignore transient hits
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sections.findIndex((s) => s.id === entry.target.id);
            if (index > -1) setActiveSection(index);
          }
        });
      },
      { root: content, rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));

    content.addEventListener('scroll', () => {
      // Scroll-idle detection: once ~150ms pass with no further scroll
      // events, the animation (smooth or not) has settled, so it's safe to
      // let the observer resume driving the highlight again.
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = setTimeout(() => { suppressScrollSpy = false; }, 150);

      if (suppressScrollSpy) return; // a clicked link is still scrolling into place — trust that target, not mid-flight position

      // Safety net for free scrolling (mouse wheel / dragging the scrollbar):
      // a short last section can hit the bottom of the scrollable area
      // before it ever enters the observer's trigger band above, so it
      // would never get marked active on its own. Force it active once
      // we're at the very bottom of the page.
      const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 2;
      if (atBottom) setActiveSection(sections.length - 1);
    });
  }

  /* -----------------------------------------------------------------------
     Search
     --------------------------------------------------------------------- */
  function initSearch() {
    const input = document.getElementById('searchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    const globalEmpty = document.getElementById('globalEmptyState');
    const projectEmpty = document.getElementById('projectEmptyState');

    // Every independently searchable "chip" or "card" in the page
    const searchableCards = Array.from(document.querySelectorAll('[data-search-text]'));
    const searchableChips = Array.from(document.querySelectorAll('.skill-tags li, .tech-item'));

    function runSearch() {
      const query = input.value.trim().toLowerCase();
      clearBtn.hidden = query.length === 0;

      let totalVisible = 0;

      searchableCards.forEach((card) => {
        const haystack = (card.dataset.searchText || '') + ' ' + card.textContent.toLowerCase();
        const matches = query === '' || haystack.toLowerCase().includes(query);
        card.classList.toggle('is-hidden-by-search', !matches);
        card.style.display = matches ? '' : 'none';
        if (matches && card.dataset.searchText) totalVisible++;
      });

      searchableChips.forEach((chip) => {
        const matches = query === '' || chip.textContent.toLowerCase().includes(query);
        chip.style.display = matches ? '' : 'none';
        if (matches) totalVisible++;
      });

      // Re-apply the project category filter on top of the search results
      applyProjectVisibility();

      const anyProjectVisible = Array.from(document.querySelectorAll('#projectGrid .project-card'))
        .some((card) => card.style.display !== 'none');
      projectEmpty.hidden = query === '' ? true : anyProjectVisible;

      globalEmpty.hidden = query === '' ? true : totalVisible > 0;
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        input.value = '';
        runSearch();
        input.blur();
      }
    });
    clearBtn.addEventListener('click', () => {
      input.value = '';
      runSearch();
      input.focus();
    });

    // expose for the project filter module (search + filter combine)
    window.__runSearch = runSearch;
  }

  /* -----------------------------------------------------------------------
     Project category filter
     --------------------------------------------------------------------- */
  let activeFilter = 'all';

  function applyProjectVisibility() {
    const query = document.getElementById('searchInput').value.trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll('#projectGrid .project-card').forEach((card) => {
      const categories = (card.dataset.categories || '').split(' ');
      const matchesFilter = activeFilter === 'all' || categories.includes(activeFilter);
      const haystack = card.dataset.searchText || '';
      const matchesSearch = query === '' || haystack.includes(query) || card.textContent.toLowerCase().includes(query);
      const visible = matchesFilter && matchesSearch;
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });
    document.getElementById('projectEmptyState').hidden = visibleCount > 0;

    // A single filtered result would otherwise stretch to fill the whole
    // grid row (auto-fit + 1fr) — keep it at a normal card size instead.
    document.getElementById('projectGrid').classList.toggle('few-results', visibleCount === 1);
  }

  function initProjectFilter() {
    const chips = Array.from(document.querySelectorAll('.filter-chip'));
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => {
          c.classList.remove('active');
          c.setAttribute('aria-selected', 'false');
        });
        chip.classList.add('active');
        chip.setAttribute('aria-selected', 'true');
        activeFilter = chip.dataset.filter;
        applyProjectVisibility();
      });
    });
  }

  /* -----------------------------------------------------------------------
     Project modal
     --------------------------------------------------------------------- */
  function initProjectModal() {
    const overlay = document.getElementById('projectModalOverlay');
    const modal = document.getElementById('projectModal');
    const closeBtn = document.getElementById('modalCloseBtn');
    let lastFocused = null;

    function fillList(ul, items) {
      ul.innerHTML = '';
      items.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
      });
    }

    function openModal(projectKey, trigger) {
      const data = projectsData[projectKey];
      if (!data) return;
      lastFocused = trigger || document.activeElement;

      document.getElementById('modalTitle').textContent = data.title;
      document.getElementById('modalSub').textContent = data.sub;
      document.getElementById('modalDescription').textContent = data.description;

      const img = document.getElementById('modalImage');
      const imgWrap = img.parentElement;
      imgWrap.classList.remove('img-fallback');
      img.style.display = '';
      img.src = data.image;
      img.alt = `Tampilan project ${data.title}`;
      document.getElementById('modalImageFallback').textContent = data.fallback;

      fillList(document.getElementById('modalRole'), data.role);

      const techWrap = document.getElementById('modalTechWrap');
      if (data.tech && data.tech.length) {
        techWrap.hidden = false;
        techWrap.querySelector('h4').textContent = data.techLabel || 'Technology';
        fillList(document.getElementById('modalTech'), data.tech);
      } else {
        techWrap.hidden = true;
      }

      const featuresWrap = document.getElementById('modalFeaturesWrap');
      if (data.features && data.features.length) {
        featuresWrap.hidden = false;
        featuresWrap.querySelector('h4').textContent = data.featuresLabel || 'Features';
        fillList(document.getElementById('modalFeatures'), data.features);
      } else {
        featuresWrap.hidden = true;
      }

      // GitHub/Live Demo: hidden entirely for now (no real links to show yet)
      // instead of sitting there as permanently-disabled buttons. Once a
      // project gets a real github/demo URL in projectsData, its button
      // reappears automatically — no template changes needed.
      const githubLink = document.getElementById('modalGithub');
      const demoLink = document.getElementById('modalDemo');
      let anyLinkProvided = false;
      [
        [githubLink, data.github],
        [demoLink, data.demo],
      ].forEach(([link, url]) => {
        const provided = Boolean(url && url !== '#');
        if (provided) anyLinkProvided = true;
        link.hidden = !provided;
        link.classList.toggle('disabled', !provided);
        link.setAttribute('aria-disabled', String(!provided));
        link.href = provided ? url : '#';
        link.target = provided ? '_blank' : '';
        link.rel = provided ? 'noopener noreferrer' : '';
      });
      document.getElementById('modalActions').hidden = !anyLinkProvided;

      overlay.hidden = false;
      requestAnimationFrame(() => overlay.classList.add('visible'));
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeModal() {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
      setTimeout(() => { overlay.hidden = true; }, 200);
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    document.querySelectorAll('#projectGrid .project-card').forEach((card) => {
      const key = card.dataset.project;
      const open = () => openModal(key, card);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
      const playBtn = card.querySelector('.project-play');
      if (playBtn) {
        playBtn.addEventListener('click', (e) => { e.stopPropagation(); open(); });
      }
    });

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.hidden) closeModal();
    });
  }

  /* -----------------------------------------------------------------------
     Certificate modal — same open/close pattern as the project modal, just
     a simpler body (image + title + year, no role/tech/links).
     --------------------------------------------------------------------- */
  function initCertModal() {
    const overlay = document.getElementById('certModalOverlay');
    const closeBtn = document.getElementById('certModalCloseBtn');
    if (!overlay || !closeBtn) return;
    let lastFocused = null;

    function openModal(certKey, trigger) {
      const data = certsData[certKey];
      if (!data) return;
      lastFocused = trigger || document.activeElement;

      document.getElementById('certModalTitle').textContent = data.title;
      document.getElementById('certModalSub').textContent = data.sub;

      const img = document.getElementById('certModalImage');
      const imgWrap = img.parentElement;
      imgWrap.classList.remove('img-fallback');
      img.style.display = '';
      img.src = data.image;
      img.alt = `Sertifikat ${data.title}`;

      overlay.hidden = false;
      requestAnimationFrame(() => overlay.classList.add('visible'));
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeModal() {
      overlay.classList.remove('visible');
      document.body.style.overflow = '';
      setTimeout(() => { overlay.hidden = true; }, 200);
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    document.querySelectorAll('.cert-card').forEach((card) => {
      const key = card.dataset.cert;
      const open = () => openModal(key, card);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.hidden) closeModal();
    });
  }

  /* -----------------------------------------------------------------------
     Expandable experience cards
     --------------------------------------------------------------------- */
  function initExperienceToggle() {
    document.querySelectorAll('.exp-item').forEach((item) => {
      const toggle = item.querySelector('.exp-toggle');
      toggle.addEventListener('click', () => {
        const expanded = item.classList.toggle('expanded');
        toggle.setAttribute('aria-expanded', String(expanded));
      });
    });
  }

  /* -----------------------------------------------------------------------
     Popovers: notifications / more options / jump-to-section queue
     --------------------------------------------------------------------- */
  function initPopovers() {
    // Defensive: a missing button/popover (removed, renamed, commented out
    // while editing) should never crash the whole boot sequence and take
    // every later init() down with it — just skip that one wiring instead.
    function wire(btnId, popId) {
      const btn = document.getElementById(btnId);
      const pop = document.getElementById(popId);
      if (!btn || !pop) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = pop.hidden;
        closeAllPopovers();
        pop.hidden = !willOpen;
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    }
    wire('moreBtn', 'morePopover');
    wire('queueBtn', 'queuePopover');

    document.addEventListener('click', () => closeAllPopovers());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllPopovers();
    });

    // Build the "jump to section" queue popover once
    const queuePopover = document.getElementById('queuePopover');
    if (queuePopover) {
      SECTION_IDS.forEach((id, index) => {
        const label = document.querySelector(`.nav-link[data-section="${id}"] span`).textContent;
        const item = document.createElement('button');
        item.type = 'button';
        item.role = 'menuitem';
        item.textContent = `${index + 1}. ${label}`;
        item.addEventListener('click', () => scrollToSection(id));
        queuePopover.appendChild(item);
      });
    }

    // "More options" actions
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Profile link copied');
        } catch (err) {
          showToast('Could not copy link');
        }
        closeAllPopovers();
      });
    }
    const printBtn = document.getElementById('printBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        closeAllPopovers();
        window.print();
      });
    }
  }

  /* -----------------------------------------------------------------------
     Theme toggle (sun/moon button, top bar) — persists to localStorage
     --------------------------------------------------------------------- */
  function initThemeToggle() {
    const btn = document.getElementById('themeToggleBtn');
    const icon = document.getElementById('themeToggleIcon');
    const STORAGE_KEY = 'portfolio-theme';

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      const isLight = theme === 'light';
      icon.querySelector('use').setAttribute('href', isLight ? '#icon-sun' : '#icon-moon');
      const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(isLight));
    }

    let saved = 'dark';
    try { saved = localStorage.getItem(STORAGE_KEY) || 'dark'; } catch (err) { /* storage unavailable */ }
    applyTheme(saved);

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (err) { /* storage unavailable */ }
    });
  }

  /* -----------------------------------------------------------------------
     Download CV (topbar icon button) — same PDF as the hero "Download CV"
     link, triggered programmatically since this control is a <button>.
     --------------------------------------------------------------------- */
  function initDownloadCv() {
    document.getElementById('downloadCvBtn').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = encodeURI('assets/dokumen/Curriculum Vitae-Mikal Raya Gumelar.pdf');
      link.download = 'Curriculum Vitae - Mikal Raya Gumelar.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  /* -----------------------------------------------------------------------
     Share button (top bar)
     --------------------------------------------------------------------- */
  function initShare() {
    document.getElementById('shareBtn').addEventListener('click', async () => {
      const shareData = {
        title: 'Mikal Raya Gumelar — Portfolio',
        text: 'Lihat portfolio Mikal Raya Gumelar, Full Stack Developer.',
        url: window.location.href,
      };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (err) { /* user cancelled */ }
      } else {
        try {
          await navigator.clipboard.writeText(shareData.url);
          showToast('Link copied to clipboard');
        } catch (err) {
          showToast('Sharing is not supported on this browser');
        }
      }
    });
  }

  /* -----------------------------------------------------------------------
     Contact: "Send a Message" card — free, no backend/API. Composes the
     visitor's message and hands it off to a wa.me deep link (WhatsApp) or a
     mailto: link (email fallback); both just open apps the visitor already
     has, nothing is sent from this page itself.
     --------------------------------------------------------------------- */
  function initContactMessage() {
    const nameInput = document.getElementById('contactName');
    const messageInput = document.getElementById('contactMessage');
    const waBtn = document.getElementById('sendWhatsappBtn');
    const emailBtn = document.getElementById('sendEmailBtn');
    if (!nameInput || !messageInput || !waBtn || !emailBtn) return;

    const WHATSAPP_NUMBER = '6289512413003'; // +62 895-1241-3003, no leading 0
    const EMAIL_ADDRESS = 'mikalraya02@gmail.com';

    function composeMessage() {
      const message = messageInput.value.trim();
      if (!message) {
        messageInput.focus();
        showToast('Tulis pesan dulu, ya');
        return null;
      }
      const name = nameInput.value.trim();
      const greeting = name ? `Halo Mikal, saya ${name}.` : 'Halo Mikal,';
      return `${greeting}\n\n${message}`;
    }

    waBtn.addEventListener('click', () => {
      const text = composeMessage();
      if (!text) return;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });

    emailBtn.addEventListener('click', () => {
      const text = composeMessage();
      if (!text) return;
      const name = nameInput.value.trim();
      const subject = name ? `Pesan dari ${name} — Portfolio` : 'Pesan dari Portfolio';
      window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    });
  }

  /* -----------------------------------------------------------------------
     Portfolio "tour" — shared by the hero play button & bottom-bar play button
     --------------------------------------------------------------------- */
  function initMusicPlayer() {
    const heroBtn = document.getElementById('heroPlayBtn');
    const barBtn = document.getElementById('playBtn');
    const heroIcon = document.getElementById('heroPlayIcon');
    const barIcon = document.getElementById('playIcon');
    const repeatBtn = document.getElementById('repeatBtn');

    // Local file already in the project — no external host, no API.
    const TRACK_URL = encodeURI('assets/music/Lomba Sihir - Ribuan Memori Official Lyric Video.mp3');
    const audio = new Audio(TRACK_URL);
    audio.preload = 'none';
    audio.volume = 0.7;
    portfolioAudio = audio;

    function setIcon(svgEl, iconId) {
      svgEl.querySelector('use').setAttribute('href', `#icon-${iconId}`);
    }

    function reflectPlaying(isPlaying) {
      const label = isPlaying ? 'Pause music' : 'Play music';
      [heroBtn, barBtn].forEach((b) => {
        b.setAttribute('aria-pressed', String(isPlaying));
        b.setAttribute('aria-label', label);
        b.setAttribute('title', label);
      });
      setIcon(heroIcon, isPlaying ? 'pause' : 'play');
      setIcon(barIcon, isPlaying ? 'pause' : 'play');
    }

    function togglePlay() {
      if (audio.paused) {
        audio.play().catch(() => showToast('Audio tidak bisa diputar di browser ini'));
      } else {
        audio.pause();
      }
    }

    heroBtn.addEventListener('click', togglePlay);
    barBtn.addEventListener('click', togglePlay);
    audio.addEventListener('play', () => reflectPlaying(true));
    audio.addEventListener('pause', () => reflectPlaying(false));
    audio.addEventListener('ended', () => reflectPlaying(false));

    // Repeat button now loops the track when it ends
    repeatBtn.addEventListener('click', () => {
      audio.loop = !audio.loop;
      repeatBtn.setAttribute('aria-pressed', String(audio.loop));
    });

    // Bottom-bar progress readout now tracks real playback progress
    const progressFill = document.getElementById('progressFill');
    const progressCurrent = document.getElementById('progressCurrent');
    const progressTotal = document.getElementById('progressTotal');
    const progressTrack = document.getElementById('progressTrack');

    const formatTime = (totalSeconds) => {
      if (!isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
      const m = Math.floor(totalSeconds / 60);
      const s = Math.floor(totalSeconds % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    };

    audio.addEventListener('loadedmetadata', () => {
      progressTotal.textContent = formatTime(audio.duration);
    });
    audio.addEventListener('timeupdate', () => {
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      progressFill.style.width = `${pct}%`;
      progressCurrent.textContent = formatTime(audio.currentTime);
      progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    });
    progressTrack.setAttribute('aria-label', 'Track progress');
    progressTrack.addEventListener('click', (e) => {
      if (!audio.duration) return;
      const rect = progressTrack.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
    });
  }

  /* -----------------------------------------------------------------------
     Bottom-bar extra controls: like, focus-search, density, text size, fullscreen
     --------------------------------------------------------------------- */
  function initBottomBarExtras() {
    const likeBtn = document.getElementById('likeBtn');
    likeBtn.addEventListener('click', () => {
      const pressed = likeBtn.getAttribute('aria-pressed') === 'true';
      likeBtn.setAttribute('aria-pressed', String(!pressed));
    });

    document.getElementById('micBtn').addEventListener('click', () => {
      const input = document.getElementById('searchInput');
      input.focus();
      showToast('Search focused');
    });

    const densityBtn = document.getElementById('densityBtn');
    densityBtn.addEventListener('click', () => {
      const on = document.body.classList.toggle('density-comfortable');
      densityBtn.setAttribute('aria-pressed', String(on));
    });

    const volumeRange = document.getElementById('volumeRange');
    volumeRange.addEventListener('input', () => {
      if (portfolioAudio) portfolioAudio.volume = volumeRange.value / 100;
    });

    document.getElementById('fullscreenBtn').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => showToast('Fullscreen not available'));
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  /* -----------------------------------------------------------------------
     Mobile / responsive sidebar navigation
     --------------------------------------------------------------------- */
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarScrim').classList.remove('visible');
    document.getElementById('mobileNavToggle').setAttribute('aria-expanded', 'false');
  }

  function initResponsiveNavigation() {
    const toggleBtn = document.getElementById('mobileNavToggle');
    const sidebar = document.getElementById('sidebar');
    const scrim = document.getElementById('sidebarScrim');

    toggleBtn.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('open');
      scrim.classList.toggle('visible', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });
    scrim.addEventListener('click', closeMobileSidebar);
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMobileSidebar();
    });
  }

  /* -----------------------------------------------------------------------
     Boot
     --------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollSpy();
    initSearch();
    initProjectFilter();
    initProjectModal();
    initCertModal();
    initExperienceToggle();
    initPopovers();
    initThemeToggle();
    initDownloadCv();
    initShare();
    initContactMessage();
    initMusicPlayer();
    initBottomBarExtras();
    initResponsiveNavigation();
  });
})();
