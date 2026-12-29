import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticServer, launchChromeCDP } from './fp-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'photos', 'living-dining-album');
const distOutDir = path.join(__dirname, 'dist', 'photos', 'living-dining-album');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(distOutDir, { recursive: true });

const W = 1920;
const H = 1080;

export const SHOTS = [
  // --- PART A: Dining Area Hero (Living side looking toward Dining Table, Pendant & Open Kitchen) ---
  {
    file: '01_dining_compact_south_sun.jpg',
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Dining Area Hero · Compact 0.9 × 0.7 m · South Sun',
    caption: 'Travertine sintered-stone table (0.9 × 0.7 m, 1 cm wall gap), 2 Muji oak chairs, 3-head walnut & glass pendant, and open kitchen flow.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'noon' },
  },
  {
    file: '02_dining_expanded_south_sun.jpg',
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Dining Area Hero · Expanded 1.4 × 0.7 m · South Sun',
    caption: 'Same angle with the telescoping +50 cm travertine leaf extended (1.4 × 0.7 m) and 4 Muji oak chairs along the long sides.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'noon' },
  },
  {
    file: '03_dining_compact_golden.jpg',
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'golden',
    lightingLabel: 'Golden Hour',
    title: 'Dining Area Hero · Compact 0.9 × 0.7 m · Golden Hour',
    caption: 'Warm late-afternoon sun across the travertine tabletop, walnut pendant heads, and Muji oak flooring.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    file: '04_dining_expanded_golden.jpg',
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'golden',
    lightingLabel: 'Golden Hour',
    title: 'Dining Area Hero · Expanded 1.4 × 0.7 m · Golden Hour',
    caption: 'Expanded 4-seat dining layout in warm golden afternoon lighting with subtle pendant and entry-cabinet glow.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    file: '05_dining_compact_evening.jpg',
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'evening',
    lightingLabel: 'Evening',
    title: 'Dining Area Hero · Compact 0.9 × 0.7 m · Evening',
    caption: 'Cozy evening mood lit by the 3-head walnut & blown-glass dining pendant and recessed entry-cabinet LED strips.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'evening' },
  },
  {
    file: '06_dining_expanded_evening.jpg',
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'evening',
    lightingLabel: 'Evening',
    title: 'Dining Area Hero · Expanded 1.4 × 0.7 m · Evening',
    caption: 'Evening dinner hosting mode with the expanded 1.4 × 0.7 m table warmly illuminated beneath the 3-head pendant.',
    cam: { pos: [5.05, 1.50, 1.44], target: [2.60, 1.00, 2.34], fov: 58, ceiling: true, doors: true, wallMode: 'full', lighting: 'evening' },
  },
  {
    file: '07_dining_entry_angle_compact_morning.jpg',
    zone: 'Dining Area',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'morning',
    lightingLabel: 'Morning',
    title: 'Dining & Entry Cabinet · Compact 0.9 × 0.7 m · Morning',
    caption: 'View from the kitchen-side dining edge showing the 1 cm wall gap, 1600 mm travertine entry cabinet, and generous 1288 mm walkway.',
    cam: { pos: [2.12, 1.44, 2.38], target: [3.95, 1.08, 1.42], fov: 62, ceiling: true, doors: true, wallMode: 'full', lighting: 'morning' },
  },
  {
    file: '08_dining_entry_angle_expanded_morning.jpg',
    zone: 'Dining Area',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'morning',
    lightingLabel: 'Morning',
    title: 'Dining & Entry Cabinet · Expanded 1.4 × 0.7 m · Morning',
    caption: 'Same angle with the expanded 1.4 × 0.7 m table showing the remaining 788 mm clear passage beside the entry cabinet.',
    cam: { pos: [2.12, 1.44, 2.38], target: [3.95, 1.08, 1.42], fov: 62, ceiling: true, doors: true, wallMode: 'full', lighting: 'morning' },
  },

  // --- PART B: Whole Living & Dining Room Wide Views ---
  {
    file: '09_whole_living_from_balcony_compact_south_sun.jpg',
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Whole Living & Dining (from Balcony) · Compact · South Sun',
    caption: 'Full-depth view from the south balcony glass door across the sofa, TV wall, compact dining set, entry cabinet, and open kitchen.',
    cam: { pos: [7.12, 1.54, 1.48], target: [2.55, 1.08, 1.55], fov: 72, ceiling: true, doors: true, wallMode: 'full', lighting: 'noon' },
  },
  {
    file: '10_whole_living_from_balcony_expanded_south_sun.jpg',
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Whole Living & Dining (from Balcony) · Expanded · South Sun',
    caption: 'Full-depth view from the balcony with the dining table expanded to 1.4 × 0.7 m (4 seats), keeping a clean open-plan flow.',
    cam: { pos: [7.12, 1.54, 1.48], target: [2.55, 1.08, 1.55], fov: 72, ceiling: true, doors: true, wallMode: 'full', lighting: 'noon' },
  },
  {
    file: '11_whole_living_from_balcony_expanded_golden.jpg',
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'golden',
    lightingLabel: 'Golden Hour',
    title: 'Whole Living & Dining (from Balcony) · Expanded · Golden Hour',
    caption: 'Golden-hour warmth across the entire 5.3 m living-dining hall with the expanded 4-seat dining area.',
    cam: { pos: [7.12, 1.54, 1.48], target: [2.55, 1.08, 1.55], fov: 72, ceiling: true, doors: true, wallMode: 'full', lighting: 'golden' },
  },
  {
    file: '12_whole_living_from_balcony_compact_evening.jpg',
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'evening',
    lightingLabel: 'Evening',
    title: 'Whole Living & Dining (from Balcony) · Compact · Evening',
    caption: 'Evening lighting atmosphere across the whole living and dining space: floor lamp, 3-head walnut glass pendant, and warm cabinet LEDs.',
    cam: { pos: [7.12, 1.54, 1.48], target: [2.55, 1.08, 1.55], fov: 72, ceiling: true, doors: true, wallMode: 'full', lighting: 'evening' },
  },
  {
    file: '13_whole_living_from_foyer_compact_morning.jpg',
    zone: 'Whole Living & Dining',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'morning',
    lightingLabel: 'Morning',
    title: 'Whole Living & Dining (from Entry) · Compact · Morning',
    caption: 'Arrival perspective from the foyer looking past the entry cabinet and compact dining table toward the living sofa and sunlit balcony.',
    cam: { pos: [1.98, 1.48, 1.24], target: [6.80, 1.08, 1.62], fov: 65, ceiling: true, doors: true, wallMode: 'full', lighting: 'morning' },
  },
  {
    file: '14_whole_living_from_foyer_expanded_evening.jpg',
    zone: 'Whole Living & Dining',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'evening',
    lightingLabel: 'Evening',
    title: 'Whole Living & Dining (from Entry) · Expanded · Evening',
    caption: 'Evening arrival view with the expanded 1.4 × 0.7 m dining table, glowing 3-head pendant, and warm living room lighting.',
    cam: { pos: [1.98, 1.48, 1.24], target: [6.80, 1.08, 1.62], fov: 65, ceiling: true, doors: true, wallMode: 'full', lighting: 'evening' },
  },

  // --- PART C: Elevated Layout Overview (Compact vs Expanded) ---
  {
    file: '15_overview_living_dining_compact_south_sun.jpg',
    zone: 'Layout Overview',
    table: 'compact',
    tableLabel: '0.9 × 0.7 m (Compact)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Living & Dining 3D Overview · Compact 0.9 × 0.7 m · South Sun',
    caption: 'Elevated cutaway overview of the entire living & dining layout showing the 0.9 × 0.7 m table footprint, 1 cm wall gap, and open circulation.',
    cam: { pos: [7.65, 4.95, 1.52], target: [3.65, 0.55, 1.62], fov: 56, ceiling: false, doors: true, wallMode: 'auto', lighting: 'noon' },
  },
  {
    file: '16_overview_living_dining_expanded_south_sun.jpg',
    zone: 'Layout Overview',
    table: 'expanded',
    tableLabel: '1.4 × 0.7 m (Expanded)',
    lighting: 'noon',
    lightingLabel: 'South Sun',
    title: 'Living & Dining 3D Overview · Expanded 1.4 × 0.7 m · South Sun',
    caption: 'Same elevated cutaway with the table expanded to 1.4 × 0.7 m (4 seats), keeping the 1 cm wall gap and clear 788 mm entry walkway.',
    cam: { pos: [7.65, 4.95, 1.52], target: [3.65, 0.55, 1.62], fov: 56, ceiling: false, doors: true, wallMode: 'auto', lighting: 'noon' },
  },
];

