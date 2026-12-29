import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FLAT_INFO, ROOMS, WALLS, BALCONY_SPEC, mm } from './flat-spec.js';
import { createMaterials } from './materials.js';
import { setupEnvironment } from './environment.js';
import { buildArchitecture } from './architecture.js';
import { buildHandoverFittings } from './fittings.js';
import { buildFurnitureLayer } from './furniture.js';

/**
 * Interactive Photorealistic 3D Architectural Viewer — eResidence Tower 3, Flat 19A
 * Features:
 *   - Batched static geometry (~85% fewer WebGL draw calls)
 *   - Smart Wall Cutaway (Walls: Auto / Low / Full) so walls never block your view
 *   - Adaptive DPI scaling during touch/mouse drag for locked 60 FPS on phones & laptops
 *   - Cached offscreen 2D floor-plan minimap
 */

const container = document.getElementById('viewport');
const minimapCanvas = document.getElementById('minimap');
const roomInfoEl = document.getElementById('room-info');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, container.clientWidth / container.clientHeight, 0.08, 120);

const urlParams = new URLSearchParams(window.location.search);
const USE_AA = urlParams.get('aa') !== '0';
const VIDEO_SCALE = Number(urlParams.get('vscale')) || 1;
const SHADOW_MODE = urlParams.get('shadow') || 'pcf';

const HIGH_DPI = Math.min(window.devicePixelRatio || 1, 1.75);
const INTERACTIVE_DPI = Math.min(window.devicePixelRatio || 1, 1.0);

const renderer = new THREE.WebGLRenderer({ antialias: USE_AA, powerPreference: 'high-performance' });
renderer.setPixelRatio(HIGH_DPI);
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = SHADOW_MODE === 'basic' ? THREE.BasicShadowMap : THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.095;
controls.maxPolarAngle = Math.PI * 0.62;
controls.minDistance = 0.45;
controls.maxDistance = 34;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN,
};

// Build PBR Materials, Studio IBL & Flat 19A 3D Model
const mats = createMaterials();
const env = setupEnvironment(scene, renderer);

const flatWrapper = new THREE.Group();
flatWrapper.name = 'Flat19A_Root';
const cx = FLAT_INFO.centerOffset.x;
const cz = FLAT_INFO.centerOffset.z;
flatWrapper.position.set(-cx, 0, -cz);
scene.add(flatWrapper);

const arch = buildArchitecture(mats);
const fittings = buildHandoverFittings(mats, arch.attachToWall);
const furniture = buildFurnitureLayer(mats, 'muji_family', {
  attachToWall: arch.attachToWall,
  registerTallBacker: arch.registerTallBacker,
});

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
  tableExpanded: false,
  wallMode: 'auto', // 'auto' | 'low' | 'full'
  lighting: 'noon',
  activeView: 'dollhouse',
  keys: new Set(),
  navDirs: new Set(),
};

arch.ceilingGroup.visible = state.ceilingOn;
arch.overlayGroup.visible = state.dimsOn;
furniture.visible = state.furnitureOn;
env.applyPreset(state.lighting, fittings.indoorLights, mats.emissiveWarm);

const toWorld = (x, y, z) => new THREE.Vector3(x - cx, y, z - cz);

