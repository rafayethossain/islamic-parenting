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


## Current status (updated 2026-04-27, pass 2)
- **Overall:** Not complete. Foundation + added-scope + static verification passes done; real-device browser QA, editorial Bengali proofreading, and live-deploy checks remain.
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
- **Still pending (plan not fully complete):** manual responsive QA in a real browser (320/375/768/1024/1440), axe/Lighthouse run instead of token-only contrast, human Bengali proofreading (meaning/style), full Week 3/4 template rollout (hub inline-style consolidation, module page visual polish), live GitHub Pages PWA update/install verification, commit/push after approval.

## Phase plan (30 days)

### Week 1 (Days 1-7) — Audit + foundation (mobile/readability/contrast)
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 1 | Baseline audit (contrast, tap targets, mobile overflow, font sizes, focus, SW/cache gaps) | Dev | Audit notes in this plan | Done (initial) |
| 2 | Define premium-humane token palette (light/dark) with WCAG AA contrast | Dev | Updated CSS variables in both `style.css` | Done (first pass) |
| 3 | Mobile typography/readability pass (line-height, spacing, content width, heading scale) | Dev | CSS updates | Done (first pass) |
| 4 | Touch targets + focus-visible + skip-link + reduced-motion | Dev | CSS/JS/HTML updates | Done (first pass) |
| 5 | Fix UI pitfalls (lang key mismatch, inconsistent hub styles, button/label contrast) | Dev | JS/HTML/CSS fixes | Done (first pass) |
| 6 | PWA/SW integrity (precache gaps, cross-origin handling note, version bump flow) | Dev | `sw.js`, `version.json` | Done (live verify pending) |
| 7 | QA pass (320/375/768/1024/1440), keyboard, dark mode; fix regressions | Dev | QA checklist | Partial — static QA 74/74 pages pass, 19/19 smoke routes 200; browser/device QA pending |

### Week 2 (Days 8-14) — Game-like UX + Three.js (safe)
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 8 | Design “game-like” layer: progress journey, level/map feel, rewards (no clutter) | Dev | UI spec notes | Done (lightweight) |
| 9 | Implement hub journey UI (progress cards, clearer CTAs, streak/milestone polish) | Dev | Hub HTML/CSS/JS | Done (hubs) |
| 10 | Add Three.js ambient hero background (hub only), lazy-loaded module | Dev | `assets/js/ambient.js` + hub hook | Done |
| 11 | Motion/accessibility guards (`prefers-reduced-motion`, save-data, no-WebGL fallback) | Dev | JS guards | Done |
| 12 | Reading-page micro-interactions (completion feedback, gentle progress cues) | Dev | JS/CSS | Partial |
| 13 | Performance pass (defer scripts, avoid layout shift, limit particles) | Dev | Measured tweaks | Partial |
| 14 | Regression QA + PWA update test | Dev | QA checklist | Pending |

### Week 3 (Days 15-21) — Component consistency & content UX
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 15 | Unify duplicated hub inline styles into shared CSS | Dev | Cleaner hub HTML/CSS | Planned |
| 16 | Navigation/footer consistency across modules (EN/BN) | Dev | Template-aligned pages | Partial — broken BN siyam language-switch links fixed; full template pass pending |
| 17 | Quiz/tracker/tooltip readability + mobile layout polish | Dev | CSS/JS | Partial — quiz/habit control borders (SC 1.4.11), 24px checkbox targets (SC 2.5.8) |
| 18 | Iconography/visual hierarchy (calm, premium, no “AI glow”) | Dev | CSS | Partial |
| 19 | Content encoding/mojibake spot-check (only verified fixes) | Dev | Targeted fixes | Done (verified fixes) |
| 20 | Accessibility smoke test (axe/Lighthouse/manual keyboard/screen-reader labels) | Dev | Issues/fixes | Partial — token contrast 25/25 pass + static QA clean; axe/Lighthouse + keyboard run pending |
| 21 | Buffer/fixes | Dev | Stabilized release | Planned |

### Week 4 (Days 22-30) — Polish, measure, handoff
| Day | Task | Owner | Deliverable | Status |
|---|---|---|---|---|
| 22 | Dark-mode contrast & harmony pass | Dev | CSS tokens | Done (token-level audit passes 25/25; browser check pending) |
| 23 | Bengali typography/readability tuning | Dev | BN CSS | Done (first pass) |
| 24 | “Game feel” refinement (badges, streak feedback, gentle celebration) | Dev | JS/CSS | Planned |
| 25 | Offline behavior check (cached pages, update toast, fonts) | Dev | SW fixes | Partial — ASSETS verified 88 entries / 0 missing / 0 dups; live offline test pending |
| 26 | SEO/meta/social consistency check | Dev | HTML/meta fixes | Done — 74/74 pages pass title/description/theme-color check |
| 27 | Final mobile QA on real-device sizes (320/360/390/414) | Dev | QA notes | Planned (requires real browser/device) |
| 28 | Clean up dead/duplicate styles and document decisions | Dev | CSS/notes | Partial — QA scripts documented in `tasks/`; hub inline-style consolidation pending |
| 29 | Release: bump version/cache, update README changelog notes | Dev | version/sw/README | Partial — `1.0.21` / `jannah-toolkit-v26` bumped; README changelog pending |
| 30 | Post-release verification on GitHub Pages | Dev | Live checklist | Planned |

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
| `python tasks/meta_check.py` | Title, meta description, theme-color, duplicate titles | 74 pages, 0 issues |
| `python tasks/smoke_test.py` | Local static server returns 200 for 19 key routes/assets | 19/19 OK |
| `python tasks/restore_question_marks.py` | Reports lines where git HEAD prose differs only by removed `?` (content-regression guard) | 0 remaining |
| Node syntax check | `main.js`, `ambient.js` (EN/BN), `sw.js` parse clean | pass |
| ASSETS evaluation | Every precached local file exists; no duplicates | 88 entries, 0 missing, 0 dups |

Note: these are static/source-level checks. They do not replace a real browser
run (axe, Lighthouse, keyboard, screen reader) or real-device testing.

## Progress log
- **Pass 1:** foundation (tokens, readability, a11y), hub polish, Three.js ambient, modern BN fonts, SVG diagrams, PWA bump 1.0.20/v25.
- **Pass 2 (this pass):** reported garbled BN diagram symbols fixed; BN siyam diagram + EN/BN siyam Ramadan diagram added; hub counts/meta fixed; theme-color unified to `#245240`; EN parenting nav-arrow mojibake fixed (12 pages); BN siyam broken language-switch links fixed; SW precache corrected (EN siyam module-10 removed, BN template-siyam added); WCAG control-boundary tokens/rules added (`--border-strong`, habit-day border, 24px checkbox targets); verification harness added and passing; version/cache bumped to 1.0.21 / jannah-toolkit-v26.
- **Pass 2 content-regression fix:** diff review against git HEAD found 116 lines (98 in a first pass across 46 pages, 18 more in follow-up) where an earlier bulk edit had stripped literal `?` characters from prose (e.g. "Did you know? ...", "পাঠ ১.১: আল্লাহ কে? ..."). Restored from HEAD with `tasks/restore_question_marks.py` (matches lines identical apart from `?`; no other edits touched). Verified 0 remaining stripped-punctuation candidates. Also fixed EN parenting nav-button arrows that had been written as literal `?` characters (`? Introduction`, `Pillar 2 ?`) to proper `←` / `→`.
- **Open items:** browser/device QA, axe/Lighthouse, human Bengali proofreading, hub inline-style consolidation, live PWA update verification, deploy.
