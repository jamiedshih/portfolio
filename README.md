# Jamie Shih — Portfolio

Personal portfolio site (plain HTML + CSS, no build step), deployed with GitHub Pages via `.github/workflows/static.yml`.

## Before you publish — fill these in
- [x] **Résumé:** add your PDF to the repo root as `resume.pdf` (the Résumé buttons link to it).
- [x] **LinkedIn:** in `index.html`, search for `YOUR-LINKEDIN` and paste your profile URL.
- [ ] **Coursework / GPA:** edit the "Relevant coursework" chips in the Education section; add GPA if ≥ 3.3.
- [x] **Project photos:** TrafficSync, Lights on Greenmoor, and the QSF cleanroom photos live in `images/`. To swap the cleanroom shot for a solo photo, replace `images/qsf-cleanroom.jpg` (same name).
- [ ] **Music section:** personalize the "A few things about Chopin I love" box in `index.html` with pieces you play.
- [ ] **Project links:** uncomment the `View code →` link on a card once its repo is public.

## Turn on GitHub Pages
Repo → Settings → Pages → Source: **GitHub Actions**. Every push to `main` redeploys to
`https://jamiedshih.github.io/portfolio/`.

## Editing
- Interactions (photo stack, oscilloscope, project filters, piano, lightbox) are in `script.js`.
- Add a project to a filter: set its `data-tags` (chip, digital, audio, creative).
- Hero photos: copy a `<figure class="polaroid">` inside `.stack`.
- Colors/fonts: the variables at the top of `style.css`.
- Add a project: copy an `<article class="card">` block in `index.html`.
- Add a job: copy an `<li class="job">` block in the Experience timeline.
