// Lewtenant v3.6 gameplay clip on the polished FTX Arena (Rex vs Frisk, deterministic CPU match + scripted finisher) (deterministic CPU match + scripted director: Rex gets the finisher at t=26 and it lands the final KO).
// usage: node tools/render-rex-vs-frank.mjs [seed=4] [stage=ftx-arena] [tailSeconds=2.4]
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const seed = +(process.argv[2] || 7), stage = process.argv[3] || 'ftx-arena', tail = +(process.argv[4] || 2.4); // end ~2.4s after GAME! (before a post-match coin hazard knocks Rex around)
const G = +(process.env.G || 19); // director: Rex granted the finisher + FrankDGods boosted to 80% so the ultimate is the final blow
const PORT = 9400 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.log('console:', m.text()); });
  await page.goto('http://127.0.0.1:' + PORT + '/play.html?capture=1'); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(async (stage, seed, G) => {
    const g = window.KB.game; window.LOG = [];
    if (!g.__w) { g.__w = 1; const h = g.hitFighter.bind(g), ro = g.ringOut.bind(g), go = g.hud.gameOver.bind(g.hud);
      g.hitFighter = (a, v, m, d) => { window.LOG.push({ t: +g.t.toFixed(2), att: a && a.entry.id, vic: v.entry.id, move: m.name, fin: !!a && m === a.entry.finisher }); return h(a, v, m, d); };
      g.ringOut = (f) => { window.LOG.push({ t: +g.t.toFixed(2), ko: f.entry.id, stocksLeft: f.stocks - 1 }); return ro(f); };
      g.hud.gameOver = (w) => { window.LOG.push({ t: +g.t.toFixed(2), game: w }); return go(w); }; }
    await window.KB.startMatch({ stage, fighters: ['rex', 'frisk'], cpu: [true, true], stocks: 2, seed, orbs: false, autoHazards: true,
      director: [ { t: 0, type: 'card', text: 'FTX ARENA', sub: 'LEWTENANT REX vs FRISK', dur: 1.8 },
        { t: G, type: 'percent', p: 1, value: 80 }, { t: G, type: 'grantFinisher', p: 0 }, { t: G + 0.3, type: 'forceFinisher', p: 0 } ] });
    window.LOG = []; return true;
  }, stage, seed, G);
  const dir = '/tmp/kb-gameplay36'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let idx = 0, overAt = null; const t0 = Date.now();
  for (let i = 0; i < 30 * 44; i++) {
    const st = await page.evaluate(() => { const s = window.KB.step(2); window.KB.render(1280, 720); return s; });
    await page.screenshot({ path: dir + '/f' + String(idx++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
    if (st.over && overAt == null) overAt = st.t;
    if (overAt != null && st.t >= overAt + tail) break;
    if (i % 90 === 0) console.log(i, st.t.toFixed(1), JSON.stringify(st.p), ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  const log = await page.evaluate(() => window.LOG);
  console.log('frames', idx, 'over', overAt);
  for (const l of log) console.log(JSON.stringify(l));
  const out = path.join(ROOT, 'previews/gameplay-v3.6.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/f%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', process.env.CRF || '26', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  fs.writeFileSync('/tmp/kb-gameplay36-log.json', JSON.stringify({ frames: idx, overAt, log }, null, 1));
  console.log('video ok', out);
} finally { await browser.close(); server.kill(); }
