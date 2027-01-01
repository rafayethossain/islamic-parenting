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
const DEBUG_PORT = 9333;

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
    if (el.tagName === 'A' && cs.display === 'inline' && el.closest('p, li, td, blockquote, .intro-text, .wisdom-box')) continue;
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
  const chromePath = findChrome();
  const allPages = listPages();
  const only = process.env.QA_ONLY;
  const onlySet = only ? new Set(only.split(',').map((p) => p.startsWith('/') ? p : '/' + p)) : null;
  const pages = onlySet ? allPages.filter((p) => onlySet.has(p)) : allPages;
  if (!pages.length) throw new Error('QA_ONLY did not match any page: ' + only);
  const server = await startServer();
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-qa-'));

  const chrome = spawn(chromePath, [
    ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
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
    let ignoredExternalResourceErrors = 0;
    cdp.on('Runtime.exceptionThrown', (p) => errors.push({ type: 'exception', text: p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'unknown' }));
    cdp.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push({ type: 'console', text: String(p.args?.[0]?.value ?? p.args?.[0]?.description ?? '').slice(0, 200) }); });
    cdp.on('Log.entryAdded', (p) => {
      if (p.entry.level !== 'error') return;
      const text = p.entry.text.slice(0, 200);
      const url = p.entry.url || '';
      const localUrl = /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(url);
      // External font/CDN fetches can be blocked in offline sandboxes; keep them out of runtime failures.
      if (/Failed to load resource/i.test(text) && url && !localUrl) {
        ignoredExternalResourceErrors++;
        return;
      }
      errors.push({ type: 'log', text, url: url.slice(0, 120) });
    });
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

    const pressKey = async (key, code, vk, text) => {
      const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, ...(text ? { text } : {}) });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    };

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

    // Interaction probes: scroll, click, keyboard, and local-date behavior.
    // These exercise paths the initial-load overflow scan cannot reach.
    const interactionIssues = [];
    const interactionChecks = [];
    const addIssue = (page, check, detail) => {
      interactionIssues.push({ page, check, detail });
      console.log(`INTERACTION ${page} [${check}]: ${detail}`);
    };
    const addCheck = (page, check, ok, detail = '') => {
      interactionChecks.push({ page, check, ok, detail });
      if (!ok) addIssue(page, check, detail);
    };
    const currentRuntimeErrors = () => errors.filter((e) => e.type !== 'network');

    for (const pageUrl of ['/en/index.html', '/bn/index.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await sleep(120);
      const before = await evalJs(cdp, `(() => {
        const h = document.querySelector('.hamburger');
        const r = h && h.getBoundingClientRect();
        return {
          hasSidebar: !!document.querySelector('.sidebar'),
          hamburgerVisible: !!(h && getComputedStyle(h).display !== 'none' && r.width > 0 && r.height > 0),
        };
      })()`);
      if (before.hamburgerVisible) {
        await evalJs(cdp, `(() => { const h = document.querySelector('.hamburger'); if (h) h.click(); return true; })()`);
        await sleep(120);
      }
      addCheck(pageUrl, 'hub-no-dead-menu', !before.hamburgerVisible, before.hamburgerVisible ? 'visible hamburger rendered without .sidebar' : 'no dead hamburger');
      await evalJs(cdp, `document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, document.documentElement.scrollHeight); true`);
      await sleep(150);
      const after = await evalJs(cdp, `(() => {
        const b = document.querySelector('.back-to-top');
        const r = b && b.getBoundingClientRect();
        return {
          scrollY: Math.round(window.scrollY),
          scrollable: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          bttVisible: !!(b && getComputedStyle(b).display !== 'none' && r.width > 0 && r.height > 0),
        };
      })()`);
      if (after.scrollY > 300) {
        addCheck(pageUrl, 'hub-back-to-top', after.bttVisible, `scrollY=${after.scrollY}, visible=${after.bttVisible}`);
      } else {
        addCheck(pageUrl, 'hub-back-to-top', true, `skipped: max scroll ${after.scrollable}px`);
      }
      const errs = currentRuntimeErrors();
      addCheck(pageUrl, 'hub-runtime-errors', errs.length === 0, errs.map((e) => e.text).join(' | '));
    }

    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await sleep(120);
      const initial = await evalJs(cdp, `(() => {
        const h = document.querySelector('.hamburger');
        const s = document.querySelector('.sidebar');
        const controls = h && h.getAttribute('aria-controls');
        const r = h && h.getBoundingClientRect();
        return {
          visible: !!(h && getComputedStyle(h).display !== 'none' && r.width > 0),
          expanded: h ? h.getAttribute('aria-expanded') : null,
          controls,
          controlsResolves: !!(controls && document.getElementById(controls) === s),
        };
      })()`);
      addCheck(pageUrl, 'menu-button-visible', initial.visible, String(initial.visible));
      addCheck(pageUrl, 'menu-aria-expanded-initial', initial.expanded === 'false', `aria-expanded=${initial.expanded}`);
      addCheck(pageUrl, 'menu-aria-controls', initial.controlsResolves, `aria-controls=${initial.controls}`);
      if (initial.visible) {
        await evalJs(cdp, `document.querySelector('.hamburger').click(); true`);
        await sleep(60);
        const open = await evalJs(cdp, `(() => { const h = document.querySelector('.hamburger'); const s = document.querySelector('.sidebar'); const o = document.querySelector('.sidebar-overlay'); return { active: s.classList.contains('active'), overlay: !!(o && o.classList.contains('active')), expanded: h.getAttribute('aria-expanded') }; })()`);
        addCheck(pageUrl, 'menu-open', open.active && open.overlay && open.expanded === 'true', JSON.stringify(open));
        await pressKey('Escape', 'Escape', 27);
        await sleep(80);
        const closed = await evalJs(cdp, `(() => { const h = document.querySelector('.hamburger'); const s = document.querySelector('.sidebar'); const o = document.querySelector('.sidebar-overlay'); return { active: s.classList.contains('active'), overlay: !!(o && o.classList.contains('active')), expanded: h.getAttribute('aria-expanded') }; })()`);
        addCheck(pageUrl, 'menu-escape-close', !closed.active && !closed.overlay && closed.expanded === 'false', JSON.stringify(closed));
        await evalJs(cdp, `document.querySelector('.hamburger').click(); true`);
        await sleep(40);
        await evalJs(cdp, `document.querySelector('.sidebar-overlay').click(); true`);
        await sleep(40);
        const closed2 = await evalJs(cdp, `(() => { const h = document.querySelector('.hamburger'); const s = document.querySelector('.sidebar'); const o = document.querySelector('.sidebar-overlay'); return { active: s.classList.contains('active'), overlay: !!(o && o.classList.contains('active')), expanded: h.getAttribute('aria-expanded') }; })()`);
        addCheck(pageUrl, 'menu-overlay-close', !closed2.active && !closed2.overlay && closed2.expanded === 'false', JSON.stringify(closed2));
      }
      const errs = currentRuntimeErrors();
      addCheck(pageUrl, 'menu-runtime-errors', errs.length === 0, errs.map((e) => e.text).join(' | '));
    }

    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await evalJs(cdp, `localStorage.removeItem('habit_streaks'); true`);
      await goto(base + pageUrl, 375, 812, true);
      await sleep(120);
      const cell = await evalJs(cdp, `(() => {
        const el = document.querySelector('.habit-day.today');
        if (!el) return { found: false };
        return {
          found: true,
          tag: el.tagName,
          tabIndex: el.tabIndex,
          pressed: el.getAttribute('aria-pressed'),
          label: el.getAttribute('aria-label') || '',
          title: el.title || '',
        };
      })()`);
      addCheck(pageUrl, 'tracker-today-present', cell.found, JSON.stringify(cell));
      if (!cell.found) continue;
      addCheck(pageUrl, 'tracker-today-button', cell.tag === 'BUTTON', `tag=${cell.tag}`);
      addCheck(pageUrl, 'tracker-today-tabindex', cell.tabIndex >= 0, `tabIndex=${cell.tabIndex}`);
      addCheck(pageUrl, 'tracker-today-state', cell.pressed === 'true' || cell.pressed === 'false', `aria-pressed=${cell.pressed}`);
      addCheck(pageUrl, 'tracker-today-name', cell.label.trim().length > 0, `aria-label=${cell.label}`);
      if (cell.tag === 'BUTTON') {
        // Parity: both EN and BN toggle with Enter and Space.
        for (const keyName of ['Enter', 'Space']) {
          await evalJs(cdp, `document.querySelector('.habit-day.today').focus(); true`);
          const before = await evalJs(cdp, `document.querySelector('.habit-day.today').getAttribute('aria-pressed')`);
          if (keyName === 'Enter') await pressKey('Enter', 'Enter', 13, '\r');
          else await pressKey(' ', 'Space', 32, ' ');
          await sleep(120);
          const after = await evalJs(cdp, `(() => {
            const el = document.querySelector('.habit-day.today');
            const d = new Date(); const p = (n) => String(n).padStart(2, '0');
            const key = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
            const habits = JSON.parse(localStorage.getItem('habit_streaks') || '{}');
            return {
              pressed: el && el.getAttribute('aria-pressed'),
              focused: document.activeElement === el,
              stored: habits[key],
              hasKey: Object.prototype.hasOwnProperty.call(habits, key),
            };
          })()`);
          const expectedPressed = before === 'true' ? 'false' : 'true';
          const expectedStored = before !== 'true';
          addCheck(pageUrl, `tracker-keyboard-toggle-${keyName}`, after.pressed === expectedPressed && after.hasKey && after.stored === expectedStored, `before=${before} after=${JSON.stringify(after)}`);
          addCheck(pageUrl, `tracker-focus-restored-${keyName}`, after.focused, `activeElementIsToday=${after.focused}`);
        }
      }
      await evalJs(cdp, `localStorage.removeItem('habit_streaks'); true`);
      const errs = currentRuntimeErrors();
      addCheck(pageUrl, 'tracker-runtime-errors', errs.length === 0, errs.map((e) => e.text).join(' | '));
    }

    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      const baseIds = [
        ...Array.from({ length: 8 }, (_, i) => `parenting-${String(i + 1).padStart(2, '0')}`),
        ...Array.from({ length: 10 }, (_, i) => `salat-${String(i + 1).padStart(2, '0')}`),
        ...Array.from({ length: 10 }, (_, i) => `siyam-${String(i + 1).padStart(2, '0')}`),
      ];
      const seeded = JSON.stringify({ completed: [...baseIds, 'parenting-01-quiz'], milestones: [] });
      await evalJs(cdp, `localStorage.setItem('user_progress', ${JSON.stringify(seeded)}); true`);
      await goto(base + pageUrl, 375, 812, true);
      await sleep(120);
      const progress = await evalJs(cdp, `(() => {
        const text = document.querySelector('.progress-text');
        const circle = document.querySelector('.progress-ring__circle');
        return { text: text ? text.textContent.trim() : null, offset: circle ? parseFloat(circle.style.strokeDashoffset) : NaN };
      })()`);
      addCheck(pageUrl, 'progress-capped-100', progress.text === '100%' && Number.isFinite(progress.offset) && progress.offset >= -0.01, JSON.stringify(progress));
      await evalJs(cdp, `localStorage.removeItem('user_progress'); true`);
    }

    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await evalJs(cdp, `localStorage.removeItem('sanctuary_mode'); true`);
      await goto(base + pageUrl, 375, 812, true);
      const initial = await evalJs(cdp, `(() => { const b = document.querySelector('.sanctuary-toggle'); return { found: !!b, pressed: b && b.getAttribute('aria-pressed') }; })()`);
      addCheck(pageUrl, 'sanctuary-aria-pressed-initial', initial.found && initial.pressed === 'false', JSON.stringify(initial));
      if (initial.found) {
        await evalJs(cdp, `document.querySelector('.sanctuary-toggle').click(); true`);
        await sleep(50);
        const on = await evalJs(cdp, `(() => { const b = document.querySelector('.sanctuary-toggle'); return { pressed: b.getAttribute('aria-pressed'), mode: document.body.classList.contains('sanctuary-mode'), stored: localStorage.getItem('sanctuary_mode') }; })()`);
        addCheck(pageUrl, 'sanctuary-aria-pressed-on', on.pressed === 'true' && on.mode && on.stored === 'active', JSON.stringify(on));
        await evalJs(cdp, `document.querySelector('.sanctuary-toggle').click(); true`);
        await sleep(50);
        const off = await evalJs(cdp, `(() => { const b = document.querySelector('.sanctuary-toggle'); return { pressed: b.getAttribute('aria-pressed'), mode: document.body.classList.contains('sanctuary-mode'), stored: localStorage.getItem('sanctuary_mode') }; })()`);
        addCheck(pageUrl, 'sanctuary-aria-pressed-off', off.pressed === 'false' && !off.mode && off.stored === 'inactive', JSON.stringify(off));
      }
      await evalJs(cdp, `localStorage.removeItem('sanctuary_mode'); true`);
    }

    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await evalJs(cdp, `window.__scrollCalls = []; window.scrollTo = (...args) => window.__scrollCalls.push(args); true`);
      await evalJs(cdp, `document.querySelector('.back-to-top').click(); true`);
      const normal = await evalJs(cdp, `window.__scrollCalls[window.__scrollCalls.length - 1] || null`);
      await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await evalJs(cdp, `window.__scrollCalls = []; document.querySelector('.back-to-top').click(); true`);
      const reduced = await evalJs(cdp, `window.__scrollCalls[window.__scrollCalls.length - 1] || null`);
      await cdp.send('Emulation.setEmulatedMedia', { media: '', features: [] }).catch(() => {});
      const normalBehavior = normal && normal[0] && normal[0].behavior;
      const reducedBehavior = reduced && reduced[0] && reduced[0].behavior;
      addCheck(pageUrl, 'back-to-top-normal-motion', normalBehavior === 'smooth', `behavior=${normalBehavior}`);
      addCheck(pageUrl, 'back-to-top-reduced-motion', reducedBehavior === 'auto', `behavior=${reducedBehavior}`);
    }

    // Local-date regression: 2026-12-19T19:30Z is 2026-12-20 01:30 in Asia/Dhaka.
    for (const pageUrl of ['/en/parenting/chapter-01.html', '/bn/parenting/chapter-01.html']) {
      await goto(base + pageUrl, 375, 812, true);
      await evalJs(cdp, `localStorage.removeItem('habit_streaks'); localStorage.removeItem('user_progress'); true`);
      await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Dhaka' });
      const { identifier } = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
        source: `(() => {
          const RealDate = Date;
          const fixed = RealDate.parse('2026-12-19T19:30:00Z');
          window.Date = class extends RealDate {
            constructor(...args) { if (args.length === 0) super(fixed); else super(...args); }
            static now() { return fixed; }
          };
        })();`,
      });
      try {
        await goto(base + pageUrl, 375, 812, true);
        await sleep(120);
        const dateCheck = await evalJs(cdp, `(() => {
          const el = document.querySelector('.habit-day.today');
          return { found: !!el, title: el ? el.title : '', label: el ? (el.getAttribute('aria-label') || '') : '' };
        })()`);
        addCheck(pageUrl, 'tracker-local-date-label', dateCheck.found && dateCheck.title === '2026-12-20', `expected 2026-12-20, got title=${dateCheck.title}`);
        if (dateCheck.found && dateCheck.title === '2026-12-20') {
          await evalJs(cdp, `document.querySelector('.habit-day.today').click(); true`);
          await sleep(100);
          const stored = await evalJs(cdp, `(() => { const h = JSON.parse(localStorage.getItem('habit_streaks') || '{}'); return { keys: Object.keys(h), value: h['2026-12-20'], old: h['2026-12-19'] }; })()`);
          addCheck(pageUrl, 'tracker-local-date-key', stored.value === true && stored.old === undefined, JSON.stringify(stored));
        }
      } finally {
        await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier }).catch(() => {});
        await cdp.send('Emulation.setTimezoneOverride', { timezoneId: '' }).catch(() => {});
        await evalJs(cdp, `localStorage.removeItem('habit_streaks'); true`).catch(() => {});
      }
    }

    console.log(`\nInteraction probes: ${interactionChecks.length} checks, ${interactionIssues.length} issue(s)`);
    for (const i of interactionIssues.slice(0, 20)) console.log('  INTERACTION', JSON.stringify(i));
    if (ignoredExternalResourceErrors) console.log(`External resource failures ignored (sandbox network): ${ignoredExternalResourceErrors}`);

    const report = { pages: pages.length, widths, overflowIssues, consoleIssues, tapIssues, denseControls, darkIssues, interactionIssues, interactionChecks, ignoredExternalResourceErrors };
    fs.writeFileSync(path.join(ROOT, 'tasks', 'browser_qa_report.json'), JSON.stringify(report, null, 2));
    if (overflowIssues.length || consoleIssues.length || tapIssues.length || darkIssues.length || interactionIssues.length) exitCode = 1;
    ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
  process.exit(exitCode);
}

main().catch((e) => { console.error(e); process.exit(2); });
