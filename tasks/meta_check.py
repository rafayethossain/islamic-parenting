"""SEO / meta consistency check for all HTML pages.

Checks:
- <title> present and non-empty
- meta description present and non-empty
- meta theme-color matches the current brand token (#412F6B royal lavender)
- no duplicate <title> across pages

Run: python tasks/meta_check.py
"""

import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {'.git', 'node_modules', 'tasks'}
THEME = '#412F6B'

issues = []
titles = defaultdict(list)


def main():
    pages = [p for p in sorted(ROOT.rglob('*.html')) if not any(x in SKIP for x in p.parts)]
    for p in pages:
        rel = p.relative_to(ROOT).as_posix()
        s = p.read_text(encoding='utf-8', errors='ignore')

        t = re.search(r'<title>(.*?)</title>', s, re.I | re.S)
        if not t or not t.group(1).strip():
            issues.append((rel, 'missing/empty <title>'))
        else:
            titles[t.group(1).strip()].append(rel)

        d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s, re.I)
        if not d or not d.group(1).strip():
            issues.append((rel, 'missing/empty meta description'))

        tc = re.search(r'<meta\s+name="theme-color"\s+content="([^"]*)"', s, re.I)
        if not tc:
            issues.append((rel, f'missing meta theme-color (expected {THEME})'))
        elif tc.group(1).strip().lower() != THEME.lower():
            issues.append((rel, f'theme-color {tc.group(1)} != {THEME}'))

    for title, where in titles.items():
        if len(where) > 1:
            # cross-language duplicate titles are a real SEO smell; report them
            issues.append((', '.join(where), f'duplicate <title>: {title[:60]}'))

    print(f'Checked {len(pages)} pages; {len(issues)} issue(s)')
    for rel, msg in issues:
        print(f'  {rel}: {msg}')
    return 1 if issues else 0


if __name__ == '__main__':
    raise SystemExit(main())
