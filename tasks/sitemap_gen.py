"""Regenerate sitemap.xml from the repo's HTML pages with git lastmod dates.
Preserves existing priority per URL (defaults: root 1.0, hubs 0.9, module indexes 0.8, pages 0.7).
Run: python tasks/sitemap_gen.py
"""
import re
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent.parent
BASE = 'https://rafayethossain.github.io/islamic-parenting'

old = (root / 'sitemap.xml').read_text(encoding='utf-8') if (root / 'sitemap.xml').exists() else ''
prio = {m.group(1): m.group(2) for m in re.finditer(r'<loc>' + re.escape(BASE) + r'/([^<]+)</loc>(?:<lastmod>[^<]+</lastmod>)?<priority>([^<]+)</priority>', old)}

def lastmod(rel):
    r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', rel], capture_output=True, text=True, cwd=root)
    d = r.stdout.strip()
    return d if re.fullmatch(r'\d{4}-\d{2}-\d{2}', d or '') else None

def priority(rel):
    if rel in prio:
        return prio[rel]
    if rel == 'index.html':
        return '1.0'
    if rel in ('en/index.html', 'bn/index.html'):
        return '0.9'
    if rel.endswith('/index.html'):
        return '0.8'
    return '0.7'

pages = sorted(p.relative_to(root).as_posix() for p in root.rglob('*.html') if 'tasks' not in p.parts and '.git' not in p.parts)
lines = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for rel in pages:
    lm = lastmod(rel)
    lm_xml = f'<lastmod>{lm}</lastmod>' if lm else ''
    lines.append(f'  <url><loc>{BASE}/{rel}</loc>{lm_xml}<priority>{priority(rel)}</priority></url>')
lines.append('</urlset>')
(root / 'sitemap.xml').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('sitemap written:', len(pages), 'urls')
