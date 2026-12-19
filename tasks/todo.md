# UI/UX Improvement Tasks (tracked)

Last updated: 2026-04-27 (pass 2)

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

## Phase 6 — Remaining / not complete
- [ ] Full 30-day rollout items not yet executed (hub inline-style consolidation, full template/nav/footer consistency pass)
- [ ] Extend inline SVG icons/diagrams to remaining module pages where useful (not just hubs/selected indexes)
- [ ] Human Bengali proofreading pass for wording/style nuances (beyond encoding/mojibake fixes)
- [ ] Manual responsive QA in a real browser (320/375/768/1024/1440) + keyboard walk-through
- [ ] axe/Lighthouse audit in a browser (token-level contrast is done; runtime audit not)
- [ ] Offline/update-toast behavior test in a real browser (SW precache list is verified statically)
- [ ] PWA update-flow verification on live GitHub Pages after deploy
- [ ] Commit/push (deploy) — pending your go-ahead
