# Islamic Content Rules (content improvement)

These rules protect the most sensitive content on the site. They follow the owner's `AGENTS.md`
and `unified-work-partner` writing reference. The final authority is a human Islamic reviewer.

## What may be edited

- Explanatory prose around a quotation (Bengali/English), if meaning is preserved.
- Labels and structure (for example, an "অর্থ" label or a reference line).
- Wrapping/tagging for accessibility (`lang="ar" dir="rtl"`), never the Arabic itself.

## What may not be edited without a human gate

- The Arabic text of any Qur'anic verse, hadith or dua. Never reword, shorten, or normalize it.
- The attributed meaning/translation of a quotation.
- A reference (surah:ayah, hadith collection/book/number) that is already present.
- Claims about the Prophet ﷺ or companions.

## Reference rules

- Qur'an: `সূরা <name> (<surah:ayah>)` or at least `(সুরা:আয়াত)`, with the exact Arabic.
- Hadith: collection + book + number, and only Sahih collections for authenticity claims
  (Sahih al-Bukhari, Sahih Muslim, and Sahih gradings from Abu Dawud/Tirmidhi/Ibn Majah/Sunan al-Nasa'i
  when explicitly stated). Say "হাসান" or "যয়িফ" only if the source grades it and the grade is verified.
- A dua or saying without a known source is not attributed to the Prophet ﷺ. Mark it **To verify**.
- Never guess a reference from a similar-sounding verse.

## Verification workflow

1. Extract every Arabic run with its page and surrounding context (`tasks/content/islamic_ref_report.json`).
2. Match the run against the Qur'an text fetched from quran.com API (primary text source, reachable 2026-12-22).
   Matching is assist-only: normalized text can match several verses.
3. Classify each run:
   - **referenced**: a reference already sits next to the passage (check its format).
   - **matched**: exactly one strong Qur'an match; propose the reference.
   - **ambiguous**: several matches; list them, human decides.
   - **not-quran**: no match (hadith, dua, honorific); queue for the hadith/dua reviewer.
4. Apply proposals only after the reviewer signs the batch.
5. Record every decision in `tasks/content/03-tracker.md`.

## Hadith verification

sunnah.com is the intended source. Reachability and API access are **To verify** in this
environment. Until a hadith is verified, its reference stays **To verify** and is not written into
the page.

## Reviewer gate

| Batch | Reviewer | Scope | Date | Signed result |
|---|---|---|---|---|
| | | | | |

No Islamic content edit is released before this table has a signed row for its batch.
