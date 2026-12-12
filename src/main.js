import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FLAT_INFO, ROOMS, WALLS, BALCONY_SPEC, mm } from './flat-spec.js';
import { createMaterials } from './materials.js';
import { setupEnvironment } from './environment.js';
import { buildArchitecture } from './architecture.js';
import { buildHandoverFittings } from './fittings.js';
import { buildFurnitureLayer } from './furniture.js';

/**
 * Interactive Realistic 3D Architectural Viewer — eResidence Tower 3, Flat 19A
 */

const container = document.getElementById('viewport');
const minimapCanvas = document.getElementById('minimap');
const roomInfoEl = document.getElementById('room-info');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, container.clientWidth / container.clientHeight, 0.08, 120);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.09;
controls.maxPolarAngle = Math.PI * 0.62;
controls.minDistance = 0.5;
controls.maxDistance = 34;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN,
};

// Build PBR Materials, Environment & Flat 19A 3D Model
const mats = createMaterials();
const env = setupEnvironment(scene, renderer);

const flatWrapper = new THREE.Group();
flatWrapper.name = 'Flat19A_Root';
// Center flat around world origin (0, 0, 0) for balanced orbiting
const cx = FLAT_INFO.centerOffset.x;
const cz = FLAT_INFO.centerOffset.z;
flatWrapper.position.set(-cx, 0, -cz);
scene.add(flatWrapper);

const arch = buildArchitecture(mats);
const fittings = buildHandoverFittings(mats);
const furniture = buildFurnitureLayer(mats, 'muji_family');

flatWrapper.add(arch.root);
flatWrapper.add(fittings.group);
flatWrapper.add(furniture);

// State
const state = {
  ceilingOn: false,
  doorsOpen: true,
  doorProgress: 1,
  dimsOn: false,
  furnitureOn: true,
  lighting: 'noon',
  activeView: 'dollhouse',
  keys: new Set(),
};

// Initial visibility
arch.ceilingGroup.visible = state.ceilingOn;
arch.wallSectionCaps.visible = !state.ceilingOn;
arch.overlayGroup.visible = state.dimsOn;
furniture.visible = state.furnitureOn;
env.applyPreset(state.lighting, fittings.indoorLights, mats.emissiveWarm);

// Helper to transform flat-local (meters) into centered world coords
const toWorld = (x, y, z) => new THREE.Vector3(x - cx, y, z - cz);

// Camera Presets
const CAMERA_PRESETS = {
  dollhouse: {
    label: '3D Dollhouse',
    pos: toWorld(12.2, 10.2, 12.2),
    target: toWorld(4.7, 0.3, 4.05),
    ceiling: false,
    fov: 38,
    info: `${FLAT_INFO.estate} · Flat ${FLAT_INFO.unit} (${FLAT_INFO.saleableAreaSqFt} sq ft) · Muji 無印風 Family of 3`,
  },
  plan2d: {
    label: 'Top Plan',
    pos: toWorld(4.7, 17.4, 4.05),
    target: toWorld(4.7, 0.0, 3.95),
    ceiling: false,
    fov: 35,
    info: 'Top-down furnished floor plan — toggle Muji 無印風 or Dimensions (mm) anytime',
  },
  muji_cabinet: {
    label: 'Muji Cabinet',
    pos: toWorld(4.32, 1.32, 2.58),
    target: toWorld(3.12, 1.08, 0.36),
    ceiling: true,
    fov: 64,
    info: 'Custom Muji Cabinet (IMG_0190) by Foyer: 1900 × 380 × 2620 mm · Black-frame glass display, oak C-niche, shoe bay & stool',
  },
  living_dining: {
    label: 'Living & Dining',
    pos: toWorld(2.35, 1.48, 1.48),
    target: toWorld(6.9, 1.15, 1.50),
    ceiling: true,
    fov: 56,
    info: 'Living & Dining: Oatmeal sofa + Muji cabinet along top wall · Dining set + slatted oak TV wall opposite',
  },
  balcony: {
    label: 'Balcony',
    pos: toWorld(8.65, 1.55, 1.65),
    target: toWorld(3.8, 1.28, 1.48),
    ceiling: true,
    fov: 54,
    info: 'South Balcony & U.P.: Muji oak bistro corner, terracotta planters & twin louvered A/C platforms',
  },
  kitchen: {
    label: 'Kitchen',
    pos: toWorld(1.48, 1.52, 1.68),
    target: toWorld(0.75, 1.02, 4.05),
    ceiling: true,
    fov: 58,
    info: 'Enclosed Kitchen: L-shaped cabinets, 2-burner hob, window sink & Muji oak/ceramic styling',
  },
  bathroom: {
    label: 'Bathroom',
    pos: toWorld(2.22, 1.52, 3.08),
    target: toWorld(3.82, 1.12, 4.12),
    ceiling: true,
    fov: 62,
    info: 'Bathroom: 2150 × 1550 mm · Glass shower cubicle, WC, vanity, illuminated mirror & Muji towels',
  },
  br1: {
    label: 'Kid BR1 (7yo)',
    pos: toWorld(5.32, 1.44, 3.56),
    target: toWorld(6.78, 1.18, 3.96),
    ceiling: true,
    fov: 68,
    info: '7yo Kid’s Room (BR1): Muji oak 高架床 (loft bed) + 3-door wardrobe underneath on right · Study desk by South window on left',
  },
  mbr: {
    label: 'Master BR',
    pos: toWorld(6.35, 1.48, 7.12),
    target: toWorld(4.45, 1.05, 5.82),
    ceiling: true,
    fov: 64,
    info: 'Master Bedroom: 5ft Muji oak Queen bed, built-in 600 × 1250 mm niche wardrobe & West window vanity',
  },
  exterior: {
    label: 'South Facade',
    pos: toWorld(13.8, 3.8, 7.6),
    target: toWorld(5.8, 1.35, 3.7),
    ceiling: true,
    fov: 42,
    info: '19/F Exterior South-West View · Balcony balustrade, A/C louvers & 19/F MAF fin',
  },
};

