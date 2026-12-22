/**
 * Real-browser PWA service-worker QA (no npm dependencies).
 *
 * Serves the repo with a small mutable static server, drives headless Chrome over
 * the DevTools protocol, and verifies the FTR-05 / FTR-09 contracts for EN and BN:
 *
 * - v1 install+activate claims the page without an unsolicited reload
 * - v1 -> v2 (new sw.js cache + version.json) shows the "Refresh Now" toast and
 *   waits for the user instead of activating immediately
 * - clicking Refresh Now activates v2, deletes the old cache, persists
 *   app_version = v2 and reloads exactly once with no repeat prompt/mismatch loop
 * - a network 404 is not allowed to overwrite a good cached response
 * - offline reloads of precached pages work and an uncached navigation falls
 *   back to the language hub
 *
 * Run: node tasks/pwa_qa.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE_SW = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const BASE_VER_TEXT = fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8');
const BASE_VER = JSON.parse(BASE_VER_TEXT);
const BASE_CACHE_MATCH = BASE_SW.match(/const CACHE_NAME = '([^']+)';/);
if (!BASE_CACHE_MATCH || BASE_CACHE_MATCH[1] !== BASE_VER.cache_name) {
  throw new Error(`version.json (${BASE_VER.cache_name}) and sw.js (${BASE_CACHE_MATCH && BASE_CACHE_MATCH[1]}) are not in sync`);
}
const BASE_CACHE = BASE_CACHE_MATCH[1];
const V2_VERSION = '9.9.9-qa';
const V2_CACHE = `${BASE_CACHE}-qa2`;
const V2_SW = BASE_SW.replace(`const CACHE_NAME = '${BASE_CACHE}';`, `const CACHE_NAME = '${V2_CACHE}';\n// qa-v2 marker`);
const V2_VER_TEXT = JSON.stringify({ ...BASE_VER, version: V2_VERSION, cache_name: V2_CACHE }, null, 2) + '\n';
if (V2_SW === BASE_SW) throw new Error('Could not synthesize v2 sw.js');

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function startServer() {
  const state = { phase: 1, failPath: null, dropPath: null };
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (state.dropPath && urlPath === state.dropPath) {
      req.socket.destroy();
      return;
    }
    if (urlPath === '/sw.js') {
      console.log(`  [SERVER] /sw.js phase=${state.phase}`);
      const body = state.phase >= 2 ? V2_SW : BASE_SW;
      res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' });
      res.end(body);
      return;
    }
    if (urlPath === '/version.json') {
      const body = state.phase >= 2 ? V2_VER_TEXT : BASE_VER_TEXT;
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(body);
      return;
    }
    if (state.failPath && urlPath === state.failPath) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('qa injected 404');
      return;
    }
    let rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, state })));
}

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

async function waitFor(fn, timeoutMs = 30000, intervalMs = 250) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeoutMs) {
    try {
      const value = await fn();
      last = value;
      if (value) return value;
    } catch (err) {
      last = String(err.message || err);
    }
    await sleep(intervalMs);
  }
  throw new Error(`Timed out after ${timeoutMs}ms; last=${JSON.stringify(last)}`);
}

async function runCase(chromePath, debugPort, entryPath, lang) {
  const expectedHubTitle = lang === 'en' ? 'Raising Children of Jannah' : 'জান্নাতের সন্তান';
  const { server, state } = await startServer();
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-pwa-'));
  const chrome = spawn(chromePath, [
    ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' });

  const checks = [];
  const issues = [];
  const check = (name, ok, detail = '') => {
    checks.push({ case: entryPath, name, ok: Boolean(ok), detail: String(detail) });
    console.log(`${ok ? 'PASS' : 'FAIL'} [${entryPath}] ${name}${detail ? ` - ${detail}` : ''}`);
    if (!ok) issues.push({ case: entryPath, name, detail: String(detail) });
  };

  let browserVersion = '';
  try {
    const targets = await waitForJson(`http://127.0.0.1:${debugPort}/json/list`);
    const page = targets.find((t) => t.type === 'page');
    if (!page) throw new Error('no page target');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');
    await cdp.send('ServiceWorker.enable').catch(() => {});
    cdp.on('ServiceWorker.workerErrorReported', (p) => console.log('  [SW ERROR]', JSON.stringify(p.errorMessage)));
    cdp.on('ServiceWorker.workerVersionUpdated', (p) => {
      const local = p.versions.filter((v) => v.scriptURL.startsWith('http://127.0.0.1'));
      if (local.length) console.log('  [SW]', p.versions.filter((v) => v.scriptURL.startsWith('http://127.0.0.1')).map((v) => `${v.versionId}:${v.status}:${v.runningStatus}`).join(', '));
    });
    cdp.on('Network.responseReceived', (p) => { if (/\/sw\.js|\/version\.json/.test(p.response.url)) console.log('  [NET]', p.response.status, p.response.url); });
    cdp.on('Network.requestWillBeSent', (p) => { if (/\/sw\.js|\/version\.json/.test(p.request.url)) console.log('  [NET REQ]', p.request.url); });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    // Headless Chrome renders WebGL through SwiftShader; the continuous ambient.js
    // animation loop on hub pages starves the service-worker update job there
    // (bisected 2026-12-20). Reduced motion is a supported user setting and makes
    // ambient.js a no-op, so emulate it to test the PWA lifecycle deterministically.
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    try { browserVersion = (await cdp.send('Browser.getVersion')).product || ''; } catch {}
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `try { if (location.origin !== 'null') sessionStorage.setItem('__qa_doc_loads', String(Number(sessionStorage.getItem('__qa_doc_loads') || 0) + 1)); } catch (e) {}`,
    });

    const errors = [];
    const pageLogs = [];
    cdp.on('Runtime.consoleAPICalled', (p) => pageLogs.push({ type: p.type, text: p.args?.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200) }));
    cdp.on('Runtime.exceptionThrown', (p) => errors.push({ type: 'exception', text: p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'unknown' }));
    cdp.on('Log.entryAdded', (p) => {
      if (p.entry.level !== 'error') return;
      const url = p.entry.url || '';
      if (/Failed to load resource/i.test(p.entry.text) && url && !/^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(url)) return;
      errors.push({ type: 'log', text: p.entry.text.slice(0, 200), url: url.slice(0, 120) });
    });

    let loadResolve = null;
    cdp.on('Page.loadEventFired', () => {
      if (loadResolve) {
        const r = loadResolve;
        loadResolve = null;
        r(true);
      }
    });
    const waitLoad = (ms = 20000) => new Promise((resolve) => {
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      loadResolve = finish;
      setTimeout(() => { if (loadResolve === finish) loadResolve = null; finish(false); }, ms);
    });
    async function goto(url, timeoutMs = 20000) {
      errors.length = 0;
      const loaded = waitLoad(timeoutMs);
      await cdp.send('Page.navigate', { url });
      const ok = await loaded;
      await sleep(350);
      return ok;
    }

    // --- 1. First install / v1 baseline ------------------------------------
    state.phase = 1;
    await goto(base + entryPath);
    const ready = await waitFor(async () => {
      const s = await evalJs(cdp, `(async () => {
        const reg = await navigator.serviceWorker.ready;
        return {
          active: !!(reg.active && reg.active.state === 'activated'),
          controller: !!navigator.serviceWorker.controller,
          waiting: !!reg.waiting,
          installing: !!reg.installing,
        };
      })()`);
      return s.active && s.controller ? s : null;
    }, 40000);
    check('v1-sw-active-and-controlling', ready.active && ready.controller, JSON.stringify(ready));

    await waitFor(async () => (await evalJs(cdp, `localStorage.getItem('app_version')`)) === BASE_VER.version, 10000);
    await sleep(1200);
    const v1State = await evalJs(cdp, `(async () => ({
      appVersion: localStorage.getItem('app_version'),
      loads: Number(sessionStorage.getItem('__qa_doc_loads') || 0),
      caches: await caches.keys(),
      toast: !!document.querySelector('.update-toast'),
      controller: !!navigator.serviceWorker.controller,
    }))()`);
    check('v1-app_version-baseline', v1State.appVersion === BASE_VER.version, JSON.stringify(v1State));
    check('v1-no-unsolicited-reload-on-claim', v1State.loads === 1, `loads=${v1State.loads}`);
    check('v1-cache-bucket', v1State.caches.length === 1 && v1State.caches[0] === BASE_CACHE, JSON.stringify(v1State.caches));
    check('v1-no-update-toast', v1State.toast === false, `toast=${v1State.toast}`);

    // --- 2. Publish v2 and reload; toast must wait for user -----------------
    state.phase = 2;
    const t0 = Date.now();
    await goto(base + entryPath);
    let toastWait;
    let probed = false;
    try {
      toastWait = await waitFor(async () => {
        const t = await evalJs(cdp, `(() => {
          const el = document.querySelector('.update-toast');
          const btn = document.getElementById('update-btn');
          return el && btn ? { text: el.textContent.trim(), btn: btn.textContent.trim(), disabled: btn.disabled } : null;
        })()`);
        if (!t && !probed && Date.now() - t0 > 4000) {
          probed = true;
          const probe = await evalJs(cdp, `(async () => {
            const direct = await fetch('/sw.js?probe=' + Date.now(), { cache: 'no-store' }).then(r => 'status ' + r.status + ' len ' + r.headers.get('content-length')).catch(e => 'ERR ' + e.message);
            const reg = await navigator.serviceWorker.getRegistration();
            const upd = await Promise.race([reg.update().then(() => 'ok', e => 'ERR ' + (e && e.message)), new Promise(res => setTimeout(() => res('TIMEOUT'), 8000))]);
            return { direct, upd };
          })()`);
          console.log('  [manual update probe]', JSON.stringify(probe));
        }
        return t;
      }, 20000);
    } catch (err) {
      const diag = await evalJs(cdp, `(async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        const keys = await caches.keys();
        const counts = {};
        for (const k of keys) counts[k] = (await (await caches.open(k)).keys()).length;
        return {
          appVersion: localStorage.getItem('app_version'),
          loads: Number(sessionStorage.getItem('__qa_doc_loads') || 0),
          regActive: reg && reg.active ? reg.active.state : null,
          regWaiting: reg && reg.waiting ? reg.waiting.state : null,
          regInstalling: reg && reg.installing ? reg.installing.state : null,
          toast: !!document.querySelector('.update-toast'),
          counts,
        };
      })()`);
      throw new Error(`Toast timeout. diag=${JSON.stringify(diag)} logs=${JSON.stringify(pageLogs)} errors=${JSON.stringify(errors)}`);
    }
    await sleep(400); // let checkForUpdates finish storing pendingUpdateVersion
    const waitingState = await evalJs(cdp, `(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return {
        appVersion: localStorage.getItem('app_version'),
        loads: Number(sessionStorage.getItem('__qa_doc_loads') || 0),
        waiting: !!(reg && reg.waiting),
        installing: !!(reg && reg.installing),
        toast: !!document.querySelector('.update-toast'),
        activeState: reg && reg.active ? reg.active.state : null,
      };
    })()`);
    check('v2-toast-shown', Boolean(toastWait) && waitingState.toast, JSON.stringify(toastWait));
    check('v2-worker-waits-for-user', waitingState.waiting && waitingState.activeState === 'activated', JSON.stringify(waitingState));
    check('v2-app_version-still-v1-before-click', waitingState.appVersion === BASE_VER.version, `app_version=${waitingState.appVersion}`);
    check('v2-no-reload-before-click', waitingState.loads === 2, `loads=${waitingState.loads} (expected 1 initial + 1 deliberate reload)`);

    // --- 3. Click Refresh Now: one reload, app_version=v2, old cache gone ---
    const reloaded = waitLoad(25000);
    await evalJs(cdp, `document.getElementById('update-btn').click(); true`);
    const reloadedOk = await reloaded;
    await sleep(1800);
    const afterUpdate = await evalJs(cdp, `(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return {
        appVersion: localStorage.getItem('app_version'),
        loads: Number(sessionStorage.getItem('__qa_doc_loads') || 0),
        caches: await caches.keys(),
        waiting: !!(reg && reg.waiting),
        installing: !!(reg && reg.installing),
        activeState: reg && reg.active ? reg.active.state : null,
        toast: !!document.querySelector('.update-toast'),
        versionCached: !!(await caches.match('/version.json')),
      };
    })()`);
    check('refresh-now-reloads-page', reloadedOk === true, `loadEvent=${reloadedOk}`);
    check('refresh-now-persists-v2-app_version', afterUpdate.appVersion === V2_VERSION, `app_version=${afterUpdate.appVersion}`);
    check('refresh-now-single-reload', afterUpdate.loads === 3, `loads=${afterUpdate.loads} (expected 1 initial + 1 deliberate + 1 update reload)`);
    check('refresh-now-v2-worker-active', afterUpdate.activeState === 'activated' && !afterUpdate.waiting && !afterUpdate.installing, JSON.stringify(afterUpdate));
    check('refresh-now-old-cache-deleted', afterUpdate.caches.length === 1 && afterUpdate.caches[0] === V2_CACHE, JSON.stringify(afterUpdate.caches));
    check('refresh-now-toast-cleared', afterUpdate.toast === false, `toast=${afterUpdate.toast}`);
    check('version.json-not-cached', afterUpdate.versionCached === false, `cached=${afterUpdate.versionCached}`);

    await sleep(1800);
    const settled = await evalJs(cdp, `(async () => ({
      loads: Number(sessionStorage.getItem('__qa_doc_loads') || 0),
      toast: !!document.querySelector('.update-toast'),
      appVersion: localStorage.getItem('app_version'),
    }))()`);
    check('no-repeat-reload-or-mismatch-loop', settled.loads === 3 && !settled.toast && settled.appVersion === V2_VERSION, JSON.stringify(settled));

    // --- 4. Error response must not overwrite a cached 200 ------------------
    state.failPath = '/manifest.webmanifest';
    const cachedBefore = await evalJs(cdp, `caches.open(${JSON.stringify(V2_CACHE)}).then(c => c.match('/manifest.webmanifest')).then(r => r ? r.status : null)`);
    await evalJs(cdp, `fetch('/manifest.webmanifest', { cache: 'reload' }).then(r => r.status).catch(() => null)`);
    await sleep(700);
    const cachedAfter = await evalJs(cdp, `caches.open(${JSON.stringify(V2_CACHE)}).then(c => c.match('/manifest.webmanifest')).then(r => r ? r.status : null)`);
    state.failPath = null;
    check('404-does-not-overwrite-cached-200', cachedBefore === 200 && cachedAfter === 200, `before=${cachedBefore} after=${cachedAfter}`);

    // --- 5. Offline behavior ------------------------------------------------
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    const offlinePages = [
      entryPath,
      `/${lang}/salat/module-01.html`,
      `/${lang}/siyam/tracker.html`,
    ];
    for (const p of offlinePages) {
      errors.length = 0;
      const ok = await goto(base + p);
      const info = await evalJs(cdp, `({
        title: document.title,
        hasMain: !!document.querySelector('main'),
        path: location.pathname,
        heading: document.querySelector('h1') ? document.querySelector('h1').textContent.trim().slice(0, 80) : '',
      })`);
      const exceptions = errors.filter((e) => e.type === 'exception');
      check(`offline-cached-page ${p}`, ok && info.hasMain && info.title.trim().length > 0 && exceptions.length === 0, JSON.stringify({ ok, info, exceptions }));
    }

    errors.length = 0;
    const rootOk = await goto(base + '/');
    if (rootOk) await sleep(500); // root index redirects to language hub
    const rootInfo = await evalJs(cdp, `({ title: document.title, hasMain: !!document.querySelector('main'), path: location.pathname })`);
    const rootExceptions = errors.filter((e) => e.type === 'exception');
    check('offline-root-redirect', rootOk && rootInfo.hasMain && rootExceptions.length === 0, JSON.stringify({ rootInfo, rootExceptions }));

    errors.length = 0;
    // CDP offline emulation does not cover browser-process navigations, so the
    // local server would still answer this URL. Drop the connection instead to
    // simulate a real network failure for the uncached navigation.
    state.dropPath = `/${lang}/qa-offline-miss.html`;
    const missOkay = await goto(base + `/${lang}/qa-offline-miss.html`);
    state.dropPath = null;
    const missInfo = await evalJs(cdp, `({
      title: document.title,
      hasMain: !!document.querySelector('main'),
      path: location.pathname,
      bodyText: document.body ? document.body.textContent.slice(0, 120) : '',
    })`);
    const missExceptions = errors.filter((e) => e.type === 'exception');
    const fallbackMatches = missInfo.hasMain && missInfo.title.includes(expectedHubTitle);
    check('offline-miss-navigation-falls-back-to-hub', missOkay && fallbackMatches && missExceptions.length === 0, JSON.stringify({ missInfo, missExceptions }));

    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    ws.close();
    return { checks, issues, browserVersion };
  } finally {
    try { chrome.kill(); } catch {}
    server.close();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

async function main() {
  const chromePath = findChrome();
  const cases = [
    { entryPath: '/en/index.html', lang: 'en', debugPort: 9341 },
    { entryPath: '/bn/index.html', lang: 'bn', debugPort: 9342 },
  ];
  const allChecks = [];
  const allIssues = [];
  let browserVersion = '';
  for (const c of cases) {
    const result = await runCase(chromePath, c.debugPort, c.entryPath, c.lang);
    allChecks.push(...result.checks);
    allIssues.push(...result.issues);
    if (result.browserVersion) browserVersion = result.browserVersion;
  }
  const report = { browser: browserVersion, baseVersion: BASE_VER.version, baseCache: BASE_CACHE, v2Version: V2_VERSION, v2Cache: V2_CACHE, checks: allChecks, issues: allIssues };
  fs.writeFileSync(path.join(ROOT, 'tasks', 'pwa_qa_report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPWA QA (${browserVersion}): ${allChecks.length} checks, ${allIssues.length} issue(s), base ${BASE_VER.version}/${BASE_CACHE} -> test ${V2_VERSION}/${V2_CACHE}`);
  process.exit(allIssues.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
