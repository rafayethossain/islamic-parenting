# FTR Review Report — Islamic Parenting PWA

Date: 2026-12-20
Baseline: git `c39fe2c` — `Release 1.0.23 / jannah-toolkit-v28`
Review package: `tasks/ftr/`
Product files changed by review: **none** (read-only review; only `tasks/ftr/` added)
Post-review update (2026-12-20): D-01 approved; FTR Wave 1 executed and verified at `1.0.24 / jannah-toolkit-v29`. See the Wave 1 disposition in `02-findings-register.md` and outcome in `03-remediation-plan.md`; baseline evidence below is retained as reviewed.

## 1. Conclusion

The improvement plan delivered real, measurable gains: the static suite is green,
contrast tokens pass 25/25 required pairs, axe-core reports 0 violations in 148 runs,
370 responsive loads have 0 overflow, all 74 pages are in the service-worker precache,
and `version.json` agrees with `sw.js`.

The plan is **not ready to be called complete**. The review confirms **18 findings**:

| Severity | Count | Finding IDs |
|---|---:|---|
| Major | 6 | FTR-01 to FTR-06 |
| Minor | 10 | FTR-07 to FTR-16 |
| Observation / Decision | 2 | FTR-17, FTR-18 |

The most important gaps are user-facing: runtime exceptions on the hub pages, a
click-only habit-tracker control, UTC-based habit dates, missing Arabic language
tags on 59 pages, an inconsistent PWA update flow, and QA checks that report green
for missing or untested behavior. The plan's own status also still says "Not
complete" and lists open human and live-verification gates.

Recommendation: approve the remediation waves in `03-remediation-plan.md` after
answering the decisions in its decision register. Do not mark the plan complete
before Wave 1 and Wave 2 pass and the closure gates in FTR-18 are assigned.

## 2. What was reviewed

| Area | Artifacts |
|---|---|
| Pages | All 74 HTML files: 35 EN, 38 BN, root `index.html` |
| PWA | `sw.js`, `manifest.webmanifest`, `version.json`, `sitemap.xml` |
| Shared assets | `en\|bn/assets/js/main.js`, `ambient.js`, `en\|bn/assets/css/style.css`, icons |
| Plan/docs | `tasks/plan.md`, `tasks/todo.md`, `README.md` |
| Tooling/CI | `tasks/*.py`, `tasks/*.mjs`, `.github/workflows/*`, `update-version.ps1` |

Out of scope: human Bengali proofreading, religious-content authority review,
live GitHub Pages verification, real-device testing, screen-reader walkthrough, and
Lighthouse field measurement. These are recorded as limitations and closure gates,
not as code defects.

## 3. Method and evidence

1. Read the plan, tracking file, README, PWA files, JS/CSS, workflows, and QA scripts.
2. Re-ran the existing static suite and JS syntax checks.
3. Re-ran browser QA and axe on a temporary copy with only the Chrome path adjusted
   to the Chrome installed on this machine (`C:\Program Files\Google\Chrome\Application\chrome.exe`).
4. Ran a portable stdlib static audit, `tasks/ftr/ftr_audit.py`, which reports 21
   static flags mapped to the findings register.
5. Ran targeted headless-Chrome interaction probes (hub scroll, visible hamburger
   click, tracker DOM semantics) to test behavior that the existing load-only QA
   never exercises.
6. Verified citations fetched from primary pages on 2026-12-20 where possible; items
   not re-verified against publisher pages are marked **To verify** and not claimed
   as conformance.

### 3.1 Baseline results

