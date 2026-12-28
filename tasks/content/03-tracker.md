# Content Improvement Tracker

Updated: 2026-12-22. Status values: `todo`, `in progress`, `done`, `blocked`, `owner gate`.
Plan: `02-improvement-plan.md`. Evidence is appended per batch.

## Resume here (next session)

Done as of this commit: FTR Waves 1–3 (`1.0.26 / jannah-toolkit-v31`), the parenting module fully covered in EN+BN, the hub pages, and the Siyam index (pass 1). Gates at the last batch: `bn_typo_scan` 0, `static_qa` 74/74, Arabic guard OK, `ftr_audit.py --strict` 0.

Remaining, in order:

1. **Siyam module pages:** readability pass 1 is done for modules 01–10, quick toolkit and tracker (EN+BN as applicable). Remaining Siyam work is structural: add missing EN module-10 only if the owner approves creating it, and the template-page decision below.
2. **Dua &amp; Dhikr D2:** six topic pages per language are built (morning-evening, prayer, ramadan, food-home-travel, sleep, small-deeds). Remaining: richer history per dua and the Islamic review sign-off.
2. **Salat module pages:** readability pass 1 is done for all EN/BN Salat pages. Structural rewrites remain blocked on the owner decision. EN and BN are different pages in several modules (for example EN Parent Guide vs BN Essential Duas in module-08; module-09 has 8 headings in EN and 4 in BN). Name the canonical side before any rewrite.
3. **`bn/siyam/template-siyam.html`: owner decision.** It is an orphan with 21 `{{...}}` placeholders and is precached and in the sitemap: complete it, exclude it from the sitemap/precache, or delete it.
4. **Personalization (B5):** needs the owner's own words (author note, why this project, local examples). No invented anecdotes.
5. **Human gates:** Islamic content review, Bengali proofreading, real screen-reader session, real-device PWA test, live Pages verification after deploy. Sign-off table: `tasks/ftr/05-human-review-packet.md`.


## Batches

| Batch | Scope | Status | Evidence | Gate |
|---|---|---|---|---|
| B1 | Islamic reference classification (`tasks/islamic_ref_check.py`) | done (report) / owner gate | `01-reference-audit.md`, `islamic_ref_report.json` | human review of applied refs |
| B2 | BN readability: Parenting BN chapters, then Siyam BN | in progress | parenting BN all chapters; Siyam BN modules 01, 02, 07 | BN proofreading sign-off |
| B3 | EN humanize: parenting, then Siyam and Salat | in progress | parenting EN all chapters; Siyam EN modules 01, 02, 07; Salat EN module-07 | automated suite |
| B4 | Completeness/connection (template page, BN-only pages, cross-links) | in progress: parenting chapters filled; Salat mismatches await owner | `06-bilingual-parity.md` | owner decision on Salat + template page |
| B5 | Personalization slots | todo | | owner input |
| B6 | Final QA + release notes | todo | | full gate |

## Module status

| Module | Pages | Inventory read | Authenticity | BN readability | EN readability | Connection | Notes |
|---|---|---|---|---|---|---|---|
| Parenting EN | 12 | yes | B1 | n/a | B3 | B4 | worst readability signals |
| Parenting BN | 12 | yes | B1 | B2 | n/a | B4 | shared boilerplate |
| Salat EN | 10 | yes | B1 | n/a | B3 | B4 | Tajwid key duplicated |
| Salat BN | 11 | yes | B1 | B2 | n/a | B4 | module-10 BN-only |
| Siyam EN | 12 | yes | B1 | n/a | B3 | B4 | |
| Siyam BN | 15 | yes | B1 | B2 | n/a | B4 | module-10 BN-only, template page |
| Hubs/root | 3 | yes | n/a | B2 | B3 | hub links | |

## Page log

