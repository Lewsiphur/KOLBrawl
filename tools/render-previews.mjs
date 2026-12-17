// Deterministic preview renderer: headless Chrome + ffmpeg.
// usage: node tools/render-previews.mjs [hero|glb|video|frames|all]
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const what = process.argv[2] || 'all';
const PORT = 8765 + Math.floor(Math.random() * 500);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
try {
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('page:', m.text()); });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  const open = async (w, h) => { await page.setViewport({ width: w, height: h }); await page.goto('http://127.0.0.1:' + PORT + '/index.html?capture=1'); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready); };
  if (what === 'hero' || what === 'all') {
    await open(1024, 1024); await page.evaluate(() => window.renderHero());
    await page.screenshot({ path: path.join(ROOT, 'previews/lewtenant-rex-hero.png') }); console.log('hero ok');
  }
  if (what === 'glb' || what === 'all') {
    await open(1024, 1024);
    const b64 = await page.evaluate(() => window.exportGLBBase64());
    fs.writeFileSync(path.join(ROOT, 'characters/lewtenant-rex/lewtenant-rex.glb'), Buffer.from(b64, 'base64')); console.log('glb ok', b64.length * 0.75 | 0, 'bytes');
  }
  if (what === 'frames' || what === 'video' || what === 'all') {
    await open(1280, 720);
    const fps = 30, total = 10.7, n = Math.round(total * fps);
    const dir = '/tmp/kolbrawl-frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const list = what === 'frames' ? [30, 75, 140, 180, 200, 215, 240, 280] : [...Array(n).keys()];
    const t0 = Date.now();
    for (const i of list) {
      await page.evaluate((T) => window.renderTimeline(T, 1280, 720), i / fps);
      await page.screenshot({ path: dir + '/f' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 93 });
      if (i % 60 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    if (what !== 'frames') {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', dir + '/f%04d.jpg', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(ROOT, 'previews/lewtenant-rex-preview.mp4')]);
      console.log('video ok');
    }
  }
} finally { await browser.close(); server.kill(); }
