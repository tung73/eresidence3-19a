import * as THREE from 'three';
import { mm } from './flat-spec.js';

/**
 * Phase 2 — Muji (無印風) Interior Design & Custom Carpentry for eResidence Tower 3, Flat 19A
 * Designed for a family of 3: Couple (Master Bedroom) + 7-year-old child (Bedroom 1).
 *
 * Includes the exact custom entryway/dining cabinet from reference photo `reference/cabinet-ref.jpeg`:
 *   - Placed flush on the Bathroom-Dining wall (X = 1960..3860, Z = 2420..2800, facing -Z),
 *     right beside the Corridor opening (X = 4175) with the matching wooden shoe-changing stool.
 *
 * Every piece is fitted to exact millimeter clearances so zero doors, windows, or fittings collide.
 */

export const DESIGN_STYLES = {
  muji_family: {
    id: 'muji_family',
    name: 'Muji Family (無印風)',
    description: 'Warm natural oak, matte cream carpentry, oatmeal linen, custom glass-display shoe cabinet & 7yo study room.',
  },
  bare_handover: {
    id: 'bare_handover',
    name: 'Handover Shell (Bare Flat)',
    description: 'URA handover condition with fixed kitchen & bathroom fittings only.',
  },
};

function addBox(parent, x0, x1, y0, y1, z0, z1, material, { cast = true, receive = true } = {}) {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return null;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rTop, rBot, h, x, y, z, material, { seg = 18, cast = true, receive = true } = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

// Small decorative Muji potted greenery (reusable for cabinet, shelves, balcony, kitchen)
function addSmallPlant(parent, x, y, z, mats, scale = 1.0, potMat = null) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const pMat = potMat || mats.ceramicSand;
  addCyl(g, 0.055, 0.044, 0.095, 0, 0.048, 0, pMat, { seg: 14 });
  // Soil
  addCyl(g, 0.05, 0.05, 0.01, 0, 0.092, 0, mats.shoeLeather, { seg: 12, cast: false });
  // Clustered foliage spheres
  const leaves = [
    [0, 0.145, 0, 0.052, mats.foliageGreen],
    [0.036, 0.132, 0.02, 0.04, mats.foliageLight],
    [-0.034, 0.135, 0.025, 0.038, mats.foliageGreen],
    [0.015, 0.14, -0.036, 0.04, mats.foliageLight],
    [-0.028, 0.125, -0.024, 0.034, mats.foliageGreen],
  ];
  for (const [lx, ly, lz, r, mat] of leaves) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    leaf.position.set(lx, ly, lz);
    leaf.castShadow = true;
    g.add(leaf);
  }
  parent.add(g);
}

// Tall indoor Muji plant (olive / ficus tree) in woven seagrass basket
function addTallIndoorPlant(parent, x, y, z, mats) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  // Woven seagrass basket
  addCyl(g, 0.175, 0.145, 0.30, 0, 0.15, 0, mats.seagrassBasket, { seg: 18 });
  addCyl(g, 0.16, 0.16, 0.02, 0, 0.285, 0, mats.shoeLeather, { seg: 14, cast: false });

  // Slender natural wooden trunk + 2 branches
  addCyl(g, 0.014, 0.022, 0.92, 0, 0.72, 0, mats.mujiOakDark, { seg: 10 });
  const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.013, 0.38, 8), mats.mujiOakDark);
  br1.position.set(0.08, 0.98, 0.04);
  br1.rotation.z = -0.45;
  g.add(br1);
  const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.34, 8), mats.mujiOakDark);
  br2.position.set(-0.07, 1.05, -0.05);
  br2.rotation.z = 0.42;
  g.add(br2);

  // Airy canopy clusters
  const crown = [
    [0, 1.24, 0, 0.17, mats.foliageGreen],
    [0.14, 1.14, 0.06, 0.14, mats.foliageLight],
    [-0.13, 1.18, -0.06, 0.13, mats.foliageGreen],
    [0.05, 1.04, -0.11, 0.12, mats.foliageLight],
    [-0.07, 1.32, 0.07, 0.12, mats.foliageLight],
    [0.09, 1.33, -0.04, 0.11, mats.foliageGreen],
  ];
  for (const [cx, cy, cz, r, mat] of crown) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    s.scale.set(1.1, 0.85, 1.1);
    s.position.set(cx, cy, cz);
    s.castShadow = true;
    g.add(s);
  }
  parent.add(g);
}

// Framed minimalist Muji / Japanese wabi-sabi canvas wall art
function createArtMaterial(variant) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(0, 0, 256, 320);

  if (variant === 'arch') {
    // Minimalist beige & terracotta Japanese geometric arch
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
    // Minimalist sage olive branch silhouette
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
    // Soft kids room mountain & sun illustration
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
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
}

function addFramedArt(parent, x, y, z, w, h, facing, variant, mats) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (facing === 'z-') g.rotation.y = Math.PI;
  else if (facing === 'x+') g.rotation.y = Math.PI / 2;
  else if (facing === 'x-') g.rotation.y = -Math.PI / 2;

  const ft = 0.022;
  const fd = 0.024;
  addBox(g, -w / 2, w / 2, h / 2 - ft, h / 2, 0, fd, mats.mujiOak, { cast: false });
  addBox(g, -w / 2, w / 2, -h / 2, -h / 2 + ft, 0, fd, mats.mujiOak, { cast: false });
  addBox(g, -w / 2, -w / 2 + ft, -h / 2, h / 2, 0, fd, mats.mujiOak, { cast: false });
  addBox(g, w / 2 - ft, w / 2, -h / 2, h / 2, 0, fd, mats.mujiOak, { cast: false });
  const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(w - ft * 2, h - ft * 2), createArtMaterial(variant));
  canvasMesh.position.z = fd * 0.55;
  g.add(canvasMesh);
  parent.add(g);
}

// Realistic Muji dining/study chair helper
function addMujiChair(parent, cx, cz, rotY, mats, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const sw = 0.43;
  const sd = 0.42;
  const sh = 0.44;
  const legR = 0.016;

  // 4 tapered natural oak legs
  addCyl(g, legR, legR * 0.8, sh, -sw / 2 + 0.04, sh / 2, -sd / 2 + 0.04, mats.mujiOak, { seg: 10 });
  addCyl(g, legR, legR * 0.8, sh, sw / 2 - 0.04, sh / 2, -sd / 2 + 0.04, mats.mujiOak, { seg: 10 });
  addCyl(g, legR, legR * 0.8, 0.78, -sw / 2 + 0.04, 0.39, sd / 2 - 0.04, mats.mujiOak, { seg: 10 });
  addCyl(g, legR, legR * 0.8, 0.78, sw / 2 - 0.04, 0.39, sd / 2 - 0.04, mats.mujiOak, { seg: 10 });

  // Seat frame + oatmeal linen cushion
  addBox(g, -sw / 2, sw / 2, sh - 0.025, sh, -sd / 2, sd / 2, mats.mujiOak);
  addBox(g, -sw / 2 + 0.015, sw / 2 - 0.015, sh, sh + 0.032, -sd / 2 + 0.015, sd / 2 - 0.02, mats.linenOatmeal);
  // Curved-feel Muji oak backrest rail
  addBox(g, -sw / 2 + 0.025, sw / 2 - 0.025, 0.67, 0.785, sd / 2 - 0.055, sd / 2 - 0.022, mats.mujiOak);

  parent.add(g);
}

