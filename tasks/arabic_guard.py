"""Guard: no existing Arabic run may be lost or changed by the content edits.

Compares each modified HTML file's Arabic runs in git HEAD vs the working tree.
HEAD runs must be a multiset subset of the working tree runs (additions are fine).
Run: python tasks/arabic_guard.py
"""
import collections
import re
import subprocess
import sys

ARABIC = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+')

files = subprocess.run(['git', 'diff', '--name-only', '--', '*.html'], capture_output=True, text=True, check=True).stdout.split()
problems = []
checked = 0
for f in files:
    try:
        head = subprocess.run(['git', 'show', f'HEAD:{f}'], capture_output=True, check=True).stdout.decode('utf-8', 'ignore')
    except subprocess.CalledProcessError:
        continue  # new file
    work = open(f, encoding='utf-8', errors='ignore').read()
    before = collections.Counter(ARABIC.findall(head))
    after = collections.Counter(ARABIC.findall(work))
    lost = before - after
    checked += 1
    if lost:
        problems.append((f, dict(list(lost.items())[:5])))
print(f'checked {checked} modified HTML file(s)')
if problems:
    for f, lost in problems:
        print('LOST Arabic in', f, ':', lost)
    sys.exit(1)
print('OK: every baseline Arabic run is still present')
