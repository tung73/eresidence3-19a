import * as THREE from 'three';

/**
 * Photorealistic Procedural PBR Material & Tangent-Space Normal Map Library.
 * 100% self-contained (zero external URLs, CSP-safe) and optimized for fast startup (<150ms)
 * and crisp 60 FPS mobile/desktop shading:
 *   - True RGB tangent-space normal maps (3x3 Sobel from procedural heightfields)
 *   - True-scale 150mm Hong Kong engineered white-oak planks with cathedral grain & knots
 *   - Seamless horizontal-fiber Muji Japanese oak for world-UV carpentry
 *   - Braided woven jute rug, cross-thread linen fabrics, and interlaced rattan baskets
 *   - Micro-roller matte architectural plaster, Carrara quartz stone, and stone/porcelain tiles
 *   - Soft baked contact ambient-occlusion shadow decals
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Converts a grayscale heightfield canvas into a seamless tileable tangent-space RGB normal map.
 */
function heightToNormalTexture(heightCanvas, strength = 2.0, repeat = 1) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const outC = makeCanvas(w, h);
  const outCtx = outC.getContext('2d');
  const out = outCtx.createImageData(w, h);
  const dst = out.data;

  const sample = (x, y) => {
    const wx = (x + w) % w;
    const wy = (y + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      dst[idx] = ((-dx * invLen) * 0.5 + 0.5) * 255;
      dst[idx + 1] = ((dy * invLen) * 0.5 + 0.5) * 255;
      dst[idx + 2] = ((dz * invLen) * 0.5 + 0.5) * 255;
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(outC);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Engineered European White Oak Floor (true 150mm plank width when tiled at 1.2m world UV).
 * Includes warm plank-to-plank tonal shift, subtle cathedral grain, tiny knots, satin sheen & V-groove bevels.
 */
function createOakFloorTextures() {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);

  const ctx = colorC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = mulberry32(1901);

  ctx.fillStyle = '#c5a279';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#848484';
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#c0c0c0';
  hCtx.fillRect(0, 0, size, size);

  const rows = 8; // 8 planks across 1.2m = exact 150mm wide oak strips
  const plankH = size / rows;

  for (let row = 0; row < rows; row++) {
    const y0 = row * plankH;
    const jointX = Math.floor(((row * 0.37 + 0.19) % 1) * size);
    const segments = [
      { x0: 0, x1: jointX },
      { x0: jointX, x1: size },
    ];

    for (const seg of segments) {
      const segW = seg.x1 - seg.x0;
      const tone = (rand() - 0.5) * 24;
      const r = Math.min(255, Math.max(0, 198 + tone));
      const g = Math.min(255, Math.max(0, 162 + tone * 0.84));
      const b = Math.min(255, Math.max(0, 120 + tone * 0.65));

      ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
      ctx.fillRect(seg.x0, y0, segW, plankH);

      // Gentle length-wise sheen gradient per plank
      const plankGrad = ctx.createLinearGradient(seg.x0, y0, seg.x1, y0);
      plankGrad.addColorStop(0, 'rgba(255,244,225,0.06)');
      plankGrad.addColorStop(0.5, 'rgba(120,80,40,0.04)');
      plankGrad.addColorStop(1, 'rgba(255,244,225,0.05)');
      ctx.fillStyle = plankGrad;
      ctx.fillRect(seg.x0, y0, segW, plankH);

      const roughVal = 112 + Math.floor((rand() - 0.5) * 26);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(seg.x0, y0, segW, plankH);

      // Layered cathedral grain + fine pores
      ctx.save();
      ctx.beginPath();
      ctx.rect(seg.x0, y0, segW, plankH);
      ctx.clip();

      const fiberCount = 34;
      for (let i = 0; i < fiberCount; i++) {
        const fy = y0 + rand() * plankH;
        const alpha = 0.05 + rand() * 0.09;
        const dark = rand() > 0.32;
        ctx.strokeStyle = dark
          ? `rgba(104, 68, 34, ${alpha})`
          : `rgba(240, 218, 185, ${alpha * 0.75})`;
        ctx.lineWidth = 0.7 + rand() * 1.7;
        const wave = (rand() - 0.5) * 10;
        ctx.beginPath();
        ctx.moveTo(seg.x0, fy);
        ctx.bezierCurveTo(
          seg.x0 + segW * 0.33, fy + wave,
          seg.x0 + segW * 0.66, fy - wave * 0.7,
          seg.x1, fy + (rand() - 0.5) * 4
        );
        ctx.stroke();

        hCtx.strokeStyle = dark ? 'rgba(96,96,96,0.22)' : 'rgba(218,218,218,0.16)';
        hCtx.lineWidth = 1;
        hCtx.beginPath();
        hCtx.moveTo(seg.x0, fy);
        hCtx.lineTo(seg.x1, fy);
        hCtx.stroke();
      }

      // Occasional organic small oak pin-knot
      if (rand() > 0.62 && segW > 90) {
        const kx = seg.x0 + 25 + rand() * (segW - 50);
        const ky = y0 + 14 + rand() * (plankH - 28);
        const kr = 3.5 + rand() * 4.5;
        const kGrad = ctx.createRadialGradient(kx, ky, 1, kx, ky, kr * 2.2);
        kGrad.addColorStop(0, 'rgba(84, 52, 24, 0.55)');
        kGrad.addColorStop(0.5, 'rgba(122, 82, 42, 0.25)');
        kGrad.addColorStop(1, 'rgba(122, 82, 42, 0)');
        ctx.fillStyle = kGrad;
        ctx.beginPath();
        ctx.ellipse(kx, ky, kr * 2.4, kr, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp micro-bevel plank seams
    ctx.fillStyle = 'rgba(72, 46, 24, 0.52)';
    ctx.fillRect(0, y0, size, 1.8);
    ctx.fillRect(jointX, y0, 1.8, plankH);

    hCtx.fillStyle = '#202020';
    hCtx.fillRect(0, y0, size, 2.6);
    hCtx.fillRect(jointX, y0, 2.6, plankH);

    rCtx.fillStyle = '#e8e8e8';
    rCtx.fillRect(0, y0, size, 2.6);
    rCtx.fillRect(jointX, y0, 2.6, plankH);
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightToNormalTexture(heightC, 2.4, 1);

  return { map, roughnessMap, normalMap };
}

/**
 * Seamless horizontal-grain wood texture + tangent-space normal map (used with world-UV `woodUV: true`).
 */
function createSeamlessWoodSet(baseRgb = [196, 158, 114], seed = 701, poreContrast = 1.0) {
  const w = 512;
  const h = 256;
  const colorC = makeCanvas(w, h);
  const heightC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);

  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#b4b4b4';
  hCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#929292';
  rCtx.fillRect(0, 0, w, h);

  // Broad warm-to-cool natural timber bands
  for (let i = 0; i < 18; i++) {
    const y = rand() * h;
    const bandH = 8 + rand() * 24;
    const alpha = 0.03 + rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? `rgba(115, 76, 38, ${alpha})` : `rgba(246, 228, 198, ${alpha})`;
    ctx.fillRect(0, y, w, bandH);
  }

  // Seamless periodic wood grain lines running horizontally (along U)
  for (let i = 0; i < 150; i++) {
    const yBase = rand() * h;
    const amp = 1.5 + rand() * 6.5;
    const freq = (1 + Math.floor(rand() * 2)) * Math.PI * 2;
    const phase = rand() * Math.PI * 2;
    const dark = rand() > 0.34;
    const alpha = (0.045 + rand() * 0.085) * poreContrast;

    ctx.strokeStyle = dark
      ? `rgba(82, 50, 24, ${alpha})`
      : `rgba(244, 224, 194, ${alpha * 0.72})`;
    ctx.lineWidth = 0.7 + rand() * 1.9;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = yBase + Math.sin((x / w) * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    hCtx.strokeStyle = dark ? 'rgba(84,84,84,0.28)' : 'rgba(220,220,220,0.18)';
    hCtx.lineWidth = 1.0;
    hCtx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const y = yBase + Math.sin((x / w) * freq + phase) * amp;
      if (x === 0) hCtx.moveTo(x, y);
      else hCtx.lineTo(x, y);
    }
    hCtx.stroke();

    if (dark) {
      rCtx.strokeStyle = 'rgba(176,176,176,0.22)';
      rCtx.lineWidth = 1.2;
      rCtx.beginPath();
      rCtx.moveTo(0, yBase);
      rCtx.lineTo(w, yBase);
      rCtx.stroke();
    }
  }

  // Fine horizontal oak pores
  for (let i = 0; i < 240; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const len = 5 + rand() * 18;
    ctx.fillStyle = `rgba(74, 44, 20, ${0.14 * poreContrast})`;
    ctx.fillRect(px, py, len, 1);
    hCtx.fillStyle = 'rgba(55,55,55,0.45)';
    hCtx.fillRect(px, py, len, 1);
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 6;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightToNormalTexture(heightC, 1.5, 1);

  return { map, roughnessMap, normalMap };
}

/**
 * Porcelain / Stone Tile Texture Set with subtle marbling, recessed grout normal map, and matte-grout roughness.
 */
function createTileTextures({
  baseHex = '#dcd9d2',
  groutHex = '#b4b0a8',
  cols = 4,
  rows = 4,
  roughBase = 120,
  veinStrength = 0.08,
  seed = 77,
}) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);

  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
  rCtx.fillRect(0, 0, size, size);

  const tw = size / cols;
  const th = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw;
      const y = r * th;
      const d = (rand() - 0.5) * 14;
      ctx.fillStyle = d > 0 ? `rgba(255,255,255,${d / 255})` : `rgba(0,0,0,${-d / 255})`;
      ctx.fillRect(x, y, tw, th);

      // Soft natural stone clouds + mineral veins
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, tw, th);
      ctx.clip();
      for (let s = 0; s < 14; s++) {
        const sx = x + rand() * tw;
        const sy = y + rand() * th;
        const rad = 14 + rand() * 38;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        grad.addColorStop(0, `rgba(104,98,90,${veinStrength * rand()})`);
        grad.addColorStop(1, 'rgba(104,98,90,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, tw, th);
      }
      // Subtle diagonal mineral veins
      for (let v = 0; v < 2; v++) {
        ctx.strokeStyle = `rgba(110,104,96,${veinStrength * 0.85})`;
        ctx.lineWidth = 1.2 + rand() * 2;
        ctx.beginPath();
        ctx.moveTo(x + rand() * tw, y);
        ctx.bezierCurveTo(
          x + rand() * tw, y + th * 0.35,
          x + rand() * tw, y + th * 0.7,
          x + rand() * tw, y + th
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Grout joints
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  hCtx.strokeStyle = '#222222';
  hCtx.lineWidth = 4.5;
  rCtx.strokeStyle = '#ececec';
  rCtx.lineWidth = 4.5;

  for (let c = 0; c <= cols; c++) {
    const x = c * tw;
    for (const target of [ctx, hCtx, rCtx]) {
      target.beginPath();
      target.moveTo(x, 0);
      target.lineTo(x, size);
      target.stroke();
    }
  }
  for (let r = 0; r <= rows; r++) {
    const y = r * th;
    for (const target of [ctx, hCtx, rCtx]) {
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

  const normalMap = heightToNormalTexture(heightC, 2.2, 1);
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, normalMap, roughnessMap };
}

/**
 * Woven Jute / Bouclé Muji Area Rug Texture Set (replaces the old grid texture!)
 */
function createJuteRugTextures() {
  const size = 256;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = mulberry32(808);

  ctx.fillStyle = '#d4c6b0';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const horiz = ((x / cell + y / cell) & 1) === 0;
      const shift = (rand() - 0.5) * 18;
      const r = (212 + shift) | 0;
      const g = (197 + shift * 0.9) | 0;
      const b = (174 + shift * 0.8) | 0;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      if (horiz) {
        ctx.fillRect(x, y + 1, cell - 1, cell - 2);
        hCtx.fillStyle = '#d4d4d4';
        hCtx.fillRect(x, y + 1, cell - 1, cell - 2);
        hCtx.fillStyle = '#404040';
        hCtx.fillRect(x, y, cell, 1);
      } else {
        ctx.fillRect(x + 1, y, cell - 2, cell - 1);
        hCtx.fillStyle = '#bcbcbc';
        hCtx.fillRect(x + 1, y, cell - 2, cell - 1);
        hCtx.fillStyle = '#383838';
        hCtx.fillRect(x, y, 1, cell);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 1);
  map.anisotropy = 6;

  const normalMap = heightToNormalTexture(heightC, 1.8, 1);
  return { map, normalMap };
}

/**
 * Fine Cross-Thread Cotton-Linen Fabric Normal Map (for Muji sofa, cushions, bedding & drapes).
 */
function createLinenNormalTexture() {
  const size = 128;
  const heightC = makeCanvas(size, size);
  const ctx = heightC.getContext('2d');
  const rand = mulberry32(5151);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const v = 135 + Math.floor((rand() - 0.5) * 30);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 2) {
    const v = 115 + Math.floor((rand() - 0.5) * 30);
    ctx.fillStyle = `rgba(${v},${v},${v},0.55)`;
    ctx.fillRect(x, 0, 1, size);
  }
  return heightToNormalTexture(heightC, 1.35, 3);
}

/**
 * Interlaced Woven Seagrass / Rattan Basket Texture Set.
 */
function createRattanTextures() {
  const size = 128;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = mulberry32(6161);

  ctx.fillStyle = '#b99b6d';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#505050';
  hCtx.fillRect(0, 0, size, size);

  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const alt = ((x / step + y / step) & 1) === 0;
      const d = (rand() - 0.5) * 16;
      ctx.fillStyle = `rgb(${(194 + d) | 0},${(166 + d) | 0},${(118 + d) | 0})`;
      if (alt) {
        ctx.fillRect(x + 1, y + 2, step - 2, step - 4);
        hCtx.fillStyle = '#e0e0e0';
        hCtx.fillRect(x + 1, y + 2, step - 2, step - 4);
      } else {
        ctx.fillRect(x + 2, y + 1, step - 4, step - 2);
        hCtx.fillStyle = '#c4c4c4';
        hCtx.fillRect(x + 2, y + 1, step - 4, step - 2);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const normalMap = heightToNormalTexture(heightC, 2.0, 1);
  return { map, normalMap };
}

/**
 * Matte Paint Roller Architectural Wall Normal Map (crisp micro-stipple plaster).
 */
function createPlasterNormalTexture() {
  const size = 128;
  const heightC = makeCanvas(size, size);
  const ctx = heightC.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rand = mulberry32(4242);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + Math.floor((rand() - 0.5) * 34);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return heightToNormalTexture(heightC, 0.75, 2);
}

/**
 * Engineered Quartz Stone Countertop (off-white with subtle mineral quartz flecking & soft grey veins).
 */
function createQuartzTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(9909);
  ctx.fillStyle = '#f2efe9';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(170,165,158,0.16)';
    ctx.lineWidth = 1.5 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(0, rand() * size);
    ctx.bezierCurveTo(size * 0.3, rand() * size, size * 0.7, rand() * size, size, rand() * size);
    ctx.stroke();
  }
  for (let i = 0; i < 320; i++) {
    const s = 0.8 + rand() * 1.4;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(165,160,152,0.22)' : 'rgba(255,255,255,0.45)';
    ctx.fillRect(rand() * size, rand() * size, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * White marble tabletop with flowing grey veins, matching the dining-table reference photo.
 */
function createWhiteMarbleTextures() {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = mulberry32(4417);

  ctx.fillStyle = '#f6f4f0';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#3a3a3a';
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#b8b8b8';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 18; i++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const rad = 40 + rand() * 90;
    const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, rad);
    grad.addColorStop(0, `rgba(210,208,204,${0.10 + rand() * 0.10})`);
    grad.addColorStop(1, 'rgba(210,208,204,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const drawVein = (width, alpha, blur) => {
    ctx.save();
    ctx.strokeStyle = `rgba(118,120,124,${alpha})`;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (blur) ctx.filter = `blur(${blur}px)`;
    ctx.beginPath();
    let x = -20;
    let y = 40 + rand() * (size - 80);
    ctx.moveTo(x, y);
    while (x < size + 20) {
      const nx = x + 28 + rand() * 46;
      const ny = y + (rand() - 0.5) * 70;
      const cx = x + (nx - x) * 0.5;
      const cy = y + (rand() - 0.5) * 36;
      ctx.quadraticCurveTo(cx, cy, nx, ny);
      x = nx;
      y = ny;
    }
    ctx.stroke();
    ctx.restore();

    hCtx.save();
    hCtx.strokeStyle = 'rgba(90,90,90,0.35)';
    hCtx.lineWidth = Math.max(1.2, width * 0.55);
    hCtx.beginPath();
    x = -20;
    y = 40 + rand() * (size - 80);
    hCtx.moveTo(x, y);
    while (x < size + 20) {
      const nx = x + 28 + rand() * 46;
      const ny = y + (rand() - 0.5) * 70;
      hCtx.quadraticCurveTo(x + (nx - x) * 0.5, y + (rand() - 0.5) * 36, nx, ny);
      x = nx;
      y = ny;
    }
    hCtx.stroke();
    hCtx.restore();
  };

  for (let i = 0; i < 5; i++) drawVein(7 + rand() * 8, 0.16 + rand() * 0.10, 2.4);
  for (let i = 0; i < 7; i++) drawVein(2.2 + rand() * 2.4, 0.28 + rand() * 0.16, 0.6);
  for (let i = 0; i < 9; i++) drawVein(0.8 + rand() * 0.8, 0.22 + rand() * 0.12, 0);

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightToNormalTexture(heightC, 0.85, 1);
  return { map, roughnessMap, normalMap };
}

/**
 * Natural Travertine / Cave Stone (岩石洞石紋理) with horizontal sedimentary strata & micro-pores.
 */
function createTravertineTextures() {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = mulberry32(8801);

  ctx.fillStyle = '#ddd0bc';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#a8a8a8';
  rCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#868686';
  hCtx.fillRect(0, 0, size, size);

  // Horizontal sedimentary limestone bands
  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin((y / size) * Math.PI * 14) * 0.5 + Math.sin((y / size) * Math.PI * 34 + 1.1) * 0.35;
    const tone = wave * 12 + (rand() - 0.5) * 10;
    const r = Math.min(242, Math.max(175, Math.round(218 + tone)));
    const g = Math.min(232, Math.max(158, Math.round(203 + tone * 0.94)));
    const b = Math.min(212, Math.max(134, Math.round(180 + tone * 0.86)));
    ctx.fillStyle = `rgba(${r},${g},${b},0.48)`;
    ctx.fillRect(0, y, size, 2 + Math.floor(rand() * 3));

    const rv = Math.min(210, Math.max(125, Math.round(162 - tone * 1.1)));
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, 2);

    const hv = Math.min(170, Math.max(95, Math.round(132 + tone * 0.8)));
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(0, y, size, 2);
  }

  // Organic mineral streaks
  for (let i = 0; i < 65; i++) {
    const y0 = rand() * size;
    const amp = 2 + rand() * 5;
    const freq = (1 + Math.floor(rand() * 3)) * Math.PI * 2 / size;
    const dark = rand() > 0.38;
    ctx.strokeStyle = dark ? `rgba(148,128,102,${0.12 + rand() * 0.16})` : `rgba(248,242,230,${0.16 + rand() * 0.18})`;
    ctx.lineWidth = 1 + rand() * 2.8;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const y = y0 + Math.sin(x * freq + i) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Signature travertine horizontal cavities / pores
  for (let i = 0; i < 240; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const pw = 3 + rand() * 14;
    const ph = 1 + rand() * 2.2;
    ctx.fillStyle = `rgba(132,114,90,${0.18 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(px, py, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    rCtx.fillStyle = 'rgba(235,235,235,0.65)';
    rCtx.fillRect(px - pw * 0.5, py - ph * 0.5, pw, ph);

    hCtx.fillStyle = 'rgba(42,42,42,0.75)';
    hCtx.fillRect(px - pw * 0.5, py - ph * 0.5, pw, ph);
  }

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 4;

  const normalMap = heightToNormalTexture(heightC, 1.35, 1);
  return { map, roughnessMap, normalMap };
}

/**
 * Soft Grounding Contact Ambient-Occlusion Shadow Decal Texture.
 */
function createContactShadowTexture() {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const pad = 18;
  ctx.filter = 'blur(14px)';
  ctx.fillStyle = 'rgba(20, 16, 12, 0.44)';
  ctx.beginPath();
  ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, 16);
  ctx.fill();
  ctx.filter = 'none';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterials() {
  const oak = createOakFloorTextures();
  const kitchenFloor = createTileTextures({
    baseHex: '#b8b2a6',
    groutHex: '#8f897e',
    cols: 2, rows: 4,
    roughBase: 142,
    veinStrength: 0.14,
    seed: 101,
  });
  const kitchenWall = createTileTextures({
    baseHex: '#cfc9be',
    groutHex: '#aba498',
    cols: 2, rows: 4,
    roughBase: 118,
    veinStrength: 0.12,
    seed: 102,
  });
  const bathTile = createTileTextures({
    baseHex: '#dfd9ce',
    groutHex: '#b6afa2',
    cols: 3, rows: 3,
    roughBase: 108,
    veinStrength: 0.12,
    seed: 202,
  });
  const balconyTile = createTileTextures({
    baseHex: '#7d8186',
    groutHex: '#52565b',
    cols: 4, rows: 4,
    roughBase: 185,
    veinStrength: 0.14,
    seed: 303,
  });

  const plasterNormal = createPlasterNormalTexture();
  const linenNormal = createLinenNormalTexture();
  const jute = createJuteRugTextures();
  const rattan = createRattanTextures();
  const quartzMap = createQuartzTexture();
  const marble = createWhiteMarbleTextures();
  const travertine = createTravertineTextures();
  const contactShadowMap = createContactShadowTexture();

  const entranceWood = createSeamlessWoodSet([116, 76, 46], 401, 1.15);
  const interiorWood = createSeamlessWoodSet([180, 148, 114], 402, 0.9);
  const mujiOakSet = createSeamlessWoodSet([202, 164, 118], 701, 0.95);
  const mujiOakDarkSet = createSeamlessWoodSet([172, 134, 92], 702, 1.05);
  const walnutWoodSet = createSeamlessWoodSet([88, 56, 36], 709, 1.08);

  return {
    // Grounding soft contact shadows
    contactShadow: new THREE.MeshBasicMaterial({
      map: contactShadowMap,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),

    // Floors
    oakFloor: new THREE.MeshStandardMaterial({
      map: oak.map,
      roughnessMap: oak.roughnessMap,
      normalMap: oak.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.54,
      metalness: 0.03,
    }),
    kitchenTile: new THREE.MeshStandardMaterial({
      map: kitchenFloor.map,
      roughnessMap: kitchenFloor.roughnessMap,
      normalMap: kitchenFloor.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.56,
      metalness: 0.04,
    }),
    kitchenWallTile: new THREE.MeshStandardMaterial({
      map: kitchenWall.map,
      roughnessMap: kitchenWall.roughnessMap,
      normalMap: kitchenWall.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.42,
      metalness: 0.04,
    }),
    bathTile: new THREE.MeshStandardMaterial({
      map: bathTile.map,
      roughnessMap: bathTile.roughnessMap,
      normalMap: bathTile.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.42,
      metalness: 0.04,
    }),
    balconyTile: new THREE.MeshStandardMaterial({
      map: balconyTile.map,
      roughnessMap: balconyTile.roughnessMap,
      normalMap: balconyTile.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.76,
      metalness: 0.04,
    }),

    // Walls & Architectural Shell
    interiorWall: new THREE.MeshStandardMaterial({
      color: 0xf5f2eb, // warm architectural white plaster
      normalMap: plasterNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughness: 0.88,
      metalness: 0.0,
    }),
    exteriorFacade: new THREE.MeshStandardMaterial({
      color: 0xd8d3c9, // URA modern neutral warm stone facade
      normalMap: plasterNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.82,
      metalness: 0.02,
    }),
    cutSectionTop: new THREE.MeshStandardMaterial({
      color: 0x353942, // crisp architectural maquette section-cut cap
      roughness: 0.7,
      metalness: 0.06,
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
      color: 0xf9f7f3,
      roughness: 0.42,
      metalness: 0.02,
    }),

    // Windows, Frames & Glass
    aluminumFrame: new THREE.MeshStandardMaterial({
      color: 0x2f343b, // charcoal anodized aluminum
      roughness: 0.3,
      metalness: 0.82,
    }),
    glassClear: new THREE.MeshStandardMaterial({
      color: 0xd6edf5,
      opacity: 0.23,
      transparent: true,
      roughness: 0.06,
      metalness: 0.26,
      envMapIntensity: 1.75,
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
      color: 0xb9dfea,
      opacity: 0.34,
      transparent: true,
      roughness: 0.07,
      metalness: 0.28,
      envMapIntensity: 1.75,
      depthWrite: false,
    }),
    glassShower: new THREE.MeshStandardMaterial({
      color: 0xdff2f6,
      opacity: 0.26,
      transparent: true,
      roughness: 0.06,
      metalness: 0.24,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),

    // Doors
    doorEntrance: new THREE.MeshStandardMaterial({
      map: entranceWood.map,
      roughnessMap: entranceWood.roughnessMap,
      normalMap: entranceWood.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.46,
      metalness: 0.04,
    }),
    doorInterior: new THREE.MeshStandardMaterial({
      map: interiorWood.map,
      roughnessMap: interiorWood.roughnessMap,
      normalMap: interiorWood.normalMap,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughness: 0.5,
      metalness: 0.03,
    }),
    doorFrame: new THREE.MeshStandardMaterial({
      color: 0xebe6dd,
      roughness: 0.52,
      metalness: 0.02,
    }),

    // Developer Handover Fittings (Kitchen & Bath)
    cabinetLower: new THREE.MeshStandardMaterial({
      color: 0x8e867c, // warm brushed taupe-grey handover laminate
      roughness: 0.34,
      metalness: 0.18,
      envMapIntensity: 1.15,
    }),
    cabinetUpper: new THREE.MeshStandardMaterial({
      color: 0xf4f2ee, // glossy warm white upper cabinets
      roughness: 0.18,
      metalness: 0.04,
      envMapIntensity: 1.25,
    }),
    kitchenCounter: new THREE.MeshStandardMaterial({
      map: quartzMap,
      color: 0xa49e95, // warm taupe-grey speckled kitchen quartz
      roughness: 0.24,
      metalness: 0.08,
      envMapIntensity: 1.15,
    }),
    kitchenBacksplash: new THREE.MeshStandardMaterial({
      color: 0x3c3a37, // dark charcoal-bronze tempered glass backsplash behind hob
      roughness: 0.16,
      metalness: 0.22,
      envMapIntensity: 1.4,
    }),
    quartzCounter: new THREE.MeshStandardMaterial({
      map: quartzMap,
      roughness: 0.2,
      metalness: 0.06,
      envMapIntensity: 1.2,
    }),
    marbleWhite: new THREE.MeshStandardMaterial({
      map: marble.map,
      roughnessMap: marble.roughnessMap,
      normalMap: marble.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.22,
      metalness: 0.04,
      envMapIntensity: 1.35,
    }),
    vanityWood: new THREE.MeshStandardMaterial({
      map: interiorWood.map,
      normalMap: interiorWood.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      color: 0xe4d5c3,
      roughness: 0.46,
      metalness: 0.04,
    }),
    ceramicWhite: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.04,
      envMapIntensity: 1.3,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xeff3f6,
      roughness: 0.1,
      metalness: 0.96,
      envMapIntensity: 1.5,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xcbd0d6,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.3,
    }),
    darkGlassHob: new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.08,
      metalness: 0.28,
      envMapIntensity: 1.4,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xe1e8ed,
      roughness: 0.03,
      metalness: 0.98,
      envMapIntensity: 1.6,
    }),
    louverMetal: new THREE.MeshStandardMaterial({
      color: 0x434952,
      roughness: 0.4,
      metalness: 0.74,
    }),
    acUnitBody: new THREE.MeshStandardMaterial({
      color: 0xe6e7e4,
      roughness: 0.5,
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
      map: mujiOakSet.map,
      roughnessMap: mujiOakSet.roughnessMap,
      normalMap: mujiOakSet.normalMap,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughness: 0.62,
      metalness: 0.01,
    }),
    mujiOakDark: new THREE.MeshStandardMaterial({
      map: mujiOakDarkSet.map,
      roughnessMap: mujiOakDarkSet.roughnessMap,
      normalMap: mujiOakDarkSet.normalMap,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.64,
      metalness: 0.01,
    }),
    mujiCream: new THREE.MeshStandardMaterial({
      color: 0xebe5da, // warm matte cream-ivory door laminate (matches IMG_0190)
      normalMap: plasterNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.46,
      metalness: 0.02,
    }),
    mujiCreamLight: new THREE.MeshStandardMaterial({
      color: 0xf4f0e8,
      roughness: 0.58,
      metalness: 0.01,
    }),
    matteBlackMetal: new THREE.MeshStandardMaterial({
      color: 0x1c1f24, // matte black anodized aluminum glass door frames (IMG_0190)
      roughness: 0.32,
      metalness: 0.76,
    }),
    cabinetGlass: new THREE.MeshStandardMaterial({
      color: 0xe3eef2,
      opacity: 0.24,
      transparent: true,
      roughness: 0.06,
      metalness: 0.28,
      envMapIntensity: 1.75,
      depthWrite: false,
    }),
    travertineStone: new THREE.MeshStandardMaterial({
      map: travertine.map,
      roughnessMap: travertine.roughnessMap,
      normalMap: travertine.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.68,
      metalness: 0.02,
    }),
    bronzeFrame: new THREE.MeshStandardMaterial({
      color: 0x5c4a3a, // warm anodized architectural bronze glass trim
      roughness: 0.34,
      metalness: 0.68,
    }),
    bronzeGlass: new THREE.MeshStandardMaterial({
      color: 0xa89074, // smoked warm-bronze display glass
      opacity: 0.34,
      transparent: true,
      roughness: 0.06,
      metalness: 0.24,
      envMapIntensity: 1.7,
      depthWrite: false,
    }),
    bevelShadow: new THREE.MeshStandardMaterial({
      color: 0xc2b5a2, // recessed 45° J-pull bevel shadow channel
      roughness: 0.62,
      metalness: 0.02,
    }),
    linenOatmeal: new THREE.MeshStandardMaterial({
      color: 0xdad0c2, // Muji oatmeal cotton-linen sofa
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.92,
      metalness: 0.0,
    }),
    linenCream: new THREE.MeshStandardMaterial({
      color: 0xf1ece2, // washed cotton duvet & pillows
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenSage: new THREE.MeshStandardMaterial({
      color: 0x9cae98, // calm Muji muted sage green accent
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenTerracotta: new THREE.MeshStandardMaterial({
      color: 0xc69274, // warm terracotta linen cushion
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.9,
      metalness: 0.0,
    }),
    linenWarmGray: new THREE.MeshStandardMaterial({
      color: 0xbcb6ac,
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.3, 0.3),
      roughness: 0.9,
      metalness: 0.0,
    }),
    rugJute: new THREE.MeshStandardMaterial({
      map: jute.map,
      normalMap: jute.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.95,
      metalness: 0.0,
    }),
    sheerCurtain: new THREE.MeshStandardMaterial({
      color: 0xfbf9f4,
      opacity: 0.56,
      transparent: true,
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
    drapeCurtain: new THREE.MeshStandardMaterial({
      color: 0xdad2c4,
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
    tvScreen: new THREE.MeshStandardMaterial({
      color: 0x111419,
      roughness: 0.1,
      metalness: 0.38,
      envMapIntensity: 1.5,
    }),
    foliageGreen: new THREE.MeshStandardMaterial({
      color: 0x587a4e,
      roughness: 0.68,
      metalness: 0.0,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x749866,
      roughness: 0.64,
      metalness: 0.0,
    }),
    ceramicSand: new THREE.MeshStandardMaterial({
      color: 0xd9d0c3,
      roughness: 0.5,
      metalness: 0.03,
    }),
    terracottaPot: new THREE.MeshStandardMaterial({
      color: 0xb97b5a,
      roughness: 0.78,
      metalness: 0.0,
    }),
    seagrassBasket: new THREE.MeshStandardMaterial({
      map: rattan.map,
      normalMap: rattan.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.9,
      metalness: 0.0,
    }),
    shoeLeather: new THREE.MeshStandardMaterial({
      color: 0x997758,
      roughness: 0.56,
      metalness: 0.04,
    }),
    lampShade: new THREE.MeshStandardMaterial({
      color: 0xf8f2e4,
      emissive: 0xffdfad,
      emissiveIntensity: 0.55,
      roughness: 0.85,
    }),
    walnutWood: new THREE.MeshStandardMaterial({
      map: walnutWoodSet.map,
      roughnessMap: walnutWoodSet.roughnessMap,
      normalMap: walnutWoodSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.42,
      metalness: 0.03,
    }),
    brassAccent: new THREE.MeshStandardMaterial({
      color: 0xc5a267,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 1.4,
    }),
    pendantGlass: new THREE.MeshStandardMaterial({
      color: 0xfff4e2,
      emissive: 0xffdfae,
      emissiveIntensity: 0.22,
      opacity: 0.46,
      transparent: true,
      roughness: 0.14,
      metalness: 0.05,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    }),
    travertineTableTop: new THREE.MeshStandardMaterial({
      map: travertine.map,
      roughnessMap: travertine.roughnessMap,
      normalMap: travertine.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.26,
      metalness: 0.04,
      envMapIntensity: 1.25,
    }),
    kidBlue: new THREE.MeshStandardMaterial({
      color: 0x8da6b9,
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.88,
      metalness: 0.0,
    }),
    kidMustard: new THREE.MeshStandardMaterial({
      color: 0xd6b06b,
      normalMap: linenNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.86,
      metalness: 0.0,
    }),
  };
}