// ============================================================================
// 1. EXACT CUSTOM MUJI CABINET FROM UPLOADED PHOTO (reference/cabinet-ref.jpeg)
//    Placed along TOP wall (W_TOP, Z = 202..582, facing +Z) right beside the Foyer!
// ============================================================================
function buildReferenceCabinet(parent, mats) {
  const g = new THREE.Group();
  g.name = 'CustomMujiCabinet_IMG0190';

  // Flush against W_TOP (Z = 202), facing +Z into Dining Room,
  // right beside the Entrance Foyer (X = 1950):
  //   - Viewer facing -Z toward cabinet sees:
  //       LEFT  (-X): Wooden shoe stool (X = 2010..2260) + 3-bay main section (X = 2295..3705)
  //       RIGHT (+X): Full-height tall cream storage column (X = 3705..4195)
  // Total cabinet width: 1900 mm (X = 2295..4195), depth: 380 mm (Z = 202..582), height: 2620 mm
  const xLeft = mm(2295);  // Viewer's LEFT (toward Entrance Foyer)
  const xSplit = mm(3705); // Boundary between 1410mm 3-bay section & 490mm tall column
  const xRight = mm(4195); // Viewer's RIGHT (toward Living Sofa)
  const zBack = mm(202);
  const zFront = mm(582);
  const hTotal = mm(2620);
  const frameT = 0.034; // Natural warm oak outer surround thickness

  // --- Outer Natural Oak Surround Frame (left, right, top) ---
  addBox(g, xLeft, xLeft + frameT, 0, hTotal, zBack, zFront, mats.mujiOak);
  addBox(g, xRight - frameT, xRight, 0, hTotal, zBack, zFront, mats.mujiOak);
  addBox(g, xLeft, xRight, hTotal - frameT, hTotal, zBack, zFront, mats.mujiOak);
  // Internal divider wall between 3-bay section & tall column
  addBox(g, xSplit - 0.012, xSplit + 0.012, 0, hTotal - frameT, zBack, zFront - 0.012, mats.mujiOak);

  // --- RIGHT COLUMN (Viewer's right: X = 3705..4195): Full-height Cream Storage Door + Upper Cupboard ---
  const rx0 = xSplit + 0.014;
  const rx1 = xRight - frameT - 0.003;
  // Oak base plinth
  addBox(g, rx0, rx1, 0, 0.055, zBack, zFront - 0.018, mats.mujiOak);
  // Carcass body
  addBox(g, rx0, rx1, 0.055, hTotal - frameT, zBack, zFront - 0.024, mats.mujiCream);
  // Lower tall matte cream door (Y = 0.055..1.98)
  addBox(g, rx0, rx1, 0.055, 1.976, zFront - 0.022, zFront, mats.mujiCream);
  // Upper matte cream door (Y = 1.984..2.584)
  addBox(g, rx0, rx1, 1.984, hTotal - frameT - 0.004, zFront - 0.022, zFront, mats.mujiCream);
  // Long vertical natural oak wooden handle on the inner left edge of the tall door (matches IMG_0190!)
  addBox(g, rx0 + 0.022, rx0 + 0.045, 0.86, 1.18, zFront, zFront + 0.022, mats.mujiOak);

  // --- LEFT 3-BAY MAIN SECTION (Viewer's left: X = 2295..3705) ---
  const bx0 = xLeft + frameT + 0.003;
  const bx1 = xSplit - 0.014;
  const bayW = (bx1 - bx0) / 3;

  // Tier 1: Bottom Open Shoe Kick-Space (Y = 0..0.205) with neatly lined shoes & Muji slippers!
  addBox(g, bx0, bx1, 0, 0.205, zBack, zBack + 0.02, mats.mujiOakDark, { cast: false });
  const shoePairs = [
    { x: bx0 + 0.16, mat: mats.shoeLeather, kind: 'sneaker' },
    { x: bx0 + 0.46, mat: mats.ceramicWhite, kind: 'sneaker' },
    { x: bx0 + 0.78, mat: mats.linenCream, kind: 'slipper' },
    { x: bx0 + 1.08, mat: mats.linenWarmGray, kind: 'slipper' },
  ];
  for (const sp of shoePairs) {
    for (const dx of [-0.048, 0.048]) {
      const shH = sp.kind === 'sneaker' ? 0.068 : 0.032;
      addBox(g, sp.x + dx - 0.036, sp.x + dx + 0.036, 0.004, shH, zFront - 0.26, zFront - 0.04, sp.mat);
      if (sp.kind === 'sneaker') {
        addBox(g, sp.x + dx - 0.037, sp.x + dx + 0.037, 0.002, 0.018, zFront - 0.264, zFront - 0.036, mats.ceramicWhite, { cast: false });
      }
    }
  }

  // Tier 2: 3 Lower Matte Cream Shoe Cabinet Doors (Y = 0.205..0.78) with vertical oak bar handles
  addBox(g, bx0, bx1, 0.205, 0.78, zBack, zFront - 0.024, mats.mujiCream);
  for (let i = 0; i < 3; i++) {
    const dx0 = bx0 + i * bayW + 0.003;
    const dx1 = bx0 + (i + 1) * bayW - 0.003;
    addBox(g, dx0, dx1, 0.208, 0.776, zFront - 0.022, zFront, mats.mujiCream);
    // Vertical oak pull handles (matching left double pair + right single door in IMG_0190!)
    const handleX = i === 0 ? dx1 - 0.042 : i === 1 ? dx0 + 0.022 : dx0 + 0.022;
    addBox(g, handleX, handleX + 0.02, 0.56, 0.73, zFront, zFront + 0.02, mats.mujiOak);
  }

  // Tier 3: 2 Wide Natural Oak Drawers (Y = 0.78..0.955) with horizontal oak bar pulls
  const drW = (bx1 - bx0) / 2;
  for (let i = 0; i < 2; i++) {
    const dx0 = bx0 + i * drW + 0.003;
    const dx1 = bx0 + (i + 1) * drW - 0.003;
    addBox(g, dx0, dx1, 0.784, 0.952, zFront - 0.024, zFront, mats.mujiOak);
    const midX = (dx0 + dx1) * 0.5;
    addBox(g, midX - 0.065, midX + 0.065, 0.858, 0.878, zFront, zFront + 0.02, mats.mujiOakDark);
  }
  // Oak top counter slab for C-niche
  addBox(g, bx0, bx1, 0.955, 0.985, zBack, zFront, mats.mujiOak);

  // Tier 4: Open Warm Oak C-Niche (Y = 0.985..1.47) with tray, keys, plants & warm LED strip!
  addBox(g, bx0, bx1, 0.985, 1.47, zBack, zBack + 0.022, mats.mujiOak); // warm oak back panel
  addBox(g, bx0, bx0 + 0.022, 0.985, 1.47, zBack, zFront, mats.mujiOak);
  addBox(g, bx1 - 0.022, bx1, 0.985, 1.47, zBack, zFront, mats.mujiOak);
  // Concealed warm under-cabinet LED glow along underside of glass box
  addBox(g, bx0 + 0.05, bx1 - 0.05, 1.458, 1.47, zBack + 0.11, zBack + 0.14, mats.emissiveWarm, { cast: false });

  // Niche Decor (matching IMG_0190: wooden catch-all tray + small plant on left, lush potted plant on right!)
  addBox(g, bx0 + 0.12, bx0 + 0.44, 0.986, 1.006, zFront - 0.23, zFront - 0.07, mats.mujiOakDark);
  addSmallPlant(g, bx0 + 0.16, 0.986, zFront - 0.17, mats, 0.82, mats.ceramicWhite);
  addSmallPlant(g, bx1 - 0.18, 0.986, zFront - 0.18, mats, 1.25, mats.ceramicSand);

  // Tier 5: 3 Matte-Black-Framed Glass Display Doors (Y = 1.47..1.98) with glass shelves & glassware!
  addBox(g, bx0, bx1, 1.47, 1.49, zBack, zFront, mats.mujiOak);
  addBox(g, bx0, bx1, 1.49, 1.98, zBack, zBack + 0.02, mats.mujiOak); // warm oak interior backing
  // Interior glass middle shelf across all 3 display boxes
  addBox(g, bx0 + 0.02, bx1 - 0.02, 1.71, 1.72, zBack + 0.025, zFront - 0.04, mats.cabinetGlass, { cast: false });

  const bf = 0.022; // crisp matte black aluminum frame width
  for (let i = 0; i < 3; i++) {
    const gx0 = bx0 + i * bayW + 0.003;
    const gx1 = bx0 + (i + 1) * bayW - 0.003;
    if (i > 0) addBox(g, gx0 - 0.01, gx0 + 0.006, 1.49, 1.97, zBack + 0.02, zFront - 0.03, mats.mujiOak);

    // Matte black aluminum door frame (top, bottom, left, right)
    addBox(g, gx0, gx1, 1.472, 1.472 + bf, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal);
    addBox(g, gx0, gx1, 1.976 - bf, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal);
    addBox(g, gx0, gx0 + bf, 1.472, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal);
    addBox(g, gx1 - bf, gx1, 1.472, 1.976, zFront - 0.02, zFront + 0.004, mats.matteBlackMetal);
    // Clear display glass pane
    addBox(g, gx0 + bf, gx1 - bf, 1.472 + bf, 1.976 - bf, zFront - 0.012, zFront - 0.004, mats.cabinetGlass, { cast: false });

    // Curated display items inside each glass box (matching IMG_0190 left -> right!)
    const midX = (gx0 + gx1) * 0.5;
    const itemZ = zFront - 0.19;
    if (i === 0) {
      // Viewer's leftmost glass box: tall wine glasses on both shelves!
      for (const shelfY of [1.495, 1.725]) {
        for (const dx of [-0.11, -0.02, 0.08]) {
          addCyl(g, 0.022, 0.022, 0.006, midX + dx, shelfY + 0.003, itemZ, mats.ceramicWhite, { seg: 10, cast: false });
          addCyl(g, 0.004, 0.004, 0.08, midX + dx, shelfY + 0.045, itemZ, mats.chrome, { seg: 8, cast: false });
          addCyl(g, 0.026, 0.016, 0.075, midX + dx, shelfY + 0.115, itemZ, mats.cabinetGlass, { seg: 12, cast: false });
        }
      }
    } else if (i === 1) {
      // Middle glass box: ceramic mugs below + clear tumblers above
      for (const dx of [-0.09, 0.05]) {
        addCyl(g, 0.036, 0.032, 0.085, midX + dx, 1.535, itemZ, mats.ceramicSand, { seg: 12, cast: false });
      }
      for (const dx of [-0.10, -0.02, 0.06, 0.13]) {
        addCyl(g, 0.024, 0.02, 0.09, midX + dx, 1.768, itemZ, mats.cabinetGlass, { seg: 10, cast: false });
      }
    } else {
      // Viewer's rightmost glass box: cute ceramic potted plant below + Muji cups above
      addSmallPlant(g, midX + 0.06, 1.495, itemZ, mats, 0.85, mats.ceramicWhite);
      addCyl(g, 0.032, 0.028, 0.072, midX - 0.10, 1.53, itemZ, mats.ceramicSand, { seg: 12, cast: false });
      for (const dx of [-0.09, 0.01, 0.11]) {
        addCyl(g, 0.03, 0.026, 0.078, midX + dx, 1.762, itemZ, mats.ceramicWhite, { seg: 12, cast: false });
      }
    }
  }

  // Tier 6: 3 Upper Matte Cream Storage Doors (Y = 1.984..2.584)
  addBox(g, bx0, bx1, 1.984, hTotal - frameT - 0.004, zBack, zFront - 0.024, mats.mujiCream);
  for (let i = 0; i < 3; i++) {
    const ux0 = bx0 + i * bayW + 0.003;
    const ux1 = bx0 + (i + 1) * bayW - 0.003;
    addBox(g, ux0, ux1, 1.984, hTotal - frameT - 0.004, zFront - 0.022, zFront, mats.mujiCream);
  }

  // --- Matching Cute Wooden Shoe-Changing Stool beside the Foyer edge (matches IMG_0190!) ---
  const stX0 = mm(2010);
  const stX1 = mm(2260);
  const stZ0 = mm(230);
  const stZ1 = mm(545);
  const stH = 0.42;
  addBox(g, stX0, stX1, stH - 0.026, stH, stZ0, stZ1, mats.mujiOak);
  addBox(g, stX0 + 0.025, stX1 - 0.025, 0.13, 0.148, stZ0 + 0.03, stZ1 - 0.03, mats.mujiOak);
  for (const [lx, lz] of [[stX0 + 0.028, stZ0 + 0.028], [stX1 - 0.028, stZ0 + 0.028], [stX0 + 0.028, stZ1 - 0.028], [stX1 - 0.028, stZ1 - 0.028]]) {
    addBox(g, lx - 0.015, lx + 0.015, 0, stH - 0.025, lz - 0.015, lz + 0.015, mats.mujiOak);
  }
  addBox(g, stX0 + 0.06, stX1 - 0.06, 0.148, 0.195, stZ0 + 0.08, stZ1 - 0.08, mats.linenWarmGray);

  parent.add(g);
}

