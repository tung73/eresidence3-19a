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
 *   - Custom Muji Cabinet (IMG_0190) on W_TOP_MAIN beside Foyer + Dining Table on W_BATH_TOP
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

// ============================================================================
// 1. EXACT CUSTOM MUJI CABINET FROM UPLOADED PHOTO (reference/cabinet-ref.jpeg)
//    Placed along TOP wall (W_TOP_MAIN, Z = 202..582, facing +Z) right beside Foyer!
// ============================================================================
function buildReferenceCabinet(parent, mats, hooks) {
  const g = new THREE.Group();
  g.name = 'CustomMujiCabinet_IMG0190';
  g.userData.isFurniture = true;
  const b = new MeshBatcher();

  const xLeft = mm(2295);
  const xSplit = mm(3705);
  const xRight = mm(4195);
  const zBack = mm(202);
  const zFront = mm(582);
  const hTotal = mm(2620);
  const frameT = 0.034;

  // Grounding contact shadow along cabinet & stool base
  b.addFloorContactShadow(mm(1990), mm(4230), zBack, zFront + 0.09, 0.0025, mats.contactShadow);

  // Outer Natural Oak Surround Frame (directional woodUV!)
  b.addBox(xLeft, xLeft + frameT, 0, hTotal, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(xRight - frameT, xRight, 0, hTotal, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(xLeft, xRight, hTotal - frameT, hTotal, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(xSplit - 0.012, xSplit + 0.012, 0, hTotal - frameT, zBack, zFront - 0.012, mats.mujiOak, { tile: 0.75, woodUV: true });

  // RIGHT COLUMN (X = 3705..4195): Full-height Cream Storage Door + Upper Cupboard
  const rx0 = xSplit + 0.014;
  const rx1 = xRight - frameT - 0.003;
  b.addBox(rx0, rx1, 0, 0.055, zBack, zFront - 0.018, mats.mujiOak, { tile: 0.65, woodUV: true });
  b.addBox(rx0, rx1, 0.055, hTotal - frameT, zBack, zFront - 0.024, mats.mujiCream);
  b.addBox(rx0, rx1, 0.055, 1.976, zFront - 0.022, zFront, mats.mujiCream);
  b.addBox(rx0, rx1, 1.984, hTotal - frameT - 0.004, zFront - 0.022, zFront, mats.mujiCream);
  b.addBox(rx0 + 0.022, rx0 + 0.045, 0.86, 1.18, zFront, zFront + 0.022, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });

  // LEFT 3-BAY MAIN SECTION (X = 2295..3705)
  const bx0 = xLeft + frameT + 0.003;
  const bx1 = xSplit - 0.014;
  const bayW = (bx1 - bx0) / 3;

  // Tier 1: Open Shoe Kick-Space with shoes & Muji slippers
  b.addBox(bx0, bx1, 0, 0.205, zBack, zBack + 0.02, mats.mujiOakDark, { cast: false, tile: 0.75, woodUV: true });
  const shoePairs = [
    { x: bx0 + 0.16, mat: mats.shoeLeather, kind: 'sneaker' },
    { x: bx0 + 0.46, mat: mats.ceramicWhite, kind: 'sneaker' },
    { x: bx0 + 0.78, mat: mats.linenCream, kind: 'slipper' },
    { x: bx0 + 1.08, mat: mats.linenWarmGray, kind: 'slipper' },
  ];
  for (const sp of shoePairs) {
    for (const dx of [-0.048, 0.048]) {
      const shH = sp.kind === 'sneaker' ? 0.068 : 0.032;
      b.addBox(sp.x + dx - 0.036, sp.x + dx + 0.036, 0.004, shH, zFront - 0.26, zFront - 0.04, sp.mat, { cast: false });
      if (sp.kind === 'sneaker') {
        b.addBox(sp.x + dx - 0.037, sp.x + dx + 0.037, 0.002, 0.018, zFront - 0.264, zFront - 0.036, mats.ceramicWhite, { cast: false });
      }
    }
  }

  // Tier 2: 3 Lower Matte Cream Shoe Cabinet Doors
  b.addBox(bx0, bx1, 0.205, 0.78, zBack, zFront - 0.024, mats.mujiCream);
  for (let i = 0; i < 3; i++) {
    const dx0 = bx0 + i * bayW + 0.003;
    const dx1 = bx0 + (i + 1) * bayW - 0.003;
    b.addBox(dx0, dx1, 0.208, 0.776, zFront - 0.022, zFront, mats.mujiCream);
    const handleX = i === 0 ? dx1 - 0.042 : dx0 + 0.022;
    b.addBox(handleX, handleX + 0.02, 0.56, 0.73, zFront, zFront + 0.02, mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
  }

  // Tier 3: 2 Wide Natural Oak Drawers
  const drW = (bx1 - bx0) / 2;
  for (let i = 0; i < 2; i++) {
    const dx0 = bx0 + i * drW + 0.003;
    const dx1 = bx0 + (i + 1) * drW - 0.003;
    b.addBox(dx0, dx1, 0.784, 0.952, zFront - 0.024, zFront, mats.mujiOak, { tile: 0.7, woodUV: true });
    const midX = (dx0 + dx1) * 0.5;
    b.addBox(midX - 0.065, midX + 0.065, 0.858, 0.878, zFront, zFront + 0.02, mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  }
  b.addBox(bx0, bx1, 0.955, 0.985, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });

  // Tier 4: Open Warm Oak C-Niche with tray, plants & LED strip
  b.addBox(bx0, bx1, 0.985, 1.47, zBack, zBack + 0.022, mats.mujiOak, { tile: 0.8, woodUV: true });
  b.addBox(bx0, bx0 + 0.022, 0.985, 1.47, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(bx1 - 0.022, bx1, 0.985, 1.47, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(bx0 + 0.05, bx1 - 0.05, 1.458, 1.47, zBack + 0.11, zBack + 0.14, mats.emissiveWarm, { cast: false });

  b.addBox(bx0 + 0.12, bx0 + 0.44, 0.986, 1.006, zFront - 0.23, zFront - 0.07, mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  addSmallPlant(b, bx0 + 0.16, 0.986, zFront - 0.17, mats, 0.82, mats.ceramicWhite);
  addSmallPlant(b, bx1 - 0.18, 0.986, zFront - 0.18, mats, 1.25, mats.ceramicSand);

  // Tier 5: 3 Matte-Black-Framed Glass Display Doors + Glassware
  b.addBox(bx0, bx1, 1.47, 1.49, zBack, zFront, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(bx0, bx1, 1.49, 1.98, zBack, zBack + 0.02, mats.mujiOak, { tile: 0.8, woodUV: true });
  b.addBox(bx0 + 0.02, bx1 - 0.02, 1.71, 1.72, zBack + 0.025, zFront - 0.04, mats.cabinetGlass, { cast: false, receive: false });

  const bf = 0.022;
  for (let i = 0; i < 3; i++) {
    const gx0 = bx0 + i * bayW + 0.003;
    const gx1 = bx0 + (i + 1) * bayW - 0.003;
    if (i > 0) b.addBox(gx0 - 0.01, gx0 + 0.006, 1.49, 1.97, zBack + 0.02, zFront - 0.03, mats.mujiOak, { cast: false, tile: 0.7, woodUV: true });

    b.addBox(gx0, gx1, 1.472, 1.472 + bf, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal, { cast: false });
    b.addBox(gx0, gx1, 1.976 - bf, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal, { cast: false });
    b.addBox(gx0, gx0 + bf, 1.472, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal, { cast: false });
    b.addBox(gx1 - bf, gx1, 1.472, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal, { cast: false });
    b.addBox(gx0 + bf, gx1 - bf, 1.472 + bf, 1.976 - bf, zFront - 0.012, zFront - 0.004, mats.cabinetGlass, { cast: false, receive: false });

    const midX = (gx0 + gx1) * 0.5;
    const itemZ = zFront - 0.19;
    if (i === 0) {
      for (const shelfY of [1.495, 1.725]) {
        for (const dx of [-0.11, -0.02, 0.08]) {
          b.addCyl(0.022, 0.022, 0.006, midX + dx, shelfY + 0.003, itemZ, mats.ceramicWhite, { seg: 8, cast: false });
          b.addCyl(0.004, 0.004, 0.08, midX + dx, shelfY + 0.045, itemZ, mats.chrome, { seg: 6, cast: false });
          b.addCyl(0.026, 0.016, 0.075, midX + dx, shelfY + 0.115, itemZ, mats.cabinetGlass, { seg: 10, cast: false, receive: false });
        }
      }
    } else if (i === 1) {
      for (const dx of [-0.09, 0.05]) {
        b.addCyl(0.036, 0.032, 0.085, midX + dx, 1.535, itemZ, mats.ceramicSand, { seg: 10, cast: false });
      }
      for (const dx of [-0.10, -0.02, 0.06, 0.13]) {
        b.addCyl(0.024, 0.02, 0.09, midX + dx, 1.768, itemZ, mats.cabinetGlass, { seg: 8, cast: false, receive: false });
      }
    } else {
      addSmallPlant(b, midX + 0.06, 1.495, itemZ, mats, 0.85, mats.ceramicWhite);
      b.addCyl(0.032, 0.028, 0.072, midX - 0.10, 1.53, itemZ, mats.ceramicSand, { seg: 10, cast: false });
      for (const dx of [-0.09, 0.01, 0.11]) {
        b.addCyl(0.03, 0.026, 0.078, midX + dx, 1.762, itemZ, mats.ceramicWhite, { seg: 10, cast: false });
      }
    }
  }

  // Tier 6: 3 Upper Matte Cream Storage Doors
  b.addBox(bx0, bx1, 1.984, hTotal - frameT - 0.004, zBack, zFront - 0.024, mats.mujiCream);
  for (let i = 0; i < 3; i++) {
    const ux0 = bx0 + i * bayW + 0.003;
    const ux1 = bx0 + (i + 1) * bayW - 0.003;
    b.addBox(ux0, ux1, 1.984, hTotal - frameT - 0.004, zFront - 0.022, zFront, mats.mujiCream);
  }

  // Wooden Shoe-Changing Stool beside Foyer edge
  const stX0 = mm(2010), stX1 = mm(2260);
  const stZ0 = mm(230), stZ1 = mm(545);
  const stH = 0.42;
  b.addBox(stX0, stX1, stH - 0.026, stH, stZ0, stZ1, mats.mujiOak, { tile: 0.6, woodUV: true });
  b.addBox(stX0 + 0.025, stX1 - 0.025, 0.13, 0.148, stZ0 + 0.03, stZ1 - 0.03, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  for (const [lx, lz] of [[stX0 + 0.028, stZ0 + 0.028], [stX1 - 0.028, stZ0 + 0.028], [stX0 + 0.028, stZ1 - 0.028], [stX1 - 0.028, stZ1 - 0.028]]) {
    b.addBox(lx - 0.015, lx + 0.015, 0, stH - 0.025, lz - 0.015, lz + 0.015, mats.mujiOak, { cast: false, tile: 0.6, woodUV: true });
  }
  b.addBox(stX0 + 0.06, stX1 - 0.06, 0.148, 0.195, stZ0 + 0.08, stZ1 - 0.08, mats.linenWarmGray, { cast: false });

  b.flush(g, 'MujiCabinet');
  parent.add(g);
  hooks.registerTallBacker('W_TOP_MAIN', g, { x0: xLeft, x1: xRight, z0: zBack, z1: zFront }, { x: 0, z: -1 });
}

// ============================================================================
// 2. ENTRANCE FOYER & DINING ROOM (DINING ON BATHROOM WALL W_BATH_TOP)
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

  // Dining Set along W_BATH_TOP (X = 2300..3600, Z = 1750..2490)
  const tx0 = mm(2300), tx1 = mm(3600);
  const tz0 = mm(1750), tz1 = mm(2490);
  const tH = 0.73;
  b.addFloorContactShadow(tx0 - 0.06, tx1 + 0.06, tz0 - 0.06, tz1 + 0.28, 0.0025, mats.contactShadow);
  b.addBox(tx0, tx1, tH - 0.032, tH, tz0, tz1, mats.mujiOak, { tile: 0.85, woodUV: true });
  b.addBox(tx0 + 0.06, tx1 - 0.06, tH - 0.085, tH - 0.032, tz0 + 0.06, tz1 - 0.06, mats.mujiOakDark, { tile: 0.75, woodUV: true });
  for (const [lx, lz] of [[tx0 + 0.07, tz0 + 0.07], [tx1 - 0.07, tz0 + 0.07], [tx0 + 0.07, tz1 - 0.07], [tx1 - 0.07, tz1 - 0.07]]) {
    b.addCyl(0.026, 0.018, tH - 0.032, lx, (tH - 0.032) / 2, lz, mats.mujiOak, { seg: 10 });
  }
  b.addBox(mm(2810), mm(3130), tH, tH + 0.015, mm(2020), mm(2220), mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  b.addCyl(0.055, 0.065, 0.095, mm(2920), tH + 0.06, mm(2120), mats.ceramicSand, { seg: 12, cast: false });
  b.addCyl(0.028, 0.024, 0.055, mm(3050), tH + 0.04, mm(2090), mats.ceramicWhite, { seg: 10, cast: false });
  b.addCyl(0.028, 0.024, 0.055, mm(3050), tH + 0.04, mm(2160), mats.ceramicWhite, { seg: 10, cast: false });

  // Dining Bench along W_BATH_TOP
  b.addBox(mm(2400), mm(3500), 0.41, 0.445, mm(2460), mm(2750), mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(mm(2420), mm(3480), 0.445, 0.47, mm(2475), mm(2735), mats.linenOatmeal, { tile: 0.5 });
  for (const lx of [mm(2470), mm(3430)]) {
    b.addBox(lx - 0.02, lx + 0.02, 0, 0.41, mm(2495), mm(2530), mats.mujiOak, { tile: 0.6, woodUV: true });
    b.addBox(lx - 0.02, lx + 0.02, 0, 0.41, mm(2680), mm(2715), mats.mujiOak, { tile: 0.6, woodUV: true });
  }
  addMujiChair(b, mm(2680), mm(1560), Math.PI, mats);
  addMujiChair(b, mm(3240), mm(1560), Math.PI, mats);

  // Hanging Linen Pendant Lamp
  b.addCyl(0.005, 0.005, 0.78, mm(2950), 2.46, mm(2120), mats.aluminumFrame, { seg: 6, cast: false });
  b.addCyl(0.12, 0.21, 0.18, mm(2950), 2.02, mm(2120), mats.lampShade, { seg: 20, cast: false });
  b.addCyl(0.045, 0.045, 0.04, mm(2950), 2.13, mm(2120), mats.mujiOak, { seg: 12, cast: false });

  b.flush(parent, 'FoyerAndDining');

  // Framed art on W_BATH_TOP (attached to W_BATH_TOP so it hides cleanly on wall cutaway!)
  const art1 = makeFramedArtGroup(mm(2660), 1.56, mm(2794), 0.46, 0.58, 'z-', 'arch', mats);
  const art2 = makeFramedArtGroup(mm(3260), 1.56, mm(2794), 0.46, 0.58, 'z-', 'botanical', mats);
  parent.add(art1, art2);
  hooks.attachToWall('W_BATH_TOP', art1);
  hooks.attachToWall('W_BATH_TOP', art2);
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

  // Rounded Oak Coffee Table
  const ctx0 = mm(5620), ctx1 = mm(6580);
  const ctz0 = mm(1360), ctz1 = mm(1860);
  b.addFloorContactShadow(ctx0 - 0.05, ctx1 + 0.05, ctz0 - 0.05, ctz1 + 0.05, 0.010, mats.contactShadow);
  b.addBox(ctx0, ctx1, 0.35, 0.38, ctz0, ctz1, mats.mujiOak, { tile: 0.75, woodUV: true });
  b.addBox(ctx0 + 0.07, ctx1 - 0.07, 0.14, 0.16, ctz0 + 0.06, ctz1 - 0.06, mats.mujiOak, { tile: 0.75, woodUV: true });
  for (const [lx, lz] of [[ctx0 + 0.06, ctz0 + 0.06], [ctx1 - 0.06, ctz0 + 0.06], [ctx0 + 0.06, ctz1 - 0.06], [ctx1 - 0.06, ctz1 - 0.06]]) {
    b.addCyl(0.02, 0.015, 0.35, lx, 0.175, lz, mats.mujiOak, { seg: 8 });
  }
  b.addBox(mm(5820), mm(6120), 0.38, 0.398, mm(1510), mm(1710), mats.mujiOakDark, { cast: false, tile: 0.5, woodUV: true });
  b.addCyl(0.032, 0.028, 0.065, mm(5930), 0.43, mm(1610), mats.ceramicSand, { seg: 10, cast: false });
  b.addBox(mm(6220), mm(6440), 0.38, 0.408, mm(1490), mm(1670), mats.linenCream, { cast: false });
  b.addBox(mm(6240), mm(6420), 0.408, 0.428, mm(1510), mm(1650), mats.linenSage, { cast: false });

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
  b.addBox(mm(500), mm(820), 0.852, 0.872, mm(2280), mm(2600), mats.mujiOak, { cast: false, tile: 0.5, woodUV: true });
  b.addCyl(0.068, 0.082, 0.19, mm(560), 0.945, mm(3680), mats.ceramicWhite, { seg: 14, cast: false });
  for (const dz of [2400, 2500, 2600]) {
    b.addCyl(0.032, 0.032, 0.095, mm(385), 0.898, mm(dz), mats.ceramicSand, { seg: 10, cast: false });
  }
  addSmallPlant(b, mm(780), 0.852, mm(4310), mats, 0.78, mats.terracottaPot);

  b.addCyl(0.026, 0.028, 0.12, mm(3740), 0.895, mm(4300), mats.shoeLeather, { seg: 10, cast: false });
  addSmallPlant(b, mm(3730), 0.835, mm(3980), mats, 0.65, mats.ceramicWhite);
  b.addCyl(0.045, 0.045, 0.24, mm(3850), 0.88, mm(3940), mats.linenCream, { seg: 12, rotZ: Math.PI / 2, cast: false });

  b.flush(parent, 'WetZoneStyling');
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
  buildLivingAndBalcony(group, mats, safeHooks);
  buildMasterBedroom(group, mats, safeHooks);
  buildKidsBedroom1(group, mats, safeHooks);
  buildWetZoneStyling(group, mats);

  return group;
}
