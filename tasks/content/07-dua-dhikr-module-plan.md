# New Module Plan: Dua & Dhikr (দোয়া ও জিকর)

Date: 2026-12-28. Owner request: a new module teaching Qur'an- and Hadith-based daily duas
(Arabic, pronunciation, meaning), duas before/after prayer, Ramadan duas, and duas for sleep,
food and travel, plus a guide to small deeds with great reward. Same writing style as the
existing modules. Include FTR.

## SMART statement

- **Specific:** publish a bilingual Dua & Dhikr module (`duas/`) with a collection plus a
  guideline page, in the same template, voice and phrase-card format as Siyam/Salat.
- **Measurable:** every dua shows Arabic (`lang="ar" dir="rtl"`), pronunciation, meaning and a
  verified source (collection + number, or surah:ayah). `ftr_audit.py --strict` 0; axe 0;
  Arabic guard passes (no baseline Arabic lost).
- **Achievable:** text-only addition. No route, ID, storage-key or deployment change. Existing
  pages are cross-linked, not rewritten.
- **Relevant:** daily duas are currently scattered across Salat modules 07/08 and Siyam modules;
  families need one trustworthy collection.
- **Time-bound:** no owner date supplied; work proceeds in verified phases D1–D4 below.

## Structure (phases)

| Phase | Pages | Content |
|---|---|---|
| D1 | `en/duas/index.html`, `bn/duas/index.html` | Module home: how to use, daily rhythm map, core collections (morning, after prayer, Ramadan, food, travel, sleep, small deeds with great reward) |
| D2 | topic pages (EN+BN) | 01 Morning & evening adhkar · 02 Before/after prayer · 03 Ramadan duas · 04 Food, home and travel · 05 Sleep and waking · 06 Small deeds, great reward |
| D3 | integration | Hub cards (EN/BN), sitemap, SW precache, manifest unchanged, cross-links from Salat/Siyam pages |
| D4 | FTR + gates | `ftr_audit.py --strict`, static QA, browser QA, axe, keyboard QA, PWA QA; Islamic review sign-off before release |

## Authenticity workflow (from `05-islamic-content-rules.md`)

1. Reuse only duas whose references are already verified in this repo or verified this session
   against sunnah.com / quran.com (recorded in the tracker).
2. Arabic is copied exactly from a verified source page; never retyped from memory.
3. Benefit claims (counts, rewards, protection) are written only with their hadith number.
4. Anything unverified stays out of the module and in the review queue. A human Islamic
   reviewer signs D1–D4 before release; the plan stays "Not complete" until then.

Verified this session (sunnah.com, 2026-12-28):
- Sayyidul Istighfar — Sahih al-Bukhari 6306 (Book 80, Hadith 3)
- Eating etiquette ("Mention Allah's name, eat with your right hand...") — Sahih Muslim 2022a
- Travel dua — Sahih Muslim 1342 (Book 15, Hadith 479)
- Sleep and waking duas — Sahih al-Bukhari 6324 (Book 80, Hadith 21)
- 100x Tahlil and Tasbih virtues — Sahih Muslim 2691 (Book 48, Hadith 38)

Already referenced in the repo (reused verbatim, review still pending): morning knowledge dua
(Ibn Majah 925), leaving-home dua (Abu Dawud 5095), after-wudu shahada (Muslim 234), moon dua
(Tirmidhi 3451), iftar dua (Abu Dawud 2357), Qadr dua (Tirmidhi 3513), Ayatul Kursi (2:255).

## Writing style (same as existing modules)

- EN: simple warm sentences for children and parents; phrase cards with Arabic, pronunciation,
  meaning, source; short analogy; pro-tip box; no dash rhythm, no not-X-but-Y reveals.
- BN: standard Pramito Bangla, familiar loanwords, existing transliteration conventions,
  honorifics unchanged. See `04-bengali-style-guide.md`.

## Risks

| Risk | Mitigation |
|---|---|
| Wrong or weak hadith attribution | Verified-source list above; human Islamic gate before release |
| Duplicating Salat module duas inconsistently | Cross-link to Salat modules; one canonical Arabic text per dua |
| New pages break precache/sitemap | D3 updates `sw.js` ASSETS and `sitemap.xml`; strict audit must stay 0 |
| Scope creep | D1 ships the collection home first; topic pages follow in D2 |