// ============================================================================
// 2. ENTRANCE FOYER & DINING ROOM (DINING SWAPPED TO BATHROOM WALL W_BATH_TOP)
// ============================================================================
function buildFoyerAndDining(parent, mats) {
  const g = new THREE.Group();
  g.name = 'Muji_FoyerAndDining';

  // --- Entrance Foyer (X = 200..1950, Z = 200..1250) ---
  addBox(g, mm(420), mm(1080), 0.001, 0.008, mm(400), mm(960), mats.rugJute, { cast: false });
  addBox(g, mm(1080), mm(1760), 1.48, 1.54, mm(205), mm(225), mats.mujiOak, { cast: false });
  for (let i = 0; i < 5; i++) {
    const px = mm(1150 + i * 135);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 10), mats.mujiOakDark);
    peg.rotation.x = Math.PI / 2;
    peg.position.set(px, 1.51, mm(245));
    g.add(peg);
  }
  const mirrorRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 28), mats.mujiOak);
  mirrorRim.rotation.x = Math.PI / 2;
  mirrorRim.position.set(mm(1420), 1.88, mm(218));
  g.add(mirrorRim);
  const mirrorGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.028, 28), mats.mirror);
  mirrorGlass.rotation.x = Math.PI / 2;
  mirrorGlass.position.set(mm(1420), 1.88, mm(220));
  g.add(mirrorGlass);

  // --- Dining Set along W_BATH_TOP (X = 2300..3600, Z = 1750..2490) ---
  // Leaves generous walkway between Dining Chairs and Custom Muji Cabinet on W_TOP!
  const tx0 = mm(2300), tx1 = mm(3600);
  const tz0 = mm(1750), tz1 = mm(2490);
  const tH = 0.73;
  // Natural oak dining tabletop & apron
  addBox(g, tx0, tx1, tH - 0.032, tH, tz0, tz1, mats.mujiOak);
  addBox(g, tx0 + 0.06, tx1 - 0.06, tH - 0.085, tH - 0.032, tz0 + 0.06, tz1 - 0.06, mats.mujiOakDark);
  for (const [lx, lz] of [[tx0 + 0.07, tz0 + 0.07], [tx1 - 0.07, tz0 + 0.07], [tx0 + 0.07, tz1 - 0.07], [tx1 - 0.07, tz1 - 0.07]]) {
    addCyl(g, 0.026, 0.018, tH - 0.032, lx, (tH - 0.032) / 2, lz, mats.mujiOak, { seg: 12 });
  }
  // Tabletop Muji ceramic teapot, cups & oak fruit tray
  addBox(g, mm(2810), mm(3130), tH, tH + 0.015, mm(2020), mm(2220), mats.mujiOakDark, { cast: false });
  addCyl(g, 0.055, 0.065, 0.095, mm(2920), tH + 0.06, mm(2120), mats.ceramicSand, { seg: 14 });
  addCyl(g, 0.028, 0.024, 0.055, mm(3050), tH + 0.04, mm(2090), mats.ceramicWhite, { seg: 12, cast: false });
  addCyl(g, 0.028, 0.024, 0.055, mm(3050), tH + 0.04, mm(2160), mats.ceramicWhite, { seg: 12, cast: false });

  // Space-saving Muji Oak Dining Bench tucked along W_BATH_TOP (Z = 2460..2750)
  addBox(g, mm(2400), mm(3500), 0.41, 0.445, mm(2460), mm(2750), mats.mujiOak);
  addBox(g, mm(2420), mm(3480), 0.445, 0.47, mm(2475), mm(2735), mats.linenOatmeal);
  for (const lx of [mm(2470), mm(3430)]) {
    addBox(g, lx - 0.02, lx + 0.02, 0, 0.41, mm(2495), mm(2530), mats.mujiOak);
    addBox(g, lx - 0.02, lx + 0.02, 0, 0.41, mm(2680), mm(2715), mats.mujiOak);
  }
  // 2 Muji Oak Dining Chairs on front side of table (facing +Z toward W_BATH_TOP)
  addMujiChair(g, mm(2680), mm(1560), Math.PI, mats);
  addMujiChair(g, mm(3240), mm(1560), Math.PI, mats);

  // Minimalist Muji Oak & Linen Hanging Pendant Lamp centered over dining table
  addCyl(g, 0.005, 0.005, 0.78, mm(2950), 2.46, mm(2120), mats.aluminumFrame, { seg: 8, cast: false });
  addCyl(g, 0.12, 0.21, 0.18, mm(2950), 2.02, mm(2120), mats.lampShade, { seg: 24, cast: false });
  addCyl(g, 0.045, 0.045, 0.04, mm(2950), 2.13, mm(2120), mats.mujiOak, { seg: 14, cast: false });

  // Framed Muji wabi-sabi art pair on dining wall (W_BATH_TOP facing -Z)
  addFramedArt(g, mm(2660), 1.56, mm(2794), 0.46, 0.58, 'z-', 'arch', mats);
  addFramedArt(g, mm(3260), 1.56, mm(2794), 0.46, 0.58, 'z-', 'botanical', mats);

  parent.add(g);
}

