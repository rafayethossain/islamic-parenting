# FTR-12 CSP Evaluation — Islamic Parenting PWA

Date: 2026-12-20. Scope: evaluate whether a Content-Security-Policy can be shipped on the
static GitHub Pages site without breaking the no-breaking-change constraint. Read-only
evaluation; no policy is shipped in this wave.

## 1. Delivery options

| Option | Feasible on GitHub Pages? | Notes |
|---|---|---|
| HTTP response header | No | GitHub Pages does not let a repository set response headers. |
| `<meta http-equiv="Content-Security-Policy">` | Yes | Enforcing policy only. `frame-ancestors`, `report-uri`/`report-to`, and sandbox report-only behaviour are ignored in meta. |
| Report-only (`Content-Security-Policy-Report-Only`) | No | Requires a header; meta does not support report-only. Local testing only. |

## 2. Resource inventory (74 pages, scanned 2026-12-20)

| Item | Count | CSP directive affected |
|---|---|---|
| External origins referenced in HTML | `https://rafayethossain.github.io` (290 canonical/og/hreflang URLs, not fetched), `https://fonts.googleapis.com` (146), `https://fonts.gstatic.com` (73 preconnect), `https://www.linkedin.com` (2 outbound links) | `style-src`, `font-src`, `connect-src`; outbound links are not CSP-governed |
| `https://cdn.jsdelivr.net` (Three.js) | loaded from `ambient.js` at runtime | `script-src` |
| Pages with inline `<script>` blocks | 5 | `script-src` (`'unsafe-inline'` or hashes) |
| Inline `style="..."` attributes | 795 | `style-src` (`'unsafe-inline'` or `'unsafe-hashes'` + per-attribute hashes) |
| Inline event handler attributes | 0 | FTR-10 removed the last two (`onclick`). |
| Inline `<style>` blocks | 0 | FTR-10 moved all seven blocks to shared CSS. |
| `<base>`, `<form>`, `data:`, `javascript:` URLs | 0 | `base-uri`, `form-action`, `img-src` |

## 3. Draft policies

### Draft A — strict (not shippable now)

```
default-src 'self';
script-src 'self' https://cdn.jsdelivr.net 'sha256-...' (one hash per inline script);
style-src 'self' 'unsafe-hashes' 'sha256-...' (one hash per inline style attribute);
font-src 'self' https://fonts.gstatic.com;
style-src-elem 'self' https://fonts.googleapis.com;
img-src 'self';
connect-src 'self';
object-src 'none';
base-uri 'self';
form-action 'none'
```

Blocked by: 795 inline style attributes and 5 inline script blocks. `'unsafe-hashes'`
would require computing and maintaining a hash for every edited attribute, and any
content edit would break the policy. Shipping this needs a separate refactor
(remove inline styles/scripts), which is out of scope under the no-break constraint.

### Draft B — pragmatic (candidate for a later release)

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self';
connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com;
object-src 'none';
base-uri 'self';
form-action 'none'
```

Value: blocks plugin content, base-tag hijacking, form exfiltration, and script/style/
font loads from unknown origins. Cost: `'unsafe-inline'` keeps injected inline
scripts/styles executable, so the XSS protection is partial.

## 4. Recommendation

Do not ship CSP in Wave 3. Record it as a documented follow-up:

1. If the owner wants defense-in-depth now, ship Draft B in a separate release after a
   local test run (serve the site, add the meta tag, verify 0 violations across all 74
   pages in light/dark, with the tracker, update toast and offline paths exercised).
2. The meaningful path to a strict CSP is the inline-style/inline-script refactor; it
   should be a separately approved project, not part of this FTR.

## 5. Test plan (for whichever draft is later approved)

- Serve the repo locally, inject the meta tag on every page, and collect console
  `securitypolicyviolation` events while loading each page at 375px and 1440px.
- Exercise: sidebar menu, tracker checkboxes + Save, Sanctuary toggle, back-to-top,
  update toast, offline reload, hub ambient (Three.js from jsdelivr).
- Expect 0 violations; axe 0; no functional regression.
- Note: because meta CSP cannot be report-only, test with a local server header first.
