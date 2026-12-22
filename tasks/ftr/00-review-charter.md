# FTR Review Charter — Islamic Parenting PWA

Date: 2026-12-20
Review type: Formal Technical Review (FTR), desk/technical review of a static web
application work product set.
Baseline: git `c39fe2c`, release `1.0.23 / jannah-toolkit-v28`, 74 HTML pages.

## 1. Objective

Decide whether the completed UI/UX improvement plan and the shipped artifact are
complete, correct, and aligned with recognized web, accessibility, PWA, and
verification standards, and identify the smallest safe improvements. The review
must not break routes, content, stored user data, PWA install/update behavior, or
GitHub Pages deployment.

## 2. Scope

In scope:

- All 74 HTML pages (EN + BN), `sw.js`, `manifest.webmanifest`, `version.json`,
  `sitemap.xml`, `index.html`, shared CSS/JS (`en|bn/assets/`), GitHub workflows,
  `README.md`, `tasks/plan.md`, `tasks/todo.md`.
- Completeness of the plan's success metrics and open items.
- Correctness of static behavior, links, metadata, template/navigation parity,
  service worker and update flow, and browser runtime behavior.
- Quality of markup, CSS/JS maintainability, internalization (Bengali/Arabic),
  and verification tooling.

Out of scope (for this pass):

- Bengali human proofreading and religious content review (requires a human
  reviewer with domain authority; the plan already lists this as pending).
- Live GitHub Pages deployment verification after 2026-12-20, real-device testing,
  screen-reader walkthrough, and Lighthouse field measurement (recorded as
  limitations, not findings of code defects).
- New features or redesign. This is a review, not a redesign.

## 3. Standards and references

| Reference | Use in this review | Verification |
|---|---|---|
| WCAG 2.2 AA, W3C Recommendation 12 December 2024, https://www.w3.org/TR/WCAG22/ | Conformance criteria checked: 1.3.1, 1.4.3, 1.4.11, 2.1.1, 2.3.3, 2.4.1, 2.5.8, 3.1.2, 4.1.2, 4.1.3 | Verified 2026-12-20 from W3C TR page |
| WAI-ARIA 1.2, W3C Recommendation 06 June 2023, https://www.w3.org/TR/wai-aria-1.2/ | Roles, states, and properties for custom interactive widgets (`aria-expanded`, `aria-controls`, `aria-pressed`, `lang`) | Verified 2026-12-20 from W3C TR page |
| Web Application Manifest, W3C Working Draft 04 December 2026, https://www.w3.org/TR/appmanifest/ | Manifest members (`id`, `scope`, `lang`, `dir`, icon `purpose`) | Verified 2026-12-20; cited as a Working Draft, not a Recommendation |
| Web Vitals / Core Web Vitals, web.dev, last updated 31 October 2024, https://web.dev/articles/vitals | Performance measurement targets: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 at 75th percentile | Verified 2026-12-20 from web.dev |
| WHATWG HTML Living Standard, https://html.spec.whatwg.org/multipage/ | Valid nesting, single `<main>`, duplicate attributes, link relations | Cited as the standard; automated parse used in `ftr_audit.py` |
| House FTR package structure, Second Brain `knowledge/global/planning-ftr-2026-12-15.md` | Package layout (charter, report, findings, remediation), evidence-first findings | Internal source, read 2026-12-20 |

**To verify:** earlier FTR practice in the Second Brain points to IEEE 1028 / ISO/IEC
20246 review models. Those citations were not re-verified against publisher pages in
this session, so this charter does not claim conformance to them. No external standard
is invented or paraphrased as normative here.

## 4. Roles (lightweight, single-operator context)

| Role | Responsibility | Assumption |
|---|---|---|
| Owner / moderator | Approves scope, decisions D-01..D-07, remediation start | The user who requested this FTR |
| Reviewer / recorder | Prepares evidence, records findings, maintains package | This session (AI reviewer), evidence reproducible via scripts |
| Author / implementer | Applies approved remediation and re-runs gates | Same project owner or delegate; separate commits per wave |
| Domain reviewer | Bengali wording and Islamic content accuracy | **Gap:** not assigned; plan lists human proofreading as pending |

