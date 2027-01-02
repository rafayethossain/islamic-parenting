# UI/UX Improvement Tasks (tracked)

Last updated: 2027-01-02 (FTR Round 2 validation; release 1.0.65 / jannah-toolkit-v70)

## Phase 0 — Plan / baseline
- [x] Audit structure, PWA/SW, CSS/JS, mobile/contrast pitfalls
- [x] Create 30-day SMART plan (`tasks/plan.md`)
- [x] Add requested scope to plan (modern Bengali fonts, visuals/icons/diagrams, page-by-page typo pass)

## Phase 1 — Foundation (executed)
- [x] Update design tokens for WCAG AA + premium humane palette (EN/BN CSS overrides)
- [x] Mobile readability: type scale, spacing, line-length, headings, buttons
- [x] Accessibility: focus-visible, skip link, reduced-motion, tap targets
- [x] Fix preferredLanguage/preferredLang mismatch (kept legacy key for compatibility)
- [x] Fix SW precache gaps + allow font origins + bump version/cache

## Phase 2 — Game-like + Three.js (executed - first pass)
- [x] Hub journey visual polish (icons, card meta, clearer contrast/CTAs)
- [x] Three.js ambient hero (lazy, hub-only, safe fallback) (`en|bn/assets/js/ambient.js`)
- [x] Motion guards and performance cap (reduced-motion/save-data/DPR cap/pause on hidden)

