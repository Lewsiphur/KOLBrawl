// Ultimate (finisher) captures in the real engine: contact sheets, per-fighter hero frames and the back-to-back showcase clip.
// usage: node tools/render-ultimates.mjs [sheet|hero|video|all] [ids...]
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const what = process.argv[2] || 'all';
const IDS = process.argv.slice(3).length ? process.argv.slice(3) : ['frankdgods', 'toly', 'loshmi', 'vo'];
const STAGE = { frankdgods: 'ftx-arena', toly: 'ftx-hq-bahamas', loshmi: 'ftx-arena', vo: 'ftx-hq-bahamas' };
const HERO_T = { frankdgods: 1.74, toly: 1.94, loshmi: 1.79, vo: 1.84 }; // ~impact + 0.04 (after the hit-stop freeze) // finisher-time of the hero frame (just around impact)
const PORT = 9100 + Math.floor(Math.random() * 150);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.log('console:', m.text()); });
  const open = async (w, h) => { await page.setViewport({ width: w, height: h }); await page.goto('http://127.0.0.1:' + PORT + '/play.html?capture=1'); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready); };
  // set up a duel: fighter on the left, Rex (idle dummy at 80%) on the right; returns the finisher duration
  const setup = (id) => page.evaluate(async (id, st) => {
    const g = window.KB.game; await window.KB.startMatch({ stage: st, fighters: [id, 'rex'], cpu: [false, false], idle: true, orbs: false, autoHazards: false, stocks: 2, percents: [35, 80] });
    window.KB.step(30); const f = g.fighters[0], o = g.fighters[1]; f.x = -3.2; f.facing = 1; o.x = 2.6; o.facing = -1; f.yaw = o.yaw = null; window.KB.step(12);
    g.updateCamera(true); return f.entry.finisher.duration;
  }, id, STAGE[id]);
  const fire = () => page.evaluate(() => { const g = window.KB.game, f = g.fighters[0]; f.hasFinisher = true; f.startFinisher({ x: 0 }); });
  const advanceTo = (T) => page.evaluate((T) => { const g = window.KB.game, f = g.fighters[0]; let n = 0; while (f.state === 'finisher' ? f.finT < T - 1e-6 : false) { g.step([]); if (++n % 2 === 0) window.KB.render(640, 360); if (n > 2000) break; } }, T);
  if (what === 'sheet' || what === 'all') {
    await open(640, 360);
    for (const id of IDS) {
      const dur = await setup(id); const imp = await page.evaluate(() => window.KB.game.fighters[0].entry.finisher.impact);
      await fire(); const dir = '/tmp/kb-ult-' + id; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const times = [0.25, 0.7, 1.05, 1.35, imp - 0.12, imp + 0.05, imp + 0.35, dur - 0.4];
      for (const [i, T] of times.entries()) { await advanceTo(T); await page.evaluate(() => window.KB.render(640, 360)); await page.screenshot({ path: dir + '/s' + i + '.jpg', type: 'jpeg', quality: 88 }); }
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', dir + '/s%d.jpg', '-vf', 'tile=4x2', '-frames:v', '1', '/tmp/kb-ult-sheet-' + id + '.jpg']); console.log('sheet', id);
    }
  }
  if (what === 'pick') { // candidate hero times around impact
    await open(640, 360);
    for (const id of IDS) { const imp = (await setup(id), await page.evaluate(() => window.KB.game.fighters[0].entry.finisher.impact)); await fire(); const dir = '/tmp/kb-pick-' + id; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      const ts = [imp - 0.06, imp + 0.06, imp + 0.14, imp + 0.22, imp + 0.32]; for (const [i, T] of ts.entries()) { await advanceTo(T); await page.evaluate(() => window.KB.render(640, 360)); await page.screenshot({ path: dir + '/p' + i + '.jpg', type: 'jpeg', quality: 88 }); }
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', dir + '/p%d.jpg', '-vf', 'tile=5x1', '-frames:v', '1', '/tmp/kb-pick-' + id + '.jpg']); console.log('pick', id, ts.map((t) => t.toFixed(2)).join(' ')); }
  }
  if (what === 'hero' || what === 'all') {
    await open(1280, 720);
    for (const id of IDS) {
      await setup(id); await fire(); await advanceTo(HERO_T[id]);
      await page.evaluate(() => { const g = window.KB.game; for (let i = 0; i < 8; i++) window.KB.render(1280, 720); });
      await page.screenshot({ path: path.join(ROOT, 'previews/' + id + '-ultimate.png') }); console.log('ultimate hero', id);
    }
  }
  if (what === 'video' || what === 'all') {
    await open(1280, 720);
    const dir = '/tmp/kb-ult-video'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    let idx = 0; const t0 = Date.now();
    for (const id of IDS) {
      const dur = await setup(id);
      const lead = 18, tailN = Math.round((dur + 1.1) * 30);
      for (let i = 0; i < lead + tailN; i++) {
        if (i === lead) await fire();
        await page.evaluate(() => { window.KB.step(2); window.KB.render(1280, 720); });
        await page.screenshot({ path: dir + '/f' + String(idx++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
      }
      console.log('video seg', id, idx, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/f%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(ROOT, 'previews/ultimates-v3.5.mp4')]);
    console.log('video ok', idx, 'frames');
  }
} finally { await browser.close(); server.kill(); }
