import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchChromeCDP } from './fp-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'photos', 'kitchen-album');
const distOutDir = path.join(__dirname, 'dist', 'photos', 'kitchen-album');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(distOutDir, { recursive: true });

const W = 1600;
const H = 900;

export const ALBUM_SHOTS = [
  {
    id: '01',
    slug: 'plan_kitchen_dining',
    zone: 'Plan & Dollhouse',
    title: 'Kitchen & Dining Floor Plan (mm)',
    caption: 'Top-down architectural plan of the 100% open kitchen, 896 × 700 mm fridge/pantry cabinet, 1.0 m oven niche, open oak dining floor & 1600 mm entry cabinet.',
    cam: { pos: [2.22, 11.4, 2.38], target: [2.22, 0.0, 2.35], fov: 32, ceiling: false, doors: true, dims: false, furnitureOn: true, lighting: 'noon' },
    isPlan: true,
    scaleLabel: 'TRUE FLOOR SCALE (1:1 PROJECTED)',
    scaleRef: [[1000, 0, 1000], [2000, 0, 1000]],
    footerSpec: 'Open Entry 850 mm · Fridge/Pantry 896×700 mm · Oven Cab 598×637 mm · Entry Cab 1600×400 mm',
    dims: [
      { a: [200, 20, 1120], b: [1950, 20, 1120], label: '1750 mm', color: 'red', dy: -16 },
      { a: [320, 20, 200], b: [320, 20, 1250], label: '1050 mm', color: 'red', dx: 44 },
      { a: [1054, 20, 1450], b: [1950, 20, 1450], label: '896 mm', color: 'amber', dy: 16 },
      { a: [1950, 20, 1250], b: [1950, 20, 1950], label: '700 mm', color: 'amber', dx: 46 },
      { a: [1950, 20, 1950], b: [1950, 20, 2800], label: '850 mm Entry', color: 'blue', dx: 64, dy: -14 },
      { a: [300, 20, 3260], b: [1850, 20, 3260], label: '1550 mm', color: 'red', dx: 24, dy: -14 },
      { a: [950, 20, 2158], b: [950, 20, 2756], label: '598 mm', color: 'amber', dx: 44 },
      { a: [950, 20, 2782], b: [950, 20, 3825], label: '1043 mm', color: 'amber', dx: 48, dy: 28 },
      { a: [305, 20, 3825], b: [1695, 20, 3825], label: '1390 mm', color: 'red', dy: 18 },
      { a: [2350, 20, 602], b: [3950, 20, 602], label: '1600 mm', color: 'amber', dy: 18 },
      { a: [3950, 20, 202], b: [3950, 20, 602], label: '400 mm', color: 'amber', dx: 44 },
      { a: [1950, 20, 2650], b: [4100, 20, 2650], label: '2150 mm Open Zone', color: 'blue', dx: 46, dy: 16 },
      { a: [3150, 20, 602], b: [3150, 20, 2800], label: '2198 mm', color: 'blue', dx: 48 },
    ],
  },
  {
    id: '02',
    slug: 'dollhouse_kitchen_dining',
    zone: 'Plan & Dollhouse',
    title: '3D Dollhouse Cutaway · Kitchen & Dining',
    caption: 'Elevated 3/4 view from the living side showing the open kitchen, 896 × 700 mm fridge/pantry cabinet, 1.0 m oven niche, washer/hob & open oak dining floor.',
    cam: { pos: [5.45, 4.85, 1.15], target: [1.55, 0.80, 2.30], fov: 48, ceiling: false, doors: true, dims: false, furnitureOn: true, lighting: 'noon' },
    scaleLabel: 'SCALE AT KITCHEN BOUNDARY',
    scaleRef: [[1950, 1200, 1250], [1950, 1200, 2250]],
    footerSpec: 'Fridge/Pantry 896×700×2450 mm · Open Entry 850 mm · Oven Cab 598×637×1000 mm · Open Oak Dining Floor',
    dims: [
      { a: [1054, 2460, 1950], b: [1950, 2460, 1950], label: '896 mm W', color: 'amber', dy: -20 },
      { a: [1950, 2460, 1250], b: [1950, 2460, 1950], label: '700 mm D', color: 'amber', dx: 48, dy: -10 },
      { a: [1950, 0, 1950], b: [1950, 2450, 1950], label: '2450 mm H', color: 'blue', dx: 52 },
      { a: [1950, 30, 1950], b: [1950, 30, 2800], label: '850 mm Entry', color: 'red', dy: 24 },
      { a: [945, 0, 2158], b: [945, 1000, 2158], label: '1000 mm H', color: 'blue', dx: -52 },
      { a: [1950, 30, 2800], b: [4100, 30, 2800], label: '2150 mm Open Wall', color: 'red', dy: 20 },
    ],
  },
  {
    id: '03',
    slug: 'open_kitchen_hero',
    zone: 'Open Kitchen',
    title: 'Open Kitchen Hero · 850 mm Threshold',
    caption: 'Standing at the open kitchen threshold: 1.0 m cabinet + standalone 焗爐 in niche, front-load washer under 2-burner hob, dark glass splashback & built-in 600 mm fridge.',
    cam: { pos: [2.18, 1.48, 2.44], target: [1.05, 1.08, 2.42], fov: 68, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT COUNTER PLANE',
    scaleRef: [[945, 500, 2158], [945, 500, 3158]],
    footerSpec: 'Oven Cab 598×637×1000 mm · Oven 500×420×360 mm · Top Clear 360 mm · Washer 607 mm · Counter 850 mm H',
    dims: [
      { a: [945, 0, 2158], b: [945, 1000, 2158], label: '1000 mm H', color: 'blue', dx: 48 },
      { a: [945, 964, 2158], b: [945, 964, 2756], label: '598 mm W', color: 'amber', dy: 20 },
      { a: [880, 1000, 2208], b: [880, 1360, 2208], label: '360 mm Oven', color: 'amber', dx: 58 },
      { a: [880, 1360, 2458], b: [880, 1720, 2458], label: '360 mm Clear', color: 'blue', dx: 56 },
      { a: [955, 0, 3405], b: [955, 850, 3405], label: '850 mm H', color: 'blue', dx: -46 },
      { a: [925, 420, 2798], b: [925, 420, 3405], label: '607 mm Washer', color: 'red', dy: 28 },
    ],
  },
  {
    id: '04',
    slug: 'showflat_window_view',
    zone: 'Open Kitchen',
    title: 'Kitchen Window & Handover Run Perspective',
    caption: 'Looking down the wet zone toward the 2-tier exhaust window: taupe-grey sink cabinet, front-load washer, 2-burner hob, telescopic hood & built-in black microwave.',
    cam: { pos: [1.46, 1.54, 2.08], target: [1.02, 1.00, 4.18], fov: 74, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT WINDOW WALL',
    scaleRef: [[680, 1080, 4425], [1480, 1080, 4425]],
    scaleRefMeters: 0.8,
    footerSpec: 'Window 800×1100 mm (Sill 1080 mm) · Sink Run 1390 mm · Clear Floor 900 mm · Microwave 620 mm · Ceiling 2450 mm',
    dims: [
      { a: [680, 2180, 4425], b: [1480, 2180, 4425], label: '800 mm', color: 'red', dy: -18 },
      { a: [1480, 1080, 4425], b: [1480, 2180, 4425], label: '1100 mm', color: 'blue', dx: -44 },
      { a: [305, 850, 3830], b: [1695, 850, 3830], label: '1390 mm', color: 'amber', dy: -16 },
      { a: [1695, 0, 3830], b: [1695, 850, 3830], label: '850 mm', color: 'blue', dx: -40 },
      { a: [945, 25, 3810], b: [1850, 25, 3810], label: '905 mm Walkway', color: 'red', dy: 20 },
      { a: [684, 1875, 3600], b: [684, 1875, 4220], label: '620 mm Micro', color: 'amber', dx: -56, dy: -12 },
    ],
  },
  {
    id: '05',
    slug: 'fridge_pantry_elevation',
    zone: 'Fridge & Pantry',
    title: 'Fridge & Tall Pull-Out Pantry Elevation',
    caption: 'Facing the 896 × 700 mm built-in cabinet from the kitchen window: 600 mm 3-door Muji fridge (doors facing window) + 238 mm tall pull-out pantry + 3-door overhead storage.',
    cam: { pos: [1.45, 1.38, 3.60], target: [1.48, 1.18, 1.65], fov: 62, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT FRIDGE FRONT (Z = 1950)',
    scaleRef: [[1054, 1000, 1950], [1950, 1000, 1950]],
    scaleRefMeters: 0.896,
    footerSpec: 'Outer 896×700×2450 mm · Fridge Bay 620 mm (600 mm Unit × 1830 mm H) · Tall Pantry 238 mm · Overhead 575 mm H',
    dims: [
      { a: [1054, 2430, 1950], b: [1950, 2430, 1950], label: '896 mm Total W', color: 'red', dy: 20 },
      { a: [1084, 1860, 1956], b: [1684, 1860, 1956], label: '600 mm Fridge', color: 'amber', dy: -18 },
      { a: [1712, 1860, 1950], b: [1950, 1860, 1950], label: '238 mm', color: 'amber', dy: -18 },
      { a: [1084, 36, 1956], b: [1084, 1845, 1956], label: '1810 mm', color: 'blue', dx: -44 },
      { a: [1950, 1875, 1950], b: [1950, 2450, 1950], label: '575 mm', color: 'blue', dx: 42 },
      { a: [1950, 0, 1950], b: [1950, 1875, 1950], label: '1875 mm Pantry', color: 'blue', dx: 62 },
    ],
  },
  {
    id: '06',
    slug: 'oven_niche_closeup',
    zone: 'Oven Niche',
    title: '1.0 m Oven Cabinet & Standalone 焗爐 Close-Up',
    caption: 'Detail view of the emptied developer fridge niche retrofitted with a 1000 mm taupe-grey quartz cabinet and 500 × 420 × 360 mm standalone electric/steam oven.',
    cam: { pos: [1.72, 1.24, 2.46], target: [0.68, 1.04, 2.46], fov: 62, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT OVEN CABINET FRONT',
    scaleRef: [[945, 1000, 2158], [945, 1000, 2756]],
    scaleRefMeters: 0.598,
    footerSpec: 'Niche 605×645 mm · Cabinet 598×637×1000 mm (36 mm Quartz) · Oven 500×420×360 mm · Top Clear 360 mm',
    dims: [
      { a: [945, 1690, 2155], b: [945, 1690, 2760], label: '605 mm Niche', color: 'red', dx: -95, dy: 24 },
      { a: [945, 580, 2158], b: [945, 580, 2756], label: '598 mm Cab W', color: 'amber', dy: 20 },
      { a: [945, 0, 2158], b: [945, 1000, 2158], label: '1000 mm H', color: 'blue', dx: 54, dy: -110 },
      { a: [880, 1360, 2208], b: [880, 1360, 2708], label: '500 mm Oven W', color: 'amber', dy: -18 },
      { a: [880, 1000, 2708], b: [880, 1360, 2708], label: '360 mm', color: 'blue', dx: -44 },
      { a: [880, 1360, 2458], b: [880, 1720, 2458], label: '360 mm Clear', color: 'blue', dx: 68, dy: 28 },
    ],
  },
  {
    id: '07',
    slug: 'living_to_open_kitchen',
    zone: 'Open Dining & Entry',
    title: 'Open Dining Zone → Kitchen Sightline',
    caption: 'Looking from the living room across the open oak floor (dining set removed): flush 700 mm fridge cabinet side aligned under the 2450 mm bulkhead & 850 mm bronze threshold.',
    cam: { pos: [4.65, 1.48, 1.75], target: [1.45, 1.18, 2.15], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT KITCHEN BOUNDARY (X = 1950)',
    scaleRef: [[1950, 1200, 1250], [1950, 1200, 1950]],
    scaleRefMeters: 0.7,
    footerSpec: 'Open Entry 850 mm · Cabinet Depth 700 mm · Kitchen Ceiling 2450 mm · Living Ceiling 2850 mm (400 mm Bulkhead)',
    dims: [
      { a: [1950, 30, 1950], b: [1950, 30, 2800], label: '850 mm Entry', color: 'red', dy: 24 },
      { a: [1950, 30, 1250], b: [1950, 30, 1950], label: '700 mm Depth', color: 'amber', dy: 24 },
      { a: [1950, 0, 1950], b: [1950, 2450, 1950], label: '2450 mm', color: 'blue', dx: 48, dy: -40 },
      { a: [1950, 2450, 1950], b: [1950, 2850, 1950], label: '400 mm Drop', color: 'blue', dx: 56 },
      { a: [2350, 20, 602], b: [2350, 20, 2800], label: '2198 mm Open Floor', color: 'red', dx: -40, dy: 26 },
      { a: [945, 0, 2158], b: [945, 1000, 2158], label: '1000 mm', color: 'amber', dx: -42 },
    ],
  },
  {
    id: '08',
    slug: 'entry_cabinet_open_dining',
    zone: 'Open Dining & Entry',
    title: 'Custom 1600 mm Entry Cabinet & Open Dining',
    caption: 'Elevation of the 1600 × 2850 mm stepped-depth entry cabinet (400/350/300/250 mm) facing the open dining zone: travertine niche, smoked-bronze glass, 45° bevels & pull-out shoe tray.',
    cam: { pos: [3.15, 1.44, 2.62], target: [3.15, 1.38, 0.38], fov: 66, ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning' },
    scaleLabel: 'SCALE AT CABINET FRONT (Z = 602)',
    scaleRef: [[2350, 1100, 602], [3350, 1100, 602]],
    scaleRefMeters: 1.0,
    footerSpec: '1600 mm W (1200 + 400 mm) × 2850 mm H · Stepped Depths 400/350/300/250 mm · Shoe Tray 150 mm · Glass 350 mm',
    dims: [
      { a: [2350, 2840, 552], b: [3950, 2840, 552], label: '1600 mm Total W', color: 'red', dy: 24 },
      { a: [2350, 1100, 602], b: [3550, 1100, 602], label: '1200 mm (3×400)', color: 'amber', dy: 22 },
      { a: [3550, 1100, 602], b: [3950, 1100, 602], label: '400 mm', color: 'amber', dy: 22 },
      { a: [3950, 0, 602], b: [3950, 2850, 602], label: '2850 mm H', color: 'blue', dx: 52 },
      { a: [2350, 0, 602], b: [2350, 150, 602], label: '150 mm', color: 'blue', dx: -44 },
      { a: [2350, 150, 602], b: [2350, 1100, 602], label: '950 mm', color: 'blue', dx: -44 },
      { a: [2350, 1100, 502], b: [2350, 1950, 502], label: '850 mm Niche', color: 'amber', dx: -62 },
      { a: [2350, 1950, 502], b: [2350, 2300, 502], label: '350 mm Glass', color: 'blue', dx: -60 },
      { a: [2350, 2300, 552], b: [2350, 2850, 552], label: '550 mm', color: 'blue', dx: -44 },
    ],
  },
];

// Browser-side Canvas2D CAD annotator function (serialized and run inside Chrome page)
function annotatePlateInBrowser(cleanDataUrl, spec) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const COLORS = {
        red: { stroke: '#dc2626', fill: 'rgba(185, 28, 28, 0.94)', text: '#ffffff' },
        blue: { stroke: '#0284c7', fill: 'rgba(3, 105, 161, 0.94)', text: '#ffffff' },
        amber: { stroke: '#d97706', fill: 'rgba(146, 64, 14, 0.94)', text: '#ffffff' },
      };

      // 1. Optional subtle 500 mm floor grid on top-down architectural plan
      if (spec.isPlan && spec.gridLines) {
        ctx.save();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        for (const [p1, p2] of spec.gridLines) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Draw crisp projected CAD millimeter dimension lines, end ticks & pills
      const drawPill = (cx, cy, text, bg, fg) => {
        ctx.save();
        ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const tw = ctx.measureText(text).width;
        const padX = 9;
        const ph = 24;
        const pw = tw + padX * 2;
        const x = Math.max(12, Math.min(w - pw - 12, cx - pw / 2));
        const y = Math.max(12, Math.min(h - ph - 74, cy - ph / 2));
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(x, y, pw, ph, 6);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + pw / 2, y + ph / 2 + 0.5);
        ctx.restore();
      };

      for (const d of spec.projectedDims) {
        if (!d.pA.visible || !d.pB.visible) continue;
        const pal = COLORS[d.color] || COLORS.red;
        const x1 = d.pA.x, y1 = d.pA.y;
        const x2 = d.pB.x, y2 = d.pB.y;
        const len = Math.hypot(x2 - x1, y2 - y1);
        if (len < 6) continue;
        const ux = (x2 - x1) / len;
        const uy = (y2 - y1) / len;
        const nx = -uy;
        const ny = ux;
        const tick = 8;

        // Soft white outer halo for readability on both dark appliances and bright tiles
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.moveTo(x1 - nx * tick, y1 - ny * tick);
        ctx.lineTo(x1 + nx * tick, y1 + ny * tick);
        ctx.moveTo(x2 - nx * tick, y2 - ny * tick);
        ctx.lineTo(x2 + nx * tick, y2 + ny * tick);
        ctx.stroke();

        // Colored CAD line + perpendicular ticks
        ctx.strokeStyle = pal.stroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.moveTo(x1 - nx * tick, y1 - ny * tick);
        ctx.lineTo(x1 + nx * tick, y1 + ny * tick);
        ctx.moveTo(x2 - nx * tick, y2 - ny * tick);
        ctx.lineTo(x2 + nx * tick, y2 + ny * tick);
        ctx.stroke();

        // Endpoint dots
        ctx.fillStyle = pal.stroke;
        for (const [px, py] of [[x1, y1], [x2, y2]]) {
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        const mx = (x1 + x2) * 0.5 + (d.dx || 0);
        const my = (y1 + y2) * 0.5 + (d.dy || 0);
        drawPill(mx, my, d.label, pal.fill, pal.text);
      }

      // 3. Top-right Plan Compass Badge (on plan shot)
      if (spec.isPlan) {
        const cx = w - 92, cy = 78;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.beginPath();
        ctx.roundRect(cx - 66, cy - 52, 132, 104, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy);
        ctx.lineTo(cx + 28, cy);
        ctx.moveTo(cx + 20, cy - 6);
        ctx.lineTo(cx + 28, cy);
        ctx.lineTo(cx + 20, cy + 6);
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx, cy + 26);
        ctx.moveTo(cx - 6, cy + 18);
        ctx.lineTo(cx, cy + 26);
        ctx.lineTo(cx + 6, cy + 18);
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SOUTH (+X)', cx, cy - 31);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('WEST (+Z) ↓', cx, cy + 41);
        ctx.restore();
      }

      // 4. Bottom Architectural Footer Bar with Calibrated Metric Scale Bar
      const barH = 62;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, h - barH, w, 1);

      // Left: Calibrated metric scale bar
      const pxPerM = spec.pxPerMeter || 180;
      // Pick clean metric span (2000 mm if <= 460 px, else 1000 mm if <= 460 px, else 500 mm)
      let totalMm = 2000;
      if (pxPerM * 2.0 > 420) totalMm = 1000;
      if (pxPerM * 1.0 > 420) totalMm = 500;
      const barPx = Math.max(120, Math.min(420, (totalMm / 1000) * pxPerM));
      const sx = 24;
      const sy = h - 30;
      const bh = 10;
      const segs = 4;
      const segW = barPx / segs;

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(spec.scaleLabel || 'METRIC SCALE (mm)', sx, h - 41);

      for (let i = 0; i < segs; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#334155';
        ctx.fillRect(sx + i * segW, sy, segW, bh);
      }
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sx, sy, barPx, bh);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const labels = [0, totalMm / 4, totalMm / 2, (totalMm * 3) / 4, totalMm];
      labels.forEach((mmVal, idx) => {
        ctx.textAlign = idx === 0 ? 'left' : idx === segs ? 'right' : 'center';
        const txt = idx === segs ? `${mmVal} mm` : `${mmVal}`;
        ctx.fillText(txt, sx + idx * segW, h - 7);
      });

      // Right: Shot Title & Architectural Spec Summary
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`KD-${spec.id} · ${spec.title}  |  eResidence Tower 3 · Flat 19A`, w - 24, h - 36);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(`${spec.footerSpec}  ·  All units in mm`, w - 24, h - 14);
      ctx.restore();

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = reject;
    img.src = cleanDataUrl;
  });
}

