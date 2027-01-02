# Raising Children of Jannah | জান্নাতের সন্তান গড়ে তোলা

A comprehensive Islamic Parenting Platform and PWA (Progressive Web App) providing a Prophetic blueprint for character development, prayer training, and digital resilience.

## 🌟 Modules

The platform is designed as a modular hub, currently featuring:

1.  **Parenting Blueprint**: An 8-pillar guide to nurturing honest and resilient children using Prophetic psychology.
2.  **Prayer Training (Salat)**: A child-centric toolkit designed to help 7-10 year olds build a loving connection with Allah through Salat.
3.  **Fasting & Siyam**: A comprehensive 10-module guide for children and parents to experience the spiritual beauty of Ramadan, including interactive trackers and quick-action toolkits.

## ✨ Features

-   **Multi-Module Platform**: A card-based "Main Hub" for selecting different toolkits.
-   **Dual Language Support**: Full content available in English (`en/`) and Bengali (`bn/`).
-   **PWA Ready**: Offline-first experience; installable on mobile and desktop.
-   **Child-Centric UI**: Interactive Tajwid guides, "Fun Facts" for kids, and "Pro-Tips" for parents.
-   **Smart Redirection**: Remembers language preferences and defaults to Bengali for first-time visitors.
-   **Dark Mode**: Eye-friendly reading with specialized themes for each module (Emerald for Siyam, Navy for Salat).

## 📂 Project Structure

```text
├── index.html              # Language Redirector
├── manifest.webmanifest    # PWA Configuration
├── sw.js                   # Service Worker (Offline Caching)
├── sitemap.xml             # Search Engine Optimization
├── bn/                     # Bengali Module Hub
│   ├── index.html          # Hub Page (Cards)
│   ├── assets/             # Bengali-specific assets (CSS, JS, Icons)
│   ├── parenting/          # Parenting Blueprint Module
│   ├── salat/              # Salat Training Toolkit Module
│   └── siyam/              # Siyam & Ramadan Module
├── en/                     # English Module Hub
│   ├── index.html          # Hub Page (Cards)
│   ├── assets/             # English-specific assets (CSS, JS, Icons)
│   ├── parenting/          # Parenting Blueprint Module
│   ├── salat/              # Salat Training Toolkit Module
│   └── siyam/              # Siyam & Ramadan Module
└── version.json            # PWA Version Tracking
```

## 🛠️ Maintenance

### Adding a New Module (e.g., Siyam)
1.  Create `en/siyam/` and `bn/siyam/` directories.
2.  Add a new Card link to the Hub pages (`en/index.html` and `bn/index.html`).
3.  Update the `sw.js` with the new file paths for offline caching.
4.  Update the `sitemap.xml` with the new module URLs.
5.  Follow the established HTML template (Sidebar + Main Content) for consistency.

### Triggering Content Synchronization
To ensure users receive the latest content updates, follow these steps after making changes:

1.  **Run the Update Script**:
    Open your terminal in the root directory and run this exact command:
    ```powershell
    powershell -ExecutionPolicy Bypass -File ./update-version.ps1
    ```
    *Note: If you just type the filename, Windows might open it in Notepad instead of running it.*
    
    This script automatically:
    - Increments the version in `version.json`.
    - Updates the `last_updated` timestamp.
    - Increments the `CACHE_NAME` in `sw.js`.
2.  **Commit and Push**:
    Commit the changes to `version.json`, `sw.js`, and your content files, then push to GitHub.
3.  **Automatic Detection**:
    The PWA will detect the new version (either on page load, via the 1-hour poll, or when coming back online) and prompt the user with a "Refresh Now" notification.

### Technical Implementation Details
- **Stale-While-Revalidate**: Assets are served from cache immediately while being updated in the background.
- **version.json**: Acts as the remote source of truth; specifically excluded from Service Worker caching.
- **Immediate Activation**: New Service Workers install and wait; the page shows a Refresh Now prompt, and only then does the waiting worker receive `skipWaiting` (with `clients.claim` on activation).

## 📝 Changelog

- **1.0.78 / jannah-toolkit-v83 (2027-01-02)** — Hadith module upgrade (search, daily shuffle, copy/share, font size) and toolbar overflow fix.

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