function buildAlbumHtml() {
  const cards = SHOTS.map((s, idx) => `
    <article class="card" data-zone="${s.zone}" data-table="${s.table}" data-lighting="${s.lighting}">
      <a class="thumb" href="photos/living-dining-album/${s.file}" target="_blank" rel="noopener">
        <img src="photos/living-dining-album/${s.file}" alt="${s.title}" loading="${idx < 4 ? 'eager' : 'lazy'}" />
        <span class="badge">${String(idx + 1).padStart(2, '0')} · ${s.tableLabel} · ${s.lightingLabel}</span>
      </a>
      <div class="meta">
        <h3>${s.title}</h3>
        <p>${s.caption}</p>
      </div>
    </article>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>eResidence 3 Flat 19A — Living & Dining Album</title>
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
      max-width: 1400px;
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
    .sub { font-size: 13px; color: #9ca3af; margin-top: 4px; }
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
      max-width: 1400px;
      margin: 0 auto 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .filter-group {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-right: 14px;
    }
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
      background: #0284c7;
      border-color: #38bdf8;
      color: #fff;
      font-weight: 600;
    }
    .grid {
      max-width: 1400px;
      margin: 0 auto;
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
      background: rgba(12, 16, 22, 0.82);
      backdrop-filter: blur(6px);
      color: #f9fafb;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid rgba(255,255,255,0.14);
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
      <h1>Living & Dining Album · eResidence 3 Flat 19A</h1>
      <div class="sub">16 Full-HD renders · Expandable 0.9×0.7 m ↔ 1.4×0.7 m Travertine Table (1 cm wall gap) · 3-Head Walnut Glass Pendant · 4 Lighting Moods</div>
    </div>
    <nav class="nav-links">
      <a href="index.html">← 3D Viewer</a>
      <a href="kitchen-album.html">Kitchen Album</a>
      <a href="gallery.html">20 Photos</a>
      <a href="video.html">Video Tour</a>
    </nav>
  </header>

  <div class="filters">
    <div class="filter-group" data-group="table">
      <button class="pill active" data-val="all">All Tables</button>
      <button class="pill" data-val="compact">Compact 0.9×0.7m</button>
      <button class="pill" data-val="expanded">Expanded 1.4×0.7m</button>
    </div>
    <div class="filter-group" data-group="lighting">
      <button class="pill active" data-val="all">All Lighting</button>
      <button class="pill" data-val="morning">Morning</button>
      <button class="pill" data-val="noon">South Sun</button>
      <button class="pill" data-val="golden">Golden Hour</button>
      <button class="pill" data-val="evening">Evening</button>
    </div>
  </div>

  <main class="grid">
${cards}
  </main>

  <script>
    const state = { table: 'all', lighting: 'all' };
    document.querySelectorAll('.filter-group').forEach(grp => {
      const key = grp.dataset.group;
      grp.querySelectorAll('.pill').forEach(btn => {
        btn.addEventListener('click', () => {
          state[key] = btn.dataset.val;
          grp.querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b === btn));
          document.querySelectorAll('.card').forEach(c => {
            const okTable = state.table === 'all' || c.dataset.table === state.table;
            const okLight = state.lighting === 'all' || c.dataset.lighting === state.lighting;
            c.classList.toggle('hidden', !(okTable && okLight));
          });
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
const { chrome, ws, cdp } = await launchChromeCDP(9237, W, H);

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
      throw new Error(`Failed rendering ${s.file}: ${JSON.stringify(res)}`);
    }
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
    fs.writeFileSync(path.join(outDir, s.file), buf);
    fs.writeFileSync(path.join(distOutDir, s.file), buf);
    console.log(`Rendered ${s.file} (${(buf.length / 1024).toFixed(1)} KB)`);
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
