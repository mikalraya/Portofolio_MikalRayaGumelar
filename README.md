# Mikal Raya Gumelar — Developer Portfolio

## Current theme: "The Portfolio Quest" (pixel-art tower)

`index.html` is now a pixel-art game scene: one tall building where every floor is a section (Start → Profile → Quest Log/Experience → Inventory/Projects → Skills → Checkpoint/Education → Achievements/Certificates → Final/Contact → basement). A ladder runs from the top floor to the basement and the player sprite climbs it in sync with the scroll — scroll down and it climbs down, scroll up and it climbs up.

- `index.html` — all content (plain HTML, edit text directly)
- `css/quest.css` — the pixel theme base (ladder, HUD, panels, buttons, dialogs)
- `css/rooms.css` — one themed room per floor, going underground: Lantai 1 ruang utama (living room) → B1 ruang kerja → B2 ruang arsip → B3 galeri → B4 lab server → B5 ruang trofi → B6 brankas → B7 gua kristal. Each floor's `data-theme` in `index.html` picks its room.
- `js/quest.js` — pixel sprites (drawn from text grids at the top of the file), ladder/scroll logic, HUD score/coins/level map, project + certificate detail data (`PROJECTS`, `CERTS`), contact composer, boombox music
- `index-iphone.html` — the previous "iPhone Premium" version, kept as-is (it still uses `tokens.css`, `css/base.css|os.css|apps.css|overlays.css`, `js/ui.js|os.js|apps.js|main.js`). Everything below documents that version.

---

An "iPhone Premium" portfolio built with **pure HTML, CSS and vanilla JavaScript** — no frameworks, no build step, no dependencies. The website *is* a phone: a Lock Screen intro, a Home Screen of app icons and widgets, and every section opens as its own app with a spatial zoom transition. Desktop shows the device in a titanium frame on an ambient stage (with an optional iPadOS-style **Full Layout**); phones get the same experience full-screen.

See [`docs/REDESIGN-PLAN.md`](docs/REDESIGN-PLAN.md) for the information architecture, wireframes and the old → new content mapping.

## Project structure

```text
spotify/
├── index.html        → all markup and content (readable without JS, SEO + Open Graph)
├── tokens.css        → design tokens: colors (light + dark), type, radii, spacing, glass, motion
├── css/
│   ├── base.css      → reset, typography, icons, glass material, UI kit (buttons, switch, lists…)
│   ├── os.css        → device frame, status bar, Dynamic Island, lock/home screen, apps, CC, switcher, Spotlight
│   ├── apps.css      → content of each app
│   └── overlays.css  → sheet (detents), action sheet, alert, context menu, banner, spinner, reduced motion
├── js/
│   ├── ui.js         → helpers, i18n (EN/ID), layer stack + focus trap, overlay components
│   ├── os.js         → layout, router (#/app deep links), transitions, gestures, CC, switcher, Spotlight, prefs
│   ├── apps.js       → project/certificate data and per-app behaviour (filter, composer, music…)
│   └── main.js       → boot
├── docs/REDESIGN-PLAN.md
└── assets/           → img/, projects/, icons/ (favicon + apple-touch-icon), dokumen/ (CV), music/ (local only)
```

## How to run

No build tools, no npm install. Any static file server works:

- With Laragon running: **`http://spotify.test`** (or `http://localhost/spotify`), or
- `python -m http.server 8765` in this folder, then open `http://localhost:8765`, or
- double-click **`index.html`** (works; the Inter web font needs a connection).

Deep links: `#/home`, `#/about`, `#/projects`, `#/projects/<key>`, `#/experience`, `#/education`, `#/skills`, `#/certificates`, `#/contact`, `#/music`. Old anchors (`#projects`, `#contact`…) redirect automatically.

## How to replace images

Every image slot is a real `<img>` tag pointing at a path under `assets/`. Drop a file in with the **exact filename** already referenced (see the `README.md` inside each `assets/` subfolder) and it appears immediately — no code changes needed. `object-fit: cover` is used throughout, so the layout never breaks regardless of the source image's aspect ratio.

The hero photo currently points at `assets/img/profile-photo2.jpeg`. To swap it, either replace that file in place or update the `src` on the `<img>` in `index.html` — it is reused by the About app, home-screen widgets, the iPad sidebar, Messages, Music and the Dynamic Island.

