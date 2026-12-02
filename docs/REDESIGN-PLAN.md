# Rencana Redesign — "iPhone Premium"

Stack tetap: HTML + CSS + JavaScript vanilla, tanpa build step, tanpa library.
Semua konten ada di DOM (bisa dibaca crawler); JS hanya mengatur "OS" di atasnya.

## 1. Inventaris konten & fitur lama

| Konten | Isi |
|---|---|
| Profil | Nama, sapaan "Hi, I'm Mikal Raya", deskripsi fresh graduate, 3 tag peran, 2 foto |
| About | Paragraf "Background & Journey", kartu foto wisuda (Cumlaude 2026) |
| Experience | 2 pengalaman utama (deskripsi + tag) + 6 pengalaman lain (expandable) |
| Projects | 6 project (gambar, judul, sub, kategori) + detail (deskripsi, role, tech, fitur, link GitHub/Demo opsional) |
| Skills | 13 tools (logo brand), Analysis & System (4), Soft Skills (5) |
| Education | D3 Sistem Informasi (IPK 3.78/4.00), SMA Negeri 3 Subang (IPS) |
| Certifications | MOS Excel 2023, Associate Data Analyst 2026, TOEIC 2026 |
| Contact | WhatsApp, Instagram, Email, Lokasi; form "Send a Message" (wa.me / mailto, sempat di-comment) |
| Dokumen | CV PDF |

| Fitur lama | Fitur lama |
|---|---|
| Navigasi section, prev/next, shuffle acak | Search global + empty state |
| Filter kategori project | Modal detail project & sertifikat |
| Toggle tema (tersimpan) | Share, copy link, print, download CV |
| Musik: play/pause, seek, repeat, volume, like | Density nyaman, fullscreen, "jump to section" |

## 2. Information architecture

```
Splash (≤1 dtk)
  └─ Lock Screen  ── swipe up / scroll / klik / Enter ──▶ Home Screen
                                                         │
   Home Screen (hub)                                     │
   ├─ Halaman 1: widget Profil (M) · ikon app · widget Project unggulan (S) + Statistik (S) · web clip
   ├─ Halaman 2: widget Top Skills (L) · Now Playing (S) + Terbaru (S)
   ├─ Search pill / tarik ke bawah ─▶ Spotlight
   └─ Dock: About · Projects · Messages · Resume
                                                         │
   App (layar penuh, Large Title, Back = Home)  ◀────────┘
   ├─ About        (gaya Contacts)      #/about
   ├─ Projects     (gaya App Store Today) #/projects  ─▶ detail #/projects/<key>
   ├─ Experience   (timeline)           #/experience
   ├─ Education    (timeline + ring IPK) #/education
   ├─ Skills       (gaya Settings)      #/skills
   ├─ Files        (sertifikat + CV)    #/certificates ─▶ Quick Look (sheet detents)
   ├─ Messages     (gaya iMessage)      #/contact
   └─ Music        (Now Playing)        #/music

Global: Control Center · App Switcher · Dynamic Island · Notification banner
```

Target "maksimal 2 langkah": Lock → (1) unlock → (2) About / Projects / Messages.
Deep link langsung membuka app tanpa Lock Screen. Tombol Back browser, Esc, tombol Home, dan swipe dari tepi kiri semuanya kembali satu level.
Link lama (`#projects`, `#contact`, …) tetap dialihkan ke route baru.

## 3. Wireframe

### Mobile (full-screen, gesture-first)

```
┌──────────────────────────┐   ┌──────────────────────────┐   ┌──────────────────────────┐
│        ( island )        │   │ (CC)               [≡]   │   │ ‹ Home      Projects  ⋯  │
│          🔒              │   │ ┌──────────────────────┐ │   │ SUNDAY, NOVEMBER 29      │
│   Sunday, November 29    │   │ │ (foto) Mikal Raya    │ │   │ Projects                 │
│         20:41            │   │ │ Full Stack · ● Avail │ │   │ [All|Web|UI/UX|Full]     │
│   Hi, I'm Mikal Raya     │   │ └──────────────────────┘ │   │ ┌──────────────────────┐ │
│ ┌──────┐┌──────┐┌──────┐ │   │  [Exp] [Edu] [Skl] [Fls] │   │ │  gambar penuh        │ │
│ │Role  ││Lokasi││Status│ │   │ ┌─────────┐┌─────────┐   │   │ │ FEATURED             │ │
│ └──────┘└──────┘└──────┘ │   │ │Featured ││ Stats   │   │   │ │ Jastru.ID      [View]│ │
│ ┌──────────────────────┐ │   │ └─────────┘└─────────┘   │   │ └──────────────────────┘ │
│ │ notif: Fresh grad... │ │   │  [Msc] [IG] [WA] [Mail]  │   │ ┌──────────────────────┐ │
│ └──────────────────────┘ │   │          • ○             │   │ │  …                   │ │
│     ⌃ Swipe up to unlock │   │      ( 🔍 Search )       │   │                          │
│          ────            │   │ ┌[Abt][Prj][Msg][CV]───┐ │   │                          │
└──────────────────────────┘   └──────────────────────────┘   └──────────────────────────┘
      Lock Screen                     Home Screen                  App (Projects)
```

