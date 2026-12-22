# FTR Remediation Plan — Islamic Parenting PWA

Date: 2026-12-20
Baseline: `c39fe2c` — `1.0.23 / jannah-toolkit-v28`
Status: **Waves 1–3 executed and verified in the working tree (2026-12-22) at `1.0.26 / jannah-toolkit-v31`**; D-01–D-07 answered. Human/live closure gates (D-06) remain open, so the plan stays "Not complete".

## 1. Objective and guardrails

Fix the 18 findings in `02-findings-register.md` in small, reversible waves while
preserving every behavior the owner asked not to break. The full no-break rules are
in `00-review-charter.md` section 9. Short form:

- Keep all 74 page paths, routes, anchors, and content text; no bulk wording changes.
- Keep localStorage keys and value shapes: `preferredLanguage`, `preferredLang`,
  `user_progress`, `habit_streaks`, `sanctuary_mode`, `theme`, `app_version`,
  `scrollPos_<pathname>`.
- Keep PWA install/update behavior working; bump `version.json` and `sw.js`
  `CACHE_NAME` together and keep `version.json` network-first/no-store.
- Keep static GitHub Pages deployment (`static.yml`) and project-subpath relative
  URLs; no server runtime or build step added.
- Preserve current wins: contrast 25/25, axe 0 violations (light/dark), 370-load
  overflow 0, 24px dense tracker matrix, heading order 0, zero broken local refs,
  74/74 pages precached.
- Work on a branch or one commit per wave; use `git revert` if a gate fails. Do not
  rewrite stored user data for a code fix.

## 2. Decision register

Owner answers are needed before the related edits. Status: **D-01–D-07 answered; Waves 1–3 executed. The D-06 human/live gates remain open.**

| ID | Decision | Recommendation | Why it matters | Status |
|---|---|---|---|---|
| D-01 | Approve the FTR findings and start Wave 1 | Approve | Authorizes product edits after read-only review | Answered — approved 2026-12-20; Wave 1 done |
| D-02 | PWA update flow: explicit "Refresh Now" (remove install-time `skipWaiting`, add message-driven skip) **or** automatic update (keep immediate activation, adjust toast/state) | Option A (explicit refresh) | Makes the control honest and stores the new `app_version`; touches SW lifecycle so needs owner choice | Answered - Option A (explicit Refresh Now); implemented |
| D-03 | Manifest identity/language: confirm `"id": "./"`, `"scope": "./"`, `"lang": "en"`, `"dir": "ltr"`, icon `purpose` | Approve proposed values; choose maskable only if a safe-zone icon exists | Changing `id` later can create a new installed-app identity; bilingual app needs an explicit manifest language | Answered - proposed values applied |
| D-04 | Arabic tagging scope: tag all Arabic-script runs on all 59 pages, including the `ﷺ` ligature on 19 presentation-form-only pages, **or** full verses/duas only | Tag all Arabic-script runs | Full coverage satisfies WCAG 3.1.2 for all Arabic phrases; needs careful wrapper review | Answered - all Arabic-script runs tagged |
| D-05 | EN/BN shared-asset approach: keep dual copies with parity tests + dual-patch discipline **or** refactor shared JS/CSS | Keep dual copies + parity tests | Minimal risk under no-break constraint; refactor can be a later separate project | Answered - dual copies + parity tests |
| D-06 | Closure gates: assign human Bengali/Islamic reviewer, Lighthouse, keyboard/screen-reader walk-through, real-browser offline/update test, live Pages re-verification; decide if SVG rollout is required before "complete" | Assign all gates; treat SVG rollout as separate enhancement | Plan itself says "Not complete"; unassigned gates block an honest closure | Answered - gates assigned to owner; evidence pending |
| D-07 | CI hygiene: confirm Jekyll is unused; approve removing `jekyll-docker.yml` and adding a QA workflow | Approve both | Prevents wasted CI and catches QA regressions before deploy | Answered - Jekyll removed, QA workflow added |

## 3. Wave plan

Exact proposed release bumps are illustrative. Apply the bump through
`update-version.ps1` only after the wave's product edits pass their gates, then
inspect the diff for encoding/line endings and update README/plan/todo in the same
commit set.

| Wave | Scope | Findings | Risk | Proposed marker |
|---|---|---|---|---|
| 1 | Correctness, accessibility hotfixes, test truth | FTR-01, FTR-02, FTR-03, FTR-06, FTR-11, FTR-13, FTR-16; FTR-12 partial (`rel`, SRI) | Low | `1.0.24 / v29` |
| 2 | PWA, standards, i18n hardening | FTR-04, FTR-05, FTR-07, FTR-08, FTR-09 | Medium | `1.0.25 / v30` |
| 3 | Consistency, CI, docs, closure | FTR-10, FTR-12 remainder (CSP if approved), FTR-14, FTR-15, FTR-17, FTR-18 | Low–Medium | `1.0.26 / v31` |

