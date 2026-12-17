// KOL Brawl game engine: fixed 60 Hz deterministic sim on the X/Y plane (2.5D), 3D presentation.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getFighter, loadFighterModule } from '../characters/registry.js';
import { getStage } from '../stages/registry.js';
import { VFX } from './vfx.js';
import { HUD } from './hud.js';
import { cpuInput } from './ai.js';

export const DT = 1 / 60;
export function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PCOL = [0xff3b4a, 0x3b8bff, 0x3bff9a, 0xffc21a];
const clamp = THREE.MathUtils.clamp;
const NOINPUT = { x: 0, jump: false, down: false, attack: false, special: false };

function makeProjectileMesh(kind) {
  const g = new THREE.Group(); const std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 });
  if (kind === 'burger') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0xE9A23B)).translateY(0.06));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), std(0xFFC72C)).translateY(0.03));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 18), std(0x5A2E14)).translateY(-0.06));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.12, 18), std(0xE9A23B)).translateY(-0.18));
  } else if (kind === 'beads') { // FrankDGods: a rolling loop of glossy beads
    const cols = [0xF7F2EA, 0xFF7FB0, 0x4FD6C8];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshPhysicalMaterial({ color: cols[i % 3], roughness: 0.2, clearcoat: 1 })); b.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0); g.add(b); }
  } else if (kind === 'blocks') { // Toly: a tiny glowing transaction block
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), new THREE.MeshStandardMaterial({ color: 0x8a5cff, emissive: 0x5a2cff, emissiveIntensity: 1.2, roughness: 0.3 }));
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x5ff6e0 })); m.add(e); g.add(m);
  } else if (kind === 'halo') { // Vo: a thrown golden halo
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 10, 32), new THREE.MeshStandardMaterial({ color: 0xF2B33A, emissive: 0xE08A10, emissiveIntensity: 1.0, roughness: 0.25, metalness: 0.4 }));
    m.rotation.y = Math.PI / 2; g.add(m); g.userData.flat = true;
  } else if (kind === 'paper') { // Threadguy: a crumpled paper ball (Hot Take)
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshStandardMaterial({ color: 0xF1EEE6, roughness: 0.85, flatShading: true }));
    const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + ((i * 37) % 10) / 28; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } m.geometry.computeVertexNormals(); g.add(m);
  } else if (kind === 'cork') { // Razmer: a flying wine cork with a small red wine trail puff
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.36, 14), new THREE.MeshStandardMaterial({ color: 0xC9A06A, roughness: 0.85 })).rotateZ(Math.PI / 2));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0x6E1024, roughness: 0.5 })); cap.rotation.z = Math.PI / 2; cap.position.x = -0.2; g.add(cap);
  } else if (kind === 'validator') { // Raj Gokal: a glowing violet validator cube with a teal edge
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), new THREE.MeshStandardMaterial({ color: 0x8F5BFF, emissive: 0x5a2cd0, emissiveIntensity: 1.0, roughness: 0.3 }));
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x3FE0C8 })); m.add(e); m.rotation.set(0.5, 0.6, 0); g.add(m);
  } else if (kind === 'note') { // Bandit: a glowing music note
    const nm = new THREE.MeshStandardMaterial({ color: 0xC9A6FF, emissive: 0x8a5cff, emissiveIntensity: 0.9, roughness: 0.3 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), nm); head.scale.set(1.2, 0.85, 0.7); head.position.set(-0.08, -0.18, 0); g.add(head);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), nm); stem.position.set(0.07, 0.05, 0); g.add(stem);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.05), nm); flag.position.set(0.16, 0.26, 0); flag.rotation.z = -0.4; g.add(flag);
  } else if (kind === 'qubit') { // Quantum Clavicular: a glowing cyan qubit orb with violet orbit rings
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), new THREE.MeshStandardMaterial({ color: 0x39E6FF, emissive: 0x18B8E0, emissiveIntensity: 1.2, roughness: 0.25 })));
    const rm = new THREE.MeshBasicMaterial({ color: 0xB79BFF });
    const q1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 6, 32), rm); q1.rotation.x = 1.1; g.add(q1);
    const q2 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 6, 32), rm); q2.rotation.set(1.1, 1.2, 0); g.add(q2);
  } else if (kind === 'candle') { // Bitcoin Little Pump: a small red candlestick with dark wicks
    const rm = new THREE.MeshStandardMaterial({ color: 0xE0263A, emissive: 0x8A0E20, emissiveIntensity: 0.5, roughness: 0.4 }), wm = new THREE.MeshStandardMaterial({ color: 0x2A1A1E, roughness: 0.6 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.3), rm));
    for (const sy of [1, -1]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), wm); k.position.y = sy * 0.36; g.add(k); }
    g.rotation.z = 0.3;
  } else if (kind === 'bag') { // Easy Eats Bodega: a brown paper takeout bag
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), new THREE.MeshStandardMaterial({ color: 0xC8965A, roughness: 0.85 })));
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.09, 0.27), new THREE.MeshStandardMaterial({ color: 0xB5824A, roughness: 0.85 })); fl.position.y = 0.23; g.add(fl);
  } else g.add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0x9ffff0 })));
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