// Smooth Camera Flight State
let camTween = null;
const clock = new THREE.Clock();

let rafId = null;
let needsRender = true;
let isInteracting = false;

function scheduleRender(updateShadows = false) {
  needsRender = true;
  if (updateShadows) renderer.shadowMap.needsUpdate = true;
  if (rafId === null) {
    clock.getDelta();
    rafId = requestAnimationFrame(renderTick);
  }
}

function applyDoorTransforms(progress) {
  for (const d of arch.animatedDoors) {
    if (d.kind === 'hinged') {
      d.object.rotation.y = THREE.MathUtils.lerp(d.closedRotY, d.openRotY, progress);
    } else if (d.kind === 'sliding') {
      d.object.position.z = THREE.MathUtils.lerp(d.closedZ, d.openZ, progress);
    }
  }
}

function computeResponsivePose(presetKey) {
  const p = CAMERA_PRESETS[presetKey];
  const aspect = camera.aspect || 1;
  const pos = p.pos.clone();
  const target = p.target.clone();
  let fov = p.fov;

  if (aspect < 1.0) {
    // Portrait phone screen: center flat horizontally and widen vertical FOV gently
    const isOverview = presetKey === 'dollhouse' || presetKey === 'plan2d' || presetKey === 'exterior';
    if (isOverview) {
      if (presetKey === 'dollhouse') {
        target.x += 0.58;
        target.z -= 0.48;
      }
      const pullFactor = THREE.MathUtils.clamp(1.18 / Math.max(aspect, 0.46), 1.0, 2.28);
      const offset = pos.clone().sub(target).multiplyScalar(pullFactor);
      pos.copy(target).add(offset);
      fov = Math.min(52, p.fov + 8);
    } else {
      // Interior rooms on portrait phones: wider FOV so side walls/cabinet stool stay in frame
      if (presetKey === 'muji_cabinet') {
        target.x -= 0.08;
        pos.z += 0.14;
      }
      fov = Math.min(78, p.fov + Math.round((1.0 - aspect) * 28));
    }
  }
  return { pos, target, fov };
}

function flyToPreset(key, immediate = false) {
  const p = CAMERA_PRESETS[key];
  if (!p) return;
  state.activeView = key;

  setCeiling(p.ceiling);
  if (roomInfoEl) roomInfoEl.textContent = p.info;

  // Highlight active camera pill
  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.cam === key);
  });

  const pose = computeResponsivePose(key);

  if (immediate) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    controls.update();
    camTween = null;
    scheduleRender(true);
    return;
  }

  camTween = {
    t: 0,
    dur: 0.35,
    fromPos: camera.position.clone(),
    toPos: pose.pos,
    fromTarget: controls.target.clone(),
    toTarget: pose.target,
    fromFov: camera.fov,
    toFov: pose.fov,
  };
  scheduleRender(false);
}

function setCeiling(on) {
  state.ceilingOn = on;
  arch.ceilingGroup.visible = on;
  arch.wallSectionCaps.visible = !on;
  const btn = document.getElementById('btn-ceiling');
  if (btn) btn.classList.toggle('is-active', on);
  scheduleRender(true);
}

