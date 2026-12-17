// v3.18 captures: 4-player select screenshot, 4-player battle screenshot, demo clip (select -> FIGHT -> 4P battle), battle-sim clip, and a live (non-capture) 4P smoke test.
// usage: node tools/render-v318.mjs [select|battle|demo|sim|smoke|all]
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const what = process.argv[2] || 'all';
const W = 1280, H = 720;
const PORT = 9700 + Math.floor(Math.random() * 200);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errors = 0;
const DEMO = ['rex', 'ansem', 'bandit', 'easy-eats-bodega'], SIM = ['toly', 'vo', 'razmer', 'raj-gokal'];
const encode = (dir, out) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/f%05d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
async function open(page, q = '?capture=1') {
  await page.goto('http://127.0.0.1:' + PORT + '/play.html' + q); await page.waitForFunction('window.__ready === true', { timeout: 60000 }); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => { window.__ai = (await import('./game/ai.js')).cpuInput; const imgs = [...document.images]; await Promise.all(imgs.map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); });
}
// demo match options: P1 + P2 HUMAN seats (driven by an autopilot in capture), P3 + P4 CPU
const demoDirector = [{ t: 0, type: 'card', text: 'FTX ARENA', sub: '4-PLAYER FREE-FOR-ALL · GO!', dur: 1.6 },
  { t: 5.2, type: 'percent', p: 1, value: 95 }, { t: 5.2, type: 'percent', p: 3, value: 95 }, { t: 5.2, type: 'grantFinisher', p: 0 }, { t: 5.5, type: 'forceFinisher', p: 0 },
  { t: 10.5, type: 'percent', p: 0, value: 90 }, { t: 10.5, type: 'grantFinisher', p: 2 }, { t: 10.8, type: 'forceFinisher', p: 2 }];
const stepFn = () => { // in-page: one sim step where HUMAN seats get autopilot input (same brain as the CPU)
  const g = window.KB.game; g.step(g.fighters.map((f) => (f.cpu ? undefined : window.__ai(g, f)))); };
