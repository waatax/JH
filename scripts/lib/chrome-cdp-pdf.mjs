// scripts/lib/chrome-cdp-pdf.mjs
// Zero-dependency Chrome/Edge DevTools Protocol (CDP) PDF & screenshot renderer using Node 24 native WebSocket.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function resolveChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge executable. Set CHROME_PATH.');
}

class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      }
    });
    const failAll = err => {
      for (const [, { reject }] of this.pending) reject(err);
      this.pending.clear();
    };
    this.ws.addEventListener('close', () => failAll(new Error('CDP WebSocket closed unexpectedly')));
    this.ws.addEventListener('error', () => failAll(new Error('CDP WebSocket error')));
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    const { frameTree } = await this.send('Page.getFrameTree');
    this.frameId = frameTree.frame.id;
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async setContent(html) {
    await this.send('Page.setDocumentContent', { frameId: this.frameId, html });
    await this.send('Runtime.evaluate', {
      expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
      awaitPromise: true
    });
  }

  async printToPdf(outPath, opts = {}) {
    const { data } = await this.send('Page.printToPDF', {
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<span></span>',
      generateTaggedPDF: true,
      generateDocumentOutline: true,
      ...opts
    });
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  }

  async screenshot(outPath, { width = 706, height = 1040 } = {}) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 2, mobile: false
    });
    await this.send('Emulation.setEmulatedMedia', { media: 'print' });
    await this.send('Runtime.evaluate', {
      expression: 'void document.body.offsetHeight; new Promise(r => setTimeout(r, 60))',
      awaitPromise: true
    });
    const { data } = await this.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    await this.send('Emulation.setEmulatedMedia', { media: '' });
    await this.send('Emulation.clearDeviceMetricsOverride');
  }

  close() {
    try { this.ws?.close(); } catch {}
  }
}

export async function launchChromePdfEngine(concurrency = 4) {
  const chromePath = resolveChromeExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jh-notes-pdf-'));
  const proc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-extensions',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--font-render-hinting=none',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsBrowserUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('Chrome CDP launch timeout: ' + buf)), 20000);
    proc.stderr.on('data', chunk => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', code => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited prematurely (${code}): ${buf}`));
    });
  });

  const port = new URL(wsBrowserUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pages = targets.filter(t => t.type === 'page');

  while (pages.length < concurrency) {
    const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    pages.push(await res.json());
  }

  const sessions = [];
  for (let i = 0; i < concurrency; i++) {
    const s = new CdpSession(pages[i].webSocketDebuggerUrl);
    await s.connect();
    sessions.push(s);
  }

  return {
    sessions,
    async close() {
      for (const s of sessions) s.close();
      const exited = new Promise(resolve => {
        proc.once('exit', resolve);
        setTimeout(resolve, 2500);
      });
      try { proc.kill(); } catch {}
      await exited;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          fs.rmSync(userDataDir, { recursive: true, force: true });
          break;
        } catch {
          await new Promise(r => setTimeout(r, 250));
        }
      }
    }
  };
}