class Fighter {
  constructor(game, entry, mod, idx, cpu) {
    this.game = game; this.entry = entry; this.mod = mod; this.idx = idx; this.cpu = cpu;
    this.ch = mod.build();
    this.container = new THREE.Group(); this.container.add(this.ch.root); this.container.scale.setScalar(entry.scale || 1);
    game.scene.add(this.container);
    this.ch.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    this.mixer = new THREE.AnimationMixer(this.ch.root); this.actions = {};
    for (const [n, c] of Object.entries(this.ch.clips)) { const a = this.mixer.clipAction(c); a.setLoop(THREE.LoopRepeat, Infinity); a.play(); a.enabled = false; this.actions[n] = a; }
    this.fx = mod.createFinisherFX(game.scene, this.ch);
    const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.visible = false; game.scene.add(aura); this.aura = aura;
    this.stocks = game.opts.stocks; this.percent = 0; this.lastHitT = -9;
    this.reset(game.stage.spawns[idx % game.stage.spawns.length]);
  }
  reset([x, y]) {
    Object.assign(this, { x, y, vx: 0, vy: 0, extVx: 0, facing: x > 0 ? -1 : 1, grounded: true, onSoft: false, jumpsLeft: 1, state: 'idle', animT: 0, attack: null,
      hitstun: 0, invuln: 0, dropT: 0, hasFinisher: false, finT: 0, finHit: false, respawnT: 0, yaw: null, trailT: 0 });
  }
  hittable() { return this.state !== 'dead' && this.state !== 'respawn' && this.invuln <= 0 && this.state !== 'finisher' && !(this.attack && this.attack.move.intangible && this.attack.frame >= this.attack.move.startup && this.attack.frame < this.attack.move.startup + this.attack.move.active); }
  platformUnder(x, y) { for (const p of this.game.platforms) if (x >= p.x1 && x <= p.x2 && Math.abs(y - p.y) < 0.02) return p; return null; }
  startMove(key, inp) {
    const move = this.entry.moves[key]; if (!move) return;
    if (inp.x) this.facing = Math.sign(inp.x);
    this.attack = { key, move, frame: 0, hit: new Set(), spawned: false }; this.state = 'attack';
  }
  startFinisher(inp) {
    const g = this.game; if (inp.x) this.facing = Math.sign(inp.x);
    this.hasFinisher = false; this.state = 'finisher'; this.finT = 0; this.finHit = false; this.attack = null; this.vx = this.vy = 0;
    const opp = g.fighters.filter((o) => o !== this && o.state !== 'dead' && o.state !== 'respawn').sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0];
    const fin = this.entry.finisher, reach = fin.range || 9;
    this.finX0 = this.x;
    if (opp && Math.hypot(opp.x - this.x, opp.y - this.y) < reach * 1.6) { this.finTarget = { x: opp.x, y: opp.y }; if (fin.targeted || fin.travel) this.facing = Math.sign(opp.x - this.x) || this.facing; }
    else this.finTarget = { x: this.x + this.facing * Math.min(5, reach * 0.6), y: this.y };
    this.finVictim = opp || null; this.camD0 = null; g.cinematic = this; g.finFollow = null; g.hype = 1;
  }
  step(inp) {
    const g = this.game, st = this.entry.stats;
    this.animT += DT; this.invuln = Math.max(0, this.invuln - DT); this.dropT = Math.max(0, this.dropT - DT);
    if (this.state === 'dead') { if (g.over) return; this.respawnT -= DT; if (this.respawnT <= 0) this.respawn(); return; }
    if (this.state === 'respawn') { this.respawnT -= DT; if (this.respawnT <= 0 || inp.x || inp.jump) { this.state = 'air'; this.grounded = false; this.vy = 0; } return; }
    if (this.state === 'finisher') {
      this.finT += DT; const fin = this.entry.finisher;
      if (fin.travel && this.finTarget) { const tv = fin.travel, u = clamp((this.finT - tv.t0) / (tv.t1 - tv.t0), 0, 1), e = u * u * (3 - 2 * u);
        const end = this.finTarget.x - Math.sign(this.finTarget.x - this.finX0 || this.facing) * (tv.stop ?? 1.2); this.x = this.finX0 + (end - this.finX0) * e; }
      if (!this.finHit && this.finT >= fin.impact) { this.finHit = true; g.finisherImpact(this); }
      if (this.finT >= fin.duration) { this.state = this.grounded ? 'idle' : 'air'; if (g.cinematic === this) g.cinematic = null; this.invuln = 0.5; }
      return;
    }
    let control = true;
    if (this.hitstun > 0) {
      this.hitstun -= DT; control = false; this.state = 'hitstun';
      const sp = Math.hypot(this.vx, this.vy); if (sp > 14 && (this.trailT += DT) > 0.035) { this.trailT = 0; g.vfx.trail(this.x, this.y + 1.2, PCOL[this.idx]); }
      if (this.hitstun <= 0) this.state = this.grounded ? 'idle' : 'air';
    }
    if (this.attack) {
      control = false; const a = this.attack, m = a.move; a.frame++;
      const activeStart = m.startup, activeEnd = m.startup + m.active;
      if (m.type === 'dash' && a.frame >= activeStart && a.frame < activeEnd) { this.vx = this.facing * m.dashSpeed; this.vy = m.dashVy || 0; if (m.dashVy) this.grounded = false; }
      if (m.type === 'dash' && a.frame === activeEnd) this.vx *= 0.2;
      if (a.frame >= activeStart && a.frame < activeEnd) {
        if (m.type === 'projectile') { if (!a.spawned) { a.spawned = true; g.spawnProjectile(this, m); } }
        else g.checkHits(this, m, a);
      }
      if (this.grounded && m.type !== 'dash') this.vx *= 0.82;
      if (a.frame >= activeEnd + m.recovery) { this.attack = null; this.state = this.grounded ? 'idle' : 'air'; }
    }
    if (control) {
      if (inp.special) { if (this.hasFinisher) { this.startFinisher(inp); return; } this.startMove('special', inp); }
      else if (inp.attack) this.startMove(this.grounded && Math.abs(inp.x) > 0.5 ? 'smash' : 'jab', inp);
      if (!this.attack) {
        const target = inp.x * (this.grounded ? st.walk : st.air);
        const acc = (this.grounded ? st.accel : st.accel * 0.6) * DT;
        this.vx += clamp(target - this.vx, -acc, acc);
        if (this.grounded && inp.x) this.facing = Math.sign(inp.x);
        if (inp.jump) {
          if (this.grounded) { this.vy = st.jump; this.grounded = false; this.jumpsLeft = 1; g.vfx.puff(this.x, this.y + 0.2, 0.6); }
          else if (this.jumpsLeft > 0) { this.vy = st.doubleJump; this.jumpsLeft--; if (inp.x) this.facing = Math.sign(inp.x); g.vfx.jumpRing(this.x, this.y + 0.3); }
        }
        if (inp.down && this.grounded && this.onSoft) { this.dropT = 0.25; this.grounded = false; this.y -= 0.05; }
      }
    }
    // physics
    const dashing = this.attack && this.attack.move.type === 'dash' && this.attack.frame >= this.attack.move.startup && this.attack.frame < this.attack.move.startup + this.attack.move.active;
    if (!this.grounded && !dashing) { this.vy -= st.gravity * DT; if (this.hitstun <= 0) this.vy = Math.max(this.vy, -st.maxFall); }
    if (this.hitstun > 0 && !this.grounded) { const d = 9 * DT; this.vx -= clamp(this.vx, -d, d); }
    if (this.grounded && this.hitstun > 0) this.vx *= 0.85;
    if (this.grounded && !this.attack && control && !inp.x) this.vx *= 0.75;
    const prevY = this.y;
    this.x += (this.vx + this.extVx) * DT; this.y += this.vy * DT;
    if (this.vy <= 0) {
      for (const p of g.platforms) {
        if (p.enabled === false || (p.soft && this.dropT > 0)) continue;
        if (prevY >= p.y - 0.001 && this.y <= p.y && this.x >= p.x1 && this.x <= p.x2) {
          const wasAir = !this.grounded; this.y = p.y; this.vy = 0; this.grounded = true; this.jumpsLeft = 1; this.onSoft = !!p.soft;
          if (wasAir && this.hitstun <= 0 && !this.attack) this.state = 'idle';
          if (wasAir) g.vfx.puff(this.x, this.y + 0.1, 0.5);
          break;
        }
      }
    }
    if (this.grounded) { const p = this.platformUnder(this.x, this.y); if (!p || p.enabled === false) { this.grounded = false; } }
    if (this.state !== 'hitstun' && this.state !== 'attack') this.state = this.grounded ? (Math.abs(this.vx) > 0.8 ? 'run' : 'idle') : 'air';
    const b = g.stage.blast;
    if (this.x < b.left || this.x > b.right || this.y > b.top || this.y < b.bottom) g.ringOut(this);
  }
  respawn() {
    const sp = this.game.stage.spawns[this.idx % this.game.stage.spawns.length];
    const keep = { stocks: this.stocks };
    this.reset([sp[0], sp[1] + 7]); Object.assign(this, keep); this.percent = 0;
    this.state = 'respawn'; this.respawnT = 1.0; this.invuln = 2.6; this.grounded = false; this.container.visible = true;
    this.game.vfx.burst(this.x, this.y + 1.2, PCOL[this.idx]);
  }
  // ---- presentation ----
  poseClip(name, lt) {
    for (const a of Object.values(this.actions)) a.enabled = false;
    const a = this.actions[name], d = a.getClip().duration; a.enabled = true; a.setEffectiveWeight(1);
    a.time = (name === 'idle' || name === 'run') ? ((lt % d) + d) % d : clamp(lt, 0, d - 1e-4);
    this.mixer.update(0);
  }
  present(cam) {
    const ch = this.ch, root = ch.root, n = ch.nodes, rest = ch.rest.root;
    this.container.visible = this.state !== 'dead' && !(this.invuln > 0 && this.state !== 'finisher' && Math.floor(this.invuln * 16) % 2 === 1);
    this.container.position.set(this.x, this.y, 0);
    const target = this.facing * (Math.PI / 2 - 0.5);
    if (this.yaw == null) this.yaw = target; this.yaw += (target - this.yaw) * 0.35;
    this.container.rotation.y = this.yaw;
    let clip = 'idle', lt = this.animT;
    if (this.state === 'run') clip = 'run';
    else if (this.state === 'air' || this.state === 'respawn') { clip = 'jump'; lt = 0.55 + 0.05 * Math.sin(this.animT * 3); }
    else if (this.state === 'hitstun') { const ht = this.game.t - this.lastHitT;
      if (this.actions.tumble && (this.launchV || 0) > 15 && ht > 0.12) { clip = 'tumble'; lt = ht; }
      else if (this.actions.hit) { clip = 'hit'; lt = ht; }
      else { clip = 'jump'; lt = 0.3; } }
    else if (this.state === 'finisher') { clip = 'finisher'; lt = this.finT; }
    else if (this.state === 'attack') { clip = this.grounded ? 'idle' : 'jump'; lt = this.grounded ? this.animT : 0.55; }
    this.poseClip(clip, lt);
    const ownRoot = clip === 'finisher' || clip === 'hit' || clip === 'tumble';
    if (!ownRoot) {
      const y = clip === 'jump' ? rest.pos.y : root.position.y;
      root.position.set(rest.pos.x, y, rest.pos.z); root.quaternion.identity(); root.scale.copy(rest.scl);
      if (clip !== 'jump') root.rotation.copy(ch.rest.root.rot);
    }
    if (this.state === 'hitstun' && !ownRoot) { root.rotation.x = -0.55; root.rotation.z = 0.25 * Math.sin(this.animT * 20); }
    if (this.attack) {
      // layered move pose: windup (anticipation) -> pose (strike, held through active) -> follow (follow-through) -> back to base
      const a = this.attack, m = a.move, f = a.frame, sm = (u) => u * u * (3 - 2 * u); const layers = [];
      if (f < m.startup) { const u = sm(f / Math.max(1, m.startup)); if (m.windup) layers.push([m.windup, u]); else layers.push([m.pose, u * 0.35]); }
      else if (f < m.startup + m.active) layers.push([m.pose, 1]);
      else { const u = (f - m.startup - m.active) / Math.max(1, m.recovery);
        if (m.follow) { if (u < 0.35) { const k = sm(u / 0.35); layers.push([m.pose, 1 - k], [m.follow, k]); } else layers.push([m.follow, 1 - sm((u - 0.35) / 0.65)]); }
        else layers.push([m.pose, Math.max(0, 1 - u)]); }
      let lw = 0;
      for (const [set, w] of layers) { if (set === m.pose || set === m.follow) lw += w * (set === m.pose ? 1 : 0.6);
        for (const [k, r] of Object.entries(set || {})) { const o = n[k]; if (!o) continue; o.rotation.x += r[0] * w; o.rotation.y += r[1] * w; o.rotation.z += r[2] * w; } }
      if (m.lunge) root.position.z += m.lunge * lw;
      if (m.hop) root.position.y += m.hop * lw;
    }
    // ghost hooks (characters that export fxState)
    if (this.mod.fxState && this.ch.setGhost) {
      let s;
      if (this.state === 'finisher') s = this.mod.fxState('finisher', this.finT);
      else if (this.attack && this.attack.move.intangible && this.attack.frame >= this.attack.move.startup) s = { alpha: 0.5, glow: 1 };
      else if (this.state === 'air' && Math.abs(this.vy) < 4) s = this.mod.fxState('jump', 0.65);
      else s = this.mod.fxState('idle', this.animT);
      this.ch.setGhost(s.alpha, s.glow);
    }
    this.container.updateMatrixWorld(true);
    if (this.entry.finisher.fxSpace === 'local') { const gr = this.fx.group; gr.position.copy(this.container.position); gr.quaternion.copy(this.container.quaternion); gr.scale.copy(this.container.scale); gr.updateMatrixWorld(true); }
    const r = this.fx.update(this.state === 'finisher' ? this.finT : -1, { x: this.x, y: this.y, facing: this.facing, yaw: this.yaw, scale: this.entry.scale || 1, target: this.finTarget || null, game: this.game });
    this.aura.visible = this.hasFinisher && this.state !== 'dead';
    if (this.aura.visible) { const t = this.game.t; this.aura.position.set(this.x, this.y + this.entry.height * 0.5, 0); this.aura.scale.setScalar(this.entry.height * 0.75 * (1 + 0.06 * Math.sin(t * 12))); this.aura.material.color.setHSL((t * 0.6) % 1, 1, 0.6); }
    return r;
  }
}