async function prepDemoSelect(page) {
  await page.evaluate((DEMO) => { const KB = window.KB; KB.showSelect(4); KB.setStage('ftx-arena'); for (let i = 0; i < 4; i++) KB.setType(i, i < 2 ? 'human' : 'cpu'); }, DEMO);
}
async function logWrap(page) {
  await page.evaluate(() => { const g = window.KB.game; window.LOG = []; if (g.__w) return; g.__w = 1; const h = g.hitFighter.bind(g), ro = g.ringOut.bind(g), go = g.hud.gameOver.bind(g.hud);
    g.hitFighter = (a, v, m, d) => { window.LOG.push({ t: +g.t.toFixed(2), att: a && a.entry.id, vic: v.entry.id, move: m.name, fin: !!a && m === a.entry.finisher }); return h(a, v, m, d); };
    g.ringOut = (f) => { window.LOG.push({ t: +g.t.toFixed(2), ko: f.entry.id }); return ro(f); };
    g.hud.gameOver = (w, wf) => { window.LOG.push({ t: +g.t.toFixed(2), game: w }); return go(w, wf); }; });
}
try {
  const page = await browser.newPage(); await page.setViewport({ width: W, height: H });
  page.on('pageerror', (e) => { errors++; console.log('pageerror:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) { errors++; console.log('console:', m.text()); } });
  if (what === 'select' || what === 'all') {
    await page.setViewport({ width: 1600, height: 900 }); await open(page); await prepDemoSelect(page);
    await page.evaluate((DEMO) => DEMO.forEach((id, i) => window.KB.pick(i, id)), DEMO);
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(ROOT, 'previews/v3.18-select-4p.png') }); console.log('select ok');
    await page.setViewport({ width: W, height: H });
  }
  if (what === 'battle' || what === 'all') {
    await page.setViewport({ width: 1600, height: 900 }); await open(page); await logWrap(page);
    await page.evaluate(async (DEMO, dd) => { const KB = window.KB; KB.showSelect(4); DEMO.forEach((id, i) => { KB.pick(i, id); KB.setType(i, i < 2 ? 'human' : 'cpu'); }); KB.setStage('ftx-arena');
      await KB.fight({ seed: 7, stocks: 3, orbs: false, autoHazards: false, director: dd }); }, DEMO, demoDirector);
    const info = await page.evaluate((stepS) => { const step = new Function('return ' + stepS)(); const g = window.KB.game; let n = 0;
      while (g.t < 3.0) { step(); if (++n % 4 === 0) window.KB.render(1600, 900); }
      let c0 = window.LOG.length; while (g.t < 9) { step(); if (++n % 4 === 0) window.KB.render(1600, 900); if (window.LOG.length > c0) { c0 = window.LOG.length; const L = window.LOG[c0 - 1]; if (!g.cinematic && L.move && g.cam.d < 24 && g.fighters.every((f) => f.state !== 'dead' && f.state !== 'respawn')) break; } }
      for (let i = 0; i < 2; i++) { step(); window.KB.render(1600, 900); } window.KB.render(1600, 900); return { t: g.t, last: window.LOG[window.LOG.length - 1] }; }, stepFn.toString());
    await page.screenshot({ path: path.join(ROOT, 'previews/v3.18-battle-4p.png') }); console.log('battle ok', JSON.stringify(info));
    await page.setViewport({ width: W, height: H });
  }
  if (what === 'demo' || what === 'all') {
    await open(page); await logWrap(page); await prepDemoSelect(page);
    const dir = '/tmp/kb-demo4p'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let idx = 0;
    const shot = async () => page.screenshot({ path: dir + '/f' + String(idx++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
    const hold = async (n) => { for (let i = 0; i < n; i++) { await shot(); await new Promise((r) => setTimeout(r, 33)); } };
    await hold(20);
    // cursors walk to their fighters (P1 already on Rex)
    const ids = await page.evaluate(() => { const g = []; document.querySelectorAll('.fc .nm').forEach((n) => g.push(n.textContent)); return g; });
    const roster = await page.evaluate(() => import('./characters/registry.js').then((m) => m.ROSTER.map((r) => r.id)));
    for (let k = 0; k < 14; k++) {
      const moved = await page.evaluate((DEMO, roster) => { let any = false; for (let s = 1; s < 4; s++) { const cur = roster.indexOf(window.KB.sel.picks[s]), tgt = roster.indexOf(DEMO[s]); if (cur !== tgt) { any = true; const dy = Math.floor(tgt / 6) - Math.floor(cur / 6); if (dy) window.KB.nav(s, 0, Math.sign(dy)); else window.KB.nav(s, Math.sign(tgt - cur), 0); } } return any; }, DEMO, roster);
      await hold(4); if (!moved) break;
    }
    await page.evaluate(() => window.KB.pick(0, 'rex')); await hold(30);
    await page.evaluate(() => { const b = document.querySelector('#start'); b.style.transform = 'skewX(-10deg) scale(.92)'; b.style.boxShadow = '0 0 0 .6vh #fff'; }); await hold(6);
    await page.evaluate(async (dd) => { document.querySelector('#start').style.cssText = ''; await window.KB.fight({ seed: 7, stocks: 3, orbs: false, autoHazards: false, director: dd }); }, demoDirector);
    let overAt = null;
    for (let i = 0; i < 30 * 19; i++) {
      const st = await page.evaluate((stepS) => { const step = new Function('return ' + stepS)(); step(); step(); window.KB.render(1280, 720); const g = window.KB.game; return { t: g.t, over: g.over }; }, stepFn.toString());
      await shot(); if (st.over && overAt == null) overAt = st.t; if (overAt != null && st.t > overAt + 2.5) break; if (st.t > 18.3) break;
    }
    const log = await page.evaluate(() => window.LOG); console.log('demo frames', idx, 'kos', JSON.stringify(log.filter((l) => l.ko || l.game)), 'fins', log.filter((l) => l.fin).length, 'hits', log.length);
    encode(dir, path.join(ROOT, 'previews/demo-4p-v3.18.mp4')); console.log('demo video ok');
  }
  if (what === 'sim' || what === 'all') {
    await open(page); await logWrap(page);
    await page.evaluate(async (SIM) => { await window.KB.startMatch({ stage: 'ftx-arena', fighters: SIM, cpu: [true, true, true, true], slots: [0, 1, 2, 3], stocks: 2, seed: 11, orbs: false, autoHazards: true,
      director: [{ t: 0, type: 'card', text: 'FTX ARENA', sub: 'TOLY · VO · RAZMER · RAJ GOKAL', dur: 1.8 },
        { t: 6, type: 'percent', p: 1, value: 85 }, { t: 6, type: 'percent', p: 2, value: 85 }, { t: 6, type: 'percent', p: 3, value: 85 }, { t: 6, type: 'grantFinisher', p: 0 }, { t: 6.3, type: 'forceFinisher', p: 0 },
        { t: 13, type: 'percent', p: 0, value: 95 }, { t: 13, type: 'percent', p: 2, value: 95 }, { t: 13, type: 'percent', p: 3, value: 95 }, { t: 13, type: 'grantFinisher', p: 1 }, { t: 13.3, type: 'forceFinisher', p: 1 },
        { t: 18, type: 'percent', p: 0, value: 140 }, { t: 18, type: 'percent', p: 1, value: 140 }, { t: 18, type: 'percent', p: 2, value: 140 }, { t: 18, type: 'percent', p: 3, value: 140 }] }); window.LOG = []; }, SIM);
    const dir = '/tmp/kb-sim4p'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let idx = 0, overAt = null;
    for (let i = 0; i < 30 * 25; i++) {
      const st = await page.evaluate(() => { const s = window.KB.step(2); window.KB.render(1280, 720); return s; });
      await page.screenshot({ path: dir + '/f' + String(idx++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 90 });
      if (st.over && overAt == null) overAt = st.t; if (overAt != null && st.t > overAt + 2.5) break; if (st.t > 24) break;
      if (i % 150 === 0) console.log('sim', st.t.toFixed(1), JSON.stringify(st.p));
    }
    const log = await page.evaluate(() => window.LOG); console.log('sim frames', idx, 'kos', JSON.stringify(log.filter((l) => l.ko || l.game)), 'fins', log.filter((l) => l.fin).length, 'hits', log.length);
    encode(dir, path.join(ROOT, 'previews/battle-sim-v3.18.mp4')); console.log('sim video ok');
  }
  if (what === 'smoke' || what === 'all') {
    // live page (no capture): opens straight into 4P select, FIGHT via the real button, real-time loop for a few seconds, Esc back to select
    await open(page, '?mode=4p');
    const s0 = await page.evaluate(() => ({ slots: document.querySelectorAll('.slot').length, active: [...document.querySelectorAll('.slot .ty')].map((b) => b.textContent), keys: document.querySelectorAll('.keys div').length }));
    await page.keyboard.press('KeyD'); await page.keyboard.press('KeyO'); await new Promise((r) => setTimeout(r, 200));
    const s1 = await page.evaluate(() => ({ p1: window.KB.sel.picks[0], t2: window.KB.sel.types[1] }));
    await page.evaluate(() => { window.KB.setType(1, 'cpu'); window.KB.pick(0, 'rex'); }); await page.click('#start'); await new Promise((r) => setTimeout(r, 5000));
    await page.keyboard.down('KeyD'); await new Promise((r) => setTimeout(r, 800)); await page.keyboard.up('KeyD'); await page.keyboard.press('KeyF');
    const s2 = await page.evaluate(() => ({ n: window.KB.game.fighters.length, t: +window.KB.game.t.toFixed(2), slots: window.KB.game.fighters.map((f) => f.slot), cards: document.querySelectorAll('.hud-panels .pp').length, x0: +window.KB.game.fighters[0].x.toFixed(2) }));
    await page.screenshot({ path: '/tmp/kb-smoke-live.png' });
    await page.keyboard.press('Escape'); await new Promise((r) => setTimeout(r, 300));
    const s3 = await page.evaluate(() => getComputedStyle(document.querySelector('#select')).display);
    await open(page, '');
    const s4 = await page.evaluate(() => ({ slots: document.querySelectorAll('.slot').length, mode: window.KB.sel.mode }));
    console.log('SMOKE', JSON.stringify({ s0, s1, s2, s3, s4 }));
  }
} finally { console.log('page errors:', errors); await browser.close(); server.kill(); }