// ============================================================================
// 3. LIVING ROOM & BALCONY (SOFA ON TOP WALL W_TOP · TV ON BOTTOM WALL W_BR1_TOP)
// ============================================================================
function buildLivingAndBalcony(parent, mats) {
  const g = new THREE.Group();
  g.name = 'Muji_LivingAndBalcony';

  // --- Handwoven Jute/Cotton Area Rug ---
  addBox(g, mm(5020), mm(7080), 0.001, 0.009, mm(720), mm(2280), mats.rugJute, { cast: false });

  // --- Muji 3-Seater Oatmeal Linen Sofa (SWAPPED to W_TOP: X = 5140..7080, Z = 215..1050, facing +Z!) ---
  const sx0 = mm(5140), sx1 = mm(7080);
  const sz0 = mm(215), sz1 = mm(1050);
  // Natural oak sofa base & 4 tapered legs
  addBox(g, sx0 + 0.02, sx1 - 0.02, 0.14, 0.21, sz0 + 0.02, sz1 - 0.03, mats.mujiOak);
  for (const [lx, lz] of [[sx0 + 0.08, sz0 + 0.08], [sx1 - 0.08, sz0 + 0.08], [sx0 + 0.08, sz1 - 0.08], [sx1 - 0.08, sz1 - 0.08]]) {
    addCyl(g, 0.024, 0.016, 0.14, lx, 0.07, lz, mats.mujiOak, { seg: 10 });
  }
  // Armrests & back frame against W_TOP (Z = 215)
  addBox(g, sx0, sx0 + 0.13, 0.21, 0.62, sz0, sz1 - 0.04, mats.linenOatmeal);
  addBox(g, sx1 - 0.13, sx1, 0.21, 0.62, sz0, sz1 - 0.04, mats.linenOatmeal);
  addBox(g, sx0 + 0.13, sx1 - 0.13, 0.21, 0.78, sz0, sz0 + 0.18, mats.linenOatmeal);
  // 3 plush seat cushions & 3 back cushions facing +Z
  const seatW = (sx1 - sx0 - 0.26) / 3;
  for (let i = 0; i < 3; i++) {
    const cx0 = sx0 + 0.13 + i * seatW + 0.006;
    const cx1 = sx0 + 0.13 + (i + 1) * seatW - 0.006;
    addBox(g, cx0, cx1, 0.21, 0.42, sz0 + 0.18, sz1, mats.linenOatmeal);
    addBox(g, cx0 + 0.01, cx1 - 0.01, 0.42, 0.80, sz0 + 0.17, sz0 + 0.34, mats.linenOatmeal);
  }
  // Cozy Muji throw pillows (sage green, cream, warm terracotta)
  const addPillow = (px, py, pz, rotY, rotX, mat) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.12), mat);
    p.position.set(px, py, pz);
    p.rotation.set(rotX, rotY, 0);
    p.castShadow = true;
    g.add(p);
  };
  addPillow(sx0 + 0.30, 0.56, sz0 + 0.40, -0.28, 0.18, mats.linenSage);
  addPillow(sx0 + 0.56, 0.55, sz0 + 0.42, -0.08, 0.15, mats.linenCream);
  addPillow(sx1 - 0.32, 0.56, sz0 + 0.40, 0.25, 0.18, mats.linenTerracotta);

  // Framed Muji art pair above Sofa on W_TOP (facing +Z)
  addFramedArt(g, mm(5740), 1.62, mm(206), 0.48, 0.60, 'z+', 'botanical', mats);
  addFramedArt(g, mm(6420), 1.62, mm(206), 0.48, 0.60, 'z+', 'arch', mats);

  // --- Muji Warm Rice-Paper / Linen Floor Lamp beside Sofa (X = 4860, Z = 480) ---
  addCyl(g, 0.14, 0.15, 0.025, mm(4860), 0.012, mm(480), mats.mujiOakDark, { seg: 18 });
  addCyl(g, 0.012, 0.015, 1.38, mm(4860), 0.70, mm(480), mats.mujiOak, { seg: 10 });
  addCyl(g, 0.15, 0.18, 0.30, mm(4860), 1.48, mm(480), mats.lampShade, { seg: 20, cast: false });

  // --- Muji Rounded Oak Coffee Table (X = 5620..6580, Z = 1360..1860) ---
  const ctx0 = mm(5620), ctx1 = mm(6580);
  const ctz0 = mm(1360), ctz1 = mm(1860);
  addBox(g, ctx0, ctx1, 0.35, 0.38, ctz0, ctz1, mats.mujiOak);
  addBox(g, ctx0 + 0.07, ctx1 - 0.07, 0.14, 0.16, ctz0 + 0.06, ctz1 - 0.06, mats.mujiOak);
  for (const [lx, lz] of [[ctx0 + 0.06, ctz0 + 0.06], [ctx1 - 0.06, ctz0 + 0.06], [ctx0 + 0.06, ctz1 - 0.06], [ctx1 - 0.06, ctz1 - 0.06]]) {
    addCyl(g, 0.02, 0.015, 0.35, lx, 0.175, lz, mats.mujiOak, { seg: 10 });
  }
  addBox(g, mm(5820), mm(6120), 0.38, 0.398, mm(1510), mm(1710), mats.mujiOakDark, { cast: false });
  addCyl(g, 0.032, 0.028, 0.065, mm(5930), 0.43, mm(1610), mats.ceramicSand, { seg: 12, cast: false });
  addBox(g, mm(6220), mm(6440), 0.38, 0.408, mm(1490), mm(1670), mats.linenCream, { cast: false });
  addBox(g, mm(6240), mm(6420), 0.408, 0.428, mm(1510), mm(1650), mats.linenSage, { cast: false });

  // --- Muji Low-Profile Slatted Oak TV Console (SWAPPED to W_BR1_TOP: X = 5120..6820, Z = 2405..2785, facing -Z!) ---
  const tvx0 = mm(5120), tvx1 = mm(6820);
  const tvz0 = mm(2405), tvz1 = mm(2785);
  addBox(g, tvx0, tvx1, 0.13, 0.44, tvz0, tvz1, mats.mujiOak);
  // Slatted oak door fronts + recessed cream drawer center facing -Z toward Sofa
  addBox(g, tvx0 + 0.56, tvx1 - 0.56, 0.15, 0.42, tvz0 - 0.012, tvz0 + 0.01, mats.mujiCream);
  for (let i = 0; i < 11; i++) {
    const lx = tvx0 + 0.04 + i * 0.046;
    addBox(g, lx, lx + 0.022, 0.155, 0.415, tvz0 - 0.014, tvz0 + 0.005, mats.mujiOakDark, { cast: false });
    const rx = tvx1 - 0.52 + i * 0.046;
    addBox(g, rx, rx + 0.022, 0.155, 0.415, tvz0 - 0.014, tvz0 + 0.005, mats.mujiOakDark, { cast: false });
  }
  for (const [lx, lz] of [[tvx0 + 0.06, tvz0 + 0.05], [tvx1 - 0.06, tvz0 + 0.05], [tvx0 + 0.06, tvz1 - 0.05], [tvx1 - 0.06, tvz1 - 0.05]]) {
    addCyl(g, 0.02, 0.014, 0.13, lx, 0.065, lz, mats.mujiOak, { seg: 10 });
  }
  addCyl(g, 0.032, 0.055, 0.18, tvx0 + 0.20, 0.53, mm(2590), mats.ceramicSand, { seg: 14 });
  addSmallPlant(g, tvx1 - 0.18, 0.44, mm(2580), mats, 0.85, mats.ceramicWhite);

  // --- 55" Ultra-Slim Wall-Mounted TV on W_BR1_TOP facing -Z toward Sofa ---
  addBox(g, mm(5355), mm(6585), 0.90, 1.61, mm(2755), mm(2788), mats.matteBlackMetal);
  addBox(g, mm(5370), mm(6570), 0.915, 1.595, mm(2748), mm(2755), mats.tvScreen, { cast: false });

  // --- Tall Indoor Olive/Ficus Plant in sunny South-West Living corner beside TV ---
  addTallIndoorPlant(g, mm(7035), 0, mm(2540), mats);

  // --- Floor-to-Ceiling Muji Sheer + Oatmeal Curtains framing Balcony Sliding Door ---
  addBox(g, mm(7180), mm(7215), 2.79, 2.83, mm(440), mm(2680), mats.aluminumFrame, { cast: false });
  for (const [z0, z1] of [[mm(450), mm(820)], [mm(2320), mm(2680)]]) {
    addBox(g, mm(7155), mm(7215), 0.02, 2.79, z0, z1, mats.drapeCurtain, { cast: false });
  }
  addBox(g, mm(7215), mm(7232), 0.02, 2.79, mm(780), mm(1120), mats.sheerCurtain, { cast: false });
  addBox(g, mm(7215), mm(7232), 0.02, 2.79, mm(2040), mm(2360), mats.sheerCurtain, { cast: false });

  // --- Balcony Muji Corner (X = 7420..9030, Z = 750..2380, floorY = -0.035) ---
  const by = -0.035;
  addMujiChair(g, mm(8550), mm(1080), -0.45, mats, 0.88);
  addCyl(g, 0.21, 0.21, 0.025, mm(8520), by + 0.50, mm(1680), mats.mujiOak, { seg: 18 });
  addCyl(g, 0.02, 0.02, 0.48, mm(8520), by + 0.25, mm(1680), mats.mujiOakDark, { seg: 10 });
  addCyl(g, 0.14, 0.15, 0.02, mm(8520), by + 0.01, mm(1680), mats.mujiOakDark, { seg: 16 });
  addSmallPlant(g, mm(8840), by, mm(2120), mats, 1.55, mats.terracottaPot);
  addSmallPlant(g, mm(8840), by, mm(1860), mats, 1.15, mats.ceramicSand);

  parent.add(g);
}

