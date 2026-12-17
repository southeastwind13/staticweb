# Baan Perm Sook Hotel website

Static, bilingual (Thai and English) marketing site for Baan Perm Sook Hotel, a garden-style
hotel near IMPACT Muang Thong Thani. Live at https://www.baanpermsook.com/.

**Status:** active. Last commit 2026-12-07 (first 2023-11-24, started from Azure's vanilla
JavaScript starter). Deployed on Azure Static Web Apps by GitHub Actions on every push to `main`.
This repository is public.

## What's inside

Only `src/` is deployed. The workflow sets `app_location` and `output_location` to `./src` and
there is no build step, so every file under `src/` is uploaded, whether a page links to it or not.
Files outside `src/` (this readme, `docs/`, `CLAUDE.md`) are not served.

| Path | What it is |
|---|---|
| `src/index.html`, `src/en/index.html` | Thai and English landing pages |
| `src/pet-friendly.html`, `concert.html`, `business.html`, `exhibitor.html` (+ `src/en/`) | Ad landing pages, one per audience (`noindex`, not in the sitemap) |
| `src/events.html` | IMPACT event calendar, a static snapshot updated by hand |
| `src/articles/`, `src/en/articles/` | Content-marketing articles with their own JSON-LD |
| `src/links.html` | Link-in-bio page for social profiles |
| `src/feedback.html` | Guest feedback form, posts to a Google Apps Script (`docs/feedback-apps-script.gs`) |
| `src/thanks.html`, `src/404.html` | Booking-form success page and error page |
| `src/css/styles.css`, `src/js/scripts.js` | All styles (purged Bootstrap + `bps-*` classes) and all JS (nav, lightbox, booking form, GA4 events) |
| `src/assets/images/` | Images; `derived/` holds the sized exports the pages use |
| `src/font/` | Self-hosted Sarabun and a Font Awesome 6.0.0 subset |
| `src/llms.txt`, `robots.txt`, `sitemap.xml` | Crawl and AI-search files |
| `src/staticwebapp.config.json` | 30-day cache on `/assets/*` and `/font/*`, 404 rewrite |
| `docs/` | Marketing, analytics, SEO / AI-search and OTA working notes (not deployed) |
| `tools/fa_subset.py` | Rebuilds the Font Awesome subset when an icon is added |
| `src-backup/` | Older snapshot of the site (not deployed) |
| `.devcontainer/` | Dev container from the Azure starter |
| `CLAUDE.md` | Detailed working notes: structure, conventions, SEO and analytics rules |

## Stack

Static HTML, Bootstrap 5 (purged and bundled into `styles.css`; Bootstrap JS is not loaded),
vanilla JavaScript, Google Tag Manager + GA4, FormSubmit for the booking form, Azure Static Web
Apps for hosting.

## Run locally

```bash
npm start                  # serves ./src on http://localhost:8000; needs `sirv` on PATH (it is not in package.json)
npx sirv-cli ./src --dev   # alternative that picks up edits without a restart
```

## Deploy

Pushing or merging to `main` runs
`.github/workflows/azure-static-web-apps-proud-tree-015047703.yml`, which uploads `./src` to
production. Pull requests against `main` run the same workflow for a preview environment.
