import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchChromeCDP } from './fp-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseOutDir = path.join(__dirname, 'photos', 'living-dining-album');
const baseDistDir = path.join(__dirname, 'dist', 'photos', 'living-dining-album');

// Clean old flat files and recreate compact/ & expanded/ subfolders
for (const root of [baseOutDir, baseDistDir]) {
  if (fs.existsSync(root)) fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(path.join(root, 'picked'), { recursive: true });
  fs.mkdirSync(path.join(root, 'compact'), { recursive: true });
  fs.mkdirSync(path.join(root, 'expanded'), { recursive: true });
}

const W = 1920;
const H = 1080;

// Exact vertical FOV (degrees) for full-frame 35mm sensor cropped to 16:9 (36 x 20.25 mm)
function lensToVfov(mm) {
  return Number(((2 * Math.atan(20.25 / (2 * mm)) * 180) / Math.PI).toFixed(2));
}

export const SHOTS = [
  // =========================================================================
  // PICKED (10 Curated 18 mm & 24 mm Golden Hour: 8 Compact + 2 Expanded)
  // =========================================================================
  {
    folder: 'picked',
    file: '01_18mm_compact_whole_hall_from_balcony.jpg',
    lensMm: 18,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Whole Hall (Balcony End) · 18 mm · Compact',
    caption: '18 mm ultra-wide sweep from the balcony end across sofa, TV wall, compact dining table, curved walnut globe pendant, entry cabinet & open kitchen.',
    cam: { pos: [7.14, 1.50, 1.48], target: [2.55, 1.08, 1.55], fov: lensToVfov(18), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '02_18mm_expanded_whole_hall_from_balcony.jpg',
    lensMm: 18,
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Whole Hall (Balcony End) · 18 mm · Expanded',
    caption: 'Exact matching 18 mm whole-hall sweep in 4-seat hosting mode (1.4×0.7 m expanded travertine table).',
    cam: { pos: [7.14, 1.50, 1.48], target: [2.55, 1.08, 1.55], fov: lensToVfov(18), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '03_18mm_compact_foyer_arrival_to_balcony.jpg',
    lensMm: 18,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Foyer Arrival → Living & Balcony · 18 mm · Compact',
    caption: 'First-impression 18 mm arrival perspective past the 1600 mm travertine entry cabinet and dining area straight to the golden balcony.',
    cam: { pos: [1.96, 1.48, 1.24], target: [6.85, 1.08, 1.60], fov: lensToVfov(18), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '04_24mm_compact_dining_hero_3quarter.jpg',
    lensMm: 24,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining Hero 3/4 · 24 mm · Compact',
    caption: 'Signature 24 mm hero of the compact 0.9×0.7 m travertine table (1 cm wall gap), 2 Muji oak chairs, curved walnut 3-globe pendant & open kitchen.',
    cam: { pos: [5.18, 1.46, 1.32], target: [2.85, 1.02, 2.34], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '05_24mm_expanded_dining_hero_3quarter.jpg',
    lensMm: 24,
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Dining Hero 3/4 · 24 mm · Expanded',
    caption: 'Exact matching 24 mm hero with the +50 cm travertine leaf extended (1.4×0.7 m, 4 chairs) beneath the curved walnut 3-globe pendant.',
    cam: { pos: [5.18, 1.46, 1.32], target: [2.85, 1.02, 2.34], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '06_24mm_compact_dining_entry_walkway.jpg',
    lensMm: 24,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining & Entry Walkway · 24 mm · Compact',
    caption: '24 mm kitchen-edge angle showcasing the 1288 mm walkway, 1600 mm travertine entry cabinet, curved walnut 3-globe pendant & living flow.',
    cam: { pos: [2.04, 1.44, 2.46], target: [4.55, 1.08, 1.32], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '07_24mm_compact_living_room_balcony_hero.jpg',
    lensMm: 24,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living Room & Balcony Hero · 24 mm · Compact',
    caption: 'Dedicated 24 mm living room portrait capturing the oatmeal sofa, woven rug, floor lamp, fluted oak TV console, plant & sunset balcony.',
    cam: { pos: [3.65, 1.44, 1.44], target: [7.40, 1.12, 1.56], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '08_24mm_compact_living_diagonal_sofa_corner.jpg',
    lensMm: 24,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living Diagonal (Sofa Side) · 24 mm · Compact',
    caption: '24 mm diagonal from the sofa-balcony corner across the rug, TV wall, corridor, compact dining area & arched 3-globe pendant.',
    cam: { pos: [6.98, 1.48, 0.72], target: [2.95, 1.06, 2.26], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '09_24mm_compact_living_diagonal_tv_corner.jpg',
    lensMm: 24,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living Diagonal (TV Side) · 24 mm · Compact',
    caption: 'Opposite 24 mm diagonal highlighting the oatmeal sofa, floor lamp, 1600 mm entry cabinet & dining area.',
    cam: { pos: [6.98, 1.48, 2.42], target: [3.15, 1.08, 1.12], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'picked',
    file: '10_24mm_compact_elevated_layout_overview.jpg',
    lensMm: 24,
    zone: 'Layout Overview',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Elevated 3/4 Layout Overview · 24 mm · Compact',
    caption: 'Unobstructed 24 mm cutaway overview tying together the full living, dining, entry & open-kitchen layout.',
    cam: { pos: [8.40, 5.40, 1.52], target: [3.95, 0.55, 1.58], fov: lensToVfov(24), ceiling: false, doors: true, wallMode: 'auto', lighting: 'golden' },
  },

  // =========================================================================
  // COMPACT (0.9 x 0.7 m, 2 chairs) — 12 Golden Hour angles & focal lengths
  // =========================================================================
  {
    folder: 'compact',
    file: '01_compact_24mm_dining_hero_3quarter.jpg',
    lensMm: 24,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining Hero 3/4 · 24 mm · Golden Hour',
    caption: 'Classic 24 mm architectural 3/4 view of the compact 0.9×0.7 m travertine table (1 cm wall gap), 2 Muji oak chairs, 3-head walnut glass pendant & open kitchen.',
    cam: { pos: [5.18, 1.46, 1.32], target: [2.85, 1.02, 2.34], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '02_compact_35mm_dining_natural_eye.jpg',
    lensMm: 35,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining Natural Eye-Level · 35 mm · Golden Hour',
    caption: 'Distortion-free 35 mm natural perspective from the living-dining transition showing true table proportions, framed art, and pendant spacing.',
    cam: { pos: [5.68, 1.42, 1.56], target: [3.05, 1.04, 2.36], fov: lensToVfov(35), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '03_compact_50mm_table_pendant_editorial.jpg',
    lensMm: 50,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Table & Pendant Editorial · 50 mm · Golden Hour',
    caption: '50 mm standard-lens editorial framing compressing the travertine tabletop, natural oak legs, and 3-head walnut blown-glass pendant.',
    cam: { pos: [6.55, 1.34, 1.66], target: [3.25, 1.18, 2.36], fov: lensToVfov(50), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '04_compact_60mm_pendant_table_detail.jpg',
    lensMm: 60,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Pendant & Travertine Vignette · 60 mm · Golden Hour',
    caption: '60 mm telephoto detail highlighting the Neo-Chinese walnut & glass pendant shades, brass collars, travertine stone veining, and 1 cm wall gap.',
    cam: { pos: [7.08, 1.32, 1.98], target: [3.25, 1.22, 2.38], fov: lensToVfov(60), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '05_compact_28mm_seated_eye_level.jpg',
    lensMm: 28,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Seated Eye-Level Dining · 28 mm · Golden Hour',
    caption: 'Low 1.12 m seated-eye perspective with a 28 mm lens looking across the travertine tabletop straight into the open kitchen.',
    cam: { pos: [5.08, 1.14, 1.68], target: [2.45, 1.14, 2.38], fov: lensToVfov(28), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '06_compact_20mm_dining_entry_cabinet.jpg',
    lensMm: 20,
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining & 1600 mm Entry Cabinet · 20 mm · Golden Hour',
    caption: '20 mm wide view from the kitchen threshold capturing the compact table, 1288 mm entry walkway, travertine entry cabinet, living sofa, and balcony.',
    cam: { pos: [2.14, 1.45, 2.40], target: [4.35, 1.08, 1.35], fov: lensToVfov(20), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '07_compact_35mm_dining_to_balcony.jpg',
    lensMm: 35,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Dining-to-Balcony Sightline · 35 mm · Golden Hour',
    caption: '35 mm natural sightline from the open kitchen edge across the dining table and living room toward the golden-hour balcony.',
    cam: { pos: [2.04, 1.44, 1.90], target: [6.95, 1.12, 1.54], fov: lensToVfov(35), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '08_compact_18mm_whole_living_from_balcony.jpg',
    lensMm: 18,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Whole Living & Dining (Balcony End) · 18 mm · Golden Hour',
    caption: '18 mm ultra-wide architectural shot from the balcony glass door sweeping across the sofa, TV wall, compact dining area, entry cabinet, and open kitchen.',
    cam: { pos: [7.14, 1.50, 1.48], target: [2.55, 1.08, 1.55], fov: lensToVfov(18), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '09_compact_24mm_living_diagonal_sofa_corner.jpg',
    lensMm: 24,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living & Dining Diagonal (Sofa Side) · 24 mm · Golden Hour',
    caption: '24 mm diagonal framing from the balcony-sofa corner showcasing the living rug, fluted TV console, compact dining set, and 3-head pendant.',
    cam: { pos: [6.98, 1.48, 0.72], target: [2.95, 1.06, 2.26], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '10_compact_24mm_living_diagonal_tv_corner.jpg',
    lensMm: 24,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living & Entry Diagonal (TV Side) · 24 mm · Golden Hour',
    caption: 'Opposite 24 mm diagonal from the TV-balcony corner highlighting the oatmeal sofa, floor lamp, 1600 mm entry cabinet, and dining zone.',
    cam: { pos: [6.98, 1.48, 2.42], target: [3.15, 1.08, 1.12], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '11_compact_20mm_whole_living_from_foyer.jpg',
    lensMm: 20,
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Whole Living & Dining (Entry View) · 20 mm · Golden Hour',
    caption: '20 mm arrival view from the foyer past the entry cabinet and compact dining table toward the sunlit living room and balcony.',
    cam: { pos: [1.98, 1.48, 1.24], target: [6.80, 1.08, 1.62], fov: lensToVfov(20), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'compact',
    file: '12_compact_28mm_elevated_overview.jpg',
    lensMm: 28,
    zone: 'Layout Overview',
    table: 'compact',
    tableLabel: 'Compact 0.9×0.7 m',
    title: 'Living & Dining 3D Overview · 28 mm · Golden Hour',
    caption: 'Elevated 28 mm 3/4 cutaway overview showing the compact 0.9×0.7 m footprint, 1 cm wall gap, and generous open-plan walkways.',
    cam: { pos: [8.45, 5.55, 1.52], target: [3.85, 0.55, 1.62], fov: lensToVfov(28), ceiling: false, doors: true, wallMode: 'auto', lighting: 'golden' },
  },

  // =========================================================================
  // EXPANDED (1.4 x 0.7 m, 4 chairs) — 6 Matching Golden Hour angles
  // =========================================================================
  {
    folder: 'expanded',
    file: '01_expanded_24mm_dining_hero_3quarter.jpg',
    lensMm: 24,
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Dining Hero 3/4 · 24 mm · Golden Hour',
    caption: '24 mm architectural 3/4 view with the +50 cm travertine leaf extended (1.4×0.7 m, 4 Muji oak chairs, 1 cm wall gap).',
    cam: { pos: [5.18, 1.46, 1.32], target: [2.85, 1.02, 2.34], fov: lensToVfov(24), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'expanded',
    file: '02_expanded_35mm_dining_natural_eye.jpg',
    lensMm: 35,
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Dining Natural Eye-Level · 35 mm · Golden Hour',
    caption: '35 mm natural eye-level view showing the full 1.4 m expanded table length and 4-seat spacing under the 3-head pendant.',
    cam: { pos: [5.68, 1.42, 1.56], target: [3.05, 1.04, 2.36], fov: lensToVfov(35), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'expanded',
    file: '03_expanded_20mm_dining_entry_cabinet.jpg',
    lensMm: 20,
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Dining & 1600 mm Entry Cabinet · 20 mm · Golden Hour',
    caption: '20 mm wide view showing the expanded 1.4×0.7 m table with 788 mm clear passage beside the travertine entry cabinet.',
    cam: { pos: [2.14, 1.45, 2.40], target: [4.35, 1.08, 1.35], fov: lensToVfov(20), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'expanded',
    file: '04_expanded_18mm_whole_living_from_balcony.jpg',
    lensMm: 18,
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Whole Living & Dining (Balcony End) · 18 mm · Golden Hour',
    caption: '18 mm ultra-wide full-hall view from the balcony with the expanded 4-seat dining layout in warm Golden Hour light.',
    cam: { pos: [7.14, 1.50, 1.48], target: [2.55, 1.08, 1.55], fov: lensToVfov(18), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'expanded',
    file: '05_expanded_20mm_whole_living_from_foyer.jpg',
    lensMm: 20,
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Whole Living & Dining (Entry View) · 20 mm · Golden Hour',
    caption: '20 mm arrival perspective from the foyer past the expanded 1.4×0.7 m table and glowing pendant toward the living room & balcony.',
    cam: { pos: [1.98, 1.48, 1.24], target: [6.80, 1.08, 1.62], fov: lensToVfov(20), ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    folder: 'expanded',
    file: '06_expanded_28mm_elevated_overview.jpg',
    lensMm: 28,
    zone: 'Layout Overview',
    table: 'expanded',
    tableLabel: 'Expanded 1.4×0.7 m',
    title: 'Living & Dining 3D Overview · 28 mm · Golden Hour',
    caption: 'Elevated 28 mm 3/4 cutaway overview showing the expanded 1.4×0.7 m footprint, 4 chairs, 1 cm wall gap, and 788 mm entry passage.',
    cam: { pos: [8.45, 5.55, 1.52], target: [3.85, 0.55, 1.62], fov: lensToVfov(28), ceiling: false, doors: true, wallMode: 'auto', lighting: 'golden' },
  },
];

function buildAlbumHtml() {
  const renderSection = (folder, heading, subtitle) => {
    const list = SHOTS.filter((s) => s.folder === folder);
    const cards = list.map((s, idx) => `
      <article class="card" data-folder="${s.folder}" data-lens="${s.lensMm}">
        <a class="thumb" href="photos/living-dining-album/${s.folder}/${s.file}" target="_blank" rel="noopener">
          <img src="photos/living-dining-album/${s.folder}/${s.file}" alt="${s.title}" loading="${folder === 'compact' && idx < 4 ? 'eager' : 'lazy'}" />
          <span class="badge">${String(idx + 1).padStart(2, '0')} · ${s.lensMm} mm · ${s.tableLabel}</span>
        </a>
        <div class="meta">
          <h3>${s.title}</h3>
          <p>${s.caption}</p>
        </div>
      </article>`).join('\n');

    return `
    <section class="folder-section" data-section="${folder}">
      <div class="section-head">
        <h2>${heading}</h2>
        <span>${subtitle}</span>
      </div>
      <div class="grid">
${cards}
      </div>
    </section>`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>eResidence 3 Flat 19A — Living & Dining Golden Hour Album</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang TC", sans-serif;
      background: #101318;
      color: #f3f4f6;
      line-height: 1.5;
      padding: 24px;
    }
    header {
      max-width: 1420px;
      margin: 0 auto 20px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 16px;
    }
    h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
    .sub { font-size: 13px; color: #d6c3a5; margin-top: 4px; }
    .nav-links { display: flex; gap: 8px; flex-wrap: wrap; }
    .nav-links a {
      text-decoration: none;
      color: #e5e7eb;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.14);
      padding: 7px 13px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    }
    .nav-links a:hover { background: rgba(255,255,255,0.16); }
    .filters {
      max-width: 1420px;
      margin: 0 auto 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    .filter-group { display: flex; gap: 6px; flex-wrap: wrap; margin-right: 12px; }
    .pill {
      background: rgba(255,255,255,0.07);
      border: 1px solid rgba(255,255,255,0.14);
      color: #d1d5db;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      cursor: pointer;
    }
    .pill.active {
      background: #b45309;
      border-color: #f59e0b;
      color: #fff;
      font-weight: 600;
    }
    .folder-section { max-width: 1420px; margin: 0 auto 36px; }
    .folder-section.hidden { display: none; }
    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(245, 158, 11, 0.25);
    }
    .section-head h2 { font-size: 18px; color: #fde68a; }
    .section-head span { font-size: 13px; color: #9ca3af; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 18px;
    }
    .card {
      background: #171c24;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card.hidden { display: none; }
    .thumb { position: relative; display: block; aspect-ratio: 16 / 9; background: #0b0d11; overflow: hidden; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
    .thumb:hover img { transform: scale(1.02); }
    .badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(16, 13, 10, 0.82);
      backdrop-filter: blur(6px);
      color: #fef3c7;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid rgba(245, 158, 11, 0.35);
    }
    .meta { padding: 12px 14px 14px; }
    .meta h3 { font-size: 14px; font-weight: 600; color: #f9fafb; margin-bottom: 4px; }
    .meta p { font-size: 12px; color: #9ca3af; }
    @media (max-width: 520px) {
      body { padding: 14px; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Living & Dining Golden Hour Album · eResidence 3 Flat 19A</h1>
      <div class="sub">28 Full-HD Golden Hour renders · Picked (10) · Compact (12) · Expanded (6) · Curved Walnut 3-Globe Pendant &amp; Expandable Travertine Table</div>
    </div>
    <nav class="nav-links">
      <a href="index.html">← 3D Viewer</a>
      <a href="kitchen-album.html">Kitchen Album</a>
      <a href="gallery.html">20 Photos</a>
      <a href="video.html">Video Tour</a>
    </nav>
  </header>

  <div class="filters">
    <div class="filter-group" data-group="folder">
      <button class="pill active" data-val="picked">Picked (10)</button>
      <button class="pill" data-val="compact">Compact 0.9×0.7m (12)</button>
      <button class="pill" data-val="expanded">Expanded 1.4×0.7m (6)</button>
      <button class="pill" data-val="all">All Folders (28)</button>
    </div>
    <div class="filter-group" data-group="lens">
      <button class="pill active" data-val="all">All Lenses</button>
      <button class="pill" data-val="18">18 mm</button>
      <button class="pill" data-val="20">20 mm</button>
      <button class="pill" data-val="24">24 mm</button>
      <button class="pill" data-val="28">28 mm</button>
      <button class="pill" data-val="35">35 mm</button>
      <button class="pill" data-val="50">50 mm</button>
      <button class="pill" data-val="60">60 mm</button>
    </div>
  </div>

  <main>
${renderSection('picked', 'Picked Shortlist · 18 mm & 24 mm (10 Photos)', '8 Compact + 2 Expanded · Golden Hour · Curved Walnut 3-Globe Pendant')}
${renderSection('compact', 'Compact Folder · 0.9 × 0.7 m (12 Photos)', 'Golden Hour · Multi-lens 18 mm, 20 mm, 24 mm, 28 mm, 35 mm, 50 mm, 60 mm')}
${renderSection('expanded', 'Expanded Folder · 1.4 × 0.7 m (6 Photos)', 'Golden Hour · Matching 18 mm, 20 mm, 24 mm, 28 mm, 35 mm angles')}
  </main>

  <script>
    const state = { folder: 'picked', lens: 'all' };
    function applyFilters() {
      document.querySelectorAll('.folder-section').forEach(sec => {
        const folderOk = state.folder === 'all' || sec.dataset.section === state.folder;
        let visibleCount = 0;
        sec.querySelectorAll('.card').forEach(c => {
          const lensOk = state.lens === 'all' || c.dataset.lens === state.lens;
          const show = folderOk && lensOk;
          c.classList.toggle('hidden', !show);
          if (show) visibleCount++;
        });
        sec.classList.toggle('hidden', visibleCount === 0);
      });
    }
    applyFilters();
    document.querySelectorAll('.filter-group').forEach(grp => {
      const key = grp.dataset.group;
      grp.querySelectorAll('.pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state[key] = btn.dataset.val;
          grp.querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b === btn));
          applyFilters();
        });
      });
    });
  </script>
</body>
</html>`;
}

const { server, port } = await startStaticServer({
  dist: path.join(__dirname, 'dist'),
  plates: path.join(__dirname, 'dist'),
});
const { chrome, ws, cdp } = await launchChromeCDP(9238, W, H);

try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/` });
  await new Promise((r) => setTimeout(r, 2600));

  for (const s of SHOTS) {
    const isExpanded = s.table === 'expanded';
    const expr = `(() => {
      window.__FLAT_19A__.setTableExpanded(${isExpanded});
      return window.__FLAT_19A__.renderPhoto(${JSON.stringify({ ...s.cam, quality: 0.92 })});
    })()`;
    const res = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true });
    const dataUrl = res?.result?.value;
    if (!dataUrl || !dataUrl.startsWith('data:image/jpeg')) {
      throw new Error(`Failed rendering ${s.folder}/${s.file}: ${JSON.stringify(res)}`);
    }
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
    fs.writeFileSync(path.join(baseOutDir, s.folder, s.file), buf);
    fs.writeFileSync(path.join(baseDistDir, s.folder, s.file), buf);
    console.log(`Rendered ${s.folder}/${s.file} (${s.lensMm}mm, fov ${s.cam.fov}°, ${(buf.length / 1024).toFixed(1)} KB)`);
  }

  const html = buildAlbumHtml();
  fs.writeFileSync(path.join(__dirname, 'living-dining-album.html'), html);
  fs.writeFileSync(path.join(__dirname, 'dist', 'living-dining-album.html'), html);
  console.log('Generated living-dining-album.html & dist/living-dining-album.html');
  ws.close();
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
