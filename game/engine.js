// KOL Brawl game engine: fixed 60 Hz deterministic sim on the X/Y plane (2.5D), 3D presentation.
import * as THREE from 'three';
import { createStudioEnvironment, makeContactShadow } from '../characters/common/finish.js';
import { getFighter, loadFighterModule } from '../characters/registry.js';
import { getStage } from '../stages/registry.js';
import { VFX } from './vfx.js';
import { HUD } from './hud.js';
import { cpuInput } from './ai.js';

export const DT = 1 / 60;
export function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PCOL = [0xff3b4a, 0x3b8bff, 0xffc21a, 0x3bff9a]; // v3.18 player colors by slot: P1 red, P2 blue, P3 gold, P4 green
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
  } else if (kind === 'bag') { // Easy Eats Bodega: a brown paper takeout bag
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), new THREE.MeshStandardMaterial({ color: 0xC8965A, roughness: 0.85 })));
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.09, 0.27), new THREE.MeshStandardMaterial({ color: 0xB5824A, roughness: 0.85 })); fl.position.y = 0.23; g.add(fl);
  } else if (kind === 'paint') { // Macy: colorful pink/cyan/gold glossy paint-glob splash
    const gm = (c) => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.15, clearcoat: 1 });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), gm(0xFF5EB8)));
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), gm(0x3BE4FF)); c1.position.set(-0.18, 0.14, 0.06); g.add(c1);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), gm(0xFFD43B)); c2.position.set(0.16, -0.13, -0.05); g.add(c2);
    const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), gm(0xFF6EC7)); c3.position.set(-0.28, -0.12, 0.04); g.add(c3);
  } else g.add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0x9ffff0 })));
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

