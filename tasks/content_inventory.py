"""Content inventory for the bilingual content-improvement initiative.

Read-only scan of the 74 HTML pages. Produces tasks/content/inventory.json with
per-page metrics plus cross-page analysis (internal-link graph, orphan pages,
duplicated boilerplate, EN/BN pairing, Bengali loanword frequency).

Run: python tasks/content_inventory.py
"""
import collections
import html as htmllib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {'.git', 'tasks', 'node_modules'}
ARABIC = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+')
BENGALI = re.compile(r'[\u0980-\u09FF]+')
LATIN_WORD = re.compile(r"[A-Za-z][A-Za-z'\-]+")
QURAN_REF = re.compile(r'[\(\[]\s*[\d\u09e6-\u09ef]+\s*[:：]\s*[\d\u09e6-\u09ef]+\s*[\)\]]')
HADITH_HINT = re.compile(r'বুখার[ীি]|মুসলিম শরীফ|সহিহ|হাদিস|হাদীস|তিরমিজি|আবু দাউদ|নাসাঈ|ইবনে মাজাহ|Bukhari|Sahih|Hadith|Tirmidhi|Abu Dawud|Nasa', re.I)
SENT_SPLIT = re.compile(r'[.!?।]+')

AI_TELLS_EN = ["in today's fast-paced", "it's worth noting", "not just", "not only", "moreover", "furthermore",
               "in conclusion", "testament", "pivotal", "crucial", "landscape", "tapestry", "showcase",
               "underscore", "meticulous", "vibrant", "empower", "foster", "delve", "leverage", "seamless",
               "robust", "comprehensive", "unlock", "elevate", "game-changer", "navigate the", "the journey"]
AI_TELLS_BN = ["উপরন্তু", "তদুপরি", "লক্ষণীয় যে", "এটা মনে রাখা জরুরি", "মনে রাখা জরুরি",
               "আসুন জেনে নিই", "আসুন", "চলুন", "একটি গুরুত্বপূর্ণ বিষয়", "গুরুত্বপূর্ণ যে",
               "অবশ্যই", "নিঃসন্দেহে", "শুধু নয়", "শুধুমাত্র নয়"]


def visible_text(raw: str) -> str:
    t = re.sub(r'<script\b[\s\S]*?</script>', ' ', raw, flags=re.I)
    t = re.sub(r'<style\b[\s\S]*?</style>', ' ', t, flags=re.I)
    t = re.sub(r'<[^>]+>', ' ', t)
    return re.sub(r'\s+', ' ', htmllib.unescape(t)).strip()


def main_region(raw: str) -> str:
    m = re.search(r'<main\b[\s\S]*?</main>', raw, re.I)
    return m.group(0) if m else raw


def resolve_link(from_rel: str, href: str) -> str | None:
    if href.startswith(('http', 'mailto', 'tel', '#', 'javascript', 'data:')):
        return None
    href = href.split('#')[0].split('?')[0]
    if not href:
        return None
    base = Path(from_rel).parent
    target = (base / href).as_posix()
    parts = []
    for seg in target.split('/'):
        if seg == '..':
            if parts:
                parts.pop()
        elif seg not in ('.', ''):
            parts.append(seg)
    resolved = '/'.join(parts)
    if resolved.endswith('/'):
        resolved += 'index.html'
    if '.' not in resolved.split('/')[-1]:
        resolved += '/index.html'
    return resolved