// ============================================================================
// 4. MASTER BEDROOM — COUPLE'S MUJI SANCTUARY (5ft Queen Bed + Built-in Niche Wardrobe)
// ============================================================================
function buildMasterBedroom(parent, mats) {
  const g = new THREE.Group();
  g.name = 'Muji_MasterBedroom';

  // --- 1. Bespoke Full-Height Muji Wardrobe in the exact 600 x 1250 mm alcove! ---
  // Alcove bounds: X = 3575..4175, Z = 6100..7350 -> flush with main MBR wall X = 4175!
  const wx0 = mm(3585), wx1 = mm(4168);
  const wz0 = mm(6110), wz1 = mm(7340);
  const wH = mm(2835);
  // Natural oak outer trim + plinth
  addBox(g, wx0, wx1, 0, 0.06, wz0, wz1, mats.mujiOak);
  addBox(g, wx0, wx1, wH - 0.035, wH, wz0, wz1, mats.mujiOak);
  addBox(g, wx0, wx1, 0, wH, wz0, wz0 + 0.028, mats.mujiOak);
  addBox(g, wx0, wx1, 0, wH, wz1 - 0.028, wz1, mats.mujiOak);
  // Carcass body
  addBox(g, wx0, wx1 - 0.024, 0.06, wH - 0.035, wz0 + 0.028, wz1 - 0.028, mats.mujiCream);
  // 3 full-height cream doors (lower wardrobe + upper luggage storage) with recessed oak vertical handles
  const doorSpan = (wz1 - wz0 - 0.056) / 3;
  for (let i = 0; i < 3; i++) {
    const dz0 = wz0 + 0.028 + i * doorSpan + 0.003;
    const dz1 = wz0 + 0.028 + (i + 1) * doorSpan - 0.003;
    addBox(g, wx1 - 0.022, wx1, 0.062, 2.15, dz0, dz1, mats.mujiCream);
    addBox(g, wx1 - 0.022, wx1, 2.156, wH - 0.038, dz0, dz1, mats.mujiCream);
    const hz = i === 1 ? dz0 + 0.032 : dz1 - 0.032;
    addBox(g, wx1, wx1 + 0.018, 0.92, 1.24, hz - 0.012, hz + 0.012, mats.mujiOak);
  }

  // --- 2. Muji Solid Oak Queen Platform Bed (1520 x 1950 mm, X = 5050..6570, Z = 5065..7015) ---
  const bx0 = mm(5050), bx1 = mm(6570);
  const bz0 = mm(5065), bz1 = mm(7015);
  // Slatted natural oak headboard against W_BR1_BOTTOM (Z = 5065)
  addBox(g, bx0, bx1, 0, 0.98, bz0, bz0 + 0.055, mats.mujiOak);
  addBox(g, bx0 + 0.02, bx1 - 0.02, 0.56, 0.94, bz0 + 0.055, bz0 + 0.072, mats.mujiOakDark, { cast: false });
  // Raised oak storage platform base with under-bed drawer faces on -X aisle side
  addBox(g, bx0, bx1, 0.04, 0.28, bz0 + 0.055, bz1, mats.mujiOak);
  for (let i = 0; i < 2; i++) {
    const dz0 = bz0 + 0.18 + i * 0.84;
    addBox(g, bx0 - 0.012, bx0, 0.06, 0.25, dz0, dz0 + 0.80, mats.mujiCream);
    addBox(g, bx0 - 0.02, bx0 - 0.01, 0.145, 0.165, dz0 + 0.32, dz0 + 0.48, mats.mujiOakDark, { cast: false });
  }
  // Plush mattress
  addBox(g, bx0 + 0.02, bx1 - 0.02, 0.28, 0.50, bz0 + 0.065, bz1 - 0.02, mats.ceramicWhite);
  // Washed-cotton cream duvet covering lower 75% of bed + soft sage folded bed runner
  addBox(g, bx0 - 0.01, bx1 + 0.01, 0.34, 0.545, bz0 + 0.52, bz1 + 0.015, mats.linenCream);
  addBox(g, bx0 - 0.015, bx1 + 0.015, 0.35, 0.56, bz1 - 0.44, bz1 + 0.02, mats.linenSage);
  // 4 layered Muji linen pillows against headboard
  addBox(g, bx0 + 0.10, bx0 + 0.72, 0.50, 0.68, bz0 + 0.09, bz0 + 0.34, mats.linenOatmeal);
  addBox(g, bx1 - 0.72, bx1 - 0.10, 0.50, 0.68, bz0 + 0.09, bz0 + 0.34, mats.linenOatmeal);
  addBox(g, bx0 + 0.18, bx0 + 0.64, 0.50, 0.66, bz0 + 0.28, bz0 + 0.46, mats.linenCream);
  addBox(g, bx1 - 0.64, bx1 - 0.18, 0.50, 0.66, bz0 + 0.28, bz0 + 0.46, mats.linenCream);

  // --- 3. Muji Oak Nightstand + Warm Globe Bedside Lamp (X = 4680..5020, Z = 5120..5450 — extra clear of open door!) ---
  addBox(g, mm(4680), mm(5020), 0.12, 0.46, mm(5120), mm(5450), mats.mujiOak);
  addBox(g, mm(4700), mm(5000), 0.28, 0.44, mm(5445), mm(5462), mats.mujiCream);
  for (const [lx, lz] of [[mm(4715), mm(5155)], [mm(4985), mm(5155)], [mm(4715), mm(5415)], [mm(4985), mm(5415)]]) {
    addCyl(g, 0.014, 0.012, 0.12, lx, 0.06, lz, mats.mujiOak, { seg: 8 });
  }
  // Frosted glass Muji bedside globe lamp
  addCyl(g, 0.055, 0.06, 0.03, mm(4850), 0.475, mm(5280), mats.mujiOakDark, { seg: 14 });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), mats.lampShade);
  globe.position.set(mm(4850), 0.565, mm(5280));
  g.add(globe);

  // --- 4. Compact Muji Oak Vanity / Dressing Table under West Window (X = 4230..4950, Z = 6960..7375) ---
  addBox(g, mm(4230), mm(4950), 0.70, 0.74, mm(6960), mm(7375), mats.mujiOak);
  addBox(g, mm(4250), mm(4930), 0.60, 0.70, mm(6975), mm(7360), mats.mujiCream);
  for (const [lx, lz] of [[mm(4265), mm(6995)], [mm(4915), mm(6995)], [mm(4265), mm(7340)], [mm(4915), mm(7340)]]) {
    addCyl(g, 0.016, 0.013, 0.70, lx, 0.35, lz, mats.mujiOak, { seg: 10 });
  }
  // Round tabletop wooden mirror (oak rim + reflective mirror glass face!) & small vanity stool
  const vMir = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.018, 22), mats.mujiOak);
  vMir.rotation.x = Math.PI / 2;
  vMir.position.set(mm(4590), 0.90, mm(7265));
  g.add(vMir);
  const vMirGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.022, 22), mats.mirror);
  vMirGlass.rotation.x = Math.PI / 2;
  vMirGlass.position.set(mm(4590), 0.90, mm(7261));
  g.add(vMirGlass);
  addCyl(g, 0.15, 0.15, 0.04, mm(4590), 0.42, mm(6780), mats.linenOatmeal, { seg: 16 });
  for (const ang of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    addCyl(g, 0.014, 0.011, 0.40, mm(4590) + Math.cos(ang) * 0.10, 0.20, mm(6780) + Math.sin(ang) * 0.10, mats.mujiOak, { seg: 8 });
  }

  // --- 5. Soft Woven Bedside Runner Rug & Curtains ---
  addBox(g, mm(4310), mm(4960), 0.001, 0.008, mm(5540), mm(6600), mats.rugJute, { cast: false });
  // South panoramic window curtains (X = 6525..6585)
  addBox(g, mm(6535), mm(6585), 0.56, 2.78, mm(5400), mm(5680), mats.drapeCurtain, { cast: false });
  addBox(g, mm(6535), mm(6585), 0.56, 2.78, mm(7100), mm(7350), mats.drapeCurtain, { cast: false });
  addBox(g, mm(6568), mm(6588), 0.56, 2.78, mm(5650), mm(7120), mats.sheerCurtain, { cast: false });
  // Framed minimalist art above headboard
  addFramedArt(g, mm(5810), 1.52, mm(5060), 0.58, 0.44, 'z+', 'arch', mats);

  parent.add(g);
}

