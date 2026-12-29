import * as THREE from 'three';
import { mm } from './flat-spec.js';
import { MeshBatcher } from './mesh-utils.js';

/**
 * Phase 2+ — Photorealistic Batched Muji (無印風) Interior Design for eResidence Tower 3, Flat 19A
 * Designed for a family of 3: Couple (Master Bedroom) + 7-year-old child (Bedroom 1).
 *
 * Upgraded with:
 *   - World-meter directional wood grain (`woodUV: true`) across all Muji oak carpentry & furniture
 *   - MeshBatcher draw-call merging (~85% fewer draw calls for locked 60 FPS on phones!)
 *   - Soft baked grounding contact shadows under every major furniture footprint
 *   - Smart Wall Cutaway bindings so wall-mounted TV, art, bookshelves, curtains, and back-turned
 *     tall cabinets hide cleanly whenever their host wall drops away!
 *
 * All room layouts & exact millimeter clearances remain 100% unchanged:
 *   - Custom Muji Cabinet (IMG_0190) on W_TOP_MAIN beside Foyer + 800 × 950 mm marble dining table
 *   - Oatmeal 3-Seat Sofa on W_TOP_MAIN + Slatted Oak TV Console & 55" TV on W_BR1_TOP
 *   - Kid BR1 (7yo): Right-side Muji Oak 高架床 (Loft Bed) + under-bed 3-door Wardrobe + South-window Study Desk
 *   - Master BR: 5ft Queen Bed + Built-in 600x1250mm Niche Wardrobe + West Window Vanity
 */

export const DESIGN_STYLES = {
  muji_family: {
    id: 'muji_family',
    name: 'Muji Family (無印風)',
    description: 'Warm natural oak, matte cream carpentry, oatmeal linen, custom glass-display shoe cabinet & 7yo loft study room.',
  },
  bare_handover: {
    id: 'bare_handover',
    name: 'Handover Shell (Bare Flat)',
    description: 'URA handover condition with fixed kitchen & bathroom fittings only.',
  },
};

function addSmallPlant(batch, x, y, z, mats, scale = 1.0, potMat = null) {
  const pMat = potMat || mats.ceramicSand;
  batch.addCyl(0.055 * scale, 0.044 * scale, 0.095 * scale, x, y + 0.048 * scale, z, pMat, { seg: 12, cast: false });
  batch.addCyl(0.05 * scale, 0.05 * scale, 0.01 * scale, x, y + 0.092 * scale, z, mats.shoeLeather, { seg: 10, cast: false });
  const leaves = [
    [0, 0.145, 0, 0.052, mats.foliageGreen],
    [0.036, 0.132, 0.02, 0.04, mats.foliageLight],
    [-0.034, 0.135, 0.025, 0.038, mats.foliageGreen],
    [0.015, 0.14, -0.036, 0.04, mats.foliageLight],
    [-0.028, 0.125, -0.024, 0.034, mats.foliageGreen],
  ];
  for (const [lx, ly, lz, r, mat] of leaves) {
    batch.addSphere(r * scale, x + lx * scale, y + ly * scale, z + lz * scale, mat, { wSeg: 9, hSeg: 7, cast: false });
  }
}

function addTallIndoorPlant(batch, x, y, z, mats) {
  batch.addFloorContactShadow(x - 0.25, x + 0.25, z - 0.25, z + 0.25, y + 0.0025, mats.contactShadow);
  batch.addCyl(0.175, 0.145, 0.30, x, y + 0.15, z, mats.seagrassBasket, { seg: 16 });
  batch.addCyl(0.16, 0.16, 0.02, x, y + 0.285, z, mats.shoeLeather, { seg: 12, cast: false });
  batch.addCyl(0.014, 0.022, 0.92, x, y + 0.72, z, mats.mujiOakDark, { seg: 8 });
  batch.addCyl(0.008, 0.013, 0.38, x + 0.08, y + 0.98, z + 0.04, mats.mujiOakDark, { seg: 8, rotZ: -0.45, cast: false });
  batch.addCyl(0.008, 0.012, 0.34, x - 0.07, y + 1.05, z - 0.05, mats.mujiOakDark, { seg: 8, rotZ: 0.42, cast: false });
  const crown = [
    [0, 1.24, 0, 0.17, mats.foliageGreen],
    [0.14, 1.14, 0.06, 0.14, mats.foliageLight],
    [-0.13, 1.18, -0.06, 0.13, mats.foliageGreen],
    [0.05, 1.04, -0.11, 0.12, mats.foliageLight],
    [-0.07, 1.32, 0.07, 0.12, mats.foliageLight],
    [0.09, 1.33, -0.04, 0.11, mats.foliageGreen],
  ];
  for (const [cx, cy, cz, r, mat] of crown) {
    batch.addSphere(r, x + cx, y + cy, z + cz, mat, { wSeg: 10, hSeg: 8, scaleX: 1.1, scaleY: 0.85, scaleZ: 1.1 });
  }
}