### Wave 1 — correctness, accessibility, and truthful verification (low risk)

**Tasks**

1. **FTR-06 / FTR-13 (tests first):** fix `meta_check.py` to fail when theme-color is
   absent; extend `browser_qa.mjs` with scroll/click/keyboard probes and error capture
   after interactions; include root `index.html` in axe; make `heading_audit.py`
   runnable (stdlib parser or documented `requirements.txt`); add a Chrome resolver
   (`CHROME_PATH` env override + platform fallbacks) in both `.mjs` scripts. Confirm
   the repaired harness fails against the current defect baseline before product fixes.
2. **FTR-01:** null-guard progress bar; only create/bind hamburger when `.sidebar`
   exists (or hide it without sidebar); add `aria-expanded`, `aria-controls`, Escape
   close, and overlay close on content pages.
3. **FTR-02:** today cell becomes a native toggle `<button type="button">` with
   `aria-pressed`, accessible date/state name, preserved 24×24 styling and focus
   restoration after re-render.
4. **FTR-03:** local `YYYY-MM-DD` date helper for today, grid render and streak;
   stored keys/shapes unchanged; no silent data migration.
5. **FTR-11:** remove stray `</main>` at `bn/index.html:78`; canonicalize `-quiz`
   IDs only in percent calculation, clamp 0–100, leave stored IDs untouched.
6. **FTR-16:** `aria-pressed` on Sanctuary toggle; `behavior: 'auto'` for back-to-top
   when `prefers-reduced-motion: reduce`.
7. **FTR-12 (partial):** add `rel="noopener noreferrer"` to both LinkedIn links; add
   verified SRI `integrity` hash to the pinned Three.js script. Do not add CSP yet.
8. Update README/plan/todo for the wave release marker; keep unresolved findings
   listed as open.

**Wave 1 gate (run after fixes, before bump/push)**

- Repaired static suite: `static_qa.py` 74/74; `meta_check.py` 0 issues now that
  presence is checked; `bn_typo_scan.py` 0; `contrast_check.py` 25/25;
  `smoke_test.py` 19/19; `restore_question_marks.py` 0; `heading_audit.py` 74 pages
  0 issues; JS syntax checks pass.
- `node tasks/browser_qa.mjs`: 370 loads, overflow 0, tap 0, dark 0, 0 JS exceptions
  in interaction probes; hub scroll and menu click produce no error; tracker keyboard
  probe passes.
- `node tasks/axe_check.mjs`: 0 violations including root `index.html` in targets.
- `python tasks/ftr/ftr_audit.py --strict`: no unexpected flags; only planned
  Wave 2/3 items (PWA metadata/SW/SEO, i18n Arabic, nav/template, sitemap, CI) remain
  and the stale-docs flag clears once the wave docs are updated. Runtime fixes are
  verified by the interaction probes, not by this static audit.
- Manual checks: hub scroll/back-to-top; EN + BN menu open/close with keyboard/Escape;
  tracker toggle with Tab/Enter/Space at 375px; progress test seeded to 29 logical
  IDs (28 + quiz) shows 100%; reduced-motion back-to-top jumps; hub ambient still
  renders or degrades cleanly with SRI.

**Wave 1 outcome (2026-12-20):** D-01 approved. The harness was repaired first and
confirmed red on the baseline (33 missing `theme-color`; hub scroll/menu `TypeError`s;
click-only tracker cell; UTC date key). EN+BN product fixes and harness repairs were
then applied. Gate results: `static_qa` 74/74; `meta_check` 0 issues; `heading_audit`
74 pages 0 issues (stdlib); `contrast_check` 25/25; `smoke_test` 19/19;
`restore_question_marks` 0; JS syntax pass; SW 89 local assets 0 missing/0 duplicates;
`browser_qa` 370 loads 0 overflow/tap/dark + 44 interaction checks 0 issues;
`axe_check` 150 runs 0 violations (light + dark, root included). The root redirect
page also received `<main>`/`<h1>` (same text/behavior) so the new axe target passes.
`ftr_audit.py` reports 13 remaining static flags, all Wave 2–3 scope; per-finding
disposition is in `02-findings-register.md`. Release bumped with `update-version.ps1`
to `1.0.24 / jannah-toolkit-v29`; README/plan/todo and FTR records updated. Rollback
is `git revert` of the Wave 1 commit(s) plus a version/cache bump if deployed.