function setDoors(open) {
  state.doorsOpen = open;
  const btn = document.getElementById('btn-doors');
  if (btn) btn.classList.toggle('is-active', open);
  scheduleRender(true);
}

function setDims(on) {
  state.dimsOn = on;
  arch.overlayGroup.visible = on;
  const btn = document.getElementById('btn-dims');
  if (btn) btn.classList.toggle('is-active', on);
  scheduleRender(false);
}

function setFurniture(on) {
  state.furnitureOn = on;
  furniture.visible = on;
  const btn = document.getElementById('btn-furniture');
  if (btn) btn.classList.toggle('is-active', on);
  scheduleRender(true);
}

function setLighting(key) {
  state.lighting = key;
  env.applyPreset(key, fittings.indoorLights, mats.emissiveWarm);
  document.querySelectorAll('[data-light]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.light === key);
  });
  scheduleRender(true);
}

// Wire UI Controls
document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => flyToPreset(btn.dataset.cam));
});
document.querySelectorAll('[data-light]').forEach((btn) => {
  btn.addEventListener('click', () => setLighting(btn.dataset.light));
});
document.getElementById('btn-ceiling')?.addEventListener('click', () => setCeiling(!state.ceilingOn));
document.getElementById('btn-doors')?.addEventListener('click', () => setDoors(!state.doorsOpen));
document.getElementById('btn-dims')?.addEventListener('click', () => setDims(!state.dimsOn));
document.getElementById('btn-furniture')?.addEventListener('click', () => setFurniture(!state.furnitureOn));

const mobileOptionsBtn = document.getElementById('btn-mobile-options');
const controlsRightEl = document.getElementById('controls-right');
mobileOptionsBtn?.addEventListener('click', () => {
  const open = controlsRightEl?.classList.toggle('is-open');
  mobileOptionsBtn.textContent = open ? 'Close ✕' : 'Options ▾';
});

const hintBarEl = document.getElementById('hint-bar');
renderer.domElement.addEventListener('pointerdown', () => {
  if (hintBarEl) hintBarEl.style.opacity = '0';
}, { once: true });

// Wake renderer on user camera interaction
controls.addEventListener('start', () => {
  camTween = null;
  isInteracting = true;
  scheduleRender(false);
});
controls.addEventListener('change', () => {
  scheduleRender(false);
});
controls.addEventListener('end', () => {
  isInteracting = false;
  scheduleRender(false);
});

// Keyboard WASD / Arrow smooth walkthrough navigation
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    state.keys.add(k);
    camTween = null;
    scheduleRender(false);
  }
});
window.addEventListener('keyup', (e) => {
  state.keys.delete(e.key.toLowerCase());
});

// 2D Floor Plan Minimap Renderer (shows live camera position & viewing cone!)
function drawMinimap() {
  if (!minimapCanvas) return;
  const ctx = minimapCanvas.getContext('2d');
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  ctx.clearRect(0, 0, w, h);

  const scale = 14.2; // pixels per meter
  const ox = 16;
  const oy = 11;
  const px = (m) => ox + m * scale;
  const pz = (m) => oy + m * scale;

  // Room fills
  const fillColors = {
    oak: 'rgba(200, 166, 125, 0.35)',
    kitchenTile: 'rgba(180, 195, 205, 0.35)',
    bathTile: 'rgba(160, 200, 215, 0.35)',
    balconyTile: 'rgba(148, 163, 184, 0.3)',
  };
  for (const room of ROOMS) {
    ctx.fillStyle = fillColors[room.floorType] || 'rgba(255,255,255,0.2)';
    for (const b of room.bounds) {
      ctx.fillRect(px(mm(b.x0)), pz(mm(b.z0)), mm(b.x1 - b.x0) * scale, mm(b.z1 - b.z0) * scale);
    }
  }

  // Walls outline
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  for (const wall of WALLS) {
    ctx.fillRect(
      px(mm(wall.x0)),
      pz(mm(wall.z0)),
      Math.max(1.5, mm(wall.x1 - wall.x0) * scale),
      Math.max(1.5, mm(wall.z1 - wall.z0) * scale)
    );
  }
  // Balcony balustrade line
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    px(mm(BALCONY_SPEC.x0)),
    pz(mm(BALCONY_SPEC.balZ0)),
    mm(BALCONY_SPEC.balustradeX - BALCONY_SPEC.x0) * scale,
    mm(BALCONY_SPEC.balZ1 - BALCONY_SPEC.balZ0) * scale
  );

  // Camera marker + view cone
  const camX = camera.position.x + cx;
  const camZ = camera.position.z + cz;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const angle = Math.atan2(dir.z, dir.x);

  const cxPx = px(camX);
  const czPx = pz(camZ);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cxPx, czPx);
  ctx.arc(cxPx, czPx, 24, angle - 0.45, angle + 0.45);
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cxPx, czPx, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Compass label (+X Right = South balcony)
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 10px -apple-system, sans-serif';
  ctx.fillText('Balcony → S', w - 68, h - 7);
}