// Camera Presets
const CAMERA_PRESETS = {
  dollhouse: {
    label: '3D Dollhouse',
    pos: toWorld(12.2, 10.2, 12.2),
    target: toWorld(4.7, 0.3, 4.05),
    ceiling: false,
    wallMode: 'auto',
    fov: 38,
    info: `${FLAT_INFO.estate} · Flat ${FLAT_INFO.unit} (${FLAT_INFO.saleableAreaSqFt} sq ft) · Muji 無印風 · Smart Wall Cutaway`,
  },
  plan2d: {
    label: 'Top Plan',
    pos: toWorld(4.7, 17.4, 4.05),
    target: toWorld(4.7, 0.0, 3.95),
    ceiling: false,
    wallMode: 'auto',
    fov: 35,
    info: 'Top-down furnished floor plan — toggle Walls, Muji 無印風, or Dimensions (mm)',
  },
  muji_cabinet: {
    label: 'Entry Cabinet',
    pos: toWorld(4.15, 1.42, 2.55),
    target: toWorld(3.15, 1.38, 0.38),
    ceiling: true,
    wallMode: 'auto',
    fov: 64,
    info: 'Custom Entry Cabinet (1600 × 400 × 2850 mm): Travertine stone niche, smoked-bronze glass display, 45° beveled handleless doors & pull-out shoe tray',
  },
  living_dining: {
    label: 'Living & Dining',
    pos: toWorld(2.35, 1.48, 1.48),
    target: toWorld(6.9, 1.15, 1.50),
    ceiling: true,
    wallMode: 'auto',
    fov: 56,
    info: 'Living & Dining: Oatmeal sofa + 1600 mm travertine entry cabinet · 0.9×0.7 m (expandable to 1.4×0.7 m) travertine dining table + 3-head walnut glass pendant',
  },
  balcony: {
    label: 'Balcony',
    pos: toWorld(8.65, 1.55, 1.65),
    target: toWorld(3.8, 1.28, 1.48),
    ceiling: true,
    wallMode: 'auto',
    fov: 54,
    info: 'South Balcony & U.P.: Muji oak bistro corner, terracotta planters & twin louvered A/C platforms',
  },
  kitchen: {
    label: 'Open Kitchen',
    pos: toWorld(2.18, 1.48, 2.44),
    target: toWorld(1.05, 1.08, 2.42),
    ceiling: true,
    wallMode: 'auto',
    fov: 68,
    info: 'Open Kitchen: Built-in 900 × 700 mm fridge & tall pull-out pantry, 90 cm cabinet + standalone 焗爐 in niche, front-load washer, hob & window sink',
  },
  bathroom: {
    label: 'Bathroom',
    pos: toWorld(2.22, 1.52, 3.08),
    target: toWorld(3.82, 1.12, 4.12),
    ceiling: true,
    wallMode: 'auto',
    fov: 62,
    info: 'Bathroom: 2150 × 1550 mm · Glass shower cubicle, WC, vanity, illuminated mirror & Muji towels',
  },
  br1: {
    label: 'Kid BR1 (7yo)',
    pos: toWorld(5.32, 1.44, 3.56),
    target: toWorld(6.78, 1.18, 3.96),
    ceiling: true,
    wallMode: 'auto',
    fov: 68,
    info: '7yo Kid’s Room (BR1): Muji oak 高架床 (loft bed) + 3-door wardrobe underneath on right · Study desk by South window on left',
  },
  mbr: {
    label: 'Master BR',
    pos: toWorld(6.35, 1.48, 7.12),
    target: toWorld(4.45, 1.05, 5.82),
    ceiling: true,
    wallMode: 'auto',
    fov: 64,
    info: 'Master Bedroom: 5ft Muji oak Queen bed, built-in 600 × 1250 mm niche wardrobe & West window vanity',
  },
  exterior: {
    label: 'South Facade',
    pos: toWorld(13.8, 3.8, 7.6),
    target: toWorld(5.8, 1.35, 3.7),
    ceiling: true,
    wallMode: 'full',
    fov: 42,
    info: '19/F Exterior South-West View · Full walls, balcony balustrade, A/C louvers & 19/F MAF fin',
  },
};

// Smooth Camera Flight & On-Demand Render Scheduler
let camTween = null;
const clock = new THREE.Clock();
let rafId = null;
let needsRender = true;
let isInteracting = false;
let sharpenTimer = null;
let currentDpi = HIGH_DPI;

function setRenderDpi(dpi) {
  if (Math.abs(currentDpi - dpi) < 0.01) return;
  currentDpi = dpi;
  renderer.setPixelRatio(dpi);
}