class Orb {
  constructor(game, area) {
    this.game = game; this.area = area; this.t = 0; this.hp = 3; this.cool = 0; this.life = 22; this.kx = 0;
    const g = new THREE.Group(); this.g = g; game.scene.add(g);
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.2 }));
    this.shell = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff66dd, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending }));
    this.light = new THREE.PointLight(0xff88ee, 25, 10, 1.5);
    g.add(this.core, this.shell, this.ring, this.light);
    this.pos();
  }
  pos() { const a = this.area; this.x = a.cx + a.ax * Math.sin(this.t * 0.55) + this.kx; this.y = a.cy + a.ay * Math.sin(this.t * 1.1); }
  step() { this.t += DT; this.cool = Math.max(0, this.cool - DT); this.kx *= 0.97; this.life -= DT; this.pos(); return this.life > 0 && this.hp > 0; }
  hit(att) {
    if (this.cool > 0 || (this.only != null && att.idx !== this.only)) return; this.cool = 0.22; this.hp--; this.kx += att.facing * 1.2;
    this.game.vfx.hitSpark(this.x, this.y, 0xff88ee, 1.2); this.game.shake(0.2);
    if (this.hp <= 0) { att.hasFinisher = true; this.game.vfx.burst(this.x, this.y, 0xff66dd); this.game.hud.banner(att.entry.name.toUpperCase() + ' HAS THE FINISHER!', '#ff88ee', 1.8); this.game.shake(0.5); }
  }
  present() {
    const t = this.game.t; this.g.position.set(this.x, this.y, 0);
    const c = new THREE.Color().setHSL((t * 0.5) % 1, 1, 0.6); this.core.material.emissive.copy(c); this.shell.material.color.copy(c); this.light.color.copy(c);
    this.shell.scale.setScalar(1.1 + 0.15 * Math.sin(t * 9)); this.ring.rotation.set(t * 2, t * 3, 0);
    this.core.scale.setScalar(this.cool > 0 ? 1.25 : 1);
  }
  dispose() { this.game.scene.remove(this.g); }
}