| Check | Result | Note |
|---|---|---|
| `tasks/static_qa.py` | 74/74 pass | Viewport, `html lang`, duplicate IDs, alt, overflow, stylesheet link |
| `tasks/meta_check.py` | 74/74 pass as written | **False green for absence**: 33 pages lack `theme-color` (FTR-06) |
| `tasks/bn_typo_scan.py` | 0 findings | Mechanical typography only |
| `tasks/contrast_check.py` | 25/25 pass | Required AA pairs |
| `tasks/smoke_test.py` | 19/19 pass | Key routes only |
| `tasks/restore_question_marks.py` | 0 findings | Content recovery guard |
| JS syntax (`node --check`) | pass | `en/bn main.js`, `ambient.js`, `sw.js` |
| `tasks/heading_audit.py` | **could not run** | `ModuleNotFoundError: No module named 'bs4'`; independent stdlib check found 0 heading issues |
| `tasks/browser_qa.mjs` (temp Chrome-path copy) | 370 loads, overflow 0, tap 0, dark 0 | Console recorded 74 external resource 403 entries (`chrome-error://chromewebdata/`) in this network environment; initial-load probe only, never scrolls/clicks/keyboards |
| `tasks/axe_check.mjs` (temp Chrome-path copy) | 148 runs, 0 violations | Excludes root `index.html`; 73 pages at 375px + EN hub at 1440px, light + dark |
| `python tasks/ftr/ftr_audit.py` | 21 static flags | Maps to FTR-07 to FTR-16; audit also confirms 0 broken local links, 74/74 pages precached, 89 local SW assets with 0 missing/duplicates, release marker match |
| Headless interaction probes | 2 runtime exceptions + 1 keyboard defect | Hub scroll, hub hamburger click, tracker today cell (`tabIndex -1`) |

### 3.2 Plan claims checked against evidence

| Plan / todo claim | Evidence | Verdict |
|---|---|---|
| `meta_check.py` 74 pages, theme-color all pass | 33 pages have no `theme-color` tag; checker only validates a tag if present | **Not supported** (FTR-06, FTR-07) |
| Browser QA: 0 console/runtime issues | Initial loads only; scrolling the hub throws at `main.js:413`, clicking its visible menu throws at `main.js:448` | **Incomplete evidence** (FTR-01, FTR-06) |
| Axe 148 runs, 74 pages | Root `index.html` excluded; EN hub audited twice (375 + 1440) | **Partly mis-described** (FTR-13) |
| Heading audit 74 pages, 0 issues | Script fails without `bs4`; stdlib recheck finds 0 issues | **Result likely right, command not reproducible** (FTR-13) |
| Static suite green, JS syntax pass | Re-run confirms | **Supported** |
| SW precache verified, 89 local assets, 0 missing, 0 duplicates | Audit confirms; all 74 pages precached | **Supported** for local assets; font URL gap remains (FTR-09) |
| Release marker 1.0.22 / v27 in README/plan/todo | HEAD and `version.json`/`sw.js` are 1.0.23 / v28 | **Stale docs** (FTR-15) |
| Plan completed | `tasks/plan.md:31,54,151` and `tasks/todo.md:66-72` say not complete / Phase 7 open | **Not complete** (FTR-18) |

## 4. Findings summary

Full evidence, impact, standard reference, safe fix and acceptance test for each
finding are in `02-findings-register.md`.

