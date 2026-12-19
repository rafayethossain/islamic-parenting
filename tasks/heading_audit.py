"""Static heading-order audit across all HTML pages.
Flags level increases greater than +1 (WCAG 1.3.1 / axe heading-order).
Also reports h1 count and first heading level.
"""
from pathlib import Path
import re
from bs4 import BeautifulSoup

root = Path(__file__).resolve().parent.parent
skip_parts = {'.git', 'tasks', 'node_modules'}
pages = [p for p in sorted(root.rglob('*.html')) if not any(x in p.parts for x in skip_parts)]
issues = []
for p in pages:
    html = p.read_text(encoding='utf-8')
    soup = BeautifulSoup(html, 'html.parser')
    for t in soup(['script', 'style', 'template']):
        t.decompose()
    heads = soup.find_all(re.compile(r'^h[1-6]$'))
    prev = None
    for h in heads:
        lvl = int(h.get('aria-level', h.name[1]))
        if prev is not None and lvl > prev + 1:
            txt = ' '.join(h.get_text(' ', strip=True).split())[:60]
            issues.append((p.relative_to(root).as_posix(), prev, lvl, txt))
        prev = lvl
    if len(soup.find_all('h1')) != 1 and p.relative_to(root).as_posix() != 'index.html':
        issues.append((p.relative_to(root).as_posix(), 'h1-count', len(soup.find_all('h1')), ''))

print(f'pages scanned: {len(pages)}; heading issues: {len(issues)}')
for it in issues:
    print(' ', it)