If a file is missing or fails to load, the page automatically shows a lettered/icon placeholder instead of a broken image — you can preview the whole site before any real photos exist.

## How to modify project data

Projects are defined in two places that must stay in sync:

1. **`index.html`** — each project card lives inside `#projectGrid` as an `<article class="tc-card">`. Its `data-project="..."` attribute is the key used to look up the bottom-sheet content.
2. **`js/apps.js`** — the `projectsData` object (top of the file) holds the full bottom-sheet content for that key: description, role, technology, features, and links.

To add a new project: copy an existing `<article class="tc-card">` block, give it a new `data-project` key and `data-categories` (`web-development`, `ui-ux`, `full-stack`, `creative` — used by the segmented filter control; `creative` is currently commented out), then add a matching entry to `projectsData` in `js/apps.js`.

**Links:** `github` and `demo` are not set yet, so the detail page's **Get** (demo) and **Source** buttons are shown disabled with a note. Add a real URL to a project in `projectsData` and they activate automatically.

## How to modify contact information

Edit the Messages app (`#app-contact`) in `index.html` — and the matching links in the About app, home-screen web clips, Control Center and Dynamic Island:

- WhatsApp: the `href="https://wa.me/..."` link and its visible text
- Email: the `href="mailto:..."` link and its visible text
- Location: plain text, no link

The same WhatsApp number and email also appear in the footer's link row, and as the `WHATSAPP_NUMBER` / `EMAIL_ADDRESS` constants at the top of `js/apps.js` (used by the Messages composer — keep them in sync).

### Messages composer

The iMessage-style composer is a free, backend-free contact form: it doesn't submit anywhere or call any API. Pressing send asks **WhatsApp** or **Email** in an action sheet; WhatsApp opens a `wa.me` deep link with the visitor's message pre-filled (opens WhatsApp Web/app); Email opens a `mailto:` link with the same message pre-filled as the body (opens the visitor's own email client). Both just hand off to apps the visitor already has.

## Other content to edit

Everything else (About text, Experience entries, Skills lists, Education, Certifications) is plain HTML inside its app window (`<section id="app-…">`) in `index.html` — edit the text directly, no JavaScript involved.

## JavaScript feature map

- **Router** (`js/os.js`) — hash routes with history depth, so the browser Back button, the in-app Back/Home buttons, Esc and the left-edge swipe all step back one level.
- **Lock Screen** — live clock/date; unlock by swipe up, scroll, tap, or Enter. The side button (or Control Center) locks again.
- **Home Screen** — two pages with page dots, widgets (profile, featured project, count-up stats, tech stack, now playing, latest), dock, long-press quick actions and jiggle edit mode, pull down for Spotlight.
- **Apps** — open by zooming out of their icon (FLIP + Web Animations API) and close back into it; Projects cards expand into the detail page.
- **Gestures** — edge swipe-back, home-indicator swipe (short → Home, long → App Switcher), sheet drag between detents with velocity, pull-to-refresh with rubber band, swipe cards away in the switcher.
- **System** — Control Center (theme, language, motion, mute, volume, text size, full screen, layout, socials, lock), App Switcher (live snapshots of recent apps + previous/next/shuffle), Spotlight (searches apps, projects, experience, education, skills, certificates, contacts), Dynamic Island (status, music, feedback), notification banner.
- **Overlays** (`js/ui.js`) — `sheet.open()` with medium/large detents, `actionSheet.open()`, `alert()` → Promise, `contextMenu.bind()`, `banner.show()`; one layer stack handles Esc, focus trap and `inert`.
- **Preferences** — saved in `localStorage`: `portfolio-theme`, `portfolio-lang`, `portfolio-layout`, `portfolio-text`, `portfolio-motion`, `portfolio-mute`.

## Design tokens

Everything visual is a CSS custom property in **`tokens.css`**. Light values sit on `:root`; dark values apply for `prefers-color-scheme: dark` and for the manual `data-theme="dark"`.

```css
--bg: #F2F2F7;         /* dark: #000000 */
--bg-card: #FFFFFF;    /* dark: #1C1C1E */
--accent: #007AFF;     /* dark: #0A84FF */
--glass-blur: blur(24px) saturate(180%);
--ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
```

Icons are inline SVG symbols in the Lucide style (ISC license) at the top of `index.html`. No Apple assets (SF Pro files, SF Symbols, wallpapers, logos) are bundled — Apple devices use their system font, everything else uses Inter.
