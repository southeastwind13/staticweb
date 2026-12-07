# CLAUDE.md

Guidance for working in this repository.

## What this is

Marketing website for **โรงแรมบ้านเพิ่มสุข (Baan Perm Sook Hotel)** — a garden-style
hotel/resort near Impact Arena, Muang Thong Thani (ปากเกร็ด, นนทบุรี). Bilingual
(Thai + English) marketing site: a main landing page plus a blog, an events page, and
dedicated ad landing pages. Live at https://www.baanpermsook.com/

Target audiences: concert/event goers, business travelers, and pet owners (Pet Friendly).
Primary booking channel is **LINE** (`https://line.me/ti/p/FI5YYjJS-X`).

## Stack

- Static HTML + **Bootstrap 5** (no framework, no build step)
- Hand-written custom CSS in `src/css/styles.css` (Bootstrap is bundled inline here — the
  file is large; most of it is the framework, only `bps-*` classes are custom)
- Self-hosted **Sarabun** Thai font (`src/font/Sarabun/`)
- Icons: **self-hosted Font Awesome 6.0.0 subset** — only the ~57 icons the pages
  use, as a "Phase I" block at the end of `styles.css` plus two ~6KB woff2 files in
  `src/font/fontawesome/` (the CDN build was 244KB). **A newly added `fa-*` icon
  renders as an empty box until you re-run `tools/fa_subset.py`** (usage in its
  docstring; needs a `fonttools`+`brotli` venv and the FA 6.0.0 `all.css` + `.ttf`
  files — the cdnjs `.woff2` fails to decode in fontTools) and replace that CSS
  block with its output. Icons newer than 6.0.0 (e.g. `fa-shield-heart`) do not
  exist in this version. Sarabun is served as WOFF2 (TTF kept as fallback).
- Analytics: Google Tag Manager (`GTM-PLKLTZT`) + GA4 (`G-CG82G9GPN5`, property
  "Baanpermsook - GA4"). Paid traffic runs from Google Ads account `798-838-0532`
  (campaign `BPS Ads`) — see the Analytics note under Conventions before touching either.

## Structure

- `src/index.html` — the landing page (Hero → Rooms → Problem → Brand story → Audiences
  → Promotions → Objections → Testimonials+review links → Gallery → FAQ → CTA →
  Location/distances → Booking form → Contact/Map). Section anchors: `#about`, `#room`,
  `#promo`, `#gallery`, `#faq`, `#reviews`, `#location`, `#booking`, `#contact` (the
  contact id was renamed from the original "cotract" typo).