function scheduleSharpen() {
  if (sharpenTimer) clearTimeout(sharpenTimer);
  sharpenTimer = setTimeout(() => {
    sharpenTimer = null;
    if (!isInteracting && !camTween && state.keys.size === 0 && state.navDirs.size === 0) {
      setRenderDpi(HIGH_DPI);
      scheduleRender(false);
    }
  }, 130);
}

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
  if (p.wallMode) setWallMode(p.wallMode);
  if (roomInfoEl) roomInfoEl.textContent = p.info;

  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.cam === key);
  });

  const pose = computeResponsivePose(key);

  if (immediate) {
    setRenderDpi(HIGH_DPI);
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    controls.update();
    camTween = null;
    scheduleRender(true);
    return;
  }

  setRenderDpi(INTERACTIVE_DPI);
  camTween = {
    t: 0,
    dur: 0.34,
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

function setTableExpanded(expanded) {
  state.tableExpanded = !!expanded;
  furniture.userData.setDiningTableExpanded?.(state.tableExpanded);
  const btn = document.getElementById('btn-table-size');
  if (btn) {
    btn.textContent = state.tableExpanded ? 'Table: 1.4×0.7m' : 'Table: 0.9×0.7m';
    btn.classList.toggle('is-active', state.tableExpanded);
  }
  scheduleRender(true);
}

const WALL_MODE_LABELS = {
  auto: 'Walls: Auto',
  low: 'Walls: Low',
  full: 'Walls: Full',
};

function setWallMode(mode) {
  if (!WALL_MODE_LABELS[mode]) return;
  state.wallMode = mode;
  const btn = document.getElementById('btn-walls');
  if (btn) {
    btn.textContent = WALL_MODE_LABELS[mode];
    btn.classList.toggle('is-active', mode !== 'full');
  }
  scheduleRender(true);
}

function cycleWallMode() {
  const order = ['auto', 'low', 'full'];
  const next = order[(order.indexOf(state.wallMode) + 1) % order.length];
  setWallMode(next);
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
document.getElementById('btn-table-size')?.addEventListener('click', () => setTableExpanded(!state.tableExpanded));
document.getElementById('btn-walls')?.addEventListener('click', cycleWallMode);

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

// Adaptive DPI & compositor blur pause during active touch/mouse orbit
controls.addEventListener('start', () => {
  camTween = null;
  isInteracting = true;
  document.body.classList.add('is-dragging');
  setRenderDpi(INTERACTIVE_DPI);
  if (sharpenTimer) clearTimeout(sharpenTimer);
  scheduleRender(false);
});
controls.addEventListener('change', () => {
  scheduleRender(false);
});
controls.addEventListener('end', () => {
  isInteracting = false;
  document.body.classList.remove('is-dragging');
  scheduleSharpen();
  scheduleRender(false);
});

// Unified 6-Axis Camera Movement (Keyboard WASD/Arrows/Q/E + On-Screen Touch/Mouse Move Pad)
const KEY_TO_DIR = {
  w: 'forward',
  arrowup: 'forward',
  s: 'backward',
  arrowdown: 'backward',
  a: 'left',
  arrowleft: 'left',
  d: 'right',
  arrowright: 'right',
  e: 'up',
  pageup: 'up',
  q: 'down',
  pagedown: 'down',
};

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (KEY_TO_DIR[k]) {
    state.keys.add(k);
    camTween = null;
    setRenderDpi(INTERACTIVE_DPI);
    scheduleRender(false);
  }
});
window.addEventListener('keyup', (e) => {
  state.keys.delete(e.key.toLowerCase());
  if (state.keys.size === 0 && state.navDirs.size === 0) scheduleSharpen();
});
window.addEventListener('blur', () => {
  state.keys.clear();
  state.navDirs.clear();
  document.querySelectorAll('[data-move].is-pressed').forEach((b) => b.classList.remove('is-pressed'));
  scheduleSharpen();
});

const navPadEl = document.getElementById('nav-pad');
const navPadToggleBtn = document.getElementById('btn-nav-pad');
const navPadCollapseBtn = document.getElementById('btn-nav-collapse');

