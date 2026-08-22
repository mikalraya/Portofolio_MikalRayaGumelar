# Mikal Raya Gumelar — Developer Portfolio

A fully functional, Spotify-inspired developer portfolio built with **pure HTML, CSS, and vanilla JavaScript** — no frameworks, no build step, no dependencies. Implemented from a Stitch AI design as the source of truth (dark sidebar navigation, top search bar, card-based content, and a fixed bottom "player" repurposed as portfolio navigation).

## Project structure

```text
spotify/
├── index.html              → all markup (sections, icon sprite, modal)
├── style.css                → all styling + responsive design
├── script.js                 → all interactivity
├── assets/
│   ├── img/
│   │   └── profile-photo2.jpeg      (hero photo, referenced directly in index.html)
│   ├── profile/                     (reserved — see assets/profile/README.md)
│   ├── projects/
│   │   ├── jastru.jpg
│   │   ├── bengkel-one.jpg
│   │   └── creative-works.jpg
│   ├── experience/          (reserved for future logos/thumbnails)
│   ├── certificates/
│   │   ├── mos-excel.jpg
│   │   ├── data-analyst.jpg
│   │   └── toeic.jpg
│   └── icons/               (reserved — icons currently ship as inline SVG)
└── README.md
```

## How to run

No build tools, no npm install. Just open the file directly:

- Double-click **`index.html`**, or
- Since this folder already lives under Laragon's `www`, visit **`http://spotify.test`** (or `http://localhost/spotify`) with Laragon running.

## How to replace images

Every image slot is a real `<img>` tag pointing at a path under `assets/`. Drop a file in with the **exact filename** already referenced (see the `README.md` inside each `assets/` subfolder) and it appears immediately — no code changes needed. `object-fit: cover` is used throughout, so the layout never breaks regardless of the source image's aspect ratio.

The hero photo currently points at `assets/img/profile-photo2.jpeg`. To swap it, either replace that file in place or update the `src` on the `<img>` inside `.hero-photo` in `index.html`.

If a file is missing or fails to load, the page automatically shows a lettered/icon placeholder instead of a broken image — you can preview the whole site before any real photos exist.

## How to modify project data

Projects are defined in two places that must stay in sync:

1. **`index.html`** — each project card lives inside `#projectGrid` as an `<article class="project-card">`. Its `data-project="..."` attribute is the key used to look up modal content.
2. **`script.js`** — the `projectsData` object (top of the file) holds the full modal content for that key: description, role, technology, features, and links.

To add a new project: copy an existing `<article class="project-card">` block, give it a new `data-project` key and `data-categories` (`web-development`, `ui-ux`, `full-stack`, `creative` — used by the filter bar), then add a matching entry to `projectsData` in `script.js`.

**Links:** `github` and `demo` default to `"#"` (disabled button state) since no real URLs were provided. Once you have real links, just replace the `"#"` values in `projectsData` — the button re-enables automatically.

## How to modify contact information

Edit the `#contact` section in `index.html`:

- WhatsApp: the `href="https://wa.me/..."` link and its visible text
- Email: the `href="mailto:..."` link and its visible text
- Location: plain text, no link

The same WhatsApp number and email also appear in the footer's link row, and as the `WHATSAPP_NUMBER` / `EMAIL_ADDRESS` constants inside `initContactMessage()` in `script.js` (used by the "Send a Message" card — keep all three in sync if you ever change them).

### "Send a Message" card

This is a free, backend-free contact form: it doesn't submit anywhere or call any API. Clicking **Send via WhatsApp** opens a `wa.me` deep link with the visitor's message pre-filled (opens WhatsApp Web/app); **Send via Email** opens a `mailto:` link with the same message pre-filled as the body (opens the visitor's own email client). Both just hand off to apps the visitor already has.

## Other content to edit

Everything else (About text, Experience entries, Skills lists, Education, Certifications) is plain HTML inside its matching `<section id="...">` in `index.html` — edit the text directly, no JavaScript involved.

## JavaScript feature map

`script.js` is organized into small, named `init*()` functions (see the bottom of the file for the boot sequence):

- `initNavigation` — sidebar links + topbar back/forward + bottom-bar prev/next all smooth-scroll between sections
- `initScrollSpy` — `IntersectionObserver`-driven active nav state, bottom-bar "now playing" label, and scroll progress bar
- `initSearch` — live search across projects, experience, skills, and contact cards; shows **"No results found"** when nothing matches
- `initProjectFilter` — category filter chips (All / Web Development / UI/UX / Full Stack / Creative)
- `initProjectModal` — click a project card to open its detail modal (ESC / overlay click / close button all work)
- `initExperienceToggle` — expandable "Other Experience" cards
- `initPopovers` — notifications, "more options" (copy link / print), and the bottom-bar "jump to section" queue
- `initShare` — Web Share API with a clipboard-copy fallback
- `initContactMessage` — the "Send a Message" card: composes a `wa.me` link and a `mailto:` link from the visitor's input, no backend
- `initMusicPlayer` — the green play button (hero and bottom bar) plays/pauses `assets/music/`; the bottom-bar progress readout, seek-by-click, and repeat button (loop) all reflect the real track
- `initBottomBarExtras` — like toggle, focus-search shortcut, comfortable-density toggle, volume slider (feeds the music player), fullscreen toggle
- `initResponsiveNavigation` — mobile hamburger menu + sidebar drawer

## Design tokens

All colors live as CSS custom properties in `:root` at the top of `style.css`:

```css
--bg-primary: #000000;
--bg-secondary: #121212;
--bg-card: #181818;
--bg-hover: #242424;
--text-primary: #ffffff;
--text-secondary: #b3b3b3;
--accent: #1db954;
```

Change these to re-theme the whole site consistently.
