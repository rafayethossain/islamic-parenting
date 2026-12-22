# FTR Findings Register — Islamic Parenting PWA

Baseline: git `c39fe2c`, release `1.0.23 / jannah-toolkit-v28`, 74 HTML pages.
Review date: 2026-12-20. Severity definitions are in `00-review-charter.md` section 7.

**Status (updated 2026-12-22, after FTR Wave 3):** all 18 findings are closed or explicitly deferred except the owner/human closure gates tracked in FTR-18. Waves 1–3 are verified locally at `1.0.26 / jannah-toolkit-v31` (working tree; not yet committed or pushed). Baseline evidence below is retained as reviewed at `c39fe2c`.

## Summary

| ID | Severity | Category | Finding |
|---|---|---|---|
| FTR-01 | Major | Correctness / ARIA | Hub scroll and visible menu throw runtime errors |
| FTR-02 | Major | Accessibility | Habit-tracker today cell is click-only, not keyboard accessible |
| FTR-03 | Major | Correctness | Habit dates use UTC instead of local date |
| FTR-04 | Major | Accessibility / i18n | Arabic-script passages lack `lang="ar"` on 59 pages |
| FTR-05 | Major | PWA correctness | Update flow leaves stale `app_version`; Refresh Now can be a no-op |
| FTR-06 | Major | Verification quality | QA gate and plan report green while defects exist |
| FTR-07 | Minor | PWA completeness | Install metadata and manifest fields incomplete |
| FTR-08 | Minor | Discoverability | Canonical/social metadata and sitemap gaps |
| FTR-09 | Minor | PWA robustness | Service-worker cache and offline gaps |
| FTR-10 | Minor | Consistency | EN Siyam sidebar drift; template residue |
| FTR-11 | Minor | Correctness / markup | Stray `</main>`; progress can exceed 100% |
| FTR-12 | Minor | Security hygiene | External link, CDN integrity, CSP gaps |
| FTR-13 | Minor | QA reproducibility | Undeclared `bs4`; hardcoded Chrome path; axe skips root |
| FTR-14 | Minor | CI hygiene | Obsolete Jekyll workflow; no QA CI |
| FTR-15 | Minor | Documentation | Release docs stale at 1.0.22 / v27 |
| FTR-16 | Minor | Accessibility polish | Missing toggle state; smooth scroll ignores reduced motion |
| FTR-17 | Observation / Decision | Maintainability | EN/BN shared asset copies have drifted |
| FTR-18 | Decision | Completeness | Plan closure gates remain open |

### Wave 1 disposition (2026-12-20, `1.0.24 / jannah-toolkit-v29`)

| ID | Wave 1 status | Verified change or remaining work |
|---|---|---|
| FTR-01 | **Fixed** | `updateProgressBar()` null-guards `#progress-bar`; hamburger/overlay created only with `.sidebar`; menu gets `aria-expanded`, `aria-controls`, Escape and overlay close. Browser QA hub-scroll/menu probes pass (EN+BN). |
| FTR-02 | **Fixed** | Today cell is a native `<button type="button">` with `aria-pressed`, localized accessible date/state name, Enter/Space toggle, focus restoration; CSS reset keeps 24×24 matrix. Keyboard probes pass (EN Enter, BN Space). |
| FTR-03 | **Fixed** | Shared local `YYYY-MM-DD` helper used by init/grid/streak. Asia/Dhaka probe at 2026-12-19T19:30Z labels and stores `2026-12-20`; stored key shape unchanged. |
| FTR-04 | Open — Wave 2 | Awaiting D-04 Arabic tagging scope; `i18n-arabic` flag remains. |
| FTR-05 | Open — Wave 2 | Awaiting D-02 update strategy; update flow untouched. |
| FTR-06 | **Fixed** | `meta_check.py` fails on absent `theme-color` (red baseline: 33 missing); `heading_audit.py` stdlib-only; Chrome resolver; browser QA adds 44 interaction checks; axe audits root `index.html`. |
| FTR-07 | **Partly addressed** | `theme-color` added to the 33 missing pages (0 missing now); manifest link (34 pages), apple-touch-icon (34 pages) and manifest `id`/`scope`/`lang`/`dir`/icon `purpose` remain for Wave 2 (D-03). |
| FTR-08 | Open — Wave 2 | Canonical/og/twitter and sitemap gaps unchanged. |
| FTR-09 | Open — Wave 2 | `sw.js` logic unchanged; only `CACHE_NAME` bumped to v29. |
| FTR-10 | Open — Wave 3 | Sidebar drift, 7 inline `<style>` pages and 2 inline `onclick` handlers unchanged. |
| FTR-11 | **Fixed** | Stray `</main>` removed from `bn/index.html` (1 open / 1 close); progress canonicalizes `-quiz` IDs, deduplicates valid step IDs and clamps 0–100; seeded 28 steps + quiz probe shows 100%. |
| FTR-12 | **Partly addressed** | Both LinkedIn links have `rel="noopener noreferrer"`; Three.js script has verified SHA-384 SRI. CSP remains a Wave 3 proposal subject to approval. |
| FTR-13 | **Fixed** | `heading_audit.py` runs stdlib-only (74 pages, 0 issues); `CHROME_PATH` + platform fallback resolves Chrome in both `.mjs`; axe targets include root `index.html` (150 runs). `qa-bs4`, `qa-chrome` flags cleared. |
| FTR-14 | Open — Wave 3 | Awaiting D-07; Jekyll workflow and missing QA CI unchanged. |
| FTR-15 | **Partly addressed** | README/plan/todo now carry the `1.0.24 / jannah-toolkit-v29` wave marker (docs-release flag cleared); full historical date/evidence reconciliation remains Wave 3. |
| FTR-16 | **Fixed** | Sanctuary toggle exposes `aria-pressed`; back-to-top uses `auto` under reduced motion (probe: smooth normally, auto under reduce). |
| FTR-17 | Open — Wave 3 | Awaiting D-05; no parity tests or shared-asset refactor yet. |
| FTR-18 | Open — Wave 3 | Awaiting D-06; human/live/real-device/Lighthouse/screen-reader closure gates remain unassigned and plan is still not complete. |

Wave 1 also added the missing `<main>` and `<h1>` to the root redirect page (same text and redirect behavior) so the newly included axe target can pass at 0 violations. No Wave 2/3 product scope was applied.

