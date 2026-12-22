# Formal Technical Review (FTR) — Islamic Parenting PWA

**Status:** Initiated 2026-12-20. Desk review complete; D-01 approved; **Wave 1
executed and verified at `1.0.24 / jannah-toolkit-v29`**. Waves 2–3 remain proposed
pending owner decisions D-02–D-07.

**Review target:** baseline commit `c39fe2c` (`Release 1.0.23 / jannah-toolkit-v28`),
74 HTML pages, static bilingual PWA on GitHub Pages. Wave 1 changes are listed in
`02-findings-register.md` (Wave 1 disposition) and `03-remediation-plan.md`.

**Trigger:** the 30-day UI/UX improvement plan in `tasks/plan.md` is reported as
finished, but the plan itself still lists open items. This FTR checks completeness,
correctness, quality, and alignment with recognized web/accessibility standards
without breaking existing routes, content, data, or the PWA update flow.

## Package contents

| File | Purpose |
|---|---|
| `00-review-charter.md` | FTR plan: objective, scope, standards, roles, entry/exit criteria, checklists, no-breaking-change rules |
| `01-review-report.md` | What was reviewed, how it was verified, results against the plan's success metrics, limitations |
| `02-findings-register.md` | 18 findings with ID, severity, evidence, impact, standard reference, proposed fix, acceptance test |
| `03-remediation-plan.md` | Prioritized safe-fix waves, acceptance checks, guardrails, decisions requested |
| `ftr_audit.py` | Portable Python-stdlib static audit; evaluates `sw.js` ASSETS through local Node; reproduces the static findings (report-only by default) |

## Snapshot

| Severity | Count | Finding IDs |
|---|---|---|
| Major | 6 | FTR-01 to FTR-06 |
| Minor | 10 | FTR-07 to FTR-16 |
| Observation / Decision | 2 | FTR-17, FTR-18 |

Wave 1 disposition: **7 fixed** (FTR-01, 02, 03, 06, 11, 13, 16), **3 partly
addressed** (FTR-07, 12, 15), **8 open** for Waves 2–3 (FTR-04, 05, 08, 09, 10, 14,
17, 18). At baseline `python tasks/ftr/ftr_audit.py` reported 21 static flags; after
Wave 1 it reports 13, all in Wave 2–3 scope. Runtime findings FTR-01 to FTR-05 came
from headless-Chrome interaction probes, and FTR-06 from QA code inspection,
documented in `01-review-report.md`; Wave 1 verification added those interaction
probes to `tasks/browser_qa.mjs` and included root `index.html` in axe (150 runs,
0 violations).

**Baseline that still passes (must not regress):** static suite (`static_qa` 74/74,
`meta_check` 74/74 as written, `bn_typo_scan` 0, `contrast_check` 25/25, `smoke_test`
19/19, question-mark guard 0, JS syntax pass); axe-core 4.10.3 148 runs, 0 violations
(light + dark); headless-Chrome overflow 370 loads, 0 issues; tap-target audit 0
sub-44px controls at 375px (24px tracker matrix accepted); local links resolve 0
missing; SW precache 89 local assets, 0 missing, 0 duplicates; `version.json` and
`sw.js` cache name agree.

## Decisions requested

D-01 is answered (approved 2026-12-20); Wave 1 is complete at `1.0.24 /
jannah-toolkit-v29`. Answer decisions D-02 to D-07 in `03-remediation-plan.md`
before starting Wave 2 (PWA/i18n/metadata) or Wave 3 (consistency/CI/docs/closure).
Each wave needs its own gate run and release bump.

## Reproduce the static audit

```powershell
python tasks/ftr/ftr_audit.py            # report only, exit 0
python tasks/ftr/ftr_audit.py --strict   # exit 1 while findings are open
```

## Links used

- `tasks/plan.md`, `tasks/todo.md`, `README.md` (project baseline)
- House FTR record format: Second Brain `knowledge/global/planning-ftr-2026-12-15.md`
- Second Brain capture: `knowledge/projects/islamic-parenting/`
