"""Scan Bengali-content HTML pages for mechanical typography issues.

Only flags objective, mechanically verifiable problems (not editorial wording):
- space before danda ("" preceding "।")
- double danda (।।)
- runs of 2+ literal question marks or U+FFFD replacement chars

Run: python tasks/bn_typo_scan.py
Exit code 1 if anything is found.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


BLOCK = re.compile(
    r'</?(?:p|div|section|article|header|footer|main|nav|aside|h[1-6]|li|ul|ol|tr|td|th|br|hr|table|figure|figcaption|blockquote)\b[^>]*>',
    re.I,
)


def visible_text(html):
    html = re.sub(r'<(script|style)\b[^>]*>.*?</\1>', ' ', html, flags=re.I | re.S)
    html = BLOCK.sub(' ', html)
    html = re.sub(r'<[^>]+>', '', html)
    return html


def scan_text(text):
    found = []
    for m in re.finditer(r'\s।', text):
        found.append(('space before danda', text[max(0, m.start() - 25):m.start() + 10].strip()))
    for m in re.finditer(r'।\s*।', text):
        found.append(('double danda', text[max(0, m.start() - 25):m.start() + 15].strip()))
    for m in re.finditer(r'\?\?+', text):
        found.append(('question-mark run', text[max(0, m.start() - 25):m.start() + 15].strip()))
    for m in re.finditer(r'\ufffd', text):
        found.append(('replacement char', text[max(0, m.start() - 25):m.start() + 10].strip()))
    return found


def main():
    findings = []
    for p in sorted((ROOT / 'bn').rglob('*.html')):
        html = p.read_text(encoding='utf-8', errors='ignore')
        rel = p.relative_to(ROOT).as_posix()
        for kind, snippet in scan_text(visible_text(html)):
            findings.append((rel, kind, snippet))

    print(f'Findings: {len(findings)}')
    for f in findings[:60]:
        print(' ', f[0], '|', f[1], '|', f[2][:70])
    return 1 if findings else 0


if __name__ == '__main__':
    raise SystemExit(main())