// ============================================================================
// 5. BEDROOM 1 — 7-YEAR-OLD KID'S MUJI ROOM (2100 x 2100 mm)
//    - On RIGHT when entering (+Z, W_BR1_BOTTOM): Muji Oak 高架床 (Loft Bed)
//    - Underneath 高架床: Built-in 3-door Muji Wardrobe + drawers + schoolbag cubbies
//    - On LEFT by bright South window (-Z, W_BR1_TOP): Muji Study Desk + 2-tier bookshelves
//    - Door swing (X = 5150..5910, Z = 2940..3700) is 100% clear!
// ============================================================================
function buildKidsBedroom1(parent, mats) {
  const g = new THREE.Group();
  g.name = 'Muji_KidsBedroom1';

  // --- 1. MUJI SOLID OAK 高架床 (LOFT BED) on the RIGHT side when entering (W_BR1_BOTTOM) ---
  // Footprint: X = 5165..7235 (2070mm long) × Z = 3995..4965 (970mm deep), Deck Y = 1660..1730 mm
  const lx0 = mm(5165), lx1 = mm(7235);
  const lz0 = mm(3995), lz1 = mm(4965);
  const deckY0 = 1.66;
  const deckY1 = 1.735;
  const railTopY = 2.16;
  const postT = 0.056;

  // 4 sturdy solid oak structural corner posts (floor to guardrail top!)
  addBox(g, lx0, lx0 + postT, 0, railTopY, lz0, lz0 + postT, mats.mujiOak);
  addBox(g, lx1 - postT, lx1, 0, railTopY, lz0, lz0 + postT, mats.mujiOak);
  addBox(g, lx0, lx0 + postT, 0, railTopY, lz1 - postT, lz1, mats.mujiOak);
  addBox(g, lx1 - postT, lx1, 0, railTopY, lz1 - postT, lz1, mats.mujiOak);

  // Main horizontal loft deck & side oak fascia beams
  addBox(g, lx0, lx1, deckY0, deckY1, lz0, lz1, mats.mujiOak);
  // Subtle warm under-loft LED light strip illuminating the wardrobe & play zone
  addBox(g, lx0 + 0.55, lx1 - 0.12, deckY0 - 0.012, deckY0, lz0 + 0.14, lz0 + 0.17, mats.emissiveWarm, { cast: false });

  // Safe Slatted Muji Oak Guardrail along front (Z = lz0) with climb-in gap above ladder (X = 5165..5620)
  const guardStartX = mm(5620);
  addBox(g, guardStartX, lx1, railTopY - 0.038, railTopY, lz0, lz0 + 0.044, mats.mujiOak); // top handrail
  addBox(g, guardStartX, lx1, deckY1 + 0.14, deckY1 + 0.17, lz0 + 0.008, lz0 + 0.036, mats.mujiOak); // mid rail
  // Vertical safety spindles along front guardrail
  const spindleCount = 11;
  for (let i = 0; i <= spindleCount; i++) {
    const sx = guardStartX + (i / spindleCount) * (lx1 - postT - guardStartX);
    addBox(g, sx, sx + 0.024, deckY1, railTopY - 0.038, lz0 + 0.01, lz0 + 0.034, mats.mujiOak);
  }
  // End safety guardrails (left against wall & right against South window!)
  addBox(g, lx0, lx0 + 0.04, deckY1, railTopY - 0.02, lz0 + postT, lz1 - postT, mats.mujiOak);
  addBox(g, lx1 - 0.04, lx1, railTopY - 0.038, railTopY, lz0 + postT, lz1 - postT, mats.mujiOak);
  for (let i = 1; i <= 5; i++) {
    const sz = lz0 + postT + (i / 6) * (lz1 - lz0 - postT * 2);
    addBox(g, lx1 - 0.034, lx1 - 0.01, deckY1, railTopY - 0.038, sz - 0.012, sz + 0.012, mats.mujiOak);
  }

  // Solid Oak Climb-Up Ladder on front-left of loft bed (X = 5215..5595, flush to front rail!)
  const ladX0 = mm(5215), ladX1 = mm(5595);
  const ladZ0 = lz0 - 0.045, ladZ1 = lz0;
  addBox(g, ladX0, ladX0 + 0.036, 0, railTopY - 0.18, ladZ0, ladZ1, mats.mujiOak);
  addBox(g, ladX1 - 0.036, ladX1, 0, railTopY - 0.18, ladZ0, ladZ1, mats.mujiOak);
  for (const ry of [0.30, 0.62, 0.94, 1.26, 1.58]) {
    addBox(g, ladX0 + 0.036, ladX1 - 0.036, ry, ry + 0.028, ladZ0 - 0.008, ladZ1 + 0.008, mats.mujiOakDark);
  }

  // Upper Loft Mattress (3ft x 6ft single: X = 5320..7195, Z = 4035..4930) + Muji Bedding
  const mx0 = mm(5320), mx1 = mm(7195);
  const mz0 = mm(4035), mz1 = mm(4930);
  addBox(g, mx0, mx1, deckY1, deckY1 + 0.135, mz0, mz1, mats.ceramicWhite); // mattress
  addBox(g, mx0 + 0.44, mx1 + 0.005, deckY1 + 0.04, deckY1 + 0.165, mz0 - 0.005, mz1 + 0.005, mats.linenCream); // washed cotton duvet
  addBox(g, mx1 - 0.48, mx1 + 0.008, deckY1 + 0.045, deckY1 + 0.178, mz0 - 0.008, mz1 + 0.008, mats.kidBlue); // dusty-blue Muji throw
  // Pillows at head (left end, X = 5340..5680) + mustard accent cushion
  addBox(g, mx0 + 0.04, mx0 + 0.36, deckY1 + 0.135, deckY1 + 0.275, mz0 + 0.12, mz1 - 0.12, mats.linenOatmeal);
  addBox(g, mx0 + 0.30, mx0 + 0.46, deckY1 + 0.135, deckY1 + 0.29, mz0 + 0.24, mz0 + 0.56, mats.kidMustard);

  // --- 2. BUILT-IN MUJI WARDROBE UNDER THE 高架床 (X = 5640..7195, Z = 4345..4955, H = 1655 mm) ---
  // Recessed cleanly under the loft bed (depth 610 mm, doors facing -Z into open room!)
  const wx0 = mm(5640), wx1 = mm(7195);
  const wz0 = mm(4345), wz1 = mm(4955);
  const wH = deckY0 - 0.004;
  // Natural oak surround & plinth
  addBox(g, wx0, wx1, 0, 0.055, wz0 + 0.015, wz1, mats.mujiOak);
  addBox(g, wx0, wx0 + 0.026, 0, wH, wz0, wz1, mats.mujiOak);
  addBox(g, wx1 - 0.026, wx1, 0, wH, wz0, wz1, mats.mujiOak);
  // Wardrobe carcass
  addBox(g, wx0 + 0.026, wx1 - 0.026, 0.055, wH, wz0 + 0.024, wz1, mats.mujiCream);
  // 3 full-height matte cream wardrobe doors + 2 lower wide oak drawers on right bays!
  const bayW = (wx1 - wx0 - 0.052) / 3;
  for (let i = 0; i < 3; i++) {
    const dx0 = wx0 + 0.026 + i * bayW + 0.003;
    const dx1 = wx0 + 0.026 + (i + 1) * bayW - 0.003;
    if (i < 2) {
      // Full-height hanging clothes double doors (left + middle bays)
      addBox(g, dx0, dx1, 0.058, wH - 0.006, wz0, wz0 + 0.022, mats.mujiCream);
      const hx = i === 0 ? dx1 - 0.042 : dx0 + 0.022;
      addBox(g, hx, hx + 0.02, 0.72, 1.02, wz0 - 0.02, wz0, mats.mujiOak);
    } else {
      // Right bay: upper cream cupboard + 2 natural oak pull-out drawers for kid's folded clothes!
      addBox(g, dx0, dx1, 0.50, wH - 0.006, wz0, wz0 + 0.022, mats.mujiCream);
      addBox(g, dx0 + 0.022, dx0 + 0.042, 0.76, 1.02, wz0 - 0.02, wz0, mats.mujiOak);
      for (const [ry0, ry1] of [[0.06, 0.27], [0.278, 0.492]]) {
        addBox(g, dx0, dx1, ry0, ry1, wz0, wz0 + 0.022, mats.mujiOak);
        const mx = (dx0 + dx1) * 0.5;
        addBox(g, mx - 0.06, mx + 0.06, (ry0 + ry1) * 0.5 - 0.01, (ry0 + ry1) * 0.5 + 0.01, wz0 - 0.018, wz0, mats.mujiOakDark);
      }
    }
  }

  // Open Kid's Schoolbag & Rattan Toy Cubbies tucked under left end behind ladder (X = 5195..5630, Z = 4380..4955)
  const cx0 = mm(5195), cx1 = mm(5630);
  const cz0 = mm(4380), cz1 = mm(4955);
  addBox(g, cx0, cx1, 0.05, 0.075, cz0, cz1, mats.mujiOak);
  addBox(g, cx0, cx1, 0.52, 0.545, cz0, cz1, mats.mujiOak);
  addBox(g, cx0, cx1, 1.02, 1.045, cz0, cz1, mats.mujiOak);
  addBox(g, cx0 + 0.04, cx1 - 0.04, 0.075, 0.34, cz0 + 0.04, cz1 - 0.06, mats.seagrassBasket);
  addBox(g, cx0 + 0.04, cx1 - 0.04, 0.545, 0.80, cz0 + 0.04, cz1 - 0.06, mats.seagrassBasket);

  // --- 3. 7-YEAR-OLD MUJI STUDY DESK & BOOKSHELVES on LEFT by Bright South Window (W_BR1_TOP) ---
  // Positioned at X = 6010..7225 (1215 mm wide!), Z = 2890..3410 (520 mm deep) -> 100% clear of open door (X <= 5910)!
  const dx0 = mm(6010), dx1 = mm(7225);
  const dz0 = mm(2890), dz1 = mm(3410);
  const dH = 0.72;
  // Solid oak tabletop & twin under-desk cream drawers
  addBox(g, dx0, dx1, dH - 0.03, dH, dz0, dz1, mats.mujiOak);
  addBox(g, dx0 + 0.03, dx1 - 0.03, dH - 0.11, dH - 0.03, dz0 + 0.02, dz1 - 0.02, mats.mujiCream);
  for (const [lx, lz] of [[dx0 + 0.035, dz0 + 0.04], [dx1 - 0.035, dz0 + 0.04], [dx0 + 0.035, dz1 - 0.04], [dx1 - 0.035, dz1 - 0.04]]) {
    addBox(g, lx - 0.018, lx + 0.018, 0, dH - 0.03, lz - 0.018, lz + 0.018, mats.mujiOak);
  }
  // Warm Muji study lamp, open sketchbook & colorful pencil cup
  addCyl(g, 0.055, 0.06, 0.02, mm(6160), dH + 0.01, mm(3030), mats.ceramicWhite, { seg: 14 });
  addCyl(g, 0.008, 0.008, 0.32, mm(6160), dH + 0.17, mm(3010), mats.mujiOak, { seg: 8 });
  addCyl(g, 0.055, 0.08, 0.09, mm(6200), dH + 0.32, mm(3060), mats.lampShade, { seg: 16, cast: false });
  addBox(g, mm(6460), mm(6760), dH, dH + 0.012, mm(3060), mm(3270), mats.ceramicWhite, { cast: false });
  addCyl(g, 0.03, 0.028, 0.085, mm(7040), dH + 0.042, mm(3020), mats.kidBlue, { seg: 12, cast: false });

  // Ergonomic Muji Kid's Study Chair facing -Z toward desk (tucked cleanly in aisle!)
  addMujiChair(g, mm(6620), mm(3600), 0, mats, 0.90);

  // 2-Tier Floating Oak Bookshelf above desk (Y = 1.38 & 1.74 — cleanly below the A/C unit at Y = 2.48!)
  for (const sy of [1.38, 1.74]) {
    addBox(g, dx0 + 0.04, dx1 - 0.04, sy, sy + 0.026, mm(2885), mm(3110), mats.mujiOak);
  }
  const bookMats = [mats.kidBlue, mats.linenSage, mats.kidMustard, mats.linenTerracotta, mats.linenCream, mats.mujiOakDark];
  for (let i = 0; i < 12; i++) {
    const bx = dx0 + 0.09 + i * 0.044;
    const bh = 0.19 + (i % 3) * 0.03;
    addBox(g, bx, bx + 0.034, 1.406, 1.406 + bh, mm(2905), mm(3070), bookMats[i % bookMats.length], { cast: false });
  }
  addBox(g, dx1 - 0.34, dx1 - 0.08, 1.766, 1.98, mm(2895), mm(3095), mats.seagrassBasket, { cast: false });
  addFramedArt(g, mm(6620), 1.07, mm(2882), 0.42, 0.32, 'z+', 'kids', mats);

  // --- 4. Soft Round Woven Floor Rug & Linen Window Blind ---
  addCyl(g, 0.38, 0.38, 0.008, mm(5980), 0.004, mm(3720), mats.linenCream, { seg: 28, cast: false });
  addBox(g, mm(7185), mm(7235), 2.18, 2.36, mm(3180), mm(4880), mats.drapeCurtain, { cast: false });

  parent.add(g);
}