// Responsive resize observer
function onResize() {
  const w = container.clientWidth || window.innerWidth;
  const h = container.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  scheduleRender(false);
}
window.addEventListener('resize', onResize);
new ResizeObserver(onResize).observe(container);

// On-Demand Animation Loop (60fps during motion, 0% GPU/CPU when still)
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const prevCamPos = new THREE.Vector3();
const prevTarget = new THREE.Vector3();

function renderTick() {
  rafId = null;
  const dt = Math.min(clock.getDelta(), 0.05);
  let keepRunning = false;

  // Smooth camera preset flight (bypasses OrbitControls damping until finished)
  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt / 0.35);
    const e = 1 - Math.pow(1 - camTween.t, 3);
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
    controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, e);
    camera.fov = THREE.MathUtils.lerp(camTween.fromFov, camTween.toFov, e);
    camera.updateProjectionMatrix();
    camera.lookAt(controls.target);
    if (camTween.t >= 1) {
      camTween = null;
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = true;
    } else {
      keepRunning = true;
    }
    needsRender = true;
  } else {
    // Smooth WASD walkthrough movement
    if (state.keys.size > 0) {
      const speed = 2.6 * dt;
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, camera.up).normalize();
      const move = new THREE.Vector3();
      if (state.keys.has('w') || state.keys.has('arrowup')) move.add(forward);
      if (state.keys.has('s') || state.keys.has('arrowdown')) move.sub(forward);
      if (state.keys.has('d') || state.keys.has('arrowright')) move.add(right);
      if (state.keys.has('a') || state.keys.has('arrowleft')) move.sub(right);
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed);
        camera.position.add(move);
        controls.target.add(move);
        needsRender = true;
      }
      keepRunning = true;
    }

    prevCamPos.copy(camera.position);
    prevTarget.copy(controls.target);
    controls.update();

    if (
      isInteracting ||
      prevCamPos.distanceToSquared(camera.position) > 1e-5 ||
      prevTarget.distanceToSquared(controls.target) > 1e-5
    ) {
      keepRunning = true;
      needsRender = true;
    }
  }

  // Smooth door open / close animation
  const targetDoor = state.doorsOpen ? 1 : 0;
  if (Math.abs(state.doorProgress - targetDoor) > 0.004) {
    state.doorProgress = THREE.MathUtils.lerp(state.doorProgress, targetDoor, Math.min(1, dt * 10));
    if (Math.abs(state.doorProgress - targetDoor) <= 0.004) {
      state.doorProgress = targetDoor;
    } else {
      keepRunning = true;
    }
    applyDoorTransforms(state.doorProgress);
    renderer.shadowMap.needsUpdate = true;
    needsRender = true;
  }

  if (needsRender) {
    needsRender = false;
    renderer.render(scene, camera);
    drawMinimap();
  }

  if (keepRunning) {
    rafId = requestAnimationFrame(renderTick);
  }
}

// Clean synchronous studio photograph renderer (no HUD, exact shadows & framing)
function renderPhoto({
  pos,
  target,
  fov = 56,
  ceiling = true,
  doors = true,
  dims = false,
  furnitureOn = true,
  lighting = 'noon',
  quality = 0.92,
}) {
  camTween = null;
  setCeiling(ceiling);
  setFurniture(furnitureOn);
  setDims(dims);
  state.doorsOpen = doors;
  state.doorProgress = doors ? 1 : 0;
  applyDoorTransforms(state.doorProgress);
  env.applyPreset(lighting, fittings.indoorLights, mats.emissiveWarm);

  camera.fov = fov;
  camera.aspect = renderer.domElement.width / renderer.domElement.height;
  camera.updateProjectionMatrix();
  camera.position.copy(toWorld(pos[0], pos[1], pos[2]));
  controls.target.copy(toWorld(target[0], target[1], target[2]));
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = true;

  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', quality);
}

// Initial scene setup
applyDoorTransforms(1);
flyToPreset('dollhouse', true);
setDoors(true);

// Expose quick hook for automated inspection, photography & future extensions
window.__FLAT_19A__ = {
  flyToPreset,
  setCeiling,
  setDoors,
  setDims,
  setFurniture,
  setLighting,
  renderPhoto,
  FLAT_INFO,
  ROOMS,
};
