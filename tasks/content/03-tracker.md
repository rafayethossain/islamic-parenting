# Content Improvement Tracker

Updated: 2026-12-22. Status values: `todo`, `in progress`, `done`, `blocked`, `owner gate`.
Plan: `02-improvement-plan.md`. Evidence is appended per batch.

## Resume here (next session)

Done as of this commit: FTR Waves 1–3 (`1.0.26 / jannah-toolkit-v31`), the parenting module fully covered in EN+BN, the hub pages, and the Siyam index (pass 1). Gates at the last batch: `bn_typo_scan` 0, `static_qa` 74/74, Arabic guard OK, `ftr_audit.py --strict` 0.

Remaining, in order:

1. **Siyam module pages** (readability pass 1, EN first then BN): `en/siyam/module-01..09`, `bn/siyam/module-01..10`, `quick-toolkit`, `tracker`.
2. **Salat module pages: blocked on owner decision.** EN and BN are different pages in several modules (for example EN Parent Guide vs BN Essential Duas in module-08; module-09 has 8 headings in EN and 4 in BN). Name the canonical side before any rewrite.
3. **`bn/siyam/template-siyam.html`: owner decision.** It is an orphan with 21 `{{...}}` placeholders and is precached and in the sitemap: complete it, exclude it from the sitemap/precache, or delete it.
4. **Personalization (B5):** needs the owner's own words (author note, why this project, local examples). No invented anecdotes.
5. **Human gates:** Islamic content review, Bengali proofreading, real screen-reader session, real-device PWA test, live Pages verification after deploy. Sign-off table: `tasks/ftr/05-human-review-packet.md`.


## Batches

| Batch | Scope | Status | Evidence | Gate |
|---|---|---|---|---|
| B1 | Islamic reference classification (`tasks/islamic_ref_check.py`) | done (report) / owner gate | `01-reference-audit.md`, `islamic_ref_report.json` | human review of applied refs |
| B2 | BN readability: Parenting BN chapters | in progress (1/12 pages) | `bn/parenting/index.html` | BN proofreading sign-off |
| B3 | EN humanize: worst parenting pages | in progress (4 pages) | chapter-02, index, chapter-06, chapter-04 | automated suite |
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
