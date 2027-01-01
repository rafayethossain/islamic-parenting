"""Classify every Arabic passage on the site against the Qur'an text.

Read-only. Fetches the Uthmani Qur'an text once from the quran.com API (cached in
the system temp folder) and normalizes both sides (diacritics, tatweel, alef/ya
variants, honorifics) before substring matching.

Classes per Arabic run:
- referenced: a surah:ayah-style reference already sits near the passage
- match: exactly one Qur'an verse contains the run (proposal only)
- ambiguous: several verses contain it (human decides)
- not-quran: no verse contains it (hadith, dua, honorific, paraphrase)
- reference-mismatch: a nearby reference exists but does not contain the run

This is assistive evidence, not a religious ruling. A human reviewer signs off.

Run: python tasks/islamic_ref_check.py
"""
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {'.git', 'tasks', 'node_modules'}
API = 'https://api.quran.com/api/v4/quran/verses/uthmani'
CACHE = Path(os.environ.get('TEMP', '/tmp')) / 'quran_uthmani.json'
ARABIC = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+')
REF = re.compile(r'[\(\[]\s*([\d\u09e6-\u09ef]+)\s*[:：]\s*([\d\u09e6-\u09ef]+)\s*[\)\]]')
DIACRITICS = re.compile(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]')
HONORIFIC = '\ufdfa\ufdfb'


def bn_digits_to_int(s: str) -> int:
    digits = ''.join(str(ord(c) - 0x09E6) if '\u09e6' <= c <= '\u09ef' else c
                     for c in s if c.isdigit() or '\u09e6' <= c <= '\u09ef')
    return int(digits) if digits else 0


def normalize(text: str) -> str:
    text = text.replace(HONORIFIC[0], ' ').replace(HONORIFIC[1], ' ')
    text = DIACRITICS.sub('', text)
    text = re.sub(r'[أإآٱ]', 'ا', text)
    text = text.replace('ى', 'ي').replace('ئ', 'ي').replace('ؤ', 'و')
    text = re.sub(r'[^\u0600-\u06FF\u0750-\u077F]', ' ', text)
    return re.sub(r'\s+', ' ', text).strip()


def load_quran() -> list[tuple[str, str]]:
    if CACHE.exists():
        data = json.loads(CACHE.read_text(encoding='utf-8'))
    else:
        print(f'Fetching {API} ...')
        req = urllib.request.Request(API, headers={'User-Agent': 'Mozilla/5.0 (jannah-content-review)', 'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.loads(r.read().decode('utf-8'))
        CACHE.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
    verses = []
    for v in data['verses']:
        verses.append((v['verse_key'], normalize(v['text_uthmani'])))
    return verses


def visible_text(raw: str) -> str:
    import html as htmllib
    t = re.sub(r'<script\b[\s\S]*?</script>', ' ', raw, flags=re.I)
    t = re.sub(r'<style\b[\s\S]*?</style>', ' ', t, flags=re.I)
    t = re.sub(r'<[^>]+>', ' ', t)
    return re.sub(r'\s+', ' ', htmllib.unescape(t)).strip()


def main() -> int:
    verses = load_quran()
    norm_verses = [(k, n) for k, n in verses if n]
    pages = [p for p in sorted(ROOT.rglob('*.html')) if not any(x in p.parts for x in SKIP)]
    report = {'source': API, 'verses': len(verses), 'pages': {}}
    counts = {'referenced': 0, 'match': 0, 'ambiguous': 0, 'not-quran': 0, 'reference-mismatch': 0}
    for p in pages:
        rel = p.relative_to(ROOT).as_posix()
        raw = p.read_text(encoding='utf-8', errors='ignore')
        vis = visible_text(raw)
        runs = []
        for m in ARABIC.finditer(vis):
            run = m.group(0)
            norm = normalize(run)
            if len(norm.replace(' ', '')) < 6:
                continue
            context = vis[max(0, m.start() - 200):m.end() + 200]
            refs = [(bn_digits_to_int(a), bn_digits_to_int(b)) for a, b in REF.findall(context)]
            matches = [key for key, n in norm_verses if norm and norm in n]
            if len(matches) == 1:
                cls = 'match'
            elif len(matches) > 1:
                cls = 'ambiguous'
            else:
                cls = 'not-quran'
            if refs:
                keys = {f'{a}:{b}' for a, b in refs}
                if any(k in matches for k in keys):
                    cls = 'referenced'
                elif matches or any(k in {key for key, _ in verses} for k in keys):
                    cls = 'reference-mismatch' if matches else 'referenced'
            counts[cls] += 1
            runs.append({'arabic': run[:120], 'class': cls, 'matches': matches[:6],
                         'refs_nearby': [f'{a}:{b}' for a, b in refs], 'context': context[:220]})
        if runs:
            report['pages'][rel] = runs
    out = ROOT / 'tasks' / 'content' / 'islamic_ref_report.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

    total = sum(counts.values())
    print(f'Qur\'an verses loaded: {len(verses)}; Arabic runs classified: {total}')
    for k, v in counts.items():
        print(f'  {k}: {v}')
    per_page = sorted(report['pages'].items(), key=lambda kv: -sum(1 for r in kv[1] if r['class'] in ('match', 'ambiguous', 'reference-mismatch')))
    print('\nPages with the most unresolved/matched passages:')
    for rel, runs in per_page[:15]:
        m = sum(1 for r in runs if r['class'] == 'match')
        a = sum(1 for r in runs if r['class'] == 'ambiguous')
        x = sum(1 for r in runs if r['class'] == 'reference-mismatch')
        if m or a or x:
            print(f'  {rel}: match {m}, ambiguous {a}, mismatch {x}')
    print(f'\nMachine report: {out.relative_to(ROOT).as_posix()}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
