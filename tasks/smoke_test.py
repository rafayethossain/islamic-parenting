"""Local static smoke test: serve the site and confirm key routes return 200.

Run: python tasks/smoke_test.py
"""

import threading
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

URLS = [
    '/',
    '/index.html',
    '/en/index.html',
    '/bn/index.html',
    '/en/parenting/index.html',
    '/bn/parenting/index.html',
    '/en/salat/index.html',
    '/bn/salat/index.html',
    '/bn/salat/module-10.html',
    '/en/siyam/index.html',
    '/bn/siyam/index.html',
    '/bn/siyam/template-siyam.html',
    '/en/assets/css/style.css',
    '/bn/assets/css/style.css',
    '/en/assets/js/ambient.js',
    '/bn/assets/js/ambient.js',
    '/sw.js',
    '/version.json',
    '/manifest.webmanifest',
]


def main():
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    failures = 0
    try:
        for u in URLS:
            url = f'http://127.0.0.1:{port}{u}'
            try:
                with urllib.request.urlopen(url, timeout=5) as r:
                    code = r.status
                    body = r.read()
                    ok = code == 200 and len(body) > 0
                    print(f'{code} {len(body):>7}  {u}')
                    if not ok:
                        failures += 1
            except Exception as e:
                failures += 1
                print(f'ERR      {u}: {e}')
    finally:
        server.shutdown()
        server.server_close()

    print(f'\n{len(URLS) - failures}/{len(URLS)} routes OK')
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())