## Phase 3 — Added scope (executed - first pass)
- [x] Upgrade to modern Bengali fonts (Noto Sans Bengali / Noto Serif Bengali) with Hind Siliguri fallback
- [x] Update BN HTML font links to load modern Bengali fonts (verified: 0 BN pages missing)
- [x] Add inline SVG visual blocks/diagram styling (shared CSS)
- [x] Add inline SVG diagrams: PCOS 4-step (EN/BN parenting index) and Salat journey (EN/BN salat index)
- [x] Add Ramadan journey diagram (EN/BN siyam index)
- [x] Add hub icon/visual accents
- [x] Fix reported garbled BN diagram symbols (`?-?????` block) in `bn/parenting/index.html` and `bn/salat/index.html`; same fix applied to `bn/siyam/index.html`
- [x] Fix hub module counts/meta consistency (EN/BN index) and theme-color alignment (#245240)
- [x] JS syntax check passed (main/ambient/sw)

## Phase 4 — Encoding / typo / consistency pass (executed)
- [x] Mojibake scan across all EN/BN HTML
- [x] Fix EN parenting nav arrows (`Ã¢â€` sequences) across 12 pages — verified 0 remaining
- [x] Fix broken local references (BN siyam `module-10` / `template-siyam` language switch pointed to non-existent EN pages)
- [x] Recover content regression from an earlier bulk edit: restored 116 lines of stripped `?` from git HEAD (`tasks/restore_question_marks.py`; verified 0 remaining)
- [x] Fix EN parenting nav-button arrows (`? Introduction` / `Pillar 2 ?` artifacts) to proper `←` / `→` across 12 pages, verified no leftover `btn">?` / ` ?</a>` patterns
- [x] Verify no U+FFFD replacement characters remain in any HTML
- [x] Bengali mechanical typography scan (danda spacing, double danda, `??`) — 0 findings (`tasks/bn_typo_scan.py`)
- [x] SEO/meta check across 74 pages — 0 issues (`tasks/meta_check.py`); root `index.html` got description + theme-color

## Phase 5 — Accessibility & PWA verification (executed, static)
- [x] Token contrast audit: 25/25 required WCAG 2.2 AA pairs pass (`tasks/contrast_check.py`)
- [x] Add `--border-strong` token (light `#8F8776`, dark `#62746C`); apply to `.quiz-option`, `.habit-day`, `.sanctuary-toggle` borders (SC 1.4.11)
- [x] Habit-day circles given visible border (previously identified only by near-identical background fill)
- [x] Checkbox/radio controls: 24px target (SC 2.5.8) + accent-color, dark-mode variant
- [x] Static QA across 74 pages: viewport, html lang, duplicate ids, img alt, fixed widths, stylesheet link — 0 issues (`tasks/static_qa.py`)
- [x] Local static smoke test: 19/19 key routes return 200 (`tasks/smoke_test.py`)
- [x] SW precache verified by evaluating real ASSETS: 88 entries, 0 missing, 0 duplicates; EN siyam non-existent `module-10.html` removed from list; BN `template-siyam.html` added
- [x] Bump release marker: version `1.0.21`, cache `jannah-toolkit-v26`

## Phase 6 — Pass 3: browser QA + axe + hub consolidation (executed)
- [x] Hub inline `<style>` blocks removed from EN/BN hubs, appended to each `assets/css/style.css`
- [x] Headless-Chrome browser QA (`tasks/browser_qa.mjs`): 74 pages x 320/375/768/1024/1440 = 370 loads — 0 overflow, 0 console/runtime issues
- [x] Fixes from browser QA: EN salat literal `\"` in SVG; EN parenting malformed Google Fonts URL; `minmax(min(...))` toolkit grids; tracker tables in labelled scroll regions + checkbox `aria-label`s + `role="status"` save feedback; 44px+ hub footer controls; body `overflow-wrap: anywhere`
- [x] Tap-target audit clean except accepted dense-matrix exception: 240 tracker checkboxes/page at 24x24px meet WCAG 2.2 SC 2.5.8 AA minimum (below 44px AAA heuristic; recorded in `browser_qa.mjs`)
- [x] Screenshots captured and reviewed (`tasks/capture_shots.mjs` -> `tasks/qa-shots/`, git-ignored)
- [x] Hub card SVG icons added (EN + BN); mobile step lists for the 6 index-page diagrams (SVG hidden <720px)
- [x] Favicon: `favicon-32.png` (EN/BN) + root `favicon.ico`; `<link rel="icon">` on all 74 pages; precached in `sw.js`
- [x] Axe runtime audit (`tasks/axe_check.mjs`): 148 runs (74 pages light+dark) — 0 violations. Fixed hub `<main>`/heading order, dark-mode contrast (salat card, install button, sanctuary toggle), Barakah Tracker `h4`->`h3`
- [x] Heading audit (`tasks/heading_audit.py`): 0 issues; 22 pages given `aria-level="2"` on the first skipped heading (visuals unchanged)
- [x] Static suite re-run green: static/meta 74/74, bn_typo 0, contrast 25/25, question-mark guard 0, smoke 19/19, JS syntax pass
- [x] Release bumped: version `1.0.22`, cache `jannah-toolkit-v27`; ASSETS re-verified (89 local, 0 missing, 0 dups); README changelog added

## Phase 7 — Remaining / not complete
- [x] Template/nav consistency items measured by the audits (FTR-10): 0 `nav-drift`, 0 inline `<style>` blocks, 0 inline event handlers
- [ ] Extend inline SVG icons/diagrams to remaining module pages where useful (separate enhancement; closure decision D-06)
- [ ] Human Bengali proofreading pass for wording/style nuances (beyond encoding/mojibake fixes; FTR-18, D-06) — machine pre-pass done (`tasks/content_review_scan.py`), sign-off pending
- [ ] Lighthouse run + manual keyboard/screen-reader walk-through (FTR-18, D-06) — Lighthouse run done (a11y 100 after fixes) and keyboard/AX walkthrough automated (`tasks/keyboard_qa.mjs`, 6 pages 0 issues); a real screen-reader session is still pending. Evidence: `tasks/ftr/05-human-review-packet.md`
- [x] Offline/update-toast behavior in a real browser: `tasks/pwa_qa.mjs` 46 checks EN+BN, 0 issues (2026-12-22)
- [ ] Live GitHub Pages verification for `1.0.26` / `jannah-toolkit-v31` after deploy (D-06)
- [x] Commit/push for the earlier release wave — `29d821d` on `main` (historical)
- [x] Commit/push the FTR Waves 1–3 working tree — `fbc86a6` on `main` (2026-12-22); Pages deploy runs from `static.yml`

## Phase 8 — FTR Wave 1 (executed 2026-12-20, release `1.0.24` / `jannah-toolkit-v29`)
- [x] Formal Technical Review package (`tasks/ftr/`): 18 findings, decision register D-01–D-07; owner approved D-01
- [x] QA harness repaired first and confirmed red on defects: `meta_check.py` flags absent `theme-color` (33 pages); `heading_audit.py` rewritten with stdlib `html.parser`; `CHROME_PATH` + platform resolver in both `.mjs`; browser QA interaction probes; axe includes root `index.html`
- [x] FTR-01: `#progress-bar` null guard; hamburger/overlay only when `.sidebar` exists; `aria-expanded`/`aria-controls`; Escape and overlay close
- [x] FTR-02: tracker today cell native `<button type="button">` with `aria-pressed`, localized date/state label, keyboard Enter/Space toggle, focus restore; CSS reset preserves 24×24 matrix
- [x] FTR-03: local `YYYY-MM-DD` helper for grid, toggle and streak; stored keys/shapes unchanged
- [x] FTR-11: BN hub stray `</main>` removed; progress canonicalizes `-quiz` IDs, deduplicates, clamps 0–100
- [x] FTR-16: Sanctuary toggle `aria-pressed` state; back-to-top uses `auto` under reduced motion
- [x] FTR-12 partial: both LinkedIn links `rel="noopener noreferrer"`; Three.js pinned URL has verified SHA-384 SRI
- [x] FTR-07 partial: `theme-color` added to 33 pages (0 missing); manifest/apple-touch-icon remain Wave 2
- [x] Root `index.html` given `<main>`/`<h1>` (same text/behavior) so axe can audit it at 0 violations
- [x] Gates: static 74/74, meta 0, heading 74/0 (stdlib), contrast 25/25, smoke 19/19, question-mark guard 0, JS syntax pass, SW 89 local assets 0 missing/dups; browser QA 370 loads 0 overflow/tap/dark + 44 interaction checks 0 issues; axe 150 runs 0 violations (light+dark); FTR audit 14 flags left (all Wave 2–3)
- [x] Release bumped with `update-version.ps1`: `1.0.24` / `jannah-toolkit-v29`; README changelog + plan/todo + `tasks/ftr/` status updated
- [x] Wave 2 (FTR-04, 05, 07 remainder, 08, 09) — executed, see Phase 9
- [x] Wave 3 (FTR-10, 12 CSP remainder, 14, 15 reconciliation, 17, 18) — executed, see Phase 10

## Phase 9 — FTR Wave 2 (executed 2026-12-20, release `1.0.25` / `jannah-toolkit-v30`)
- [x] FTR-04: Arabic-script runs wrapped `lang="ar" dir="rtl"` on 59 pages (291 spans); strengthened `i18n-arabic` audit tracks ancestors and reports 0 unwrapped runs
- [x] FTR-05 (D-02 Option A): install no longer calls `skipWaiting`; the page posts `skipWaiting` on Refresh Now; toast for the waiting worker; `app_version` persisted before one reload; first-install claim does not reload
- [x] FTR-07 remainder: manifest `id`/`scope`/`lang`/`dir`, icon `purpose: any`; manifest + apple-touch-icon on 34 pages
- [x] FTR-08: canonical/hreflang/og/twitter on 36 pages; BN template page added to `sitemap.xml`
- [x] FTR-09: activate-time old-cache cleanup, non-OK response guard, offline navigation fallback, 5 font CSS URLs precached, precache failures surfaced
- [x] `bn/siyam/template-siyam.html` URL metadata resolved; remaining `{{…}}` placeholders documented as template residue (no invented content)
- [x] New real-browser PWA QA harness `tasks/pwa_qa.mjs`: 46 checks EN+BN, 0 issues (v1 install no reload; v2 toast waits for user; Refresh Now single reload; `app_version` v2; old cache deleted; 404 does not overwrite a cached 200; offline cached pages + navigation fallback)
- [x] Release bumped with `update-version.ps1`: `1.0.25` / `jannah-toolkit-v30`

## Phase 10 — FTR Wave 3 (executed 2026-12-22, release `1.0.26` / `jannah-toolkit-v31`)
- [x] FTR-10: EN Siyam sidebar canonicalized across 12 pages; 7 inline `<style>` blocks moved to shared CSS (module-10 rules scoped); 2 `onclick` handlers replaced with `addEventListener`
- [x] FTR-12 CSP: evaluated and documented in `tasks/ftr/04-csp-evaluation.md`; not shipped (strict CSP blocked by inline styles/scripts; follow-up)
- [x] FTR-14 (D-07): removed `jekyll-docker.yml`; added `.github/workflows/qa.yml` (static suite, strict FTR audit, browser QA, axe); `static.yml` untouched
- [x] FTR-15: README changelog for 1.0.23/1.0.25/1.0.26; plan/todo release markers reconciled; stale "Immediate Activation" README text corrected
- [x] FTR-17 (D-05): EN/BN parity probes in `browser_qa.mjs` (tracker keyboard Enter/Space, progress cap, sanctuary aria, back-to-top reduced motion, Asia/Dhaka date)
- [x] FTR-18 (D-06): closure gates assigned to the owner; plan remains "Not complete" until human/live evidence exists
- [x] Gates: static 74/74, meta 0, heading 0, typo 0, contrast 25/25, smoke 19/19, question-mark guard 0, browser QA 370 loads + 56 interaction probes 0 issues, axe 150 runs 0 violations, PWA QA 46 checks 0 issues, `ftr_audit.py --strict` 0 flags
- [x] Release bumped with `update-version.ps1`: `1.0.26` / `jannah-toolkit-v31`
- [x] CI fix + ambient WebGL guard after the first QA runs failed on the runner: release `1.0.27` / `jannah-toolkit-v32`
- [x] Content improvement pass 1 (Siyam + Salat, EN+BN) and second-pass long-sentence splits: release `1.0.28` / `jannah-toolkit-v33`
- [x] Update-toast accessibility fix (44px button, fixed contrast colors, landmark role): release `1.0.29` / `jannah-toolkit-v34`
- [x] Dua &amp; Dhikr D2 submodules (6 per language, with context): release `1.0.30` / `jannah-toolkit-v35`
- [ ] Commit/push/deploy (not requested yet)