### Desktop (bingkai iPhone, default ≥1024px)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ambient gradient + grain                                                     │
│  PORTFOLIO                    ╭──────────────╮        JUMP TO                │
│  Mikal Raya Gumelar           │  ( island )  │        ◻ About                │
│  Full Stack Developer         │              │        ◻ Projects             │
│  Fresh graduate D3 SI …       │   iPhone     │        ◻ Messages  …          │
│  [Open Full Layout] [CV]      │   (layar)    │        [Control Center]       │
│  / search · Esc home          │              │        [App Switcher]         │
│                               ╰──────────────╯                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Full Layout / Tablet (iPadOS, sidebar + split view)

```
┌────────────────────────────────────────────────────────────────┐
│ 20:41                                          ⋯      ᯤ  ▭ 100% │
│┌──────────────┐┌──────────────────────────────────────────────┐│
││ (foto) Mikal ││  Home Screen (widget + ikon)                  ││
││ ◻ Home       ││  — atau —                                     ││
││ ◻ About      ││  App aktif (Large Title, konten lebar)        ││
││ ◻ Projects   ││                                               ││
││ …            ││                                               ││
││ [Phone View] ││              [ dock ]                         ││
│└──────────────┘└──────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────┘
```

## 4. Pemetaan konten lama → komponen iOS

| Lama | Baru |
|---|---|
| Hero (sapaan, deskripsi, tag, play) | Lock Screen: jam, tanggal, sapaan (h1), 3 widget kaca, notifikasi deskripsi |
| Sidebar + topbar | Home Screen (ikon + widget + dock), navbar per app, Spotlight |
| About + kartu foto | App **About** (Contacts): foto bulat, tombol aksi bulat, grup info |
| Experience (2 + 6 expandable) | App **Experience**: timeline vertikal, kartu expandable |
| Education | App **Education**: timeline + ring IPK ala Health |
| Projects + modal | App **Projects** (App Store Today) + halaman detail (hero mengecil, Get/Source) |
| Skills (13 logo + 2 list) | App **Skills** (Settings): search + inset grouped list + grup Preferensi (switch) |
| Certifications + modal | App **Files**: Grid/List (segmented), Quick Look sheet dengan detents, CV |
| Contact + form message | App **Messages**: bubble iMessage, composer → WhatsApp / Email |
| Player bar (play, seek, repeat, volume, like, prev/next/shuffle) | App **Music** + widget Now Playing + modul Control Center + Dynamic Island |
| Theme, density, fullscreen, search fokus | Control Center (tile kaca) + Preferensi di Skills |
| Jump to section (queue) | App Switcher + Spotlight + sidebar (Full Layout) |
| Share / copy link / print / download CV | Share sheet (detents), alert konfirmasi, dock "Resume" |
| Toast | Notification banner + Dynamic Island |

## 5. Komponen

**Shell/OS:** device frame, status bar, Dynamic Island, splash, lock screen, home screen (halaman + page dots), widget S/M/L, ikon app squircle, dock, home indicator, app window, navbar Large Title, edge-swipe back, Control Center, App Switcher, Spotlight, sidebar iPadOS.

**UI kit:** tombol filled/tinted/plain/circle, segmented control, switch, slider, search bar + Cancel, inset grouped list, timeline, bubble chat, ring progress, chip/tag, skeleton, spinner 12 garis, empty state.

**Overlay:** bottom sheet dengan detents (medium/large) + grabber, alert, action sheet, context menu, notification banner, toast (Dynamic Island), pull-to-refresh.

## 6. File

```
index.html          markup + semua konten (SEO, Open Graph)
tokens.css          warna light/dark, tipografi, radius, spacing, blur, motion
css/base.css        reset, tipografi, ikon, kontrol (tombol, switch, segmented, list…)
css/os.css          device, lock, home, dock, app window, navbar, CC, switcher, spotlight, iPad
css/apps.css        isi tiap app
css/overlays.css    sheet, alert, action sheet, context menu, banner, spinner
js/ui.js            helper, layer stack/focus trap, sheet detents, alert, action sheet, context menu, banner
js/os.js            router, layout, lock/unlock, home, transisi app (FLIP), gesture, CC, switcher, spotlight, island
js/apps.js          logika per app (projects, files, messages, music, skills, preferensi)
js/main.js          boot
```

## 7. Keputusan yang perlu ditinjau
- Status "Available for work" ditampilkan sesuai brief — pastikan akurat.
- Level skill: komponen level siap (`data-level="1–5"`) tetapi tidak diisi agar tidak mengarang data.
- Tombol "Get"/"Source" tampil nonaktif ("Belum tersedia") sampai link asli diisi.
- Tombol bahasa (EN/ID) menerjemahkan teks antarmuka; isi deskripsi tetap sesuai aslinya.