### Wave 2 disposition (2026-12-20, `1.0.25 / jannah-toolkit-v30`)

| ID | Wave 2 status | Verified change |
|---|---|---|
| FTR-04 | **Fixed** | 291 Arabic-script runs wrapped `lang="ar" dir="rtl"` on 59 pages; the audit now tracks ancestors and reports 0 unwrapped runs. |
| FTR-05 | **Fixed** | D-02 Option A: install-time `skipWaiting` removed; `message`-driven skip; toast for a waiting worker; `app_version` persisted before a single reload; first-install claim does not reload. Real-browser PWA QA: 46 checks EN+BN, 0 issues. |
| FTR-07 | **Fixed** | Manifest `id`/`scope`/`lang`/`dir` + icon `purpose: any`; manifest and apple-touch-icon on the 34 missing pages. |
| FTR-08 | **Fixed** | Canonical/hreflang/og/twitter on the 36 missing pages; BN template page added to `sitemap.xml` (74/74). |
| FTR-09 | **Fixed** | Activate-time old-cache cleanup, non-OK guard before `cache.put`, offline navigation fallback, 5 font CSS URLs precached, precache failures surfaced. The 404-does-not-overwrite test passes. |

### Wave 3 disposition (2026-12-22, `1.0.26 / jannah-toolkit-v31`)

| ID | Wave 3 status | Verified change |
|---|---|---|
| FTR-10 | **Fixed** | Sidebar drift 0 (one canonical 13-link set on all 12 EN Siyam pages); 0 inline `<style>` blocks; 0 inline event handlers. |
| FTR-12 | **Documented follow-up** | CSP evaluated in `tasks/ftr/04-csp-evaluation.md`; not shipped (a strict policy is blocked by 795 inline style attributes and 5 pages with inline scripts). |
| FTR-14 | **Fixed** | Jekyll workflow removed; `qa.yml` added (static suite, strict FTR audit, browser QA, axe); `static.yml` unchanged. |
| FTR-15 | **Fixed** | README changelog for 1.0.23/1.0.25/1.0.26; plan/todo markers reconciled; stale README activation text corrected; `docs-release` flag 0. |
| FTR-17 | **Addressed (D-05)** | Dual EN/BN copies kept; EN/BN parity probes run in browser QA (56 interaction checks). |
| FTR-18 | **Owner gates open (D-06)** | Plan kept "Not complete". Machine evidence collected 2026-12-22: Lighthouse runs (a11y 100 after fixes), keyboard/AX walkthrough 6 pages 0 issues, content pre-pass. Human sign-off still required: Bengali/Islamic review, screen-reader session, real-device offline/update test, live Pages verification — see `tasks/ftr/05-human-review-packet.md`. |

---

## Major findings

### FTR-01 — Hub scroll and visible menu throw runtime errors (Major)

- **Category:** Correctness; ARIA state.
- **Standard / basis:** Internal correctness; WAI-ARIA 1.2 (verified 2026-12-20) for
  disclosure/menu button state; WCAG 2.2 SC 4.1.2 (A) supporting concern.
- **Evidence:**
  - `en/assets/js/main.js:409-414` and `bn/assets/js/main.js` call
    `document.getElementById("progress-bar").style.width = ...` without a null check.
  - `en/assets/js/main.js:435-455` and the BN equivalent create a hamburger button on
    every page and toggle `sidebar.classList` on click without checking whether
    `.sidebar` exists. The button sets only `aria-label`; it has no `aria-expanded`
    or `aria-controls`.
  - Both hubs (`en/index.html`, `bn/index.html`) have neither `#progress-bar` nor
    `.sidebar`. The hamburger is still displayed under 900px (`.hamburger` media rule
    in both stylesheets).
  - Headless Chrome probe on the hub: scrolling throws
    `TypeError: Cannot read properties of null (reading 'style')` at `main.js:413`;
    clicking the visible 48x48 menu button throws
    `TypeError: Cannot read properties of null (reading 'classList')` at `main.js:448`.
  - Because `updateProgressBar()` throws before `toggleBackToTop()` runs in the
    `onscroll` handler (`main.js:404-407`), the hub back-to-top control never gets
    its show state update.
- **Impact:** Every hub scroll produces a console exception; the visible mobile menu
  button is non-functional; the hub back-to-top does not appear. Existing browser QA
  misses this because it loads pages without scrolling or clicking.
- **Proposed safe fix:**
  1. In `updateProgressBar()`, return early when `#progress-bar` is absent.
  2. Only create/bind the hamburger and overlay when a `.sidebar` exists, or hide
     the hamburger on pages without a sidebar.
  3. When the menu exists, set `aria-expanded="false"` initially, give the sidebar an
     `id`, set `aria-controls`, toggle `aria-expanded` on open/close, and close on
     overlay click and Escape.
  4. Keep all existing menu markup, classes, routes and animation behavior.
- **Breaking-change risk:** Low. DOM/class behavior stays the same for content pages;
  hubs simply stop rendering a dead control and throwing.
- **Acceptance test:** On both hubs, scroll to bottom with no JS exception and verify
  the back-to-top control appears. On EN and BN content pages, open/close the menu at
  ≤900px: no exception, `aria-expanded` flips, `aria-controls` resolves to the
  sidebar, Escape and overlay close it. Re-run overflow/axe checks with 0 regressions.

### FTR-02 — Habit-tracker today cell is click-only and inaccessible (Major)

- **Category:** Accessibility — keyboard and semantics.
- **Standard / basis:** WCAG 2.2 SC 2.1.1 Keyboard (A) and SC 4.1.2 Name, Role, Value
  (A), verified from W3C TR on 2026-12-20; WAI-ARIA 1.2 button/toggle pattern.
- **Evidence:**
  - `en/assets/js/main.js:313-320` (same pattern in BN) creates the today cell as
    `<div class="habit-day ... today">` and attaches only a `click` listener.
  - It has no `tabindex`, no `role="button"`, no `aria-pressed`, no keyboard handler
    and no accessible name; `title=dateStr` is not a reliable name for keyboard/AT
    operation. The DOM probe returned `tabIndex = -1`.
  - The CSS implements the dense 24×24 tracker matrix; that visual size is an
    accepted plan exception under SC 2.5.8, but it does not remove keyboard access.
