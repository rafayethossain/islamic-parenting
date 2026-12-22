"""Static heading-order audit across all HTML pages.

Flags level increases greater than +1 (WCAG 1.3.1 / axe heading-order).
Also reports h1 count and first heading level.
Uses only the Python standard library so it runs without extra packages.
"""

from html.parser import HTMLParser
from pathlib import Path
import re


class HeadingParser(HTMLParser):
    IGNORED = {'script', 'style', 'template'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ignored_depth = 0
        self.current = None
        self.headings = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag in self.IGNORED:
            self.ignored_depth += 1
            return
        if self.ignored_depth:
            return
        if re.fullmatch(r'h[1-6]', tag):
            attr_map = dict(attrs)
            aria_level = attr_map.get('aria-level')
            try:
                level = int(aria_level) if aria_level else int(tag[1])
            except (TypeError, ValueError):
                level = int(tag[1])
            self.current = {'tag': tag, 'level': level, 'text': []}
            self.headings.append(self.current)

    def handle_startendtag(self, tag, attrs):
        # Void/self-closing tags do not change ignore depth.
        return

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in self.IGNORED:
            if self.ignored_depth:
                self.ignored_depth -= 1
            return
        if tag == 'h1' or re.fullmatch(r'h[1-6]', tag):
            if self.current is not None and self.current['tag'] == tag:
                self.current = None

    def handle_data(self, data):
        if self.current is not None and not self.ignored_depth:
            self.current['text'].append(data)


def parse_headings(html):
    parser = HeadingParser()
    parser.feed(html)
    parser.close()
    for heading in parser.headings:
        heading['text'] = ' '.join(''.join(heading['text']).split())
    return parser.headings


def main():
    root = Path(__file__).resolve().parent.parent
    skip_parts = {'.git', 'tasks', 'node_modules'}
    pages = [p for p in sorted(root.rglob('*.html')) if not any(x in p.parts for x in skip_parts)]
    issues = []
    for p in pages:
        rel = p.relative_to(root).as_posix()
        html = p.read_text(encoding='utf-8')
        headings = parse_headings(html)
        prev = None
        for h in headings:
            lvl = h['level']
            if prev is not None and lvl > prev + 1:
                issues.append((rel, prev, lvl, h['text'][:60]))
            prev = lvl
        h1_count = sum(1 for h in headings if h['tag'] == 'h1')
        if h1_count != 1:
            issues.append((rel, 'h1-count', h1_count, ''))

    print(f'pages scanned: {len(pages)}; heading issues: {len(issues)}')
    for it in issues:
        print(' ', it)
    return 1 if issues else 0


if __name__ == '__main__':
    raise SystemExit(main())
