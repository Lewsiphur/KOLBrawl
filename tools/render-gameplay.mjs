// Deterministic stage stills + gameplay montage. usage: node tools/render-gameplay.mjs [stills|video|probe|all]
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const what = process.argv[2] || 'all';
const PORT = 9300 + Math.floor(Math.random() * 500);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// Montage segments (scripted director events on top of CPU-vs-CPU AI)
export const SEGMENTS = [
  { stage: 'ftx-arena', fighters: ['rex', 'frisk'], cpu: [true, true], stocks: 2, seed: 7, seconds: 13.5, orbs: false, autoHazards: false,
    director: [ { t: 0, type: 'card', text: 'FTX ARENA', sub: 'LEWTENANT REX vs FRISK', dur: 1.6 }, { t: 2.6, type: 'hazard' }, { t: 4.6, type: 'spawnOrb', near: 0, dx: 1.6, only: 0 },
      { t: 8.0, type: 'grantFinisher', p: 0 }, { t: 7.0, type: 'forceFinisher', p: 0 } ] },
  { stage: 'ftx-hq-bahamas', fighters: ['rex', 'frisk'], cpu: [true, true], stocks: 1, seed: 11, seconds: 13.5, orbs: false, autoHazards: false, percents: [48, 35],
    director: [ { t: 0, type: 'card', text: 'FTX HQ BAHAMAS', sub: 'FINAL STOCK', dur: 1.6 }, { t: 1.2, type: 'hazard' }, { t: 4.0, type: 'spawnOrb', near: 1, dx: -1.6, only: 1 },
      { t: 7.0, type: 'grantFinisher', p: 1 }, { t: 6.4, type: 'forceFinisher', p: 1 } ] },
];
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.log('console:', m.text()); });
  const open = async (w, h) => { await page.setViewport({ width: w, height: h }); await page.goto('http://127.0.0.1:' + PORT + '/play.html?capture=1'); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready); };
  if (what === 'stills' || what === 'all') {
    await open(1600, 900);
    for (const st of ['ftx-arena', 'ftx-hq-bahamas']) {
      await page.evaluate((st) => window.KB.startMatch({ stage: st, fighters: ['rex', 'frisk'], cpu: [false, false], idle: true, orbs: false, autoHazards: false }), st);
      await page.evaluate(() => window.KB.step(40));
      await page.evaluate(() => window.KB.heroShot(1600, 900));
      await page.screenshot({ path: path.join(ROOT, 'previews/stage-' + st + '.png') }); console.log('still', st);
    }
  }
  if (what === 'probe') {
    await open(1280, 720);
    for (const seg of SEGMENTS) {
      await page.evaluate((s) => window.KB.startMatch(s), seg);
      for (let s = 0; s < seg.seconds * 2; s++) { const st = await page.evaluate(() => window.KB.step(30)); console.log(seg.stage, st.t.toFixed(1), JSON.stringify(st.p), st.over ? 'OVER' : ''); }
    }
  }
  if (what === 'video' || what === 'all') {
    await open(1280, 720);
    const dir = '/tmp/kolbrawl-gameplay'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    let idx = 0; const t0 = Date.now();
    for (const seg of SEGMENTS) {
      await page.evaluate((s) => window.KB.startMatch(s), seg);
      const n = Math.round(seg.seconds * 30);
      for (let i = 0; i < n; i++) {
        const st = await page.evaluate(() => { const s = window.KB.step(2); window.KB.render(1280, 720); return s; });
        await page.screenshot({ path: dir + '/f' + String(idx++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
        if (i % 60 === 0) console.log(seg.stage, i, '/', n, JSON.stringify(st.p), ((Date.now() - t0) / 1000).toFixed(0) + 's');
      }
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/f%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(ROOT, 'previews/gameplay-preview.mp4')]);
    console.log('video ok', idx, 'frames');
  }
} finally { await browser.close(); server.kill(); }
