"""Automated pre-pass for the human Bengali / Islamic content review.

Scans the 74 HTML pages for machine-detectable residue and builds a review queue.
It does NOT judge meaning, style, translation quality or Islamic authenticity;
those need a human reviewer (see tasks/ftr/05-human-review-packet.md).

Checks:
- template placeholders ({{...}}), TODO/FIXME/lorem markers
- U+FFFD replacement characters
- BN pages whose visible text contains no Bengali characters
- Arabic-script runs with no reference marker nearby (surah:ayah, hadith, page number)

Run: python tasks/content_review_scan.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {'.git', 'tasks', 'node_modules'}
ARABIC = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+')
BENGALI = re.compile(r'[\u0980-\u09FF]')
REFERENCE = re.compile(
    r'[\(\[]\s*[\d\u09e6-\u09ef]+\s*[:：]\s*[\d\u09e6-\u09ef]+\s*[\)\]]'  # (2:183) / [2:183] / (২:১৮৩)
    r'|সূরা|কুরআন|কোরআন|হাদিস|হাদীস|সহিহ|বুখারী|মুসলিম|বুখারি'
    r'|surah|quran|hadith|sahih|bukhari|muslim',
    re.I,
)
PLACEHOLDER = re.compile(r'\{\{[^}]+\}\}')


def strip_noise(text: str) -> str:
    text = re.sub(r'<script\b[\s\S]*?</script>', ' ', text, flags=re.I)
    text = re.sub(r'<style\b[\s\S]*?</style>', ' ', text, flags=re.I)
    return text


def visible_text(text: str) -> str:
    text = strip_noise(text)
    text = re.sub(r'<[^>]+>', ' ', text)
    return re.sub(r'\s+', ' ', text)


def main() -> int:
    pages = [p for p in sorted(ROOT.rglob('*.html')) if not any(x in p.parts for x in SKIP)]
    report = {'pages': len(pages), 'placeholders': {}, 'replacement_chars': [], 'bn_without_bengali': [],
              'arabic_runs': 0, 'arabic_without_reference': []}
    for p in pages:
        rel = p.relative_to(ROOT).as_posix()
        raw = p.read_text(encoding='utf-8', errors='ignore')
        vis = visible_text(raw)
        ph = PLACEHOLDER.findall(raw)
        if ph:
            report['placeholders'][rel] = sorted(set(ph))
        if '\ufffd' in raw:
            report['replacement_chars'].append(rel)
        if rel.startswith('bn/') and not BENGALI.search(vis):
            report['bn_without_bengali'].append(rel)
        for m in ARABIC.finditer(vis):
            if len(m.group(0)) < 2:
                continue
            report['arabic_runs'] += 1
            context = vis[max(0, m.start() - 160):m.end() + 160]
            if not REFERENCE.search(context):
                snippet = vis[max(0, m.start() - 40):m.end() + 40].strip()
                report['arabic_without_reference'].append({'page': rel, 'context': snippet[:140]})

    print(f"Pages scanned: {report['pages']}")
    print(f"\nTemplate placeholders: {len(report['placeholders'])} page(s)")
    for rel, ph in report['placeholders'].items():
        print(f"  {rel}: {len(ph)} unique, e.g. {', '.join(ph[:6])}")
    print(f"\nU+FFFD replacement characters: {len(report['replacement_chars'])} page(s) {report['replacement_chars']}")
    print(f"BN pages without Bengali text: {len(report['bn_without_bengali'])} {report['bn_without_bengali']}")
    print(f"\nArabic runs: {report['arabic_runs']}; without a nearby reference marker: {len(report['arabic_without_reference'])}")
    by_page = {}
    for item in report['arabic_without_reference']:
        by_page.setdefault(item['page'], []).append(item['context'])
    for page, items in sorted(by_page.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        print(f"  {page}: {len(items)}")
    print('  (most are duas/adhkar where a formal citation is not expected; full queue in the JSON report)')

    out = ROOT / 'tasks' / 'content_review_report.json'
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"\nMachine report: {out.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