**Wave 2 outcome (2026-12-20):** Product edits for FTR-04/05/07/08/09, the `bn/siyam/template-siyam.html` metadata residue and the strengthened Arabic audit were applied and verified. Gates: static 74/74, meta 0, heading 0, typo 0, contrast 25/25, smoke 19/19, JS syntax pass, browser QA green, axe 150 runs 0 violations, and the new real-browser PWA QA 46 checks EN+BN with 0 issues (v1 install without reload; v2 waiting toast; Refresh Now single reload with `app_version` v2; old cache deleted; 404 guard; offline cached pages and navigation fallback). Release bumped to `1.0.25 / jannah-toolkit-v30`; docs and FTR records updated. Rollback is `git revert` of the wave commit(s) plus a version/cache bump.

**Wave 3 outcome (2026-12-22):** FTR-10 (canonical EN Siyam sidebar; all remaining inline `<style>` blocks moved to shared CSS with module-10 rules scoped; the last inline `onclick` handlers replaced), FTR-14 (Jekyll workflow removed; `qa.yml` added), FTR-12 CSP evaluation (`tasks/ftr/04-csp-evaluation.md`), FTR-15 release documentation, FTR-17 parity probes and FTR-18 gate assignment were completed. Final gates: static 74/74, meta 0, heading 0, typo 0, contrast 25/25, smoke 19/19, question-mark guard 0, browser QA 370 loads + 56 interaction probes 0 issues, axe 150 runs 0 violations, PWA QA 46 checks 0 issues, and `ftr_audit.py --strict` 0 findings. Release bumped to `1.0.26 / jannah-toolkit-v31`. Human/live gates (D-06) remain the only open items.

### Wave 2 — PWA, standards, and i18n hardening (medium risk)

**Preconditions:** D-02, D-03, D-04 answered; Wave 1 is deployed or locally stable.

**Tasks**

1. **FTR-04 (Arabic language tagging):** implement D-04 scope with a reviewed
   wrapper pass; add `lang="ar" dir="rtl"` on Arabic blocks and inline spans around
   Arabic runs; preserve text exactly; spot-check all sections and visual layouts.
2. **FTR-05 (update flow):** implement D-02 Option A or B end-to-end:
   - Option A: remove install-time `skipWaiting`; add SW message listener for
     skip; persist `app_version` on controller change/update application; guard
     single reload; keep first-install path working.
   - Option B: keep auto-activation; update `app_version` when the new version is
     applied; make the toast control truthful (reload/status), remove the unreachable
     `reg.waiting` path.
3. **FTR-07 (PWA metadata/manifest):** add manifest/theme-color/apple-touch-icon
   tags to the 34/33 pages with depth-correct relative URLs; add D-03 manifest
   members (`id`, `scope`, `lang`, `dir`, icon `purpose`) without changing
   `start_url`/shortcut URLs. Do not change installed-app identity casually after
   D-03 is fixed.
4. **FTR-08 (metadata/sitemap):** add canonical/og/twitter to the 36 missing pages
   using the existing pattern and unique absolute URLs; add
   `bn/siyam/template-siyam.html` to `sitemap.xml`.
5. **FTR-09 (SW cache robustness):** add missing Fonts CSS URLs to `ASSETS`; add
   `response.ok`/safe opaque guard before `cache.put`; add `activate` cleanup of old
   caches (and `clients.claim()` only per D-02); add conservative offline navigation
   fallback; surface precache failures. Re-verify all 74 pages + local assets remain
   precached with 0 missing/duplicates.
6. Update README/plan/todo for the wave release; record browser/OS used for PWA tests.

**Wave 2 gate**

- All Wave 1 commands still pass; `ftr_audit.py` reports 0 flags for FTR-04, 05,
  07, 08, 09 (Arabic flag 0; font gaps 0; manifest/meta/sitemap flags 0).
- **Arabic test:** audit finds 0 pages with Arabic text but no `lang="ar"`; text
  extraction comparison proves no wording changed; axe 0; screenshot spot checks pass.
- **PWA installability:** DevTools/Lighthouse shows manifest parsed with id/scope/
  icons; pages at root, hub, Salat, EN Siyam, BN Siyam all link manifest; any direct
  page URL returns 200 for manifest/icons/apple icon.
- **Offline test (real browser):** load app online, install SW, go offline, reload
  precached pages (root, EN/BN hubs, one Salat, one Siyam, tracker); fonts/critical
  UI usable; no uncaught errors; cache miss navigation shows controlled fallback or
  clear offline error, not silent blank.
- **Update test:** two local versions (v1→v2 with changed `sw.js` cache + `version.json`);
  chosen D-02 behavior occurs; `localStorage.app_version` equals v2; reload happens at
  most once; no repeated prompt/mismatch loop; old cache removed; installed launch URL
  unchanged.
