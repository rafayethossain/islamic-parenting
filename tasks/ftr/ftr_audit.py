#!/usr/bin/env python3
"""Portable static audit for the Islamic Parenting PWA Formal Technical Review.

Read-only. Uses only the Python standard library; calls local Node once to evaluate
the real sw.js ASSETS array (reports a finding if Node is unavailable). Reproduces
the static findings recorded in tasks/ftr/02-findings-register.md.

Run:
    python tasks/ftr/ftr_audit.py            # report only, exit 0
    python tasks/ftr/ftr_audit.py --strict   # exit 1 if any finding is open

Scope: HTML pages outside .git/tasks/node_modules, sw.js, version.json,
manifest.webmanifest, sitemap.xml, and release docs.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
SKIP = {'.git', 'tasks', 'node_modules'}
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
        'meta', 'param', 'source', 'track', 'wbr'}
ARABIC_RE = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]')

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

findings: list[tuple[str, str, str]] = []  # (id, title, detail)


def add(fid: str, title: str, detail: str) -> None:
    findings.append((fid, title, detail))


def pages() -> list[Path]:
    return [p for p in sorted(ROOT.rglob('*.html'))
            if not any(x in p.parts for x in SKIP)]


def rel(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.links: list[tuple[str, dict]] = []
        self.scripts: list[str] = []
        self.imgs: list[dict] = []
        self.ids: list[str] = []
        self.headings: list[tuple[str, str | None]] = []
        self.attrs_seen: list[tuple[str, list[tuple[str, str | None]], tuple[int, int]]] = []
        self.text: list[str] = []
        self.in_skip = False
        self.in_title = False
        self.title = ''
        self.metas: list[dict] = []
        self.tag_errors: list[str] = []
        self.dups: list[str] = []
        self.stack: list[tuple[str, tuple[int, int]]] = []
        self.lang_stack: list[bool] = []
        self.ar_unwrapped: list[str] = []
        self.in_script = False
        self.in_style = False
        self.style_blocks = 0
        self.inline_handlers: list[str] = []
        self.has_main = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        d = dict(attrs)
        self.attrs_seen.append((tag, attrs, self.getpos()))
        names = [a[0].lower() for a in attrs]
        for k, c in Counter(names).items():
            if c > 1:
                self.dups.append(f'{tag}[{k}]')
        if tag == 'a' and d.get('href') is not None:
            self.links.append((d['href'], d))
        if tag == 'link' and d.get('href'):
            self.links.append((d['href'], d))
        if tag == 'script':
            if d.get('src'):
                self.scripts.append(d['src'])
            self.in_script = True
        if tag == 'style':
            self.style_blocks += 1
            self.in_style = True
        if tag == 'img':
            self.imgs.append(d)
        if tag == 'meta':
            self.metas.append(d)
        if tag == 'main':
            self.has_main = True
        if 'id' in d:
            self.ids.append(d['id'])
        if tag in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
            self.headings.append((tag, d.get('aria-level')))
        if tag == 'title':
            self.in_title = True
        for k, v in attrs:
            if k.lower().startswith('on') and v:
                self.inline_handlers.append(f'{tag} {k}')
        if tag not in VOID:
            inherited = self.lang_stack[-1] if self.lang_stack else False
            self.lang_stack.append(inherited or (d.get('lang') or '').lower().startswith('ar'))
            self.stack.append((tag, self.getpos()))

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        d = dict(attrs)
        if tag == 'link' and d.get('href'):
            self.links.append((d['href'], d))
        if tag == 'meta':
            self.metas.append(d)

    def handle_endtag(self, tag: str) -> None:
        if tag == 'script':
            self.in_script = False
        if tag == 'style':
            self.in_style = False
        if tag == 'title':
            self.in_title = False
        if tag in VOID:
            return
        if not self.stack:
            self.tag_errors.append(f'stray </{tag}> at {self.getpos()}')
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
            self.lang_stack.pop()
            return
        names = [t for t, _ in self.stack]
        if tag in names:
            idx = len(names) - 1 - names[::-1].index(tag)
            optional = {'p', 'li', 'option', 'td', 'th', 'tr', 'thead', 'tbody'}
            for t, _ in self.stack[idx + 1:]:
                if t not in optional:
                    self.tag_errors.append(f'mismatched </{tag}> at {self.getpos()}')
                    break
            del self.stack[idx:]
            del self.lang_stack[idx:]
        else:
            self.tag_errors.append(f'unmatched </{tag}> at {self.getpos()}')

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title += data
        if self.in_script or self.in_style:
            return
        if data.strip():
            self.text.append(data)
        m = ARABIC_RE.search(data)
        if m and not any(self.lang_stack):
            snippet = ' '.join(data[max(0, m.start() - 10):m.end() + 10].split())
            self.ar_unwrapped.append(snippet[:80])


def main() -> int:
    strict = '--strict' in sys.argv
    all_pages = pages()
    parsed: dict[str, tuple[str, PageParser]] = {}
    for p in all_pages:
        s = p.read_text(encoding='utf-8', errors='ignore')
        pr = PageParser()
        pr.feed(s)
        parsed[rel(p)] = (s, pr)

    # 1. Release coherence ---------------------------------------------------
    sw = (ROOT / 'sw.js').read_text(encoding='utf-8')
    ver = json.loads((ROOT / 'version.json').read_text(encoding='utf-8'))
    cn = re.search(r"const CACHE_NAME = '([^']+)'", sw)
    cn = cn.group(1) if cn else None
    if ver.get('cache_name') != cn or not re.match(r'^\d+\.\d+\.\d+$', str(ver.get('version', ''))):
        add('release', 'version.json and sw.js release markers disagree',
            f"version.json={ver.get('version')}/{ver.get('cache_name')} sw.js={cn}")
    docs = {f: (ROOT / f).read_text(encoding='utf-8', errors='ignore')
            for f in ('README.md', 'tasks/plan.md', 'tasks/todo.md') if (ROOT / f).exists()}
    stale_docs = [f for f, t in docs.items()
                  if str(ver.get('version')) not in t or str(ver.get('cache_name')) not in t]
    if stale_docs:
        add('docs-release', 'Release docs do not mention the current release marker',
            f"{ver.get('version')} / {ver.get('cache_name')} missing in: {', '.join(stale_docs)}")

    # 2. SW precache coverage & font URLs -----------------------------------
    asset_script = re.sub(r'self\.addEventListener[\s\S]*$', '', sw)
    asset_script = re.sub(r'^const CACHE_NAME.*$', '', asset_script, flags=re.M)
    assets = []
    try:
        import subprocess
        r = subprocess.run(['node', '-e', asset_script + '\nconsole.log(JSON.stringify(ASSETS));'],
                           capture_output=True, text=True, check=True)
        assets = json.loads(r.stdout.strip())
    except Exception as exc:  # node missing or syntax drift
        add('sw-parse', 'Could not evaluate sw.js ASSETS list',
            f'{type(exc).__name__}: {str(exc)[:120]}')
    local_assets = [a for a in assets if not a.startswith('http')]
    missing_assets = []
    precached_pages = set()
    for a in local_assets:
        path = a[2:] if a.startswith('./') else a
        if path in ('', '/') or path.endswith('/'):
            path = 'index.html'
        if not (ROOT / path).exists():
            missing_assets.append(a)
        if path.endswith('.html') or path == 'index.html':
            precached_pages.add(path)
    if missing_assets:
        add('sw-missing', 'sw.js precaches files that do not exist', ', '.join(missing_assets))
    dups = [a for a, c in Counter(local_assets).items() if c > 1]
    if dups:
        add('sw-dups', 'sw.js precache list has duplicates', ', '.join(dups))
    not_precached = sorted({rel(p) for p in all_pages} - precached_pages)
    if not_precached:
        add('sw-pages', 'HTML pages not in the sw.js precache list', ', '.join(not_precached))

    page_font_urls = set()
    for r_, (s, pr) in parsed.items():
        for href, d in pr.links:
            if 'fonts.googleapis.com/css2' in href:
                page_font_urls.add(href.replace('&amp;', '&'))
    sw_font_urls = {a for a in assets if 'fonts.googleapis.com' in a}
    font_gap = sorted(page_font_urls - sw_font_urls)
    if font_gap:
        add('sw-fonts', 'Google Fonts stylesheet URLs used by pages are not precached',
            f'{len(font_gap)} of {len(page_font_urls)} unique CSS URLs missing: ' + ' | '.join(font_gap))
    if 'caches.keys' not in sw or 'delete(' not in sw:
        add('sw-cleanup', 'Service worker has no activate/cache-cleanup step',
            'old CACHE_NAME buckets are never deleted')
    if not re.search(r'cache\.put\([^)]*\)', sw) or not re.search(r'\.ok\s*\)|response\.ok|networkResponse\.ok', sw):
        add('sw-ok', 'Service worker caches responses without checking response.ok',
            'cache.put runs for any network response, including errors')

    # 3. Internal link / asset resolution -----------------------------------
    missing_refs = []
    for r_, (s, pr) in parsed.items():
        base = (ROOT / r_).parent
        targets = [h for h, _ in pr.links if h and not h.startswith(('http', 'mailto', 'tel', 'javascript:', 'data:', '#'))]
        targets += [sc for sc in pr.scripts if not sc.startswith(('http', 'data:'))]
        targets += [im['src'] for im in pr.imgs if im.get('src') and not im['src'].startswith(('http', 'data:'))]
        for t in targets:
            t = t.split('#')[0].split('?')[0]
            if t and not (base / unquote(t)).resolve().exists():
                missing_refs.append(f'{r_} -> {t}')
    if missing_refs:
        add('links', 'Broken local links/assets', '; '.join(missing_refs[:20]))

    # 4. Page metadata completeness -----------------------------------------
    no_manifest, no_theme, no_apple = [], [], []
    for r_, (s, pr) in parsed.items():
        rel_links = [(d.get('rel') or '').lower() for h, d in pr.links]
        if 'manifest' not in ' '.join(rel_links):
            no_manifest.append(r_)
        if not any(m.get('name') == 'theme-color' for m in pr.metas):
            no_theme.append(r_)
        if 'apple-touch-icon' not in ' '.join(rel_links):
            no_apple.append(r_)
    if no_manifest:
        add('meta-manifest', 'Pages missing <link rel="manifest">', f'{len(no_manifest)}: {", ".join(no_manifest[:6])} ...')
    if no_theme:
        add('meta-theme', 'Pages missing <meta name="theme-color">', f'{len(no_theme)}: {", ".join(no_theme[:6])} ...')
    if no_apple:
        add('meta-apple', 'Pages missing apple-touch-icon', f'{len(no_apple)}: {", ".join(no_apple[:6])} ...')

    # 5. Sitemap coverage ----------------------------------------------------
    sm = (ROOT / 'sitemap.xml').read_text(encoding='utf-8')
    locs = re.findall(r'<loc>(.*?)</loc>', sm)
    prefix = 'https://rafayethossain.github.io/islamic-parenting/'
    site_paths = {l.replace(prefix, '') for l in locs if l.startswith(prefix)}
    all_rel = {rel(p) for p in all_pages}
    miss_sm = sorted(all_rel - site_paths)
    if miss_sm:
        add('sitemap', 'HTML pages missing from sitemap.xml', ', '.join(miss_sm))

    # 6. HTML integrity ------------------------------------------------------
    for r_, (s, pr) in parsed.items():
        if pr.tag_errors:
            add('html-tags', 'Malformed HTML tag structure', f'{r_}: {"; ".join(pr.tag_errors[:3])}')
        if pr.dups:
            add('html-dups', 'Duplicate attributes on one element', f'{r_}: {"; ".join(pr.dups[:4])}')

    # 7. Language of parts (Arabic) ------------------------------------------
    # Every Arabic-script text run must sit inside an element with lang="ar",
    # not merely on a page that contains one somewhere (WCAG 3.1.2 AA).
    ar_unwrapped = [(r_, pr) for r_, (s, pr) in parsed.items() if pr.ar_unwrapped]
    if ar_unwrapped:
        detail = '; '.join(
            f'{r_} ({len(pr.ar_unwrapped)} run(s), e.g. "{pr.ar_unwrapped[0]}")'
            for r_, pr in ar_unwrapped[:6])
        if len(ar_unwrapped) > 6:
            detail += f'; ... {len(ar_unwrapped) - 6} more page(s)'
        add('i18n-arabic', 'Arabic-script text outside lang="ar" (WCAG 3.1.2 AA)', detail)

    # 8. Template/nav consistency -------------------------------------------
    def sidebar(s: str):
        m = re.search(r'<nav class="sidebar-nav">(.*?)</nav>', s, re.S)
        return tuple(re.findall(r'<a[^>]*href="([^"]+)"', m.group(1))) if m else None

    groups: dict[tuple[str, str], dict[tuple[str, ...] | None, list[str]]] = defaultdict(lambda: defaultdict(list))
    for r_, (s, pr) in parsed.items():
        m = re.match(r'(en|bn)/(parenting|salat|siyam)/', r_)
        if m:
            groups[(m.group(1), m.group(2))][sidebar(s)].append(r_)
    for (lang, mod), sets in sorted(groups.items()):
        if len(sets) > 1:
            desc = '; '.join(f'{len(v)} pages with {len(k) if k else 0} links ({v[0]})' for k, v in sets.items())
            add('nav-drift', f'Sidebar navigation differs inside {lang}/{mod}', desc)

    style_block_pages = [r_ for r_, (s, pr) in parsed.items() if pr.style_blocks]
    if style_block_pages:
        add('inline-style', 'Pages still contain inline <style> blocks',
            f'{len(style_block_pages)}: {", ".join(style_block_pages)}')
    inline_handlers = [f'{r_}: {", ".join(pr.inline_handlers)}' for r_, (s, pr) in parsed.items() if pr.inline_handlers]
    if inline_handlers:
        add('inline-handlers', 'Pages use inline event handler attributes', '; '.join(inline_handlers))

    # 9. Heading order (stand-in for heading_audit.py without bs4) -----------
    head_issues = []
    for r_, (s, pr) in parsed.items():
        if r_ == 'index.html':
            continue
        prev = None
        for tag, aria in pr.headings:
            lvl = int(aria) if aria and str(aria).isdigit() else int(tag[1])
            if prev is not None and lvl > prev + 1:
                head_issues.append(f'{r_}: h{prev}->h{lvl}')
            prev = lvl
        if sum(1 for t, _ in pr.headings if t == 'h1') != 1:
            head_issues.append(f'{r_}: h1 count != 1')
    if head_issues:
        add('headings', 'Heading order issues', '; '.join(head_issues[:12]))

    # 10. Manifest completeness ----------------------------------------------
    man = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
    missing_members = [k for k in ('id', 'scope', 'lang', 'dir') if not man.get(k)]
    icons_no_purpose = [ic.get('src', '?') for ic in man.get('icons', []) if not ic.get('purpose')]
    if missing_members or icons_no_purpose:
        add('manifest', 'Web App Manifest missing recommended members',
            f"missing members: {', '.join(missing_members) or '-'}; icons without purpose: {', '.join(icons_no_purpose) or '-'}")

    # 11. Security hygiene ---------------------------------------------------
    blank = [f'{r_}: {h}' for r_, (s, pr) in parsed.items() for h, d in pr.links
             if d.get('target') == '_blank' and 'noopener' not in (d.get('rel') or '').lower()
             and 'noreferrer' not in (d.get('rel') or '').lower()]
    if blank:
        add('target-blank', 'target=_blank links without rel=noopener', '; '.join(blank))
    if 'cdn.jsdelivr.net' in (ROOT / 'en/assets/js/ambient.js').read_text(encoding='utf-8'):
        amb = (ROOT / 'en/assets/js/ambient.js').read_text(encoding='utf-8')
        if 'integrity' not in amb:
            add('cdn-sri', 'Third-party CDN script loaded without Subresource Integrity',
                'en/bn ambient.js loads three@0.160.0 from jsdelivr without integrity attribute')

    # 12. QA harness reproducibility ----------------------------------------
    if (ROOT / 'tasks/heading_audit.py').exists() and 'from bs4' in (ROOT / 'tasks/heading_audit.py').read_text(encoding='utf-8'):
        add('qa-bs4', 'tasks/heading_audit.py depends on bs4 with no documented requirements file',
            'ModuleNotFoundError when BeautifulSoup is not installed')
    for f in ('tasks/browser_qa.mjs', 'tasks/axe_check.mjs'):
        fp = ROOT / f
        if fp.exists():
            m = re.search(r"const CHROME = '([^']+)'", fp.read_text(encoding='utf-8'))
            if m and not Path(m.group(1)).exists():
                add('qa-chrome', f'{f} hardcodes a Chrome path missing on this machine',
                    f'configured: {m.group(1)}; no env override / PATH fallback')

    # 13. CI workflow hygiene ------------------------------------------------
    workflows = sorted(p.name for p in (ROOT / '.github/workflows').glob('*')) if (ROOT / '.github/workflows').exists() else []
    if 'jekyll-docker.yml' in workflows:
        add('ci-jekyll', 'Unused Jekyll CI workflow present alongside static Pages deploy',
            'jekyll-docker.yml builds a Jekyll site; repo has no Jekyll config and deploys via static.yml')
    if workflows and not any(any(k in (ROOT / '.github/workflows' / w).read_text(encoding='utf-8').lower()
                                   for k in ('contrast_check', 'static_qa', 'browser_qa', 'axe_check'))
                             for w in workflows):
        add('ci-qa', 'No CI workflow runs the QA harness', f'workflows: {", ".join(workflows)}')

    # -----------------------------------------------------------------------
    print(f'FTR static audit - {len(all_pages)} HTML pages')
    print(f'Release: {ver.get("version")} / {cn}')
    print(f'Open findings: {len(findings)}')
    print('-' * 70)
    for i, (fid, title, detail) in enumerate(findings, 1):
        print(f'[{fid}] {title}')
        print(f'    {detail}')
    print('-' * 70)
    print('Report only. Use --strict to return a non-zero exit code when findings exist.')
    return 1 if (strict and findings) else 0


if __name__ == '__main__':
    raise SystemExit(main())
