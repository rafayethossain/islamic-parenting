# 30-Day UI/UX Improvement Plan (SMART) — Islamic Parenting PWA

## Context (verified)
- Static bilingual PWA (EN/BN) hosted on GitHub Pages (`main` / `static.yml`).
- No build system; vanilla HTML/CSS/JS; SW + `version.json` handle update prompts.
- Core constraint: **no breaking changes** to content, routes, PWA install/update flow, or GitHub Pages deployment.

## Goal (30 days)
Deliver a mobile-first, readable, premium-humane UI that meets WCAG 2.2 AA, keeps the existing PWA/GitHub Pages flow working, and adds light “game-like” motivation with optional Three.js ambient animation.

## Success metrics (measurable)
- Accessibility: WCAG 2.2 AA contrast for text/UI (>= 4.5:1 normal text, >= 3:1 large text/UI components); visible keyboard focus; respects `prefers-reduced-motion`.
- Mobile readability: base body text >= 16px (actual 18-20px), line length <= 75ch, tap targets >= 44x44 CSS px, no horizontal scroll at 320px.
- Performance/safety: no console errors on hub + chapter pages; Three.js loads only on hub (lazy), disabled for reduced-motion/save-data/low capability; site works fully without it.
- PWA integrity: SW installs, precache list matches real files, `version.json`/`CACHE_NAME` bumped on release, update toast still works.
- Delivery: 100% of planned Week 1-2 items shipped; remaining items tracked with status.

## Assumptions / constraints
- Assumption: “WGA” means WCAG 2.2 AA. (To verify if a different target was intended.)
- Assumption: “Game-like” = gentle progression/reward/micro-interaction, not arcade/gameplay. 
- Assumption: Three.js is used as subtle ambient background only (no gameplay dependency).
- Constraint: GitHub Pages static hosting only; CDN scripts allowed but must degrade gracefully offline.

## Added scope (requested)
- Modern Bengali font system (mobile-readable, premium/humane): use Noto Sans Bengali (UI/body) + Noto Serif Bengali (headings) via Google Fonts, with Hind Siliguri fallback.
- Visuals/icons/diagrams where they fit: lightweight inline SVG (no external asset dependency), consistent icon style, diagrams for flows/frameworks (e.g., PCOS/4-step protocol) on key pages.
- Page-by-page typo/encoding pass: scan every EN/BN HTML page for mojibake, broken punctuation, obvious typos, and inconsistent labels; fix only verified issues.