// ============================================================================
// 6. KITCHEN & BATHROOM MUJI STYLING TOUCHES
// ============================================================================
function buildWetZoneStyling(parent, mats) {
  const g = new THREE.Group();
  g.name = 'Muji_KitchenAndBathStyling';

  // Kitchen countertop Muji essentials (Y = 0.85 counter surface)
  // Solid oak chopping board + minimalist white electric kettle + ceramic spice jars
  addBox(g, mm(500), mm(820), 0.852, 0.872, mm(2280), mm(2600), mats.mujiOak, { cast: false });
  addCyl(g, 0.068, 0.082, 0.19, mm(560), 0.945, mm(3680), mats.ceramicWhite, { seg: 16 });
  for (const dz of [2400, 2500, 2600]) {
    addCyl(g, 0.032, 0.032, 0.095, mm(385), 0.898, mm(dz), mats.ceramicSand, { seg: 12, cast: false });
  }
  // Small potted rosemary herb on window sill beside kitchen sink
  addSmallPlant(g, mm(780), 0.852, mm(4310), mats, 0.78, mats.terracottaPot);

  // Bathroom Muji touches (rolled cotton towels & soap pump on vanity)
  addCyl(g, 0.026, 0.028, 0.12, mm(3740), 0.895, mm(4300), mats.shoeLeather, { seg: 12, cast: false }); // amber soap dispenser
  addSmallPlant(g, mm(3730), 0.835, mm(3980), mats, 0.65, mats.ceramicWhite);
  // Rolled cream bath towel on bathroom vanity edge
  const towel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 14), mats.linenCream);
  towel.rotation.z = Math.PI / 2;
  towel.position.set(mm(3850), 0.88, mm(3940));
  g.add(towel);

  parent.add(g);
}

export function buildFurnitureLayer(mats, styleId = 'muji_family') {
  const group = new THREE.Group();
  group.name = 'Flat19A_FurnitureLayer';

  if (styleId === 'bare_handover') {
    return group;
  }

  buildReferenceCabinet(group, mats);
  buildFoyerAndDining(group, mats);
  buildLivingAndBalcony(group, mats);
  buildMasterBedroom(group, mats);
  buildKidsBedroom1(group, mats);
  buildWetZoneStyling(group, mats);

  return group;
}