- `src/events.html` — "อีเวนต์เมืองทอง" page (Impact events + book-nearby CTA). The event
  table lists REAL upcoming IMPACT events pulled from impact.co.th/en/visitors/event-calendar;
  refresh it periodically (it's a static snapshot).
- `src/en/index.html` — English version of the landing page (assets via `../`). Linked
  to the Thai page via `hreflang` on both; nav has a TH↔EN switch. Keep the two pages in
  sync when content changes.
- `src/pet-friendly.html`, `src/concert.html`, `src/business.html`, `src/exhibitor.html`
  and their `src/en/` counterparts — dedicated **landing pages** (one per audience ×
  2 languages, 8 total). Conversion-focused, minimal nav, `noindex,follow`, and
  deliberately NOT in `sitemap.xml`. Each booking form has a hidden `ที่มา`/`Source`
  field (e.g. "Landing Page: Pet Friendly") for lead attribution.
  `exhibitor.html` targets trade-show exhibitor and booth-build teams (van parking,
  24h check-in, early breakfast). It quotes **no discount percentage** on purpose —
  the long-stay rate is a closed rate offered over LINE, because publishing it would
  break rate parity with Agoda/Booking. It also says nothing about tax invoices: the
  owner confirmed (2 Sep 2026) the hotel **cannot issue a full ใบกำกับภาษี**, only a
  receipt. That fact kills the corporate/government segments in
  `docs/proactive-plan.html` — the affected rows there are flagged.
- `src/links.html` — link-in-bio hub for social profiles (noindex, not in sitemap).
  One page serves every platform; append `?s=ig|fb|tt|yt|gbp|li` to the bio URL and
  `scripts.js` stamps the matching `utm_source` onto every same-origin link on the
  page. See `docs/utm.md`.
- `src/feedback.html` — guest feedback form (noindex, not in sitemap, reached by QR with
  `?s=room|counter|line`). Posts to a Google Apps Script web app (URL in `data-endpoint`)
  that appends to the owner's Sheet "bps customer feedback" and e-mails on 1-3 stars.
  Script + setup: `docs/feedback-apps-script.gs`, `docs/feedback-form.md`. The Google
  review button shows for EVERY score — never gate it on rating (Google policy).
- `src/thanks.html` — booking-form success page (noindex). The inquiry form on every page
  submits via FormSubmit AJAX (see scripts.js) to `baanpermsook@gmail.com` (already
  activated) and redirects here on success.
- `src/articles/` — blog/content-marketing pages targeting long-tail Thai keywords (9 so
  far). `index.html` is the article listing; each article is standalone with its own
  `BlogPosting` JSON-LD, OG tags, GTM/GA, and a LINE CTA. Assets referenced with `../`.
  Add new articles here AND to `sitemap.xml` AND to the article-index grid. Four of them
  (`budget-hotel-near-impact`, `thipak-klai-impact-concert`, `how-to-get-to-impact-arena`,
  `thipak-ok-booth-impact`) now carry `.bps-facts` tables and a `.bps-qa` block backed by
  their own `FAQPage` JSON-LD — the visible Q&A and `acceptedAnswer.text` must stay
  byte-identical there too, same rule as `index.html`. Prose alone is not enough: answer
  engines quote discrete facts, so a new article aimed at AI search needs a table. Five
  carry them now — `thipak-khropkhrua-dek-impact` is the fifth.
- `src/llms.txt` — markdown summary of the hotel (facts + links) for LLM/AI crawlers.
- `docs/google-analytics-setup.md` — the analytics runbook: the `send_to` bug and its
  proof, every event the site sends, the real GA4 and Google Ads click paths (both
  differ from what the help pages describe), and a log of what was changed in the live
  Ads account. Read it before changing anything analytics-related.
  `docs/google-ads-audit.md` — audit of the live Ads account (1 Sep 2026, re-checked
  4-5 Sep). Its later sections retract two earlier conclusions: the campaign does NOT
  optimise toward page views (it uses campaign-specific goals), and `booking_form_submit`
  is NOT broken — it fires correctly and reads 0 because nobody submits the form.
  `docs/wikidata.md` — the Wikidata item (`Q141282883`), what is in it and the three
  look-alike QIDs that must never be used for `P131`.
- `docs/improvement.md` — **the master backlog. Start here.** Every outstanding item
  across every channel, ranked by damage x urgency, each one linked to the doc that
  holds its detail, each tagged with who can actually do it. Also carries a list of
  earlier diagnoses that turned out to be WRONG — read that before trusting an older
  note in any other doc.
- `docs/ai-search.md` — the AI-search plan (3 Sep 2026): field evidence that answer engines
  answer "ที่พักเมืองทอง" from third-party listicles and OTA data rather than this site, the
  on-site work already shipped, and the off-site playbook (OTA fact-consistency sweep,
  ready-to-send blogger outreach, Pantip, Wikidata, and what to demand before paying for a
  sponsored listing). Read it before any AI-search or content-marketing work. Its §7 lists
  what still needs owner confirmation.
  `docs/outreach-listicle.md` — the six ready-to-send blogger messages that hang off its
  §5.2, with the contact channels found for each and a log table. All six listicles were
  read on 4 Sep 2026: ~81 hotels between them, not one pet-friendly — that gap is the
  opening line, so keep it accurate if you rewrite them.
- `docs/utm.md` — the UTM tagging convention plus ready-to-paste tagged URLs per
  channel. Read it before adding a link to any social post. Two rules that are easy to
  get wrong: never UTM-tag an internal site link (GA4 restarts the session), and never
  UTM-tag a `line.me`, `tel:` or Maps link (the parameters do not survive the app
  handoff — those are measured by the `line_click`/`phone_click`/`map_click` events).
- `docs/google-ads.md` — ready-to-paste Google Ads copy (TH + EN headlines, descriptions,
  sitelinks, callouts) + ad-group→landing-page mapping. NOT deployed (outside `src/`).
- `docs/marketing-plan.md` — the overall marketing plan. `docs/agoda_improve.md` and
  `docs/booking_improve.md` are the per-OTA audits + price ladders that hang off it
  (Agoda property 5728170, Booking hotel_id 6536661). Both price off the same Google
  Sheet of daily target prices, and both shelf-price tables are deliberately identical
  so the guest-facing price matches across OTAs (rate parity). Read the relevant one
  before touching prices, promotions, or availability on either platform.
- `src/404.html` — error page (Azure rewrites 404s here via `staticwebapp.config.json`)
- `src/css/styles.css` — all styles. Custom classes are prefixed `bps-`. Later features
  (gallery, FAQ, articles, sticky nav, reveal, lightbox, hero badges) are appended in
  labelled "Phase B/C/D" blocks at the end of the file. NOTE: the Bootstrap portion was
  PurgeCSS'd down to only classes used in the HTML/JS (284KB → ~72KB). If you add a new
  Bootstrap utility class to any page and it has no effect, it was purged — re-run purge
  or add the rule to the custom section. JS-toggled classes (show, scrolled, open,
  active, bps-visible/reveal, lightbox) are safelisted.
- `src/js/scripts.js` — vanilla JS, linked at the bottom of every page. Handles: mobile
  navbar toggle (Bootstrap JS is NOT loaded), smooth scroll, sticky-navbar shadow +
  active-link highlighting, scroll-reveal, image lightbox, the booking form (FormSubmit
  AJAX → redirect to `/thanks.html`), and GA4 event tracking (see the Analytics note
  under Conventions). In-page anchors are validated with `isValidHash` before
  `querySelector` (the "หน้าหลัก" link uses `href="#!"`).
  NOTE: Azure serves `Referrer-Policy: same-origin`, which nulls Origin on a normal
  cross-origin form POST and makes FormSubmit reject it — hence the AJAX approach (fetch
  always sends Origin). staticwebapp.config.json also sets `strict-origin-when-cross-origin`.
- `src/sitemap.xml`, `src/robots.txt` — SEO crawl files. Keep sitemap URLs in sync with
  pages that exist.
- `src/googlede4b9980330bd0c6.html` — Google Search Console file-verification token
- `src/assets/images/` — WebP/JPG/PNG assets (not all are used on the page).
  `derived/` holds the sized exports actually referenced by the pages. The hero and
  og:image use `hero-exterior-2000.webp` / `hero-exterior-1200.webp` /
  `og-exterior-1200x630.jpg` — the orange cottages.
  **Cut those from `header_background.webp` (4628x2711), not from
  `bps-g-exterior.jpg`.** The two are the same photograph, but `bps-g-exterior.jpg`
  is only a 1280px downscale, so anything derived from it is soft once a hero
  stretches it across a full-width viewport. Check `sips -g pixelWidth` before
  picking a source. The older `hero-garden-*` / `og-garden-*` files are still used
  by `articles/pak-kret-day-trip.html` — do not delete them. Regenerate exports with
  `dwebp` + `sips` + `cwebp` (no ImageMagick/PIL on this machine).
  **Gallery grids use `derived/gallery-<name>-640/960.webp` via `srcset`, with
  `data-full` pointing at the 1280 (breakfast: 960) version for the lightbox.**
  The 1280px `bps-g-*.jpg` originals stay on disk because og:image, JSON-LD and
  article heroes still reference them. On the short landing pages the gallery sits
  inside Chrome's lazy-load distance, so it loads immediately — that is why the
  thumbnails matter (~1.2MB → ~240KB per landing page).
- **Assets and fonts are cached for 30 days** (`staticwebapp.config.json` routes
  `/assets/*` and `/font/*`), and filenames carry no hash. Never overwrite an image
  or font in place — write a new filename and update the references, or returning
  visitors keep the old file for up to a month. HTML/CSS/JS keep Azure's default
  `max-age=30`.
- `src-backup/` — an older version snapshot; ignore for edits.

## Run locally

```
npm start          # serves ./src at http://localhost:8000 via sirv
```

Note: sirv caches files and may serve a stale/truncated version after you edit —
restart it (or run `npx sirv-cli ./src --dev`) so changes are picked up.

## Deploy

Auto-deploys via **Azure Static Web Apps** GitHub Actions on push to `main`
(`.github/workflows/azure-static-web-apps-proud-tree-015047703.yml` — the single live
workflow; `app_location`/`output_location` = `./src`, no build step). Merging/pushing to
`main` publishes to production. Site is served at `www.baanpermsook.com` only (the apex
`baanpermsook.com` has no DNS). Google Search Console is verified via the HTML file
`src/googlede4b9980330bd0c6.html`; the GSC property must be the URL-prefix
`https://www.baanpermsook.com`.

## Conventions & notes

- Brand color: orange `#fc7e0f` (hover `#d96c0d`). Font: Sarabun.
- Content is Thai. Match the existing warm, conversational marketing tone.
- SEO matters here (goal: rank on Google + AI search). Keep intact and update when
  content changes: JSON-LD in `index.html` `<head>` (`Hotel` + `FAQPage` + reviews),
  per-article `BlogPosting` JSON-LD, Open Graph / Twitter tags, `sitemap.xml`, canonical
  URL, one `<h1>` per page. The visible FAQ section and the `FAQPage` JSON-LD must stay
  in sync (Google requires markup to match on-page content).
- Contact/social: phone `094-962-5955`, Facebook `https://www.facebook.com/baan.permsook.2024`,
  LINE `FI5YYjJS-X`. Keep these consistent across the page copy, links, and JSON-LD `sameAs`.
- Owner-customizable placeholder content (marked with HTML comments in the source): the
  brand story copy, promotion terms/prices, and location distances.
- **The pet fee is `350 THB for a small pet (up to 10 kg), 500 THB for a larger one, per
  pet, PER NIGHT`** (owner set the two tiers on 1 Nov 2026; it was a flat 500 from 24 Oct,
  and 300 before that), and every place that quotes it must say "per night" / "ต่อคืน".
  Thai wording: "ตัวเล็ก (ไม่เกิน 10 กก.) 350 บาท ตัวใหญ่ 500 บาท"; short slots (meta/OG,
  price chips) say "350–500 ... ตามขนาด" / "by size". It is written on ~44 lines across 12
  files — `index.html`, `pet-friendly.html`, `links.html`, `llms.txt`, five Thai articles
  and the `en/` counterparts, meta/OG tags and FAQ JSON-LD included — plus two "2 nights"
  worked examples (700 small / 1,000 large). Find them all with a grep for `350` on lines
  mentioning pets.
  Agoda and Booking have **no numeric pet-fee field**, so the OTAs carry the amount only
  in description text (support/description-edit request) and guest messages. Omitting
  "per night" understates a 2-night stay by half and is what drove Booking.com's
  value-for-money score to 6.3. Do not confuse it with the extra-bed fee, which is
  300 THB per night and did NOT change.
- **The `FAQPage` JSON-LD is hand-maintained, not generated.** There is no build step in
  this repo (`package.json` has only `start`), so editing a visible `.bps-faq-answer`
  means editing the matching `acceptedAnswer.text` by hand in BOTH `index.html` and
  `en/index.html` (15 Q&A each). Verify by extracting both lists and comparing them
  byte-for-byte — Google requires them to match.
- **LINE leads, the form follows.** Every page that has a booking form carries a
  `.bps-line-first` block immediately above `<form class="bps-booking-form">` (8 pages),
  plus the `.bps-line-first-divider` paragraph after it. LINE closes bookings faster
  than the form, which is an email round-trip. If you add a page with a booking form,
  add this block too. No JS wiring needed — the delegated listener in `scripts.js`
  already fires `line_click` for any `line.me` link.
- **A button that opens LINE must say LINE.** On 10 Nov 2026 "จองห้องพัก" / "จองเลย
  (ราคาดีสุด)" / "จองห้องนี้" on the homepages all opened LINE's add-friend screen, so a
  guest expecting a booking page met a personal LINE account instead. They now read
  "ทัก LINE ..." / "... on LINE", and the homepage mobile bar is phone + LINE (it was LINE
  twice). On 15 Nov 2026 the same fix reached the 8 ad landing pages (hero, promo cards,
  event-table rows, mobile bar), the events page and every article navbar ("จองห้องพัก" /
  "Book now" → "จองผ่านไลน์" / "Book on LINE"). Landing-page mobile-bar labels stay at
  "ทัก LINE" / "LINE chat": anything longer wraps to two lines at 360-390px. The review count (134 on 10 Nov) is hand-written in ~34 places: grep `134`.
- **Brand orange (`#fc7e0f`) on the cream surface is only 2.44:1** — below the 4.5:1
  WCAG AA floor for body text, so do not use it as a link colour on cream. The pattern
  in `.bps-contact-list a`, `.bps-line-first-alt a` and `.bps-bio-foot a` is dark ink
  text with an orange `text-decoration-color`: brand cue kept, still readable. (The
  Phase H token pass repainted `.bps-contact-section` from dark navy to cream but left
  the white / `#ccc` / `#e8e0d6` dark-theme text colours behind, which made the phone,
  LINE and Facebook links invisible. Fixed 2 Sep 2026.)
- **Analytics: always fire events through `track()` in `scripts.js`, never `gtag()` directly.**
  Every page loads `gtm.js` before `gtag.js` on the same `dataLayer`, so the GTM container
  owns the default gtag destination — an event sent without `send_to` lands in
  GTM-PLKLTZT, matches no trigger, and never reaches GA4 (verified in-browser: no
  `/g/collect` request at all). `track()` adds `send_to: 'G-CG82G9GPN5'` plus
  `page_path`/`page_lang`, mirrors to `dataLayer` for GTM, and fires the Google Ads
  conversion when the `ADS` block at the top of that section is filled in (empty = off).
  Events: `booking_form_submit` (thank-you page, the key conversion), `line_click`,
  `phone_click`, `map_click`, `social_click`, `ota_click`, `form_start`,
  `feedback_start`, `feedback_submit`.
  Setup/verification steps for the GA4 + Ads UI: `docs/google-analytics-setup.md`.
- **Verify analytics changes over the network, never from the console.** A dropped event
  throws no error and logs nothing — that is exactly how the `send_to` bug survived. Load
  the page, filter network requests for `/g/collect`, fire the interaction, and confirm a
  request whose `en=` matches the event name (single events carry `en=` in the URL;
  several at once are batched into the POST body, so read the body too). GA4's own Events
  list is not a check — it only lists events it has already processed, hours later.
- **OTA operating facts** (both accounts were worked on 2 Sep 2026 — read
  `docs/booking_improve.md` / `docs/agoda_improve.md` before touching either):
  - **Availability stops at 15 Dec 2026.** That ceiling is the owner's decision, already
    applied on both platforms. Do not propose reopening 2027 unless the owner raises it.
  - **Agoda enforces a 1,400 THB minimum rate** ("Rate must be between 1,400 and 999,000"),
    so the shared shelf-price ladder's base tier cannot be 1,350 there. Booking has no such
    floor and currently sits at 1,350 — a 3.6% rate-parity gap that is still an open
    decision, not an oversight.
  - **Agoda files the property under city = Bangkok, which is why its "nearby landmark"
    is Don Mueang Airport.** The public URL is `agoda.com/baanpermsook/hotel/bangkok-th
    .html` even though the address Agoda holds says Nonthaburi 11120. Muang Thong Thani
    is not in Bangkok, so it was never an option; Don Mueang is genuinely the closest
    Bangkok area. The map pin WAS wrong and the owner corrected it on 3 Sep 2026; it
    now reads 13.9256010055542, 100.52959442138672, matching the address Agoda holds.
    Agoda refused a request to change the landmark itself ("no per-case edits") — do
    not re-file that. File instead the two inputs: the coordinates have just been
    corrected so the location should be reprocessed, and the city is Bangkok when it
    should be Nonthaburi/Pak Kret. A ready-to-send letter (TH + EN) is in
    `docs/agoda_improve.md` §5.2.
  - **The hotel has 21 rooms** (owner-confirmed 3 Sep 2026) and **children stay free up
    to age 4**. The site previously said 13 rooms and age 3 in five places; corrected.
    The "4" in the room-allocation note above is rooms registered with the OTAs, not the
    property total. Agoda's own page still advertises "children 3 to 6 stay free" — its
    Child & extra bed rates setup is incomplete (Pending/Required) and needs the owner
    to set the numbers, since that is pricing, not a factual correction.
  - **Agoda auto-generates its property description from the facility ticks, and the
    published prose lags the ticks.** On 3 Sep 2026 `Bar` and `Restaurants` were turned
    off (the hotel has neither; `Coffee shop` is real and stays on) and `Breakfast
    [free]` turned on, but BBQ was already off while the page still ran a BBQ paragraph
    — so unticking alone does not clear invented copy. The reliable fix is pasting our
    own description (draft in `docs/agoda_improve.md` §5.1).
  - **Room allocation**: 1 room/night to Booking, 2 to Agoda, out of 4 registered. On
    1 Oct 2026 the owner said the other rooms "barely sell" outside the OTAs and **approved
    opening more OTA rooms on event nights** (proposal: 4-5). Not yet applied: the auto-mode
    classifier blocks Claude from editing OTA calendars, so a human does it.
  - **Parking is 15 cars** for 21 rooms (owner-confirmed 1 Oct 2026). Say "ที่จอดรถฟรี 15 คัน"
    / "15 spaces" — never "กว้างขวาง" / "spacious" / "no circling": a Google review says the
    lot was full and the guest had to park elsewhere.
  - **Breakfast is included on every channel** (owner-confirmed 1 Oct 2026). Booking.com was
    found selling room-only + non-refundable with breakfast as a ฿90 add-on — that listing is
    wrong, not a deliberate rate plan.
  - Booking's real cost is **~18.7% of what the guest pays** (payout 8 Oct 2026): 15% commission
    + 2.5% Payments by Booking.com service fee + 7% VAT on both (the property is not VAT-registered,
    so it cannot reclaim it). The older "14.9%" figure came from the monthly commission invoice
    alone and leaves out the fee and VAT. Genius 10% and Mobile 10% also stack, so a guest pays 81%
    of the shelf price and the hotel keeps ~66% of it.
  - Discounts **compound** on both platforms. Before adding any promotion, check what it
    stacks with, or the ladder silently under-sells.
- robots.txt explicitly welcomes AI crawlers (GPTBot, ClaudeBot, PerplexityBot,
  Google-Extended, etc.).
- Testimonials are REAL Google reviews (Sutasinee W., Waraporn S., Napaporn M.) mirrored
  in the Hotel JSON-LD `review` array; the visible "4.2 / 134 reviews" badge and the
  `bps-platform-google` link (`https://maps.app.goo.gl/EBG2Zk9efFbtqHaT7`) point to the
  real Google Business listing. Do NOT add `aggregateRating` to JSON-LD (self-serving —
  disallowed for rich results) and do not fabricate reviews/`Event` schema.
- Address: owner confirmed "ต.บางพูด" (Bang Phut) is correct — the site is right. The
  Google Business listing shows "Tambon Ban Mai" (owner to fix on Google's side).
- **Every article carries `about`/`mentions` pointing at the `Hotel` entity**
  (`https://www.baanpermsook.com/#hotel`) plus its own `@id` and `isPartOf`. A new
  article needs all four or it reads to a crawler as an unattached page. The `Hotel`
  `sameAs` array (7 links) must stay in sync with the **Official profiles** block in
  `llms.txt` — they are hand-maintained in two places and drifted apart once already.
- **English articles live in `src/en/articles/`** (assets via `../../`). Three exist so
  far, each `hreflang`-paired with its Thai counterpart in both directions. The English
  lane is far less contested than the Thai one — Thai listicles are entrenched, English
  results are generic OTA pages — so a new topic is usually worth writing in both.
- **Agoda auto-generates its guest-facing prose and it is stale by weeks.** Unticking a
  facility updates the tick but NOT the prose, and there is **no free-text description
  field anywhere in the Partner Portal** (checked page by page, 4 Sep 2026). The only
  lever is the facility ticks plus a support request. Never tick a facility the hotel
  lacks to chase Content Score — Agoda's own suggestions include Airport transfer,
  Kids club and Pool kids, none of which exist here. That mechanism is how the phantom
  bar and BBQ got there.
- After editing structured data, validate at https://validator.schema.org/ and
  Google Rich Results Test before deploying.
