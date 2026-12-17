// v3.16.0 shared vinyl-toy finish: separates materials into glossy (eyes, lenses, metal, accessories), satin vinyl (skin, plastic)
// and soft matte cloth/hair (sheen), and adds a subtle view-space fresnel rim so silhouettes pop against any background.
// Used by the shared toy builder and by Rex / Frisk so the whole roster shares one look. Purely material-level: no rig changes.
import * as THREE from 'three';

const RIM_KEY = 'kolbrawl-toy-rim-v1';
function addRim(m, strength, power) {
  if (m.userData.rim) return;
  m.userData.rim = { strength, power };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uRimStrength = { value: strength }; sh.uniforms.uRimPower = { value: power };
    sh.fragmentShader = 'uniform float uRimStrength;\nuniform float uRimPower;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n  { float rimF = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), uRimPower);\n    totalEmissiveRadiance += mix(vec3(1.0), diffuseColor.rgb, 0.35) * rimF * uRimStrength; }');
  };
  m.customProgramCacheKey = () => RIM_KEY + ':' + strength.toFixed(3) + ':' + power.toFixed(2);
}

// classify by the authored roughness/metalness so every fighter's intent is preserved, just pushed further apart
export function finishMaterial(m, opts = {}) {
  if (!m || m.userData.toyFinished || m.isMeshBasicMaterial || !(m.isMeshStandardMaterial)) return m;
  m.userData.toyFinished = true;
  if (m.transparent && m.opacity < 0.98 && !opts.includeTransparent) { // lenses / glass: crisp and glossy, no rim
    if (m.isMeshPhysicalMaterial) { m.roughness = Math.min(m.roughness, 0.06); m.clearcoat = 1; m.clearcoatRoughness = 0.03; }
    return m;
  }
  const phys = m.isMeshPhysicalMaterial, r = m.roughness, metal = m.metalness || 0;
  const lum = m.color ? m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11 : 0.5;
  if (metal > 0.3) { // metal hardware: tighter highlights
    m.roughness = Math.max(0.12, r * 0.7); if (phys) { m.clearcoat = Math.max(m.clearcoat, 0.6); m.clearcoatRoughness = 0.08; }
    addRim(m, 0.08, 3.0);
  } else if (r <= 0.3) { // glossy: eyes, pupils, teeth, beads, buttons, accessories
    m.roughness = Math.max(0.06, r * 0.6);
    if (phys) { m.clearcoat = 1; m.clearcoatRoughness = 0.04; m.specularIntensity = 1; }
    addRim(m, 0.06, 3.5);
  } else if (r >= 0.58) { // soft matte cloth, hair, fur, beards: no lacquer, velvety sheen at grazing angles
    m.roughness = Math.min(0.92, r + 0.12);
    if (phys) {
      m.clearcoat = Math.min(m.clearcoat, 0.08); m.clearcoatRoughness = 0.6;
      m.sheen = m.userData.noSheen ? 0 : 0.55; m.sheenRoughness = 0.45; m.sheenColor = m.color.clone().lerp(new THREE.Color(0xffffff), 0.45);
      m.specularIntensity = 0.55;
    }
    addRim(m, lum < 0.25 ? 0.16 : 0.1, 2.6);
  } else { // satin vinyl: skin and molded plastic - soft lacquer with a broad clearcoat sheen
    m.roughness = Math.min(0.55, Math.max(0.4, r));
    if (phys) { m.clearcoat = Math.max(0.35, Math.min(m.clearcoat, 0.55)); m.clearcoatRoughness = 0.32; m.sheen = 0.2; m.sheenRoughness = 0.6; m.sheenColor = new THREE.Color(0xffffff); }
    addRim(m, lum < 0.25 ? 0.14 : 0.09, 3.0);
  }
  m.needsUpdate = true;
  return m;
}
export function finishRoot(root, opts = {}) {
  const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || o.userData.outline) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !seen.has(m)) { seen.add(m); finishMaterial(m, opts); }
  });
  return root;
}
