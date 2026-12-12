import * as THREE from 'three';
import { FLAT_INFO, ROOMS, SLAB_RECTS, WALLS, BALCONY_SPEC, DIMENSION_LINES, mm } from './flat-spec.js';

/**
 * Parametric Architectural Builder for eResidence Tower 3 — Flat 19A.
 * Builds world-UV floors, walls with real cutouts, windows, animatable doors,
 * balcony + glass balustrade + A/C louver platforms, tiled wet walls,
 * toggleable dropped/main ceilings, and 3D millimeter dimension overlays.
 */

// Helper to create a box spanning exact [x0..x1, y0..y1, z0..z1] in meters
function addBox(parent, x0, x1, y0, y1, z0, z1, material, { cast = true, receive = true, name = '' } = {}) {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return null;
  const geom = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// World-space UV mapped horizontal floor/tile slab so plank/tile scale is uniform everywhere
function addWorldUVFloor(parent, x0, x1, y, z0, z1, material, tileSizeM = 1.2) {
  const w = x1 - x0;
  const d = z1 - z0;
  const geom = new THREE.PlaneGeometry(w, d);
  const uv = geom.attributes.uv;
  // PlaneGeometry before rotation: X -> world X, Y -> -world Z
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

function addTiledWallFace(parent, x0, x1, y0, y1, z0, z1, normalAxis, material, tileSizeM = 0.9) {
  const w = normalAxis === 'x' ? z1 - z0 : x1 - x0;
  const h = y1 - y0;
  if (w <= 0.01 || h <= 0.01) return;
  const geom = new THREE.PlaneGeometry(w, h);
  const uv = geom.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * (w / tileSizeM), uv.getY(i) * (h / tileSizeM));
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geom, material);
  if (normalAxis === 'z+') {
    mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, z0);
  } else if (normalAxis === 'z-') {
    mesh.rotation.y = Math.PI;
    mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, z0);
  } else if (normalAxis === 'x+') {
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(x0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  } else if (normalAxis === 'x-') {
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(x0, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  }
  mesh.receiveShadow = true;
  parent.add(mesh);
}

// Build window frame + glass panes + stone sill
function buildWindowAssembly(parent, wall, op, mats) {
  const group = new THREE.Group();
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
    // Outer frame (bottom, top, left, right)
    addBox(group, s, e, sill, sill + frameT, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    addBox(group, s, e, head - frameT, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    addBox(group, s, s + frameT, sill, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);
    addBox(group, e - frameT, e, sill, head, midDepth - frameD / 2, midDepth + frameD / 2, mats.aluminumFrame);

    // Inner vertical mullions
    for (let i = 1; i < panes; i++) {
      const mx = s + (span * i) / panes;
      addBox(group, mx - 0.018, mx + 0.018, sill + frameT, head - frameT, midDepth - frameD * 0.42, midDepth + frameD * 0.42, mats.aluminumFrame);
    }
    // Transom bar for tall windows
    if (height > 1.25) {
      const ty = head - 0.42;
      addBox(group, s + frameT, e - frameT, ty - 0.016, ty + 0.016, midDepth - frameD * 0.42, midDepth + frameD * 0.42, mats.aluminumFrame);
    }
    // Glass sheet
    addBox(group, s + frameT, e - frameT, sill + frameT, head - frameT, midDepth - 0.008, midDepth + 0.008, glassMat, { cast: false, receive: false });
    // Interior stone window sill ledge
    addBox(group, s - 0.02, e + 0.02, sill - 0.025, sill + 0.005, wz0 - 0.015, wz1 + 0.015, mats.quartzCounter);
  } else {
    addBox(group, midDepth - frameD / 2, midDepth + frameD / 2, sill, sill + frameT, s, e, mats.aluminumFrame);
    addBox(group, midDepth - frameD / 2, midDepth + frameD / 2, head - frameT, head, s, e, mats.aluminumFrame);
    addBox(group, midDepth - frameD / 2, midDepth + frameD / 2, sill, head, s, s + frameT, mats.aluminumFrame);
    addBox(group, midDepth - frameD / 2, midDepth + frameD / 2, sill, head, e - frameT, e, mats.aluminumFrame);

    for (let i = 1; i < panes; i++) {
      const mz = s + (span * i) / panes;
      addBox(group, midDepth - frameD * 0.42, midDepth + frameD * 0.42, sill + frameT, head - frameT, mz - 0.018, mz + 0.018, mats.aluminumFrame);
    }
    // Lower horizontal safety bar + upper transom for HK low-sill panoramic windows
    if (op.windowStyle === 'panoramic') {
      const safetyY = sill + 0.55;
      addBox(group, midDepth - frameD * 0.44, midDepth + frameD * 0.44, safetyY - 0.02, safetyY + 0.02, s + frameT, e - frameT, mats.aluminumFrame);
      const transomY = head - 0.42;
      addBox(group, midDepth - frameD * 0.44, midDepth + frameD * 0.44, transomY - 0.016, transomY + 0.016, s + frameT, e - frameT, mats.aluminumFrame);
    }
    addBox(group, midDepth - 0.008, midDepth + 0.008, sill + frameT, head - frameT, s + frameT, e - frameT, glassMat, { cast: false, receive: false });
    addBox(group, wx0 - 0.015, wx1 + 0.015, sill - 0.025, sill + 0.005, s - 0.02, e + 0.02, mats.quartzCounter);
  }

  parent.add(group);
  return group;
}

// Build 2-panel heavy-duty balcony sliding glass door (animatable!)
function buildSlidingDoorAssembly(parent, wall, op, mats, animatedDoors) {
  const group = new THREE.Group();
  const wx0 = mm(wall.x0), wx1 = mm(wall.x1);
  const midX = (wx0 + wx1) * 0.5;
  const s = mm(op.start), e = mm(op.end);
  const sill = mm(op.sill), head = mm(op.head);
  const span = e - s;
  const trackD = 0.125;

  // Outer perimeter track frame
  addBox(group, midX - trackD / 2, midX + trackD / 2, 0, sill + 0.02, s, e, mats.aluminumFrame);
  addBox(group, midX - trackD / 2, midX + trackD / 2, head - 0.045, head, s, e, mats.aluminumFrame);
  addBox(group, midX - trackD / 2, midX + trackD / 2, sill, head, s, s + 0.045, mats.aluminumFrame);
  addBox(group, midX - trackD / 2, midX + trackD / 2, sill, head, e - 0.045, e, mats.aluminumFrame);

  const panelW = span * 0.52;
  const panelH = head - sill - 0.06;
  const pY0 = sill + 0.02;
  const pY1 = pY0 + panelH;

  function makeSlidingLeaf(zStart, xOffset, isMoving) {
    const leaf = new THREE.Group();
    const px = midX + xOffset;
    const f = 0.052;
    const d = 0.036;
    addBox(leaf, px - d / 2, px + d / 2, pY0, pY0 + f, 0, panelW, mats.aluminumFrame);
    addBox(leaf, px - d / 2, px + d / 2, pY1 - f, pY1, 0, panelW, mats.aluminumFrame);
    addBox(leaf, px - d / 2, px + d / 2, pY0, pY1, 0, f, mats.aluminumFrame);
    addBox(leaf, px - d / 2, px + d / 2, pY0, pY1, panelW - f, panelW, mats.aluminumFrame);
    addBox(leaf, px - 0.008, px + 0.008, pY0 + f, pY1 - f, f, panelW - f, mats.glassClear, { cast: false, receive: false });

    if (isMoving) {
      // Sleek vertical pull handle
      addBox(leaf, px - 0.04, px + 0.04, pY0 + 0.92, pY0 + 1.18, panelW - 0.07, panelW - 0.045, mats.chrome);
    }
    leaf.position.z = zStart;
    group.add(leaf);
    return leaf;
  }

  // Fixed panel (top half, towards U.P.) + Sliding panel (bottom half, slides up towards top!)
  makeSlidingLeaf(s + 0.035, 0.022, false);
  const slidingLeaf = makeSlidingLeaf(e - 0.035 - panelW, -0.022, true);

  animatedDoors.push({
    kind: 'sliding',
    object: slidingLeaf,
    closedZ: e - 0.035 - panelW,
    openZ: s + 0.06,
  });

  parent.add(group);
  return group;
}

// Build hinged timber door with frame, leaf, handles (and vision panel for kitchen / smart lock for entrance)
function buildHingedDoorAssembly(parent, wall, op, mats, animatedDoors) {
  const group = new THREE.Group();
  const isAlongX = op.along === 'x';
  const wx0 = mm(wall.x0), wx1 = mm(wall.x1);
  const wz0 = mm(wall.z0), wz1 = mm(wall.z1);
  const s = mm(op.start), e = mm(op.end);
  const head = mm(op.head);
  const span = e - s;
  const frameT = 0.035;
  const wallT = isAlongX ? wz1 - wz0 : wx1 - wx0;
  const leafW = span - frameT * 2;
  const leafH = head - frameT - 0.008;
  const leafT = op.doorStyle === 'entrance' ? 0.048 : 0.038;
  const leafMat = op.doorStyle === 'entrance' ? mats.doorEntrance : mats.doorInterior;

  // Timber door frame jambs + head
  if (isAlongX) {
    addBox(group, s, s + frameT, 0, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
    addBox(group, e - frameT, e, 0, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
    addBox(group, s, e, head - frameT, head, wz0 - 0.008, wz1 + 0.008, mats.doorFrame);
  } else {
    addBox(group, wx0 - 0.008, wx1 + 0.008, 0, head, s, s + frameT, mats.doorFrame);
    addBox(group, wx0 - 0.008, wx1 + 0.008, 0, head, e - frameT, e, mats.doorFrame);
    addBox(group, wx0 - 0.008, wx1 + 0.008, head - frameT, head, s, e, mats.doorFrame);
  }

  // Pivot group at hinge corner
  const pivot = new THREE.Group();
  let hingeX, hingeZ, openRad;

  if (isAlongX) {
    const faceZ = op.swingDir > 0 ? wz1 - leafT * 0.5 : wz0 + leafT * 0.5;
    hingeX = op.hingeAt === 'start' ? s + frameT : e - frameT;
    hingeZ = faceZ;
    pivot.position.set(hingeX, 0.008, hingeZ);

    const dirSign = op.hingeAt === 'start' ? 1 : -1;
    // Rotation around Y so leaf swings into swingDir (+Z)
    openRad = (op.openAngle * Math.PI) / 180 * (op.hingeAt === 'start' ? -op.swingDir : op.swingDir);

    const lx0 = dirSign > 0 ? 0 : -leafW;
    const lx1 = dirSign > 0 ? leafW : 0;

    if (op.doorStyle === 'kitchen') {
      // Narrow vertical fire-rated vision glass panel in kitchen door
      const gx0 = lx0 + leafW * 0.62;
      const gx1 = lx0 + leafW * 0.80;
      addBox(pivot, lx0, gx0, 0, leafH, -leafT / 2, leafT / 2, leafMat);
      addBox(pivot, gx1, lx1, 0, leafH, -leafT / 2, leafT / 2, leafMat);
      addBox(pivot, gx0, gx1, 0, 0.72, -leafT / 2, leafT / 2, leafMat);
      addBox(pivot, gx0, gx1, 1.82, leafH, -leafT / 2, leafT / 2, leafMat);
      addBox(pivot, gx0, gx1, 0.72, 1.82, -0.006, 0.006, mats.glassClear, { cast: false });
    } else {
      addBox(pivot, lx0, lx1, 0, leafH, -leafT / 2, leafT / 2, leafMat);
    }

    // Stainless lever handles on both sides
    const hx = dirSign > 0 ? leafW - 0.08 : -leafW + 0.08;
    addBox(pivot, hx - 0.055 * dirSign, hx + 0.015 * dirSign, 0.98, 1.005, leafT / 2 + 0.025, leafT / 2 + 0.045, mats.chrome);
    addBox(pivot, hx - 0.055 * dirSign, hx + 0.015 * dirSign, 0.98, 1.005, -leafT / 2 - 0.045, -leafT / 2 - 0.025, mats.chrome);
    addBox(pivot, hx - 0.015, hx + 0.015, 0.965, 1.02, -leafT / 2 - 0.03, leafT / 2 + 0.03, mats.chrome);
  } else {
    const faceX = op.swingDir > 0 ? wx1 - leafT * 0.5 : wx0 + leafT * 0.5;
    hingeX = faceX;
    hingeZ = op.hingeAt === 'start' ? s + frameT : e - frameT;
    pivot.position.set(hingeX, 0.008, hingeZ);

    const dirSign = op.hingeAt === 'start' ? 1 : -1;
    // Rotation around Y: +angle rotates +Z towards +X!
    openRad = (op.openAngle * Math.PI) / 180 * (op.hingeAt === 'start' ? op.swingDir : -op.swingDir);

    const lz0 = dirSign > 0 ? 0 : -leafW;
    const lz1 = dirSign > 0 ? leafW : 0;

    addBox(pivot, -leafT / 2, leafT / 2, 0, leafH, lz0, lz1, leafMat);

    // Lever handles + smart lock plate on entrance door
    const hz = dirSign > 0 ? leafW - 0.085 : -leafW + 0.085;
    if (op.doorStyle === 'entrance') {
      addBox(pivot, -leafT / 2 - 0.018, leafT / 2 + 0.018, 0.94, 1.24, hz - 0.035, hz + 0.035, mats.aluminumFrame);
      addBox(pivot, leafT / 2 + 0.02, leafT / 2 + 0.048, 0.99, 1.015, hz - 0.08 * dirSign, hz + 0.01 * dirSign, mats.chrome);
      addBox(pivot, -leafT / 2 - 0.048, -leafT / 2 - 0.02, 0.99, 1.015, hz - 0.08 * dirSign, hz + 0.01 * dirSign, mats.chrome);
      // Peephole
      addBox(pivot, -leafT / 2 - 0.005, leafT / 2 + 0.005, 1.54, 1.56, (lz0 + lz1) * 0.5 - 0.01, (lz0 + lz1) * 0.5 + 0.01, mats.chrome);
    } else {
      addBox(pivot, leafT / 2 + 0.02, leafT / 2 + 0.042, 0.98, 1.005, hz - 0.06 * dirSign, hz + 0.015 * dirSign, mats.chrome);
      addBox(pivot, -leafT / 2 - 0.042, -leafT / 2 - 0.02, 0.98, 1.005, hz - 0.06 * dirSign, hz + 0.015 * dirSign, mats.chrome);
      addBox(pivot, -leafT / 2 - 0.025, leafT / 2 + 0.025, 0.965, 1.02, hz - 0.015, hz + 0.015, mats.chrome);
    }
  }

  group.add(pivot);
  animatedDoors.push({
    kind: 'hinged',
    object: pivot,
    closedRotY: 0,
    openRotY: openRad,
  });

  parent.add(group);
  return group;
}

// Create a crisp floating 3D sprite label for dimensions or room names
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
  const r = 14;
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, r);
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
  const aspect = c.width / c.height;
  sprite.scale.set(scale * aspect, scale, 1);
  sprite.renderOrder = 20;
  return sprite;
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

  // 1. Structural Concrete Underside Slab (gives realistic architectural weight)
  for (const r of SLAB_RECTS) {
    addBox(root, mm(r.x0), mm(r.x1), -slabT, -0.003, mm(r.z0), mm(r.z1), mats.structuralSlab, { cast: true, receive: true });
  }

  // 2. Room Finished Floors & Toggleable Ceilings
  const floorMatMap = {
    oak: { mat: mats.oakFloor, tile: 1.55 },
    kitchenTile: { mat: mats.kitchenTile, tile: 1.1 },
    bathTile: { mat: mats.bathTile, tile: 1.05 },
    balconyTile: { mat: mats.balconyTile, tile: 1.1 },
  };

  for (const room of ROOMS) {
    const fm = floorMatMap[room.floorType] || floorMatMap.oak;
    const fy = mm(room.floorY || 0);
    const cy = mm(room.ceilingHeight || FLAT_INFO.ceilingHeightMm);

    for (const b of room.bounds) {
      addWorldUVFloor(root, mm(b.x0), mm(b.x1), fy, mm(b.z0), mm(b.z1), fm.mat, fm.tile);

      // Ceiling panel (with subtle soffit thickness so dropped ceilings read cleanly inside!)
      const ceilThick = room.ceilingHeight < FLAT_INFO.ceilingHeightMm
        ? wallHeight - cy + 0.08
        : 0.09;
      addBox(ceilingGroup, mm(b.x0), mm(b.x1), cy, cy + ceilThick, mm(b.z0), mm(b.z1), mats.ceiling, { cast: false, receive: true });
    }

    // Compact room name badge in 3D overlay (sized so adjacent rooms never collide)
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

  // Add subtle oak floor continuity inside door thresholds so zero concrete slivers show
  addWorldUVFloor(root, mm(4100), mm(4175), 0.0002, mm(2940), mm(3640), mats.bathTile, 1.05);
  addWorldUVFloor(root, mm(5075), mm(5150), 0.0002, mm(2940), mm(3700), mats.oakFloor, 1.55);
  addWorldUVFloor(root, mm(4225), mm(4985), 0.0002, mm(4215), mm(4290), mats.oakFloor, 1.55);
  addWorldUVFloor(root, mm(1090), mm(1810), 0.0002, mm(1250), mm(1350), mats.kitchenTile, 1.1);
  addWorldUVFloor(root, mm(100), mm(200), 0.0002, mm(260), mm(1190), mats.oakFloor, 1.55);

  // 3. Build Every Wall Segment with True Opening Cutouts & Section Caps
  const wallSectionCaps = new THREE.Group();
  wallSectionCaps.name = 'WallSectionCaps';

  for (const wall of WALLS) {
    const x0 = mm(wall.x0), x1 = mm(wall.x1);
    const z0 = mm(wall.z0), z1 = mm(wall.z1);
    const mat = wall.type === 'exterior' || wall.type === 'structural' ? mats.interiorWall : mats.interiorWall;
    const ops = wall.openings || [];

    if (ops.length === 0) {
      addBox(root, x0, x1, 0, wallHeight, z0, z1, mat, { name: wall.id });
      // Crisp architectural section cap on top of walls (visible when ceiling is OFF)
      addBox(wallSectionCaps, x0, x1, wallHeight, wallHeight + 0.008, z0, z1, mats.cutSectionTop, { cast: false, receive: false });
      continue;
    }

    // Sort openings along axis and generate piers + sills + headers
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
        if (along === 'x') {
          addBox(root, cursor, s, 0, wallHeight, z0, z1, mat);
          addBox(wallSectionCaps, cursor, s, wallHeight, wallHeight + 0.008, z0, z1, mats.cutSectionTop, { cast: false });
        } else {
          addBox(root, x0, x1, 0, wallHeight, cursor, s, mat);
          addBox(wallSectionCaps, x0, x1, wallHeight, wallHeight + 0.008, cursor, s, mats.cutSectionTop, { cast: false });
        }
      }

      // Sill below opening
      if (sill > 0.002) {
        if (along === 'x') addBox(root, s, e, 0, sill, z0, z1, mat);
        else addBox(root, x0, x1, 0, sill, s, e, mat);
      }

      // Header lintel above opening
      if (head < wallHeight - 0.002) {
        if (along === 'x') {
          addBox(root, s, e, head, wallHeight, z0, z1, mat);
          addBox(wallSectionCaps, s, e, wallHeight, wallHeight + 0.008, z0, z1, mats.cutSectionTop, { cast: false });
        } else {
          addBox(root, x0, x1, head, wallHeight, s, e, mat);
          addBox(wallSectionCaps, x0, x1, wallHeight, wallHeight + 0.008, s, e, mats.cutSectionTop, { cast: false });
        }
      }

      // Insert detailed window / sliding door / hinged door assembly
      if (op.kind === 'window') {
        buildWindowAssembly(root, wall, op, mats);
      } else if (op.kind === 'sliding_door') {
        buildSlidingDoorAssembly(root, wall, op, mats, animatedDoors);
      } else if (op.kind === 'door') {
        buildHingedDoorAssembly(root, wall, op, mats, animatedDoors);
      }

      cursor = e;
    }

    // Pier after last opening
    if (wallEnd > cursor + 0.001) {
      if (along === 'x') {
        addBox(root, cursor, wallEnd, 0, wallHeight, z0, z1, mat);
        addBox(wallSectionCaps, cursor, wallEnd, wallHeight, wallHeight + 0.008, z0, z1, mats.cutSectionTop, { cast: false });
      } else {
        addBox(root, x0, x1, 0, wallHeight, cursor, wallEnd, mat);
        addBox(wallSectionCaps, x0, x1, wallHeight, wallHeight + 0.008, cursor, wallEnd, mats.cutSectionTop, { cast: false });
      }
    }
  }
  root.add(wallSectionCaps);

  // 4. Kitchen & Bathroom Interior Wall Tiles (authentic HK handover finishes!)
  const kitH = mm(2450);
  // Kitchen left wall tiles
  addTiledWallFace(root, mm(302), mm(302), 0, kitH, mm(2150), mm(4425), 'x+', mats.kitchenWallTile, 0.72);
  // Kitchen right wall tiles
  addTiledWallFace(root, mm(1848), mm(1848), 0, kitH, mm(1350), mm(3825), 'x-', mats.kitchenWallTile, 0.72);
  // Kitchen PD facing walls
  addTiledWallFace(root, mm(1052), mm(1052), 0, kitH, mm(1350), mm(2150), 'x+', mats.kitchenWallTile, 0.72);
  addTiledWallFace(root, mm(300), mm(1050), 0, kitH, mm(2152), mm(2152), 'z+', mats.kitchenWallTile, 0.72);
  // Kitchen bottom wall tiles around window
  addTiledWallFace(root, mm(300), mm(680), 0, kitH, mm(4423), mm(4423), 'z-', mats.kitchenWallTile, 0.72);
  addTiledWallFace(root, mm(1480), mm(1700), 0, kitH, mm(4423), mm(4423), 'z-', mats.kitchenWallTile, 0.72);
  addTiledWallFace(root, mm(680), mm(1480), 0, mm(1080), mm(4423), mm(4423), 'z-', mats.kitchenWallTile, 0.72);
  addTiledWallFace(root, mm(680), mm(1480), mm(2180), kitH, mm(4423), mm(4423), 'z-', mats.kitchenWallTile, 0.72);

  const bathH = mm(2400);
  // Bathroom stone wall tiles on all 4 walls
  addTiledWallFace(root, mm(1952), mm(1952), 0, bathH, mm(2875), mm(4425), 'x+', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(1950), mm(4100), 0, bathH, mm(2877), mm(2877), 'z+', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(1950), mm(3000), 0, bathH, mm(4423), mm(4423), 'z-', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(3650), mm(4100), 0, bathH, mm(4423), mm(4423), 'z-', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(3000), mm(3650), 0, mm(1250), mm(4423), mm(4423), 'z-', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(3000), mm(3650), mm(2180), bathH, mm(4423), mm(4423), 'z-', mats.bathTile, 0.95);
  addTiledWallFace(root, mm(4098), mm(4098), 0, bathH, mm(3640), mm(4425), 'x-', mats.bathTile, 0.95);

  // 5. Crisp White Skirting Boards (80mm high) in Living, Dining, Corridor, BR1 & MBR
  const skH = 0.082;
  const skT = 0.014;
  // Living/Dining top wall
  addBox(root, mm(200), mm(7250), 0, skH, mm(200), mm(200) + skT, mats.skirting, { cast: false });
  // Living/Dining bottom walls (BATH top & BR1 top)
  addBox(root, mm(1950), mm(4175), 0, skH, mm(2800) - skT, mm(2800), mats.skirting, { cast: false });
  addBox(root, mm(5075), mm(7250), 0, skH, mm(2800) - skT, mm(2800), mats.skirting, { cast: false });
  // BR1 walls
  addBox(root, mm(5150), mm(7250), 0, skH, mm(2875), mm(2875) + skT, mats.skirting, { cast: false });
  addBox(root, mm(5150), mm(6600), 0, skH, mm(4975) - skT, mm(4975), mats.skirting, { cast: false });
  addBox(root, mm(5150), mm(5150) + skT, 0, skH, mm(3700), mm(4975), mats.skirting, { cast: false });
  // MBR walls
  addBox(root, mm(5075), mm(6600), 0, skH, mm(5050), mm(5050) + skT, mats.skirting, { cast: false });
  addBox(root, mm(4175), mm(4175) + skT, 0, skH, mm(4290), mm(6100), mats.skirting, { cast: false });
  addBox(root, mm(3575), mm(3575) + skT, 0, skH, mm(6100), mm(7350), mats.skirting, { cast: false });
  addBox(root, mm(3575), mm(4175), 0, skH, mm(6100), mm(6100) + skT, mats.skirting, { cast: false });
  addBox(root, mm(4175), mm(6600), 0, skH, mm(7400) - skT, mm(7400), mats.skirting, { cast: false });

  // 6. Combined Balcony + Utility Platform + Twin A/C Platforms
  const b = BALCONY_SPEC;
  const balFloorY = mm(b.floorY);
  // Complete balcony + A/C platforms concrete structural slab
  addBox(root, mm(b.x0), mm(b.x1), -slabT, balFloorY - 0.004, mm(b.acTopZ0), mm(b.acBotZ1), mats.structuralSlab);

  // Side concrete walls dividing BAL/U.P. from top & bottom A/C platforms (125mm thick)
  const divT = mm(b.dividerThickness);
  // Top divider (between top A/C platform and U.P.)
  addBox(root, mm(b.x0), mm(b.balustradeX), balFloorY, wallHeight, mm(b.acTopZ1), mm(b.acTopZ1) + divT, mats.exteriorFacade);
  // Bottom divider (between BAL and bottom A/C platform)
  addBox(root, mm(b.x0), mm(b.balustradeX), balFloorY, wallHeight, mm(b.acBotZ0) - divT, mm(b.acBotZ0), mats.exteriorFacade);

  // Outer perimeter curb & glass balustrade along right edge (X = 9075mm)
  const railH = mm(b.balustradeHeight);
  const bx = mm(b.balustradeX);
  // Low concrete waterproof curb (120mm high)
  addBox(root, bx - 0.045, mm(b.x1), balFloorY, balFloorY + 0.12, mm(b.balZ0), mm(b.balZ1), mats.exteriorFacade);
  // Tempered laminated safety glass panel
  addBox(root, bx - 0.012, bx + 0.012, balFloorY + 0.12, balFloorY + railH - 0.04, mm(b.balZ0) + 0.02, mm(b.balZ1) - 0.02, mats.glassBalustrade, { cast: false });
  // Anodized dark aluminum top handrail & intermediate posts
  addBox(root, bx - 0.032, bx + 0.032, balFloorY + railH - 0.04, balFloorY + railH, mm(b.balZ0), mm(b.balZ1), mats.aluminumFrame);
  for (const pz of [mm(b.balZ0) + 0.02, mm((b.balZ0 + b.balZ1) * 0.5), mm(b.balZ1) - 0.02]) {
    addBox(root, bx - 0.024, bx + 0.024, balFloorY + 0.12, balFloorY + railH - 0.04, pz - 0.022, pz + 0.022, mats.aluminumFrame);
  }
  // Balcony soffit ceiling slab (in ceilingGroup)
  addBox(ceilingGroup, mm(b.x0), mm(b.x1), wallHeight, wallHeight + 0.12, mm(b.acTopZ0), mm(b.acBotZ1), mats.exteriorFacade);

  // Twin A/C Platforms (top & bottom) with architectural dark aluminum louvers + outdoor condenser units
  const acZones = [
    { z0: mm(b.acTopZ0), z1: mm(b.acTopZ1), outerFace: 'top' },
    { z0: mm(b.acBotZ0), z1: mm(b.acBotZ1), outerFace: 'bot' },
  ];
  for (const ac of acZones) {
    // Platform floor finish
    addWorldUVFloor(root, mm(b.x0), mm(b.x1), balFloorY, ac.z0, ac.z1, mats.balconyTile, 1.1);
    // Corner aluminum frame posts
    addBox(root, mm(b.x1) - 0.06, mm(b.x1), balFloorY, wallHeight, ac.z0, ac.z0 + 0.06, mats.louverMetal);
    addBox(root, mm(b.x1) - 0.06, mm(b.x1), balFloorY, wallHeight, ac.z1 - 0.06, ac.z1, mats.louverMetal);

    // Horizontal architectural louver blades on the South (+X) and outer side faces
    const bladeCount = 18;
    const louverH = wallHeight - 0.15;
    for (let i = 0; i < bladeCount; i++) {
      const y = balFloorY + 0.14 + (i / (bladeCount - 1)) * (louverH - 0.14);
      // Right (+X) face louvers
      addBox(root, mm(b.x1) - 0.045, mm(b.x1), y, y + 0.032, ac.z0 + 0.05, ac.z1 - 0.05, mats.louverMetal, { cast: false });
      // Outer side louvers (East/West)
      const sideZ = ac.outerFace === 'top' ? ac.z0 : ac.z1 - 0.045;
      addBox(root, mm(b.louverStartX), mm(b.x1) - 0.04, y, y + 0.032, sideZ, sideZ + 0.045, mats.louverMetal, { cast: false });
    }

    // Realistic outdoor split-type A/C condenser unit tucked neatly on each platform
    const unitZ = (ac.z0 + ac.z1) * 0.5;
    const unitX = mm(b.louverStartX) + 0.55;
    addBox(root, unitX - 0.42, unitX + 0.42, balFloorY + 0.04, balFloorY + 0.72, unitZ - 0.16, unitZ + 0.16, mats.acUnitBody);
    // Condenser fan grille circle detail
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), mats.louverMetal);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(unitX - 0.12, balFloorY + 0.39, ac.outerFace === 'top' ? unitZ - 0.165 : unitZ + 0.165);
    root.add(fan);
  }

  // 7. 3D Millimeter Dimension Callouts (toggleable overlay)
  const dimLineMat = new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 });
  for (const dim of DIMENSION_LINES) {
    const pA = new THREE.Vector3(mm(dim.a[0]), mm(dim.a[1]), mm(dim.a[2]));
    const pB = new THREE.Vector3(mm(dim.b[0]), mm(dim.b[1]), mm(dim.b[2]));
    const geom = new THREE.BufferGeometry().setFromPoints([pA, pB]);
    const line = new THREE.Line(geom, dimLineMat);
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

  return {
    root,
    ceilingGroup,
    wallSectionCaps,
    overlayGroup,
    animatedDoors,
  };
}