async function main() {
  const dist = path.join(__dirname, 'dist');
  const { server, port } = await startStaticServer({ dist, plates: dist });
  const { chrome, cdp } = await launchChromeCDP(9345, W, H);

  try {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width: W,
      height: H,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/` });

    for (let i = 0; i < 120; i++) {
      const r = await cdp('Runtime.evaluate', {
        expression: 'Boolean(window.__FLAT_19A__ && window.__FLAT_19A__.renderPhoto && window.__FLAT_19A__.projectFlatPoints)',
        returnByValue: true,
      });
      if (r.result.value) break;
      await new Promise((res) => setTimeout(res, 250));
    }

    const manifest = [];

    for (const shot of ALBUM_SHOTS) {
      // 1. Render Clean High-Res Plate
      const cleanRes = await cdp('Runtime.evaluate', {
        expression: `window.__FLAT_19A__.renderPhoto(${JSON.stringify({ ...shot.cam, quality: 0.92 })})`,
        returnByValue: true,
        awaitPromise: true,
      });
      const cleanDataUrl = cleanRes.result.value;
      const cleanFile = `${shot.id}_${shot.slug}_clean.jpg`;
      const dimsFile = `${shot.id}_${shot.slug}_dims.jpg`;
      const cleanBuf = Buffer.from(String(cleanDataUrl).split(',')[1], 'base64');
      fs.writeFileSync(path.join(outDir, cleanFile), cleanBuf);
      fs.writeFileSync(path.join(distOutDir, cleanFile), cleanBuf);

      // 2. Project all CAD dimension endpoints + scale reference + optional 500 mm plan grid
      const ptsToProject = [];
      for (const d of shot.dims) {
        ptsToProject.push(d.a, d.b);
      }
      const scaleIdx = ptsToProject.length;
      ptsToProject.push(shot.scaleRef[0], shot.scaleRef[1]);

      const gridIdx = ptsToProject.length;
      if (shot.isPlan) {
        for (let gx = 0; gx <= 4500; gx += 500) {
          ptsToProject.push([gx, 10, 0], [gx, 10, 4500]);
        }
        for (let gz = 0; gz <= 4500; gz += 500) {
          ptsToProject.push([0, 10, gz], [4500, 10, gz]);
        }
      }

      const projRes = await cdp('Runtime.evaluate', {
        expression: `window.__FLAT_19A__.projectFlatPoints(${JSON.stringify(ptsToProject)})`,
        returnByValue: true,
      });
      const projected = projRes.result.value;

      const projectedDims = shot.dims.map((d, i) => ({
        label: d.label,
        color: d.color,
        dx: d.dx || 0,
        dy: d.dy || 0,
        pA: projected[i * 2],
        pB: projected[i * 2 + 1],
      }));

      const sA = projected[scaleIdx];
      const sB = projected[scaleIdx + 1];
      const refMeters = shot.scaleRefMeters || 1.0;
      const pxPerMeter = Math.hypot(sB.x - sA.x, sB.y - sA.y) / refMeters;

      let gridLines = null;
      if (shot.isPlan) {
        gridLines = [];
        for (let i = gridIdx; i < projected.length; i += 2) {
          gridLines.push([projected[i], projected[i + 1]]);
        }
      }

      const annotateSpec = {
        id: shot.id,
        title: shot.title,
        isPlan: Boolean(shot.isPlan),
        scaleLabel: shot.scaleLabel,
        footerSpec: shot.footerSpec,
        pxPerMeter,
        projectedDims,
        gridLines,
      };

      const dimsRes = await cdp('Runtime.evaluate', {
        expression: `(${annotatePlateInBrowser.toString()})(${JSON.stringify(cleanDataUrl)}, ${JSON.stringify(annotateSpec)})`,
        returnByValue: true,
        awaitPromise: true,
      });
      const dimsDataUrl = dimsRes.result.value;
      const dimsBuf = Buffer.from(String(dimsDataUrl).split(',')[1], 'base64');
      fs.writeFileSync(path.join(outDir, dimsFile), dimsBuf);
      fs.writeFileSync(path.join(distOutDir, dimsFile), dimsBuf);

      console.log(`[${shot.id}] ${cleanFile} (${(cleanBuf.length / 1024).toFixed(0)} KB) | ${dimsFile} (${(dimsBuf.length / 1024).toFixed(0)} KB) | scale=${pxPerMeter.toFixed(0)} px/m`);

      manifest.push({
        id: shot.id,
        slug: shot.slug,
        zone: shot.zone,
        title: shot.title,
        caption: shot.caption,
        cleanFile,
        dimsFile,
        footerSpec: shot.footerSpec,
      });
    }

    const manifestJson = JSON.stringify(manifest, null, 2);
    fs.writeFileSync(path.join(outDir, 'manifest.json'), manifestJson);
    fs.writeFileSync(path.join(distOutDir, 'manifest.json'), manifestJson);
    console.log(`\nGenerated ${manifest.length * 2} plates (8 Clean + 8 Dimensioned/Scaled) in photos/kitchen-album/`);
  } finally {
    chrome.kill();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
