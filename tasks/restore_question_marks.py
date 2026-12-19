"""Detect (and optionally restore) question marks lost from content lines.

Earlier edits accidentally stripped literal '?' characters from prose in some
pages (e.g. "Did you know? ..." -> "Did you know ..."). This tool compares each
modified HTML file against git HEAD and restores HEAD lines when the working
line is the HEAD line with one or more '?' characters removed.

Matching is done on the line with all '?' removed so lines that lost only some
of their question marks are handled too. Only lines that are identical apart
from '?' are touched; any other edit is left alone.

Usage:
  python tasks/restore_question_marks.py          # report only
  python tasks/restore_question_marks.py --apply  # restore matching lines
"""

import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def git(*args):
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='ignore').stdout


def norm(line):
    return line.replace('?', '')


def find_replacements(head, work):
    """Return dict work_line -> (head_line, count) for lines that match
    exactly except for removed '?' characters."""
    h_extra = Counter(head) - Counter(work)
    w_extra = Counter(work) - Counter(head)

    h_by_norm = {}
    for line, n in h_extra.items():
        h_by_norm.setdefault(norm(line), []).append([line, n])

    # normalised key -> list of [work_line, count]
    w_by_norm = {}
    for line, n in w_extra.items():
        w_by_norm.setdefault(norm(line), []).append([line, n])

    replacements = {}
    for key, w_list in w_by_norm.items():
        if key not in h_by_norm:
            continue
        h_list = h_by_norm[key]
        for w_entry in w_list:
            w_line, w_n = w_entry
            for h_entry in h_list:
                h_line, h_n = h_entry
                if h_n <= 0 or w_n <= 0:
                    continue
                if h_line != w_line and h_line.count('?') > w_line.count('?'):
                    take = min(w_n, h_n)
                    prev_line, prev_n = replacements.get(w_line, (h_line, 0))
                    replacements[w_line] = (h_line, prev_n + take)
                    h_entry[1] -= take
                    w_n -= take
                    if w_n <= 0:
                        break
            w_entry[1] = w_n
    return replacements


def main():
    apply = '--apply' in sys.argv
    changed = [p for p in git('diff', '--name-only').split() if p.endswith('.html')]
    total = 0
    files = 0

    for rel in changed:
        head = git('show', f'HEAD:{rel}').splitlines(keepends=True)
        work_path = ROOT / rel
        work = work_path.read_text(encoding='utf-8', errors='ignore').splitlines(keepends=True)

        repl = find_replacements(head, work)
        if not repl:
            continue
        n_total = sum(n for _, n in repl.values())
        total += n_total
        files += 1
        print(f'{rel}: {n_total} line(s) restorable')

        if apply:
            budget = Counter({line: n for line, (_, n) in repl.items()})
            out = []
            for line in work:
                if budget[line] > 0:
                    out.append(repl[line][0])
                    budget[line] -= 1
                else:
                    out.append(line)
            work_path.write_text(''.join(out), encoding='utf-8')

    print(f'Total: {files} file(s), {total} line(s)')
    if not apply:
        print('Report only. Re-run with --apply to restore.')


if __name__ == '__main__':
    main()