function setNavPadOpen(open) {
  if (!navPadEl) return;
  navPadEl.classList.toggle('is-collapsed', !open);
  if (navPadToggleBtn) navPadToggleBtn.classList.toggle('is-active', open);
  if (navPadCollapseBtn) {
    navPadCollapseBtn.textContent = open ? '−' : '+';
    navPadCollapseBtn.setAttribute('aria-label', open ? 'Collapse move controls' : 'Expand move controls');
  }
}
navPadToggleBtn?.addEventListener('click', () => {
  setNavPadOpen(navPadEl?.classList.contains('is-collapsed'));
});
navPadCollapseBtn?.addEventListener('click', () => {
  setNavPadOpen(navPadEl?.classList.contains('is-collapsed'));
});

function getActiveMoveDirs() {
  const dirs = new Set(state.navDirs);
  for (const k of state.keys) {
    if (KEY_TO_DIR[k]) dirs.add(KEY_TO_DIR[k]);
  }
  return dirs;
}

function applyCameraMove(dirs, dt) {
  if (!dirs || dirs.size === 0) return false;
  const dist = camera.position.distanceTo(controls.target);
  const indoorFactor = THREE.MathUtils.clamp((dist - 1.2) / 7.5, 0, 1);
  const horizSpeed = THREE.MathUtils.lerp(1.85, 3.55, indoorFactor) * dt;
  const vertSpeed = THREE.MathUtils.lerp(1.20, 2.40, indoorFactor) * dt;

  camera.getWorldDirection(forward);
  forward.y = 0;
  if (forward.lengthSq() < 1e-5) {
    forward.set(0, 1, 0).applyQuaternion(camera.quaternion);
    forward.y = 0;
  }
  forward.normalize();
  right.crossVectors(forward, camera.up).normalize();

  const move = new THREE.Vector3();
  if (dirs.has('forward')) move.add(forward);
  if (dirs.has('backward')) move.sub(forward);
  if (dirs.has('right')) move.add(right);
  if (dirs.has('left')) move.sub(right);

  let moved = false;
  if (move.lengthSq() > 0) {
    move.normalize().multiplyScalar(horizSpeed);
    camera.position.add(move);
    controls.target.add(move);
    moved = true;
  }

  let dy = 0;
  if (dirs.has('up')) dy += vertSpeed;
  if (dirs.has('down')) dy -= vertSpeed;
  if (Math.abs(dy) > 1e-6) {
    const minY = 0.25;
    const maxY = 22.0;
    const clampedCamY = THREE.MathUtils.clamp(camera.position.y + dy, minY, maxY);
    const actualDy = clampedCamY - camera.position.y;
    if (Math.abs(actualDy) > 1e-6) {
      camera.position.y = clampedCamY;
      controls.target.y = THREE.MathUtils.clamp(controls.target.y + actualDy, -0.5, maxY);
      moved = true;
    }
  }
  return moved;
}

// Press-and-hold + crisp single-tap pointer events for all 6 on-screen Move Pad buttons
document.querySelectorAll('[data-move]').forEach((btn) => {
  const dir = btn.dataset.move;
  const release = () => {
    if (!state.navDirs.has(dir)) return;
    state.navDirs.delete(dir);
    btn.classList.remove('is-pressed');
    if (state.navDirs.size === 0 && state.keys.size === 0) scheduleSharpen();
  };
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.setPointerCapture?.(e.pointerId);
    camTween = null;
    if (hintBarEl) hintBarEl.style.opacity = '0';
    state.navDirs.add(dir);
    btn.classList.add('is-pressed');
    setRenderDpi(INTERACTIVE_DPI);
    // Crisp immediate nudge so short taps feel responsive too
    applyCameraMove(new Set([dir]), 0.045);
    scheduleRender(false);
  });
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('lostpointercapture', release);
});

// Cached Static 2D Floor-Plan Minimap (drawn ONCE offscreen; live loop only blits + radar cone!)
let minimapBase = null;
const MM_SCALE = 14.2;
const MM_OX = 16;
const MM_OY = 11;
const mmPx = (m) => MM_OX + m * MM_SCALE;
const mmPz = (m) => MM_OY + m * MM_SCALE;

