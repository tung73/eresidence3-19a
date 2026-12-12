import * as THREE from 'three';

/**
 * Physical Hong Kong Daylight & Studio IBL Environment System.
 * Flat 19A orientation:
 *   +X = South (Balcony, Living Room, BR1, MBR main windows face South)
 *   -Z = East (Morning sun enters from East-South-East)
 *   +Z = West (Late afternoon sun enters from South-West & MBR West window)
 */

export const LIGHTING_PRESETS = {
  morning: {
    label: 'Morning',
    sunPos: [10, 11, -9],
    sunColor: 0xfff1dc,
    sunIntensity: 2.75,
    hemiSky: 0xdfeffd,
    hemiGround: 0xbcaea0,
    hemiIntensity: 1.08,
    bgTop: '#96bfe7',
    bgHorizon: '#f4e9dc',
    bgGround: '#d8d4cd',
    sunU: 0.22,
    sunV: 0.26,
    sunGlow: 'rgba(255, 244, 214, 0.92)',
    indoorIntensity: 0.26,
    exposure: 1.07,
  },
  noon: {
    label: 'South Sun',
    sunPos: [12, 16, 2],
    sunColor: 0xfffaf0,
    sunIntensity: 3.05,
    hemiSky: 0xd8ecff,
    hemiGround: 0xc5baac,
    hemiIntensity: 1.15,
    bgTop: '#82b4e6',
    bgHorizon: '#ecf1f6',
    bgGround: '#d7d4ce',
    sunU: 0.48,
    sunV: 0.20,
    sunGlow: 'rgba(255, 253, 242, 0.95)',
    indoorIntensity: 0.2,
    exposure: 1.05,
  },
  golden: {
    label: 'Golden Hour',
    sunPos: [9, 6.2, 11],
    sunColor: 0xffc688,
    sunIntensity: 2.95,
    hemiSky: 0xffd7b0,
    hemiGround: 0x917e6e,
    hemiIntensity: 0.92,
    bgTop: '#5c7ca6',
    bgHorizon: '#f4bc8e',
    bgGround: '#a1958b',
    sunU: 0.72,
    sunV: 0.36,
    sunGlow: 'rgba(255, 212, 148, 0.95)',
    indoorIntensity: 0.76,
    exposure: 1.03,
  },
  evening: {
    label: 'Evening',
    sunPos: [8, 12, 8],
    sunColor: 0x7b98c4,
    sunIntensity: 0.55,
    hemiSky: 0x415678,
    hemiGround: 0x33302e,
    hemiIntensity: 0.48,
    bgTop: '#141d2e',
    bgHorizon: '#283650',
    bgGround: '#1b1f27',
    sunU: 0.65,
    sunV: 0.25,
    sunGlow: 'rgba(180, 205, 245, 0.35)',
    indoorIntensity: 2.4,
    exposure: 1.16,
  },
};

/**
 * Generates a rich equirectangular sky + sun disk + soft studio reflection bounce cards
 * so brushed steel, chrome, clearcoat oak, and architectural glass catch lifelike speculars.
 */
function createSkyAndEnvTextures(p) {
  const w = 512;
  const h = 256;
  const skyC = document.createElement('canvas');
  skyC.width = w;
  skyC.height = h;
  const ctx = skyC.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, p.bgTop);
  grad.addColorStop(0.47, p.bgHorizon);
  grad.addColorStop(0.54, p.bgGround);
  grad.addColorStop(1.0, p.bgGround);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Clean background sky texture
  const bgTex = new THREE.CanvasTexture(skyC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  bgTex.mapping = THREE.EquirectangularReflectionMapping;

  // Enhanced IBL reflection texture (adds soft solar disk & architectural window bounce highlights)
  const envC = document.createElement('canvas');
  envC.width = w;
  envC.height = h;
  const eCtx = envC.getContext('2d');
  eCtx.drawImage(skyC, 0, 0);

  // Soft solar glow
  const sx = p.sunU * w;
  const sy = p.sunV * h;
  const sGrad = eCtx.createRadialGradient(sx, sy, 2, sx, sy, 78);
  sGrad.addColorStop(0, p.sunGlow);
  sGrad.addColorStop(0.35, p.sunGlow.replace(/[\d.]+\)$/, '0.35)'));
  sGrad.addColorStop(1, 'rgba(255,255,255,0)');
  eCtx.fillStyle = sGrad;
  eCtx.fillRect(0, 0, w, h);

  // Soft warm studio skylight cards for glossy reflections on glass & metal
  eCtx.fillStyle = 'rgba(255, 252, 245, 0.24)';
  eCtx.fillRect(w * 0.12, h * 0.14, w * 0.22, h * 0.14);
  eCtx.fillRect(w * 0.62, h * 0.18, w * 0.20, h * 0.12);

  const envTex = new THREE.CanvasTexture(envC);
  envTex.colorSpace = THREE.SRGBColorSpace;
  envTex.mapping = THREE.EquirectangularReflectionMapping;

  return { bgTex, envTex };
}

export function setupEnvironment(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 3.0);
  sunLight.position.set(12, 16, 2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 40;
  // Tighter shadow frustum around Flat 19A for 44% sharper shadow texels!
  const d = 7.4;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.018;
  scene.add(sunLight);

  // Soft opposite bounce fill so shaded interiors stay rich and dimensional
  const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.52);
  fillLight.position.set(-10, 9, -8);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xd8ecff, 0xc5baac, 1.12);
  scene.add(hemiLight);

  // Subtle architectural studio ground plane below the floating 3D flat model
  const basePlane = new THREE.Mesh(
    new THREE.CircleGeometry(28, 48),
    new THREE.ShadowMaterial({ opacity: 0.15 })
  );
  basePlane.rotation.x = -Math.PI / 2;
  basePlane.position.y = -0.24;
  basePlane.receiveShadow = true;
  scene.add(basePlane);

  // Cache PMREM environments per lighting preset so switching time-of-day is 100% instant!
  const envCache = new Map();

  function applyPreset(key, indoorLights = [], emissiveMat = null) {
    const p = LIGHTING_PRESETS[key] || LIGHTING_PRESETS.noon;
    sunLight.position.set(...p.sunPos);
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    fillLight.intensity = key === 'evening' ? 0.18 : 0.52;
    renderer.toneMappingExposure = p.exposure;

    let cached = envCache.get(key);
    if (!cached) {
      const { bgTex, envTex } = createSkyAndEnvTextures(p);
      const envRT = pmrem.fromEquirectangular(envTex);
      envTex.dispose();
      cached = { bgTex, envRT };
      envCache.set(key, cached);
    }

    scene.background = cached.bgTex;
    scene.environment = cached.envRT.texture;
    scene.environmentIntensity = key === 'evening' ? 0.38 : 0.78;

    for (const l of indoorLights) {
      l.intensity = l.userData.baseIntensity * p.indoorIntensity;
    }
    if (emissiveMat) {
      emissiveMat.emissiveIntensity = key === 'evening' ? 2.4 : key === 'golden' ? 1.15 : 0.38;
    }
  }

  return { sunLight, hemiLight, fillLight, applyPreset };
}
