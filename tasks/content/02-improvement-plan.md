# Content Improvement Plan

Date: 2026-12-22. Owner: Rafayet Hossain. Base: `1.0.26 / jannah-toolkit-v31` (working tree).
Charter: `00-charter.md`. Evidence: `inventory.json` (74 pages, 52,608 words, 1,261 Arabic runs).

## SMART statement

- **Specific:** improve all 74 bilingual pages across five workstreams: authenticity, Bengali readability, English readability, completeness/connection, personalization.
- **Measurable:** acceptance metrics per workstream (below).
- **Achievable:** all edits are text-level and verified by the existing suites. Islamic authenticity edits are gated by a human reviewer.
- **Relevant:** the site's purpose is trustworthy Islamic parenting guidance; unclear or unverifiable content undermines it.
- **Time-bound:** the owner has not approved dates, so work is organized in batches, not deadlines. Each batch ends with gates and a status entry.

## Measured starting point (2026-12-22)

| Signal | Now | Target |
|---|---|---|
| Qur'an-style references `(x:y)` | 1 | every Qur'anic passage referenced or marked To verify |
| Pages with hadith hints | 37 | 100% verified or marked To verify |
| Arabic runs | 1,261 | 0 edited; 100% classified |
| Longest avg sentence (EN) | 16.8 words (`en/parenting/chapter-02.html`) | ≤ 20 words on every page |
| Sentences > 25 words | 30 on one page (`en/parenting/chapter-02.html`) | ≤ 2 per page |
| Em/en dashes (top page) | 19 (`en/parenting/chapter-02.html`) | ≤ 2 per page in prose |
| Orphan pages | 1 (`bn/siyam/template-siyam.html`) | 0 (or owner-approved exclusion) |
| BN pages with no EN counterpart | 3 (`bn/salat/module-10`, `bn/siyam/module-10`, `bn/siyam/template-siyam`) | owner decision recorded |

## Workstreams

### W1 Authenticity (P0)

Build `tasks/islamic_ref_check.py`: extract Arabic runs, fetch the Qur'an text once from the quran.com API, normalized-match each run, and write `tasks/content/islamic_ref_report.json` with a class per run (referenced / matched / ambiguous / not-quran). Apply only unambiguous references after review; everything else is queued.

**Acceptance:** every Arabic run classified; no unverified reference written into a page; reviewer gate signed for applied changes.

### W2 Bengali readability (P1)

Rewrite BN prose against `04-bengali-style-guide.md`, worst pages first, then all BN pages. Preserve meaning, headings, IDs and Arabic.

**Acceptance:** avg sentence ≤ 20 words, 0 em dashes in edited prose, 0 AI-tell phrases, `bn_typo_scan.py` 0, `static_qa.py` 74/74.

### W3 English readability and humanizing (P1)

Apply the humanizer and copy-editing sweeps to EN pages, worst first.

**Acceptance:** no not-X-but-Y reveals, no dash rhythm, no forced triads, no one-line closers; meaning unchanged (diff review).

### W4 Completeness and connection (P2)

Close content gaps: orphan template page, BN-only pages, missing cross-links between related modules, duplicated shared blocks (Tajwid key) documented as components, placeholder residue.

**Acceptance:** 0 orphans (or owner decision), every module reachable both ways, placeholders 0 or documented.

### W5 Personalization (P3)

Define personalization slots (author note, why this project, local examples) and collect the owner's real words. No invented anecdotes.

**Acceptance:** owner-provided content inserted verbatim or with approved edits.

## Module-by-topic matrix

| Module | Authenticity | Bengali readability | English readability | Completeness | Connection | Personalization |
|---|---|---|---|---|---|---|
| Parenting EN (12) | refs audit | n/a | B3 | chapter set complete | cross-links | slots |
| Parenting BN (12) | refs audit | B2 | n/a | parity with EN | cross-links | slots |
| Salat EN (10) | refs audit | n/a | B3 | Tajwid key shared | prev/next | slots |
| Salat BN (11) | refs audit | B2 | n/a | BN module-10 (no EN twin) | prev/next | slots |
| Siyam EN (12) | refs audit | n/a | B3 | no module-10 | cross-links | slots |
| Siyam BN (15) | refs audit | B2 | n/a | BN module-10 + template | cross-links | slots |
| Hubs/root (3) | n/a | B2 | B3 | manifest/meta done | hub links | author note |

## Batches

| Batch | Scope | Depends on | Gate |
|---|---|---|---|
| B1 | Reference checker + classification report | quran.com API | reviewer signs applied refs |
| B2 | BN readability: Parenting BN chapters | B1 report read | BN proofreading sign-off |
| B3 | EN humanize: `en/parenting/chapter-02.html`, `index.html`, `chapter-06.html` | none | automated suite |
| B4 | Completeness/connection decisions and edits | owner decision on template + BN-only pages | owner |
| B5 | Personalization slots | owner input | owner |
| B6 | Final QA + release notes | all above | full gate |

Batches are executed one at a time; each ends with the technical gate (static suite, `ftr_audit.py --strict`, browser QA on changed pages, axe) and a tracker update.

## Risks

| Risk | Mitigation |
|---|---|
| Editing Islamic text by mistake | Arabic is never edited; diff guards check Arabic runs before/after. |
| Wrong reference attributed | Only applied after human review; matching is assist-only. |
| Bengali rewrite changes meaning | Side-by-side diff review and the proofreading gate. |
| Bilingual drift | Every BN edit has its EN counterpart in the same batch or is documented BN-only. |
| Breaking the PWA | Content-only changes; full PWA QA before the release bump. |
