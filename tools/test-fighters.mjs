// Headless fighter tests: hitbox-vs-limb alignment, scripted jab/smash/special/finisher checks, and a CPU match per fighter.
// usage: node tools/test-fighters.mjs [align|func|match|all] [ids...]
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const what = process.argv[2] || 'all';
const IDS = process.argv.slice(3).length ? process.argv.slice(3) : ['frankdgods', 'toly', 'loshmi', 'vo'];
const PORT = 9500 + Math.floor(Math.random() * 400);
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errors = 0;
try {
  const page = await browser.newPage(); await page.setViewport({ width: 640, height: 360 });
  page.on('pageerror', (e) => { errors++; console.log('pageerror:', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) { errors++; console.log('console:', m.text()); } });
  await page.goto('http://127.0.0.1:' + PORT + '/play.html?capture=1'); await page.waitForFunction('window.__ready === true', { timeout: 60000 });
  await page.evaluate(() => {
    const g = window.KB.game; window.LOG = [];
    if (!g.__wrapped) { g.__wrapped = true; const h = g.hitFighter.bind(g), ro = g.ringOut.bind(g);
      g.hitFighter = (att, vic, mv, d) => { window.LOG.push({ t: +g.t.toFixed(2), type: 'hit', att: att && att.entry.id, vic: vic.entry.id, move: mv.name, fin: mv === (att && att.entry.finisher) }); return h(att, vic, mv, d); };
      g.ringOut = (f) => { window.LOG.push({ t: +g.t.toFixed(2), type: 'ko', vic: f.entry.id }); return ro(f); }; }
  });
  for (const id of IDS) {
    if (what === 'align' || what === 'all') {
      const res = await page.evaluate(async (id) => {
        const out = []; const g = window.KB.game;
        for (const key of ['jab', 'smash', 'special']) {
          await window.KB.startMatch({ stage: 'ftx-arena', fighters: [id, 'rex'], cpu: [false, false], idle: true, orbs: false, autoHazards: false });
          const f = g.fighters[0], o = g.fighters[1]; o.x = 30; o.y = 0; f.x = 0; f.facing = 1; f.yaw = null; window.KB.step(10);
          const m = f.entry.moves[key]; if (!m.limb) continue;
          f.startMove(key, { x: 0 }); const mid = m.startup + Math.floor(m.active / 2);
          for (let i = 0; i < mid; i++) g.step([]);
          f.yaw = f.facing * (Math.PI / 2 - 0.5); f.present();
          const n = f.ch.nodes, V = n.root.position.clone(); let p;
          if (m.limb === 'footL' || m.limb === 'footR') p = n[m.limb === 'footL' ? 'legL' : 'legR'].localToWorld(V.set(0, -0.45, 0.1));
          else if (m.limb === 'head') p = n.head.localToWorld(V.set(0, 0.55, 0.35));
          else if (m.limb === 'spine') p = n.spine.localToWorld(V.set(0, 0.4, 0.3));
          else p = n[m.limb].getWorldPosition(V);
          const lx = (p.x - f.x) * f.facing, ly = p.y - f.y; const hb = m.hitbox || null;
          out.push({ key, name: m.name, limb: m.limb, tip: [+lx.toFixed(2), +ly.toFixed(2)], hitbox: hb, inside: hb ? +(Math.hypot(hb.x - lx, hb.y - ly) / hb.r).toFixed(2) : null });
        }
        return out;
      }, id);
      for (const r of res) console.log('ALIGN', id, r.key, r.name, 'tip', JSON.stringify(r.tip), 'hitbox', JSON.stringify(r.hitbox), 'dist/r', r.inside);
    }
    if (what === 'func' || what === 'all') {
      const res = await page.evaluate(async (id) => {
        const g = window.KB.game, out = {};
        const setup = async (dx, pct = 0) => { await window.KB.startMatch({ stage: 'ftx-arena', fighters: [id, 'rex'], cpu: [false, false], idle: true, orbs: false, autoHazards: false, percents: [0, pct] });
          window.KB.step(5); const f = g.fighters[0], o = g.fighters[1]; f.x = -2; f.facing = 1; o.x = -2 + dx; o.facing = -1; window.KB.step(2); window.LOG.length = 0; return [f, o]; };
        for (const [key, dx] of [['jab', 1.6], ['smash', 1.9], ['special', 4.5]]) {
          const [f, o] = await setup(dx); f.startMove(key, { x: 0 }); window.KB.step(70);
          out[key] = window.LOG.filter((l) => l.type === 'hit').map((l) => l.move + ' ' + o.percent.toFixed(1) + '%').join(', ') || 'MISS';
        }
        const [f, o] = await setup(5, 60); f.hasFinisher = true; f.startFinisher({ x: 0 });
        const dur = f.entry.finisher.duration; let impactT = null; for (let i = 0; i < Math.round((dur + 3) * 60); i++) { g.step([]); if (f.finHit && impactT == null) impactT = +g.t.toFixed(2); }
        out.finisher = { impactAt: impactT, hits: window.LOG.filter((l) => l.fin).length, ko: window.LOG.some((l) => l.type === 'ko' && l.vic === 'rex') };
        return out;
      }, id);
      console.log('FUNC', id, JSON.stringify(res));
    }
    if (what === 'match' || what === 'all') {
      const res = await page.evaluate(async (id) => {
        const g = window.KB.game; window.LOG.length = 0;
        await window.KB.startMatch({ stage: id === 'toly' || id === 'vo' ? 'ftx-hq-bahamas' : 'ftx-arena', fighters: [id, 'rex'], cpu: [true, true], stocks: 2, seed: 21, orbs: false, autoHazards: true,
          director: [{ t: 10, type: 'percent', p: 1, value: 70 }, { t: 10, type: 'grantFinisher', p: 0 }, { t: 10, type: 'forceFinisher', p: 0 }] });
        window.LOG.length = 0; let t = 0; while (t < 40 && !g.over) { window.KB.step(30); t = g.t; }
        const hits = {}; for (const l of window.LOG) if (l.type === 'hit' && l.att === id) hits[l.move] = (hits[l.move] || 0) + 1;
        return { t: +g.t.toFixed(1), over: g.over, hits, kos: window.LOG.filter((l) => l.type === 'ko').map((l) => l.vic + '@' + l.t), finisherHit: window.LOG.filter((l) => l.fin).map((l) => l.t), stocks: g.fighters.map((f) => f.entry.id + ':' + f.stocks) };
      }, id);
      console.log('MATCH', id, JSON.stringify(res));
    }
  }
  console.log('page errors:', errors);
} finally { await browser.close(); server.kill(); }