- **Impact:** Keyboard-only, switch and many screen-reader users cannot mark today's
  habit. The tracker's only interactive control is unusable without a pointer.
- **Proposed safe fix:** Render the today cell as a native
  `<button type="button">` (past days stay non-interactive `div`s), keep the
  `.habit-day` classes and 24×24 layout, add `aria-pressed` reflecting `habits[dateStr]`,
  and give an accessible name that includes the date and state (for example a
  screen-reader-only label; the visible day number remains unchanged). After the
  grid re-render, restore focus to the today button so keyboard use does not lose
  focus. Preserve `habit_streaks` key/value shape exactly.
- **Breaking-change risk:** Low. Visual class contract preserved; no storage or key change.
- **Acceptance test:** Tab reaches the today cell; Enter and Space toggle it; the
  `aria-pressed` value and persisted `habit_streaks` entry change; focus remains on the
  cell after re-render; axe 0 violations; no layout overflow at 320–1440px.

### FTR-03 — Habit dates use UTC instead of local date (Major)

- **Category:** Correctness — user data/date arithmetic.
- **Standard / basis:** Internal correctness (date/time handling); no external
  standard level assigned.
- **Evidence:**
  - `en/assets/js/main.js:288,311,345` (BN same) compute date keys with
    `new Date().toISOString().split('T')[0]`, which is the **UTC** calendar date.
  - `renderGrid` displays `date.getDate()` (local) but stores/keys by the UTC string.
  - In Bangladesh (UTC+6), local times 00:00–05:59 map to the previous UTC date.
    Clicking the cell labelled as today therefore writes yesterday's key and the
    streak lookup starts from the wrong key.
- **Impact:** Habit toggles and streaks are recorded on the wrong calendar day for
  early-morning users; streak counts can break or continue incorrectly. The tracker
  is part of the "Phase 3 Barakah Loop" and is persisted user data.
- **Proposed safe fix:** Add one helper that formats local `YYYY-MM-DD` from
  `getFullYear()`, `getMonth() + 1`, `getDate()` with zero padding, and use it in
  `init`, `renderGrid` and `getStreak`. Do not change the `habit_streaks` key shape
  or rewrite stored data. Existing entries stay untouched. Note for the owner:
  previously saved early-morning entries were stored under UTC dates; a one-time
  migration is **not** proposed because it would change stored user data under the
  no-break localStorage rule (existing keys remain readable).
- **Breaking-change risk:** Low for code; existing stored history is not modified.
- **Acceptance test:** With `TZ=Asia/Dhaka` and local time 2026-12-20 01:30
  (`2026-12-19T19:30Z`), toggling today writes `habit_streaks["2026-12-20"]`.
  Test UTC, a negative-offset zone, and DST boundaries; `getStreak` returns expected
  local-day counts; existing stored keys remain readable and unchanged.

### FTR-04 — Arabic-script passages lack `lang="ar"` on 59 pages (Major)

- **Category:** Accessibility — language of parts; internationalization.
- **Standard / basis:** WCAG 2.2 SC 3.1.2 Language of Parts (AA), W3C Recommendation
  12 December 2024, verified 2026-12-20. The criterion requires the human language of
  passages/phrases to be programmatically determinable except for stated exceptions
  (proper names, technical terms, indeterminate words, or vernacular phrases).
- **Evidence:**
  - `tasks/ftr/ftr_audit.py` scans Arabic-script ranges (including presentation
    forms) across page text: **59 of 74 pages** contain Arabic-script text;
    **0** pages contain a `lang="ar"` attribute.
  - Distribution: BN Siyam 12, EN Siyam 11, EN Parenting 10, BN Parenting 9,
    BN Salat 9, EN Salat 8. Arabic appears as Qur'anic duas/phrases (for example
    `en/siyam/module-01.html:64`, `bn/salat/module-01.html:74,97`) and as honorific
    ligatures (`ﷺ`) in 19 pages that contain no other Arabic-script characters.
  - Examples use stative `<p style="...">Arabic...</p>` or inline `<code>`/text with
    no language override, so assistive technology inherits `en` or `bn`.
- **Impact:** Screen readers will pronounce Arabic verses and duas with an English or
  Bengali voice, harming comprehension and religious-content accuracy for blind and
  low-vision users. Automated axe checks do not catch missing `lang` on parts.
- **Proposed safe fix (scope decision D-04):**
  1. For Arabic block passages, add `lang="ar" dir="rtl"` to the existing container
     element (or closest single-passage container); for inline Arabic phrases and
     honorific ligatures, wrap only the Arabic run in
     `<span lang="ar" dir="rtl">…</span>`.
  2. Do not change any Arabic, English or Bengali wording, translation order, or
     visible layout. Use text-content checks before/after to prove text is unchanged.
  3. Apply by a reviewed scripted pass over the 59 pages, with spot checks of all
     block passages and a sample of inline ligatures. Avoid wrapping whole mixed
     paragraphs with `lang="ar"`.
- **Breaking-change risk:** Low–Medium (broad HTML edit across 59 pages; mitigated by
  text-preservation tests and visual screenshot comparisons).
- **Acceptance test:** Re-run the audit: every page containing Arabic-script text
  also contains `lang="ar"` around the Arabic run (0 pages failing); text content is
  byte-for-byte equivalent after stripping the added wrappers/attributes; axe stays 0;
  no overflow at 320–1440px; visual spot check of salat/siyam duas and parenting pages.

### FTR-05 — PWA update flow leaves stale state and a possible no-op button (Major)

- **Category:** Correctness — PWA update behavior.
- **Standard / basis:** Internal PWA update contract (`version.json`/`CACHE_NAME`
  pairing and user-visible update prompt); no external normative service-worker
  lifecycle clause verified for this finding. Manifest conformance is covered in
  FTR-07.
