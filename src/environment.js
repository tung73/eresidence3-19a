import * as THREE from 'three';

/**
 * Physical Hong Kong Daylight & Studio Environment System.
 * Flat 19A orientation:
 *   +X = South (Balcony, Living Room, BR1, MBR main windows face South)
 *   -Z = East (Morning sun enters from East-South-East)
 *   +Z = West (Late afternoon sun enters from South-West & MBR West window)
 */

export const LIGHTING_PRESETS = {
  morning: {
    label: 'Morning',
    sunPos: [10, 11, -9], // East-South-East morning light
    sunColor: 0xfff1dc,
    sunIntensity: 2.8,
    hemiSky: 0xdbeeff,
    hemiGround: 0xb5a896,
    hemiIntensity: 1.05,
    bgTop: '#9ec5ea',
    bgHorizon: '#f2e8dc',
    bgGround: '#d8d5cf',
    indoorIntensity: 0.25,
    exposure: 1.08,
  },
  noon: {
    label: 'South Sun',
    sunPos: [12, 16, 2], // High South Hong Kong winter/spring sun streaming into balcony & MBR
    sunColor: 0xfffaf0,
    sunIntensity: 3.1,
    hemiSky: 0xd6eaff,
    hemiGround: 0xc2b8aa,
    hemiIntensity: 1.15,
    bgTop: '#88b9e8',
    bgHorizon: '#e9eff5',
    bgGround: '#d8d6d0',
    indoorIntensity: 0.18,
    exposure: 1.05,
  },
  golden: {
    label: 'Golden Hour',
    sunPos: [9, 6.2, 11], // Warm South-West late afternoon sun through balcony & MBR West window
    sunColor: 0xffc688,
    sunIntensity: 3.0,
    hemiSky: 0xffd7b0,
    hemiGround: 0x8d7b6c,
    hemiIntensity: 0.9,
    bgTop: '#5e7ea8',
    bgHorizon: '#f4ba8c',
    bgGround: '#9f948b',
    indoorIntensity: 0.75,
    exposure: 1.02,
  },
  evening: {
    label: 'Evening',
    sunPos: [8, 12, 8], // Soft cool twilight moonlight
    sunColor: 0x7b98c4,
    sunIntensity: 0.55,
    hemiSky: 0x415678,
    hemiGround: 0x2f2d2c,
    hemiIntensity: 0.45,
    bgTop: '#162033',
    bgHorizon: '#2a3852',
    bgGround: '#1c1f26',
    indoorIntensity: 2.35,
    exposure: 1.15,
  },
};

function createSkyTexture(topHex, horizonHex, groundHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.48, horizonHex);
  grad.addColorStop(0.54, groundHex);
  grad.addColorStop(1.0, groundHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle soft distant Kowloon / Hong Kong sky haze
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

export function setupEnvironment(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const sunLight = new THREE.DirectionalLight(0xfffaf0, 3.0);
  sunLight.position.set(12, 16, 2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 42;
  const d = 9;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.022;
  scene.add(sunLight);

  // Soft bounce fill from the opposite side so shadows inside rooms stay readable & realistic
  const fillLight = new THREE.DirectionalLight(0xdbe8ff, 0.55);
  fillLight.position.set(-10, 9, -8);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xd6eaff, 0xc2b8aa, 1.1);
  scene.add(hemiLight);

  // Subtle architectural studio ground plane below the floating 3D flat model
  const studioGrid = new THREE.Group();
  const basePlane = new THREE.Mesh(
    new THREE.CircleGeometry(28, 64),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  basePlane.rotation.x = -Math.PI / 2;
  basePlane.position.y = -0.24;
  basePlane.receiveShadow = true;
  studioGrid.add(basePlane);
  scene.add(studioGrid);

  let currentEnvRT = null;
  let currentSkyTex = null;

  function applyPreset(key, indoorLights = [], emissiveMat = null) {
    const p = LIGHTING_PRESETS[key] || LIGHTING_PRESETS.noon;
    sunLight.position.set(...p.sunPos);
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    fillLight.intensity = key === 'evening' ? 0.18 : 0.55;
    renderer.toneMappingExposure = p.exposure;

    if (currentSkyTex) currentSkyTex.dispose();
    if (currentEnvRT) currentEnvRT.dispose();

    currentSkyTex = createSkyTexture(p.bgTop, p.bgHorizon, p.bgGround);
    scene.background = currentSkyTex;
    currentEnvRT = pmrem.fromEquirectangular(currentSkyTex);
    scene.environment = currentEnvRT.texture;
    scene.environmentIntensity = key === 'evening' ? 0.35 : 0.72;

    for (const l of indoorLights) {
      l.intensity = l.userData.baseIntensity * p.indoorIntensity;
    }
    if (emissiveMat) {
      emissiveMat.emissiveIntensity = key === 'evening' ? 2.4 : key === 'golden' ? 1.1 : 0.35;
    }
  }

  return { sunLight, hemiLight, fillLight, applyPreset };
}
