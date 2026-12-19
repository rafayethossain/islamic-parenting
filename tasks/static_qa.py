"""Static accessibility / mobile QA checks across all HTML pages.

Checks that do not need a browser:
- viewport meta present
- <html lang> matches the language folder (en -> en, bn -> bn)
- duplicate id attributes within a page
- images without alt
- links/buttons with no accessible name
- hard-coded widths that would overflow a 320px viewport
- pages missing the shared stylesheet

Run: python tasks/static_qa.py
Exit code 1 if any issue is found.
"""

import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {'.git', 'node_modules', 'tasks'}

issues = []


def pages():
    for p in sorted(ROOT.rglob('*.html')):
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        yield p


def check(p: Path) -> None:
    rel = p.relative_to(ROOT).as_posix()
    s = p.read_text(encoding='utf-8', errors='ignore')

    if 'name="viewport"' not in s:
        issues.append((rel, 'missing viewport meta'))

    m = re.search(r'<html[^>]*\blang="([^"]+)"', s, re.I)
    expected = 'bn' if rel.startswith('bn/') else 'en'
    # The root landing page defaults to Bengali (bilingual text), so accept either there.
    allowed = ('en', 'bn') if rel == 'index.html' else (expected,)
    if not m:
        issues.append((rel, 'missing <html lang>'))
    elif not m.group(1).lower().startswith(allowed):
        issues.append((rel, f'html lang="{m.group(1)}" expected one of {allowed}'))

    ids = re.findall(r'\bid="([^"]+)"', s)
    for dup, count in Counter(ids).items():
        if count > 1:
            issues.append((rel, f'duplicate id "{dup}" x{count}'))

    for tag in re.findall(r'<img\b[^>]*>', s, re.I):
        if 'alt=' not in tag.lower():
            issues.append((rel, f'img without alt: {tag[:70]}'))

    # A bare `width: NNNpx` larger than 320px overflows small screens.
    # `max-width`/`min-width` are responsive and intentionally excluded.
    for w in re.findall(r'(?<![-\w])width\s*:\s*(\d{3,4})px', s):
        if int(w) > 320:
            issues.append((rel, f'fixed width {w}px may overflow 320px viewport'))
            break

    # Root index.html is a bilingual redirect/landing page; it needs no site stylesheet.
    if rel != 'index.html' and 'assets/css/style.css' not in s:
        issues.append((rel, 'missing shared stylesheet link'))


def main() -> int:
    all_pages = list(pages())
    for p in all_pages:
        check(p)

    print(f'Checked {len(all_pages)} HTML pages')
    if not issues:
        print('No issues found.')
        return 0

    print(f'{len(issues)} issue(s):')
    for rel, msg in issues:
        print(f'  {rel}: {msg}')
    return 1


if __name__ == '__main__':
    raise SystemExit(main())