## 5. Entry criteria

- [x] Review target is fixed at a commit (`c39fe2c`) and the repo is clean.
- [x] Plan and tracking documents exist (`tasks/plan.md`, `tasks/todo.md`).
- [x] Existing verification scripts are present and runnable with known patches.
- [x] No product files are modified during review; findings cite file:line or command output.
- [ ] A local project `AGENTS.md` exists. **Gap:** not found in the repo; only the
  global OpenCode instructions apply.

## 6. Review procedure

1. Preparation: read plan/todo/README, PWA files, JS/CSS, workflows, QA scripts.
2. Re-run the existing harness (static suite, JS syntax, browser QA, axe) with minimal
   environment fixes applied only to temporary copies (never the repo).
3. Independent checks: link/asset resolution, SW precache and font URL parity,
   sitemap coverage, EN/BN parity, sidebar/lang-switch consistency, HTML integrity,
   metadata/social/security tags, Arabic-script language tagging, release/doc markers.
4. Runtime interaction probes in headless Chrome: hub scroll, hamburger click, habit
   tracker keyboard semantics, menu ARIA state, SW registration.
5. Record findings with severity, evidence, standard, impact, proposed fix, risk.
6. Issue this package for owner decision; rework and re-review happen after approval.

Checklist categories: completeness (plan claims vs evidence), correctness (runtime,
dates, update flow), quality (consistency, maintainability, testability), standards
(WCAG 2.2 AA, WAI-ARIA 1.2, HTML, Manifest, Web Vitals readiness), no-breaking-change
compliance.

## 7. Severity definition

- **Major:** affects user-facing correctness or a WCAG AA requirement, or the
  verification baseline reports green while the defect is present.
- **Minor:** consistency, robustness, metadata, tooling, documentation, or security
  hygiene with low user impact.
- **Observation / Decision:** intentional choice or improvement opportunity needing
  owner input; not a defect.

## 8. Exit criteria

Review-complete (this pass):

- [x] All 74 pages and PWA/config files inspected by scripted or manual checks.
- [x] Every finding has evidence and a proposed fix with breaking-change risk.
- [x] Baseline pass results recorded so regressions can be detected.
- [x] No product files modified.

Remediation-complete (after owner approval):

- [ ] Approved Major findings fixed and re-verified.
- [ ] Baseline suite plus repaired harness and `ftr_audit.py` re-run: no regressions.
- [ ] Release marker bumped in `version.json`, `sw.js`, README changelog, plan/todo.
- [ ] Docs updated to reflect actual status and decisions.

## 9. No-breaking-change rules (apply to all remediation)

1. Keep all existing routes, file paths, internal anchors, and 74 HTML pages.
2. Keep localStorage keys and value shapes: `preferredLanguage`, `preferredLang`,
   `user_progress`, `habit_streaks`, `sanctuary_mode`, `theme`, `app_version`,
   `scrollPos_<pathname>`.
3. Keep PWA behavior contract: SW registered from root, precache all local pages/assets,
   network-first `version.json`, stale-while-revalidate for same-origin/fonts,
   `skipWaiting` + `controllerchange` refresh, version and cache name bumped together.
4. Keep GitHub Pages static deployment (`static.yml`) and project-subpath relative URLs;
   no server-side features, no build step unless explicitly approved.
5. Do not rewrite EN/BN content meaning or Bengali wording; no bulk content edits.
6. Preserve current accessibility wins: contrast tokens, visible focus, 44px targets
   (24px accepted dense tracker matrix), axe 148 runs 0 violations, heading order 0,
   370-load overflow 0.
7. Each remediation commit bumps the release marker via `update-version.ps1` before
   push and updates the changelog.