class Fighter {
  constructor(game, entry, mod, idx, cpu) {
    this.game = game; this.entry = entry; this.mod = mod; this.idx = idx; this.cpu = cpu; this.slot = (game.opts.slots || [])[idx] ?? idx; // slot = P1..P4 seat (colour / tag); idx = position in game.fighters
    this.ch = mod.build();
    this.container = new THREE.Group(); this.container.add(this.ch.root); this.container.scale.setScalar(entry.scale || 1);
    game.scene.add(this.container);
    this.ch.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    this.mixer = new THREE.AnimationMixer(this.ch.root); this.actions = {};
    for (const [n, c] of Object.entries(this.ch.clips)) { const a = this.mixer.clipAction(c); a.setLoop(THREE.LoopRepeat, Infinity); a.play(); a.enabled = false; this.actions[n] = a; }
    this.fx = mod.createFinisherFX(game.scene, this.ch);
    const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
    aura.visible = false; game.scene.add(aura); this.aura = aura;
    this.stocks = game.opts.stocks; this.percent = 0; this.lastHitT = -9; this.meter = 0; // meter: cosmetic HUD ultimate gauge (no gameplay effect)
    this.contactShadow = makeContactShadow(0.74 * (entry.scale || 1)); game.scene.add(this.contactShadow);
    this.blend = { clip: null, lt: 0, from: null, fromLt: 0, fade: 0, dur: 0.12, w: 1, prevT: null, dt: 0 }; this.lean = 0; this.sq = 0; this.sqV = 0; this.runLean = 0; this.airPitch = 0; this.dustT = 0; this.auraT = 0;
    this.reset(game.spawnList[idx % game.spawnList.length]);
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
    if (this.hasFinisher && (this.auraT += DT) > 0.07) { this.auraT = 0; g.vfx.aura(this.x, this.y, this.entry.height, PCOL[this.slot]); } // finisher charge motes
    let control = true;
    if (this.hitstun > 0) {
      this.hitstun -= DT; control = false; this.state = 'hitstun';
      const sp = Math.hypot(this.vx, this.vy); if (sp > 14 && (this.trailT += DT) > 0.035) { this.trailT = 0; g.vfx.trail(this.x, this.y + 1.2, PCOL[this.slot]); }
      if (this.hitstun <= 0) this.state = this.grounded ? 'idle' : 'air';
    }
    if (this.attack) {
      control = false; const a = this.attack, m = a.move; a.frame++;
      const activeStart = m.startup, activeEnd = m.startup + m.active;
      if (m.type === 'dash' && a.frame >= activeStart && a.frame < activeEnd) { this.vx = this.facing * m.dashSpeed; this.vy = m.dashVy || 0; if (m.dashVy) this.grounded = false; if ((a.frame - activeStart) % 2 === 0) g.vfx.dashTrail(this.x - this.facing * 0.3, this.y + this.entry.height * 0.5, PCOL[this.slot], this.facing); }
      if (m.type === 'dash' && a.frame === activeEnd) this.vx *= 0.2;
      if (a.frame === activeStart) { this.sq = Math.max(this.sq, 0.08); this.sqV = Math.max(this.sqV, 0.4); }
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
          if (this.grounded) { this.vy = st.jump; this.grounded = false; this.jumpsLeft = 1; this.sq = 0.16; this.sqV = 0.8; g.vfx.dust(this.x, this.y + 0.05, 0.75); }
          else if (this.jumpsLeft > 0) { this.vy = st.doubleJump; this.jumpsLeft--; if (inp.x) this.facing = Math.sign(inp.x); this.sq = 0.18; this.sqV = 0.9; g.vfx.jumpRing(this.x, this.y + 0.3); }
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
          const wasAir = !this.grounded, impactV = -this.vy; this.y = p.y; this.vy = 0; this.grounded = true; this.jumpsLeft = 1; this.onSoft = !!p.soft;
          if (wasAir && this.hitstun <= 0 && !this.attack) this.state = 'idle';
          if (wasAir) { this.sq = -clamp(0.10 + impactV / 58, 0.10, 0.24); this.sqV = -0.6; g.vfx.dust(this.x, this.y + 0.05, clamp(0.35 + impactV / 24, 0.4, 1.4)); } // v3.20 landing squash + dust
          break;
        }
      }
    }
    if (this.grounded) { const p = this.platformUnder(this.x, this.y); if (!p || p.enabled === false) { this.grounded = false; } }
    if (this.state !== 'hitstun' && this.state !== 'attack') this.state = this.grounded ? (Math.abs(this.vx) > 0.8 ? 'run' : 'idle') : 'air';
    if (this.state === 'run' && Math.abs(this.vx) > 4 && (this.dustT += DT) > 0.24) { this.dustT = 0; g.vfx.dust(this.x - this.facing * 0.3, this.y + 0.05, 0.32, this.facing); }
    const b = g.stage.blast;
    if (this.x < b.left || this.x > b.right || this.y > b.top || this.y < b.bottom) g.ringOut(this);
  }
  respawn() {
    const sp = this.game.spawnList[this.idx % this.game.spawnList.length];
    const keep = { stocks: this.stocks };
    this.reset([sp[0], sp[1] + 7]); Object.assign(this, keep); this.percent = 0;
    this.state = 'respawn'; this.respawnT = 1.0; this.invuln = 2.6; this.grounded = false; this.container.visible = true;
    this.game.vfx.burst(this.x, this.y + 1.2, PCOL[this.slot]);
  }
  // ---- presentation ----
  poseClip(name, lt) {
    for (const a of Object.values(this.actions)) a.enabled = false;
    const a = this.actions[name], d = a.getClip().duration; a.enabled = true; a.setEffectiveWeight(1);
    a.time = (name === 'idle' || name === 'run') ? ((lt % d) + d) % d : clamp(lt, 0, d - 1e-4);
    this.mixer.update(0);
  }
  // v3.17: cross-fade between base clips (idle/run/jump/hit/tumble/finisher) instead of hard-cutting; returns the incoming clip weight
  blendClip(name, lt) {
    const b = this.blend, t = this.game.t, dt = b.prevT == null ? 1 : clamp(t - b.prevT, 0, 1); b.prevT = t; b.dt = dt;
    const sharp = (c) => c === 'hit' || c === 'tumble' || c === 'finisher';
    if (b.clip !== name) {
      if (b.clip && dt < 0.25 && this.actions[b.clip]) { b.from = b.clip; b.fromLt = b.lt; b.dur = sharp(name) || sharp(b.from) ? 0.06 : 0.17; b.fade = Math.min(dt, b.dur * 0.35); }
      else b.from = null;
      b.clip = name;
    } else if (b.from) { b.fade += dt; b.fromLt += dt; if (b.fade >= b.dur) b.from = null; }
    b.lt = lt;
    for (const a of Object.values(this.actions)) a.enabled = false;
    const setA = (nm, l, w) => { const a = this.actions[nm], d = a.getClip().duration; a.enabled = true; a.setEffectiveWeight(w); a.time = (nm === 'idle' || nm === 'run') ? ((l % d) + d) % d : clamp(l, 0, d - 1e-4); };
    let w = 1;
    if (b.from && b.from !== name) { const u = clamp(b.fade / b.dur, 0, 1); w = u * u * (3 - 2 * u); setA(b.from, b.fromLt, 1 - w); setA(name, lt, w); }
    else setA(name, lt, 1);
    this.mixer.update(0); b.w = w; return w;
  }
  present(cam) {
    const ch = this.ch, root = ch.root, n = ch.nodes, rest = ch.rest.root;
    this.container.visible = this.state !== 'dead' && !(this.invuln > 0 && this.state !== 'finisher' && Math.floor(this.invuln * 16) % 2 === 1);
    this.container.position.set(this.x, this.y, 0);
    const target = this.facing * (Math.PI / 2 - 0.5);
    const dtAnim = clamp(this.blend.dt || DT, 0, 0.05);
    if (this.yaw == null) this.yaw = target; this.yaw += (target - this.yaw) * (1 - Math.exp(-dtAnim * 18));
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
    const bw = this.blendClip(clip, lt), bl = this.blend;
    const isOwn = (c) => c === 'finisher' || c === 'hit' || c === 'tumble';
    const ownRoot = isOwn(clip), fromOwn = !!bl.from && isOwn(bl.from);
    if (!ownRoot) {
      const q0 = fromOwn ? root.quaternion.clone() : null, p0 = fromOwn ? root.position.clone() : null;
      const y = clip === 'jump' ? rest.pos.y : root.position.y;
      root.position.set(rest.pos.x, y, rest.pos.z); root.quaternion.identity(); root.scale.copy(rest.scl);
      if (clip !== 'jump') root.rotation.copy(ch.rest.root.rot);
      if (fromOwn) { root.quaternion.slerp(q0, 1 - bw); root.position.lerp(p0, 1 - bw); } // ease out of the clip-driven root instead of snapping
    }
    // v3.20 secondary animation polish: volume-preserving squash-and-stretch spring, run momentum lean & aerial pitch
    const sDt = clamp(bl.dt || DT, 0, 0.04);
    this.sqV += (-280 * this.sq - 18 * this.sqV) * sDt; this.sq = clamp(this.sq + this.sqV * sDt, -0.28, 0.28);
    const runTarget = !ownRoot && this.grounded && this.state === 'run' ? clamp(Math.abs(this.vx) / 11, 0, 1) * 0.16 : 0;
    const airTarget = !ownRoot && !this.grounded && this.state === 'air' ? clamp(-this.vy / 22, -0.22, 0.18) : 0;
    this.runLean += (runTarget - this.runLean) * (1 - Math.exp(-sDt * 14));
    this.airPitch += (airTarget - this.airPitch) * (1 - Math.exp(-sDt * 12));
    if (!ownRoot) {
      const sy = 1 + this.sq, sxz = 1 / Math.sqrt(Math.max(0.5, sy));
      root.scale.set(rest.scl.x * sxz, rest.scl.y * sy, rest.scl.z * sxz);
      root.rotation.x += this.runLean + this.airPitch;
    }
    // hitstun lean eases in/out instead of snapping to -0.55
    this.lean += ((this.state === 'hitstun' && !ownRoot ? 1 : 0) - this.lean) * Math.min(1, bl.dt * 16);
    if (this.lean > 0.002 && !ownRoot) { root.rotation.x += (-0.55 - root.rotation.x) * this.lean; root.rotation.z += 0.25 * Math.sin(this.animT * 20) * this.lean; }
    // hit-stop jitter: the victim shudders while the sim is frozen on a hit (visual only)
    if (this.game.hitstop > 0 && this.game.t - this.lastHitT < 0.3) this.container.position.x += (this.game.frameCount % 2 ? 1 : -1) * Math.min(0.09, this.game.hitstop * 0.6);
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
    // v3.20 dynamic grounded contact shadow: projects onto highest enabled platform under fighter, scales & fades with height
    let shPlat = null;
    if (this.container.visible) {
      for (const p of this.game.platforms) {
        if (p.enabled === false) continue;
        if (this.x >= p.x1 - 0.35 && this.x <= p.x2 + 0.35 && p.y <= this.y + 0.15 && (!shPlat || p.y > shPlat.y)) shPlat = p;
      }
    }
    if (shPlat) {
      const h = Math.max(0, this.y - shPlat.y);
      const op = clamp(0.92 - h * 0.16, 0, 0.92);
      this.contactShadow.visible = op > 0.02;
      this.contactShadow.position.set(this.x, shPlat.y + (shPlat.soft ? 0.015 : 0.098), 0);
      this.contactShadow.scale.setScalar(1 + h * 0.11);
      this.contactShadow.material.opacity = op;
    } else { this.contactShadow.visible = false; }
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
    this.rng = mulberry32(o.seed); this.t = 0; this.frameCount = 0; this.hitstop = 0; this.trauma = 0; this.kick = { x: 0, y: 0, vx: 0, vy: 0 }; this.crowd = { energy: 0, waveX: 0, waveT: -9, flash: 0 }; this.hype = 0; this.over = false; this.overT = 0;
    this.cinematic = null; this.camHold = null; this.finFollow = null; this.projectiles = []; this.orb = null; this.orbNext = 5; this.danger = []; this.events = (o.director || []).slice().sort((a, b) => a.t - b.t);
    const scene = new THREE.Scene(); this.scene = scene;
    scene.environment = createStudioEnvironment(this.renderer, 'arena'); scene.environmentIntensity = 0.85;
    const lights = { hemi: new THREE.HemisphereLight(0xeef4ff, 0x2b2448, 0.85), key: new THREE.DirectionalLight(0xfff2df, 2.55), fill: new THREE.DirectionalLight(0xc2dcff, 0.65), rim: new THREE.DirectionalLight(0xffffff, 1.85), kickW: new THREE.DirectionalLight(0xffc292, 0.9), kickC: new THREE.DirectionalLight(0x7cc0ff, 1.25) }; // v3.20 sculptural studio-arena lighting
    lights.key.castShadow = true; lights.key.shadow.mapSize.set(2048, 2048); Object.assign(lights.key.shadow.camera, { left: -17, right: 17, top: 14, bottom: -8, near: 1, far: 65 }); lights.key.shadow.bias = -0.0003; lights.key.shadow.normalBias = 0.02; lights.key.shadow.radius = 2.4; // v3.20 tighter shadow frustum for sharper grounded shadows
    lights.fill.position.set(-10, 6, 8); lights.rim.position.set(-4, 10, -14); lights.kickW.position.set(16, 4, -4); lights.kickC.position.set(-16, 7, -9); scene.add(lights.hemi, lights.key, lights.key.target, lights.fill, lights.rim, lights.kickW, lights.kickC); this.lights = lights;
    this.stage = getStage(o.stage); this.platforms = this.stage.platforms.map((p) => ({ ...p }));
    this.vfx = new VFX(scene);
    this.spawnList = o.fighters.length > 2 && this.stage.spawns4 ? this.stage.spawns4 : this.stage.spawns; // v3.18: 4 spawn points for 3-4 fighter matches
    this.stageRt = this.stage.build({ scene, rng: this.rng, hud: this.hud, lights, platforms: this.platforms, game: this, autoHazards: o.autoHazards });
    const entries = o.fighters.map(getFighter); const mods = await Promise.all(entries.map(loadFighterModule));
    this.fighters = entries.map((e, i) => new Fighter(this, e, mods[i], i, !!o.cpu[i]));
    this.fighters.forEach((f, i) => { f.percent = o.percents[i] || 0; });
    this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 400); this.cam = { x: 0, y: 3, d: 24 }; this.updateCamera(true);
    this.hud.setup(this);
    return this;
  }
  dispose() { if (this.scene) { this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.scene = null; } }
  // v3.17 camera juice: trauma-based noise shake (amplitude ~ trauma^1.6) + a damped spring kick in the hit direction
  shake(a) { this.trauma = Math.min(1.25, this.trauma + a * 0.75); }
  rumble(level) { this.trauma = Math.max(this.trauma, level); } // sustained shake floor (rolling hazards) without stacking
  kickCam(vx, vy) { this.kick.vx += vx; this.kick.vy += vy; }
  crowdReact(x, amt) { const c = this.crowd; c.energy = Math.max(c.energy, amt); c.flash = Math.max(c.flash, amt); if (amt >= 0.3) { c.waveX = x; c.waveT = this.t; } this.hype = Math.max(this.hype, amt); }
  spawnOrb(area) { if (this.orb) this.orb.dispose(); this.orb = new Orb(this, area || this.stage.orbArea); }
  hitFighter(att, vic, mv, dirX) {
    vic.percent = Math.min(999, vic.percent + mv.damage); const p = vic.percent;
    const v = (mv.base + mv.growth * p * (1 + mv.damage / 20)) * (100 / vic.entry.stats.weight);
    const a = (mv.angle * Math.PI) / 180;
    vic.vx = Math.cos(a) * v * dirX; vic.vy = Math.sin(a) * v; vic.grounded = false; vic.y += 0.02; vic.attack = null;
    vic.hitstun = 0.12 + v * 0.013; vic.launchV = v; vic.state = 'hitstun'; vic.facing = -dirX || vic.facing; vic.lastHitT = this.t; vic.sq = -clamp(0.12 + mv.damage * 0.008, 0.12, 0.24); vic.sqV = -0.8;
    this.hitstop = Math.max(this.hitstop, Math.min(0.22, 0.04 + mv.damage * 0.006));
    const col = att ? PCOL[att.slot] : 0xffe14a;
    // hit weight tier: 0 jab / 1 special / 2 smash (and hazards) / 3 ultimate
    const tier = att && mv === att.entry.finisher ? 3 : mv.damage >= 11 ? 2 : mv.damage >= 6.5 ? 1 : 0, vk = 0.6 + 0.4 * Math.min(1, v / 30);
    this.vfx.hitSpark(vic.x - dirX * 0.3, vic.y + vic.entry.hurt.y, col, Math.min(2.2, 0.6 + mv.damage * 0.05), dirX, tier);
    this.shake([0.12, 0.3, 0.6, 1.0][tier] * vk); this.kickCam(dirX * [2, 5, 9, 15][tier] * vk, -[1.2, 3, 6, 10][tier] * vk);
    this.crowdReact(vic.x, [0.12, 0.35, 0.7, 1][tier]); this.hype = Math.max(this.hype, Math.min(1, v / 30));
    if (att) att.meter = Math.min(1, att.meter + mv.damage * 0.012); vic.meter = Math.min(1, vic.meter + mv.damage * 0.006);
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
    this.hud.title(fin.title, fin.titleColor); this.hud.flash(0.8, fin.titleColor); this.shake(1.3); this.crowdReact(c.x, 1); att.meter = 0;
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
    const cy = cam.y - (this.stage.camera.bias || 0), ex = clamp(f.x, cam.x - halfW * 0.7, cam.x + halfW * 0.7), ey = clamp(f.y + 1, cy - halfH * 0.55, cy + halfH * 0.55); // v3.17: pulled further in so the KO starburst reads on screen
    const dx = f.x < b.left ? 1 : f.x > b.right ? -1 : 0, dy = f.y < b.bottom ? 1 : f.y > b.top ? -1 : 0;
    const kdx = dx || (f.vx > 0 ? -1 : 1) * 0.3;
    this.vfx.explosion(ex, ey, kdx, dy, PCOL[f.slot], { x: cam.x, y: cam.y }); this.shake(1.2); this.kickCam(kdx * 14, dy * 10 - 4); this.hud.flash(0.35); this.crowdReact(clamp(f.x, -14, 14), 1); this.hype = 1; f.meter = 0;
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
          if (!dead && this.frameCount % 2 === 0) this.vfx.projTrail(p.x - Math.sign(p.vx) * 0.35, p.y, PCOL[p.owner.slot]);
          if (dead) { this.scene.remove(p.mesh); this.vfx.puff(p.x, p.y, 0.6); this.projectiles.splice(i, 1); }
        }
        if (this.orb && !this.orb.step()) { this.orb.dispose(); this.orb = null; this.orbNext = this.t + 14; }
        if (this.opts.orbs && !this.orb && this.t >= this.orbNext && !this.fighters.some((f) => f.hasFinisher || f.state === 'finisher')) { this.spawnOrb(); this.orbNext = this.t + 16; }
      }
    }
    if (!this.cinematic) this.stageRt.update(DT, this); else if (this.stageRt.ambient) this.stageRt.ambient(DT, this); // crowd keeps reacting through finishers
    if (!this.over) { // v3.5.2: resolve the match after every ring-out this frame; nobody left = draw
      const alive = this.fighters.filter((o) => o.stocks > 0);
      if (alive.length <= 1 && this.fighters.length > 1) { this.over = true; this.overT = this.t; this.hud.gameOver(alive.length === 1 ? alive[0].entry.name : null, alive.length === 1 ? alive[0] : null); }
    }
    this.vfx.update(DT); this.updateCamera(false);
    this.trauma = Math.max(0, this.trauma - DT * 1.5); this.hype *= 0.985;
    const K = this.kick; K.vx += (-560 * K.x - 28 * K.vx) * DT; K.vy += (-560 * K.y - 28 * K.vy) * DT; K.x += K.vx * DT; K.y += K.vy * DT; // damped spring (~3.8 Hz, zeta ~0.6)
    const C = this.crowd; C.energy *= 0.982; C.flash *= 0.9;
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
      const CLOSE = 7.2;
      td = fin.camD0 + (CLOSE - fin.camD0) * ease(ft / 0.5);
      tx = fin.x; ty = fin.y + 1.75;
      const wEnd = Math.max(0.62, I - 0.05), wStart = Math.max(0.55, wEnd - 0.25);
      const tg = fin.finTarget;
      if (tg && ft > wStart) {
        const w = ease((ft - wStart) / (wEnd - wStart));
        const midX = (fin.x * 0.3 + tg.x * 0.7);
        tx += (midX - tx) * w; ty += (tg.y + 1.55 - ty) * w; td += (9.6 - td) * w;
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
      const alive = this.fighters.filter((f) => f.state !== 'dead');
      const pts = alive.map((f) => [f.x, f.y + 1.4]);
      if (!pts.length) pts.push([cam.x, cam.y]);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const avgVx = alive.length ? alive.reduce((a, f) => a + f.vx, 0) / alive.length : 0;
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      tx = clamp((minX + maxX) / 2 + clamp(avgVx * 0.12, -1.2, 1.2), c.minX, c.maxX);
      ty = clamp((minY + maxY) / 2 + 1.05, c.minY + 1.7, c.maxY);
      const tanH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
      td = clamp(Math.max(((maxX - minX) / 2 + 4.4) / (tanH * this.camera.aspect), ((maxY - minY) / 2 + 3.5) / tanH), c.minDist, c.maxDist);
    }
    const k = snap ? 1 : 1 - Math.exp(-DT * rate);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.d += (td - cam.d) * k;
  }
  render(w, h) {
    const r = this.renderer; r.setSize(w, h, false); r.domElement.style.width = w + 'px'; r.domElement.style.height = h + 'px';
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    let shake = Math.pow(this.trauma, 1.6) * 0.5, flash = 0;
    for (const f of this.fighters) { const fr = f.present(); if (fr) { shake += fr.shake || 0; flash = Math.max(flash, fr.flash || 0); } }
    if (this.orb) this.orb.present();
    for (const p of this.projectiles) { p.mesh.position.set(p.x, p.y, 0); if (p.mesh.userData.flat) { p.mesh.rotation.y += 0.35; p.mesh.rotation.x = 0.4; } else { p.mesh.rotation.z -= 0.3 * Math.sign(p.vx); p.mesh.rotation.x = 0.5; } }
    if (flash) this.hud.flash(flash);
    const cam = this.cam, f = this.frameCount;
    const n1 = Math.sin(f * 1.71) + 0.5 * Math.sin(f * 3.13 + 2), n2 = Math.sin(f * 2.27 + 1) + 0.5 * Math.sin(f * 4.07), n3 = Math.sin(f * 1.37 + 4);
    const K = this.kick, bias = this.stage.camera.bias || 0;
    this.camera.position.set(cam.x + shake * 0.6 * n1 + K.x, cam.y + 1.6 - bias + shake * 0.6 * n2 + K.y, cam.d);
    this.camera.lookAt(cam.x + shake * 0.3 * n3 + K.x * 0.6, cam.y - bias + K.y * 0.6, 0);
    if (shake) this.camera.rotateZ(shake * 0.012 * n3);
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