- **Evidence:**
  - `en/assets/js/main.js:606-615` (BN same): `app_version` is written only when
    `localVersion` is falsy (`if (!localVersion)`). Once a user has any stored
    version, a later `version.json` mismatch triggers `reg.update()` on every hourly
    or online check, but `app_version` is never advanced to the new version.
  - `en/assets/js/main.js:634-639`: the "Refresh Now" button only calls
    `reg.waiting.postMessage('skipWaiting')` when `reg.waiting` exists.
  - `sw.js:76-88` calls `self.skipWaiting()` during `install`, so the new worker
    activates immediately and is normally not in `reg.waiting`. The button can
    therefore do nothing.
  - `en/assets/js/main.js:595-599` reloads the page on `controllerchange`; combined
    with immediate activation, the "Refresh Now" choice is bypassed and the reload
    can happen without the user pressing it.
  - Current version/cache pair (`1.0.23` / `jannah-toolkit-v28`) matches between
    `version.json` and `sw.js:1`, so baseline coherence passes.
- **Impact:** Users can see a "New version available" toast whose action button has
  no effect; the app performs an unsolicited reload; stored `app_version` stays
  stale, causing repeated update checks/logging. This is a broken update contract,
  not a precache failure.
- **Proposed safe fix (decision D-02 — choose one coherent strategy):**
  - **Option A (recommended, explicit refresh):** Remove `self.skipWaiting()` from
    the install handler; add a `message` listener in `sw.js` that calls
    `self.skipWaiting()` only when the page sends the skip message (and use
    `clients.claim()` in `activate` if needed for first-install behavior). In
    `main.js`, store the detected remote version and, on `controllerchange`, persist
    `app_version = remoteVersion` before the single reload; make Refresh Now post
    to the waiting worker. Preserve the reload-once guard.
  - **Option B (automatic update):** Keep immediate activation, replace the toast
    action with an honest status/reload control, and update `app_version` when the
    new version is applied. Remove the unreachable waiting-worker branch.
  - In both options keep: `version.json` network-first/no-store check, hourly and
    online checks, `version.json`/`CACHE_NAME` bump pairing, and `skipWaiting`-style
    update behavior tested in a real browser on HTTPS/localhost.
- **Breaking-change risk:** Medium — service-worker lifecycle changes can affect
  update timing and reload loops; requires the two-version browser test below.
- **Acceptance test:** Serve local v1, register SW, then publish v2 with new cache
  name and updated `version.json`. Verify: toast appears, chosen action activates the
  new worker and reloads exactly once, `localStorage.app_version` equals v2 after
  reload, next load produces no spurious mismatch loop, and offline reload still
  serves the app. Document the tested browser/version.

### FTR-06 — QA gate and plan report green while defects exist (Major)

- **Category:** Verification quality / completeness claims.
- **Standard / basis:** Internal review exit criteria and evidence-based QA; no
  external standard cited for this tooling finding.
- **Evidence:**
  - `tasks/meta_check.py:40-42` re-searches `theme-color`, but only appends an issue
    `if tc and tc.group(1)... != THEME`. When the tag is absent, `tc` is `None` and
    nothing is reported. Result: 74/74 pass while **33 pages have no theme-color**
    (21 Salat + 12 EN Siyam).
  - `tasks/plan.md:39,98` and `tasks/todo.md:41` claim 74/74 pages pass
    title/description/theme-color; this is contradicted by the page scan.
  - `tasks/plan.md:45,138` and `tasks/todo.md:55` claim 0 console/runtime issues from
    `browser_qa.mjs`. That script loads each page at five widths and inspects overflow
    and load-time events only; it never scrolls, clicks, sends keys, or tests offline.
    The hub exceptions (FTR-01) and tracker keyboard issue (FTR-02) are therefore
    invisible to it.
  - `tasks/axe_check.mjs:33-34` omits `/index.html` and adds `/en/index.html` at
    1440px; the plan describes 148 runs as "74 pages, light+dark, 375px + EN hub
    1440". Root is not audited; EN hub is audited twice.
  - `tasks/heading_audit.py:7` imports `bs4`; the command fails in this environment
    without installing it, although the plan records a passing result.
  - `tasks/plan.md:31,54` says the plan is "Not complete", while the task framing
    calls the plan completed; stale status is tracked in FTR-15/FTR-18.
- **Impact:** The green dashboard creates false confidence. It cannot detect the
  Hubs' runtime exceptions, keyboard failures, offline/update issues, or missing
  optional metadata; future changes can ship with the same blind spots.
- **Proposed safe fix:** Treat the test harness as part of the remediation:
  1. Change `meta_check.py` to flag absent theme-color (presence required), then run
     it and expect the 33 pages to be reported until fixed.
  2. Extend `browser_qa.mjs` with interaction probes: scroll each page (or at least
     hubs), click dynamically injected buttons, send Tab/Enter/Space to the tracker
     today cell, and check `console`/`Runtime.exceptionThrown` after interactions.
  3. Include root `index.html` in axe targets and update the plan wording to match
     actual target counts.
  4. Make plan status metrics generated/checked from command output, and never mark a
     plan row done without the corresponding evidence command passing.
  5. Add `ftr_audit.py` as a lightweight static gate; run it in Wave gates.
- **Breaking-change risk:** Low (test/tooling only; product files untouched by these
  script changes except where separate findings are fixed).
- **Acceptance test:** Seeded negative tests fail as expected: temporarily remove
  theme-color from one page → `meta_check.py` exits non-zero; temporarily restore
  the hub bug or remove a menu guard in a scratch copy → extended browser QA reports
  the exception; axe report includes `/index.html`; `ftr_audit.py --strict` returns 0
  after remediation waves complete.

---

## Minor findings

### FTR-07 — PWA install metadata and manifest fields incomplete (Minor)

- **Category:** Completeness — PWA metadata.
- **Standard / basis:** Web Application Manifest, W3C Working Draft 04 December 2026
  (verified 2026-12-20); WAI/HTML metadata consistency. `apple-touch-icon` is a
  platform convention, not a W3C Manifest requirement.
- **Evidence:**
  - Head-tag scan of all 74 pages:
    - `<link rel="manifest">` missing on **34** pages: root `index.html`, all 21
      Salat pages, and all 12 EN Siyam pages.
    - `<meta name="theme-color">` missing on **33** pages: all 21 Salat pages and all
      12 EN Siyam pages (root has it).
    - `apple-touch-icon` missing on **34** pages (same set as manifest).
  - `manifest.webmanifest:1-35` has `name`, `short_name`, `description`,
    `start_url`, `display`, `orientation`, `categories`, `shortcuts`, colors and two
    icons, but is missing `id`, `scope`, `lang`, and `dir`. Both icons lack
    `purpose` (for example `any`/`maskable`). Icons point to BN icon paths for both
    languages (valid files, but language-organizational mismatch).
  - Root `index.html` is the manifest `start_url` (`./index.html`) yet has no
    manifest link or apple-touch-icon itself.