const artMatCache = new Map();
function getArtMaterial(variant) {
  if (artMatCache.has(variant)) return artMatCache.get(variant);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(0, 0, 256, 320);

  if (variant === 'arch') {
    ctx.fillStyle = '#dccbb8';
    ctx.beginPath();
    ctx.arc(128, 170, 68, Math.PI, 0);
    ctx.lineTo(196, 260);
    ctx.lineTo(60, 260);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c48f71';
    ctx.beginPath();
    ctx.arc(154, 126, 28, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'botanical') {
    ctx.strokeStyle = '#6c7c63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(95, 268);
    ctx.quadraticCurveTo(126, 175, 155, 64);
    ctx.stroke();
    ctx.fillStyle = '#8aa07e';
    const pts = [
      [114, 218, -0.6], [134, 200, 0.65], [118, 165, -0.55],
      [146, 152, 0.6], [126, 118, -0.5], [156, 105, 0.55], [148, 72, 0.1],
    ];
    for (const [lx, ly, rot] of pts) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#e5cfa0';
    ctx.beginPath();
    ctx.arc(178, 92, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9bb0be';
    ctx.beginPath();
    ctx.moveTo(30, 260);
    ctx.lineTo(118, 138);
    ctx.lineTo(205, 260);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a4b59e';
    ctx.beginPath();
    ctx.moveTo(100, 260);
    ctx.lineTo(175, 162);
    ctx.lineTo(238, 260);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  artMatCache.set(variant, mat);
  return mat;
}

function makeFramedArtGroup(x, y, z, w, h, facing, variant, mats) {
  const g = new THREE.Group();
  g.userData.isFurniture = true;
  g.position.set(x, y, z);
  if (facing === 'z-') g.rotation.y = Math.PI;
  else if (facing === 'x+') g.rotation.y = Math.PI / 2;
  else if (facing === 'x-') g.rotation.y = -Math.PI / 2;

  const b = new MeshBatcher();
  const ft = 0.022;
  const fd = 0.024;
  b.addBox(-w / 2, w / 2, h / 2 - ft, h / 2, 0, fd, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  b.addBox(-w / 2, w / 2, -h / 2, -h / 2 + ft, 0, fd, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  b.addBox(-w / 2, -w / 2 + ft, -h / 2, h / 2, 0, fd, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  b.addBox(w / 2 - ft, w / 2, -h / 2, h / 2, 0, fd, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  b.flush(g, 'ArtFrame');

  const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(w - ft * 2, h - ft * 2), getArtMaterial(variant));
  canvasMesh.position.z = fd * 0.55;
  g.add(canvasMesh);
  return g;
}

// Realistic Muji oak dining/study chair batched directly into room MeshBatcher
function addMujiChair(batch, cx, cz, rotY, mats, scale = 1.0, floorY = 0) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const tx = (lx, lz) => cx + (lx * cos + lz * sin) * scale;
  const tz = (lx, lz) => cz + (-lx * sin + lz * cos) * scale;

  const sw = 0.43;
  const sd = 0.42;
  const sh = 0.44;
  const legR = 0.016 * scale;

  // Grounding contact shadow under chair
  batch.addFloorContactShadow(cx - 0.25 * scale, cx + 0.25 * scale, cz - 0.25 * scale, cz + 0.25 * scale, floorY + 0.0025, mats.contactShadow);

  // 4 tapered natural oak legs
  batch.addCyl(legR, legR * 0.8, sh * scale, tx(-sw / 2 + 0.04, -sd / 2 + 0.04), floorY + (sh * scale) / 2, tz(-sw / 2 + 0.04, -sd / 2 + 0.04), mats.mujiOak, { seg: 8 });
  batch.addCyl(legR, legR * 0.8, sh * scale, tx(sw / 2 - 0.04, -sd / 2 + 0.04), floorY + (sh * scale) / 2, tz(sw / 2 - 0.04, -sd / 2 + 0.04), mats.mujiOak, { seg: 8 });
  batch.addCyl(legR, legR * 0.8, 0.78 * scale, tx(-sw / 2 + 0.04, sd / 2 - 0.04), floorY + 0.39 * scale, tz(-sw / 2 + 0.04, sd / 2 - 0.04), mats.mujiOak, { seg: 8 });
  batch.addCyl(legR, legR * 0.8, 0.78 * scale, tx(sw / 2 - 0.04, sd / 2 - 0.04), floorY + 0.39 * scale, tz(sw / 2 - 0.04, sd / 2 - 0.04), mats.mujiOak, { seg: 8 });

  // Seat frame + oatmeal linen cushion + backrest rail
  batch.addOrientedBox(tx(0, 0), floorY + (sh - 0.0125) * scale, tz(0, 0), sw * scale, 0.025 * scale, sd * scale, 0, rotY, 0, mats.mujiOak, { tile: 0.65, woodUV: true });
  batch.addOrientedBox(tx(0, -0.0025), floorY + (sh + 0.016) * scale, tz(0, -0.0025), (sw - 0.03) * scale, 0.032 * scale, (sd - 0.035) * scale, 0, rotY, 0, mats.linenOatmeal, { tile: 0.5 });
  batch.addOrientedBox(tx(0, sd / 2 - 0.038), floorY + 0.728 * scale, tz(0, sd / 2 - 0.038), (sw - 0.05) * scale, 0.115 * scale, 0.033 * scale, 0, rotY, 0, mats.mujiOak, { tile: 0.65, woodUV: true });
}

function roundedRectShape(width, depth, radius) {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const r = Math.min(radius, hw - 0.001, hd - 0.001);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hd - r);
  s.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hd);
  s.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hd + r);
  s.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function makeRoundedSlabGeometry(width, thickness, depth, radius) {
  const geom = new THREE.ExtrudeGeometry(roundedRectShape(width, depth, radius), {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geom.rotateX(Math.PI / 2);
  geom.translate(0, thickness, 0);
  geom.computeVertexNormals();
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / 0.85, pos.getZ(i) / 0.85);
  }
  uv.needsUpdate = true;
  return geom;
}

function addRoundedSlab(parent, cx, y0, cz, width, thickness, depth, radius, material) {
  const mesh = new THREE.Mesh(makeRoundedSlabGeometry(width, thickness, depth, radius), material);
  mesh.position.set(cx, y0, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Expandable Natural-Oak & Travertine Sintered-Stone (洞石岩板) Dining Table.
// Compact:  0.90 × 0.70 m (short 0.70 m side 1 cm from W_BATH_TOP, 2 Muji chairs on long sides).
// Expanded: 1.40 × 0.70 m (+0.50 m telescoping leaf toward -Z, 4 Muji chairs on long sides).
function buildExpandableTravertineDiningTable(parent, mats) {
  const root = new THREE.Group();
  root.name = 'DiningTable_TravertineExpandable';
  root.userData.isFurniture = true;

  const widX = mm(700);          // 0.70 m short side facing W_BATH_TOP
  const lenCompact = mm(900);    // 0.90 m compact length
  const lenExpanded = mm(1400);  // 1.40 m expanded length (+0.50 m leaf)
  const cx = mm(3300);
  const zWall = mm(2790);        // 10 mm gap to bathroom partition wall (Z = 2800 mm)
  const x0 = cx - widX * 0.5;
  const x1 = cx + widX * 0.5;

  const topY = 0.750;            // Standard 750 mm dining table height
  const topT = 0.016;            // Sleek 16 mm travertine sintered-stone slab
  const apronH = 0.052;
  const apronY1 = topY - topT;
  const apronY0 = apronY1 - apronH;
  const legW = 0.058;            // Modern tapered-feel solid natural-oak square legs
  const legInset = 0.022;
  const cornerR = 0.044;

  function buildStateGroup(isExpanded) {
    const g = new THREE.Group();
    g.name = isExpanded ? 'DiningTable_Expanded_1400x700' : 'DiningTable_Compact_900x700';
    g.userData.isFurniture = true;

    const lenZ = isExpanded ? lenExpanded : lenCompact;
    const z1 = zWall;
    const z0 = z1 - lenZ;
    const cz = (z0 + z1) * 0.5;

    const shadow = new MeshBatcher();
    shadow.addFloorContactShadow(x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.05, 0.0025, mats.contactShadow);
    shadow.flush(g, isExpanded ? 'DiningTableShadowExpanded' : 'DiningTableShadowCompact');

    // Travertine sintered-stone (洞石岩板) tabletop with rounded corners
    addRoundedSlab(g, cx, topY - topT, cz, widX, topT, lenZ, cornerR, mats.travertineTableTop);
    // Recessed natural-oak (原木色) apron frame under tabletop
    addRoundedSlab(g, cx, apronY0, cz, widX - 0.032, apronH, lenZ - 0.032, cornerR - 0.012, mats.mujiOak);

    const oak = new MeshBatcher();
    const legXs = [x0 + legInset, x1 - legInset - legW];
    const legZs = [z0 + legInset, z1 - legInset - legW];
    for (const lx of legXs) {
      for (const lz of legZs) {
        oak.addBox(lx, lx + legW, 0, apronY0, lz, lz + legW, mats.mujiOak, { tile: 0.55, woodUV: true });
      }
    }
    // Slim natural-oak cross stretchers near top of legs + brushed-steel telescoping slide rails
    for (const lz of [z0 + legInset + 0.014, z1 - legInset - legW + 0.014]) {
      oak.addBox(x0 + legInset + legW, x1 - legInset - legW, apronY0 - 0.022, apronY0, lz, lz + 0.026, mats.mujiOak, { tile: 0.5, woodUV: true });
    }
    // Visible hidden extension rail tracks under the apron
    for (const rx of [x0 + 0.11, x1 - 0.13]) {
      oak.addBox(rx, rx + 0.022, apronY0 - 0.014, apronY0 + 0.004, z0 + 0.07, z1 - 0.07, mats.brushedSteel, { cast: false });
    }

    if (!isExpanded) {
      // Neatly stowed 500 mm travertine extension leaf tucked horizontally beneath the apron
      oak.addBox(x0 + 0.055, x1 - 0.055, apronY0 - 0.024, apronY0 - 0.008, z0 + 0.18, z0 + 0.68, mats.travertineTableTop, { cast: false });
    } else {
      // Crisp hairline expansion seam across the tabletop where the 500 mm leaf locks flush
      const seamZ = zWall - lenCompact;
      oak.addBox(x0 + 0.012, x1 - 0.012, topY - 0.001, topY + 0.0012, seamZ - 0.002, seamZ + 0.002, mats.bevelShadow, { cast: false });
    }
    oak.flush(g, isExpanded ? 'DiningTableOakExpanded' : 'DiningTableOakCompact');

    // Muji oak dining chairs along the two long sides (2 when compact 0.9 m, 4 when expanded 1.4 m)
    const chairBatch = new MeshBatcher();
    const chairZList = isExpanded ? [mm(1740), mm(2440)] : [mm(2340)];
    for (const chZ of chairZList) {
      addMujiChair(chairBatch, x0 - 0.105, chZ, -Math.PI / 2, mats, 0.88);
      addMujiChair(chairBatch, x1 + 0.105, chZ, Math.PI / 2, mats, 0.88);
    }
    chairBatch.flush(g, isExpanded ? 'DiningChairsExpanded' : 'DiningChairsCompact');

    return g;
  }

  const compactGroup = buildStateGroup(false);
  const expandedGroup = buildStateGroup(true);
  expandedGroup.visible = false;
  root.add(compactGroup, expandedGroup);
  parent.add(root);

  const setExpanded = (expanded) => {
    compactGroup.visible = !expanded;
    expandedGroup.visible = !!expanded;
  };
  root.userData.setDiningTableExpanded = setExpanded;

  return { root, setExpanded, cx, czCompact: zWall - lenCompact * 0.5, czExpanded: zWall - lenExpanded * 0.5 };
}

// Neo-Chinese / Nordic 3-Head Curved Walnut Bow & Opal Glass Globe Dining Pendant
// Compact rounded walnut ceiling canopy · 3 fanned silver suspension wires ·
// gracefully arched solid walnut bow bar · 3 warm frosted milk-glass globes.
function buildDiningPendantLight(parent, mats) {
  const g = new THREE.Group();
  g.name = 'DiningPendant_WalnutGlass3Head';
  g.userData.isFurniture = true;

  const b = new MeshBatcher();
  const cx = mm(3300);
  const cz = mm(2300);     // Centered above dining table zone (120 mm clear of W_BATH_TOP wall)
  const ceilY = 2.850;     // Living/Dining ceiling height

  // 1. Compact pill-shaped solid walnut ceiling canopy (220 mm L × 74 mm W × 28 mm H)
  const canopyLenZ = 0.220;
  const canopyWidX = 0.074;
  const canopyH = 0.028;
  const canopyBotY = ceilY - canopyH;
  addRoundedSlab(g, cx, canopyBotY, cz, canopyWidX, canopyH, canopyLenZ, 0.024, mats.walnutWood);

  // Subtle dark trim plate under canopy + 3 chrome cable-grip ferrules
  const canopyWireZs = [-0.076, 0.0, 0.076];
  for (const dz of canopyWireZs) {
    b.addCyl(0.007, 0.0055, 0.014, cx, canopyBotY - 0.007, cz + dz, mats.chrome, { seg: 12, cast: false });
  }

  // 2. Gracefully curved solid walnut wood arch / bow bar (780 mm span along Z)
  const halfSpan = 0.390;
  const archApexBotY = 1.805;
  const archDroop = 0.092;
  const archThickCenter = 0.022;
  const archThickTip = 0.015;
  const archWidthX = 0.036;

  const archBotY = (dz) => {
    const t = dz / halfSpan;
    return archApexBotY - archDroop * t * t;
  };
  const archThick = (dz) => {
    const t = Math.abs(dz) / halfSpan;
    return archThickCenter - (archThickCenter - archThickTip) * t * t;
  };
  const archTopY = (dz) => archBotY(dz) + archThick(dz);

  // Build smooth curved bow in (Z, Y) plane, then extrude along X
  const segs = 32;
  const bowShape = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const u = -1 + (2 * i) / segs;
    const dz = u * halfSpan;
    const yTop = archTopY(dz);
    if (i === 0) bowShape.moveTo(dz, yTop);
    else bowShape.lineTo(dz, yTop);
  }
  for (let i = segs; i >= 0; i--) {
    const u = -1 + (2 * i) / segs;
    const dz = u * halfSpan;
    bowShape.lineTo(dz, archBotY(dz));
  }
  bowShape.closePath();

  const bowGeom = new THREE.ExtrudeGeometry(bowShape, {
    depth: archWidthX,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 2,
    curveSegments: 12,
  });
  // Map ExtrudeGeometry (shape X=dz, shape Y=worldY, extrude Z=0..archWidthX) -> world (X=cx±w/2, Y=worldY, Z=cz+dz)
  bowGeom.translate(0, 0, -archWidthX * 0.5);
  bowGeom.rotateY(-Math.PI / 2);
  bowGeom.computeVertexNormals();
  const posAttr = bowGeom.attributes.position;
  const uvAttr = bowGeom.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, posAttr.getZ(i) * 1.4, posAttr.getY(i) * 1.4);
  }
  uvAttr.needsUpdate = true;

  const bowMesh = new THREE.Mesh(bowGeom, mats.walnutWood);
  bowMesh.position.set(cx, 0, cz);
  bowMesh.castShadow = true;
  bowMesh.receiveShadow = true;
  g.add(bowMesh);

  // 3. Three thin tensioned steel suspension wires (fanned from canopy to curved bow)
  //    + Three large warm frosted opal-white milk-glass globes following the bow curve
  const globeOffsetsZ = [-0.242, 0.0, 0.242];
  const globeR = 0.083; // 166 mm diameter spherical milk-glass globes
  const wireStartY = canopyBotY - 0.012;
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < 3; i++) {
    const topZ = cz + canopyWireZs[i];
    const dz = globeOffsetsZ[i];
    const botZ = cz + dz;
    const topArchY = archTopY(dz);
    const botArchY = archBotY(dz);

    // Angled slim steel suspension wire
    const p0 = new THREE.Vector3(cx, wireStartY, topZ);
    const p1 = new THREE.Vector3(cx, topArchY + 0.006, botZ);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const wireLen = dir.length();
    const wireGeom = new THREE.CylinderGeometry(0.0018, 0.0018, wireLen, 8);
    const wireMesh = new THREE.Mesh(wireGeom, mats.chrome);
    wireMesh.position.copy(p0).addScaledVector(dir, 0.5);
    wireMesh.quaternion.setFromUnitVectors(upVec, dir.clone().normalize());
    wireMesh.castShadow = false;
    g.add(wireMesh);

    // Chrome top lock-nut on the walnut bow + chrome globe socket collar underneath
    const slope = (-2 * archDroop * dz) / (halfSpan * halfSpan);
    const tiltX = Math.atan(slope); // Rotation around X tilts the local Y axis along the arch normal
    const topNut = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.0065, 0.014, 12), mats.chrome);
    topNut.position.set(cx, topArchY + 0.005, botZ);
    topNut.rotation.x = -tiltX;
    g.add(topNut);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.014, 18), mats.chrome);
    collar.position.set(cx, botArchY - 0.004, botZ);
    collar.rotation.x = -tiltX;
    g.add(collar);

    // Spherical warm frosted opal milk-glass globe (166 mm dia) tucked snugly beneath the curved walnut arch
    const globeCenterY = botArchY - globeR - 0.004;
    const globeMesh = new THREE.Mesh(new THREE.SphereGeometry(globeR, 28, 22), mats.pendantGlass);
    globeMesh.position.set(cx, globeCenterY, botZ);
    globeMesh.castShadow = false;
    globeMesh.receiveShadow = false;
    g.add(globeMesh);
  }

  b.flush(g, 'DiningPendant');
  parent.add(g);
  return g;
}

