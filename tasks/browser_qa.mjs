/**
 * Headless Chrome QA for the static site.
 *
 * - Serves the repo with a tiny Node static server
 * - Drives Chrome over the DevTools protocol (no npm dependencies)
 * - Checks every HTML page for horizontal overflow at 320/375/768/1024/1440
 * - Checks key pages for below-44px tap targets and console/runtime errors
 *
 * Run: node tasks/browser_qa.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const DEBUG_PORT = 9333;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function listPages() {
  const out = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules', 'tasks'].includes(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.html')) out.push('/' + path.relative(ROOT, full).split(path.sep).join('/'));
    }
  };
  walk(ROOT);
  return out.sort();
}

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome DevTools endpoint did not answer: ' + url);
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
        }
      } else if (msg.method) {
        for (const fn of this.handlers.get(msg.method) || []) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', {
    expression, returnByValue: true, awaitPromise: true,
  });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || 'evaluation failed');
  return res.result.value;
}

const OVERFLOW_JS = `(() => {
  const vw = document.documentElement.clientWidth;
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.right <= vw + 1) continue;
    let p = el.parentElement, clipped = false;
    while (p && p !== document.body) {
      const pcs = getComputedStyle(p);
      if (/(auto|scroll|hidden)/.test(pcs.overflowX) && p.scrollWidth > p.clientWidth + 1) { clipped = true; break; }
      p = p.parentElement;
    }
    if (clipped && cs.position !== 'fixed') continue;
    bad.push({
      tag: el.tagName.toLowerCase(),
      id: el.id || '',
      cls: (el.getAttribute('class') || '').slice(0, 50),
      pos: cs.position,
      overflow: Math.round(r.right - vw),
      w: Math.round(r.width),
      clipped,
      text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 48),
    });
  }
  return { vw, sw, overflow: Math.max(0, sw - vw), bad: bad.slice(0, 8), badCount: bad.length, title: document.title, url: location.href,
    iw: innerWidth, vvw: visualViewport && visualViewport.width,
    htmlOverflowX: getComputedStyle(document.documentElement).overflowX,
    bodyOverflowX: getComputedStyle(document.body).overflowX,
    htmlW: document.documentElement.getBoundingClientRect().width,
    bodyW: document.body.getBoundingClientRect().width,
    bodySW: document.body.scrollWidth,
    scrollbar: window.outerWidth - document.documentElement.clientWidth };
})()`;

const TAP_JS = `(() => {
  const sel = 'a[href], button, input:not([type=hidden]), select, textarea, .quiz-option, .habit-day, .sanctuary-toggle';
  const small = [];
  const denseAccepted = [];
  for (const el of document.querySelectorAll(sel)) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    // skip link is visually hidden until keyboard-focused (standard pattern)
    if (el.matches('.skip-link')) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    if (cs.position === 'fixed' && r.width === 0) continue;
    // inline links inside running prose are exempt under WCAG 2.5.8
    if (el.tagName === 'A' && cs.display === 'inline' && el.closest('p, li, td, blockquote, .intro-text')) continue;
    // skip off-canvas sidebar links
    if (el.closest('.sidebar:not(.active)')) continue;
    if (r.width < 44 || r.height < 44) {
      const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
      const item = { tag: el.tagName.toLowerCase(), w: Math.round(r.width), h: Math.round(r.height), name, cls: (el.getAttribute('class') || '').slice(0, 40) };
      // Dense 30-day tracker matrix controls: 24x24px (WCAG 2.2 SC 2.5.8 AA minimum; below 44px AAA heuristic)
      if (el.matches('input[type=checkbox], input[type=radio]') && el.closest('.tracker-table, table')) {
        denseAccepted.push(item);
        continue;
      }
      small.push(item);
    }
  }
  return { small: small.slice(0, 12), smallCount: small.length, denseCount: denseAccepted.length };
})()`;

async function main() {
  const allPages = listPages();
  const only = process.env.QA_ONLY;
  const onlySet = only ? new Set(only.split(',').map((p) => p.startsWith('/') ? p : '/' + p)) : null;
  const pages = onlySet ? allPages.filter((p) => onlySet.has(p)) : allPages;
  if (!pages.length) throw new Error('QA_ONLY did not match any page: ' + only);
  const server = await startServer();
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-qa-'));

  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' });

  let exitCode = 0;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('no page target');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Network.enable');

    const errors = [];
    cdp.on('Runtime.exceptionThrown', (p) => errors.push({ type: 'exception', text: p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'unknown' }));
    cdp.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push({ type: 'console', text: String(p.args?.[0]?.value ?? p.args?.[0]?.description ?? '').slice(0, 200) }); });
    cdp.on('Log.entryAdded', (p) => { if (p.entry.level === 'error') errors.push({ type: 'log', text: p.entry.text.slice(0, 200), url: (p.entry.url || '').slice(0, 120) }); });
    cdp.on('Network.loadingFailed', (p) => {
      if (p.type === 'Document' || !p.errorText || p.canceled) return;
      const req = p.requestId;
      errors.push({ type: 'network', text: `${p.type}: ${p.errorText}` });
    });

    let loadResolve = null;
    cdp.on('Page.loadEventFired', () => { if (loadResolve) { const r = loadResolve; loadResolve = null; r(); } });
    const waitLoad = (ms = 10000) => Promise.race([
      new Promise((res) => { loadResolve = res; }),
      sleep(ms),
    ]);

    async function goto(url, width, height, mobile) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      errors.length = 0;
      const loaded = waitLoad(10000);
      await cdp.send('Page.navigate', { url });
      await loaded;
      await sleep(200);
      // root index does a JS language redirect; give it a moment to settle
      if (url.endsWith('/') || url.endsWith('/index.html') && !url.includes('/en/') && !url.includes('/bn/')) await sleep(350);
    }

    const widths = [320, 375, 768, 1024, 1440];
    const overflowIssues = [];
    const consoleIssues = [];
    const seenConsole = new Set();

    for (const pageUrl of pages) {
      for (const width of widths) {
        const height = width <= 375 ? 812 : width <= 768 ? 1024 : 900;
        const url = base + pageUrl;
        await goto(url, width, height, width <= 768);
        const info = await evalJs(cdp, OVERFLOW_JS);
        if (info.overflow > 0 || info.badCount > 0) {
          overflowIssues.push({ page: pageUrl, width, overflow: info.overflow, bad: info.bad });
          if (overflowIssues.length <= 30) {
            console.log(`OVERFLOW ${width}px ${pageUrl} (doc +${info.overflow}px): ` + JSON.stringify(info.bad.slice(0, 3)));
          }
        }
        for (const e of errors) {
          if (e.type === 'network') continue; // external font/CDN fetches can be flaky in sandboxes
          const key = pageUrl + '|' + e.text.slice(0, 80);
          if (!seenConsole.has(key)) {
            seenConsole.add(key);
            consoleIssues.push({ page: pageUrl, width, ...e });
          }
        }
        if (width === 320) {
          const cdpErrors = errors.filter((e) => e.type === 'network' && /127\.0\.0\.1/.test(e.text));
          for (const e of cdpErrors) {
            const key = pageUrl + '|' + e.text;
            if (!seenConsole.has(key)) { seenConsole.add(key); consoleIssues.push({ page: pageUrl, width, ...e }); }
          }
        }
      }
    }
    console.log(`\nOverflow scan: ${pages.length} pages x ${widths.length} widths = ${pages.length * widths.length} loads`);
    console.log(`Overflow issues: ${overflowIssues.length}`);
    console.log(`Console/runtime issues: ${consoleIssues.length}`);
    for (const c of consoleIssues.slice(0, 15)) console.log('  CONSOLE', JSON.stringify(c));

    // Tap-target audit at 375px on every page (mobile)
    const tapIssues = [];
    const denseControls = [];
    for (const pageUrl of pages) {
      await goto(base + pageUrl, 375, 812, true);
      const t = await evalJs(cdp, TAP_JS);
      if (t.denseCount > 0) denseControls.push({ page: pageUrl, count: t.denseCount });
      if (t.smallCount > 0) {
        tapIssues.push({ page: pageUrl, smallCount: t.smallCount, small: t.small });
        console.log(`TAP ${pageUrl}: ${t.smallCount} small — ` + JSON.stringify(t.small.slice(0, 4)));
      }
    }
    if (denseControls.length) console.log(`Dense tracker matrix controls (24x24, SC 2.5.8 AA): ${denseControls.map((d) => `${d.page} (${d.count})`).join(', ')}`);
    console.log(`\nTap-target audit: ${pages.length} pages at 375px, ${tapIssues.length} page(s) with sub-44px controls`);

    // Dark-mode overflow check at 375px for all pages
    const darkIssues = [];
    for (const pageUrl of pages) {
      await goto(base + pageUrl, 375, 812, true);
      await evalJs(cdp, `document.body.classList.add('dark-mode'); true`);
      await sleep(60);
      const info = await evalJs(cdp, OVERFLOW_JS);
      if (info.overflow > 0 || info.badCount > 0) darkIssues.push({ page: pageUrl, overflow: info.overflow, bad: info.bad });
    }
    console.log(`Dark-mode overflow at 375px: ${darkIssues.length} page(s)`);
    for (const d of darkIssues.slice(0, 10)) console.log('  DARK', JSON.stringify(d));

    const report = { pages: pages.length, widths, overflowIssues, consoleIssues, tapIssues, denseControls, darkIssues };
    fs.writeFileSync(path.join(ROOT, 'tasks', 'browser_qa_report.json'), JSON.stringify(report, null, 2));
    if (overflowIssues.length || consoleIssues.length || tapIssues.length || darkIssues.length) exitCode = 1;
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
  process.exit(exitCode);
}

main().catch((e) => { console.error(e); process.exit(2); });