function initMinimapCache() {
  if (!minimapCanvas) return;
  minimapBase = document.createElement('canvas');
  minimapBase.width = minimapCanvas.width;
  minimapBase.height = minimapCanvas.height;
  const ctx = minimapBase.getContext('2d');

  const fillColors = {
    oak: 'rgba(202, 166, 122, 0.36)',
    kitchenTile: 'rgba(180, 195, 205, 0.35)',
    bathTile: 'rgba(160, 200, 215, 0.35)',
    balconyTile: 'rgba(148, 163, 184, 0.3)',
  };
  for (const room of ROOMS) {
    ctx.fillStyle = fillColors[room.floorType] || 'rgba(255,255,255,0.2)';
    for (const b of room.bounds) {
      ctx.fillRect(mmPx(mm(b.x0)), mmPz(mm(b.z0)), mm(b.x1 - b.x0) * MM_SCALE, mm(b.z1 - b.z0) * MM_SCALE);
    }
  }
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  for (const wall of WALLS) {
    ctx.fillRect(
      mmPx(mm(wall.x0)),
      mmPz(mm(wall.z0)),
      Math.max(1.5, mm(wall.x1 - wall.x0) * MM_SCALE),
      Math.max(1.5, mm(wall.z1 - wall.z0) * MM_SCALE)
    );
  }
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    mmPx(mm(BALCONY_SPEC.x0)),
    mmPz(mm(BALCONY_SPEC.balZ0)),
    mm(BALCONY_SPEC.balustradeX - BALCONY_SPEC.x0) * MM_SCALE,
    mm(BALCONY_SPEC.balZ1 - BALCONY_SPEC.balZ0) * MM_SCALE
  );
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '600 10px -apple-system, sans-serif';
  ctx.fillText('Balcony → S', minimapBase.width - 68, minimapBase.height - 7);
}
initMinimapCache();

