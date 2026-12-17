// DOM HUD: bottom player panels, P1/P2 tags, banners, finisher callouts, flash, GAME!; all driven by game time (deterministic capture).
import * as THREE from 'three';
const TAGC = ['#ff3b4a', '#3b8bff', '#3bff9a', '#ffc21a'];
export class HUD {
  constructor(root) {
    this.root = root;
    root.innerHTML = '<div class="hud-flash"></div><div class="hud-banner"></div><div class="hud-callout"><span class="c1"></span><small class="c2"></small></div>' +
      '<div class="hud-title"></div><div class="hud-card"><div class="k1"></div><div class="k2"></div></div><div class="hud-game"><div class="g1">GAME!</div><div class="g2"></div></div>' +
      '<div class="hud-panels"></div><div class="hud-tags"></div>';
    this.q = (s) => root.querySelector(s);
    this.v = new THREE.Vector3(); this.t = 0;
  }
  setup(game) {
    this.t = 0; this.bannerS = this.titleS = this.cardS = this.gameS = null; this.flashV = 0; this.q('.hud-flash').style.background = '';
    const panels = this.q('.hud-panels'); panels.innerHTML = ''; const tags = this.q('.hud-tags'); tags.innerHTML = '';
    this.panels = game.fighters.map((f, i) => {
      const el = document.createElement('div'); el.className = 'pp'; el.style.setProperty('--tc', TAGC[i]);
      el.innerHTML = '<div class="pt">' + (f.cpu ? 'CPU' : 'P' + (i + 1)) + '</div><img src="' + f.entry.portrait + '"><div class="pinfo"><div class="pn">' + f.entry.name.toUpperCase() + '</div><div class="pc">0%</div><div class="ps"></div></div><div class="pr">FINISHER READY</div>';
      panels.appendChild(el);
      const tag = document.createElement('div'); tag.className = 'tag'; tag.style.background = TAGC[i]; tag.textContent = f.cpu ? 'CPU' + (game.fighters.filter((o) => o.cpu).length > 1 ? ' ' + (i + 1) : '') : 'P' + (i + 1); tags.appendChild(tag);
      return { el, tag, pc: el.querySelector('.pc'), ps: el.querySelector('.ps'), pr: el.querySelector('.pr'), stocks: -1 };
    });
  }
  banner(text, color, dur) { this.bannerS = { text, color, t0: this.t, dur }; }
  title(text, color) { this.titleS = { text, color, t0: this.t }; }
  card(k1, k2, dur = 2) { this.cardS = { k1, k2, t0: this.t, dur }; }
  flash(a, color) { this.flashV = Math.max(this.flashV, Math.min(a, 1) * 0.42); if (color) this.q('.hud-flash').style.background = this.flashBg(color); } // v3.5.2: partial vignette pulse instead of a near-white full-screen flash
  flashBg(c) { return 'radial-gradient(ellipse at center, rgba(0,0,0,0) 32%, ' + c + ' 100%)'; }
  gameOver(winner) { this.gameS = { t0: this.t, winner }; }
  update(game, camera, w, h, dt) {
    this.t = game.t;
    game.fighters.forEach((f, i) => {
      const p = this.panels[i]; const pct = Math.floor(f.percent);
      p.pc.textContent = pct + '%';
      const c = Math.min(1, pct / 150); p.pc.style.color = 'rgb(255,' + Math.round(255 - 200 * c) + ',' + Math.round(255 - 230 * c) + ')';
      const pop = Math.max(0, 1 - (game.t - f.lastHitT) / 0.25); p.pc.style.transform = 'scale(' + (1 + 0.35 * pop) + ') translateX(' + (pop * 6 * Math.sin(game.t * 90)) + 'px)';
      if (p.stocks !== f.stocks) { p.stocks = f.stocks; p.ps.innerHTML = Array.from({ length: Math.max(0, f.stocks) }, () => '<img src="' + f.entry.portrait + '">').join(''); }
      p.pr.style.opacity = f.hasFinisher ? (0.6 + 0.4 * Math.sin(game.t * 10)) : 0;
      p.el.style.opacity = f.stocks <= 0 && f.state === 'dead' ? 0.45 : 1;
      const show = f.state !== 'dead';
      this.v.set(f.x, f.y + f.entry.height + 0.6, 0).project(camera);
      p.tag.style.display = show ? 'block' : 'none';
      p.tag.style.left = ((this.v.x * 0.5 + 0.5) * w) + 'px'; p.tag.style.top = ((-this.v.y * 0.5 + 0.5) * h) + 'px';
    });
    const b = this.q('.hud-banner'), bs = this.bannerS;
    if (bs && this.t - bs.t0 < bs.dur) { const u = (this.t - bs.t0); b.style.display = 'block'; b.textContent = bs.text; b.style.color = bs.color; b.style.opacity = (Math.sin(u * 14) > -0.3 ? 1 : 0.35) * Math.min(1, (bs.dur - u) / 0.2); }
    else b.style.display = 'none';
    const fin = game.fighters.find((f) => f.state === 'finisher');
    const co = this.q('.hud-callout');
    if (fin && fin.finT < fin.entry.finisher.impact + 0.25) {
      const ft = fin.finT, imp = fin.entry.finisher.impact; const cx = ft < 0.2 ? -110 + 110 * (ft / 0.2) : ft > imp ? -110 * ((ft - imp) / 0.25) : 0;
      co.style.display = 'block'; co.style.transform = 'skewX(-12deg) translateX(' + cx + '%)'; co.style.color = fin.entry.color;
      co.querySelector('.c1').textContent = fin.entry.finisher.name.toUpperCase(); co.querySelector('.c2').textContent = fin.entry.name.toUpperCase() + ' · FINISHER';
    } else co.style.display = 'none';
    const ti = this.q('.hud-title'), ts = this.titleS;
    if (ts && this.t - ts.t0 < 1.8) { const v = this.t - ts.t0; const s = v < 0.15 ? 2.6 - 1.6 * (v / 0.15) : 1 + 0.03 * Math.sin(v * 20); ti.style.display = 'block'; ti.textContent = ts.text; ti.style.color = ts.color; ti.style.opacity = v > 1.4 ? 1 - (v - 1.4) / 0.4 : 1; ti.style.transform = 'translate(-50%,-50%) skewX(-12deg) scale(' + s + ')'; }
    else ti.style.display = 'none';
    const cd = this.q('.hud-card'), cs = this.cardS;
    if (cs && this.t - cs.t0 < cs.dur) { const v = this.t - cs.t0; cd.style.display = 'block'; cd.querySelector('.k1').textContent = cs.k1; cd.querySelector('.k2').textContent = cs.k2; cd.style.opacity = Math.min(1, v / 0.15, (cs.dur - v) / 0.3); cd.style.transform = 'translate(-50%,-50%) skewX(-10deg) translateX(' + (v < 0.2 ? (1 - v / 0.2) * -40 : 0) + 'px)'; }
    else cd.style.display = 'none';
    this.q('.hud-flash').style.opacity = this.flashV.toFixed(3); this.flashV = Math.max(0, this.flashV - dt * 3.5);
    const g = this.q('.hud-game'), gs = this.gameS;
    if (gs) { const v = this.t - gs.t0; g.style.display = 'block'; const s = v < 0.2 ? 3 - 2 * (v / 0.2) : 1; const g1 = g.querySelector('.g1'); g1.textContent = gs.winner ? 'GAME!' : 'DRAW!'; g1.style.transform = 'skewX(-12deg) scale(' + s + ')'; const g2 = g.querySelector('.g2'); g2.textContent = gs.winner ? gs.winner.toUpperCase() + ' WINS!' : 'NOBODY WINS'; g2.style.opacity = Math.min(1, Math.max(0, (v - 1.0) / 0.3)); }
    else g.style.display = 'none';
  }
}