- `version.json` and `sw.js` cache name match; 89+ local assets still 0 missing/0 dup.

### Wave 3 — consistency, CI, documentation, and closure (low–medium risk)

**Preconditions:** Decisions D-05, D-06, D-07 answered; Waves 1–2 pass.

**Tasks**

1. **FTR-10 (sidebar/template):** unify EN Siyam sidebar link sets (add module-09
   to tracker; decide self-link on quick-toolkit); move the 7 inline `<style>` blocks
   into shared CSS with classes preserved; replace the 2 inline `onclick` handlers
   with listeners. Keep routes/anchors/content intact.
2. **FTR-12 (CSP proposal, if approved after FTR-10):** evaluate a report-only or
   local CSP after inline style/handler cleanup; only ship a policy that produces 0
   violations on tested pages. If not approved, leave CSP as a documented follow-up.
3. **FTR-14 (CI):** after D-07 confirmation, remove unused Jekyll workflow; add QA
   workflow running static suite + audit + browser/axe checks using the Chrome
   resolver; keep `static.yml` deployment unchanged. Check live Pages `tasks/`
   exposure as a separate **To verify** item.
4. **FTR-15 (docs):** update README changelog (1.0.23→current based on actual git
   diff), plan, and todo to current release state; reconcile all dates/evidence.
5. **FTR-17 (parity):** implement D-05 parity checks (extend interaction QA to both
   EN and BN) or schedule approved refactor separately.
6. **FTR-18 (closure):** record D-06 gate results and owners; do not mark plan
   complete until Wave 1 + Wave 2 gates and human/live gates are evidenced.

**Wave 3 gate**

- `ftr_audit.py --strict` returns 0 (assuming all flags addressed; if a decision
  defers an item, record it explicitly in the register and keep `--strict` expected
  exceptions documented).
- 0 `nav-drift`, 0 inline `<style>` pages, 0 inline handlers; 370-load overflow 0,
  axe 0, contrast 25/25, smoke 19/19; JS/CSS screenshots match except intended link
  addition; CI QA workflow green; `static.yml` deploy still green; README/plan/todo
  mention current release; closure gates signed off.

## 4. No-breaking-change verification checklist (every wave)

- [ ] 74 HTML pages remain at the same paths; anchors/internal links resolved 0
      missing; `smoke_test.py` 19/19.
- [ ] localStorage keys/shapes unchanged; write/read tests use explicit key fixtures;
      no migration of `user_progress` or `habit_streaks` values.
- [ ] All 74 pages + local assets still in SW precache; 0 missing/0 duplicates;
      `version.json` matches `CACHE_NAME`; update/offline tests pass.
- [ ] GitHub Pages workflow config unchanged unless D-07-approved; relative URLs work
      from root, hub, and module depths.
- [ ] Content text unchanged (except HTML wrappers/attributes for lang/dir); no
      Bengali/English wording edits outside human proofreading scope.
- [ ] Baseline accessibility wins preserved: contrast 25/25, axe 0 (light/dark),
      heading order 0, 370-load overflow 0, 24px tracker matrix intact.

## 5. Verification commands

Run from the project root (adjust Chrome path via the resolver added in Wave 1; until
then, environment-specific edits happen only in temporary copies):

```powershell
python tasks/static_qa.py
python tasks/meta_check.py
python tasks/bn_typo_scan.py
python tasks/contrast_check.py
python tasks/smoke_test.py
python tasks/restore_question_marks.py
python tasks/heading_audit.py
node --check en/assets/js/main.js
node --check bn/assets/js/main.js
node --check en/assets/js/ambient.js
node --check bn/assets/js/ambient.js
node --check sw.js
node tasks/browser_qa.mjs
node tasks/axe_check.mjs
python tasks/ftr/ftr_audit.py
python tasks/ftr/ftr_audit.py --strict   # target 0 after remediation
```

## 6. Rollback and release notes

- Each wave is a separate commit set; rollback is `git revert` of that wave, plus a
  version/cache bump if the service worker was deployed (because clients may have
  cached the new worker).
- If an SW change causes an update loop or offline failure, revert the SW/main.js
  pair, bump `version.json`/`CACHE_NAME`, and follow the update-flow test before
  re-releasing.
- Release checklist after each wave: run gates → bump with `update-version.ps1` →
  verify `version.json`/`sw.js` match → add README entry from actual diff → update
  plan/todo status → commit/push → verify live deploy (per D-06 gate).
- Definition of done for the whole FTR: all accepted Major/Minor findings closed or
  explicitly deferred by owner decision; `ftr_audit.py --strict` 0; repaired QA suite
  green; human/live closure gates in D-06 evidenced; plan can then truthfully move
  from "Not complete" to complete.
