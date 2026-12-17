import * as THREE from 'three';
const add = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
let starTex = null;
function star() {
  if (starTex) return starTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 40 : 128; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
  g.fill(); starTex = new THREE.CanvasTexture(c); return starTex;
}
export class VFX {
  constructor(scene) { this.scene = scene; this.items = []; }
  add(obj, life, upd) { this.scene.add(obj); const it = { obj, t: 0, life, upd }; this.items.push(it); upd && upd(0, obj); return it; }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]; it.t += dt; const u = Math.min(1, it.t / it.life); it.upd && it.upd(u, it.obj);
      if (it.t >= it.life) { this.scene.remove(it.obj); it.obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.items.splice(i, 1); }
    }
  }
  hitSpark(x, y, color = 0xffffff, size = 1) {
    const g = new THREE.Group(); g.position.set(x, y, 1.2);
    const mk = (c, s) => new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: star(), color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const s = mk(color, 2), core = mk(0xffffff, 1.2); g.add(s, core);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), add(color, 0.9)); g.add(ring);
    const shards = [];
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), add(i % 2 ? color : 0xffffff)); const a = (i / 8) * Math.PI * 2 + 0.3; m.rotation.z = a; m.userData.a = a; g.add(m); shards.push(m); }
    this.add(g, 0.32, (u) => {
      s.scale.setScalar(size * (0.6 + 1.2 * u)); s.rotation.z = u * 1.5; s.material.opacity = 1 - u;
      core.scale.setScalar(size * (1 - u)); ring.scale.setScalar(size * (0.3 + 2.2 * u)); ring.material.opacity = 0.9 * (1 - u);
      shards.forEach((m) => { const d = size * (0.4 + 2.4 * u); m.position.set(Math.cos(m.userData.a) * d, Math.sin(m.userData.a) * d, 0); m.material.opacity = 1 - u; });
    });
  }
  puff(x, y, size = 1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, roughness: 1 }));
    m.position.set(x, y, 0.4);
    this.add(m, 0.45, (u) => { m.scale.setScalar(size * (0.5 + u)); m.position.y = y + u * 0.6; m.material.opacity = 0.8 * (1 - u); });
  }
  jumpRing(x, y) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 30), add(0xffffff, 0.8)); m.position.set(x, y, 0); m.rotation.x = Math.PI / 2;
    this.add(m, 0.3, (u) => { m.scale.setScalar(1 + u * 1.5); m.material.opacity = 0.8 * (1 - u); });
  }
  trail(x, y, color) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), add(color, 0.6)); m.position.set(x, y, 0.2);
    this.add(m, 0.4, (u) => { m.scale.setScalar(1 - u * 0.7); m.material.opacity = 0.6 * (1 - u); });
  }
  explosion(x, y, dx, dy, color) {
    const g = new THREE.Group(); g.position.set(x, y, 1);
    const ang = Math.atan2(dy, dx);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 14, 32, 1, true), add(color, 0.85)); beam.geometry.translate(0, 7, 0); beam.rotation.z = ang - Math.PI / 2; g.add(beam);
    const beam2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 11, 24, 1, true), add(0xffffff, 0.9)); beam2.geometry.translate(0, 5.5, 0); beam2.rotation.z = ang - Math.PI / 2; g.add(beam2);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), add(0xffffff, 1)); g.add(ball);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), add(color, 1)); g.add(ring);
    const light = new THREE.PointLight(color, 150, 40, 1.2); g.add(light);
    this.add(g, 1.1, (u) => {
      const e = 1 - Math.pow(1 - u, 3);
      beam.scale.set(1 + e, 0.3 + e * 1.1, 1 + e); beam.material.opacity = 0.85 * (1 - u); beam2.scale.set(1, 0.3 + e, 1); beam2.material.opacity = 0.9 * (1 - u);
      ball.scale.setScalar(1 + 3 * e); ball.material.opacity = 1 - u; ring.scale.setScalar(1 + 7 * e); ring.material.opacity = 1 - u; light.intensity = 150 * (1 - u);
    });
  }
  burst(x, y, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0.5);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), add(color, 1)); g.add(ball);
    const parts = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), add(i % 2 ? color : 0xffffff)); const a = (i / 18) * Math.PI * 2; m.userData.v = [Math.cos(a), Math.sin(a)]; g.add(m); parts.push(m); }
    this.add(g, 0.8, (u) => { ball.scale.setScalar(0.5 + 3 * u); ball.material.opacity = 1 - u; parts.forEach((m) => { m.position.set(m.userData.v[0] * 5 * u, m.userData.v[1] * 5 * u, 0); m.material.opacity = 1 - u; }); });
  }
}
