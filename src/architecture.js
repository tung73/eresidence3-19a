import * as THREE from 'three';
import { FLAT_INFO, ROOMS, SLAB_RECTS, WALLS, BALCONY_SPEC, DIMENSION_LINES, mm } from './flat-spec.js';
import { MeshBatcher, createWorldUVBox } from './mesh-utils.js';

/**
 * Parametric Architectural Builder for eResidence Tower 3 — Flat 19A.
 * - Batches static wall, floor, slab, louver, and ceiling geometry via MeshBatcher (~85% fewer draw calls).
 * - Implements Smart Architectural Wall Cutaway (320mm clean section stub vs full 2.85m wall)
 *   for both exterior perimeter orbiting and close-up interior line-of-sight views.
 * - Keeps hinged & sliding doors smoothly animatable while hiding them cleanly when their host wall cuts away.
 */

const STUB_H = 0.32; // Clean 320mm architectural section stub height

// Outward normals for exterior perimeter cutaway groups
const WALL_OUTWARD_NORMALS = {
  W_TOP_MAIN: { x: 0, z: -1 },
  W_TOP_THICK: { x: 0, z: -1 },
  W_ENTRANCE: { x: -1, z: 0 },
  W_PD_SOLID: { x: -1, z: 0 },
  W_KIT_LEFT: { x: -1, z: 0 },
  W_KIT_BOTTOM: { x: 0, z: 1 },
  W_BATH_BOTTOM: { x: 0, z: 1 },
  W_LIV_RIGHT: { x: 1, z: 0 },
  W_BR1_RIGHT: { x: 1, z: 0 },
  C_BR1_BR: { x: 1, z: 0 },
  W_MBR_LEFT_UPPER: { x: -1, z: 0 },
  W_MBR_ALCOVE_TOP: { x: 0, z: -1 },
  W_MBR_ALCOVE_LEFT: { x: -1, z: 0 },
  W_MBR_BOT_LEFT: { x: 0, z: 1 },
  W_MBR_BOT_MAIN: { x: 0, z: 1 },
  W_MBR_RIGHT: { x: 1, z: 0 },
  MAF_19F_MBR: { x: 1, z: 0 },
};