## Current status (updated 2027-01-02, FTR Round 3 — release `1.0.78 / jannah-toolkit-v83`)
- **Overall:** Not complete. Pass 3 (browser QA + axe + hub consolidation) and FTR Waves 1–3 are executed and verified locally at release `1.0.30` / `jannah-toolkit-v35`. Remaining: human/live closure gates (D-06) — human Bengali proofreading/style and Islamic-content review, Lighthouse run, manual keyboard/screen-reader walkthrough, real-device PWA offline/update verification, and live GitHub Pages verification after deploy; SVG/icons rollout to remaining module pages remains a separate enhancement. FTR package: `tasks/ftr/`.
- **2027-01-01 update:** release `1.0.41 / jannah-toolkit-v46` (Dua &amp; Dhikr module, 74-card Qur'anic duas page by prophet, scroll/habit fixes, Royal Lavender &amp; Modern Gold theme). FTR Round 2 started 2027-01-01 (`tasks/ftr2/`): final validation across content, color and project state. Release `1.0.76 / jannah-toolkit-v81` (2027-01-02) adds SEO completion (robots.txt, sitemap lastmod, hub JSON-LD) and FTR Round 2 fixes.
- **Completed (pass 1):** WCAG-oriented tokens/mobile readability/tap targets/focus/skip-link/reduced-motion; preferredLanguage fix; hub polish; lazy Three.js ambient (hub-only, guarded fallback); modern Bengali fonts (Noto Sans/Serif Bengali); inline SVG diagrams (parenting/salat/siyam, EN+BN); garbled BN diagram-symbol fixes (reported issue); hub module-count/meta fixes; theme-color alignment.
- **Completed (pass 2):**
  - Token contrast audit (`tasks/contrast_check.py`): 25/25 required WCAG 2.2 AA pairs pass. Added `--border-strong` (light `#8F8776`, dark `#62746C`) and applied it to interactive control boundaries (`.quiz-option`, `.habit-day`, `.sanctuary-toggle`) to meet SC 1.4.11; added visible borders to borderless habit-day circles; checkbox/radio sized 24px (SC 2.5.8) with accent-color.
  - Static QA (`tasks/static_qa.py`): 74 HTML pages — viewport meta, `<html lang>`, duplicate ids, img alt, fixed-width overflow, stylesheet link — all pass.
  - Bengali typography scan (`tasks/bn_typo_scan.py`): 0 findings (space before danda, double danda, question-mark runs, U+FFFD). Earlier false positives were tag-stripping artifacts in the checker, not content.
  - EN parenting nav mojibake (`Ã¢â€` arrows) fixed in 12 pages; BN siyam broken language-switch links (pointing to non-existent EN module-10/template pages) fixed.
  - SW precache verified via real ASSETS evaluation: 88 entries, 0 missing local files, 0 duplicates; removed EN siyam `module-10.html` entry (file does not exist); added BN `template-siyam.html`.
  - SEO/meta check (`tasks/meta_check.py`): 74 pages — title, meta description, theme-color (`#245240`) all pass; root `index.html` got a description + theme-color + aligned loader colors.
  - Local static smoke test (`tasks/smoke_test.py`): 19/19 key routes return HTTP 200.
  - Release marker bumped: `1.0.21` / `jannah-toolkit-v26`.
  - JS syntax re-check passed (main/ambient/sw).
- **Completed (pass 3):**
  - Hub inline `<style>` consolidation: removed from `en/index.html` / `bn/index.html`, appended to each language `assets/css/style.css`.
  - Headless-Chrome browser QA (`tasks/browser_qa.mjs`, no npm deps): 74 pages x 320/375/768/1024/1440 = 370 loads, 0 overflow, 0 console/runtime issues; tap-target audit clean except the accepted dense tracker exception (240 checkboxes/page at 24x24px, WCAG 2.2 SC 2.5.8 AA minimum); dark-mode overflow 0. Fixes: EN salat literal `\"` in SVG (212), EN parenting malformed Google Fonts URL, responsive `minmax(min(...))` grids in parenting toolkits, tracker tables wrapped in labelled horizontal-scroll regions with descriptive checkbox `aria-label`s and `role="status"` save feedback, 44px+ hub footer controls, `overflow-wrap: anywhere` on body.
  - Screenshots (`tasks/capture_shots.mjs` -> `tasks/qa-shots/`, git-ignored) reviewed for hub/chapter/tracker/toolkit in EN/BN, light/dark.
  - Hub card icons: inline SVGs added on EN and BN hubs (BN cards previously had no icon div).
  - Mobile-readable diagram steps: the 6 index-page SVG flows now have stacked step lists under 720px (SVG hidden), same content, better small-screen readability.
  - Favicon: `favicon-32.png` (EN/BN) + root `favicon.ico` created from the existing PWA icon; `<link rel="icon">` added to all 74 pages; precached in `sw.js`.
  - Axe runtime audit (`tasks/axe_check.mjs`, axe-core 4.10.3 via CDN): 148 runs (74 pages, light + dark, 375px + EN hub 1440) = 0 violations. Fixes applied: hub `<main>` landmarks + screen-reader-only `h2`, dark-mode contrast for salat start-btn / install button / sanctuary toggle, JS-injected Barakah Tracker heading `h4`->`h3`, and `aria-level="2"` on 22 pages whose first content heading skipped h2 (visual styling unchanged).
  - Heading audit (`tasks/heading_audit.py`): 74 pages, 0 heading-order issues.
  - Static suite re-run green: `static_qa.py` 74/74, `meta_check.py` 74/74, `bn_typo_scan.py` 0, `contrast_check.py` 25/25, `restore_question_marks.py` 0, `smoke_test.py` 19/19, JS syntax checks pass.
  - Release bumped: `1.0.22` / `jannah-toolkit-v27`; SW precache re-verified: 89 local assets, 0 missing, 0 duplicates.
- **Completed (FTR Wave 1, 2026-12-20):** Formal Technical Review completed (`tasks/ftr/`, 18 findings); D-01 approved. Fixed hub scroll/menu `TypeError`s and dead hub hamburger; menu gets `aria-expanded`/`aria-controls`/Escape/overlay close; tracker today cell is a native button with `aria-pressed`, localized accessible name, keyboard toggle and focus restore; habit dates use local `YYYY-MM-DD`; quiz IDs canonicalized for percent and clamped 0–100; Sanctuary toggle exposes `aria-pressed`; back-to-top honors reduced motion; stray `</main>` removed from BN hub; LinkedIn links get `rel="noopener noreferrer"`; Three.js script has verified SRI; 33 pages gained missing `theme-color`; root redirect page given `<main>`/`<h1>`; QA harness repaired (honest `meta_check.py`, stdlib `heading_audit.py`, Chrome resolver in both `.mjs`, 44 browser interaction checks, root `index.html` in axe). Verified: static 74/74, meta 0 issues, heading 74 pages 0 issues, contrast 25/25, smoke 19/19, browser QA 370 loads 0 overflow/0 interaction issues, axe 150 runs 0 violations, JS syntax pass, SW 89 local assets 0 missing/0 duplicates; release `1.0.24` / `jannah-toolkit-v29`. Remaining FTR static flags (14) belong to Waves 2–3.
- **Completed (FTR Wave 2, 2026-12-20):** PWA/standards/i18n hardening. Arabic-script runs wrapped in `lang="ar" dir="rtl"` across 59 pages (291 spans; the strengthened audit tracks ancestors and reports every unwrapped run). Explicit Refresh Now update flow: install no longer calls `skipWaiting`, the page posts `skipWaiting` only on user action, the toast appears for a waiting worker, `app_version` is persisted before exactly one reload, and the first-install claim does not reload. SW adds activate-time old-cache cleanup, a non-OK response guard before `cache.put`, and a language-hub navigation fallback; 5 font CSS URLs precached. Manifest gains `id`/`scope`/`lang`/`dir` and icon `purpose`; 34 pages gain manifest/apple-touch-icon links and 36 gain canonical/hreflang/og/twitter; the BN template page enters the sitemap. New real-browser PWA QA harness (`tasks/pwa_qa.mjs`). Release `1.0.25` / `jannah-toolkit-v30`.
- **Completed (FTR Wave 3, 2026-12-22):** Consistency/CI/docs. EN Siyam sidebar normalized to one canonical 13-link set on all 12 pages; all 7 remaining inline `<style>` blocks moved into shared EN/BN CSS with module-10 rules scoped to that page; the last 2 inline `onclick` handlers replaced with `addEventListener`; `bn/siyam/template-siyam.html` URL metadata resolved (remaining `{{…}}` placeholders documented as template residue); unused `jekyll-docker.yml` removed and `.github/workflows/qa.yml` added (static suite, strict FTR audit, browser QA, axe); CSP evaluated and documented as a follow-up (`tasks/ftr/04-csp-evaluation.md`); EN/BN parity probes in browser QA; closure gates assigned to the owner per D-06. Final gates: static 74/74, meta 0, heading 0, typo 0, contrast 25/25, smoke 19/19, question-mark guard 0, browser QA 370 loads + 56 interaction probes 0 issues, axe 150 runs 0 violations, PWA QA 46 checks 0 issues, `ftr_audit.py --strict` 0 flags. Release `1.0.26` / `jannah-toolkit-v31`.
- **Still pending (plan not fully complete):** human/live closure gates (D-06): human Bengali proofreading (meaning/style) and Islamic-content review, a real screen-reader session, real-device PWA offline/update-toast verification, and live GitHub Pages verification after deploy. Machine evidence for these gates (Lighthouse, keyboard/AX walkthrough, content pre-pass, sign-off table) is in `tasks/ftr/05-human-review-packet.md`. SVG/icons rollout to remaining module pages is a separate enhancement.

## Phase plan (30 days)

### Week 1 (Days 1-7) — Audit + foundation (mobile/readability/contrast)
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 1 | Baseline audit (contrast, tap targets, mobile overflow, font sizes, focus, SW/cache gaps) | Dev | Audit notes in this plan | Done (initial) |
| 2 | Define premium-humane token palette (light/dark) with WCAG AA contrast | Dev | Updated CSS variables in both `style.css` | Done (first pass) |
| 3 | Mobile typography/readability pass (line-height, spacing, content width, heading scale) | Dev | CSS updates | Done (first pass) |
| 4 | Touch targets + focus-visible + skip-link + reduced-motion | Dev | CSS/JS/HTML updates | Done (first pass) |
| 5 | Fix UI pitfalls (lang key mismatch, inconsistent hub styles, button/label contrast) | Dev | JS/HTML/CSS fixes | Done (first pass) |
| 6 | PWA/SW integrity (precache gaps, cross-origin handling note, version bump flow) | Dev | `sw.js`, `version.json` | Done (live verify pending after deploy) |
| 7 | QA pass (320/375/768/1024/1440), keyboard, dark mode; fix regressions | Dev | QA checklist | Done — browser QA 370 loads 0 overflow/console; axe 148 runs 0 violations; static QA 74/74 |

### Week 2 (Days 8-14) — Game-like UX + Three.js (safe)
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 8 | Design “game-like” layer: progress journey, level/map feel, rewards (no clutter) | Dev | UI spec notes | Done (lightweight) |
| 9 | Implement hub journey UI (progress cards, clearer CTAs, streak/milestone polish) | Dev | Hub HTML/CSS/JS | Done (hubs) |
| 10 | Add Three.js ambient hero background (hub only), lazy-loaded module | Dev | `assets/js/ambient.js` + hub hook | Done |
| 11 | Motion/accessibility guards (`prefers-reduced-motion`, save-data, no-WebGL fallback) | Dev | JS guards | Done |
| 12 | Reading-page micro-interactions (completion feedback, gentle progress cues) | Dev | JS/CSS | Partial |
| 13 | Performance pass (defer scripts, avoid layout shift, limit particles) | Dev | Measured tweaks | Partial |
| 14 | Regression QA + PWA update test | Dev | QA checklist | Done locally — browser QA + static suite green; live update-toast test pending after deploy |

### Week 3 (Days 15-21) — Component consistency & content UX
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 15 | Unify duplicated hub inline styles into shared CSS | Dev | Cleaner hub HTML/CSS | Done — inline styles moved to EN/BN `style.css` (pass 3) |
| 16 | Navigation/footer consistency across modules (EN/BN) | Dev | Template-aligned pages | Partial — broken BN siyam language-switch links fixed; full template pass pending |
| 17 | Quiz/tracker/tooltip readability + mobile layout polish | Dev | CSS/JS | Partial — quiz/habit control borders (SC 1.4.11), 24px checkbox targets (SC 2.5.8) |
| 18 | Iconography/visual hierarchy (calm, premium, no “AI glow”) | Dev | CSS | Partial |
| 19 | Content encoding/mojibake spot-check (only verified fixes) | Dev | Targeted fixes | Done (verified fixes) |
| 20 | Accessibility smoke test (axe/Lighthouse/manual keyboard/screen-reader labels) | Dev | Issues/fixes | Done — axe 148 runs 0 violations, heading audit 0; Lighthouse + full keyboard/screen-reader walk-through still recommended |
| 21 | Buffer/fixes | Dev | Stabilized release | Done — pass 3 fixes + QA green, release `1.0.22` / `jannah-toolkit-v27` |

### Week 4 (Days 22-30) — Polish, measure, handoff
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 22 | Dark-mode contrast & harmony pass | Dev | CSS tokens | Done — token audit 25/25 + axe dark runs clean (salat card, install button, sanctuary toggle fixed) |
| 23 | Bengali typography/readability tuning | Dev | BN CSS | Done (first pass) |
| 24 | “Game feel” refinement (badges, streak feedback, gentle celebration) | Dev | JS/CSS | Planned |
| 25 | Offline behavior check (cached pages, update toast, fonts) | Dev | SW fixes | Partial — ASSETS verified 89 local / 0 missing / 0 dups (v27); live offline test pending |
| 26 | SEO/meta/social consistency check | Dev | HTML/meta fixes | Done — 74/74 pages pass title/description/theme-color check; favicon added to all pages |
| 27 | Final mobile QA on real-device sizes (320/360/390/414) | Dev | QA notes | Done (headless Chrome) — 320/375/768/1024/1440 at 0 overflow; real-device pass still recommended |
| 28 | Clean up dead/duplicate styles and document decisions | Dev | CSS/notes | Done — hub inline styles consolidated; QA scripts + harness documented in `tasks/`; generated reports git-ignored |
| 29 | Release: bump version/cache, update README changelog notes | Dev | version/sw/README | Done — `1.0.22` / `jannah-toolkit-v27`; README changelog added |
| 30 | Post-release verification on GitHub Pages | Dev | Live checklist | Done — live `version.json` shows `1.0.22` / `jannah-toolkit-v27`; live `sw.js`, EN CSS and hub contain the pass-3 changes (verified 2026-12-19) |

## Added scope (user request, 2026-04-27)
- **Modern Bengali fonts:** use `Noto Sans Bengali` (UI/body) + `Noto Serif Bengali` (headings) with `Hind Siliguri` fallback; mobile-readable sizes/line-height.
- **Visuals/icons/diagrams:** add lightweight inline SVG icons/diagrams where they fit (hub journey, PCOS 4-step flow, pillar map). No external image dependencies; decorative SVGs marked `aria-hidden`.
- **Page-by-page typo/encoding pass:** scan every EN/BN HTML page for mojibake (`?????`, broken arrows/quotes), obvious typos, and label inconsistencies; fix only verified issues.

## Risks & mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Three.js hurts low-end mobile performance | Med | Lazy-load, hub-only, cap DPR, pause offscreen, disable on reduced-motion/save-data/no WebGL |
| Contrast changes reduce brand warmth | Low | Use warm earth/green palette, adjust tokens not layout |
| SW cache mismatch causes stale/missing pages | High | Update ASSETS list + bump cache/version together; keep network-first for `version.json` |
| Large refactor breaks content pages | High | Shared CSS first, small commits/tranches, no mass content rewrite |

## Audit findings (Day 1, initial)
- `preferredLanguage` (index.html) vs `preferredLang` (main.js) key mismatch.
- Gold accent `#C5A059` on light background is borderline/low for small text (WCAG risk). 
- Hub pages duplicate large inline CSS; harder to maintain consistent mobile/contrast fixes.
- SW skips cross-origin fetches but pre-caches Google Fonts URLs (ineffective offline font strategy).
- `sw.js` precache appears missing `bn/salat/module-10.html` (present in sitemap/SW salat list asymmetry to verify). EN hub says “8 Modules” for Salat but module list has 9/10.
- No `prefers-reduced-motion` handling; particles/animations always run.
- No skip-to-content link; some tap targets may be < 44px (sidebar links / small controls).
- Some content files show mojibake characters (e.g., `â€™`) — needs careful, verified fix only.

## Verification harness (added pass 2, run from repo root)
| Script | What it proves | Current result |
|---|---|---|
| `python tasks/contrast_check.py` | WCAG 2.2 SC 1.4.3 / 1.4.11 token contrast pairs (light + dark + diagram strokes) | 25/25 pass |
| `python tasks/static_qa.py` | Viewport, `<html lang>`, duplicate ids, img alt, fixed-width overflow, stylesheet link across all HTML | 74 pages, 0 issues |
| `python tasks/bn_typo_scan.py` | Mechanical Bengali typography (danda spacing, double danda, `??`, U+FFFD) | 0 findings |
| `python tasks/meta_check.py` | Title, meta description, theme-color presence + value, duplicate titles | 74 pages, 0 issues |
| `python tasks/smoke_test.py` | Local static server returns 200 for 19 key routes/assets | 19/19 OK |
| `python tasks/restore_question_marks.py` | Reports lines where git HEAD prose differs only by removed `?` (content-regression guard) | 0 remaining |
| Node syntax check | `main.js`, `ambient.js` (EN/BN), `sw.js` parse clean | pass |
| ASSETS evaluation | Every precached local file exists; no duplicates | 89 local assets, 0 missing, 0 dups (v29) |
| `node tasks/browser_qa.mjs` | Headless Chrome: 74 pages x 320/375/768/1024/1440 overflow + console, 375px tap targets, dark overflow, interaction probes (hub scroll/back-to-top, menu ARIA/Escape/overlay, tracker keyboard, local date, progress cap, reduced motion) | 370 loads, 0 overflow, 0 console; 44 interaction checks, 0 issues; dense tracker 24x24 accepted (SC 2.5.8) |
| `node tasks/axe_check.mjs` | axe-core 4.10.3 WCAG rules, all 74 pages incl. root `index.html` light+dark | 150 runs, 0 violations |
| `python tasks/heading_audit.py` | Heading order incl. `aria-level`, single h1 (stdlib only) | 74 pages, 0 issues |
| `python tasks/ftr/ftr_audit.py` | Portable static audit (release coherence, SW precache, PWA/meta, i18n, template, CI) | 14 flags left, all Wave 2–3 scope |
| `node tasks/capture_shots.mjs` | Headless screenshots for visual review | 11 shots in `tasks/qa-shots/` (git-ignored) |

Note: browser checks run in headless Chrome on this machine. They do not replace
Lighthouse, a full keyboard/screen-reader walk-through, or real-device testing.

## Progress log
- **Pass 1:** foundation (tokens, readability, a11y), hub polish, Three.js ambient, modern BN fonts, SVG diagrams, PWA bump 1.0.20/v25.
- **Pass 2 (this pass):** reported garbled BN diagram symbols fixed; BN siyam diagram + EN/BN siyam Ramadan diagram added; hub counts/meta fixed; theme-color unified to `#245240`; EN parenting nav-arrow mojibake fixed (12 pages); BN siyam broken language-switch links fixed; SW precache corrected (EN siyam module-10 removed, BN template-siyam added); WCAG control-boundary tokens/rules added (`--border-strong`, habit-day border, 24px checkbox targets); verification harness added and passing; version/cache bumped to 1.0.21 / jannah-toolkit-v26.
- **Pass 2 content-regression fix:** diff review against git HEAD found 116 lines (98 in a first pass across 46 pages, 18 more in follow-up) where an earlier bulk edit had stripped literal `?` characters from prose (e.g. "Did you know? ...", "পাঠ ১.১: আল্লাহ কে? ..."). Restored from HEAD with `tasks/restore_question_marks.py` (matches lines identical apart from `?`; no other edits touched). Verified 0 remaining stripped-punctuation candidates. Also fixed EN parenting nav-button arrows that had been written as literal `?` characters (`? Introduction`, `Pillar 2 ?`) to proper `←` / `→`.
- **Pass 3 (2026-12-19):** hub inline-style consolidation into shared CSS; headless-Chrome browser QA (370 loads, 0 overflow/console) with fixes to EN salat SVG quotes, EN parenting font URL, toolkit grids, tracker scroll regions + checkbox labels, hub footer tap targets; hub SVG card icons (EN+BN); mobile step lists for the 6 index diagrams; favicon on all 74 pages + precache; axe runtime audit 148 runs 0 violations (hub `<main>`/heading, dark-mode contrast, Barakah Tracker heading, 22 `aria-level` fixes); heading audit 0; release `1.0.22` / `jannah-toolkit-v27`.
- **FTR Wave 1 (2026-12-20):** FTR findings register + remediation plan in `tasks/ftr/` (18 findings); D-01 approved; QA harness repaired first and shown red on baseline (33 missing theme-color, hub `TypeError`s, click-only tracker cell, UTC date key); EN+BN fixes for FTR-01/02/03/11/16, FTR-12 partial (`rel` + SRI), FTR-07 partial (theme-color on 33 pages), root `index.html` landmarks; static/browser/axe gates re-verified; release bumped to `1.0.24` / `jannah-toolkit-v29`; axe 150 runs 0 violations; browser QA 370 loads + 44 interaction checks clean. FTR Waves 2–3 await D-02–D-07.
- **Open items:** FTR Waves 2–3 (owner decisions D-02–D-07), human Bengali proofreading, full template/nav/footer visual consistency pass, SVG/icons rollout to remaining module pages, Lighthouse + keyboard/screen-reader walk-through, live GitHub Pages PWA offline/update verification after deploy.
