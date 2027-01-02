# Raising Children of Jannah | জান্নাতের সন্তান গড়ে তোলা

A bilingual (English/Bengali) Islamic parenting PWA: a complete family toolkit where parents learn while teaching their children — parenting, salat, siyam, duas, Qur'an reading with audio, prayer times, hadith library, Hijri calendar, adhkar counter, qibla finder and a personal progress dashboard.

Live site: [rafayethossain.github.io/islamic-parenting](https://rafayethossain.github.io/islamic-parenting)

Current release: 1.0.81 / jannah-toolkit-v86

## Modules

1. **Parenting Blueprint** — 8 pillars, family character toolkit, troubleshooting, plus **Little Steps** (ages 3–6 picture routines). Every long chapter has an in-page TOC and a 3-step pillar diagram.
2. **Salat (Prayer Training, ages 7–10)** — step-by-step modules with diagrams, wudu and salah posture flows.
3. **Siyam (Fasting & Ramadan)** — fasting-day timeline, Ramadan tracker, quick toolkit.
4. **Dua & Dhikr** — daily duas with Arabic, pronunciation and meaning, plus **74 Qur'anic duas** organized by prophet/figure (Yunus, Adam, Ibrahim, Musa, Luqman and more) with short contexts.
5. **Qur'an** — all 114 surahs: Uthmani Arabic, Bengali (Taisirul Quran) / English (Saheeh International) translation, Roman/Bengali pronunciation on the BN page, and per-ayah recitation audio. Opened surahs stay cached offline.
6. **Prayer Times** — today's waqts with live countdown, current-waqt window (valid until), sun-path, month calendar for any month/year, Bangladesh cities + GPS location, and in-app waqt alerts.
7. **Hadith Library** — Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami' at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Muwatta Malik, Riyad as-Salihin: Arabic + Bengali + English, chapter browsing, daily hadith, bookmarks.
8. **Hijri Calendar** — Gregorian, Bengali and Hijri dates together (offline), Islamic events with countdowns, white days (Ayyam al-Bid).
9. **Azkar & Tasbeeh** — tap counter with targets, daily/total counts saved on device.
10. **Qibla Finder** — bearing and distance to the Ka'bah from GPS or city, live compass dial.
11. **More Ibadat** — voluntary worship guide: tahajjud (last-third window from your prayer city), Laylatul Qadr, rawatib sunnahs, duha and voluntary fasts; Hajj guide with countdown to the Day of Arafah and a preparation checklist; zakat calculator (nisab, gold/silver prices you enter, debts, 2.5%) with haul-year tracking, and a fitra calculator; sadaqah log (monthly/all-time totals, on-device) with sadaqah jariyah ideas.
11. **My Journey** — your progress across parenting steps, habit streak, bookmarks and adhkar in one dashboard.

## Features

- **Guided landing (mobile-first)**: pick-your-path cards (ages 3–6, ages 7+ learning, daily practice), a live prayer widget on the hub, and a continue-progress strip for returning parents.
- **Mobile bottom navigation** (thumb reach) plus sidebar navigation on larger screens; safe-area aware.
- **Royal Lavender & Modern Gold theme** (portfolio Deep Lavender & Sand palette) in light and dark, WCAG 2.2 AA contrast targets, visible focus, skip link, reduced-motion respected.
- **PWA ready**: installable, offline precache for pages/app shell, runtime cache for opened API/audio content, explicit "Refresh Now" update flow (`version.json` is the source of truth and is never cached).
- **Private by design**: no accounts, no analytics, no tracking. Progress, streaks, bookmarks and preferences live only in your browser's localStorage.
- **Time-aware prayer hero**: the sky theme follows dawn/day/sunset/night with a sun-glow and stars after Maghrib.

## Project Structure

```text
├── index.html                  # Language redirector (defaults to Bengali)
├── manifest.webmanifest        # PWA configuration
├── sw.js                       # Service worker (precache + runtime cache)
├── version.json                # Release marker (bumped with sw.js CACHE_NAME)
├── sitemap.xml                 # 122 URLs with <lastmod> (regenerate with the local harness)
├── robots.txt                  # Crawl rules (+ sitemap reference)
├── update-version.ps1          # Release bumper (version.json + sw.js)
├── en/                         # English (assets/ + 12 module folders)
└── bn/                         # Bengali (assets/ + 12 module folders)
```

Module folders (both languages): `parenting/`, `salat/`, `siyam/`, `duas/`, `quran/`, `prayer-times/`, `hadith/`, `hijri-calendar/`, `azkar/`, `qibla/`, `journey/`, `ibadat/`.

## Data Sources & Attribution

- Qur'an text, translations and transliteration: [Quran.com API](https://api.quran.com) (Bengali: Taisirul Quran — Tawheed Publication; English: Saheeh International).
- Recitation audio: Islamic Network CDN via AlQuran Cloud (Mishary Rashid Alafasy, per-ayah MP3).
- Prayer times: [Aladhan API](https://aladhan.com) (University of Islamic Sciences, Karachi; Hanafi) — local mosque timetables remain authoritative.
- Hadith texts: Fawaz Ahmed hadith-api via jsDelivr (Arabic, Bengali and English editions aligned by hadith number).
- Fonts: Google Fonts (Inter, Merriweather, Playfair Display; Noto Sans/Serif Bengali, Hind Siliguri).

## Maintenance

### Adding or changing content
1. Edit pages in both `en/` and `bn/` following the existing templates (sidebar + main content, `phrase-card` pattern for duas/hadith).
2. For new pages: add hub card links, precache entries in `sw.js`, and regenerate `sitemap.xml`.
3. Run the local QA harness (see Development below), then bump the release:
   ```powershell
   powershell -ExecutionPolicy Bypass -File ./update-version.ps1
   ```
   This increments `version.json` and the `CACHE_NAME` in `sw.js` together. Commit and push; installed users get a "Refresh Now" prompt.

### Development & QA (local-only harness)
The QA scripts, plans, audits and reports live in a local `tasks/` folder that is **not published** to this repository (owner decision: working documents stay private). The `QA` GitHub workflow guards every harness step with `hashFiles('tasks/...')`, so CI stays green and simply skips those steps on a fresh clone.

### Technical notes
- **Stale-While-Revalidate** for the app shell; Quran/Prayer/Hadith API responses and audio are runtime-cached so opened content survives offline.
- **version.json** is excluded from SW caching (network-first) and drives the update prompt.
- New service workers install and wait; the page shows "Refresh Now", and only then does the waiting worker receive `skipWaiting`.

## 📝 Changelog

- **1.0.79 / jannah-toolkit-v84 (2027-01-02)** — Hadith module upgrade (search, daily shuffle, copy/share, font size) and toolbar overflow fix.

- **1.0.76 / jannah-toolkit-v81 (2027-01-02)** — Toolkit expansion: Azkar & Tasbeeh counter (daily counts, targets, streak-safe storage), Qibla Finder (GPS + city presets, live compass needle, bearing/distance), and My Journey dashboard aggregating parenting progress, habit streak, hadith bookmarks and adhkar.

- **1.0.76 / jannah-toolkit-v81 (2027-01-02)** — Hadith Library module: Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami` at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Muwatta Malik and Riyad as-Salihin with Arabic text, Bengali and English translation, chapter browsing, daily hadith and bookmarks.

- **1.0.76 / jannah-toolkit-v81 (2027-01-02)** — Prayer Times polish: current-waqt window in hero and rows, royal countdown ring with correct spacing, explicit Sunset row, rolling calendar years (current −2 … +15 generated at runtime, never expires).

- **1.0.54 / jannah-toolkit-v59 (2027-01-02)** — Qur'an module: all 114 surahs with Arabic (Uthmani), Bengali/English translation and per-ayah recitation audio streamed from Quran.com + Islamic Network APIs; opened surahs cached by the service worker for offline revisits.

- **1.0.54 / jannah-toolkit-v59 (2027-01-02)** — FTR Round 2 fixes: site-wide `sitemap.xml` regenerated (90 URLs with `<lastmod>`), `robots.txt` added, WebSite JSON-LD on hubs, dark-mode contrast root-cause fixes, honorific `lang="ar"` wrapping, `islamic_ref_check.py` crash fix. FTR Round 2 package kept local (`tasks/ftr2/`).
- **1.0.42 / jannah-toolkit-v47 (2027-01-02)** — FTR Round 2 validation fixes and SEO completion: Royal Lavender theme dark-mode contrast fixes (axe 86 dark violations cleared by root-cause rules), remaining green hexes removed (gold + lavender only), `robots.txt` added, `sitemap.xml` regenerated with per-page `<lastmod>` from git (90/90 URLs), WebSite JSON-LD on both hubs, `islamic_ref_check.py` crash fixed, honorific `lang="ar"` wrapping completed. Search Console property verification and sitemap submission remain owner actions.
- **1.0.41 / jannah-toolkit-v46 (2027-01-01)** — Royal Lavender &amp; Modern Gold theme: portfolio Deep Lavender &amp; Sand palette (#412F6B primary, sand-paper bg, ink text, modern-gold decor), dark-mode contrast fixes from axe (button, wisdom-box, phrase-table header, habit cells), remaining green hexes removed — gold + lavender only. Includes scroll-restore fix (next chapter opens at top), Barakah tracker overflow fix, 74-card Qur'anic duas page organized by prophet, and dua-module navigation arrangement (canonical sidebar, prophet TOC).
- **1.0.30 / jannah-toolkit-v35 (2026-12-28)** — Dua &amp; Dhikr module completed with six submodules per language (morning &amp; evening, prayer, Ramadan, food/home/travel, sleep, small deeds great reward), each with verified-source dua cards and short context; sitemap and precache extended to 88 pages.
- **1.0.29 / jannah-toolkit-v34 (2026-12-28)** — Update-toast accessibility fix found by axe/browser QA: the Refresh Now button is now at least 44px high, toast and button use fixed high-contrast colors in every mode, and the toast is a labelled landmark region. Also launches the new bilingual **Dua &amp; Dhikr** module (`duas/`) with verified daily duas (morning, after prayer, Ramadan, food, travel, sleep, small deeds with great reward), hub cards, sitemap and precache entries.
- **1.0.28 / jannah-toolkit-v33 (2026-12-28)** — Content improvement pass 1 across Siyam and Salat: readability and humanizing edits on all Siyam pages and all Salat pages (EN+BN), including not-X-but-Y rewrites, dash removal, Bengali spelling/grammar fixes, consistent ﷺ presentation and `প্রফেটিক` → `নববী`; second-pass long-sentence splits on the parenting chapter-02 pair and introduction. Several Arabic passages split by Bengali letters and unverified benefit claims are recorded in `tasks/content/03-tracker.md` for the Islamic review gate and were not altered. Gates: static 74/74, Bengali typo scan 0, Arabic guard OK, keyboard walkthrough 6 pages 0 issues, FTR audit 0 findings.
- **1.0.27 / jannah-toolkit-v32 (2026-12-22)** — CI and robustness: the QA workflow runs on Node 22 (the browser scripts use the global `WebSocket`), passes sandbox-safe Chrome flags on Linux runners, and surfaces script failures as run annotations; `ambient.js` (EN/BN) probes for WebGL support before loading Three.js and guards renderer creation, so hub pages degrade cleanly where WebGL is unavailable (found by the QA runner). Gates unchanged: static 74/74, browser QA 370 loads + 56 probes 0 issues, axe 150 runs 0 violations, PWA QA 46 checks 0 issues, FTR audit 0.

- **1.0.26 / jannah-toolkit-v31 (2026-12-22)** — FTR Wave 3 (consistency, CI, docs, closure): EN Siyam sidebar normalized to one canonical link set (Back, Introduction, modules 1–9, quick toolkit, tracker); all 7 remaining inline `<style>` blocks moved into shared EN/BN CSS (module-10 rules scoped to their page); last 2 inline `onclick` handlers replaced with `addEventListener`; BN Siyam template page URL metadata resolved; unused Jekyll CI workflow removed and a QA workflow added (static suite, FTR audit, browser QA, axe); CSP evaluated and documented as a follow-up (`tasks/ftr/04-csp-evaluation.md`); PWA QA harness added and green (46 checks, EN+BN); FTR static audit 0 flags. Gates: static 74/74, meta 0 issues, heading 0 issues, contrast 25/25, smoke 19/19, browser QA 370 loads + 56 interaction checks 0 issues, axe 150 runs 0 violations. Human/live closure gates (Bengali/Islamic review, Lighthouse, keyboard/screen-reader walkthrough, real-device offline/update test, live Pages verification) remain open.
- **1.0.25 / jannah-toolkit-v30 (2026-12-20)** — FTR Wave 2 (PWA, standards, i18n): Arabic-script runs tagged `lang="ar" dir="rtl"` across 59 pages (291 spans) and verified by an ancestor-aware audit; explicit Refresh Now update flow (install no longer calls `skipWaiting`; the waiting worker activates only on user request and `app_version` is persisted before the single reload); SW activate cache cleanup, non-OK response guard and offline navigation fallback; 5 font CSS URLs precached; manifest gains `id`/`scope`/`lang`/`dir` and icon `purpose`, `apple-touch-icon` on 34 pages; canonical/hreflang/og/twitter on 36 pages; BN template page added to the sitemap; new real-browser PWA QA harness (`tasks/pwa_qa.mjs`).
- **1.0.24 / jannah-toolkit-v29 (2026-12-20)** — FTR Wave 1 (correctness, accessibility, test truth): fixed hub scroll/menu runtime errors and added menu ARIA state with Escape/overlay close; habit-tracker today cell is now a native toggle button with `aria-pressed`, accessible name, and focus restoration; habit dates use local `YYYY-MM-DD` keys; progress canonicalizes quiz IDs and clamps 0–100; added `aria-pressed` to Sanctuary toggle and reduced-motion handling for back-to-top; removed stray `</main>` on BN hub; added `rel="noopener noreferrer"` to LinkedIn links and SRI to Three.js; added missing `theme-color` to 33 pages; root redirect page given `<main>`/`<h1>` so axe can audit it. QA harness repaired: `meta_check.py` now fails on missing `theme-color`, `heading_audit.py` uses only the Python stdlib, both browser scripts resolve Chrome via `CHROME_PATH`/platform paths, browser QA adds 44 interaction checks, axe covers root `index.html`. Gates: static 74/74, meta 0 issues, heading 74 pages 0 issues, contrast 25/25, smoke 19/19, browser QA 370 loads + 44 interaction checks 0 issues, axe 150 runs 0 violations. FTR Waves 2–3 remain open pending owner decisions D-02–D-07 (`tasks/ftr/`).
- **1.0.23 / jannah-toolkit-v28 (2026-12-19)** — Sidebar parity: BN Salat pages gain the language switch and the Module 9 sidebar link; the EN Siyam quick-toolkit language switch is aligned. Release marker bumped to `1.0.23` / `jannah-toolkit-v28`.
- **1.0.22 / jannah-toolkit-v27 (2026-12-19)** — UI/UX pass 3: hub inline styles consolidated into shared CSS; headless-browser QA across all 74 pages (370 loads, no overflow or console errors) with fixes to the EN Salat diagram, parenting font link, toolkit grids, and Ramadan tracker scroll/labels; axe WCAG audit clean on all pages (light + dark) including hub landmarks, heading order, and dark-mode contrast; SVG icons on hub cards and mobile-readable diagram steps; favicons on every page. QA scripts live in `tasks/` (`browser_qa.mjs`, `axe_check.mjs`, `heading_audit.py`).
- **1.0.21 / jannah-toolkit-v26 (2026-04-27)** — UI/UX pass 2: WCAG control-border tokens, content recovery for stripped punctuation, Bengali typography/meta checks, SW precache correction.

## 🚀 Deployment
Hosted on GitHub Pages at [https://rafayethossain.github.io/islamic-parenting](https://rafayethossain.github.io/islamic-parenting).

---
*May Allah make our children the coolness of our eyes and leaders of the righteous.*