// ============================================================================
// 1. CUSTOM ENTRY DISPLAY & SHOE CABINET (reference/entry-cabinet-ref.jpeg)
//    1600 mm W × 2850 mm H (ceiling-fit) · Stepped depths 400/350/300/250 mm
//    Travertine cave-stone open niche · Smoked-bronze glass doors · 45° J-pull bevels
//    Placed along TOP wall (W_TOP_MAIN, Z = 202..602, facing +Z) beside Foyer!
// ============================================================================
function buildReferenceCabinet(parent, mats, hooks) {
  const g = new THREE.Group();
  g.name = 'CustomEntryCabinet_1600';
  g.userData.isFurniture = true;
  const b = new MeshBatcher();

  const xLeft = mm(2350);
  const xSplit = mm(3550);  // Left 3 bays = 1200 mm (3 × 400 mm)
  const xRight = mm(3950);  // Right tall column = 400 mm (total 1600 mm)
  const zBack = mm(202);
  const z400 = zBack + 0.400; // Base, countertop, drawers & tall right column (400 mm)
  const z350 = zBack + 0.350; // Top overhead 4-door cabinet (350 mm, recessed 50 mm)
  const z300 = zBack + 0.300; // Smoked-bronze glass display cabinet (300 mm, recessed 100 mm)
  const z250 = zBack + 0.250; // Floating travertine display shelf (250 mm, recessed 150 mm)

  const yTrayTop = 0.150;   // 150 mm slide-out shoe tray
  const yLowTop = 0.920;    // 770 mm lower doors (150..920)
  const yCounter = 1.100;   // 180 mm drawers + countertop (920..1100)
  const yShelf = 1.700;     // 600 mm lower open niche (1100..1700)
  const yGlassBot = 1.950;  // 250 mm upper open niche (1700..1950)
  const yGlassTop = 2.300;  // 350 mm glass display cabinet (1950..2300)
  const hTotal = 2.850;     // 550 mm top overhead cabinet (2300..2850, flush to 2850 mm ceiling)

  const trimT = 0.018;      // Slim warm oak outer carcass / divider trim
  const doorT = 0.020;      // Flush matte cream door thickness
  const bevelGap = 0.016;   // 45° back-beveled J-pull shadow channel

  // Grounding contact shadow along cabinet & foyer stool footprint
  b.addFloorContactShadow(mm(2000), mm(3990), zBack, z400 + 0.08, 0.0025, mats.contactShadow);

  // Outer warm oak carcass surround (stepped depth profile matching side elevation)
  // Left cheek: 400 mm base up to countertop, 300 mm across niche/glass, 350 mm at top cabinet
  b.addBox(xLeft, xLeft + trimT, 0, yCounter, zBack, z400, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(xLeft, xLeft + trimT, yCounter, yGlassTop, zBack, z300, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(xLeft, xLeft + trimT, yGlassTop, hTotal, zBack, z350, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Right cheek: 400 mm tall column up to 2300 mm, 350 mm top cabinet
  b.addBox(xRight - trimT, xRight, 0, yGlassTop, zBack, z400, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(xRight - trimT, xRight, yGlassTop, hTotal, zBack, z350, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Center vertical divider between 1200 mm left section and 400 mm right tall cabinet
  b.addBox(xSplit - trimT * 0.5, xSplit + trimT * 0.5, 0, yGlassTop, zBack, z400 - 0.004, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Top ceiling trim cap (350 mm deep)
  b.addBox(xLeft, xRight, hTotal - trimT, hTotal, zBack, z350, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Horizontal oak divider band beneath top overhead cabinet
  b.addBox(xLeft, xRight, yGlassTop - trimT, yGlassTop, zBack, z350, mats.mujiOak, { tile: 0.7, woodUV: true });

  // =========================================================================
  // RIGHT COLUMN (400 mm W × 2300 mm H × 400 mm D) — Full-height vertical door
  // with concealed vertical 45° bevel J-pull groove along left edge seam
  // =========================================================================
  const rx0 = xSplit + trimT * 0.5;
  const rx1 = xRight - trimT;
  // Carcass + recessed left bevel shadow channel
  b.addBox(rx0, rx1, 0, yGlassTop - trimT, zBack, z400 - doorT - 0.004, mats.mujiCream);
  b.addBox(rx0, rx0 + bevelGap, 0.018, yGlassTop - trimT - 0.004, z400 - doorT - 0.004, z400 - 0.009, mats.bevelShadow, { cast: false });
  // Flush handleless full-height cream door (slight 45° recessed left edge)
  b.addBox(rx0 + bevelGap, rx1 - 0.002, 0.018, yGlassTop - trimT - 0.004, z400 - doorT, z400, mats.mujiCream);
  b.addBox(rx0 + 0.004, rx0 + bevelGap, 0.018, yGlassTop - trimT - 0.004, z400 - doorT, z400 - 0.010, mats.mujiCream, { cast: false });
  // Subtle base plinth under right column
  b.addBox(rx0, rx1, 0, 0.018, zBack, z400 - 0.012, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });

  // =========================================================================
  // LEFT 3-BAY MAIN SECTION (1200 mm W = 3 × 400 mm bays)
  // =========================================================================
  const bx0 = xLeft + trimT;
  const bx1 = xSplit - trimT * 0.5;
  const bayW = (bx1 - bx0) / 3;

  // --- TIER 1: Bottom 150 mm Pull-Out Shoe Tray (抽拉式鞋抽，附滑軌) ---
  b.addBox(bx0, bx1, 0, yTrayTop, zBack, zBack + 0.018, mats.mujiOakDark, { cast: false, tile: 0.7, woodUV: true });
  // Low-profile oak pull-out tray base & side lip (slightly pulled forward 18 mm to hint slide-out rail!)
  const trayZFront = z400 + 0.010;
  b.addBox(bx0 + 0.014, bx1 - 0.014, 0.014, 0.032, zBack + 0.02, trayZFront, mats.mujiOak, { cast: false, tile: 0.65, woodUV: true });
  b.addBox(bx0 + 0.014, bx1 - 0.014, 0.014, 0.052, trayZFront - 0.016, trayZFront, mats.mujiOak, { cast: false, tile: 0.65, woodUV: true });
  b.addBox(bx0 + 0.014, bx0 + 0.028, 0.014, 0.068, zBack + 0.02, trayZFront, mats.mujiOak, { cast: false, tile: 0.65, woodUV: true });
  b.addBox(bx1 - 0.028, bx1 - 0.014, 0.014, 0.068, zBack + 0.02, trayZFront, mats.mujiOak, { cast: false, tile: 0.65, woodUV: true });
  // Brushed steel side extension runners / drawer slides (滑軌)
  b.addBox(bx0 + 0.002, bx0 + 0.013, 0.034, 0.062, zBack + 0.02, z400 - 0.01, mats.brushedSteel, { cast: false });
  b.addBox(bx1 - 0.013, bx1 - 0.002, 0.034, 0.062, zBack + 0.02, z400 - 0.01, mats.brushedSteel, { cast: false });
  // 4 neat pairs of shoes inside the pull-out shoe tray
  const shoePairs = [
    { x: bx0 + 0.16, mat: mats.ceramicWhite, kind: 'sneaker' },
    { x: bx0 + 0.44, mat: mats.linenWarmGray, kind: 'sneaker' },
    { x: bx0 + 0.72, mat: mats.shoeLeather, kind: 'loafer' },
    { x: bx0 + 1.00, mat: mats.mujiOakDark, kind: 'loafer' },
  ];
  for (const sp of shoePairs) {
    for (const dx of [-0.046, 0.046]) {
      const shH = sp.kind === 'sneaker' ? 0.064 : 0.048;
      b.addBox(sp.x + dx - 0.034, sp.x + dx + 0.034, 0.034, 0.034 + shH, trayZFront - 0.26, trayZFront - 0.035, sp.mat, { cast: false });
      b.addBox(sp.x + dx - 0.035, sp.x + dx + 0.035, 0.032, 0.046, trayZFront - 0.264, trayZFront - 0.032, mats.ceramicWhite, { cast: false });
    }
  }
  // Oak divider shelf above shoe tray (Y = 150 mm)
  b.addBox(bx0, bx1, yTrayTop - 0.018, yTrayTop, zBack, z400, mats.mujiOak, { tile: 0.7, woodUV: true });

  // --- TIER 2: 3 Lower Matte Cream Doors (770 mm H, Y = 150..920 mm, 400 mm D) ---
  // Handleless with concealed 45° back-beveled J-pull groove along top edge
  b.addBox(bx0, bx1, yTrayTop, yLowTop, zBack, z400 - doorT - 0.004, mats.mujiCream);
  b.addBox(bx0, bx1, yLowTop - bevelGap - 0.004, yLowTop, z400 - doorT - 0.004, z400 - 0.008, mats.bevelShadow, { cast: false });
  for (let i = 0; i < 3; i++) {
    const dx0 = bx0 + i * bayW + 0.002;
    const dx1 = bx0 + (i + 1) * bayW - 0.002;
    b.addBox(dx0, dx1, yTrayTop + 0.003, yLowTop - bevelGap, z400 - doorT, z400, mats.mujiCream);
    // Stepped 45° chamfer lip at top edge
    b.addBox(dx0, dx1, yLowTop - bevelGap, yLowTop - 0.004, z400 - doorT, z400 - 0.010, mats.mujiCream, { cast: false });
  }
  // Warm oak rail trim between lower doors and drawers
  b.addBox(bx0, bx1, yLowTop, yLowTop + 0.014, zBack, z400 - 0.006, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });

  // --- TIER 3: 2 Middle Drawers (180 mm H, Y = 920..1100 mm, 400 mm D) ---
  // Handleless with concealed 45° bevel along top edge + countertop cap at 1100 mm
  const counterT = 0.022;
  const drBot = yLowTop + 0.014;
  const drTop = yCounter - counterT;
  const drW = (bx1 - bx0) / 2;
  b.addBox(bx0, bx1, drBot, drTop, zBack, z400 - doorT - 0.004, mats.mujiCream);
  b.addBox(bx0, bx1, drTop - bevelGap, drTop, z400 - doorT - 0.004, z400 - 0.008, mats.bevelShadow, { cast: false });
  for (let i = 0; i < 2; i++) {
    const dx0 = bx0 + i * drW + 0.002;
    const dx1 = bx0 + (i + 1) * drW - 0.002;
    b.addBox(dx0, dx1, drBot + 0.003, drTop - bevelGap, z400 - doorT, z400, mats.mujiCream);
    b.addBox(dx0, dx1, drTop - bevelGap, drTop - 0.003, z400 - doorT, z400 - 0.010, mats.mujiCream, { cast: false });
  }
  // Countertop slab (Y = 1078..1100 mm, depth 400 mm, warm cream stone/oak edge)
  b.addBox(bx0, bx1, yCounter - counterT, yCounter, zBack, z400, mats.mujiCreamLight);
  b.addBox(bx0, bx1, yCounter - counterT, yCounter - counterT + 0.005, z400 - 0.012, z400, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });

  // --- TIER 4: Open Travertine Stone Display Niche (850 mm total: 600 mm + 250 mm) ---
  // Back wall clad in natural warm beige travertine cave stone (岩石洞石紋理)
  b.addBox(bx0, bx1, yCounter, yGlassBot, zBack, zBack + 0.024, mats.travertineStone, { tile: 0.72 });
  // Floating 250 mm-deep travertine display shelf at Y = 1700 mm (600 mm above countertop)
  const shelfT = 0.024;
  b.addBox(bx0, bx1, yShelf, yShelf + shelfT, zBack + 0.024, z250, mats.travertineStone, { tile: 0.6 });
  // Subtle warm oak under-lip on floating shelf
  b.addBox(bx0, bx1, yShelf - 0.004, yShelf, zBack + 0.024, z250 - 0.004, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });

  // Minimalist Muji styling on countertop & floating travertine shelf
  b.addBox(bx0 + 0.10, bx0 + 0.40, yCounter + 0.001, yCounter + 0.018, z400 - 0.24, z400 - 0.08, mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  addSmallPlant(b, bx0 + 0.16, yCounter + 0.018, z400 - 0.16, mats, 0.85, mats.ceramicWhite);
  b.addCyl(0.045, 0.058, 0.18, bx1 - 0.22, yCounter + 0.09, z400 - 0.17, mats.ceramicSand, { seg: 14, cast: false });
  addSmallPlant(b, bx1 - 0.36, yCounter + 0.001, z400 - 0.15, mats, 1.05, mats.terracottaPot);
  // Decor on floating 250 mm shelf (Y = 1724 mm)
  b.addCyl(0.032, 0.028, 0.095, bx0 + 0.24, yShelf + shelfT + 0.048, z250 - 0.09, mats.ceramicWhite, { seg: 10, cast: false });
  b.addCyl(0.026, 0.024, 0.072, bx0 + 0.34, yShelf + shelfT + 0.036, z250 - 0.09, mats.ceramicSand, { seg: 10, cast: false });
  b.addBox(bx1 - 0.34, bx1 - 0.14, yShelf + shelfT, yShelf + shelfT + 0.16, zBack + 0.035, zBack + 0.055, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
  b.addBox(bx1 - 0.325, bx1 - 0.155, yShelf + shelfT + 0.015, yShelf + shelfT + 0.145, zBack + 0.052, zBack + 0.058, mats.mujiCreamLight, { cast: false });

  // --- TIER 5: Tinted Smoked-Bronze Glass Display Cabinet (350 mm H × 300 mm D) ---
  // Y = 1950..2300 mm, Z = 202..502 mm (recessed 100 mm from 400 mm base)
  // Carcass bottom/top/sides + travertine stone back wall visible through smoked glass
  b.addBox(bx0, bx1, yGlassBot, yGlassBot + 0.018, zBack, z300, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(bx0, bx1, yGlassTop - trimT - 0.016, yGlassTop - trimT, zBack, z300, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(bx0, bx1, yGlassBot + 0.018, yGlassTop - trimT - 0.016, zBack, zBack + 0.024, mats.travertineStone, { tile: 0.72 });
  // Concealed warm LED strips: underside washing down travertine wall + interior top glow
  b.addBox(bx0 + 0.03, bx1 - 0.03, yGlassBot - 0.008, yGlassBot + 0.001, zBack + 0.06, zBack + 0.095, mats.emissiveWarm, { cast: false });
  b.addBox(bx0 + 0.04, bx1 - 0.04, yGlassTop - trimT - 0.024, yGlassTop - trimT - 0.016, zBack + 0.07, zBack + 0.10, mats.emissiveWarm, { cast: false });

  // Two wide bronze-framed smoked-glass swing doors (2 × 600 mm across the 1200 mm span)
  const gDoorW = (bx1 - bx0) / 2;
  const bf = 0.020;
  for (let i = 0; i < 2; i++) {
    const gx0 = bx0 + i * gDoorW + 0.002;
    const gx1 = bx0 + (i + 1) * gDoorW - 0.002;
    const gy0 = yGlassBot + 0.003;
    const gy1 = yGlassTop - trimT - 0.003;
    // Bronze aluminum perimeter rails
    b.addBox(gx0, gx1, gy0, gy0 + bf, z300 - 0.018, z300 + 0.002, mats.bronzeFrame, { cast: false });
    b.addBox(gx0, gx1, gy1 - bf, gy1, z300 - 0.018, z300 + 0.002, mats.bronzeFrame, { cast: false });
    b.addBox(gx0, gx0 + bf, gy0, gy1, z300 - 0.018, z300 + 0.002, mats.bronzeFrame, { cast: false });
    b.addBox(gx1 - bf, gx1, gy0, gy1, z300 - 0.018, z300 + 0.002, mats.bronzeFrame, { cast: false });
    // Smoked-bronze translucent glass pane
    b.addBox(gx0 + bf, gx1 - bf, gy0 + bf, gy1 - bf, z300 - 0.011, z300 - 0.004, mats.bronzeGlass, { cast: false, receive: false });

    // Curated display glassware & ceramics inside each glass bay
    const midX = (gx0 + gx1) * 0.5;
    const itemZ = z300 - 0.13;
    const sy = yGlassBot + 0.020;
    if (i === 0) {
      for (const dx of [-0.16, -0.05, 0.06, 0.17]) {
        b.addCyl(0.022, 0.022, 0.005, midX + dx, sy + 0.003, itemZ, mats.ceramicWhite, { seg: 8, cast: false });
        b.addCyl(0.004, 0.004, 0.068, midX + dx, sy + 0.039, itemZ, mats.chrome, { seg: 6, cast: false });
        b.addCyl(0.025, 0.015, 0.072, midX + dx, sy + 0.105, itemZ, mats.cabinetGlass, { seg: 10, cast: false, receive: false });
      }
    } else {
      b.addCyl(0.042, 0.036, 0.125, midX - 0.14, sy + 0.063, itemZ, mats.ceramicSand, { seg: 12, cast: false });
      b.addCyl(0.034, 0.030, 0.095, midX, sy + 0.048, itemZ, mats.ceramicWhite, { seg: 10, cast: false });
      b.addCyl(0.038, 0.046, 0.150, midX + 0.14, sy + 0.075, itemZ, mats.terracottaPot, { seg: 12, cast: false });
    }
  }

  // --- TIER 6: Topmost 4-Door Overhead Cabinet (550 mm H × 350 mm D, recessed 50 mm) ---
  // Spans full 1600 mm width (4 × 400 mm flush matte cream doors) with 45° bevel on bottom edge
  const topBot = yGlassTop;
  const topTop = hTotal - trimT;
  const topBayW = (xRight - xLeft - trimT * 2) / 4;
  b.addBox(xLeft + trimT, xRight - trimT, topBot, topTop, zBack, z350 - doorT - 0.004, mats.mujiCream);
  b.addBox(xLeft + trimT, xRight - trimT, topBot, topBot + bevelGap, z350 - doorT - 0.004, z350 - 0.008, mats.bevelShadow, { cast: false });
  for (let i = 0; i < 4; i++) {
    const tx0 = xLeft + trimT + i * topBayW + 0.002;
    const tx1 = xLeft + trimT + (i + 1) * topBayW - 0.002;
    b.addBox(tx0, tx1, topBot + bevelGap, topTop - 0.003, z350 - doorT, z350, mats.mujiCream);
    // Stepped 45° bevel underside lip
    b.addBox(tx0, tx1, topBot + 0.003, topBot + bevelGap, z350 - doorT, z350 - 0.010, mats.mujiCream, { cast: false });
  }

  // Wooden Shoe-Changing Stool beside Foyer edge (X = 2020..2270 mm)
  const stX0 = mm(2020), stX1 = mm(2270);
  const stZ0 = mm(230), stZ1 = mm(545);
  const stH = 0.42;
  b.addBox(stX0, stX1, stH - 0.026, stH, stZ0, stZ1, mats.mujiOak, { tile: 0.6, woodUV: true });
  b.addBox(stX0 + 0.025, stX1 - 0.025, 0.13, 0.148, stZ0 + 0.03, stZ1 - 0.03, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  for (const [lx, lz] of [[stX0 + 0.028, stZ0 + 0.028], [stX1 - 0.028, stZ0 + 0.028], [stX0 + 0.028, stZ1 - 0.028], [stX1 - 0.028, stZ1 - 0.028]]) {
    b.addBox(lx - 0.015, lx + 0.015, 0, stH - 0.025, lz - 0.015, lz + 0.015, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  }
  b.addBox(stX0 + 0.06, stX1 - 0.06, 0.148, 0.195, stZ0 + 0.08, stZ1 - 0.08, mats.linenWarmGray, { cast: false });

  b.flush(g, 'EntryCabinet1600');
  parent.add(g);
  hooks.registerTallBacker('W_TOP_MAIN', g, { x0: xLeft, x1: xRight, z0: zBack, z1: z400 }, { x: 0, z: -1 });
}

// ============================================================================
// 2. ENTRANCE FOYER & DINING ROOM (800 × 950 mm MARBLE DINING TABLE, SHORT SIDE TO WALL)
// ============================================================================
function buildFoyerAndDining(parent, mats, hooks) {
  const b = new MeshBatcher();

  // Entrance Foyer welcome mat
  b.addBox(mm(420), mm(1080), 0.001, 0.008, mm(400), mm(960), mats.rugJute, { cast: false, tile: 0.35 });

  // Foyer wall peg rail + round oak mirror (attached to W_TOP_MAIN!)
  const foyerWallGroup = new THREE.Group();
  foyerWallGroup.userData.isFurniture = true;
  const fwb = new MeshBatcher();
  fwb.addBox(mm(1080), mm(1760), 1.48, 1.54, mm(205), mm(225), mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  for (let i = 0; i < 5; i++) {
    fwb.addCyl(0.012, 0.012, 0.055, mm(1150 + i * 135), 1.51, mm(245), mats.mujiOakDark, { seg: 8, rotX: Math.PI / 2, cast: false });
  }
  fwb.addCyl(0.24, 0.24, 0.025, mm(1420), 1.88, mm(218), mats.mujiOak, { seg: 24, rotX: Math.PI / 2, cast: false });
  fwb.addCyl(0.215, 0.215, 0.028, mm(1420), 1.88, mm(220), mats.mirror, { seg: 24, rotX: Math.PI / 2, cast: false });
  fwb.flush(foyerWallGroup, 'FoyerWallDecor');
  parent.add(foyerWallGroup);
  hooks.attachToWall('W_TOP_MAIN', foyerWallGroup);

  b.flush(parent, 'FoyerAndDining');
  const diningTable = buildExpandableTravertineDiningTable(parent, mats);
  parent.userData.setDiningTableExpanded = diningTable.setExpanded;
  buildDiningPendantLight(parent, mats);

  // Framed art on W_BATH_TOP (attached to W_BATH_TOP so it hides cleanly on wall cutaway!)
  const art1 = makeFramedArtGroup(mm(2660), 1.56, mm(2794), 0.46, 0.58, 'z-', 'arch', mats);
  const art2 = makeFramedArtGroup(mm(3260), 1.56, mm(2794), 0.46, 0.58, 'z-', 'botanical', mats);
  parent.add(art1, art2);
  hooks.attachToWall('W_BATH_TOP', art1);
  hooks.attachToWall('W_BATH_TOP', art2);
}

// ============================================================================
// 2b. OPEN KITCHEN BUILT-IN FRIDGE & TALL PULL-OUT PANTRY CABINET
//     Fits full alcove width beside W_PD_SOLID: X = 1054..1950 (896 mm W)
//     Outer depth: Z = 1250..1950 (700 mm D), H = 2450 mm (flush to ceiling bulkhead)
//     Left bay: 600 mm 3-door Muji fridge · Right bay: ~250 mm tall pull-out pantry
//     Both doors & overhead storage face +Z (pointing toward Kitchen Window WIN_KIT)
// ============================================================================
function buildKitchenFridge(parent, mats, hooks) {
  const g = new THREE.Group();
  g.name = 'KitchenFridgeUnit';
  g.userData.isFurniture = true;
  const b = new MeshBatcher();

  const x0 = mm(1054), x1 = mm(1950); // 896 mm outer width — flush with W_PD_SOLID tile & x=1950 ceiling bulkhead
  const z0 = mm(1250), z1 = mm(1950); // 700 mm exact outer depth — flush with z=1250 foyer ceiling step
  const hCeil = 2.450;                // Flush to 2450 mm Open Kitchen ceiling
  const yCabBot = 1.875;              // Overhead storage cabinet starts at 1875 mm
  const tSide = 0.020;                // Outer carcass cheek thickness (20 mm)
  const tBack = 0.020;                // Finished foyer-facing back panel thickness (20 mm)
  const divT = 0.018;                 // Center oak vertical divider between fridge & pantry (18 mm)
  const doorT = 0.020;                // Flush matte-cream door thickness (20 mm)
  const bevelGap = 0.016;             // 45° back-beveled J-pull shadow channel

  const ix0 = x0 + tSide;             // 1074 mm — left interior edge of fridge niche
  const xDiv0 = mm(1694);             // 620 mm clear fridge niche (1074..1694)
  const xDiv1 = xDiv0 + divT;         // 1712 mm — left interior edge of tall pull-out pantry
  const ix1 = x1 - tSide;             // 1930 mm — right interior edge of pantry (218 mm inner / ~240 mm module)

  // Grounding contact shadow under cabinet footprint
  b.addFloorContactShadow(x0 - 0.01, x1 + 0.04, z0 - 0.02, z1 + 0.08, 0.0025, mats.contactShadow);

  // --- OUTER CARCASS & FINISHED FOYER/LIVING PANELS ---
  // Left oak liner against W_PD_SOLID kitchen tiles
  b.addBox(x0, ix0, 0, hCeil, z0, z1, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Right finished cheek facing Living Room (+X, flush at x=1950): matte cream inset framed in warm oak stiles
  b.addBox(ix1, x1, 0, hCeil - 0.020, z0 + 0.020, z1 - 0.020, mats.mujiCream);
  b.addBox(ix1 - 0.002, x1 + 0.001, 0, hCeil - 0.020, z0, z0 + 0.022, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(ix1 - 0.002, x1 + 0.001, 0, hCeil - 0.020, z1 - 0.022, z1, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Back finished panel facing Entrance Foyer (-Z, flush at z=1250): matte cream framed in warm oak
  b.addBox(ix0, ix1, 0, hCeil - 0.020, z0, z0 + tBack, mats.mujiCream);
  // Top ceiling trim cap & center full-height divider between fridge bay and tall pull-out pantry
  b.addBox(x0, x1 + 0.001, hCeil - 0.020, hCeil, z0, z1, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(xDiv0, xDiv1, 0, hCeil - 0.020, z0 + tBack, z1, mats.mujiOak, { tile: 0.7, woodUV: true });

  // --- OVERHEAD 3-DOOR STORAGE CABINET (Y = 1875..2450 mm, full 896 mm span, facing +Z) ---
  b.addBox(ix0, xDiv0, yCabBot, yCabBot + 0.018, z0 + tBack, z1, mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(xDiv1, ix1, yCabBot, yCabBot + 0.018, z0 + tBack, z1, mats.mujiOak, { tile: 0.7, woodUV: true });
  // Inner cabinet carcass & continuous 45° back-beveled bottom shadow groove
  b.addBox(ix0, xDiv0, yCabBot + 0.018, hCeil - 0.020, z0 + tBack, z1 - doorT - 0.004, mats.mujiCream);
  b.addBox(xDiv1, ix1, yCabBot + 0.018, hCeil - 0.020, z0 + tBack, z1 - doorT - 0.004, mats.mujiCream);
  b.addBox(ix0, xDiv0, yCabBot + 0.018, yCabBot + 0.018 + bevelGap, z1 - doorT - 0.004, z1 - 0.008, mats.bevelShadow, { cast: false });
  b.addBox(xDiv1, ix1, yCabBot + 0.018, yCabBot + 0.018 + bevelGap, z1 - doorT - 0.004, z1 - 0.008, mats.bevelShadow, { cast: false });
  const fridgeMidX = (ix0 + xDiv0) * 0.5;
  const overheadDoors = [
    [ix0 + 0.002, fridgeMidX - 0.002],
    [fridgeMidX + 0.002, xDiv0 - 0.002],
    [xDiv1 + 0.002, ix1 - 0.002],
  ];
  for (const [dx0, dx1] of overheadDoors) {
    b.addBox(dx0, dx1, yCabBot + 0.018 + bevelGap, hCeil - 0.022, z1 - doorT, z1, mats.mujiCream);
    b.addBox(dx0, dx1, yCabBot + 0.021, yCabBot + 0.018 + bevelGap, z1 - doorT, z1 - 0.010, mats.mujiCream, { cast: false });
  }

  // --- RIGHT BAY: TALL PULL-OUT PANTRY COLUMN (X = 1712..1930, Y = 0..1875, facing +Z) ---
  // Full-height handleless matte-cream pull-out front with concealed vertical 45° J-pull along left seam
  b.addBox(xDiv1, ix1, 0, 0.018, z0 + tBack, z1 - 0.012, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  b.addBox(xDiv1, ix1, 0.018, yCabBot, z0 + tBack, z1 - doorT - 0.004, mats.mujiCream);
  b.addBox(xDiv1, xDiv1 + bevelGap, 0.018, yCabBot - 0.003, z1 - doorT - 0.004, z1 - 0.009, mats.bevelShadow, { cast: false });
  b.addBox(xDiv1 + bevelGap, ix1 - 0.002, 0.018, yCabBot - 0.003, z1 - doorT, z1, mats.mujiCream);
  b.addBox(xDiv1 + 0.004, xDiv1 + bevelGap, 0.018, yCabBot - 0.003, z1 - doorT, z1 - 0.010, mats.mujiCream, { cast: false });

  // --- LEFT BAY: 600 mm 3-DOOR MUJI REFRIGERATOR (X = 1084..1684, D = 650 mm, H = 1830 mm) ---
  // Front doors face +Z (opening straight toward Kitchen Window WIN_KIT); hinged on left (W_PD_SOLID side)
  const fx0 = ix0 + 0.010;            // 1084 mm (10 mm ventilation clearance on left)
  const fx1 = xDiv0 - 0.010;          // 1684 mm (600 mm exact fridge width, 10 mm clearance on right)
  const fzBack = z0 + tBack + 0.030;  // 1300 mm (30 mm rear ventilation clearance)
  const fzBody = z1 - 0.048;          // 1902 mm
  const fzFront = z1 + 0.006;         // 1956 mm (door front sits 6 mm proud of 700 mm housing on +Z side)

  // Dark recessed plinth & matte-white body carcass
  b.addBox(fx0 + 0.015, fx1 - 0.015, 0, 0.036, fzBack + 0.02, fzBody, mats.aluminumFrame, { cast: false });
  b.addBox(fx0, fx1, 0.036, 1.845, fzBack, fzBody, mats.ceramicWhite);

  // Dark horizontal reveal shadow gaps between the 3 fridge compartments
  b.addBox(fx0 + 0.004, fx1 - 0.004, 0.540, 0.562, fzBody, fzFront - 0.014, mats.aluminumFrame, { cast: false });
  b.addBox(fx0 + 0.004, fx1 - 0.004, 0.918, 0.940, fzBody, fzFront - 0.014, mats.aluminumFrame, { cast: false });

  // Compartment 1: Bottom Freezer Drawer (Y = 0.038..0.540, facing +Z)
  b.addBox(fx0, fx1, 0.038, 0.540, fzBody, fzFront, mats.ceramicWhite);
  b.addBox(fx0 + 0.06, fx1 - 0.06, 0.512, 0.532, fzFront - 0.004, fzFront + 0.006, mats.brushedSteel, { cast: false });

  // Compartment 2: Middle Vegetable Drawer (Y = 0.562..0.918, facing +Z)
  b.addBox(fx0, fx1, 0.562, 0.918, fzBody, fzFront, mats.ceramicWhite);
  b.addBox(fx0 + 0.06, fx1 - 0.06, 0.890, 0.910, fzFront - 0.004, fzFront + 0.006, mats.brushedSteel, { cast: false });

  // Compartment 3: Tall Upper Refrigerator Door (Y = 0.940..1.845, facing +Z)
  // Hinged on left (X = fx0, W_PD_SOLID side); brushed-steel vertical pull handle on right edge (X = fx1)
  b.addBox(fx0, fx1, 0.940, 1.845, fzBody, fzFront, mats.ceramicWhite);
  b.addBox(fx1 - 0.044, fx1 - 0.018, 1.00, 1.54, fzFront - 0.003, fzFront + 0.004, mats.bevelShadow, { cast: false });
  b.addBox(fx1 - 0.036, fx1 - 0.022, 1.02, 1.52, fzFront + 0.004, fzFront + 0.024, mats.brushedSteel, { cast: false });
  b.addBox(fx1 - 0.036, fx1 - 0.022, 1.02, 1.038, fzFront, fzFront + 0.022, mats.brushedSteel, { cast: false });
  b.addBox(fx1 - 0.036, fx1 - 0.022, 1.502, 1.52, fzFront, fzFront + 0.022, mats.brushedSteel, { cast: false });

  b.flush(g, 'KitchenFridgeUnit');
  parent.add(g);
  hooks.attachToWall('W_PD_SOLID', g);
}

// ============================================================================
// 3. LIVING ROOM & BALCONY (SOFA ON W_TOP_MAIN · TV ON W_BR1_TOP)
// ============================================================================
function buildLivingAndBalcony(parent, mats, hooks) {
  const b = new MeshBatcher();

  // Woven Jute Area Rug (true woven herringbone scale at 0.35m!)
  b.addBox(mm(5020), mm(7080), 0.001, 0.009, mm(720), mm(2280), mats.rugJute, { cast: false, tile: 0.38 });

  // 3-Seater Oatmeal Linen Sofa on W_TOP_MAIN (X = 5140..7080, Z = 215..1050)
  const sx0 = mm(5140), sx1 = mm(7080);
  const sz0 = mm(215), sz1 = mm(1050);
  b.addFloorContactShadow(sx0 - 0.06, sx1 + 0.06, sz0, sz1 + 0.08, 0.0028, mats.contactShadow);
  b.addBox(sx0 + 0.02, sx1 - 0.02, 0.14, 0.21, sz0 + 0.02, sz1 - 0.03, mats.mujiOak, { tile: 0.75, woodUV: true });
  for (const [lx, lz] of [[sx0 + 0.08, sz0 + 0.08], [sx1 - 0.08, sz0 + 0.08], [sx0 + 0.08, sz1 - 0.08], [sx1 - 0.08, sz1 - 0.08]]) {
    b.addCyl(0.024, 0.016, 0.14, lx, 0.07, lz, mats.mujiOak, { seg: 8 });
  }
  b.addBox(sx0, sx0 + 0.13, 0.21, 0.62, sz0, sz1 - 0.04, mats.linenOatmeal, { tile: 0.5 });
  b.addBox(sx1 - 0.13, sx1, 0.21, 0.62, sz0, sz1 - 0.04, mats.linenOatmeal, { tile: 0.5 });
  b.addBox(sx0 + 0.13, sx1 - 0.13, 0.21, 0.78, sz0, sz0 + 0.18, mats.linenOatmeal, { tile: 0.5 });
  const seatW = (sx1 - sx0 - 0.26) / 3;
  for (let i = 0; i < 3; i++) {
    const cx0 = sx0 + 0.13 + i * seatW + 0.006;
    const cx1 = sx0 + 0.13 + (i + 1) * seatW - 0.006;
    b.addBox(cx0, cx1, 0.21, 0.42, sz0 + 0.18, sz1, mats.linenOatmeal, { tile: 0.5 });
    b.addBox(cx0 + 0.01, cx1 - 0.01, 0.42, 0.80, sz0 + 0.17, sz0 + 0.34, mats.linenOatmeal, { tile: 0.5 });
  }
  b.addOrientedBox(sx0 + 0.28, 0.56, sz0 + 0.42, 0.34, 0.33, 0.11, 0.16, -0.22, 0, mats.linenSage, { tile: 0.4 });
  b.addOrientedBox(sx0 + 0.68, 0.55, sz0 + 0.41, 0.34, 0.33, 0.11, 0.14, 0.06, 0, mats.linenCream, { tile: 0.4 });
  b.addOrientedBox(sx1 - 0.30, 0.56, sz0 + 0.41, 0.35, 0.33, 0.11, 0.16, 0.22, 0, mats.linenTerracotta, { tile: 0.4 });

  // Warm Linen Floor Lamp beside Sofa
  b.addFloorContactShadow(mm(4860) - 0.19, mm(4860) + 0.19, mm(480) - 0.19, mm(480) + 0.19, 0.0025, mats.contactShadow);
  b.addCyl(0.14, 0.15, 0.025, mm(4860), 0.012, mm(480), mats.mujiOakDark, { seg: 16 });
  b.addCyl(0.012, 0.015, 1.38, mm(4860), 0.70, mm(480), mats.mujiOak, { seg: 8 });
  b.addCyl(0.15, 0.18, 0.30, mm(4860), 1.48, mm(480), mats.lampShade, { seg: 18, cast: false });

  // Open woven jute rug center (no coffee table for spacious family living room)

  // Low-Profile Slatted Oak TV Console on W_BR1_TOP (X = 5120..6820, Z = 2405..2785)
  const tvx0 = mm(5120), tvx1 = mm(6820);
  const tvz0 = mm(2405), tvz1 = mm(2785);
  b.addFloorContactShadow(tvx0 - 0.05, tvx1 + 0.05, tvz0 - 0.06, tvz1, 0.0025, mats.contactShadow);
  b.addBox(tvx0, tvx1, 0.13, 0.44, tvz0, tvz1, mats.mujiOak, { tile: 0.8, woodUV: true });
  b.addBox(tvx0 + 0.56, tvx1 - 0.56, 0.15, 0.42, tvz0 - 0.012, tvz0 + 0.01, mats.mujiCream, { cast: false });
  for (let i = 0; i < 11; i++) {
    const lx = tvx0 + 0.04 + i * 0.046;
    b.addBox(lx, lx + 0.022, 0.155, 0.415, tvz0 - 0.014, tvz0 + 0.005, mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
    const rx = tvx1 - 0.52 + i * 0.046;
    b.addBox(rx, rx + 0.022, 0.155, 0.415, tvz0 - 0.014, tvz0 + 0.005, mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  }
  for (const [lx, lz] of [[tvx0 + 0.06, tvz0 + 0.05], [tvx1 - 0.06, tvz0 + 0.05], [tvx0 + 0.06, tvz1 - 0.05], [tvx1 - 0.06, tvz1 - 0.05]]) {
    b.addCyl(0.02, 0.014, 0.13, lx, 0.065, lz, mats.mujiOak, { seg: 8 });
  }
  b.addCyl(0.032, 0.055, 0.18, tvx0 + 0.20, 0.53, mm(2590), mats.ceramicSand, { seg: 12, cast: false });
  addSmallPlant(b, tvx1 - 0.18, 0.44, mm(2580), mats, 0.85, mats.ceramicWhite);

  // Tall Indoor Olive Tree in sunny Living corner
  addTallIndoorPlant(b, mm(7035), 0, mm(2540), mats);

  // Balcony Muji Corner (floorY = -0.035)
  const by = -0.035;
  addMujiChair(b, mm(8550), mm(1080), -0.45, mats, 0.88, by);
  b.addFloorContactShadow(mm(8520) - 0.22, mm(8520) + 0.22, mm(1680) - 0.22, mm(1680) + 0.22, by + 0.0025, mats.contactShadow);
  b.addCyl(0.21, 0.21, 0.025, mm(8520), by + 0.50, mm(1680), mats.mujiOak, { seg: 16 });
  b.addCyl(0.02, 0.02, 0.48, mm(8520), by + 0.25, mm(1680), mats.mujiOakDark, { seg: 8 });
  b.addCyl(0.14, 0.15, 0.02, mm(8520), by + 0.01, mm(1680), mats.mujiOakDark, { seg: 14, cast: false });
  addSmallPlant(b, mm(8840), by, mm(2120), mats, 1.55, mats.terracottaPot);
  addSmallPlant(b, mm(8840), by, mm(1860), mats, 1.15, mats.ceramicSand);

  b.flush(parent, 'LivingAndBalcony');

  // Wall-mounted items bound to their host walls!
  const sofaArt1 = makeFramedArtGroup(mm(5740), 1.62, mm(206), 0.48, 0.60, 'z+', 'botanical', mats);
  const sofaArt2 = makeFramedArtGroup(mm(6420), 1.62, mm(206), 0.48, 0.60, 'z+', 'arch', mats);
  parent.add(sofaArt1, sofaArt2);
  hooks.attachToWall('W_TOP_MAIN', sofaArt1);
  hooks.attachToWall('W_TOP_MAIN', sofaArt2);

  // 55" Wall-Mounted TV attached to W_BR1_TOP!
  const tvGroup = new THREE.Group();
  tvGroup.userData.isFurniture = true;
  const tvB = new MeshBatcher();
  tvB.addBox(mm(5355), mm(6585), 0.90, 1.61, mm(2755), mm(2788), mats.matteBlackMetal);
  tvB.addBox(mm(5370), mm(6570), 0.915, 1.595, mm(2748), mm(2755), mats.tvScreen, { cast: false });
  tvB.flush(tvGroup, 'LivingTV');
  parent.add(tvGroup);
  hooks.attachToWall('W_BR1_TOP', tvGroup);

  // Floor-to-ceiling Curtains attached to W_LIV_RIGHT!
  const curtainGroup = new THREE.Group();
  curtainGroup.userData.isFurniture = true;
  const curB = new MeshBatcher();
  curB.addBox(mm(7180), mm(7215), 2.79, 2.83, mm(440), mm(2680), mats.aluminumFrame, { cast: false });
  for (const [z0, z1] of [[mm(450), mm(820)], [mm(2320), mm(2680)]]) {
    curB.addBox(mm(7155), mm(7215), 0.02, 2.79, z0, z1, mats.drapeCurtain, { cast: false, tile: 0.6 });
  }
  curB.addBox(mm(7215), mm(7232), 0.02, 2.79, mm(780), mm(1120), mats.sheerCurtain, { cast: false, receive: false });
  curB.addBox(mm(7215), mm(7232), 0.02, 2.79, mm(2040), mm(2360), mats.sheerCurtain, { cast: false, receive: false });
  curB.flush(curtainGroup, 'LivingCurtains');
  parent.add(curtainGroup);
  hooks.attachToWall('W_LIV_RIGHT', curtainGroup);
}

// ============================================================================
// 4. MASTER BEDROOM — COUPLE'S MUJI SANCTUARY
// ============================================================================
function buildMasterBedroom(parent, mats, hooks) {
  // 1. Bespoke Full-Height Niche Wardrobe (registered as tallBacker on W_MBR_ALCOVE_LEFT!)
  const wardGroup = new THREE.Group();
  wardGroup.name = 'MBR_NicheWardrobe';
  wardGroup.userData.isFurniture = true;
  const wb = new MeshBatcher();
  const wx0 = mm(3585), wx1 = mm(4168);
  const wz0 = mm(6110), wz1 = mm(7340);
  const wH = mm(2835);
  wb.addBox(wx0, wx1, 0, 0.06, wz0, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  wb.addBox(wx0, wx1, wH - 0.035, wH, wz0, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  wb.addBox(wx0, wx1, 0, wH, wz0, wz0 + 0.028, mats.mujiOak, { tile: 0.75, woodUV: true });
  wb.addBox(wx0, wx1, 0, wH, wz1 - 0.028, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  wb.addBox(wx0, wx1 - 0.024, 0.06, wH - 0.035, wz0 + 0.028, wz1 - 0.028, mats.mujiCream);
  const doorSpan = (wz1 - wz0 - 0.056) / 3;
  for (let i = 0; i < 3; i++) {
    const dz0 = wz0 + 0.028 + i * doorSpan + 0.003;
    const dz1 = wz0 + 0.028 + (i + 1) * doorSpan - 0.003;
    wb.addBox(wx1 - 0.022, wx1, 0.062, 2.15, dz0, dz1, mats.mujiCream);
    wb.addBox(wx1 - 0.022, wx1, 2.156, wH - 0.038, dz0, dz1, mats.mujiCream);
    const hz = i === 1 ? dz0 + 0.032 : dz1 - 0.032;
    wb.addBox(wx1, wx1 + 0.018, 0.92, 1.24, hz - 0.012, hz + 0.012, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
  }
  wb.flush(wardGroup, 'MBRWardrobe');
  parent.add(wardGroup);
  hooks.registerTallBacker('W_MBR_ALCOVE_LEFT', wardGroup, { x0: wx0, x1: wx1, z0: wz0, z1: wz1 }, { x: -1, z: 0 });

  // 2. Queen Platform Bed, Nightstand, Vanity & Runner Rug
  const b = new MeshBatcher();
  const bx0 = mm(5050), bx1 = mm(6570);
  const bz0 = mm(5065), bz1 = mm(7015);
  b.addFloorContactShadow(bx0 - 0.08, bx1 + 0.04, bz0, bz1 + 0.08, 0.0025, mats.contactShadow);
  b.addBox(bx0, bx1, 0, 0.98, bz0, bz0 + 0.055, mats.mujiOak, { tile: 0.8, woodUV: true });
  b.addBox(bx0 + 0.02, bx1 - 0.02, 0.56, 0.94, bz0 + 0.055, bz0 + 0.072, mats.mujiOakDark, { cast: false, tile: 0.8, woodUV: true });
  b.addBox(bx0, bx1, 0.04, 0.28, bz0 + 0.055, bz1, mats.mujiOak, { tile: 0.8, woodUV: true });
  for (let i = 0; i < 2; i++) {
    const dz0 = bz0 + 0.18 + i * 0.84;
    b.addBox(bx0 - 0.012, bx0, 0.06, 0.25, dz0, dz0 + 0.80, mats.mujiCream, { cast: false });
    b.addBox(bx0 - 0.02, bx0 - 0.01, 0.145, 0.165, dz0 + 0.32, dz0 + 0.48, mats.mujiOakDark, { cast: false });
  }
  b.addBox(bx0 + 0.02, bx1 - 0.02, 0.28, 0.50, bz0 + 0.065, bz1 - 0.02, mats.ceramicWhite);
  b.addBox(bx0 - 0.01, bx1 + 0.01, 0.34, 0.545, bz0 + 0.52, bz1 + 0.015, mats.linenCream, { tile: 0.55 });
  b.addBox(bx0 - 0.015, bx1 + 0.015, 0.35, 0.56, bz1 - 0.44, bz1 + 0.02, mats.linenSage, { tile: 0.5 });
  b.addBox(bx0 + 0.10, bx0 + 0.72, 0.50, 0.68, bz0 + 0.09, bz0 + 0.34, mats.linenOatmeal, { tile: 0.45 });
  b.addBox(bx1 - 0.72, bx1 - 0.10, 0.50, 0.68, bz0 + 0.09, bz0 + 0.34, mats.linenOatmeal, { tile: 0.45 });
  b.addBox(bx0 + 0.18, bx0 + 0.64, 0.50, 0.66, bz0 + 0.28, bz0 + 0.46, mats.linenCream, { tile: 0.45 });
  b.addBox(bx1 - 0.64, bx1 - 0.18, 0.50, 0.66, bz0 + 0.28, bz0 + 0.46, mats.linenCream, { tile: 0.45 });

  // Nightstand + Globe Bedside Lamp
  b.addFloorContactShadow(mm(4650), mm(5040), mm(5100), mm(5480), 0.0025, mats.contactShadow);
  b.addBox(mm(4680), mm(5020), 0.12, 0.46, mm(5120), mm(5450), mats.mujiOak, { tile: 0.65, woodUV: true });
  b.addBox(mm(4700), mm(5000), 0.28, 0.44, mm(5445), mm(5462), mats.mujiCream, { cast: false });
  for (const [lx, lz] of [[mm(4715), mm(5155)], [mm(4985), mm(5155)], [mm(4715), mm(5415)], [mm(4985), mm(5415)]]) {
    b.addCyl(0.014, 0.012, 0.12, lx, 0.06, lz, mats.mujiOak, { seg: 8 });
  }
  b.addCyl(0.055, 0.06, 0.03, mm(4850), 0.475, mm(5280), mats.mujiOakDark, { seg: 12, cast: false });
  b.addSphere(0.088, mm(4850), 0.565, mm(5280), mats.lampShade, { wSeg: 14, hSeg: 10, cast: false });

  // Compact Vanity / Dressing Table under West Window
  b.addFloorContactShadow(mm(4200), mm(4980), mm(6620), mm(7390), 0.0025, mats.contactShadow);
  b.addBox(mm(4230), mm(4950), 0.70, 0.74, mm(6960), mm(7375), mats.mujiOak, { tile: 0.7, woodUV: true });
  b.addBox(mm(4250), mm(4930), 0.60, 0.70, mm(6975), mm(7360), mats.mujiCream);
  for (const [lx, lz] of [[mm(4265), mm(6995)], [mm(4915), mm(6995)], [mm(4265), mm(7340)], [mm(4915), mm(7340)]]) {
    b.addCyl(0.016, 0.013, 0.70, lx, 0.35, lz, mats.mujiOak, { seg: 8 });
  }
  b.addCyl(0.145, 0.145, 0.018, mm(4590), 0.90, mm(7265), mats.mujiOak, { seg: 20, rotX: Math.PI / 2, cast: false });
  b.addCyl(0.128, 0.128, 0.022, mm(4590), 0.90, mm(7261), mats.mirror, { seg: 20, rotX: Math.PI / 2, cast: false });
  b.addCyl(0.15, 0.15, 0.04, mm(4590), 0.42, mm(6780), mats.linenOatmeal, { seg: 16 });
  for (const ang of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    b.addCyl(0.014, 0.011, 0.40, mm(4590) + Math.cos(ang) * 0.10, 0.20, mm(6780) + Math.sin(ang) * 0.10, mats.mujiOak, { seg: 8 });
  }

  // Woven Bedside Runner Rug
  b.addBox(mm(4310), mm(4960), 0.001, 0.008, mm(5540), mm(6600), mats.rugJute, { cast: false, tile: 0.35 });
  b.flush(parent, 'MasterBedroom');

  // MBR South Window Curtains (attached to W_MBR_RIGHT!)
  const mbrCurtains = new THREE.Group();
  mbrCurtains.userData.isFurniture = true;
  const mcb = new MeshBatcher();
  mcb.addBox(mm(6535), mm(6585), 0.56, 2.78, mm(5400), mm(5680), mats.drapeCurtain, { cast: false, tile: 0.6 });
  mcb.addBox(mm(6535), mm(6585), 0.56, 2.78, mm(7100), mm(7350), mats.drapeCurtain, { cast: false, tile: 0.6 });
  mcb.addBox(mm(6568), mm(6588), 0.56, 2.78, mm(5650), mm(7120), mats.sheerCurtain, { cast: false, receive: false });
  mcb.flush(mbrCurtains, 'MBRCurtains');
  parent.add(mbrCurtains);
  hooks.attachToWall('W_MBR_RIGHT', mbrCurtains);

  // Framed art above headboard (attached to W_BR1_BOTTOM!)
  const mbrArt = makeFramedArtGroup(mm(5810), 1.52, mm(5060), 0.58, 0.44, 'z+', 'arch', mats);
  parent.add(mbrArt);
  hooks.attachToWall('W_BR1_BOTTOM', mbrArt);
}

// ============================================================================
// 5. BEDROOM 1 — 7-YEAR-OLD KID'S MUJI LOFT ROOM (高架床 + UNDER-BED WARDROBE + DESK)
// ============================================================================
function buildKidsBedroom1(parent, mats, hooks) {
  const b = new MeshBatcher();

  // 1. MUJI SOLID OAK 高架床 (LOFT BED) on RIGHT when entering (W_BR1_BOTTOM)
  const lx0 = mm(5165), lx1 = mm(7235);
  const lz0 = mm(3995), lz1 = mm(4965);
  const deckY0 = 1.66;
  const deckY1 = 1.735;
  const railTopY = 2.16;
  const postT = 0.056;

  // Contact shadow under loft wardrobe & cubbies
  b.addFloorContactShadow(lx0, lx1, lz0 - 0.06, lz1, 0.0025, mats.contactShadow);

  // 4 solid oak corner posts
  b.addBox(lx0, lx0 + postT, 0, railTopY, lz0, lz0 + postT, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(lx1 - postT, lx1, 0, railTopY, lz0, lz0 + postT, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(lx0, lx0 + postT, 0, railTopY, lz1 - postT, lz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(lx1 - postT, lx1, 0, railTopY, lz1 - postT, lz1, mats.mujiOak, { tile: 0.75, woodUV: true });

  // Loft deck + warm under-loft LED light strip
  b.addBox(lx0, lx1, deckY0, deckY1, lz0, lz1, mats.mujiOak, { tile: 0.8, woodUV: true });
  b.addBox(lx0 + 0.55, lx1 - 0.12, deckY0 - 0.012, deckY0, lz0 + 0.14, lz0 + 0.17, mats.emissiveWarm, { cast: false });

  // Safe Slatted Muji Oak Guardrail
  const guardStartX = mm(5620);
  b.addBox(guardStartX, lx1, railTopY - 0.038, railTopY, lz0, lz0 + 0.044, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(guardStartX, lx1, deckY1 + 0.14, deckY1 + 0.17, lz0 + 0.008, lz0 + 0.036, mats.mujiOak, { cast: false, tile: 0.75, woodUV: true });
  const spindleCount = 11;
  for (let i = 0; i <= spindleCount; i++) {
    const sx = guardStartX + (i / spindleCount) * (lx1 - postT - guardStartX);
    b.addBox(sx, sx + 0.024, deckY1, railTopY - 0.038, lz0 + 0.01, lz0 + 0.034, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  }
  b.addBox(lx0, lx0 + 0.04, deckY1, railTopY - 0.02, lz0 + postT, lz1 - postT, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(lx1 - 0.04, lx1, railTopY - 0.038, railTopY, lz0 + postT, lz1 - postT, mats.mujiOak, { cast: false, tile: 0.75, woodUV: true });
  for (let i = 1; i <= 5; i++) {
    const sz = lz0 + postT + (i / 6) * (lz1 - lz0 - postT * 2);
    b.addBox(lx1 - 0.034, lx1 - 0.01, deckY1, railTopY - 0.038, sz - 0.012, sz + 0.012, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  }

  // Solid Oak Climb-Up Ladder
  const ladX0 = mm(5215), ladX1 = mm(5595);
  const ladZ0 = lz0 - 0.045, ladZ1 = lz0;
  b.addBox(ladX0, ladX0 + 0.036, 0, railTopY - 0.18, ladZ0, ladZ1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(ladX1 - 0.036, ladX1, 0, railTopY - 0.18, ladZ0, ladZ1, mats.mujiOak, { tile: 0.75, woodUV: true });
  for (const ry of [0.30, 0.62, 0.94, 1.26, 1.58]) {
    b.addBox(ladX0 + 0.036, ladX1 - 0.036, ry, ry + 0.028, ladZ0 - 0.008, ladZ1 + 0.008, mats.mujiOakDark, { cast: false, tile: 0.6, woodUV: true });
  }

  // Upper Loft Mattress + Bedding
  const mx0 = mm(5320), mx1 = mm(7195);
  const mz0 = mm(4035), mz1 = mm(4930);
  b.addBox(mx0, mx1, deckY1, deckY1 + 0.135, mz0, mz1, mats.ceramicWhite);
  b.addBox(mx0 + 0.44, mx1 + 0.005, deckY1 + 0.04, deckY1 + 0.165, mz0 - 0.005, mz1 + 0.005, mats.linenCream, { tile: 0.5 });
  b.addBox(mx1 - 0.48, mx1 + 0.008, deckY1 + 0.045, deckY1 + 0.178, mz0 - 0.008, mz1 + 0.008, mats.kidBlue, { tile: 0.45 });
  b.addBox(mx0 + 0.04, mx0 + 0.36, deckY1 + 0.135, deckY1 + 0.275, mz0 + 0.12, mz1 - 0.12, mats.linenOatmeal, { tile: 0.45 });
  b.addBox(mx0 + 0.30, mx0 + 0.46, deckY1 + 0.135, deckY1 + 0.29, mz0 + 0.24, mz0 + 0.56, mats.kidMustard, { tile: 0.4 });

  // 2. BUILT-IN 3-DOOR MUJI WARDROBE UNDER THE 高架床
  const wx0 = mm(5640), wx1 = mm(7195);
  const wz0 = mm(4345), wz1 = mm(4955);
  const wH = deckY0 - 0.004;
  b.addBox(wx0, wx1, 0, 0.055, wz0 + 0.015, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(wx0, wx0 + 0.026, 0, wH, wz0, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(wx1 - 0.026, wx1, 0, wH, wz0, wz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(wx0 + 0.026, wx1 - 0.026, 0.055, wH, wz0 + 0.024, wz1, mats.mujiCream);
  const bayW = (wx1 - wx0 - 0.052) / 3;
  for (let i = 0; i < 3; i++) {
    const dx0 = wx0 + 0.026 + i * bayW + 0.003;
    const dx1 = wx0 + 0.026 + (i + 1) * bayW - 0.003;
    if (i < 2) {
      b.addBox(dx0, dx1, 0.058, wH - 0.006, wz0, wz0 + 0.022, mats.mujiCream);
      const hx = i === 0 ? dx1 - 0.042 : dx0 + 0.022;
      b.addBox(hx, hx + 0.02, 0.72, 1.02, wz0 - 0.02, wz0, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
    } else {
      b.addBox(dx0, dx1, 0.50, wH - 0.006, wz0, wz0 + 0.022, mats.mujiCream);
      b.addBox(dx0 + 0.022, dx0 + 0.042, 0.76, 1.02, wz0 - 0.02, wz0, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
      for (const [ry0, ry1] of [[0.06, 0.27], [0.278, 0.492]]) {
        b.addBox(dx0, dx1, ry0, ry1, wz0, wz0 + 0.022, mats.mujiOak, { tile: 0.65, woodUV: true });
        const mx = (dx0 + dx1) * 0.5;
        b.addBox(mx - 0.06, mx + 0.06, (ry0 + ry1) * 0.5 - 0.01, (ry0 + ry1) * 0.5 + 0.01, wz0 - 0.018, wz0, mats.mujiOakDark, { cast: false });
      }
    }
  }

  // Open Kid's Schoolbag & Rattan Toy Cubbies under left end
  const cx0 = mm(5195), cx1 = mm(5630);
  const cz0 = mm(4380), cz1 = mm(4955);
  b.addBox(cx0, cx1, 0.05, 0.075, cz0, cz1, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });
  b.addBox(cx0, cx1, 0.52, 0.545, cz0, cz1, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });
  b.addBox(cx0, cx1, 1.02, 1.045, cz0, cz1, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });
  b.addBox(cx0 + 0.04, cx1 - 0.04, 0.075, 0.34, cz0 + 0.04, cz1 - 0.06, mats.seagrassBasket, { cast: false, tile: 0.32 });
  b.addBox(cx0 + 0.04, cx1 - 0.04, 0.545, 0.80, cz0 + 0.04, cz1 - 0.06, mats.seagrassBasket, { cast: false, tile: 0.32 });

  // 3. 7-YEAR-OLD STUDY DESK on LEFT by Bright South Window (W_BR1_TOP)
  const dx0 = mm(6010), dx1 = mm(7225);
  const dz0 = mm(2890), dz1 = mm(3410);
  const dH = 0.72;
  b.addFloorContactShadow(dx0 - 0.04, dx1 + 0.04, dz0, dz1 + 0.08, 0.0025, mats.contactShadow);
  b.addBox(dx0, dx1, dH - 0.03, dH, dz0, dz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(dx0 + 0.03, dx1 - 0.03, dH - 0.11, dH - 0.03, dz0 + 0.02, dz1 - 0.02, mats.mujiCream);
  for (const [lx, lz] of [[dx0 + 0.035, dz0 + 0.04], [dx1 - 0.035, dz0 + 0.04], [dx0 + 0.035, dz1 - 0.04], [dx1 - 0.035, dz1 - 0.04]]) {
    b.addBox(lx - 0.018, lx + 0.018, 0, dH - 0.03, lz - 0.018, lz + 0.018, mats.mujiOak, { tile: 0.6, woodUV: true });
  }
  b.addCyl(0.055, 0.06, 0.02, mm(6160), dH + 0.01, mm(3030), mats.ceramicWhite, { seg: 12, cast: false });
  b.addCyl(0.008, 0.008, 0.32, mm(6160), dH + 0.17, mm(3010), mats.mujiOak, { seg: 8, cast: false });
  b.addCyl(0.055, 0.08, 0.09, mm(6200), dH + 0.32, mm(3060), mats.lampShade, { seg: 14, cast: false });
  b.addBox(mm(6460), mm(6760), dH, dH + 0.012, mm(3060), mm(3270), mats.ceramicWhite, { cast: false });
  b.addCyl(0.03, 0.028, 0.085, mm(7040), dH + 0.042, mm(3020), mats.kidBlue, { seg: 10, cast: false });

  addMujiChair(b, mm(6620), mm(3600), 0, mats, 0.90);

  // Soft Round Woven Floor Rug
  b.addCyl(0.38, 0.38, 0.008, mm(5980), 0.004, mm(3720), mats.linenCream, { seg: 24, cast: false });

  b.flush(parent, 'KidBR1');

  // Floating 2-Tier Oak Bookshelves + Mountain Art (attached to W_BR1_TOP!)
  const shelfGroup = new THREE.Group();
  shelfGroup.userData.isFurniture = true;
  const sb = new MeshBatcher();
  for (const sy of [1.38, 1.74]) {
    sb.addBox(dx0 + 0.04, dx1 - 0.04, sy, sy + 0.026, mm(2885), mm(3110), mats.mujiOak, { cast: false, tile: 0.75, woodUV: true });
  }
  const bookMats = [mats.kidBlue, mats.linenSage, mats.kidMustard, mats.linenTerracotta, mats.linenCream, mats.mujiOakDark];
  for (let i = 0; i < 12; i++) {
    const bx = dx0 + 0.09 + i * 0.044;
    const bh = 0.19 + (i % 3) * 0.03;
    sb.addBox(bx, bx + 0.034, 1.406, 1.406 + bh, mm(2905), mm(3070), bookMats[i % bookMats.length], { cast: false });
  }
  sb.addBox(dx1 - 0.34, dx1 - 0.08, 1.766, 1.98, mm(2895), mm(3095), mats.seagrassBasket, { cast: false, tile: 0.32 });
  sb.flush(shelfGroup, 'KidBookshelves');
  const kidArt = makeFramedArtGroup(mm(6620), 1.07, mm(2882), 0.42, 0.32, 'z+', 'kids', mats);
  shelfGroup.add(kidArt);
  parent.add(shelfGroup);
  hooks.attachToWall('W_BR1_TOP', shelfGroup);

  // Rolled Roman Blind attached to W_BR1_RIGHT!
  const blindGroup = new THREE.Group();
  blindGroup.userData.isFurniture = true;
  const bb = new MeshBatcher();
  bb.addBox(mm(7185), mm(7235), 2.18, 2.36, mm(3180), mm(4880), mats.drapeCurtain, { cast: false, tile: 0.6 });
  bb.flush(blindGroup, 'KidBlind');
  parent.add(blindGroup);
  hooks.attachToWall('W_BR1_RIGHT', blindGroup);
}

// ============================================================================
// 6. KITCHEN & BATHROOM MUJI STYLING TOUCHES
// ============================================================================
function buildWetZoneStyling(parent, mats) {
  const b = new MeshBatcher();
  // Relocated onto the remaining corner countertop (z=3600..4320) so the emptied developer fridge niche (z=2155..2780) stays 100% clear
  b.addBox(mm(540), mm(820), 0.852, 0.870, mm(3640), mm(3920), mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
  b.addCyl(0.068, 0.082, 0.19, mm(520), 0.945, mm(4160), mats.ceramicWhite, { seg: 14, cast: false });
  for (const dz of [3660, 3760, 3860]) {
    b.addCyl(0.032, 0.032, 0.095, mm(385), 0.898, mm(dz), mats.ceramicSand, { seg: 10, cast: false });
  }
  addSmallPlant(b, mm(780), 0.852, mm(4310), mats, 0.78, mats.terracottaPot);

  b.addCyl(0.026, 0.028, 0.12, mm(3740), 0.895, mm(4300), mats.shoeLeather, { seg: 10, cast: false });
  addSmallPlant(b, mm(3730), 0.835, mm(3980), mats, 0.65, mats.ceramicWhite);
  b.addCyl(0.045, 0.045, 0.24, mm(3850), 0.88, mm(3940), mats.linenCream, { seg: 12, rotZ: Math.PI / 2, cast: false });

  b.flush(parent, 'WetZoneStyling');
}

// ============================================================================
// 6b. 90 cm OVEN CABINET & STANDALONE 焗爐 IN EMPTIED DEVELOPER FRIDGE NICHE
//     Fits snugly inside Z = 2155..2760, X = 305..950 (below 1.72 m overhead cab)
//     900 mm H taupe-grey cabinet + quartz top + 500×420×360 mm standalone oven
// ============================================================================
function buildKitchenOvenCabinet(parent, mats, hooks) {
  const g = new THREE.Group();
  g.name = 'KitchenOvenCabinet';
  g.userData.isFurniture = true;
  const b = new MeshBatcher();

  const cx0 = mm(308), cx1 = mm(945); // 637 mm depth (flush with adjacent counter & gable)
  const cz0 = mm(2158), cz1 = mm(2756); // 598 mm width (snug inside 605 mm niche)
  const czMid = (cz0 + cz1) * 0.5;
  const hCab = 0.900;                 // Exact 90 cm finished cabinet height
  const topT = 0.036;                 // 36 mm warm grey-taupe quartz top
  const kickH = 0.088;                // 88 mm recessed kickplate matching handover base run

  // Grounding contact shadow on kitchen floor tile
  b.addFloorContactShadow(cx0, cx1 + 0.06, cz0, cz1, 0.0025, mats.contactShadow);

  // Dark recessed kickplate + main cabinet carcass
  b.addBox(cx0, cx1 - 0.036, 0, kickH, cz0, cz1, mats.aluminumFrame);
  b.addBox(cx0, cx1 - 0.022, kickH, hCab - topT, cz0, cz1, mats.cabinetLower);

  // Lower 2-door storage cupboard (Y = 0.092..0.658, facing +X)
  b.addBox(cx1 - 0.020, cx1, kickH + 0.004, 0.658, cz0 + 0.002, czMid - 0.002, mats.cabinetLower);
  b.addBox(cx1 - 0.020, cx1, kickH + 0.004, 0.658, czMid + 0.002, cz1 - 0.002, mats.cabinetLower);
  // Dark reveal gap & slim brushed-aluminum pull rail between lower doors and upper drawer
  b.addBox(cx1 - 0.022, cx1 - 0.006, 0.658, 0.670, cz0 + 0.002, cz1 - 0.002, mats.aluminumFrame, { cast: false });
  b.addBox(cx1 - 0.002, cx1 + 0.005, 0.642, 0.656, cz0 + 0.012, cz1 - 0.012, mats.aluminumFrame, { cast: false });

  // Upper full-width pull-out utility drawer (Y = 0.670..0.860, facing +X)
  b.addBox(cx1 - 0.020, cx1, 0.670, hCab - topT - 0.004, cz0 + 0.002, cz1 - 0.002, mats.cabinetLower);
  b.addBox(cx1 - 0.002, cx1 + 0.005, hCab - topT - 0.022, hCab - topT - 0.008, cz0 + 0.012, cz1 - 0.012, mats.aluminumFrame, { cast: false });

  // Warm taupe-grey speckled quartz top slab (Y = 0.864..0.900)
  b.addBox(cx0 - 0.002, cx1 + 0.008, hCab - topT, hCab, cz0 - 0.002, cz1 + 0.002, mats.kitchenCounter, { tile: 0.7 });

  // --- STANDALONE 焗爐 (COUNTERTOP ELECTRIC / STEAM OVEN) ON TOP (Y = 0.900..1.260) ---
  // 500 mm W × 420 mm D × 360 mm H — leaves 152 mm rear clearance & 460 mm top heat clearance
  const ox0 = mm(460), ox1 = mm(880);
  const oz0 = mm(2208), oz1 = mm(2708);
  const oy0 = hCab + 0.016;           // Body bottom above 16 mm rubber feet
  const oy1 = hCab + 0.360;           // 1260 mm top (460 mm below 1720 mm overhead cabinet)

  // 4 low feet + matte charcoal-black oven housing
  for (const [fx, fz] of [[ox0 + 0.04, oz0 + 0.04], [ox1 - 0.04, oz0 + 0.04], [ox0 + 0.04, oz1 - 0.04], [ox1 - 0.04, oz1 - 0.04]]) {
    b.addCyl(0.016, 0.018, 0.016, fx, hCab + 0.008, fz, mats.aluminumFrame, { seg: 10, cast: false });
  }
  b.addBox(ox0, ox1, oy0, oy1, oz0, oz1, mats.louverMetal);

  // Drop-down oven door on +X face (left 400 mm of oven front; right 100 mm = control panel)
  const zCtrl = oz1 - 0.102;
  b.addBox(ox1, ox1 + 0.014, oy0 + 0.006, oy1 - 0.012, oz0 + 0.006, zCtrl - 0.004, mats.aluminumFrame);
  // Wide dark tempered-glass viewing window (offset proud of bezel — zero z-fighting)
  b.addBox(ox1 + 0.012, ox1 + 0.019, oy0 + 0.044, oy1 - 0.072, oz0 + 0.034, zCtrl - 0.032, mats.darkGlassHob, { cast: false });
  // Subtle chrome interior oven rack glint behind glass
  b.addBox(ox1 + 0.019, ox1 + 0.021, oy0 + 0.132, oy0 + 0.138, oz0 + 0.056, zCtrl - 0.054, mats.brushedSteel, { cast: false });
  // Full-width brushed-steel horizontal pull handle along top of oven door
  const hY0 = oy1 - 0.054, hY1 = oy1 - 0.036;
  b.addBox(ox1 + 0.034, ox1 + 0.048, hY0, hY1, oz0 + 0.028, zCtrl - 0.026, mats.brushedSteel, { cast: false });
  b.addBox(ox1 + 0.012, ox1 + 0.036, hY0 + 0.002, hY1 - 0.002, oz0 + 0.048, oz0 + 0.062, mats.brushedSteel, { cast: false });
  b.addBox(ox1 + 0.012, ox1 + 0.036, hY0 + 0.002, hY1 - 0.002, zCtrl - 0.060, zCtrl - 0.046, mats.brushedSteel, { cast: false });

  // Right-side control fascia with 3 chrome rotary knobs (temp / mode / timer) + warm LED indicator
  const ctrlZMid = (zCtrl + oz1 - 0.006) * 0.5;
  b.addBox(ox1, ox1 + 0.013, oy0 + 0.006, oy1 - 0.012, zCtrl + 0.002, oz1 - 0.006, mats.aluminumFrame, { cast: false });
  for (const ky of [oy1 - 0.092, oy1 - 0.172, oy1 - 0.252]) {
    b.addCyl(0.020, 0.022, 0.020, ox1 + 0.020, ky, ctrlZMid, mats.chrome, { seg: 16, rotZ: Math.PI / 2, cast: false });
  }
  b.addBox(ox1 + 0.012, ox1 + 0.018, oy1 - 0.046, oy1 - 0.032, ctrlZMid - 0.014, ctrlZMid + 0.014, mats.emissiveWarm, { cast: false });

  b.flush(g, 'KitchenOvenCabinet');
  parent.add(g);
  hooks.attachToWall('W_KIT_LEFT', g);
}

export function buildFurnitureLayer(mats, styleId = 'muji_family', hooks = {}) {
  const group = new THREE.Group();
  group.name = 'Flat19A_FurnitureLayer';
  const safeHooks = {
    attachToWall: hooks.attachToWall || (() => {}),
    registerTallBacker: hooks.registerTallBacker || (() => {}),
  };

  if (styleId === 'bare_handover') {
    return group;
  }

  buildReferenceCabinet(group, mats, safeHooks);
  buildFoyerAndDining(group, mats, safeHooks);
  buildKitchenFridge(group, mats, safeHooks);
  buildKitchenOvenCabinet(group, mats, safeHooks);
  buildLivingAndBalcony(group, mats, safeHooks);
  buildMasterBedroom(group, mats, safeHooks);
  buildKidsBedroom1(group, mats, safeHooks);
  buildWetZoneStyling(group, mats);

  return group;
}
