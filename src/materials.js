import * as THREE from 'three';

/**
 * High-resolution procedural PBR CanvasTexture & Material Library.
 * 100% self-contained (zero external URLs, CSP-safe) with realistic wood grain,
 * plaster micro-texture, porcelain floor tiles, glossy ceramic wall tiles,
 * quartz countertops, brushed stainless steel, and laminated architectural glass.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Deterministic pseudo-random helper so renders look identical & natural
function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createOakFloorTextures() {
  const w = 1024;
  const h = 1024;
  const colorC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);

  const ctx = colorC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  const rand = mulberry32(1901);

  // Warm European natural oak base (URA eResidence handover engineered timber)
  ctx.fillStyle = '#c8a67d';
  ctx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const rows = 8; // 8 planks across 1024px (~150mm wide planks)
  const plankH = h / rows;

  for (let row = 0; row < rows; row++) {
    const y0 = row * plankH;
    const jointX = Math.floor(((row * 0.37 + 0.18) % 1) * w);
    const segments = [
      { x0: 0, x1: jointX },
      { x0: jointX, x1: w },
    ];

    for (const seg of segments) {
      const toneShift = (rand() - 0.5) * 20;
      const r = Math.min(255, Math.max(0, 200 + toneShift));
      const g = Math.min(255, Math.max(0, 164 + toneShift * 0.85));
      const b = Math.min(255, Math.max(0, 122 + toneShift * 0.65));

      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fillRect(seg.x0, y0, seg.x1 - seg.x0, plankH);

      const roughVal = 115 + Math.floor((rand() - 0.5) * 30);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(seg.x0, y0, seg.x1 - seg.x0, plankH);

      // Subtle elongated wood grain fibers
      const fiberCount = 55;
      for (let i = 0; i < fiberCount; i++) {
        const fy = y0 + rand() * plankH;
        const alpha = 0.04 + rand() * 0.07;
        const dark = rand() > 0.35;
        ctx.strokeStyle = dark
          ? `rgba(110, 74, 38, ${alpha})`
          : `rgba(236, 212, 178, ${alpha * 0.85})`;
        ctx.lineWidth = 0.8 + rand() * 2.2;
        ctx.beginPath();
        ctx.moveTo(seg.x0, fy);
        const wave = (rand() - 0.5) * 8;
        ctx.bezierCurveTo(
          seg.x0 + (seg.x1 - seg.x0) * 0.33, fy + wave,
          seg.x0 + (seg.x1 - seg.x0) * 0.66, fy - wave,
          seg.x1, fy + (rand() - 0.5) * 3
        );
        ctx.stroke();

        bCtx.strokeStyle = dark ? 'rgba(95,95,95,0.22)' : 'rgba(150,150,150,0.16)';
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(seg.x0, fy);
        bCtx.lineTo(seg.x1, fy);
        bCtx.stroke();
      }
    }

    // Plank seam grooves (micro-bevel)
    ctx.fillStyle = 'rgba(78, 52, 28, 0.55)';
    ctx.fillRect(0, y0, w, 2);
    ctx.fillRect(jointX, y0, 2, plankH);

    bCtx.fillStyle = '#282828';
    bCtx.fillRect(0, y0, w, 2.5);
    bCtx.fillRect(jointX, y0, 2.5, plankH);

    rCtx.fillStyle = '#dcdcdc';
    rCtx.fillRect(0, y0, w, 2.5);
    rCtx.fillRect(jointX, y0, 2.5, plankH);
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.62, 0.62); // world-unit scaling handled per mesh or ~1.6m repeat
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.copy(map.repeat);

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.copy(map.repeat);

  return { map, roughnessMap, bumpMap };
}

function createTileTextures({
  baseHex = '#dcd9d2',
  groutHex = '#b4b0a8',
  cols = 4,
  rows = 4,
  roughBase = 120,
  veinStrength = 0.06,
  seed = 77,
}) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const bumpC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);

  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#a0a0a0';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
  rCtx.fillRect(0, 0, size, size);

  const tw = size / cols;
  const th = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw;
      const y = r * th;
      // Subtle tile-to-tile tonal variation
      const d = (rand() - 0.5) * 10;
      ctx.fillStyle = d > 0 ? `rgba(255,255,255,${d / 255})` : `rgba(0,0,0,${-d / 255})`;
      ctx.fillRect(x, y, tw, th);

      // Soft stone/porcelain mottling
      for (let s = 0; s < 14; s++) {
        const sx = x + rand() * tw;
        const sy = y + rand() * th;
        const rad = 10 + rand() * 32;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        grad.addColorStop(0, `rgba(110,104,96,${veinStrength * rand()})`);
        grad.addColorStop(1, 'rgba(110,104,96,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, tw, th);
      }
    }
  }

  // Grout lines
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  bCtx.strokeStyle = '#303030';
  bCtx.lineWidth = 4;
  rCtx.strokeStyle = '#e5e5e5';
  rCtx.lineWidth = 4;

  for (let c = 0; c <= cols; c++) {
    const x = c * tw;
    for (const target of [ctx, bCtx, rCtx]) {
      target.beginPath();
      target.moveTo(x, 0);
      target.lineTo(x, size);
      target.stroke();
    }
  }
  for (let r = 0; r <= rows; r++) {
    const y = r * th;
    for (const target of [ctx, bCtx, rCtx]) {
      target.beginPath();
      target.moveTo(0, y);
      target.lineTo(size, y);
      target.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

function createPlasterBump() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rand = mulberry32(4242);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor((rand() - 0.5) * 18);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createWoodDoorTexture(baseRgb = [138, 96, 62], seed = 919) {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  const rand = mulberry32(seed);
  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 140; i++) {
    const x = rand() * 256;
    const alpha = 0.04 + rand() * 0.08;
    ctx.strokeStyle = rand() > 0.4 ? `rgba(55,32,16,${alpha})` : `rgba(225,190,150,${alpha * 0.7})`;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 14, 170, x + (rand() - 0.5) * 14, 340, x, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMaterials() {
  const oak = createOakFloorTextures();
  const kitchenFloor = createTileTextures({
    baseHex: '#d3d2ce',
    groutHex: '#a5a4a0',
    cols: 3, rows: 3,
    roughBase: 145,
    veinStrength: 0.08,
    seed: 101,
  });
  const kitchenWall = createTileTextures({
    baseHex: '#f2f0eb',
    groutHex: '#d5d2ca',
    cols: 4, rows: 8,
    roughBase: 55,
    veinStrength: 0.03,
    seed: 102,
  });
  const bathTile = createTileTextures({
    baseHex: '#dcd6cb',
    groutHex: '#b8b1a5',
    cols: 3, rows: 3,
    roughBase: 115,
    veinStrength: 0.1,
    seed: 202,
  });
  const balconyTile = createTileTextures({
    baseHex: '#7d8084',
    groutHex: '#56595d',
    cols: 4, rows: 4,
    roughBase: 185,
    veinStrength: 0.12,
    seed: 303,
  });

  const plasterBump = createPlasterBump();
  const entranceWoodMap = createWoodDoorTexture([118, 76, 46], 401);
  const interiorWoodMap = createWoodDoorTexture([176, 146, 114], 402);

  return {
    // Floors
    oakFloor: new THREE.MeshStandardMaterial({
      map: oak.map,
      roughnessMap: oak.roughnessMap,
      bumpMap: oak.bumpMap,
      bumpScale: 0.004,
      roughness: 0.58,
      metalness: 0.02,
    }),
    kitchenTile: new THREE.MeshStandardMaterial({
      map: kitchenFloor.map,
      roughnessMap: kitchenFloor.roughnessMap,
      bumpMap: kitchenFloor.bumpMap,
      bumpScale: 0.004,
      roughness: 0.62,
      metalness: 0.03,
    }),
    kitchenWallTile: new THREE.MeshStandardMaterial({
      map: kitchenWall.map,
      roughnessMap: kitchenWall.roughnessMap,
      bumpMap: kitchenWall.bumpMap,
      bumpScale: 0.002,
      roughness: 0.24,
      metalness: 0.05,
    }),
    bathTile: new THREE.MeshStandardMaterial({
      map: bathTile.map,
      roughnessMap: bathTile.roughnessMap,
      bumpMap: bathTile.bumpMap,
      bumpScale: 0.004,
      roughness: 0.45,
      metalness: 0.04,
    }),
    balconyTile: new THREE.MeshStandardMaterial({
      map: balconyTile.map,
      roughnessMap: balconyTile.roughnessMap,
      bumpMap: balconyTile.bumpMap,
      bumpScale: 0.006,
      roughness: 0.78,
      metalness: 0.04,
    }),

    // Walls & Architectural Shell
    interiorWall: new THREE.MeshStandardMaterial({
      color: 0xf4f1ea, // warm architectural white
      bumpMap: plasterBump,
      bumpScale: 0.0018,
      roughness: 0.88,
      metalness: 0.0,
    }),
    exteriorFacade: new THREE.MeshStandardMaterial({
      color: 0xd6d2c9, // URA modern neutral warm stone facade
      bumpMap: plasterBump,
      bumpScale: 0.003,
      roughness: 0.82,
      metalness: 0.02,
    }),
    cutSectionTop: new THREE.MeshStandardMaterial({
      color: 0x3b3f46, // crisp architectural maquette section-cut cap
      roughness: 0.72,
      metalness: 0.05,
    }),
    structuralSlab: new THREE.MeshStandardMaterial({
      color: 0xbcb9b2,
      roughness: 0.88,
      metalness: 0.02,
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: 0xfaf8f5,
      roughness: 0.92,
      metalness: 0.0,
    }),
    skirting: new THREE.MeshStandardMaterial({
      color: 0xf8f6f2,
      roughness: 0.48,
      metalness: 0.02,
    }),

    // Windows, Frames & Glass
    aluminumFrame: new THREE.MeshStandardMaterial({
      color: 0x32363c, // modern Hong Kong charcoal anodized aluminum
      roughness: 0.35,
      metalness: 0.78,
    }),
    glassClear: new THREE.MeshStandardMaterial({
      color: 0xd8eef5,
      opacity: 0.24,
      transparent: true,
      roughness: 0.08,
      metalness: 0.22,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    glassFrosted: new THREE.MeshStandardMaterial({
      color: 0xe6eff2,
      opacity: 0.62,
      transparent: true,
      roughness: 0.55,
      metalness: 0.05,
      depthWrite: false,
    }),
    glassBalustrade: new THREE.MeshStandardMaterial({
      color: 0xbce0ea,
      opacity: 0.34,
      transparent: true,
      roughness: 0.09,
      metalness: 0.24,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    glassShower: new THREE.MeshStandardMaterial({
      color: 0xdff2f6,
      opacity: 0.28,
      transparent: true,
      roughness: 0.08,
      metalness: 0.2,
      envMapIntensity: 1.4,
      depthWrite: false,
    }),

    // Doors
    doorEntrance: new THREE.MeshStandardMaterial({
      map: entranceWoodMap,
      roughness: 0.46,
      metalness: 0.05,
    }),
    doorInterior: new THREE.MeshStandardMaterial({
      map: interiorWoodMap,
      roughness: 0.52,
      metalness: 0.03,
    }),
    doorFrame: new THREE.MeshStandardMaterial({
      color: 0xeae5dc,
      roughness: 0.55,
      metalness: 0.02,
    }),

    // Developer Handover Fittings (Kitchen & Bath)
    cabinetLower: new THREE.MeshStandardMaterial({
      color: 0xc9bfb2, // warm taupe-beige matte laminate (URA modern palette)
      roughness: 0.42,
      metalness: 0.04,
    }),
    cabinetUpper: new THREE.MeshStandardMaterial({
      color: 0xe4dfd6, // warm alabaster matte upper cabinetry (distinct from white tile backsplash)
      roughness: 0.36,
      metalness: 0.05,
    }),
    quartzCounter: new THREE.MeshStandardMaterial({
      color: 0xf1efe9, // white engineered quartz stone
      roughness: 0.22,
      metalness: 0.06,
    }),
    vanityWood: new THREE.MeshStandardMaterial({
      map: interiorWoodMap,
      color: 0xdccbb8,
      roughness: 0.48,
      metalness: 0.04,
    }),
    ceramicWhite: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.04,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xebeff2,
      roughness: 0.12,
      metalness: 0.96,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xc9ced3,
      roughness: 0.28,
      metalness: 0.88,
    }),
    darkGlassHob: new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.1,
      metalness: 0.25,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xdde5ea,
      roughness: 0.04,
      metalness: 0.98,
    }),
    louverMetal: new THREE.MeshStandardMaterial({
      color: 0x454a52,
      roughness: 0.42,
      metalness: 0.72,
    }),
    acUnitBody: new THREE.MeshStandardMaterial({
      color: 0xe4e5e2,
      roughness: 0.55,
      metalness: 0.15,
    }),
    emissiveWarm: new THREE.MeshStandardMaterial({
      color: 0xfff7e6,
      emissive: 0xffe4b5,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),

    // =========================================================================
    // MUJI (無印風) FURNITURE & DECOR PBR PALETTE
    // =========================================================================
    mujiOak: new THREE.MeshStandardMaterial({
      map: createWoodDoorTexture([198, 159, 114], 701),
      roughness: 0.56,
      metalness: 0.02,
    }),
    mujiOakDark: new THREE.MeshStandardMaterial({
      map: createWoodDoorTexture([172, 134, 92], 702),
      roughness: 0.58,
      metalness: 0.02,
    }),
    mujiCream: new THREE.MeshStandardMaterial({
      color: 0xeae4d9, // warm Muji matte cream-ivory door panels (matches IMG_0190)
      roughness: 0.52,
      metalness: 0.02,
    }),
    mujiCreamLight: new THREE.MeshStandardMaterial({
      color: 0xf4f0e8,
      roughness: 0.62,
      metalness: 0.01,
    }),
    matteBlackMetal: new THREE.MeshStandardMaterial({
      color: 0x1d1f23, // crisp matte black aluminum glass door frames (IMG_0190)
      roughness: 0.36,
      metalness: 0.72,
    }),
    cabinetGlass: new THREE.MeshStandardMaterial({
      color: 0xe3edf0,
      opacity: 0.26,
      transparent: true,
      roughness: 0.08,
      metalness: 0.25,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    linenOatmeal: new THREE.MeshStandardMaterial({
      color: 0xd9cfc1, // Muji oatmeal cotton-linen sofa
      bumpMap: plasterBump,
      bumpScale: 0.004,
      roughness: 0.92,
      metalness: 0.0,
    }),
    linenCream: new THREE.MeshStandardMaterial({
      color: 0xf0ebe1, // washed cotton duvet & pillows
      bumpMap: plasterBump,
      bumpScale: 0.003,
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenSage: new THREE.MeshStandardMaterial({
      color: 0x9fae9b, // calm Muji muted sage green accent (cushions & kids bedding)
      bumpMap: plasterBump,
      bumpScale: 0.003,
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenTerracotta: new THREE.MeshStandardMaterial({
      color: 0xc69375, // warm clay/terracotta accent pillow & throw
      bumpMap: plasterBump,
      bumpScale: 0.003,
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenWarmGray: new THREE.MeshStandardMaterial({
      color: 0xbcb6ac,
      bumpMap: plasterBump,
      bumpScale: 0.003,
      roughness: 0.9,
      metalness: 0.0,
    }),
    rugJute: new THREE.MeshStandardMaterial({
      map: createTileTextures({
        baseHex: '#d8ccb9',
        groutHex: '#c4b69f',
        cols: 12, rows: 12,
        roughBase: 225,
        veinStrength: 0.08,
        seed: 808,
      }).map,
      roughness: 0.95,
      metalness: 0.0,
    }),
    sheerCurtain: new THREE.MeshStandardMaterial({
      color: 0xfbf9f4,
      opacity: 0.62,
      transparent: true,
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
    drapeCurtain: new THREE.MeshStandardMaterial({
      color: 0xdad2c4,
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
    tvScreen: new THREE.MeshStandardMaterial({
      color: 0x12151a,
      roughness: 0.14,
      metalness: 0.35,
      envMapIntensity: 1.2,
    }),
    foliageGreen: new THREE.MeshStandardMaterial({
      color: 0x5c7c52,
      roughness: 0.72,
      metalness: 0.0,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x769969,
      roughness: 0.68,
      metalness: 0.0,
    }),
    ceramicSand: new THREE.MeshStandardMaterial({
      color: 0xd8cfc2,
      roughness: 0.58,
      metalness: 0.02,
    }),
    terracottaPot: new THREE.MeshStandardMaterial({
      color: 0xb97c5c,
      roughness: 0.78,
      metalness: 0.0,
    }),
    seagrassBasket: new THREE.MeshStandardMaterial({
      color: 0xc2a87e,
      roughness: 0.92,
      metalness: 0.0,
    }),
    shoeLeather: new THREE.MeshStandardMaterial({
      color: 0x9c7b5c,
      roughness: 0.62,
      metalness: 0.04,
    }),
    lampShade: new THREE.MeshStandardMaterial({
      color: 0xf7f1e3,
      emissive: 0xffdfad,
      emissiveIntensity: 0.55,
      roughness: 0.85,
    }),
    kidBlue: new THREE.MeshStandardMaterial({
      color: 0x8ea7ba, // soft muted dusty-blue Muji kids accent
      roughness: 0.86,
      metalness: 0.0,
    }),
    kidMustard: new THREE.MeshStandardMaterial({
      color: 0xd6b16d,
      roughness: 0.84,
      metalness: 0.0,
    }),
  };
}
