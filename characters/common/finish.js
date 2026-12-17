// v3.20.0 shared vinyl-toy PBR finish, studio softbox PMREM environment, and grounded contact shadows.
// Separates materials into metal, glossy (eyes/lenses/paint/accessories), satin vinyl skin (with warm subsurface-like
// softness), and velvety matte cloth/hair, adds directional fresnel rim + hemisphere cavity darkening (zero extra passes),
// and provides a shared Studio Softbox environment + dynamic contact shadow disc for hero and arena scenes.
import * as THREE from 'three';

const SHADER_KEY = 'kolbrawl-toy-pbr-v320';

function addToyShading(m, rimStrength, rimPower, cavity, sss) {
  if (m.userData.toyShaded) return;
  m.userData.toyShaded = { rimStrength, rimPower, cavity, sss };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uRimStrength = { value: rimStrength };
    sh.uniforms.uRimPower = { value: rimPower };
    sh.uniforms.uCavity = { value: cavity };
    sh.uniforms.uSss = { value: sss };
    sh.fragmentShader =
      'uniform float uRimStrength;\nuniform float uRimPower;\nuniform float uCavity;\nuniform float uSss;\n' +
      sh.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
  {
    vec3 nV = normalize(normal);
    vec3 vV = normalize(vViewPosition);
    float ndotv = clamp(abs(dot(nV, vV)), 0.0, 1.0);
    float upF = clamp(nV.y * 0.5 + 0.5, 0.0, 1.0);
    // hemisphere cavity darkening: grounds chins, bangs, collars, and undersides
    reflectedLight.indirectDiffuse *= mix(1.0 - uCavity, 1.0 + uCavity * 0.22, upF);
    // subtle warm subsurface-like wrap on skin & satin vinyl
    if (uSss > 0.001) {
      float sssF = pow(1.0 - ndotv, 1.65) * (0.45 + 0.55 * upF);
      totalEmissiveRadiance += vec3(1.0, 0.66, 0.50) * diffuseColor.rgb * sssF * uSss;
    }
    // directional studio fresnel rim weighted toward top/sides
    float rimF = pow(1.0 - ndotv, uRimPower) * (0.5 + 0.5 * upF);
    totalEmissiveRadiance += mix(vec3(0.94, 0.97, 1.0), diffuseColor.rgb, 0.28) * rimF * uRimStrength;
  }`
      );
  };
  m.customProgramCacheKey = () =>
    SHADER_KEY + ':' + rimStrength.toFixed(3) + ':' + rimPower.toFixed(2) + ':' + cavity.toFixed(3) + ':' + sss.toFixed(3);
}

// Classify materials by explicit matKind (skin/hair/cloth) or authored roughness/metalness so every fighter's intent is preserved
export function finishMaterial(m, opts = {}) {
  if (!m || m.userData.toyFinished || m.isMeshBasicMaterial || !m.isMeshStandardMaterial) return m;
  m.userData.toyFinished = true;
  if (m.transparent && m.opacity < 0.98 && !opts.includeTransparent) {
    if (m.isMeshPhysicalMaterial) {
      m.roughness = Math.min(m.roughness, 0.05);
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.02;
      m.envMapIntensity = 1.5;
    }
    return m;
  }
  const phys = m.isMeshPhysicalMaterial;
  const r = m.roughness;
  const metal = m.metalness || 0;
  const kind = m.userData.matKind || '';
  const lum = m.color ? m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11 : 0.5;

  if (metal > 0.3) {
    // Metal props & hardware: sharp highlights, strong studio reflection
    m.roughness = Math.max(0.10, r * 0.58);
    m.metalness = Math.max(0.65, metal);
    m.envMapIntensity = 1.55;
    if (phys) { m.clearcoat = Math.max(m.clearcoat, 0.7); m.clearcoatRoughness = 0.06; }
    addToyShading(m, 0.14, 2.8, 0.16, 0.0);
  } else if (r <= 0.3 && kind !== 'skin' && kind !== 'cloth' && kind !== 'hair') {
    // Glossy lacquer: eyes, pupils, teeth, paint tips, beads, buttons, accessories
    m.roughness = Math.max(0.04, r * 0.48);
    m.envMapIntensity = 1.45;
    if (phys) { m.clearcoat = 1.0; m.clearcoatRoughness = 0.025; m.specularIntensity = 1.0; }
    addToyShading(m, 0.10, 3.2, 0.10, 0.0);
  } else if (kind === 'hair') {
    // Sculpted vinyl hair: satin-matte with a clean studio highlight ribbon
    m.roughness = Math.min(0.62, Math.max(0.42, r * 0.85));
    m.envMapIntensity = 1.05;
    if (phys) {
      m.clearcoat = 0.32; m.clearcoatRoughness = 0.34;
      m.sheen = 0.45; m.sheenRoughness = 0.38;
      m.sheenColor = m.color.clone().lerp(new THREE.Color(0xffffff), 0.5);
      m.specularIntensity = 0.85;
    }
    addToyShading(m, lum < 0.25 ? 0.22 : 0.14, 2.5, 0.22, 0.04);
  } else if (kind === 'cloth' || (r >= 0.58 && kind !== 'skin')) {
    // Soft matte cloth / denim / fabric: velvety grazing sheen, low clearcoat so it contrasts against vinyl skin & glossy eyes
    m.roughness = Math.min(0.90, Math.max(0.68, r + 0.08));
    m.envMapIntensity = 0.72;
    if (phys) {
      m.clearcoat = 0.04; m.clearcoatRoughness = 0.7;
      m.sheen = m.userData.noSheen ? 0 : 0.68; m.sheenRoughness = 0.46;
      m.sheenColor = m.color.clone().lerp(new THREE.Color(0xffffff), 0.42);
      m.specularIntensity = 0.42;
    }
    addToyShading(m, lum < 0.25 ? 0.24 : 0.15, 2.4, 0.24, 0.0);
  } else {
    // Satin vinyl skin & molded plastic: plush soft sheen, warm subsurface wrap, broad vinyl clearcoat
    m.roughness = Math.min(0.48, Math.max(0.32, r * 0.88));
    m.envMapIntensity = 1.1;
    if (phys) {
      m.clearcoat = 0.44; m.clearcoatRoughness = 0.26;
      m.sheen = 0.24; m.sheenRoughness = 0.55;
      m.sheenColor = new THREE.Color(0xfff4eb);
      m.specularIntensity = 0.8;
    }
    const isWarmSkin = kind === 'skin' || (m.color && m.color.r > 0.55 && m.color.r > m.color.b * 1.08);
    addToyShading(m, lum < 0.25 ? 0.20 : 0.14, 2.7, 0.18, isWarmSkin ? 0.14 : 0.05);
  }
  m.needsUpdate = true;
  return m;
}

export function finishRoot(root, opts = {}) {
  const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || o.userData.outline) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (m && !seen.has(m)) { seen.add(m); finishMaterial(m, opts); }
    }
  });
  return root;
}

// Procedural Studio Softbox PMREM environment: crisp studio panels give vinyl toys real 3D specular highlights
export function createStudioEnvironment(renderer, mode = 'hero') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const isArena = mode === 'arena';
  envScene.background = new THREE.Color(isArena ? 0x161b30 : 0x20283d);

  const panel = (color, intensity, w, h, pos, look = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
  };

  // Overhead softbox key
  panel(isArena ? 0xfff3de : 0xfffaf2, isArena ? 2.4 : 2.5, 10, 7, [2.5, 9, 4.5]);
  // Front-right soft fill card
  panel(isArena ? 0xddeaff : 0xeef5ff, isArena ? 1.3 : 1.5, 8, 6, [8, 4.5, 6]);
  // Left cool cyan/sky studio strip kicker
  panel(isArena ? 0x5cc8ff : 0x9fd0ff, isArena ? 3.8 : 2.8, 4.5, 10, [-9, 4.5, -2.5]);
  // Right warm amber/magenta studio strip kicker
  panel(isArena ? 0xff8ad4 : 0xffd7a8, isArena ? 3.2 : 2.6, 4.5, 10, [9, 4.5, -3.5]);
  // Back crown rim bar
  panel(0xffffff, isArena ? 2.6 : 2.4, 12, 3.2, [0, 7.5, -9]);
  // Subtle floor bounce card
  panel(isArena ? 0x3b3560 : 0x6a7896, 0.9, 18, 18, [0, -6, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  envScene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return rt.texture;
}

// Soft radial contact shadow disc to ground fighters cleanly on stages and hero pedestals
let _contactTex = null;
function getContactShadowTexture() {
  if (_contactTex) return _contactTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
  gr.addColorStop(0.0, 'rgba(6, 8, 18, 0.72)');
  gr.addColorStop(0.38, 'rgba(8, 10, 22, 0.46)');
  gr.addColorStop(0.72, 'rgba(10, 12, 24, 0.14)');
  gr.addColorStop(1.0, 'rgba(10, 12, 24, 0.0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _contactTex = new THREE.CanvasTexture(cv);
  return _contactTex;
}

export function makeContactShadow(radius = 0.75) {
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  return m;
}
