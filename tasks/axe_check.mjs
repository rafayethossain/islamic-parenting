/**
 * Run axe-core (WCAG 2.x rules + best practices) in headless Chrome against key pages.
 * No npm deps: Chrome via DevTools protocol, axe-core fetched from CDN.
 *
 * Run: node tasks/axe_check.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEBUG_PORT = 9335;
const AXE_URL = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.3/axe.min.js';
const AXE_CACHE = path.join(os.tmpdir(), 'axe-4.10.3.min.js');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

function findChrome() {
  const candidates = [];
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  if (process.platform === 'win32') {
    for (const base of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]) {
      if (base) candidates.push(path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
    for (const dir of pathDirs) {
      candidates.push(path.join(dir, 'chrome.exe'));
      candidates.push(path.join(dir, 'chrome'));
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    candidates.push('/Applications/Chromium.app/Contents/MacOS/Chromium');
    for (const dir of pathDirs) candidates.push(path.join(dir, 'google-chrome'));
  } else {
    for (const dir of pathDirs) {
      for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
        candidates.push(path.join(dir, name));
      }
    }
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  }
  const found = candidates.find((p) => { try { return fs.existsSync(p); } catch { return false; } });
  if (!found) throw new Error('Chrome executable not found. Set CHROME_PATH or install Google Chrome.');
  return found;
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'tasks' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else if (e.name.endsWith('.html')) out.push('/' + path.relative(ROOT, full).split(path.sep).join('/'));
  }
  return out;
}

const TARGETS_ALL = walk(ROOT).sort().map((page) => ({ page, width: 375 }));
TARGETS_ALL.push({ page: '/en/index.html', width: 1440 });
const onlyEnv = process.env.QA_ONLY;
const TARGETS = onlyEnv
  ? TARGETS_ALL.filter(t => onlyEnv.split(',').map(s => s.trim()).includes(t.page))
  : TARGETS_ALL;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    fs.readFile(path.join(ROOT, rel), (err, buf) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = new Map(); ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id) { const p = this.pending.get(m.id); if (p) { this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } } else if (m.method) { for (const fn of this.handlers.get(m.method) || []) fn(m.params); } }); }
  send(method, params = {}) { const id = ++this.id; return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  on(method, fn) { if (!this.handlers.has(method)) this.handlers.set(method, []); this.handlers.get(method).push(fn); }
}

async function getAxe() {
  try { return fs.readFileSync(AXE_CACHE, 'utf8'); } catch {}
  const r = await fetch(AXE_URL);
  if (!r.ok) throw new Error('axe fetch failed: ' + r.status);
  const src = await r.text();
  fs.writeFileSync(AXE_CACHE, src);
  return src;
}

async function main() {
  const chromePath = findChrome();
  const axeSrc = await getAxe();
  console.log('axe-core source bytes:', axeSrc.length);
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-axe-'));
  const chrome = spawn(chromePath, [...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  let exitCode = 0;
  try {
    let targets;
    for (let i = 0; i < 60; i++) {
      try { const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`); if (r.ok) { targets = await r.json(); break; } } catch {}
      await sleep(200);
    }
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    let loadResolve = null;
    cdp.on('Page.loadEventFired', () => { if (loadResolve) { const r = loadResolve; loadResolve = null; r(); } });

    const all = [];
    for (const dark of [false, true]) {
      for (const t of TARGETS) {
        const height = t.width <= 375 ? 812 : 900;
        const isRootRedirect = t.page === '/index.html';
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: t.width, height, deviceScaleFactor: 1, mobile: t.width <= 768 });
        // Keep the root redirect page in place so axe audits its own markup, not the target hub.
        if (isRootRedirect) await cdp.send('Emulation.setScriptExecutionDisabled', { value: true });
        const loaded = new Promise((res) => { loadResolve = res; });
        await cdp.send('Page.navigate', { url: base + t.page });
        await Promise.race([loaded, sleep(8000)]);
        if (isRootRedirect) await cdp.send('Emulation.setScriptExecutionDisabled', { value: false });
        // Allow entrance animations (hub fadeIn 0.8s) to settle before auditing contrast
        await sleep(1100);
        if (dark) {
          await cdp.send('Runtime.evaluate', { expression: "document.body.classList.add('dark-mode'); true" });
          await sleep(450);
        }
        // inject axe
        await cdp.send('Runtime.evaluate', { expression: axeSrc + '\n;window.__axeReady=true;', returnByValue: true });
        const res = await cdp.send('Runtime.evaluate', {
          expression: `axe.run(document, { resultTypes: ['violations'] }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, tags: v.tags, nodes: v.nodes.slice(0, 4).map(n => ({ target: n.target, summary: n.failureSummary ? n.failureSummary.slice(0, 240) : '' })), count: v.nodes.length })))`,
          awaitPromise: true, returnByValue: true,
        });
        const violations = res.result?.value || [];
        const label = `${t.page} @${t.width}${dark ? ' dark' : ''}`;
        if (violations.length) {
          exitCode = 1;
          console.log(`\nVIOLATIONS ${label}`);
          for (const v of violations) {
            console.log(`  [${v.impact}] ${v.id} (${v.count}) - ${v.help}`);
            for (const n of v.nodes.slice(0, 3)) console.log('      ', JSON.stringify(n.target), n.summary.replace(/\n/g, ' ').slice(0, 170));
          }
        } else {
          console.log(`ok ${label}`);
        }
        all.push({ page: t.page, width: t.width, dark, violations });
      }
    }
    fs.writeFileSync(path.join(ROOT, 'tasks', 'axe_report.json'), JSON.stringify(all, null, 2));
    const totalViolations = all.reduce((n, r) => n + r.violations.length, 0);
    console.log(`\nAxe runs: ${all.length}; runs with violations: ${all.filter(r => r.violations.length).length}; total rule violations: ${totalViolations}`);
    ws.close();
  } finally {
    chrome.kill(); server.close();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
  process.exit(exitCode);
}
main().catch((e) => { console.error(e); process.exit(2); });