function addWorldUVFloor(parent, x0, x1, y, z0, z1, material, tileSizeM = 1.2) {
  const w = x1 - x0;
  const d = z1 - z0;
  const geom = new THREE.PlaneGeometry(w, d);
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const lx = geom.attributes.position.getX(i);
    const ly = geom.attributes.position.getY(i);
    const wx = (x0 + x1) * 0.5 + lx;
    const wz = (z0 + z1) * 0.5 - ly;
    uv.setXY(i, wx / tileSizeM, wz / tileSizeM);
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geom, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((x0 + x1) * 0.5, y, (z0 + z1) * 0.5);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Batched window frame + glass panes + stone sill (added into wall's upperBatch)
function buildWindowIntoBatch(batch, wall, op, mats) {
  const isAlongX = op.along === 'x';
  const wx0 = mm(wall.x0), wx1 = mm(wall.x1);
  const wz0 = mm(wall.z0), wz1 = mm(wall.z1);
  const s = mm(op.start), e = mm(op.end);
  const sill = mm(op.sill), head = mm(op.head);
  const span = e - s;
  const height = head - sill;
  const frameT = 0.042;
  const frameD = Math.min(isAlongX ? wz1 - wz0 : wx1 - wx0, 0.095);
  const midDepth = isAlongX ? (wz0 + wz1) * 0.5 : (wx0 + wx1) * 0.5;
  const glassMat = op.windowStyle === 'frosted' ? mats.glassFrosted : mats.glassClear;
  const panes = op.panes || 2;

  if (isAlongX) {
    batch.addBox(s, e, sill, sill + frameT, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    batch.addBox(s, e, head - frameT, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    batch.addBox(s, s + frameT, sill, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    batch.addBox(e - frameT, e, sill, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    for (let i = 1; i < panes; i++) {
      const mx = s + (span * i) / panes;
      batch.addBox(mx - 0.018, mx + 0.018, sill + frameT, head - frameT, midDepth - frameD * 0.42, midDepth + frameD * 0.42, mats.aluminumFrame);
    }
    if (op.windowStyle === 'kitchen_exhaust') {
      const ty = head - 0.38;
      batch.addBox(s + frameT, e - frameT, ty - 0.020, ty + 0.020, midDepth - frameD * 0.44, midDepth + frameD * 0.44, mats.aluminumFrame);
      // Lower frosted casement pane + upper clear transom pane
      batch.addBox(s + frameT, e - frameT, sill + frameT, ty - 0.020, midDepth - 0.008, midDepth + 0.008, mats.glassFrosted, { cast: false, receive: false });
      batch.addBox(s + frameT, e - frameT, ty + 0.020, head - frameT, midDepth - 0.008, midDepth + 0.008, mats.glassClear, { cast: false, receive: false });
      // Centered square beige/greige exhaust fan mounted in upper transom pane
      const fcx = (s + e) * 0.5;
      const fcy = (ty + 0.020 + head - frameT) * 0.5;
      const fh = 0.115;
      batch.addBox(fcx - fh, fcx + fh, fcy - fh, fcy + fh, midDepth - 0.036, midDepth + 0.036, mats.ceramicSand, { cast: false });
      for (let i = -3; i <= 3; i++) {
        const ly = fcy + i * 0.026;
        batch.addBox(fcx - fh + 0.018, fcx + fh - 0.018, ly - 0.004, ly + 0.004, midDepth - 0.040, midDepth - 0.034, mats.bevelShadow, { cast: false });
      }
      batch.addBox(s - 0.02, e + 0.02, sill - 0.025, sill + 0.005, wz0 - 0.015, wz1 + 0.015, mats.kitchenCounter, { tile: 0.6 });
    } else {
      if (height > 1.25) {
        const ty = head - 0.42;
        batch.addBox(s + frameT, e - frameT, ty - 0.016, ty + 0.016, midDepth - frameD * 0.42, midDepth + frameD * 0.42, mats.aluminumFrame);
      }
      batch.addBox(s + frameT, e - frameT, sill + frameT, head - frameT, midDepth - 0.008, midDepth + 0.008, glassMat, { cast: false, receive: false });
      batch.addBox(s - 0.02, e + 0.02, sill - 0.025, sill + 0.005, wz0 - 0.015, wz1 + 0.015, mats.quartzCounter, { tile: 0.6 });
    }
  } else {
    batch.addBox(midDepth - frameD / 2, midDepth + frameD / 2, sill, sill + frameT, s, e, mats.aluminumFrame);
    batch.addBox(midDepth - frameD / 2, midDepth + frameD / 2, head - frameT, head, s, e, mats.aluminumFrame);
    batch.addBox(midDepth - frameD / 2, midDepth + frameD / 2, sill, head, s, s + frameT, mats.aluminumFrame);
    batch.addBox(midDepth - frameD / 2, midDepth + frameD / 2, sill, head, e - frameT, e, mats.aluminumFrame);
    for (let i = 1; i < panes; i++) {
      const mz = s + (span * i) / panes;
      batch.addBox(midDepth - frameD * 0.42, midDepth + frameD * 0.42, sill + frameT, head - frameT, mz - 0.018, mz + 0.018, mats.aluminumFrame);
    }
    if (op.windowStyle === 'panoramic') {
      const safetyY = sill + 0.55;
      batch.addBox(midDepth - frameD * 0.44, midDepth + frameD * 0.44, safetyY - 0.02, safetyY + 0.02, s + frameT, e - frameT, mats.aluminumFrame);
      const transomY = head - 0.42;
      batch.addBox(midDepth - frameD * 0.44, midDepth + frameD * 0.44, transomY - 0.016, transomY + 0.016, s + frameT, e - frameT, mats.aluminumFrame);
    }
    batch.addBox(midDepth - 0.008, midDepth + 0.008, sill + frameT, head - frameT, s + frameT, e - frameT, glassMat, { cast: false, receive: false });
    batch.addBox(wx0 - 0.015, wx1 + 0.015, sill - 0.025, sill + 0.005, s - 0.02, e + 0.02, mats.quartzCounter, { tile: 0.6 });
  }
}

// Animated 2-panel balcony sliding glass door (batched leaf meshes inside parent upperGroup)
function buildSlidingDoorAssembly(parent, upperBatch, wall, op, mats, animatedDoors) {
  const wx0 = mm(wall.x0), wx1 = mm(wall.x1);
  const midX = (wx0 + wx1) * 0.5;
  const s = mm(op.start), e = mm(op.end);
  const sill = mm(op.sill), head = mm(op.head);
  const span = e - s;
  const trackD = 0.125;

  // Perimeter track frame goes into upperBatch
  upperBatch.addBox(midX - trackD / 2, midX + trackD / 2, 0, sill + 0.02, s, e, mats.aluminumFrame);
  upperBatch.addBox(midX - trackD / 2, midX + trackD / 2, head - 0.045, head, s, e, mats.aluminumFrame);
  upperBatch.addBox(midX - trackD / 2, midX + trackD / 2, sill, head, s, s + 0.045, mats.aluminumFrame);
  upperBatch.addBox(midX - trackD / 2, midX + trackD / 2, sill, head, e - 0.045, e, mats.aluminumFrame);

  const panelW = span * 0.52;
  const panelH = head - sill - 0.06;
  const pY0 = sill + 0.02;
  const pY1 = pY0 + panelH;

  function makeSlidingLeaf(zStart, xOffset, isMoving) {
    const leaf = new THREE.Group();
    const b = new MeshBatcher();
    const px = midX + xOffset;
    const f = 0.052;
    const d = 0.036;
    b.addBox(px - d / 2, px + d / 2, pY0, pY0 + f, 0, panelW, mats.aluminumFrame);
    b.addBox(px - d / 2, px + d / 2, pY1 - f, pY1, 0, panelW, mats.aluminumFrame);
    b.addBox(px - d / 2, px + d / 2, pY0, pY1, 0, f, mats.aluminumFrame);
    b.addBox(px - d / 2, px + d / 2, pY0, pY1, panelW - f, panelW, mats.aluminumFrame);
    b.addBox(px - 0.008, px + 0.008, pY0 + f, pY1 - f, f, panelW - f, mats.glassClear, { cast: false, receive: false });
    if (isMoving) {
      b.addBox(px - 0.04, px + 0.04, pY0 + 0.92, pY0 + 1.18, panelW - 0.07, panelW - 0.045, mats.chrome, { cast: false });
    }
    b.flush(leaf, 'SlidingLeaf');
    leaf.position.z = zStart;
    parent.add(leaf);
    return leaf;
  }

  makeSlidingLeaf(s + 0.035, 0.022, false);
  const slidingLeaf = makeSlidingLeaf(e - 0.035 - panelW, -0.022, true);

  animatedDoors.push({
    kind: 'sliding',
    object: slidingLeaf,
    closedZ: e - 0.035 - panelW,
    openZ: s + 0.06,
  });
}

// Animated hinged timber door with directional wood grain & batched hardware
function buildHingedDoorAssembly(parent, upperBatch, wall, op, mats, animatedDoors) {
  const isAlongX = op.along === 'x';
  const wx0 = mm(wall.x0), wx1 = mm(wall.x1);
  const wz0 = mm(wall.z0), wz1 = mm(wall.z1);
  const s = mm(op.start), e = mm(op.end);
  const head = mm(op.head);
  const span = e - s;
  const frameT = 0.035;
  const leafW = span - frameT * 2;
  const leafH = head - frameT - 0.008;
  const leafT = op.doorStyle === 'entrance' ? 0.048 : 0.038;
  const leafMat = op.doorStyle === 'entrance' ? mats.doorEntrance : mats.doorInterior;

  if (isAlongX) {
    upperBatch.addBox(s, s + frameT, 0, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
    upperBatch.addBox(e - frameT, e, 0, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
    upperBatch.addBox(s, e, head - frameT, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
  } else {
    upperBatch.addBox(wx0 - 0.008, wx1 + 0.008, 0, head, s, s + frameT, mats.doorFrame);
    upperBatch.addBox(wx0 - 0.008, wx1 + 0.008, 0, head, e - frameT, e, mats.doorFrame);
    upperBatch.addBox(wx0 - 0.008, wx1 + 0.008, head - frameT, head, s, e, mats.doorFrame);
  }

  const pivot = new THREE.Group();
  const leafBatch = new MeshBatcher();
  let openRad;

  if (isAlongX) {
    const faceZ = op.swingDir > 0 ? wz1 - leafT * 0.5 : wz0 + leafT * 0.5;
    pivot.position.set(op.hingeAt === 'start' ? s + frameT : e - frameT, 0.008, faceZ);
    const dirSign = op.hingeAt === 'start' ? 1 : -1;
    openRad = ((op.openAngle * Math.PI) / 180) * (op.hingeAt === 'start' ? -op.swingDir : op.swingDir);

    const lx0 = dirSign > 0 ? 0 : -leafW;
    const lx1 = dirSign > 0 ? leafW : 0;

    if (op.doorStyle === 'kitchen') {
      const gx0 = lx0 + leafW * 0.62;
      const gx1 = lx0 + leafW * 0.80;
      leafBatch.addBox(lx0, gx0, 0, leafH, -leafT / 2, leafT / 2, leafMat, { tile: 0.8, woodUV: true });
      leafBatch.addBox(gx1, lx1, 0, leafH, -leafT / 2, leafT / 2, leafMat, { tile: 0.8, woodUV: true });
      leafBatch.addBox(gx0, gx1, 0, 0.72, -leafT / 2, leafT / 2, leafMat, { tile: 0.8, woodUV: true });
      leafBatch.addBox(gx0, gx1, 1.82, leafH, -leafT / 2, leafT / 2, leafMat, { tile: 0.8, woodUV: true });
      leafBatch.addBox(gx0, gx1, 0.72, 1.82, -0.006, 0.006, mats.glassClear, { cast: false, receive: false });
    } else {
      leafBatch.addBox(lx0, lx1, 0, leafH, -leafT / 2, leafT / 2, leafMat, { tile: 0.8, woodUV: true });
    }
    const hx = dirSign > 0 ? leafW - 0.08 : -leafW + 0.08;
    leafBatch.addBox(hx - 0.055 * dirSign, hx + 0.015 * dirSign, 0.98, 1.005, leafT / 2 + 0.025, leafT / 2 + 0.045, mats.chrome, { cast: false });
    leafBatch.addBox(hx - 0.055 * dirSign, hx + 0.015 * dirSign, 0.98, 1.005, -leafT / 2 - 0.045, -leafT / 2 - 0.025, mats.chrome, { cast: false });
    leafBatch.addBox(hx - 0.015, hx + 0.015, 0.965, 1.02, -leafT / 2 - 0.03, leafT / 2 + 0.03, mats.chrome, { cast: false });
  } else {
    const faceX = op.swingDir > 0 ? wx1 - leafT * 0.5 : wx0 + leafT * 0.5;
    pivot.position.set(faceX, 0.008, op.hingeAt === 'start' ? s + frameT : e - frameT);
    const dirSign = op.hingeAt === 'start' ? 1 : -1;
    openRad = ((op.openAngle * Math.PI) / 180) * (op.hingeAt === 'start' ? op.swingDir : -op.swingDir);

    const lz0 = dirSign > 0 ? 0 : -leafW;
    const lz1 = dirSign > 0 ? leafW : 0;

    leafBatch.addBox(-leafT / 2, leafT / 2, 0, leafH, lz0, lz1, leafMat, { tile: 0.8, woodUV: true });
    const hz = dirSign > 0 ? leafW - 0.085 : -leafW + 0.085;
    if (op.doorStyle === 'entrance') {
      leafBatch.addBox(-leafT / 2 - 0.018, leafT / 2 + 0.018, 0.94, 1.24, hz - 0.035, hz + 0.035, mats.aluminumFrame, { cast: false });
      leafBatch.addBox(leafT / 2 + 0.02, leafT / 2 + 0.048, 0.99, 1.015, hz - 0.08 * dirSign, hz + 0.01 * dirSign, mats.chrome, { cast: false });
      leafBatch.addBox(-leafT / 2 - 0.048, -leafT / 2 - 0.02, 0.99, 1.015, hz - 0.08 * dirSign, hz + 0.01 * dirSign, mats.chrome, { cast: false });
      leafBatch.addBox(-leafT / 2 - 0.005, leafT / 2 + 0.005, 1.54, 1.56, (lz0 + lz1) * 0.5 - 0.01, (lz0 + lz1) * 0.5 + 0.01, mats.chrome, { cast: false });
    } else {
      leafBatch.addBox(leafT / 2 + 0.02, leafT / 2 + 0.042, 0.98, 1.005, hz - 0.06 * dirSign, hz + 0.015 * dirSign, mats.chrome, { cast: false });
      leafBatch.addBox(-leafT / 2 - 0.042, -leafT / 2 - 0.02, 0.98, 1.005, hz - 0.06 * dirSign, hz + 0.015 * dirSign, mats.chrome, { cast: false });
      leafBatch.addBox(-leafT / 2 - 0.025, leafT / 2 + 0.025, 0.965, 1.02, hz - 0.015, hz + 0.015, mats.chrome, { cast: false });
    }
  }

  leafBatch.flush(pivot, `Door_${op.id}`);
  parent.add(pivot);
  animatedDoors.push({
    kind: 'hinged',
    object: pivot,
    closedRotY: 0,
    openRotY: openRad,
  });
}

function makeTextSprite(text, { bg = 'rgba(18,22,29,0.82)', fg = '#f8fafc', fontSize = 34, scale = 0.42 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  const tw = ctx.measureText(text).width;
  const padX = 22;
  const padY = 12;
  c.width = Math.ceil(tw + padX * 2);
  c.height = Math.ceil(fontSize + padY * 2);

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale * (c.width / c.height), scale, 1);
  sprite.renderOrder = 20;
  return sprite;
}

// 2D Liang-Barsky segment vs AABB intersection test along t in [tStart, tEnd]
function segmentHitsAABB2D(ax, az, bx, bz, x0, x1, z0, z1, tStart = 0, tEnd = 1) {
  const dx = bx - ax;
  const dz = bz - az;
  let t0 = tStart;
  let t1 = tEnd;
  const checks = [
    [-dx, ax - x0],
    [dx, x1 - ax],
    [-dz, az - z0],
    [dz, z1 - az],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

export function buildArchitecture(mats) {
  const root = new THREE.Group();
  root.name = 'Flat19A_Architecture';

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'Ceilings';

  const overlayGroup = new THREE.Group();
  overlayGroup.name = 'DimensionsAndLabels';

  const animatedDoors = [];
  const wallHeight = mm(FLAT_INFO.ceilingHeightMm);
  const slabT = mm(FLAT_INFO.slabThicknessMm);

  // Batches for always-visible static base architecture (slabs, skirting, ceiling)
  const baseBatch = new MeshBatcher();
  const ceilingBatch = new MeshBatcher();

  // 1. Structural Concrete Underside Slab
  for (const r of SLAB_RECTS) {
    baseBatch.addBox(mm(r.x0), mm(r.x1), -slabT, -0.003, mm(r.z0), mm(r.z1), mats.structuralSlab, { tile: 1.5 });
  }

  // 2. Room Finished Floors (true world-meter UV scale: 1.2m oak -> exact 150mm planks!) & Ceilings
  const floorMatMap = {
    oak: { mat: mats.oakFloor, tile: 1.2 },
    kitchenTile: { mat: mats.kitchenTile, tile: 1.2 },
    bathTile: { mat: mats.bathTile, tile: 1.0 },
    balconyTile: { mat: mats.balconyTile, tile: 1.0 },
  };

  for (const room of ROOMS) {
    const fm = floorMatMap[room.floorType] || floorMatMap.oak;
    const fy = mm(room.floorY || 0);
    const cy = mm(room.ceilingHeight || FLAT_INFO.ceilingHeightMm);

    for (const b of room.bounds) {
      addWorldUVFloor(root, mm(b.x0), mm(b.x1), fy, mm(b.z0), mm(b.z1), fm.mat, fm.tile);
      const ceilThick = room.ceilingHeight < FLAT_INFO.ceilingHeightMm ? wallHeight - cy + 0.08 : 0.09;
      ceilingBatch.addBox(mm(b.x0), mm(b.x1), cy, cy + ceilThick, mm(b.z0), mm(b.z1), mats.ceiling, { cast: false, receive: true });
    }

    const badgeText = room.id === 'corridor' ? `${room.nameZh} 900` : `${room.name} · ${room.nameZh}`;
    const tag = makeTextSprite(badgeText, {
      bg: 'rgba(15, 23, 42, 0.82)',
      fg: '#ffffff',
      fontSize: 24,
      scale: room.id === 'corridor' ? 0.21 : 0.25,
    });
    tag.position.set(mm(room.labelPos.x), 0.55, mm(room.labelPos.z));
    overlayGroup.add(tag);
  }

  // Floor continuity inside door thresholds
  addWorldUVFloor(root, mm(4100), mm(4175), 0.0002, mm(2940), mm(3640), mats.bathTile, 1.0);
  addWorldUVFloor(root, mm(5075), mm(5150), 0.0002, mm(2940), mm(3700), mats.oakFloor, 1.2);
  addWorldUVFloor(root, mm(4225), mm(4985), 0.0002, mm(4215), mm(4290), mats.oakFloor, 1.2);
  addWorldUVFloor(root, mm(100), mm(200), 0.0002, mm(260), mm(1190), mats.oakFloor, 1.2);

  // Flush anodized bronze transition strip framing the exposed 850 mm Open Kitchen walkway (z1950..2800)
  baseBatch.addBox(mm(1938), mm(1962), 0, 0.0025, mm(1950), mm(2800), mats.bronzeFrame, { cast: false });

  // 3. Build Per-Wall Smart Cutaway Assemblies (each wall = 320mm stub + hideable upper 320..2850mm + caps)
  const wallRecords = [];
  const wallMap = new Map();

  // Map wet-room wall tile strips directly onto their host walls so tiles hide cleanly on cutaway!
  const kitH = mm(2450);
  const bathH = mm(2400);
  const WALL_TILE_FACES = {
    W_KIT_LEFT: [{ x0: mm(302), x1: mm(302), y0: 0, y1: kitH, z0: mm(2150), z1: mm(4425), n: 'x+', mat: mats.kitchenWallTile, tile: 1.15 }],
    W_KIT_RIGHT: [{ x0: mm(1848), x1: mm(1848), y0: 0, y1: kitH, z0: mm(2800), z1: mm(3825), n: 'x-', mat: mats.kitchenWallTile, tile: 1.15 }],
    W_PD_SOLID: [
      { x0: mm(1052), x1: mm(1052), y0: 0, y1: kitH, z0: mm(1250), z1: mm(2150), n: 'x+', mat: mats.kitchenWallTile, tile: 1.15 },
      { x0: mm(300), x1: mm(1050), y0: 0, y1: kitH, z0: mm(2152), z1: mm(2152), n: 'z+', mat: mats.kitchenWallTile, tile: 1.15 },
    ],
    W_KIT_BOTTOM: [
      { x0: mm(300), x1: mm(680), y0: 0, y1: kitH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.kitchenWallTile, tile: 1.15 },
      { x0: mm(1480), x1: mm(1700), y0: 0, y1: kitH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.kitchenWallTile, tile: 1.15 },
      { x0: mm(680), x1: mm(1480), y0: 0, y1: mm(1080), z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.kitchenWallTile, tile: 1.15 },
      { x0: mm(680), x1: mm(1480), y0: mm(2180), y1: kitH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.kitchenWallTile, tile: 1.15 },
    ],
    W_BATH_TOP: [{ x0: mm(1950), x1: mm(4100), y0: 0, y1: bathH, z0: mm(2877), z1: mm(2877), n: 'z+', mat: mats.bathTile, tile: 0.95 }],
    W_BATH_BOTTOM: [
      { x0: mm(1950), x1: mm(3000), y0: 0, y1: bathH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.bathTile, tile: 0.95 },
      { x0: mm(3650), x1: mm(4100), y0: 0, y1: bathH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.bathTile, tile: 0.95 },
      { x0: mm(3000), x1: mm(3650), y0: 0, y1: mm(1250), z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.bathTile, tile: 0.95 },
      { x0: mm(3000), x1: mm(3650), y0: mm(2180), y1: bathH, z0: mm(4423), z1: mm(4423), n: 'z-', mat: mats.bathTile, tile: 0.95 },
    ],
    W_BATH_RIGHT: [{ x0: mm(4098), x1: mm(4098), y0: 0, y1: bathH, z0: mm(3640), z1: mm(4425), n: 'x-', mat: mats.bathTile, tile: 0.95 }],
  };
  // Bath left wall tile belongs to W_KIT_RIGHT & C_KIT_BR (X = 1952)
  WALL_TILE_FACES.W_KIT_RIGHT.push({ x0: mm(1952), x1: mm(1952), y0: 0, y1: bathH, z0: mm(2875), z1: mm(3825), n: 'x+', mat: mats.bathTile, tile: 0.95 });
  WALL_TILE_FACES.C_KIT_BR = [{ x0: mm(1952), x1: mm(1952), y0: 0, y1: bathH, z0: mm(3825), z1: mm(4425), n: 'x+', mat: mats.bathTile, tile: 0.95 }];

  for (const wall of WALLS) {
    const x0 = mm(wall.x0), x1 = mm(wall.x1);
    const z0 = mm(wall.z0), z1 = mm(wall.z1);
    const wallMat = mats.interiorWall;
    const ops = wall.openings || [];

    const stubBatch = baseBatch;
    const upperBatch = new MeshBatcher();
    const stubCapBatch = new MeshBatcher();
    const fullCapBatch = new MeshBatcher();

    const upperGroup = new THREE.Group();
    const stubCapGroup = new THREE.Group();
    const fullCapGroup = new THREE.Group();
    upperGroup.name = `WallUpper_${wall.id}`;

    const addPier = (px0, px1, pz0, pz1) => {
      stubBatch.addBox(px0, px1, 0, STUB_H, pz0, pz1, wallMat, { tile: 1.5 });
      upperBatch.addBox(px0, px1, STUB_H, wallHeight, pz0, pz1, wallMat, { tile: 1.5 });
      stubCapBatch.addBox(px0, px1, STUB_H, STUB_H + 0.008, pz0, pz1, mats.cutSectionTop, { cast: false, receive: false });
      fullCapBatch.addBox(px0, px1, wallHeight, wallHeight + 0.008, pz0, pz1, mats.cutSectionTop, { cast: false, receive: false });
    };

    if (ops.length === 0) {
      addPier(x0, x1, z0, z1);
    } else {
      const along = ops[0].along;
      const sorted = [...ops].sort((a, b) => a.start - b.start);
      let cursor = along === 'x' ? x0 : z0;
      const wallEnd = along === 'x' ? x1 : z1;

      for (const op of sorted) {
        const s = mm(op.start);
        const e = mm(op.end);
        const sill = mm(op.sill);
        const head = mm(op.head);

        // Pier before opening
        if (s > cursor + 0.001) {
          if (along === 'x') addPier(cursor, s, z0, z1);
          else addPier(x0, x1, cursor, s);
        }

        // Sill below opening (if sill > STUB_H, stub continues underneath cleanly!)
        if (sill > 0.002) {
          const stubTop = Math.min(sill, STUB_H);
          if (along === 'x') {
            stubBatch.addBox(s, e, 0, stubTop, z0, z1, wallMat, { tile: 1.5 });
            if (sill >= STUB_H - 0.002) {
              stubCapBatch.addBox(s, e, STUB_H, STUB_H + 0.008, z0, z1, mats.cutSectionTop, { cast: false, receive: false });
            }
            if (sill > STUB_H + 0.002) {
              upperBatch.addBox(s, e, STUB_H, sill, z0, z1, wallMat, { tile: 1.5 });
            }
          } else {
            stubBatch.addBox(x0, x1, 0, stubTop, s, e, wallMat, { tile: 1.5 });
            if (sill >= STUB_H - 0.002) {
              stubCapBatch.addBox(x0, x1, STUB_H, STUB_H + 0.008, s, e, mats.cutSectionTop, { cast: false, receive: false });
            }
            if (sill > STUB_H + 0.002) {
              upperBatch.addBox(x0, x1, STUB_H, sill, s, e, wallMat, { tile: 1.5 });
            }
          }
        }

        // Header lintel above opening (always in upperGroup)
        if (head < wallHeight - 0.002) {
          if (along === 'x') {
            upperBatch.addBox(s, e, head, wallHeight, z0, z1, wallMat, { tile: 1.5 });
            fullCapBatch.addBox(s, e, wallHeight, wallHeight + 0.008, z0, z1, mats.cutSectionTop, { cast: false, receive: false });
          } else {
            upperBatch.addBox(x0, x1, head, wallHeight, s, e, wallMat, { tile: 1.5 });
            fullCapBatch.addBox(x0, x1, wallHeight, wallHeight + 0.008, s, e, mats.cutSectionTop, { cast: false, receive: false });
          }
        }

        if (op.kind === 'window') {
          buildWindowIntoBatch(upperBatch, wall, op, mats);
        } else if (op.kind === 'sliding_door') {
          buildSlidingDoorAssembly(upperGroup, upperBatch, wall, op, mats, animatedDoors);
        } else if (op.kind === 'door') {
          buildHingedDoorAssembly(upperGroup, upperBatch, wall, op, mats, animatedDoors);
        }

        cursor = e;
      }

      if (wallEnd > cursor + 0.001) {
        if (along === 'x') addPier(cursor, wallEnd, z0, z1);
        else addPier(x0, x1, cursor, wallEnd);
      }
    }

    // Add wet-room wall tiles split at STUB_H so zero tiles float when cut!
    const tiles = WALL_TILE_FACES[wall.id] || [];
    for (const tf of tiles) {
      if (tf.y0 < STUB_H) {
        stubBatch.addTiledPlane(tf.x0, tf.x1, tf.y0, Math.min(tf.y1, STUB_H), tf.z0, tf.z1, tf.n, tf.mat, tf.tile);
      }
      if (tf.y1 > STUB_H) {
        upperBatch.addTiledPlane(tf.x0, tf.x1, Math.max(tf.y0, STUB_H), tf.y1, tf.z0, tf.z1, tf.n, tf.mat, tf.tile);
      }
    }

    upperBatch.flush(upperGroup, `Upper_${wall.id}`);
    stubCapBatch.flush(stubCapGroup, `StubCap_${wall.id}`);
    fullCapBatch.flush(fullCapGroup, `FullCap_${wall.id}`);

    stubCapGroup.visible = false;
    root.add(upperGroup, stubCapGroup, fullCapGroup);

    const outNorm = WALL_OUTWARD_NORMALS[wall.id] || null;
    const rec = {
      id: wall.id,
      cutawayGroup: wall.cutawayGroup,
      isExterior: Boolean(outNorm),
      normal: outNorm,
      bounds: { x0, x1, z0, z1 },
      upperGroup,
      stubCapGroup,
      fullCapGroup,
      attachedObjects: [],
      tallBackers: [],
      isCut: false,
    };
    wallRecords.push(rec);
    wallMap.set(wall.id, rec);
  }

  // 4. Crisp White Skirting Boards (82mm high — below STUB_H so they always ground every room!)
  const skH = 0.082;
  const skT = 0.014;
  baseBatch.addBox(mm(200), mm(7250), 0, skH, mm(200), mm(200) + skT, mats.skirting, { cast: false });
  baseBatch.addBox(mm(1950), mm(4175), 0, skH, mm(2800) - skT, mm(2800), mats.skirting, { cast: false });
  baseBatch.addBox(mm(5075), mm(7250), 0, skH, mm(2800) - skT, mm(2800), mats.skirting, { cast: false });
  baseBatch.addBox(mm(5150), mm(7250), 0, skH, mm(2875), mm(2875) + skT, mats.skirting, { cast: false });
  baseBatch.addBox(mm(5150), mm(6600), 0, skH, mm(4975) - skT, mm(4975), mats.skirting, { cast: false });
  baseBatch.addBox(mm(5150), mm(5150) + skT, 0, skH, mm(3700), mm(4975), mats.skirting, { cast: false });
  baseBatch.addBox(mm(5075), mm(6600), 0, skH, mm(5050), mm(5050) + skT, mats.skirting, { cast: false });
  baseBatch.addBox(mm(4175), mm(4175) + skT, 0, skH, mm(4290), mm(6100), mats.skirting, { cast: false });
  baseBatch.addBox(mm(3575), mm(3575) + skT, 0, skH, mm(6100), mm(7350), mats.skirting, { cast: false });
  baseBatch.addBox(mm(3575), mm(4175), 0, skH, mm(6100), mm(6100) + skT, mats.skirting, { cast: false });
  baseBatch.addBox(mm(4175), mm(6600), 0, skH, mm(7400) - skT, mm(7400), mats.skirting, { cast: false });

  // 5. Combined Balcony + Utility Platform + Twin Cutaway-Aware A/C Platforms
  const b = BALCONY_SPEC;
  const balFloorY = mm(b.floorY);
  baseBatch.addBox(mm(b.x0), mm(b.x1), -slabT, balFloorY - 0.004, mm(b.acTopZ0), mm(b.acBotZ1), mats.structuralSlab, { tile: 1.5 });

  // Balustrade (low 1.1m glass railing — always visible & unobtrusive!)
  const railH = mm(b.balustradeHeight);
  const bx = mm(b.balustradeX);
  baseBatch.addBox(bx - 0.045, mm(b.x1), balFloorY, balFloorY + 0.12, mm(b.balZ0), mm(b.balZ1), mats.exteriorFacade);
  baseBatch.addBox(bx - 0.012, bx + 0.012, balFloorY + 0.12, balFloorY + railH - 0.04, mm(b.balZ0) + 0.02, mm(b.balZ1) - 0.02, mats.glassBalustrade, { cast: false, receive: false });
  baseBatch.addBox(bx - 0.032, bx + 0.032, balFloorY + railH - 0.04, balFloorY + railH, mm(b.balZ0), mm(b.balZ1), mats.aluminumFrame);
  for (const pz of [mm(b.balZ0) + 0.02, mm((b.balZ0 + b.balZ1) * 0.5), mm(b.balZ1) - 0.02]) {
    baseBatch.addBox(bx - 0.024, bx + 0.024, balFloorY + 0.12, balFloorY + railH - 0.04, pz - 0.022, pz + 0.022, mats.aluminumFrame, { cast: false });
  }
  ceilingBatch.addBox(mm(b.x0), mm(b.x1), wallHeight, wallHeight + 0.12, mm(b.acTopZ0), mm(b.acBotZ1), mats.exteriorFacade);

  // Twin A/C Louver Towers (batched into 2 cutaway records so near-side louvers drop cleanly during Dollhouse orbit!)
  const divT = mm(b.dividerThickness);
  const acSpecs = [
    {
      id: 'AC_TOWER_TOP',
      z0: mm(b.acTopZ0), z1: mm(b.acTopZ1),
      divZ0: mm(b.acTopZ1), divZ1: mm(b.acTopZ1) + divT,
      outerFace: 'top',
      normal: { x: 0.72, z: -0.69 },
    },
    {
      id: 'AC_TOWER_BOT',
      z0: mm(b.acBotZ0), z1: mm(b.acBotZ1),
      divZ0: mm(b.acBotZ0) - divT, divZ1: mm(b.acBotZ0),
      outerFace: 'bot',
      normal: { x: 0.72, z: 0.69 },
    },
  ];

  for (const ac of acSpecs) {
    addWorldUVFloor(root, mm(b.x0), mm(b.x1), balFloorY, ac.z0, ac.z1, mats.balconyTile, 1.0);

    const stubB = new MeshBatcher();
    const upperB = new MeshBatcher();
    const stubCapB = new MeshBatcher();
    const fullCapB = new MeshBatcher();

    // Divider concrete wall (stub + upper)
    stubB.addBox(mm(b.x0), mm(b.balustradeX), balFloorY, STUB_H, ac.divZ0, ac.divZ1, mats.exteriorFacade, { tile: 1.5 });
    upperB.addBox(mm(b.x0), mm(b.balustradeX), STUB_H, wallHeight, ac.divZ0, ac.divZ1, mats.exteriorFacade, { tile: 1.5 });
    stubCapB.addBox(mm(b.x0), mm(b.balustradeX), STUB_H, STUB_H + 0.008, ac.divZ0, ac.divZ1, mats.cutSectionTop, { cast: false, receive: false });
    fullCapB.addBox(mm(b.x0), mm(b.balustradeX), wallHeight, wallHeight + 0.008, ac.divZ0, ac.divZ1, mats.cutSectionTop, { cast: false, receive: false });

    // Corner posts + 18 horizontal louver blades (ALL merged into a single draw call!)
    upperB.addBox(mm(b.x1) - 0.06, mm(b.x1), balFloorY, wallHeight, ac.z0, ac.z0 + 0.06, mats.louverMetal, { cast: false });
    upperB.addBox(mm(b.x1) - 0.06, mm(b.x1), balFloorY, wallHeight, ac.z1 - 0.06, ac.z1, mats.louverMetal, { cast: false });
    const bladeCount = 18;
    const louverH = wallHeight - 0.15;
    for (let i = 0; i < bladeCount; i++) {
      const y = balFloorY + 0.14 + (i / (bladeCount - 1)) * (louverH - 0.14);
      upperB.addBox(mm(b.x1) - 0.045, mm(b.x1), y, y + 0.032, ac.z0 + 0.05, ac.z1 - 0.05, mats.louverMetal, { cast: false });
      const sideZ = ac.outerFace === 'top' ? ac.z0 : ac.z1 - 0.045;
      upperB.addBox(mm(b.louverStartX), mm(b.x1) - 0.04, y, y + 0.032, sideZ, sideZ + 0.045, mats.louverMetal, { cast: false });
    }

    // Outdoor condenser unit sits on the platform inside upperB (hides cleanly when tower is cut away!)
    const unitZ = (ac.z0 + ac.z1) * 0.5;
    const unitX = mm(b.louverStartX) + 0.55;
    upperB.addBox(unitX - 0.42, unitX + 0.42, balFloorY + 0.04, balFloorY + 0.72, unitZ - 0.16, unitZ + 0.16, mats.acUnitBody);
    upperB.addCyl(0.22, 0.22, 0.02, unitX - 0.12, balFloorY + 0.39, ac.outerFace === 'top' ? unitZ - 0.165 : unitZ + 0.165, mats.louverMetal, { seg: 20, rotX: Math.PI / 2, cast: false });

    const stubG = new THREE.Group();
    const upperG = new THREE.Group();
    const stubCapG = new THREE.Group();
    const fullCapG = new THREE.Group();
    stubB.flush(stubG, `${ac.id}_Stub`);
    upperB.flush(upperG, `${ac.id}_Upper`);
    stubCapB.flush(stubCapG, `${ac.id}_StubCap`);
    fullCapB.flush(fullCapG, `${ac.id}_FullCap`);
    stubCapG.visible = false;
    root.add(stubG, upperG, stubCapG, fullCapG);

    const rec = {
      id: ac.id,
      cutawayGroup: 'right',
      isExterior: true,
      normal: ac.normal,
      bounds: { x0: mm(b.x0), x1: mm(b.x1), z0: Math.min(ac.z0, ac.divZ0), z1: Math.max(ac.z1, ac.divZ1) },
      upperGroup: upperG,
      stubCapGroup: stubCapG,
      fullCapGroup: fullCapG,
      attachedObjects: [],
      tallBackers: [],
      isCut: false,
    };
    wallRecords.push(rec);
    wallMap.set(ac.id, rec);
  }

  baseBatch.flush(root, 'ArchBase');
  ceilingBatch.flush(ceilingGroup, 'ArchCeilings');

  // 6. 3D Millimeter Dimension Callouts (toggleable overlay)
  const dimLineMat = new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 });
  for (const dim of DIMENSION_LINES) {
    const pA = new THREE.Vector3(mm(dim.a[0]), mm(dim.a[1]), mm(dim.a[2]));
    const pB = new THREE.Vector3(mm(dim.b[0]), mm(dim.b[1]), mm(dim.b[2]));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pA, pB]), dimLineMat);
    overlayGroup.add(line);

    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const lbl = makeTextSprite(dim.label, {
      bg: 'rgba(220, 38, 38, 0.88)',
      fg: '#ffffff',
      fontSize: 26,
      scale: 0.22,
    });
    lbl.position.set(mid.x, mid.y + 0.12, mid.z);
    overlayGroup.add(lbl);
  }

  root.add(ceilingGroup);
  root.add(overlayGroup);

  // Wall-attachment helpers for fittings & furniture
  function attachToWall(wallId, obj) {
    const rec = wallMap.get(wallId);
    if (rec && obj) rec.attachedObjects.push(obj);
  }

  function registerTallBacker(wallId, obj, bounds, backNormal) {
    const rec = wallMap.get(wallId);
    if (rec && obj) rec.tallBackers.push({ obj, bounds, backNormal });
  }

  let lastCutSignature = '';

  /**
   * Evaluates which walls should drop to clean 320mm section stubs for the current camera angle.
   * Returns `true` if any wall visibility changed (so shadows re-bake once cleanly).
   */
  function updateWallCutaway(mode, camLocal, targetLocal, ceilingOn, furnitureOn = true) {
    const dist = camLocal.distanceTo(targetLocal);
    const isOverview = dist >= 5.2 && camLocal.y >= 3.2;
    const isTopDown = camLocal.y >= 13.5;

    // Horizontal view direction from flat center toward camera (for 360° Dollhouse auto-cut)
    const vxRaw = camLocal.x - 4.4;
    const vzRaw = camLocal.z - 3.7;
    const vLen = Math.hypot(vxRaw, vzRaw) || 1;
    const vx = vxRaw / vLen;
    const vz = vzRaw / vLen;

    // Horizontal ray direction from camera toward target (for close-up near-plane buffer)
    const dx = targetLocal.x - camLocal.x;
    const dz = targetLocal.z - camLocal.z;
    const dLen = Math.hypot(dx, dz) || 1;
    const backX = camLocal.x - (dx / dLen) * 0.24;
    const backZ = camLocal.z - (dz / dLen) * 0.24;

    let sig = `${mode}|${ceilingOn ? 1 : 0}|${furnitureOn ? 1 : 0}|`;

    for (const rec of wallRecords) {
      let cut = false;

      if (mode === 'low') {
        cut = true;
      } else if (mode === 'full') {
        cut = false;
      } else {
        // Smart 'auto' mode
        if (isTopDown) {
          cut = false;
        } else if (isOverview) {
          // Drop near-side perimeter exterior walls facing the camera so all rooms open up cleanly!
          if (rec.isExterior && rec.normal) {
            const dot = vx * rec.normal.x + vz * rec.normal.z;
            if (dot > 0.24) cut = true;
          }
        } else {
          // Close-up interior orbit: cut any wall (exterior or partition) intersecting camera -> target
          const pad = 0.14;
          const hitBetween = segmentHitsAABB2D(
            camLocal.x, camLocal.z,
            targetLocal.x, targetLocal.z,
            rec.bounds.x0 - pad, rec.bounds.x1 + pad,
            rec.bounds.z0 - pad, rec.bounds.z1 + pad,
            0.0, 0.90
          );
          const hitBehindLens = segmentHitsAABB2D(
            camLocal.x, camLocal.z,
            backX, backZ,
            rec.bounds.x0 - 0.08, rec.bounds.x1 + 0.08,
            rec.bounds.z0 - 0.08, rec.bounds.z1 + 0.08,
            0.0, 1.0
          );
          if (hitBetween || hitBehindLens) cut = true;
        }
      }

      rec.isCut = cut;
      rec.upperGroup.visible = !cut;
      rec.stubCapGroup.visible = cut;
      rec.fullCapGroup.visible = !cut && !ceilingOn;

      for (const obj of rec.attachedObjects) {
        if (obj.userData.isFurniture) {
          obj.visible = furnitureOn && !cut;
        } else {
          obj.visible = !cut;
        }
      }

      // Hide tall floor-to-ceiling wall cabinets ONLY if their host wall is cut AND camera looks from behind them!
      for (const tb of rec.tallBackers) {
        let hideBacker = false;
        if (cut && mode !== 'low') {
          if (isOverview) {
            const dotB = vx * tb.backNormal.x + vz * tb.backNormal.z;
            if (dotB > 0.24) hideBacker = true;
          } else {
            hideBacker = segmentHitsAABB2D(
              camLocal.x, camLocal.z,
              targetLocal.x, targetLocal.z,
              tb.bounds.x0 - 0.1, tb.bounds.x1 + 0.1,
              tb.bounds.z0 - 0.1, tb.bounds.z1 + 0.1,
              0.0, 0.88
            );
          }
        }
        tb.obj.visible = furnitureOn && !hideBacker;
      }

      sig += cut ? '1' : '0';
    }

    const changed = sig !== lastCutSignature;
    lastCutSignature = sig;
    return changed;
  }

  return {
    root,
    ceilingGroup,
    overlayGroup,
    animatedDoors,
    wallRecords,
    attachToWall,
    registerTallBacker,
    updateWallCutaway,
  };
}
