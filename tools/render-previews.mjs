// Deterministic preview renderer: headless Chrome + ffmpeg.
// usage: node tools/render-previews.mjs <roster id> [hero|glb|video|frames|all]  (ids come from characters/registry.js)
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CHARS = {
  rex: { glb: 'characters/lewtenant-rex/lewtenant-rex.glb', prefix: 'previews/lewtenant-rex' },
  frisk: { glb: 'characters/frisk/frisk.glb', prefix: 'previews/frisk' },
};
const { ROSTER } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(ROOT, 'characters/registry.js'), 'utf8')));
for (const e of ROSTER) if (!CHARS[e.id]) CHARS[e.id] = { glb: 'characters/' + e.module.replace('./', '').replace(/\.js$/, '.glb'), prefix: 'previews/' + e.id };
const char = process.argv[2]; const what = process.argv[3] || 'all';
if (!CHARS[char]) { console.error('usage: node tools/render-previews.mjs <' + Object.keys(CHARS).join('|') + '> [hero|glb|video|frames|all]'); process.exit(1); }
const out = CHARS[char];
const PORT = 8765 + Math.floor(Math.random() * 500);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  const open = async (w, h) => { await page.setViewport({ width: w, height: h }); await page.goto('http://127.0.0.1:' + PORT + '/index.html?capture=1&char=' + char); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 300)); };
  if (what === 'hero' || what === 'all') {
    await open(1024, 1024); await page.evaluate(() => window.renderHero());
    await page.screenshot({ path: path.join(ROOT, out.prefix + '-hero.png') }); console.log('hero ok');
  }
  if (what === 'glb' || what === 'all') {
    await open(1024, 1024);
    const b64 = await page.evaluate(() => window.exportGLBBase64());
    fs.writeFileSync(path.join(ROOT, out.glb), Buffer.from(b64, 'base64')); console.log('glb ok', b64.length * 0.75 | 0, 'bytes');
  }
  if (what === 'frames' || what === 'video' || what === 'all') {
    await open(1280, 720);
    const fps = 30, total = await page.evaluate(() => window.TOTAL), n = Math.round(total * fps);
    const dir = '/tmp/kolbrawl-frames-' + char; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const list = what === 'frames' ? [0.08, 0.24, 0.4, 0.5, 0.6, 0.66, 0.72, 0.8].map((f) => Math.round(f * n)) : [...Array(n).keys()];
    const t0 = Date.now();
    for (const i of list) {
      await page.evaluate((T) => window.renderTimeline(T, 1280, 720), i / fps);
      await page.screenshot({ path: dir + '/f' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 93 });
      if (i % 90 === 0) console.log('frame', i, '/', n, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    if (what !== 'frames') {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', dir + '/f%04d.jpg', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(ROOT, out.prefix + '-preview.mp4')]);
      console.log('video ok', n, 'frames');
    }
  }
} finally { await browser.close(); server.kill(); }
