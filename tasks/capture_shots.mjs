/**
 * Capture selected screenshots with headless Chrome (no npm deps).
 * Usage: node tasks/capture_shots.mjs
 * Writes to tasks/qa-shots/.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'tasks', 'qa-shots');
const CHROME = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe';
const DEBUG_PORT = 9334;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

const SHOTS = [
  { page: '/en/index.html', width: 375, dark: false },
  { page: '/en/index.html', width: 1440, dark: false },
  { page: '/en/index.html', width: 375, dark: true },
  { page: '/bn/index.html', width: 375, dark: false },
  { page: '/bn/index.html', width: 1440, dark: false },
  { page: '/bn/index.html', width: 375, dark: true },
  { page: '/en/parenting/chapter-01.html', width: 375, dark: false },
  { page: '/bn/salat/index.html', width: 375, dark: false },
  { page: '/en/siyam/tracker.html', width: 375, dark: false },
  { page: '/bn/parenting/toolkit.html', width: 375, dark: false },
  { page: '/en/siyam/tracker.html', width: 375, dark: true },
];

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

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-shot-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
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
    let loadResolve = null;
    cdp.on('Page.loadEventFired', () => { if (loadResolve) { const r = loadResolve; loadResolve = null; r(); } });
    for (const s of SHOTS) {
      const height = s.width <= 375 ? 812 : 900;
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: s.width, height, deviceScaleFactor: 1, mobile: s.width <= 768 });
      const loaded = new Promise((res) => { loadResolve = res; });
      await cdp.send('Page.navigate', { url: base + s.page });
      await Promise.race([loaded, sleep(8000)]);
      await sleep(400);
      if (s.dark) {
        await cdp.send('Runtime.evaluate', { expression: "document.body.classList.add('dark-mode'); true" });
        await sleep(120);
      }
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const name = `${s.page.replace(/[\/.]/g, '_').replace(/^_/, '')}-${s.width}${s.dark ? '-dark' : ''}.png`;
      fs.writeFileSync(path.join(OUT, name), Buffer.from(shot.data, 'base64'));
      console.log('saved', name);
    }
    ws.close();
  } finally {
    chrome.kill(); server.close();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
