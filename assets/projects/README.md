# Project images

Place project cover images here using these exact filenames (referenced from `index.html`):

```
jastru.jpg
bengkel-one.jpg
creative-works.jpg
```

Recommended size: square, at least **600×600px** (cards use `object-fit: cover`, so any source ratio is fine).

Missing files fall back automatically to a lettered placeholder (e.g. "JD", "BO", "CW") — the layout stays intact either way.

Adding a new project card? Follow the pattern in [`../../script.js`](../../script.js) under `projectsData`, and add a matching `<article class="project-card">` in `index.html`'s `#projectGrid`.
