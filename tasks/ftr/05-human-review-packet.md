# Human Review Packet — D-06 Closure Gates

Date: 2026-12-22. Release under review: `1.0.26 / jannah-toolkit-v31` (working tree).
This packet records the machine evidence collected for the three requested D-06 gates and the
exact items a human still has to sign off. Nothing here marks a human gate as passed.

## 1. Gate summary

| Gate | Machine evidence collected | Human sign-off still required |
|---|---|---|
| Bengali / Islamic content review | Pre-pass scan: 0 U+FFFD, 0 BN pages without Bengali text, placeholders only on the documented template page, Arabic passage queue per page | Meaning/style proofreading of Bengali prose; verification of every Arabic quotation, its reference and its translation against the Qur'an and authentic Sahih hadith |
| Lighthouse | Runs on EN hub, BN hub, EN tracker (Chrome 160 headless, local server). A11y 95/95/96 → 100/100/100 after two contrast fixes | Confirm the run is representative (production HTTPS, real device class) and accept the performance numbers |
| Keyboard / screen-reader walkthrough | `tasks/keyboard_qa.mjs`: 6 key pages, Tab order, focus visibility, traps, skip link, menu Enter/Escape, tracker Enter/Space, AX-tree names → 0 issues | A real screen-reader session (NVDA / VoiceOver / TalkBack) by a person |

## 2. Bengali / Islamic content review

Machine pre-pass (`python tasks/content_review_scan.py`, full queue in
`tasks/content_review_report.json`):

- **Template placeholders:** 1 page, `bn/siyam/template-siyam.html` (21 unique `{{...}}`).
  This page is a documented template; its URL metadata was made concrete in Wave 3, the
  content placeholders were intentionally left untouched. **Owner decision needed:** keep it
  published/precached as a template, or exclude it.
- **U+FFFD replacement characters:** 0 pages.
- **BN pages whose visible text has no Bengali:** 0.
- **Arabic runs:** 1153 across the site; 866 have no formal reference marker nearby. Most are
  duas, adhkar and honorifics where a surah:ayah citation is not expected, so this is a
  review queue, not a defect list. The largest queues are `bn/salat/module-08.html` (121),
  `bn/salat/module-05.html` (90), `en/salat/module-07.html` (72), `bn/siyam/module-10.html` (55).

Reviewer checklist (human):

- [ ] Read every BN page's prose for meaning and natural Pramito Bangla style.
- [ ] For each Arabic passage: verify the Arabic text, the transliteration, the Bengali/English
      meaning, and the cited source (surah:ayah, hadith collection/book/number).
- [ ] Flag any reference that cannot be verified instead of guessing.
- [ ] Record page-level results in the sign-off table (section 5).

## 3. Lighthouse

Command: `npx lighthouse@13.9.1 <url> --chrome-flags="--headless=new --disable-gpu"` against
`http://127.0.0.1:8765` (`python -m http.server`), Chrome 160 headless.

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `en/index.html` | 73 | 95 → **100** | 100 | 100 | 1.7 s | 2.8 s | 980 ms | 0 |
| `bn/index.html` | 83 | 95 → **100** | 100 | 100 | 1.5 s | 3.1 s | 420 ms | 0 |
| `en/siyam/tracker.html` | 96 | 96 → **100** | 100 | 100 | 1.5 s | 1.5 s | 10 ms | 0.122 |

Accessibility fixes made after the first run (both verified at 100 on re-run):

- `.module-card .card-meta` had `opacity: 0.82`, pushing `#7A5A1A` below 4.5:1 → opacity removed.
- `.save-btn` used `--primary-color` / `--primary-dark`, which are **not defined** anywhere
  (pre-existing bug; white text on a transparent background) → now `--accent-green` /
  `--accent-green-soft`.

Caveats for the human reviewer:

- Google Fonts is unreachable from this environment, so font requests can hang and depress
  performance; the hub TBT is largely the Three.js ambient layer.
- Lighthouse 13 no longer has a PWA/installability category; PWA behaviour is covered by
  `tasks/pwa_qa.mjs` instead.
- These runs are local `http://`, not the deployed HTTPS site.

## 4. Keyboard / screen-reader walkthrough

`node tasks/keyboard_qa.mjs` (headless Chrome via CDP, no npm deps; report in
`tasks/keyboard_qa_report.json`):

- Pages: EN/BN hubs, one parenting chapter, one Salat module, EN/BN Siyam trackers.
- Tab order recorded up to a 120-tab cap; no hidden element focused, no duplicate focus
  entry (trap), no missing focus indicator, no unreachable focusables under the cap.
- Skip link is the first stop on every tested page and moves to `#main-content`.
- Sidebar menu at 375px: Enter opens (`aria-expanded=true`), Escape closes.
- Tracker today cell: Enter and Space toggle `aria-pressed`.
- Accessibility tree: every interactive node (button/link/checkbox/etc.) has an accessible name.

Still human (screen reader):

- [ ] NVDA + Firefox/Chrome (Windows): navigate the EN hub by landmarks, open/close the menu,
      toggle a tracker habit, save, and read the update toast.
- [ ] VoiceOver + Safari (macOS/iOS): same key pages.
- [ ] TalkBack (Android) or VoiceOver (iOS): installed-PWA launch check.
- [ ] Record reader/version, pages, and pass/fail per item.

## 5. Sign-off table

| Gate | Evidence | Signed by | Date | Result |
|---|---|---|---|---|
| Bengali proofreading | `content_review_report.json` + this packet | | | |
| Islamic content / references | `content_review_report.json` + this packet | | | |
| Lighthouse accepted | section 3 | | | |
| Screen-reader walkthrough | section 4 | | | |
| Live Pages verification | after deploy | | | |

The plan remains **Not complete** until every row has a signed result.