export class Game {
  constructor(renderer, hudRoot) { this.renderer = renderer; this.hud = new HUD(hudRoot); this.dt = DT; }
  async setup(opts) {
    this.dispose();
    this.opts = Object.assign({ stage: 'ftx-arena', fighters: ['rex', 'frisk'], cpu: [false, true], stocks: 3, seed: 1, percents: [0, 0], director: null, orbs: true, autoHazards: true, idle: false }, opts);
    const o = this.opts;
    this.rng = mulberry32(o.seed); this.t = 0; this.frameCount = 0; this.hitstop = 0; this.shakeA = 0; this.hype = 0; this.over = false; this.overT = 0;
    this.cinematic = null; this.camHold = null; this.finFollow = null; this.projectiles = []; this.orb = null; this.orbNext = 5; this.danger = []; this.events = (o.director || []).slice().sort((a, b) => a.t - b.t);
    const scene = new THREE.Scene(); this.scene = scene;
    const pm = new THREE.PMREMGenerator(this.renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
    const lights = { hemi: new THREE.HemisphereLight(0xffffff, 0x7fa8d0, 1.2), key: new THREE.DirectionalLight(0xfff4e6, 2.4), fill: new THREE.DirectionalLight(0xdbeeff, 0.8), rim: new THREE.DirectionalLight(0xffffff, 1.3) };
    lights.key.castShadow = true; lights.key.shadow.mapSize.set(2048, 2048); Object.assign(lights.key.shadow.camera, { left: -24, right: 24, top: 18, bottom: -10, near: 1, far: 80 }); lights.key.shadow.bias = -0.0004; lights.key.shadow.normalBias = 0.025; lights.key.shadow.radius = 4; // v3.6: softer shadow edges, no acne
    lights.fill.position.set(-10, 6, 8); lights.rim.position.set(-4, 10, -14); scene.add(lights.hemi, lights.key, lights.key.target, lights.fill, lights.rim); this.lights = lights;
    this.stage = getStage(o.stage); this.platforms = this.stage.platforms.map((p) => ({ ...p }));
    this.vfx = new VFX(scene);
    this.stageRt = this.stage.build({ scene, rng: this.rng, hud: this.hud, lights, platforms: this.platforms, game: this, autoHazards: o.autoHazards });
    const entries = o.fighters.map(getFighter); const mods = await Promise.all(entries.map(loadFighterModule));
    this.fighters = entries.map((e, i) => new Fighter(this, e, mods[i], i, !!o.cpu[i]));
    this.fighters.forEach((f, i) => { f.percent = o.percents[i] || 0; });
    this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 400); this.cam = { x: 0, y: 3, d: 24 }; this.updateCamera(true);
    this.hud.setup(this);
    return this;
  }
  dispose() { if (this.scene) { this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.scene = null; } }
  shake(a) { this.shakeA = Math.min(1.4, this.shakeA + a); }
  spawnOrb(area) { if (this.orb) this.orb.dispose(); this.orb = new Orb(this, area || this.stage.orbArea); }
  hitFighter(att, vic, mv, dirX) {
    vic.percent = Math.min(999, vic.percent + mv.damage); const p = vic.percent;
    const v = (mv.base + mv.growth * p * (1 + mv.damage / 20)) * (100 / vic.entry.stats.weight);
    const a = (mv.angle * Math.PI) / 180;
    vic.vx = Math.cos(a) * v * dirX; vic.vy = Math.sin(a) * v; vic.grounded = false; vic.y += 0.02; vic.attack = null;
    vic.hitstun = 0.12 + v * 0.013; vic.launchV = v; vic.state = 'hitstun'; vic.facing = -dirX || vic.facing; vic.lastHitT = this.t;
    this.hitstop = Math.max(this.hitstop, Math.min(0.22, 0.04 + mv.damage * 0.006));
    const col = att ? PCOL[att.idx] : 0xffe14a;
    this.vfx.hitSpark(vic.x - dirX * 0.3, vic.y + vic.entry.hurt.y, col, 0.6 + mv.damage * 0.06);
    this.shake(Math.min(1, v / 45)); this.hype = Math.max(this.hype, Math.min(1, v / 30));
  }
  checkHits(att, m, a) {
    const hx = att.x + att.facing * m.hitbox.x, hy = att.y + m.hitbox.y;
    for (const v of this.fighters) {
      if (v === att || a.hit.has(v) || !v.hittable()) continue;
      if (Math.hypot(v.x - hx, v.y + v.entry.hurt.y - hy) < m.hitbox.r + v.entry.hurt.r) { a.hit.add(v); this.hitFighter(att, v, m, att.facing); }
    }
    if (this.orb && !a.hit.has(this.orb) && Math.hypot(this.orb.x - hx, this.orb.y - hy) < m.hitbox.r + 0.9) { a.hit.add(this.orb); this.orb.hit(att); }
  }
  spawnProjectile(att, m) {
    const n = m.count || 1;
    for (let i = 0; i < n; i++) {
      const mesh = makeProjectileMesh(m.mesh); this.scene.add(mesh);
      const dy = n > 1 ? ((i % 2) ? 0.28 : -0.22) : 0;
      this.projectiles.push({ owner: att, m, x: att.x + att.facing * (m.spawn.x - i * (m.gap || 0.8)), y: att.y + m.spawn.y + dy, vx: att.facing * m.speed, life: m.life + i * (m.gap || 0.8) / m.speed, mesh, hit: new Set() });
    }
  }
  finisherImpact(att) {
    const fin = att.entry.finisher;
    const [lx, ly, lz] = fin.impactLocal, sc = att.entry.scale || 1, yaw = att.facing * (Math.PI / 2 - 0.5);
    let c = { x: att.x + (Math.sin(yaw) * lz + Math.cos(yaw) * lx) * sc, y: att.y + ly * sc }, rad = fin.range;
    if ((fin.targeted || fin.travel) && att.finTarget) { c = { x: att.finTarget.x, y: att.finTarget.y }; rad = fin.radius || 3.2; }
    if (this.cinematic === att) this.cinematic = null;
    this.camHold = { f: att, until: this.t + 0.3 }; // v3.5.2: brief hold on the hit for every finisher
    this.finFollow = { att, vic: att.finVictim && att.finVictim !== att ? att.finVictim : null, t0: this.t, until: this.t + 3.0 }; // then follow the launched victim so the KO stays on screen
    this.hud.title(fin.title, fin.titleColor); this.hud.flash(0.8, fin.titleColor); this.shake(1.3);
    for (const v of this.fighters) {
      if (v === att || v.state === 'dead' || v.state === 'respawn') continue;
      // directional finishers (fin.dir) always launch away from the attacker
      if (Math.hypot(v.x - c.x, v.y - c.y) < rad) this.hitFighter(att, v, fin, fin.targeted || fin.travel ? (Math.sign(v.x - att.x) || att.facing) : (Math.sign(v.x - c.x) || att.facing));
    }
    this.hitstop = 0.15;
  }
  ringOut(f) {
    const b = this.stage.blast, cam = this.cam;
    const halfH = cam.d * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), halfW = halfH * this.camera.aspect;
    const ex = clamp(f.x, cam.x - halfW * 0.92, cam.x + halfW * 0.92), ey = clamp(f.y + 1, cam.y - halfH * 0.85, cam.y + halfH * 0.9);
    const dx = f.x < b.left ? 1 : f.x > b.right ? -1 : 0, dy = f.y < b.bottom ? 1 : f.y > b.top ? -1 : 0;
    this.vfx.explosion(ex, ey, dx || (f.vx > 0 ? -1 : 1) * 0.3, dy, PCOL[f.idx]); this.shake(1.2); this.hud.flash(0.35); this.hype = 1;
    f.stocks--; f.state = 'dead'; f.respawnT = 1.6; f.hasFinisher = false; f.attack = null; f.hitstun = 0; f.vx = f.vy = 0; f.x = clamp(f.x, b.left, b.right); f.y = clamp(f.y, b.bottom, b.top);
    if (this.cinematic === f) this.cinematic = null;

  }
  runDirector() {
    while (this.events.length && this.events[0].t <= this.t) {
      const e = this.events.shift();
      if (e.type === 'card') this.hud.card(e.text, e.sub || '', e.dur || 2);
      else if (e.type === 'hazard') this.stageRt.trigger(this);
      else if (e.type === 'spawnOrb') { const f = this.fighters[e.near ?? 0]; this.spawnOrb(e.area || { cx: f.x + (e.dx || 2), cy: f.y + 1.7, ax: 0.6, ay: 0.25 }); if (e.only != null) this.orb.only = e.only; }
      else if (e.type === 'grantFinisher') { const f = this.fighters[e.p]; if (!this.fighters.some((o) => o.hasFinisher || o.state === 'finisher')) { f.hasFinisher = true; if (this.orb) { this.orb.dispose(); this.orb = null; } } }
      else if (e.type === 'forceFinisher') { this.fighters[e.p].forceFinAt = this.t; }
      else if (e.type === 'percent') this.fighters[e.p].percent = e.value;
    }
  }
  step(inputs = []) {
    this.runDirector();
    this.danger = this.stageRt.danger ? this.stageRt.danger(this) : [];
    const inps = this.fighters.map((f, i) => (this.opts.idle || this.over) ? NOINPUT : f.cpu ? cpuInput(this, f) : (inputs[i] || NOINPUT));
    if (this.hitstop > 0) this.hitstop -= DT;
    else {
      this.fighters.forEach((f, i) => { if (this.cinematic && this.cinematic !== f) return; f.step(inps[i]); });
      if (!this.cinematic) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
          const p = this.projectiles[i]; p.x += p.vx * DT; p.life -= DT; let dead = p.life <= 0;
          for (const v of this.fighters) if (v !== p.owner && v.hittable() && Math.hypot(v.x - p.x, v.y + v.entry.hurt.y - p.y) < p.m.r + v.entry.hurt.r) { this.hitFighter(p.owner, v, p.m, Math.sign(p.vx)); dead = true; break; }
          if (!dead && this.orb && Math.hypot(this.orb.x - p.x, this.orb.y - p.y) < p.m.r + 0.9) { this.orb.hit(p.owner); dead = true; }
          if (dead) { this.scene.remove(p.mesh); this.vfx.puff(p.x, p.y, 0.6); this.projectiles.splice(i, 1); }
        }
        if (this.orb && !this.orb.step()) { this.orb.dispose(); this.orb = null; this.orbNext = this.t + 14; }
        if (this.opts.orbs && !this.orb && this.t >= this.orbNext && !this.fighters.some((f) => f.hasFinisher || f.state === 'finisher')) { this.spawnOrb(); this.orbNext = this.t + 16; }
      }
    }
    if (!this.cinematic) this.stageRt.update(DT, this);
    if (!this.over) { // v3.5.2: resolve the match after every ring-out this frame; nobody left = draw
      const alive = this.fighters.filter((o) => o.stocks > 0);
      if (alive.length <= 1 && this.fighters.length > 1) { this.over = true; this.overT = this.t; this.hud.gameOver(alive.length === 1 ? alive[0].entry.name : null); }
    }
    this.vfx.update(DT); this.updateCamera(false);
    this.shakeA *= 0.88; this.hype *= 0.985;
    this.t += DT; this.frameCount++;
  }
  updateCamera(snap) {
    const c = this.stage.camera, cam = this.cam; let tx, ty, td, rate = 4, hard = false;
    const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    const fin = this.cinematic && this.cinematic.state === 'finisher' && !this.cinematic.finHit ? this.cinematic : null;
    const hold = !fin && this.camHold && this.t < this.camHold.until ? this.camHold.f : null;
    const fol = !fin && !hold && this.finFollow && this.t < this.finFollow.until ? this.finFollow : null;
    if (fin) {
      // v3.5.2 shared finisher beat: eased push-in to a close-up on the attacker over the first ~0.5s, hold through the windup,
      // then a fast whip to the target just before impact. Same timing/intensity for every fighter.
      const ft = fin.finT, I = fin.entry.finisher.impact;
      if (fin.camD0 == null || ft < DT * 1.5) { fin.camD0 = cam.d; }
      const CLOSE = 6.0;
      td = fin.camD0 + (CLOSE - fin.camD0) * ease(ft / 0.5);
      tx = fin.x; ty = fin.y + 1.9;
      const wEnd = Math.max(0.62, I - 0.05), wStart = Math.max(0.55, wEnd - 0.25);
      const tg = fin.finTarget;
      if (tg && ft > wStart) {
        const w = ease((ft - wStart) / (wEnd - wStart));
        tx += (tg.x - tx) * w; ty += (tg.y + 1.6 - ty) * w; td += (8.5 - td) * w;
      }
      rate = 14;
    } else if (hold) {
      const tg = hold.finTarget; tx = tg ? tg.x : hold.x; ty = (tg ? tg.y : hold.y) + 1.6; td = 8.5; rate = 12;
    } else if (fol && fol.vic) {
      // follow the launched victim (and keep the attacker loosely in view) until it is KO'd or lands
      const v = fol.vic, a = fol.att;
      if (v.state === 'dead') { if (fol.deadT == null) fol.deadT = this.t; if (this.t - fol.deadT > 0.9) { this.finFollow = null; } }
      else if (this.t - fol.t0 > 0.8 && v.grounded && Math.abs(v.vx) < 2) this.finFollow = null;
      if (this.finFollow) {
        tx = v.x; ty = v.y + 1.8; // centred on the victim; no stage clamp, it may be out past the stage edges
        td = 17;
        rate = 16;
      }
    }
    if (tx == null) {
      const pts = this.fighters.filter((f) => f.state !== 'dead').map((f) => [f.x, f.y + 1.4]);
      if (!pts.length) pts.push([cam.x, cam.y]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      tx = clamp((minX + maxX) / 2, c.minX, c.maxX); ty = clamp((minY + maxY) / 2 + 1, c.minY + 2, c.maxY);
      const tanH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
      td = clamp(Math.max(((maxX - minX) / 2 + 6) / (tanH * this.camera.aspect), ((maxY - minY) / 2 + 4.5) / tanH), c.minDist, c.maxDist);
    }
    const k = snap ? 1 : 1 - Math.exp(-DT * rate);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.d += (td - cam.d) * k;
  }
  render(w, h) {
    const r = this.renderer; r.setSize(w, h, false); r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px';
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    let shake = this.shakeA * 0.35, flash = 0;
    for (const f of this.fighters) { const fr = f.present(); if (fr) { shake += fr.shake || 0; flash = Math.max(flash, fr.flash || 0); } }
    if (this.orb) this.orb.present();
    for (const p of this.projectiles) { p.mesh.position.set(p.x, p.y, 0); if (p.mesh.userData.flat) { p.mesh.rotation.y += 0.35; p.mesh.rotation.x = 0.4; } else { p.mesh.rotation.z -= 0.3 * Math.sign(p.vx); p.mesh.rotation.x = 0.5; } }
    if (flash) this.hud.flash(flash);
    const cam = this.cam, f = this.frameCount;
    this.camera.position.set(cam.x + shake * Math.sin(f * 1.7), cam.y + 1.6 + shake * Math.sin(f * 2.3 + 1), cam.d);
    this.camera.lookAt(cam.x + shake * 0.5 * Math.sin(f * 1.3), cam.y, 0);
    const key = this.lights.key; key.position.set(cam.x + 10, 22, 16); key.target.position.set(cam.x, 0, 0);
    this.hud.update(this, this.camera, w, h, DT * 2);
    r.render(this.scene, this.camera);
  }
  heroShot(w, h) {
    const hc = this.stage.heroCam; this.render(w, h);
    this.camera.fov = hc.fov || 40; this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.camera.position.set(...hc.pos); this.camera.lookAt(...hc.target);
    this.hud.update(this, this.camera, w, h, 0);
    this.renderer.render(this.scene, this.camera); this.camera.fov = 35;
  }
}
