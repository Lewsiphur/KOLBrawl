import * as THREE from 'three';
export const vinyl = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, ...o });
export const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.redraw = (fn) => { fn(g, w, h); t.needsUpdate = true; };
  return t;
}
// rounded slab: w (x) by h (y) profile, extruded d along z, centered; top face at y = +h/2
export function slab(w, h, d, r, mat) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; r = Math.min(r, h / 2 - 0.01, w / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
export const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => {
  const o = new THREE.Mesh(geo, mat); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scl); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
};
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// v3.6: soft contact/gradient texture helpers
export function gradientTex(stops, vertical = true) { // stops: [[offset, cssColor], ...]
  return canvasTex(vertical ? 4 : 256, vertical ? 256 : 4, (g, w, h) => {
    const gr = vertical ? g.createLinearGradient(0, h, 0, 0) : g.createLinearGradient(0, 0, w, 0);
    for (const [o, c] of stops) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
// original bold parody wordmark lettering (no real logo artwork): chunky italic caps with outline + drop shadow
export function wordmark(g, text, x, y, size, fill, outline = '#0b0f1c', shadow = null) {
  g.save(); g.font = 'italic 900 ' + size + 'px Arial Black, Impact, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (shadow) { g.fillStyle = shadow; g.fillText(text, x + size * 0.06, y + size * 0.07); }
  g.lineWidth = size * 0.16; g.strokeStyle = outline; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y); g.restore();
}