| ID | Severity | Finding | Primary evidence |
|---|---|---|---|
| FTR-01 | Major | Hub scroll and visible menu throw runtime errors; menu lacks state attributes | `en\|bn/assets/js/main.js:409-455`; hub lacks `#progress-bar` and `.sidebar`; Chrome probe |
| FTR-02 | Major | Habit-tracker today cell is click-only and not keyboard accessible | `main.js:313-320`; DOM probe `tabIndex -1`, no role/label/keyboard |
| FTR-03 | Major | Habit dates use UTC instead of local date; early-morning UTC+6 maps to previous day | `main.js:288,311,345` |
| FTR-04 | Major | Arabic-script passages lack `lang="ar"` on 59 of 74 pages | Arabic-script scan 59 pages, 0 with `lang="ar"` |
| FTR-05 | Major | PWA update flow: `app_version` never advances; Refresh Now can be a no-op because SW `skipWaiting()` | `main.js:595-615,634-639`; `sw.js:77` |
| FTR-06 | Major | QA gate and plan report green while defects exist | `meta_check.py` absence blind spot; load-only browser QA; plan lines 39,45,98 |
| FTR-07 | Minor | PWA install metadata and manifest incomplete | 34 pages lack manifest/apple-touch-icon; 33 lack theme-color; manifest lacks `id/scope/lang/dir`, icon `purpose` |
| FTR-08 | Minor | Discoverability metadata and sitemap gaps | 36 pages lack canonical/og/twitter; sitemap missing `bn/siyam/template-siyam.html` |
| FTR-09 | Minor | Service-worker caching and offline robustness gaps | 3 of 5 font CSS URLs not precached; no `response.ok` guard; no activate cleanup; no navigation fallback |
| FTR-10 | Minor | EN Siyam sidebar drift and template residue | 3 link sets (12/13/11 links); 7 pages with inline `<style>`; 794 inline style attrs; 2 inline `onclick` |
| FTR-11 | Minor | Markup and progress defects | `bn/index.html:78` stray `</main>`; quiz adds extra ID, progress can exceed 100% (`totalSteps: 28`) |
| FTR-12 | Minor | External-resource hardening | 2 LinkedIn `target="_blank"` without `rel`; Three.js CDN without SRI; no CSP |
| FTR-13 | Minor | QA harness not reproducible and coverage overstated | `heading_audit.py` undeclared `bs4`; hardcoded missing Chrome path; axe skips root index |
| FTR-14 | Minor | CI hygiene | Obsolete `jekyll-docker.yml`; no workflow runs QA suite |
| FTR-15 | Minor | Release documentation drift | README/plan/todo only mention 1.0.22 / v27; current is 1.0.23 / v28 |
| FTR-16 | Minor | Accessibility polish | Sanctuary toggle lacks `aria-pressed`; smooth back-to-top not gated by reduced motion |
| FTR-17 | Observation / Decision | EN/BN shared asset drift | JS 644 vs 642 lines; CSS 1484 vs 1449; separate copies need duplicate fixes |
| FTR-18 | Decision | Plan closure gates remain open | Human Bengali proofreading, template pass, SVG rollout, Lighthouse, keyboard/screen-reader, live offline/update test |

## 5. Limitations and assumptions

- **No live verification:** GitHub Pages live behavior, real-device install/update,
  and live offline flow were not tested in this review.
- **Environment network:** external font/Three.js requests returned 403 in browser QA
  here (`chrome-error://chromewebdata/`); this is an environment limitation, not
  evidence of a site network defect. Font precache parity was audited statically.
- **Human review gap:** Bengali wording/style and Islamic content accuracy need a
  qualified human reviewer; this review only checks technical/structural evidence.
- **Standards verification:** WCAG 2.2, WAI-ARIA 1.2, Web App Manifest, Web Vitals,
  and WHATWG HTML references were checked against their public pages on 2026-12-20
  where stated. IEEE 1028, ISO/IEC 20246, and ISO/IEC 25010 were not re-verified in
  this session and are not claimed as conformance targets.
- **Local project instructions:** no project `AGENTS.md` exists; global instructions
  applied. This is recorded as an entry-criteria gap in the charter.

## 6. What happens next

1. ~~Owner answers decisions D-01 to D-07 in `03-remediation-plan.md`.~~
   D-01 approved; D-02 to D-07 still open.
2. ~~Approve and execute Wave 1 (correctness, accessibility, test repairs).~~
   Wave 1 executed and verified at `1.0.24 / jannah-toolkit-v29` (see disposition).
3. Execute Wave 2 (PWA/standards/i18n hardening) after deciding the update-flow
   strategy and manifest/Arabic scope (D-02 to D-04).
4. Execute Wave 3 (consistency, CI, docs, closure gates).
5. Re-run the full verification gate after each wave; only then mark the plan complete.

No product files were changed by this review. Re-run the static audit with:

```powershell
python tasks/ftr/ftr_audit.py
python tasks/ftr/ftr_audit.py --strict
```
