/**
 * Keyboard walkthrough + screen-reader readiness QA (no npm dependencies).
 *
 * Serves the repo, drives headless Chrome over the DevTools protocol and, for key
 * EN/BN pages:
 * - tabs through the page and records the focus order (hidden focus, duplicates,
 *   missing focus indicators, unreachable focusables)
 * - activates controls with the keyboard: skip link, sidebar menu (Enter/Escape),
 *   tracker today cell (Enter/Space, aria-pressed)
 * - inspects the accessibility tree for interactive nodes without an accessible name
 *
 * This is machine evidence for the D-06 keyboard gate and a proxy for the
 * screen-reader gate; a human screen-reader walkthrough is still required.
 *
 * Run: node tasks/keyboard_qa.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEBUG_PORT = 9343;
const MAX_TABS = 120;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const candidates = [];
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  if (process.platform === 'win32') {
    for (const base of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]) {
      if (base) candidates.push(path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  } else {
    for (const dir of pathDirs) for (const name of ['google-chrome', 'chromium', 'chromium-browser']) candidates.push(path.join(dir, name));
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium');
  }
  const found = candidates.find((p) => { try { return fs.existsSync(p); } catch { return false; } });
  if (!found) throw new Error('Chrome executable not found. Set CHROME_PATH.');
  return found;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.xml': 'application/xml; charset=utf-8' };

function startServer() {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, p === '/' ? 'index.html' : p.replace(/^\/+/, ''));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) { this.pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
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
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {}
    await sleep(200);
  }
  throw new Error('DevTools endpoint did not answer: ' + url);
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || 'evaluation failed');
  return res.result.value;
}

async function pressKey(cdp, key, code, vk, text) {
  const base = { key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk };
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, ...(text ? { text } : {}) });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
}

const tab = (cdp) => pressKey(cdp, 'Tab', 'Tab', 9);
const enter = (cdp) => pressKey(cdp, 'Enter', 'Enter', 13, '\r');
const space = (cdp) => pressKey(cdp, ' ', 'Space', 32, ' ');
const escape = (cdp) => pressKey(cdp, 'Escape', 'Escape', 27);

const ACTIVE_INFO = `(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return { key: 'body', tag: 'body' };
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const cls = typeof el.className === 'string' ? el.className : (el.className && el.className.baseVal) || '';
  const visible = !!(rect.width || rect.height) && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0;
  const indicator = (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none';
  return {
    key: el.tagName + '#' + (el.id || '') + '.' + cls + '|' + (el.textContent || '').trim().slice(0, 30),
    tag: el.tagName, id: el.id || '', cls: cls.slice(0, 50),
    text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50),
    href: el.getAttribute && el.getAttribute('href') || '',
    visible, indicator,
  };
})()`;

const FOCUSABLE_COUNT = `(() => {
  const sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';
  return [...document.querySelectorAll(sel)].filter((el) => {
    if (el.tabIndex < 0) return false;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0 && (r.width || r.height);
  }).length;
})()`;

async function goto(cdp, url) {
  await cdp.send('Page.navigate', { url });
  await sleep(700);
}

async function runPage(cdp, base, page, opts) {
  const result = { page, checks: [], issues: [] };
  const issue = (name, detail) => { result.issues.push({ name, detail }); };
  const pass = (name, detail = '') => result.checks.push({ name, ok: true, detail });

  await goto(cdp, base + page);
  const focusable = await evalJs(cdp, FOCUSABLE_COUNT);
  const seq = [];
  for (let i = 0; i < Math.min(MAX_TABS, focusable + 10); i++) {
    await tab(cdp);
    const info = await evalJs(cdp, ACTIVE_INFO);
    if (!info || info.key === 'body') break;
    if (seq.length && info.key === seq[0].key) break; // wrapped around
    if (seq.length && info.key === seq[seq.length - 1].key) continue; // no movement
    seq.push(info);
  }
  result.tabs = seq.length;
  result.focusable = focusable;
  const invisible = seq.filter((s) => !s.visible);
  const noIndicator = seq.filter((s) => s.visible && !s.indicator);
  if (invisible.length) issue('hidden-element-focused', invisible.map((s) => `${s.tag}.${s.cls}`).join(', '));
  if (noIndicator.length) issue('missing-focus-indicator', noIndicator.map((s) => `${s.tag}.${s.cls} "${s.text}"`).join(' | '));
  if (seq.length < Math.min(focusable, MAX_TABS)) issue('unreachable-focusables', `tabbed ${seq.length} of ${focusable}`);
  const keys = seq.map((s) => s.key);
  const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
  if (dupes.length) issue('focus-trap-or-duplicate', [...new Set(dupes)].join(', '));
  result.firstFocus = seq[0] ? `${seq[0].tag} "${seq[0].text}"` : null;

  // Skip link: first Tab should reach it; Enter should move to the main content.
  if (opts.skipLink) {
    await goto(cdp, base + page);
    await tab(cdp);
    const first = await evalJs(cdp, ACTIVE_INFO);
    const isSkip = first.href === '#main-content' || /skip/i.test(first.cls) || /skip/i.test(first.text || '');
    if (!isSkip) issue('skip-link-not-first', JSON.stringify(first));
    else {
      await enter(cdp);
      await sleep(300);
      const after = await evalJs(cdp, `({ hash: location.hash, active: document.activeElement ? document.activeElement.tagName + '#' + (document.activeElement.id || '') : '' })`);
      if (after.hash !== '#main-content' && !/MAIN/.test(after.active)) issue('skip-link-does-not-move-focus', JSON.stringify(after));
      else pass('skip-link', JSON.stringify(after));
    }
  }

  // Sidebar menu with the keyboard at 375px.
  if (opts.menu) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 800, deviceScaleFactor: 1, mobile: true });
    await goto(cdp, base + page);
    const opened = await evalJs(cdp, `(async () => {
      const btn = document.querySelector('[aria-controls]');
      if (!btn) return { error: 'no menu button' };
      btn.focus();
      return { id: btn.id || '', expanded: btn.getAttribute('aria-expanded') };
    })()`);
    if (opened.error) issue('menu-button-missing', opened.error);
    else {
      await enter(cdp);
      await sleep(250);
      const isOpen = await evalJs(cdp, `document.querySelector('[aria-controls]').getAttribute('aria-expanded')`);
      await escape(cdp);
      await sleep(250);
      const isClosed = await evalJs(cdp, `document.querySelector('[aria-controls]').getAttribute('aria-expanded')`);
      if (isOpen !== 'true' || isClosed !== 'false') issue('menu-keyboard-toggle', `after Enter=${isOpen}, after Escape=${isClosed}`);
      else pass('menu-enter-escape', `Enter -> ${isOpen}, Escape -> ${isClosed}`);
    }
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  }

  // Tracker today cell with Enter/Space.
  if (opts.tracker) {
    await goto(cdp, base + page);
    const toggled = await evalJs(cdp, `(async () => {
      const btn = document.querySelector('.habit-day.today');
      if (!btn) return { error: 'no today cell' };
      const before = btn.getAttribute('aria-pressed');
      btn.focus();
      return { before, tag: btn.tagName, name: btn.getAttribute('aria-label') || '' };
    })()`);
    if (toggled.error) issue('tracker-today-missing', toggled.error);
    else {
      await enter(cdp);
      await sleep(400);
      const afterEnter = await evalJs(cdp, `document.querySelector('.habit-day.today') && document.querySelector('.habit-day.today').getAttribute('aria-pressed')`);
      await space(cdp);
      await sleep(400);
      const afterSpace = await evalJs(cdp, `document.querySelector('.habit-day.today') && document.querySelector('.habit-day.today').getAttribute('aria-pressed')`);
      if (afterEnter === toggled.before || afterSpace === afterEnter) issue('tracker-enter-space-toggle', `${toggled.before} -> Enter ${afterEnter} -> Space ${afterSpace}`);
      else pass('tracker-enter-space', `${toggled.before} -> ${afterEnter} -> ${afterSpace}`);
    }
  }

  // Accessibility tree: interactive nodes must have names.
  await cdp.send('Accessibility.enable');
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const interactiveRoles = new Set(['button', 'link', 'checkbox', 'textbox', 'combobox', 'radio', 'switch', 'tab', 'menuitem']);
  const interactive = nodes.filter((n) => !n.ignored && interactiveRoles.has(n.role && n.role.value));
  const unnamed = interactive.filter((n) => !((n.name && n.name.value) || '').trim());
  result.axInteractive = interactive.length;
  if (unnamed.length) issue('unnamed-interactive', unnamed.slice(0, 6).map((n) => n.role.value).join(', '));
  else pass('ax-interactive-named', `${interactive.length} interactive nodes named`);
  return result;
}

async function main() {
  const chromePath = findChrome();
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'jannah-kbd-'));
  const chrome = spawn(chromePath, [...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  try {
    const targets = await waitForJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

    const pages = [
      { page: '/en/index.html', opts: { skipLink: true } },
      { page: '/bn/index.html', opts: { skipLink: true } },
      { page: '/en/parenting/chapter-01.html', opts: { skipLink: true, menu: true } },
      { page: '/bn/salat/module-01.html', opts: { skipLink: true, menu: true } },
      { page: '/en/siyam/tracker.html', opts: { skipLink: true, tracker: true } },
      { page: '/bn/siyam/tracker.html', opts: { skipLink: true, tracker: true } },
    ];
    const results = [];
    for (const p of pages) {
      const r = await runPage(cdp, base, p.page, p.opts);
      results.push(r);
      console.log(`${r.issues.length ? 'FAIL' : 'PASS'} ${r.page} - tabs ${r.tabs}/${r.focusable}, first focus: ${r.firstFocus}`);
      for (const i of r.issues) console.log(`   issue: ${i.name} - ${i.detail}`);
    }
    ws.close();
    const report = { date: new Date().toISOString(), pages: results };
    fs.writeFileSync(path.join(ROOT, 'tasks', 'keyboard_qa_report.json'), JSON.stringify(report, null, 2));
    const totalIssues = results.reduce((n, r) => n + r.issues.length, 0);
    console.log(`\nKeyboard/AX walkthrough: ${results.length} pages, ${totalIssues} issue(s)`);
    process.exit(totalIssues ? 1 : 0);
  } finally {
    try { chrome.kill(); } catch {}
    server.close();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
}

main().catch((e) => { console.error(e); process.exit(2); });