| Date | Page | Workstream | Change | Before → after | Status |
|---|---|---|---|---|---|
| 2026-12-22 | `en/parenting/chapter-02.html` | EN readability (B3) | 26 verified prose edits: removed not-X-but-Y reveals, dash rhythm, bold decoration, repetition; fixed a broken quote in the Trust Loop; plainer words | avg sentence 16.8→15.8, em dashes 19→5, long sentences 30→27 | pass 1 done; further splitting queued |
| 2026-12-22 | `en/parenting/index.html` | EN readability (B3) | 21 verified prose edits: fixed broken question punctuation, removed dash rhythm and not-X-but-Y reveals, lowercased decorative bold, corrected a GPS precision overclaim | avg 14.4→13.8, em dashes 16→1, long sentences 17→13 | pass 1 done |
| 2026-12-22 | `bn/parenting/index.html` | BN readability (B2) | 22 verified edits: em dashes removed, sentence joins fixed, GPS overclaim corrected, `প্রফেটিক`→`নববী`, not-X-but-Y reveals removed; honorific span preserved | avg 14.4→14.0, em dashes 14→0, long sentences 11→8 | awaiting BN proofreading gate |
| 2026-12-22 | `en/parenting/chapter-06.html` | EN readability (B3) | 13 verified edits: not-X-but-Y removed, dash removed, step labels un-hyphenated, grammar fix, reader promise made precise | avg 12.2→12.6, em dashes 2→0, long sentences 2→1 | pass 1 done |
| 2026-12-22 | `en/parenting/chapter-04.html` | EN readability (B3) | 11 verified edits: heading numbering made continuous (I–VI), dashes removed, `addresssed` typo fixed, not-X-but-Y removed | avg 13.8, em dashes 7→0, long sentences 3 | pass 1 done; BN twin numbering check queued |
| 2026-12-22 | `en/parenting/chapter-03.html` | EN readability (B3) | 13 verified edits: heading numbering made continuous (I–VI), dashes removed, not-X-but-Y removed, `It is` repetition merged, attribution dashes normalized | avg 12.9→12.5, em dashes 7→0 | pass 1 done; 6 long sentences queued |
| 2026-12-22 | `en/parenting/chapter-04.html` | B4 parity fill | Added the 3 BN-only sections translated from the BN canonical page (Divine Foundation with 17:23, Prophetic Psychology: Mirroring, Mission 3 Khidmah) and renumbered to 8 sections | headings 9→12 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-01.html` | B4 parity fill | Added the 5 BN-only sections translated from BN (hook, surveillance trap, divine foundation + Muslim hadith, Seerah Ka'b ibn Malik, prophetic psychology) and Mission 3; existing VI–IX kept | words +731, headings 11→16 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-02.html` | B4 parity fill | Compared all BN sections: only Mission 3 (Stewardship Project) was missing; added it in-flow | headings 11→12 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-03.html` | B4 parity fill | Added the BN-only Prophetic Psychology section (Sabr/co-regulation) and Mission 3 ("Soft Hands" audit); renumbered to 7 sections | headings 9→12 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-05.html` | B4 parity fill | Added the BN-only Prophetic Psychology section, Mission 3 (Family Shura), the reflection paragraph and the 15-day Seerah detail; renumbered to 7 sections | headings 9→12 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-06.html` | B4 parity fill | Added the BN-only Iradah/struggle-muscle paragraphs and replaced the short psychology note with the full Ijtihad hadith version | headings unchanged (already continuous) | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-07.html` | B4 parity fill | Renumbered I–VII; added the "no guest in Allah's kingdom" paragraph, enriched the Seerah (Mus'ab, Hijrah stakes), added the contribution/Khidmah reframe and Mission 3 (steward rotation) | headings 8→9 | Islamic review queued |
| 2026-12-22 | `en/parenting/chapter-08.html` | B4 parity fill | Renumbered I–VII; added the automate-not-inspire paragraph, the Juwayriyah (RA) Seerah story and Mission 3 (40-day heart change) | headings continuous | Islamic review queued |
| 2026-12-22 | `en/parenting/toolkit.html` | B4 parity fill | Added the 56 missing micro-missions (7 per pillar) translated from BN so the page delivers its promised 80; EN-only Part 4 kept | missions 24→80 | Islamic review queued |
| 2026-12-22 | `bn/parenting/chapter-02.html` | BN readability (B2) | 10 verified edits + `ধরণের`→`ধরনের` typo fix: dashes removed, `প্রফেটিক`→`নববী`, not-X-but-Y removed | avg 14.0→13.9, em dashes 8→2 | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-07.html` | BN readability (B2) | 6 verified edits: dashes removed, attribution dashes → parentheses, `প্রফেটিক`→`নববী` | em dashes 14→9 (remainder queued) | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-08.html` | BN readability (B2) | 8 verified edits: dashes removed, attribution format, `প্রফেটিক`→`নববী`, `ধরণের`→`ধরনের`, not-X-but-Y removed | avg 11.9→11.8, em dashes 13→7 (remainder queued) | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-01.html` | BN readability (B2) | 2 verified edits: `প্রফেটিক`→`নববী`, dash removed | em dashes 2→1 | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-03.html` | BN readability (B2) | 3 verified edits: dash pair removed, `বরং` removed, `প্রফেটিক`→`নববী` | em dashes 6→4 | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-04.html` | BN readability (B2) | 3 verified edits: dashes removed, `প্রফেটিক`→`নববী` | em dashes 9→7 | awaiting BN proofreading gate |
| 2026-12-22 | `bn/parenting/chapter-05.html` | BN readability (B2) | 3 verified edits: dashes removed, one repetition trimmed | em dashes 5→3 | awaiting BN proofreading gate |
| 2026-12-22 | `en/parenting/chapter-01.html` | EN readability (B3) | 4 verified edits: dash pair → parentheses, not-X-but-Y rewritten, repeated opener dropped | em dashes 3→0 | pass 1 done |
| 2026-12-22 | `en/parenting/chapter-05.html` | EN readability (B3) | 3 verified edits: opener dropped, staged opener + contrast rewritten, awkward word replaced | em dashes 1 | pass 1 done |
| 2026-12-22 | `bn/parenting/chapter-06.html` | BN readability (B2) | 6 verified edits: dash removed, Tirmidhi format, `প্রফেটিক`→`নববী`, 2 `**markdown**` residues → `<strong>` | dashes reduced | awaiting BN proofreading gate |
| 2026-12-22 | `en/parenting/chapter-07.html` | EN readability (B3) | 3 verified edits: attribution dash → parentheses, 2 dashes → colons | em dashes → 0 | pass 1 done |
| 2026-12-22 | `en/parenting/chapter-08.html` | EN readability (B3) | 3 verified edits: attribution format, 2 dashes → colons | em dashes → 0 | pass 1 done |
| 2026-12-22 | `bn/parenting/chapter-06.html`, `chapter-07.html` | BN residue | 4 edits: the last 3 `**markdown**` residues → `<strong>`, one inline `প্রফেটিক`→`নববী` | markdown residue 0 | awaiting BN proofreading gate |
| 2026-12-22 | `en/parenting/troubleshooting.html` | EN readability (B3) | 3 verified edits: hyper-connected cliché removed, 2 dashes → comma/colon | dashes reduced | pass 1 done |
| 2026-12-22 | `bn/parenting/troubleshooting.html` | BN readability (B2) | 3 verified edits: dash removed, redundant `থিওরি/তত্ত্ব` fixed, grammar corrected | dashes reduced | awaiting BN proofreading gate |
| 2026-12-22 | `en/parenting/conclusion.html` | EN readability (B3) | 5 verified edits: not-X-but-Y rewritten, citation format, secular-age opener, 2 dashes removed | dashes reduced | pass 1 done |
| 2026-12-22 | `bn/parenting/conclusion.html` | BN readability (B2) | 5 verified edits: not-X-but-Y rewritten, citation formats, opener trimmed, `প্রফেটিক`→`নববী` | dashes reduced | awaiting BN proofreading gate |
| 2026-12-22 | `en/siyam/index.html` | EN readability (B3) | 1 verified edit: not-X-but-Y rewritten | tells reduced | pass 1 done |
| 2026-12-22 | `bn/siyam/index.html` | BN readability (B2) | 6 verified edits: not-X-but-Y rewritten, `প্রোকৌশল`→`বিশেষ পরামর্শ`, spelling fixes (`রূপালি`, `সোনালি`, `দিই`, `দেন`) | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-01.html` | EN readability (B3) | 2 verified edits + `(pbuh)`→ﷺ span (x1 explicit + x2 global): lowercase typo fixed, source format | pass 1 done | Islamic queue |
| 2026-12-28 | `bn/siyam/module-01.html` | BN readability (B2) | 2 verified edits: dash→comma, `উদ্দাম`→`দয়ালু` | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-02.html` | EN readability (B3) | 2 verified edits: not-X-but-Y rewritten, dash→colon | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-02.html` | BN readability (B2) | 1 verified edit: `জান্নাত একটি`→`জান্নাতে একটি` | grammar fixed | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-07.html` | EN readability + parity fill (B3/B4) | Added BN Aisha (RA) context; source format fixed; `(pbuh)`→ﷺ span | pass 1 done | Islamic review queued |
| 2026-12-28 | `bn/siyam/module-07.html` | BN readability (B2) | 1 verified edit: source dash→comma | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/salat/module-07.html` | EN readability (B3) | 2 verified edits: dashes→colons in quoted speech | punctuation fixed | Islamic queue (benefit claims) |
| 2026-12-28 | `en/siyam/module-03.html` | EN readability (B3) | 2 verified edits: not-X-but-Y rewritten (x2 in concept lines) | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-03.html` | BN readability (B2) | 2 verified edits: not-X-but-Y rewritten (x2, parallel to EN) | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/salat/index.html` | EN readability (B3) | 4 verified edits: not-X-but-Y rewritten, punctuation, filler removed | tells reduced | pass 1 done |
| 2026-12-28 | `en/salat/module-03.html` | EN readability (B3) | 4 verified edits: not-X-but-Y rewritten, dashes removed, `(PBUH)`→ﷺ span (x3 total incl. meaning line) | tells reduced | Arabic-split defect queued |
| 2026-12-28 | `en/siyam/module-04.html` | EN readability (B3) | 4 verified edits: not-X-but-Y rewritten, `(pbuh)`→ﷺ span, 2 source formats | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-04.html` | BN readability (B2) | 3 verified edits: not-X-but-Y rewritten, 2 source formats | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-06.html` | EN readability (B3) | 1 verified edit + `(pbuh)`→ﷺ span x2: not-X-but-Y rewritten | tells reduced | Arabic-split defect queued |
| 2026-12-28 | `en/siyam/module-05.html` | EN readability (B3) | 1 verified edit + `(pbuh)`→ﷺ span x2 | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-05.html` | BN readability (B2) | 1 verified edit | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-08.html` | EN readability (B3) | 1 verified edit: not-X-but-Y rewritten | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-08.html` | BN readability (B2) | 2 verified edits: not-X-but-Y rewritten, plainer phrase | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/module-09.html` | EN readability (B3) | 2 verified edits: not-X-but-Y rewritten, `Absolutely!`→`Yes.` | tells reduced | pass 1 done |
| 2026-12-28 | `bn/siyam/module-09.html` | BN readability (B2) | 2 verified edits: not-X-but-Y rewritten, `অবশ্যই!`→`হ্যাঁ।` | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `bn/salat/index.html` | BN readability (B2) | 3 verified edits: `প্রোকৌশল`→`বিশেষ পরামর্শ`, typo `জান জানো` fixed, `আসুন` filler removed | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/salat/module-01.html` | EN readability (B3) | 1 verified edit + `(PBUH)`→ﷺ span x3 | punctuation fixed | pass 1 done |
| 2026-12-28 | `bn/salat/module-01.html` | BN readability (B2) | 1 verified edit + `প্রোকৌশল`→`বিশেষ পরামর্শ` x2 | tells reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/salat/module-02.html` | EN readability (B3) | 2 verified edits + `(PBUH)`→ﷺ span x2 | punctuation fixed | Arabic-split defect queued |
| 2026-12-28 | `bn/salat/module-02.html` | BN readability (B2) | 3 verified edits: `অবশ্যই না!` removed, `প্রোকৌশল`→`বিশেষ পরামর্শ`, dash→colon | tells reduced | awaiting BN proofreading gate; BN-only response table + after-adhan dua noted for parity |
| 2026-12-28 | `en/salat/module-04.html` | EN readability (B3) | 3 verified edits: dashes→colons in quoted speech | punctuation fixed | pass 1 done |
| 2026-12-28 | `bn/salat/module-04.html` | BN readability (B2) | 2 verified edits: `প্রোকৌশল`→`বিশেষ পরামর্শ`, dash→colon | tells reduced | Arabic-split defect queued (Fatiha line) |
| 2026-12-28 | `en/salat/module-05.html` | EN readability (B3) | 1 verified edit + `(PBUH)`→ﷺ span x3 | punctuation fixed | Islamic queue (benefit claims) |
| 2026-12-28 | `bn/salat/module-05.html` | BN readability (B2) | Read; prose already clear; Arabic Durood split defect queued | no prose edit | awaiting BN proofreading gate |
| 2026-12-28 | `en/salat/module-06.html` | EN readability (B3) | `(PBUH)`→ﷺ span x1 | consistency | pass 1 done; surah set differs from BN |
| 2026-12-28 | `bn/salat/module-06.html` | BN readability (B2) | Read; Arabic Fatiha split defect queued; surah set (Fil/Quraysh/Ma'un/Kawthar) differs from EN | no prose edit | awaiting BN proofreading + Islamic review |
| 2026-12-28 | `en/salat/module-08.html` | EN readability (B3) | `(PBUH)`→ﷺ span x2 | consistency | pass 1 done; page differs from BN twin |
| 2026-12-28 | `bn/salat/module-08.html` | BN readability (B2) | Read; Arabic Shahada split defect queued | no prose edit | awaiting BN proofreading + Islamic review |
| 2026-12-28 | `en/salat/module-09.html` | EN readability (B3) | 5 verified edits: dashes→colons, capitalization | punctuation fixed | pass 1 done |
| 2026-12-28 | `bn/salat/module-09.html` | BN readability (B2) | 4 verified edits: lesson numbers ৮.x→৯.x corrected, not-X-but-Y rewritten | numbering fixed | awaiting BN proofreading gate |
| 2026-12-28 | `bn/salat/module-07.html` | BN readability (B2) | Read; Arabic split defects queued (As-Samad, Al-Falaq x3, Al-Khannas) | no prose edit | awaiting BN proofreading + Islamic review |
| 2026-12-28 | `bn/salat/module-10.html` | BN readability (B2) | 6 verified edits: dashes→colons in quoted speech (x4), pronoun typo `ও`→`সে`, `ক্বিয়াস`→`কিয়াম` | punctuation/typos fixed | awaiting BN proofreading gate |
| 2026-12-28 | `en/assets/css/style.css`, `bn/assets/css/style.css`, `en/assets/js/main.js`, `bn/assets/js/main.js` | Toast a11y fix | Fixed high-contrast toast/button colors, 44px button, labelled landmark role (found by axe/browser QA) | release 1.0.29/v34 | axe re-run 150/0 |
| 2026-12-28 | `en/duas/index.html`, `bn/duas/index.html` | New module D1 (B4) | New bilingual Dua &amp; Dhikr home: morning, after-prayer (incl. Ayatul Kursi card), Ramadan (moon/Iftar/Qadr cards copied inline, no cross-module links), food, travel, sleep and small-deeds-great-reward collections with verified sources (plan: `07-dua-dhikr-module-plan.md`) | 76 pages total | Islamic review gate before release |
| 2026-12-28 | `en/duas/*.html`, `bn/duas/*.html` (12 topic pages) | New module D2 (B4) | Six submodules per language generated from the verified index cards with short verified context (morning-evening, prayer, ramadan, food-home-travel, sleep, small-deeds); inline navigation only | 88 pages total | Islamic review gate |
| 2026-12-28 | `tasks/ftr/08-delta-review-2026-12-28.md` | Delta FTR | Review of content programme since 1.0.26: gates evidence, D-FTR-01 Arabic-split defect, toast fix verified, deferred owner/human gates | — | pending browser/axe rerun |
| 2026-12-28 | `en/parenting/chapter-02.html` | EN readability pass 2 (B3) | 5 verified long-sentence splits (GPS, policeman lesson, self-governance, surveillance paradox, Tarbiyah goal) | avg sentence and >25w count reduced | pass 2 done |
| 2026-12-28 | `bn/parenting/chapter-02.html` | BN readability pass 2 (B2) | 3 verified long-sentence splits (GPS, digital age, Hijrah deposit) | long sentences reduced | awaiting BN proofreading gate |
| 2026-12-28 | `en/parenting/index.html` | EN readability pass 2 (B3) | 1 verified long-sentence split (manager/gardener) | readability improved | pass 2 done |
| 2026-12-28 | `bn/siyam/module-10.html` | BN readability (B2) | 1 verified edit: redundant `ব্যস্ত ও কর্মব্যস্ত`→`ব্যস্ত` | repetition removed | Arabic-split defect queued |
| 2026-12-28 | `en/siyam/quick-toolkit.html` | EN readability (B3) | 1 verified edit: awkward opener made plainer | clarity improved | pass 1 done |
| 2026-12-28 | `bn/siyam/quick-toolkit.html` | BN readability (B2) | 1 verified edit: `চাক্ষুষভাবে`→`এক নজরে` | clarity improved | awaiting BN proofreading gate |
| 2026-12-28 | `en/siyam/tracker.html`, `bn/siyam/tracker.html` | review (B2/B3) | Read; already clear and parallel; no prose edit needed | — | no change |


## Islamic review queue (from B1 and page edits)

| Page | Item | Issue | Status |
|---|---|---|---|
| `en/parenting/chapter-02.html` | `"Indeed, Allah commands you to render trusts..."` Quran 4:58 | English only (no Arabic), reference format to confirm | To verify |
| `en/parenting/chapter-02.html` | `"Indeed, We offered the Trust..."` Quran 33:72 | English only (no Arabic), reference format to confirm | To verify |
| `en/parenting/chapter-02.html` | `"There is no faith for the one who has no Amanah..."` — Ahmad | Musnad attribution needs book/number | To verify |
| `en/parenting/chapter-02.html` | `"When he is entrusted, he betrays."` (Bukhari) | Hadith reference needs collection/book/number | To verify |
| `en/parenting/chapter-02.html` | Milkmaid story with Umar (RA) | Attribution and source need review | To verify |
| `en/parenting/chapter-02.html` | "The Amanah of the Five" | Hadith (Tirmidhi?) reference missing | To verify |
| `en/parenting/index.html` | Quran 66:6 quoted in English | No Arabic text; reference format to confirm | To verify |
| `en/parenting/index.html` | "Each of you is a shepherd..." | Sahih Bukhari without book/number | To verify |
| `en/parenting/index.html` | "Truly, in the body there is a morsel..." | Sahih Bukhari without book/number | To verify |
| `en/parenting/chapter-01.html` | "Truthfulness leads to righteousness..." (Sahih Muslim) | Translated from BN; reference needs book/number | To verify |
| `en/parenting/chapter-01.html` | Ka'b ibn Malik repentance verses | Qur'an verses cited generically (no surah:ayah) | To verify |
| `en/parenting/chapter-04.html` | Translated BN sections (Divine Foundation, Mirroring) | New English renderings; 17:23 reference carried from BN | To verify |
| `en/parenting/chapter-03.html` | Gentleness hadith attribution | EN says "(Sahih Muslim)", BN says "সহীহ বুখারী ও মুসলিম"; which is correct? | To verify |
| `en/parenting/chapter-03.html` | Translated BN sections (Sabr/co-regulation) | New English renderings from BN | To verify |
| `en/parenting/chapter-05.html` | "A moment of reflection is worth more than sixty years of worship" | Unsourced claim carried from BN | To verify |
| `en/parenting/chapter-05.html` | Zaid ibn Thabit learned languages "in fifteen days" | Narration needs a source | To verify |
| `en/siyam/module-07.html` | Aisha (RA) asked what to say on Laylatul Qadr | Added from BN; hadith reference not stated on page | To verify |
| `en/salat/module-07.html` | Benefit claims: fingers testify; Ayatul Kursi angel guard; leaving-home angels guard; eight gates after wudu; Sayyidul Istighfar and Paradise if one dies that day | No references on page | To verify |
| `en/salat/module-03.html` | Wudu dua Arabic split by an intruding Bengali letter (মুহাম্ম + দ + ًا) | Arabic text corruption; needs Islamic review before any repair | To verify |
| `en/salat/module-03.html` | "Purity is half of faith"; mistakes washed away; Prophet recognizing believers by wudu glow | Hadith/benefit claims without references on page | To verify |
| `en/siyam/module-06.html`, `bn/siyam/module-06.html` | Generosity hadith Arabic split by Bengali `(সা.)` between fragments | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/siyam/module-10.html` | Shahada Arabic split twice by Bengali `িক` between fragments | Arabic text corruption; needs Islamic review before any repair | To verify |
| `en/salat/module-02.html` | Hawqala Arabic split by Bengali `া` between fragments | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/salat/module-04.html` | Fatiha line 3 starts with Bengali `ম` before the Arabic span | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/salat/module-05.html` | Durood Ibrahim Arabic split by Bengali `দ` (আলি মুহাম্ম + দ + ং) | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/salat/module-06.html` | Fatiha verse 4 Arabic split twice by Bengali `ন` | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/salat/module-08.html` | Shahada Arabic split by Bengali `দ` (মুহাম্ম + দ + ًا) | Arabic text corruption; needs Islamic review before any repair | To verify |
| `bn/salat/module-07.html` | Arabic split by Bengali letters: `ম` in As-Samad, `ম` x3 in Al-Falaq, `খ` in Al-Khannas | Arabic text corruption; needs Islamic review before any repair | To verify |
| `en/salat/module-05.html` | Tashahhud/Durood/Salam benefit claims (angels writing deeds, etc.) | Several benefit statements without references | To verify |
| `en/parenting/chapter-07.html` | Shepherd hadith | EN says "(Sahih Bukhari)", BN says "(সহীহ বুখারী ও মুসলিম)" | To verify |
| `en/parenting/chapter-07.html` | Thorn-removal hadith | EN paraphrases without a reference; BN cites Sahih Bukhari | To verify |
| `bn/siyam/template-siyam.html` | 21 `{{...}}` placeholders | Template residue; orphan page | Owner decision |

## Owner gates (sign-off)

| Gate | Reviewer | Scope | Date | Result |
|---|---|---|---|---|
| Islamic content | | applied reference/translation edits | | |
| Bengali proofreading | | BN prose batches | | |
| Completeness decisions | Owner | template page, BN-only pages | | |
| Personalization | Owner | provided voice/story slots | | |
| Release bump | Owner | final release | | |