def main() -> int:
    pages = [p for p in sorted(ROOT.rglob('*.html')) if not any(x in p.parts for x in SKIP)]
    rels = [p.relative_to(ROOT).as_posix() for p in pages]
    per = {}
    inbound = collections.Counter()
    pairs = {}
    out_links = {}
    para_hashes = collections.defaultdict(list)
    bn_latin = collections.Counter()

    for p, relp in zip(pages, rels):
        raw = p.read_text(encoding='utf-8', errors='ignore')
        vis = visible_text(raw)
        main_vis = visible_text(main_region(raw))
        title_m = re.search(r'<title[^>]*>(.*?)</title>', raw, re.S | re.I)
        title = htmllib.unescape(title_m.group(1)).strip() if title_m else ''
        heads = [htmllib.unescape(m.group(2)).strip() for m in re.finditer(r'<h([123])[^>]*>(.*?)</h\1>', raw, re.S | re.I)]
        h_levels = re.findall(r'<h([123])[^>]*>', raw, re.I)
        words = vis.split()
        bn_words = BENGALI.findall(vis)
        latin = LATIN_WORD.findall(vis)
        arabic = ARABIC.findall(vis)
        sents = [s.strip() for s in SENT_SPLIT.split(main_vis) if s.strip()]
        sent_lens = [len(s.split()) for s in sents]
        links = re.findall(r'<a\b[^>]*href="([^"]+)"', raw, re.I)
        out = set()
        for href in links:
            r = resolve_link(relp, htmllib.unescape(href))
            if r:
                out.add(r)
        out_links[relp] = sorted(out)
        for t in out:
            if t in rels:
                inbound[t] += 1
        lower = vis.lower()
        tells = {t: lower.count(t) for t in AI_TELLS_EN if t in lower}
        tells_bn = {t: vis.count(t) for t in AI_TELLS_BN if t in vis}
        if relp.startswith('bn/'):
            for w in latin:
                bn_latin[w.lower()] += 1
        for para in re.split(r'\n\s*\n', htmllib.unescape(re.sub(r'<(script|style)\b[\s\S]*?</\1>', '', raw, flags=re.I))):
            plain = re.sub(r'<[^>]+>', ' ', para)
            plain = re.sub(r'\s+', ' ', plain).strip()
            if len(plain) >= 60:
                para_hashes[plain].append(relp)
        per[relp] = {
            'lang': 'bn' if relp.startswith('bn/') else ('en' if relp.startswith('en/') else 'root'),
            'title': title,
            'title_len': len(title),
            'h1': heads[0] if heads else None,
            'heading_levels': h_levels[:12],
            'words': len(words),
            'main_words': len(main_vis.split()),
            'bengali_words': len(bn_words),
            'latin_words': len(latin),
            'arabic_runs': len(arabic),
            'arabic_unique': len(set(arabic)),
            'quran_refs': len(QURAN_REF.findall(vis)),
            'hadith_hints': len(HADITH_HINT.findall(vis)),
            'sentences': len(sents),
            'avg_sentence_words': round(sum(sent_lens) / len(sent_lens), 1) if sent_lens else 0,
            'long_sentences_25p': sum(1 for n in sent_lens if n > 25),
            'em_dashes': vis.count('\u2014') + vis.count('\u2013'),
            'exclamations': vis.count('!'),
            'question_marks': vis.count('?'),
            'placeholders': sorted(set(re.findall(r'\{\{[^}]+\}\}', raw))),
            'ai_tells_en': tells,
            'ai_tells_bn': tells_bn,
            'internal_links_out': len(out),
            'internal_links_in': 0,  # filled below
            'has_style_attr': len(re.findall(r'\sstyle="', raw)),
        }

    for relp in rels:
        per[relp]['internal_links_in'] = inbound[relp]

    # EN/BN pairing
    for relp in rels:
        if relp.startswith('en/'):
            twin = 'bn/' + relp[3:]
            pairs[relp] = {'counterpart': twin, 'exists': twin in per}
        elif relp.startswith('bn/'):
            twin = 'en/' + relp[3:]
            pairs[relp] = {'counterpart': twin, 'exists': twin in per}

    duplicates = {text[:90]: pages_ for text, pages_ in para_hashes.items() if len(set(pages_)) > 1}

    report = {
        'generated': __import__('datetime').datetime.now().isoformat(timespec='seconds'),
        'pages': per,
        'totals': {
            'pages': len(rels),
            'en': sum(1 for r in rels if r.startswith('en/')),
            'bn': sum(1 for r in rels if r.startswith('bn/')),
            'root': sum(1 for r in rels if not r.startswith(('en/', 'bn/'))),
            'words': sum(v['words'] for v in per.values()),
            'arabic_runs': sum(v['arabic_runs'] for v in per.values()),
            'quran_refs': sum(v['quran_refs'] for v in per.values()),
            'pages_with_placeholders': [r for r, v in per.items() if v['placeholders']],
            'orphan_pages': [r for r in rels if inbound[r] == 0 and r not in ('index.html',)],
        },
        'pairs_missing_counterpart': {r: v for r, v in pairs.items() if not v['exists']},
        'duplicated_paragraphs': duplicates,
        'bn_latin_loanwords_top': bn_latin.most_common(60),
    }
    out = ROOT / 'tasks' / 'content' / 'inventory.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

    t = report['totals']
    print(f"Pages {t['pages']} (EN {t['en']}, BN {t['bn']}, root {t['root']}); words {t['words']}; Arabic runs {t['arabic_runs']}; Qur'an-style refs {t['quran_refs']}")
    print('Placeholders:', t['pages_with_placeholders'])
    print('Orphans:', t['orphan_pages'])
    print('Missing counterparts:', list(report['pairs_missing_counterpart']))
    print(f"Duplicated paragraphs across pages: {len(duplicates)}")
    for text, ps in list(duplicates.items())[:12]:
        print('  ', sorted(set(ps)), '::', text[:70])
    print('Top Latin loanwords in BN text:', ', '.join(f'{w}({c})' for w, c in report['bn_latin_loanwords_top'][:25]))
    print(f"\nMachine report: {out.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
