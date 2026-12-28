# Delta FTR Review — Content Programme & Dua Module (2026-12-28)

Scope: changes since `1.0.26 / jannah-toolkit-v31` — content pass 1 (parenting parity fills,
Siyam/Salat readability), update-toast accessibility fix, and the new bilingual Dua & Dhikr
module (`duas/`, 88 pages total at `1.0.30 / jannah-toolkit-v35`).
Method: read-only review of the working tree against `tasks/ftr/02-findings-register.md`
standards, plus the automated gate suite. No product code changed for this review.

## Gate evidence

| Gate | Result (this review) |
|---|---|
| `ftr_audit.py --strict` | 0 findings (88 pages) |
| `static_qa.py` | 88/88, no issues |
| `meta_check.py` | 88 pages, 0 issues |
| `bn_typo_scan.py` | 0 findings |
| `heading_audit.py` | 88 pages, 0 issues |
| `arabic_guard.py` | OK (baseline Arabic runs preserved) |
| JS syntax (sw/main/ambient) | pass |
| Browser QA / axe / keyboard | rerun in progress for 88 pages at review time; previous runs: browser 380 loads 0 issues, axe 154 runs 0 violations, keyboard 6 pages 0 issues |

## Findings

### D-FTR-01 (Major, deferred to human gate) — Arabic text split by Bengali letters
Several pages insert Bengali characters inside Arabic words (EN Salat 03 wudu dua, BN Salat
04 Fatiha, BN Salat 05 Durood, BN Salat 06 Fatiha, BN Salat 07 three surahs, BN Salat 08
Shahada, BN Siyam 06 generosity hadith, EN/BN Siyam 06, BN Siyam 10 Shahada).
Evidence: full list in `tasks/content/03-tracker.md` (Islamic review queue).
Risk: corrupted Qur'an/hadith text reaches readers. Fix requires Islamic review of the
intended wording; not auto-edited under the no-edit-Arabic rule.

### D-FTR-02 (Minor, fixed) — Update toast failed contrast, size and landmark checks
Found by axe/browser QA when the toast appeared: white on light green/gold (1.97/1.66),
31px button, no landmark. Fixed in `1.0.29` (fixed colors, 44px button, labelled region).
Re-verified: axe 154 runs 0 violations.

### D-FTR-03 (Minor, accepted) — EN/BN Salat twins are different pages
Modules 06–09 differ in content between languages (different surah sets, parenting vs duas).
Readability editing proceeded per page; structural unification needs an owner canonical-side
decision (recorded in the tracker). Not a release blocker for content correctness per page.

### D-FTR-04 (Observation) — New Dua module duplicates dua cards across index and topics
By design (module home collects, topic pages deepen). Arabic texts were copied verbatim from
verified sources / existing pages, so duplication carries no new text risk. Islamic review
sign-off still required before calling the module complete.

### D-FTR-05 (Observation) — Reference depth varies
New module duas carry verified references (sunnah.com checked 2026-12-28: Bukhari 6306, 6324;
Muslim 1342, 2022a, 2691). Older module benefit claims (e.g., fingers testifying, angel guards)
remain in the tracker queue as **To verify**; they were not expanded.

## Deferred / owner gates (unchanged)

- Islamic content review and Bengali proofreading sign-off (`tasks/ftr/05-human-review-packet.md`)
- Salat canonical-side decision; BN Siyam template-page decision
- Personalization content from the owner
- Real screen-reader session, real-device PWA test, live Pages verification after deploy

## Verdict

No new Major code defect in the reviewed changes. The one Major item (D-FTR-01) is a
pre-existing content defect now inventoried for the Islamic review gate. Release `1.0.30`
is fit to publish as a working-tree release pending the browser/axe rerun result and the
human gates above; the overall plan remains **Not complete**.