const minimapDir = new THREE.Vector3();
function drawMinimap() {
  if (!minimapCanvas || !minimapBase || minimapCanvas.offsetParent === null) return;
  const ctx = minimapCanvas.getContext('2d');
  ctx.clearRect(0, 0, minimapCanvas.width, minimapCanvas.height);
  ctx.drawImage(minimapBase, 0, 0);

  const camX = camera.position.x + cx;
  const camZ = camera.position.z + cz;
  camera.getWorldDirection(minimapDir);
  const angle = Math.atan2(minimapDir.z, minimapDir.x);

  const cxPx = mmPx(camX);
  const czPx = mmPz(camZ);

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
const camLocal = new THREE.Vector3();
const tgtLocal = new THREE.Vector3();

function renderTick() {
  rafId = null;
  const dt = Math.min(clock.getDelta(), 0.05);
  let keepRunning = false;

  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt / camTween.dur);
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
      scheduleSharpen();
    } else {
      keepRunning = true;
    }
    needsRender = true;
  } else {
    const activeDirs = getActiveMoveDirs();
    if (activeDirs.size > 0) {
      if (applyCameraMove(activeDirs, dt)) {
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
    camLocal.set(camera.position.x + cx, camera.position.y, camera.position.z + cz);
    tgtLocal.set(controls.target.x + cx, controls.target.y, controls.target.z + cz);
    const wallsChanged = arch.updateWallCutaway(state.wallMode, camLocal, tgtLocal, state.ceilingOn, state.furnitureOn);
    if (wallsChanged) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    drawMinimap();
  }

  if (keepRunning) {
    rafId = requestAnimationFrame(renderTick);
  }
}

// Clean synchronous studio photograph renderer (no HUD, crisp high-DPI, exact cutaway & shadows)
function renderPhoto({
  pos,
  target,
  fov = 56,
  ceiling = true,
  doors = true,
  dims = false,
  furnitureOn = true,
  wallMode = 'auto',
  lighting = 'noon',
  quality = 0.92,
}) {
  camTween = null;
  setRenderDpi(1);
  setCeiling(ceiling);
  setFurniture(furnitureOn);
  setDims(dims);
  setWallMode(wallMode);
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

  camLocal.set(pos[0], pos[1], pos[2]);
  tgtLocal.set(target[0], target[1], target[2]);
  arch.updateWallCutaway(wallMode, camLocal, tgtLocal, ceiling, furnitureOn);

  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', quality);
}

// Fast sequential video-frame renderer (caches shadow maps when lighting/doors/walls are unchanged)
let lastVideoState = null;
function renderVideoFrame({
  pos,
  target,
  fov = 56,
  ceiling = true,
  doorProgress = 1,
  dims = false,
  furnitureOn = true,
  wallMode = 'full',
  lighting = 'noon',
  forceShadow = false,
}) {
  camTween = null;
  setRenderDpi(VIDEO_SCALE);

  const dp = Math.round(doorProgress * 100) / 100;
  let needShadow = forceShadow || !lastVideoState;

  if (!lastVideoState || lastVideoState.ceiling !== ceiling) {
    state.ceilingOn = ceiling;
    arch.ceilingGroup.visible = ceiling;
    needShadow = true;
  }
  if (!lastVideoState || lastVideoState.furnitureOn !== furnitureOn) {
    state.furnitureOn = furnitureOn;
    furniture.visible = furnitureOn;
    needShadow = true;
  }
  if (!lastVideoState || lastVideoState.dims !== dims) {
    state.dimsOn = dims;
    arch.overlayGroup.visible = dims;
  }
  if (!lastVideoState || Math.abs(lastVideoState.dp - dp) >= 0.01) {
    state.doorProgress = dp;
    state.doorsOpen = dp > 0.5;
    applyDoorTransforms(dp);
    needShadow = true;
  }
  if (!lastVideoState || lastVideoState.lighting !== lighting) {
    state.lighting = lighting;
    env.applyPreset(lighting, fittings.indoorLights, mats.emissiveWarm);
    needShadow = true;
  }
  state.wallMode = wallMode;

  camera.fov = fov;
  camera.aspect = renderer.domElement.width / renderer.domElement.height;
  camera.updateProjectionMatrix();
  camera.position.copy(toWorld(pos[0], pos[1], pos[2]));
  controls.target.copy(toWorld(target[0], target[1], target[2]));
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = true;

  camLocal.set(pos[0], pos[1], pos[2]);
  tgtLocal.set(target[0], target[1], target[2]);
  const wallsChanged = arch.updateWallCutaway(wallMode, camLocal, tgtLocal, ceiling, furnitureOn);
  if (wallsChanged || (lastVideoState && lastVideoState.wallMode !== wallMode)) {
    needShadow = true;
  }

  lastVideoState = { ceiling, furnitureOn, dims, dp, lighting, wallMode };

  if (needShadow) {
    renderer.shadowMap.needsUpdate = true;
  }
  renderer.render(scene, camera);
  return renderer.domElement;
}

// Initial scene setup
applyDoorTransforms(1);
setWallMode('auto');
flyToPreset('dollhouse', true);
setDoors(true);

window.__FLAT_19A__ = {
  flyToPreset,
  setCeiling,
  setDoors,
  setDims,
  setFurniture,
  setTableExpanded,
  setWallMode,
  setLighting,
  renderPhoto,
  renderVideoFrame,
  setNavPadOpen,
  getCameraPose: () => ({
    pos: [camera.position.x + cx, camera.position.y, camera.position.z + cz],
    target: [controls.target.x + cx, controls.target.y, controls.target.z + cz],
  }),
  projectFlatPoints: (pointsMm) => {
    camera.updateMatrixWorld();
    const w = renderer.domElement.width;
    const h = renderer.domElement.height;
    return pointsMm.map(([xMm, yMm, zMm]) => {
      const v = toWorld(xMm / 1000, yMm / 1000, zMm / 1000).project(camera);
      return {
        x: (v.x * 0.5 + 0.5) * w,
        y: (-v.y * 0.5 + 0.5) * h,
        z: v.z,
        visible: v.z >= -1 && v.z <= 1,
      };
    });
  },
  getStats: () => ({
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
    wallMode: state.wallMode,
  }),
  FLAT_INFO,
  ROOMS,
};