- **Impact:** A user entering directly on a Salat/EN-Siyam page gets no manifest
  association for install UI; iOS users get no touch icon on those pages; missing
  manifest `id`/`scope` weakens install identity/scope clarity; `lang`/`dir` and icon
  purpose are incomplete. The meta checker currently hides the theme-color gap
  (FTR-06).
- **Proposed safe fix (decision D-03 for manifest identity/language fields):**
  - Add the existing standard head block to the 34 pages with depth-correct relative
    paths (root: `manifest.webmanifest`, `en|bn/assets/icons/icon-192.png`; nested
    pages: `../../manifest.webmanifest`, matching language icon path or shared icon
    path). Use the same `#245240` theme-color as the existing 41 pages.
  - In `manifest.webmanifest`, add `"id": "./"`, `"scope": "./"`, `"lang": "en"` and
    `"dir": "ltr"` (recommended for the manifest's English name; confirm via D-03),
    and add `"purpose": "any"` to existing icons (add a separate maskable icon only
    if an existing asset has safe-zone padding; do not fake `maskable` on an
    unbuffered icon).
  - Do not change `start_url` or shortcut URLs to avoid breaking installed launches.
- **Breaking-change risk:** Low for head tags; Low for manifest additive fields
  (confirm `id`/`scope` values before deploy; changing `id` later can create a new
  install identity, so decide once).
- **Acceptance test:** Audit reports 0 pages missing manifest/theme-color/apple
  touch icon; all new local URLs return 200 from each page depth; manifest parses as
  JSON and Chrome installability/DevTools Application tab shows expected id/scope;
  existing installed app still launches to `start_url`.

### FTR-08 — Discoverability metadata and sitemap gaps (Minor)

- **Category:** Completeness — SEO/social metadata.
- **Standard / basis:** Internal plan target "SEO/meta/social consistency check"
  (`tasks/plan.md:98`); no external normative standard cited.
- **Evidence:**
  - **36 of 74 pages** lack `rel="canonical"`, `property="og:*"` and
    `name="twitter:*"`: root `index.html`, EN and BN hubs, all 21 Salat pages, and
    all 12 EN Siyam pages. The other 38 pages (Parenting + BN Siyam) include all
    three.
  - `sitemap.xml` has 73 `<loc>` entries; `bn/siyam/template-siyam.html` exists,
    is precached, and is not in the sitemap. Audit reports it as the only missing
    page.
- **Impact:** Search and social previews are inconsistent between sections; one
  published page is not listed in the sitemap. Low user impact but undermines the
  plan's "SEO/meta/social consistency check — Done" status.
- **Proposed safe fix:** Reuse the existing 38-page canonical/og/twitter pattern,
  generating absolute URLs on `https://rafayethossain.github.io/islamic-parenting/`
  with one unique canonical per page; avoid duplicate or wrong-language canonicals.
  Add the missing sitemap `<url><loc>…/bn/siyam/template-siyam.html</loc></url>`
  using the same format as existing entries.
- **Breaking-change risk:** Low (head metadata/XML only; no routing change).
- **Acceptance test:** Audit reports 0 pages missing canonical/og/twitter; each
  canonical is unique and resolves to its page (live check or local path mapping);
  `sitemap.xml` parses as XML and lists all 74 pages; no duplicate/conflicting tags.

### FTR-09 — Service-worker caching and offline robustness gaps (Minor)

- **Category:** Robustness — PWA cache lifecycle.
- **Standard / basis:** PWA service-worker robustness (internal); no specific
  normative clause claimed. Baseline local precache passes.
- **Evidence:**
  - `sw.js:3-30,32-74` precaches 89 local assets (74 pages + assets; audit: 0 missing,
    0 duplicates) and 2 Google Fonts CSS URLs. Pages reference **5 unique** Fonts CSS
    URLs; 3 are not in `ASSETS`:
    - EN hub: `Inter@400;500;600;700 + Playfair Display italic` variant;
    - EN Salat: `Inter@400;600 + Playfair Display@700 + Merriweather@0,400;1,400`;
    - BN Parenting: `Hind Siliguri@400;600;700` variant (no 500 weight).
  - `sw.js:76-88` catches and only `console.warn`s every `cache.add` failure, so a
    failed precache leaves silent offline gaps.
  - `sw.js:107-120` calls `cache.put` on any fetched response without checking
    `response.ok`; a 404/500 response can overwrite a good cached entry. Note: any
    guard must still preserve legitimate opaque/cross-origin font caching, so do not
    blindly reject `type === 'opaque'`.
  - There is no `activate` handler/cache cleanup; old cache buckets are never
    deleted.
  - No offline navigation fallback exists for a cache miss on a navigation request;
    current coverage works only while all precached entries stay healthy.
  - gstatic font files are not precached (CSS references them; runtime SWR can
    cache them after first online load, but first-load offline typography is not
    guaranteed).
- **Impact:** Offline typography can vary by section; install failures are hidden;
  error responses can degrade the cache; old caches accumulate; an uncached
  navigation while offline gives a browser error.
- **Proposed safe fix:** Add the missing Fonts CSS URLs to `ASSETS` (or normalize
  pages to existing URLs only after a visual font check — prefer additive); check
  `response.ok` (or `response.type === 'opaque'`) before `cache.put` for same-origin
  responses; add `self.addEventListener('activate', ...)` that deletes caches other
  than `CACHE_NAME` and calls `clients.claim()` only per the chosen update strategy;
  add a conservative offline navigation fallback to a precached page (for example
  the language hub or root) only on navigation failure; surface precache failures
  rather than swallowing them. Keep `version.json` network-first/no-store untouched.
- **Breaking-change risk:** Medium (SW lifecycle/cache logic; coordinate with FTR-05
  and test offline + update flows).
- **Acceptance test:** Audit reports 5/5 page font CSS URLs matched by precache (or
  documented deliberate exclusions); inject a 404 response in a local test and verify
  the previous cached 200 is retained; activate a new cache version and verify old
  buckets are removed; offline reload of a precached page succeeds; all 74 pages still
  precached with 0 missing/duplicates; `version.json` and `CACHE_NAME` remain in sync.

### FTR-10 — EN Siyam sidebar drift and template residue (Minor)

- **Category:** Consistency / maintainability.
- **Standard / basis:** Internal consistency and template parity; no external
  standard conformance claim. Plan itself lists the full template/nav pass as pending
  (`tasks/plan.md:31,84`; `tasks/todo.md:66-68`).
- **Evidence:**
  - EN Siyam has three sidebar link sets (audit `nav-drift`):
    - 10 pages (`index.html`, `module-01`…`module-09`): 12 links (brand + index +
      modules 01–09 + tracker);
    - `quick-toolkit.html`: 13 links (adds a self-link to `quick-toolkit.html`);
    - `tracker.html`: 11 links (omits `module-09.html`).
  - Seven pages still contain inline `<style>` blocks: `bn/parenting/toolkit.html`,
    `bn/siyam/module-10.html`, `bn/siyam/quick-toolkit.html`, `bn/siyam/tracker.html`,
    `en/parenting/toolkit.html`, `en/siyam/quick-toolkit.html`, `en/siyam/tracker.html`.
  - All 74 pages still contain inline `style=` attributes (794 occurrences), and two
    tracker pages use inline event handlers: `en/siyam/tracker.html:139` and
    `bn/siyam/tracker.html` (`onclick="saveTracker()"`).
  - Plan says hub inline `<style>` consolidation was done, which is accurate for the
    hubs, but broader template residue remains and the full visual consistency pass
    is explicitly pending.
- **Impact:** Users on `tracker.html` cannot reach module-09 from the sidebar; the
  quick-toolkit sidebar has an inconsistent self-link; template updates are harder;
  inline styles/handlers block a strict future CSP. No current functional break was
  observed from the inline style blocks.
- **Proposed safe fix:** Build all EN Siyam sidebars from one canonical link list
  (include `module-09.html` on tracker; decide whether self-link belongs in
  quick-toolkit — recommendation: match the other module pages and omit the redundant
  self-link while keeping the brand/title link). Move the seven inline `<style>`
  blocks into the corresponding shared CSS file, preserving selectors and adding
  classes only where needed; replace `onclick="saveTracker()"` with an
  `addEventListener` (keep `saveTracker` function name and behavior). Preserve all
  routes, active states and anchors.
- **Breaking-change risk:** Low for sidebar link fix; Medium for CSS block migration
  (visual regression risk; verify all breakpoints light/dark).
- **Acceptance test:** `ftr_audit.py` reports 0 `nav-drift`, 0 pages with inline
  `style` blocks, 0 inline event handlers; sidebar links on every EN Siyam page match
  the canonical set; screenshots at 320/375/768/1024/1440 light/dark show no visual
  change beyond added module-09 link; smoke test 19/19; axe 0; overflow 0.

### FTR-11 — Stray `</main>` and progress exceeding 100% (Minor)

- **Category:** Markup correctness; progress display correctness.
- **Standard / basis:** WHATWG HTML Living Standard (single/valid main nesting);
  internal arithmetic correctness.
- **Evidence:**
  - `bn/index.html:78` has an unmatched `</main>` after the properly closed main at
    line 75; audit `html-tags` reports "unmatched `</main>` at (78, 8)".
  - `en/assets/js/main.js:6` sets `totalSteps: 28`, but quiz completion at
    `main.js:266` saves `parenting-01-quiz` as another ID in `user_progress.completed`,
    in addition to the scroll-completion ID `parenting-01` saved at lines 61-83.
    With all 28 steps and the quiz entry, `completed.length = 29`, so line 36 renders
    104%. The ring offset at line 47 also goes negative.
  - No JS crash was observed from the stray `</main>`; the impact is DOM correctness
    and progress accuracy.
- **Impact:** Invalid BN hub markup can produce inconsistent DOM/AT recovery; users
  with full progress plus the quiz can see >100% and an overfilled/incorrect ring.
  Data itself is not lost.
- **Proposed safe fix:** Remove the stray `</main>` on `bn/index.html`. For progress,
  count unique canonical step IDs by stripping a trailing `-quiz` when computing
  percent (or count only IDs matching the 28 known steps), clamp display to 0–100,
  and leave stored IDs untouched so existing `user_progress` data and milestones
  keep working. Do not change `totalSteps` or stored ID format.
- **Breaking-change risk:** Low.
- **Acceptance test:** HTML audit reports no malformed tags on `bn/index.html`;
  seed `user_progress` with all 28 base IDs plus `parenting-01-quiz` → displayed
  progress is 100%, not >100%, ring offset non-negative; legacy stored data with
  `-quiz` still resolves milestones; no change to localStorage key/shape.

### FTR-12 — External-resource hardening gaps (Minor)

- **Category:** Security hygiene / defensive coding.
- **Standard / basis:** Internal security hardening; Subresource Integrity and CSP are
  cited as browser security controls, not as claimed conformance to an unverified clause.
- **Evidence:**
  - `en/index.html` and `bn/index.html` contain
    `<a href="https://www.linkedin.com/in/rafayethossain/" target="_blank" ...>` with
    no `rel="noopener noreferrer"` (audit `target-blank`).
  - `en/assets/js/ambient.js:21` and the identical BN file load
    `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js` with
    `crossOrigin='anonymous'` but no `integrity` attribute (`cdn-sri`). The URL is
    version-pinned and resolves 200 in this environment.
  - No Content-Security-Policy is present (and inline styles/handlers in FTR-10
    would conflict with a strict script/style policy).
- **Impact:** Older browsers may expose tabnabbing on the two outbound links; a
  compromised or tampered CDN response would execute in the site origin; no CSP
  defense-in-depth if a script injection occurs. Current graceful no-op fallback in
  `ambient.js` limits impact if Three.js fails.
- **Proposed safe fix:** Add `rel="noopener noreferrer"` to both LinkedIn links. Add
  the exact SRI `integrity` hash for the pinned Three.js file (compute and verify
  against the fetched asset; do not guess) and keep `crossOrigin="anonymous"`.
  Treat CSP as a later Wave 3 proposal only after inline scripts/handlers/styles are
  reduced (FTR-10), tested in report-only or local mode first; no CSP change bundled
  into the low-risk hotfix.
- **Breaking-change risk:** Low for `rel` and SRI (test ambient hub still renders and
  no console error); Medium for future CSP.
- **Acceptance test:** Both links show `rel="noopener noreferrer"`; audit reports 0
  `target-blank` and 0 `cdn-sri`; hub loads with no SRI/network error and ambient
  canvas still initializes (or falls back cleanly under reduced-motion/save-data);
  if CSP is later added, page loads with 0 CSP violations and all functionality intact.

### FTR-13 — QA harness not reproducible and coverage description inaccurate (Minor)

- **Category:** Quality tooling / reproducibility.
- **Standard / basis:** Internal verification quality; no external standard cited.
- **Evidence:**
  - `tasks/heading_audit.py:7` imports `from bs4 import BeautifulSoup`; running
    `python tasks/heading_audit.py` fails with
    `ModuleNotFoundError: No module named 'bs4'` in this environment. No
    `requirements.txt` or equivalent dependency manifest exists in the repo.
  - `tasks/browser_qa.mjs:20` and `tasks/axe_check.mjs:16` both hardcode
    `C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`; on this machine
    Chrome is at `C:\Program Files\Google\Chrome\Application\chrome.exe`, so both
    scripts fail as-is. There is no environment override or PATH/registry fallback.
  - `tasks/axe_check.mjs:33-34` excludes `/index.html` and adds `/en/index.html` at
    1440px; `TARGETS` has 74 entries, two passes = 148 runs, so root is never audited
    while EN hub runs twice. The plan describes this as 74 pages at 375px + EN hub at
    1440px, which is inaccurate.
  - The browser QA rerun in this review needed a temporary copy with the Chrome path
    patched; no repo file was modified.
- **Impact:** A new machine/contributor cannot reproduce the claimed green suite
  without undocumented setup; root page accessibility has no automated coverage;
  evidence for the plan's "74 pages" statement is overstated.
- **Proposed safe fix:** Add a minimal `requirements.txt` (beautifulsoup4) or rewrite
  `heading_audit.py` with the stdlib `html.parser` already used by `ftr_audit.py`;
  add a Chrome resolver to both `.mjs` scripts (check `CHROME_PATH` env var, then
  platform-default locations/PATH, and print a clear error if missing). Add
  `/index.html` to axe targets and correct the plan's run description. Keep scripts
  npm-free as designed.
- **Breaking-change risk:** Low (tooling only; changes can be verified locally and
  in CI).
- **Acceptance test:** On a fresh Python environment after documented install/without
  extra install (if stdlib rewrite), `python tasks/heading_audit.py` exits 0 with 74
  pages; `node tasks/browser_qa.mjs` and `node tasks/axe_check.mjs` find Chrome via
  override and default on this machine; axe report includes `/index.html` and all 74
  pages; no product file changes from this fix.

### FTR-14 — CI hygiene gaps (Minor)

- **Category:** CI/CD quality.
- **Standard / basis:** Internal CI maintainability; no external standard cited.
- **Evidence:**
  - `.github/workflows/jekyll-docker.yml` runs a Jekyll Docker build on every push
    and pull request to `main`. The repository is a static site with no Jekyll
    configuration (no `_config.yml` observed) and deploys with
    `.github/workflows/static.yml` (`upload-pages-artifact@v3`, `deploy-pages@v5`).
  - Neither workflow runs the QA suite (`static_qa.py`, `meta_check.py`,
    `contrast_check.py`, `smoke_test.py`, `ftr_audit.py`, browser QA, axe).
  - `static.yml` uploads the whole repo (`path: '.'`) as the Pages artifact.
    **To verify:** whether `tasks/` docs/scripts are publicly served on the live
    Pages site; if unintended, restrict the artifact to product paths in a separate
    approved change.
- **Impact:** Wasted/failing Jekyll CI on each change; QA regressions are not caught
  before deployment; the deployment artifact may include non-product files.
- **Proposed safe fix (decision D-07):** After owner confirmation that Jekyll is not
  used, remove `.github/workflows/jekyll-docker.yml`; add a lightweight QA workflow
  (for example `.github/workflows/qa.yml`) that runs the Python static suite,
  `ftr_audit.py`, and (with Chrome available on `ubuntu-latest` and the Chrome
  resolver from FTR-13) browser QA + axe on push/PR. Do not alter `static.yml`
  deployment triggers/permissions in this step; treat excluding `tasks/` from Pages
  as a separate proposal if live verification confirms exposure.
- **Breaking-change risk:** Low for CI file cleanup/QA workflow; Low–Medium for any
  artifact path change (requires deploy verification).
- **Acceptance test:** On a PR, QA workflow runs green and Jekyll workflow no longer
  runs; `static.yml` still deploys successfully on `main`; GitHub Pages serves the
  app at the same URL; check live `tasks/` exposure and report outcome.

### FTR-15 — Release documentation drift (Minor)

- **Category:** Documentation / release management.
- **Standard / basis:** Internal release process (`update-version.ps1`, README
  changelog, plan/todo tracking).
- **Evidence:**
  - `version.json` = `1.0.23` / `jannah-toolkit-v28`; `sw.js:1` =
    `const CACHE_NAME = 'jannah-toolkit-v28';`; HEAD `c39fe2c` = "Release 1.0.23 /
    jannah-toolkit-v28".
  - `README.md:79` latest changelog entry is `1.0.22 / jannah-toolkit-v27`; no
    mention of `1.0.23` or `v28` exists in `README.md`, `tasks/plan.md`, or
    `tasks/todo.md` (audit `docs-release`).
  - `tasks/plan.md:53,101-102` and `tasks/todo.md:64,72` still record the previous
    release as current and claim live verification of `1.0.22 / v27`.
- **Impact:** README readers and maintainers see a stale release state; the changes
  in `1.0.23` (including commit `8442620` sidebar parity) are undocumented; release
  evidence no longer matches `version.json`/`sw.js`.
- **Proposed safe fix:** Derive the `1.0.23 / v28` changelog entry from the actual
  git diff (`8442620` and previous release commit) and add it to README; update
  plan/todo release references and live-verification dates after live re-check
  (do not fabricate verification). Keep historical entries intact. After Wave
  releases, update all four locations in the same commit via a documented release
  checklist.
- **Breaking-change risk:** Low (documentation only).
- **Acceptance test:** Audit `docs-release` reports 0; README/plan/todo mention the
  current `version.json` and `CACHE_NAME`; release notes match git diff; next release
  checklist includes README + plan + todo update.

### FTR-16 — Accessibility polish: toggle state and reduced-motion scroll (Minor)

- **Category:** Accessibility polish; motion preference consistency.
- **Standard / basis:** WAI-ARIA 1.2 `aria-pressed` state (verified 2026-12-20) for
  toggle buttons; WCAG 2.2 SC 2.3.3 Animation from Interactions is **Level AAA**
  (not an AA blocker), so the scroll behavior is an internal reduced-motion
  consistency issue.
- **Evidence:**
  - `en/assets/js/main.js:161-194` (BN equivalent) creates the Sanctuary Mode
    `<button>` with text/title toggling, but never sets `aria-pressed` or any other
    state attribute. Its accessible name changes, but the toggle state is not
    programmatically exposed as a pressed state.
  - `en/assets/js/main.js:424-429` calls `window.scrollTo({ top: 0, behavior:
    'smooth' })` unconditionally; other motion paths use `prefersReducedMotion()`
    (for example lines 109, 124, 186, 263, 337, 359).
- **Impact:** Screen-reader users get less explicit toggle state; reduced-motion
  users still get animated scrolling on back-to-top. Low severity; existing axe run
  does not flag either.
- **Proposed safe fix:** Set `aria-pressed="false"` on creation and toggle it in
  `enable()`/`disable()` along with existing text/title; use
  `behavior: prefersReducedMotion() ? 'auto' : 'smooth'` for back-to-top. Keep
  existing text labels and localStorage values (`sanctuary_mode`: `active`/`inactive`).
- **Breaking-change risk:** Low.
- **Acceptance test:** Toggle Sanctuary Mode: `aria-pressed` changes true/false and
  state persists after reload; with browser emulating `prefers-reduced-motion:
  reduce`, back-to-top jumps without smooth animation; axe 0; no visual/layout change.

---

## Observations and decisions

### FTR-17 — EN/BN shared asset copies have drifted (Observation / Decision)

- **Category:** Maintainability / parity risk.
- **Standard / basis:** Internal quality; no external standard cited.
- **Evidence:** `en/assets/js/main.js` has 644 lines and `bn/assets/js/main.js` 642;
  `en/assets/css/style.css` has 1484 lines and `bn/assets/css/style.css` 1449. A
  `difflib` unified diff (n=0, 2026-12-20) counts 64 changed/added lines in JS and 193
  in CSS. Many differences are expected language strings and locale wording, but
  behavior fixes must be applied twice: FTR-01, FTR-02, FTR-03, FTR-05 and FTR-16 all
  exist in both copies.
- **Impact:** Copy-by-copy fixes risk BN drifting behind EN (or vice versa); the
  sidebar parity issue was already a symptom. Not a direct user-facing defect today.
- **Proposal:** Keep separate language files for now (lowest risk under no-break
  constraints) and add a parity test that runs the same interaction probes on both
  EN and BN templates; consider extracting shared behavior into a common script only
  as a separately approved refactor with full visual/behavior regression.
- **Decision requested:** D-05 — prefer parity tests + dual patch discipline
  (recommended) or schedule a shared-code refactor.
- **Acceptance test (if parity path chosen):** Extended browser QA executes hub,
  menu, tracker keyboard and update checks on both EN and BN; any behavior fix in en
  has a matching bn change verified by tests.

### FTR-18 — Plan closure gates remain open (Observation / Decision)

- **Category:** Completeness / plan closure.
- **Standard / basis:** Internal plan success metrics (`tasks/plan.md`) and tracking
  (`tasks/todo.md`).
- **Evidence:** The plan's own status says **"Overall: Not complete"**
  (`tasks/plan.md:31`) and lists open items (`tasks/plan.md:54,144,151`;
  `tasks/todo.md:66-72`):
  - full template/nav/footer visual consistency pass (partly addressed by FTR-10);
  - inline SVG/icons rollout to remaining module pages;
  - human Bengali proofreading/style pass;
  - Lighthouse run + manual keyboard/screen-reader walk-through;
  - offline/update-toast behavior test in a real browser;
  - live GitHub Pages verification after deploy (currently recorded for 1.0.22/v27,
    stale for 1.0.23/v28 per FTR-15).
  Additionally, this FTR found correctness/accessibility gaps the plan's metrics did
  not detect (FTR-01 to FTR-06), so closure must include their fixes and the repaired
  verification gate.
- **Impact:** Calling the plan complete now would misstate status: user-facing
  defects remain and human/live verification gates are unassigned.
- **Proposal:** Keep plan status "Not complete" until Wave 1 and Wave 2 pass; assign
  owners and dates for the human and live gates. Treat SVG rollout as a separate
  enhancement decision (not a blocker for correctness/AA unless owner wants it).
- **Decision requested:** D-06 — assign owners for Bengali/Islamic content review,
  Lighthouse/keyboard/screen-reader checks, real-browser offline/update test, live
  Pages re-verification; decide whether SVG rollout is required before closure.
- **Acceptance test:** Plan and todo reflect measured status; each closure gate has
  evidence recorded with date/result; no unchecked gate is described as done.

---

## Static audit flag index

`python tasks/ftr/ftr_audit.py` reproduces the static flags below. Runtime findings
(FTR-01 to FTR-06) require the interaction probes described in the report.

| Audit flag | Finding |
|---|---|
| `docs-release` | FTR-15 |
| `sw-fonts`, `sw-cleanup`, `sw-ok` | FTR-09 |
| `meta-manifest`, `meta-theme`, `meta-apple`, `manifest` | FTR-07 |
| `sitemap` | FTR-08 |
| `html-tags` | FTR-11 |
| `i18n-arabic` | FTR-04 |
| `nav-drift`, `inline-style`, `inline-handlers` | FTR-10 |
| `target-blank`, `cdn-sri` | FTR-12 |
| `qa-bs4`, `qa-chrome` (×2) | FTR-13 |
| `ci-jekyll`, `ci-qa` | FTR-14 |

Progress-to-100% arithmetic (FTR-11) and all runtime items are verified by manual
code inspection and headless interaction probes, not by the static audit.
