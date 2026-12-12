import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const photosDir = path.join(__dirname, 'photos');
fs.mkdirSync(photosDir, { recursive: true });

// 20 Art-Directed Architectural Shots representing eResidence Tower 3 · Flat 19A (Muji 無印風 · Family of 3)
export const SHOTS = [
  {
    id: '01',
    file: '01_dollhouse_south_sun.jpg',
    room: 'Overview',
    title: '3D Dollhouse Overview · Muji 無印風',
    caption: 'Complete 496 sq ft furnished 2-bedroom layout with South-facing balcony & twin louvered A/C platforms.',
    pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38,
    ceiling: false, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '02',
    file: '02_dollhouse_evening.jpg',
    room: 'Overview',
    title: '3D Dollhouse · Warm Evening Glow',
    caption: 'Evening lighting showing warm indoor zones, under-cabinet LED strips, globe bedside lamp, and cozy Muji ambience.',
    pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38,
    ceiling: false, doors: true, dims: false, furnitureOn: true, lighting: 'evening',
  },
  {
    id: '03',
    file: '03_top_plan_dimensions.jpg',
    room: 'Overview',
    title: 'Architectural Floor Plan (mm)',
    caption: 'Top-down view with exact millimeter dimensions matching the URA eResidence Tower 3 sales brochure.',
    pos: [4.7, 17.2, 4.0], target: [4.7, 0.0, 3.9], fov: 35,
    ceiling: false, doors: true, dims: true, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '04',
    file: '04_bare_handover_shell.jpg',
    room: 'Overview',
    title: 'Bare Handover Shell Comparison',
    caption: 'Unfurnished developer handover condition with fixed kitchen cabinets, bathroom fittings, and A/C units.',
    pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38,
    ceiling: false, doors: true, dims: false, furnitureOn: false, lighting: 'noon',
  },
  {
    id: '05',
    file: '05_entrance_foyer.jpg',
    room: 'Foyer & Dining',
    title: 'Entrance Foyer Welcome',
    caption: 'Stepping inside the main door: oak coat peg rail, round mirror, shoe stool, custom Muji cabinet, and open sightline to the South balcony.',
    pos: [0.95, 1.46, 0.98], target: [4.2, 1.20, 1.30], fov: 64,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning',
  },
  {
    id: '06',
    file: '06_muji_cabinet_hero.jpg',
    room: 'Foyer & Dining',
    title: 'Custom Muji Cabinet (IMG_0190) · Hero View',
    caption: '1900 × 380 × 2620 mm custom cabinet by the foyer: oak surround, 3 black-frame glass boxes, LED C-niche, oak drawers, shoe bay & stool.',
    pos: [4.32, 1.32, 2.58], target: [3.12, 1.08, 0.36], fov: 64,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '07',
    file: '07_muji_cabinet_evening.jpg',
    room: 'Foyer & Dining',
    title: 'Custom Muji Cabinet · Evening Glow',
    caption: 'Close-up of the black-framed glass display cabinets, warm concealed LED under-cabinet glow, wooden tray, and potted plants at night.',
    pos: [3.55, 1.32, 2.15], target: [3.05, 1.28, 0.35], fov: 56,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'evening',
  },
  {
    id: '08',
    file: '08_dining_room.jpg',
    room: 'Foyer & Dining',
    title: 'Muji Family Dining Corner',
    caption: 'Solid oak dining table (1300 × 760 mm), space-saving wall bench, 2 oak chairs, linen pendant lamp, and wabi-sabi framed prints.',
    pos: [4.55, 1.45, 1.05], target: [2.85, 1.02, 2.25], fov: 60,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'morning',
  },
  {
    id: '09',
    file: '09_living_dining_wide.jpg',
    room: 'Living & Balcony',
    title: 'Living & Dining Full Panorama',
    caption: '5300 × 2600 mm living & dining hall looking South toward the balcony: Muji cabinet + sofa on left, dining set + TV wall on right.',
    pos: [2.35, 1.48, 1.48], target: [6.9, 1.15, 1.50], fov: 58,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '10',
    file: '10_living_sofa_golden.jpg',
    room: 'Living & Balcony',
    title: 'Living Room · Oatmeal Sofa in Golden Hour',
    caption: '3-seater oatmeal linen sofa on oak base with sage, cream & terracotta pillows, woven jute rug, floor lamp, and framed botanical prints.',
    pos: [7.05, 1.42, 2.25], target: [5.72, 0.96, 0.55], fov: 62,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'golden',
  },
  {
    id: '11',
    file: '11_living_tv_wall.jpg',
    room: 'Living & Balcony',
    title: 'Living Room · Slatted Oak TV Wall',
    caption: 'View from the sofa across the rounded oak coffee table toward the slatted oak TV console, 55" wall-mounted TV, and corner olive tree.',
    pos: [5.95, 1.32, 0.72], target: [6.05, 0.96, 2.65], fov: 64,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '12',
    file: '12_balcony_south.jpg',
    room: 'Living & Balcony',
    title: 'South-Facing Balcony & Utility Platform',
    caption: 'Sunny 1660 × 1674 mm balcony with Muji oak chair, round side table, terracotta plants, glass balustrade, and open sliding door to living room.',
    pos: [8.86, 1.52, 2.28], target: [7.68, 0.95, 1.15], fov: 66,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'golden',
  },
  {
    id: '13',
    file: '13_enclosed_kitchen.jpg',
    room: 'Kitchen & Bath',
    title: 'Enclosed Kitchen (梗廚)',
    caption: '1550 × 2275 mm L-shaped kitchen with handover quartz counters, 2-burner hob, range hood, window sink, oak board & kettle.',
    pos: [1.48, 1.52, 1.68], target: [0.75, 1.02, 4.05], fov: 60,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '14',
    file: '14_bathroom_suite.jpg',
    room: 'Kitchen & Bath',
    title: 'Bathroom Suite · Shower, WC & Vanity',
    caption: '2150 × 1550 mm bathroom viewed across the tempered glass shower partition toward the WC, wood vanity, vessel basin & illuminated mirror.',
    pos: [2.22, 1.52, 3.08], target: [3.82, 1.12, 4.12], fov: 62,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '15',
    file: '15_kid_br1_entrance.jpg',
    room: 'Kid Bedroom 1',
    title: 'Kid Bedroom 1 (7yo) · Entering View',
    caption: 'Entering BR1: Muji oak 高架床 (loft bed) + built-in 3-door wardrobe on the right, bright South-window study desk & bookshelves on the left.',
    pos: [5.32, 1.44, 3.56], target: [6.78, 1.18, 3.96], fov: 68,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '16',
    file: '16_kid_br1_loft_wardrobe.jpg',
    room: 'Kid Bedroom 1',
    title: 'Kid BR1 · 高架床, Ladder & Under-Bed Wardrobe',
    caption: 'Angle from the window corner highlighting the solid oak climb-up ladder, rattan toy cubbies, 3-door wardrobe with oak drawers & slatted rail.',
    pos: [7.05, 1.38, 3.38], target: [5.75, 1.08, 4.65], fov: 68,
    ceiling: true, doors: false, dims: false, furnitureOn: true, lighting: 'morning',
  },
  {
    id: '17',
    file: '17_kid_br1_study_corner.jpg',
    room: 'Kid Bedroom 1',
    title: 'Kid BR1 · Bright Study Desk & Bookshelves',
    caption: '1215 × 520 mm Muji oak study desk bathed in South daylight with ergonomic chair, desk lamp, sketchbook, mountain art & 2-tier bookshelves.',
    pos: [5.48, 1.36, 3.85], target: [6.65, 1.12, 2.95], fov: 62,
    ceiling: true, doors: false, dims: false, furnitureOn: true, lighting: 'golden',
  },
  {
    id: '18',
    file: '18_master_br_wide.jpg',
    room: 'Master Bedroom',
    title: 'Master Bedroom · Couple’s Muji Sanctuary',
    caption: '5ft Muji oak Queen storage bed, sage throw, nightstand + globe lamp, bespoke 600 × 1250 mm niche wardrobe & West window vanity.',
    pos: [6.35, 1.48, 7.12], target: [4.45, 1.05, 5.82], fov: 64,
    ceiling: true, doors: true, dims: false, furnitureOn: true, lighting: 'noon',
  },
  {
    id: '19',
    file: '19_master_br_evening.jpg',
    room: 'Master Bedroom',
    title: 'Master Bedroom · Cozy Evening Retreat',
    caption: 'Warm twilight view from the wardrobe corner across the glowing frosted bedside lamp, Queen oak bed, sheer curtains & South window.',
    pos: [4.32, 1.40, 6.72], target: [5.95, 1.02, 5.55], fov: 64,
    ceiling: true, doors: false, dims: false, furnitureOn: true, lighting: 'evening',
  },
  {
    id: '20',
    file: '20_exterior_19f_facade.jpg',
    room: 'Exterior',
    title: '19/F Exterior South-West Facade',
    caption: 'Architectural exterior showcasing the South balcony balustrade, twin A/C louver platforms, panoramic bedroom windows & 19/F MAF fin.',
    pos: [13.6, 3.8, 7.8], target: [5.8, 1.35, 3.7], fov: 42,
    ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden',
  },
];

async function run() {
  const port = 9229;
  const chrome = spawn(
    '/usr/bin/google-chrome',
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--window-size=1280,720',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  try {
    // Wait for CDP endpoint
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json());
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!wsUrl) throw new Error('Chrome CDP failed to start');

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });

    let msgId = 0;
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      }
    });

    const cdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await cdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: 'http://127.0.0.1:4190/' });

    // Wait until window.__FLAT_19A__.renderPhoto is ready
    for (let i = 0; i < 40; i++) {
      const chk = await cdp('Runtime.evaluate', {
        expression: 'Boolean(window.__FLAT_19A__ && window.__FLAT_19A__.renderPhoto)',
        returnByValue: true,
      });
      if (chk?.result?.value === true) break;
      await new Promise((r) => setTimeout(r, 250));
    }

    // Print WebGL performance stats (draw calls, triangles, geometries)
    const statsRes = await cdp('Runtime.evaluate', {
      expression: 'JSON.stringify(window.__FLAT_19A__.getStats())',
      returnByValue: true,
    });
    console.log('WebGL Stats (Dollhouse Auto-Cutaway):', statsRes?.result?.value);

    // Capture all 20 high-resolution photos cleanly
    for (const shot of SHOTS) {
      const expr = `window.__FLAT_19A__.renderPhoto(${JSON.stringify(shot)})`;
      const res = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true });
      const dataUrl = res?.result?.value;
      if (!dataUrl || !dataUrl.startsWith('data:image/jpeg;base64,')) {
        throw new Error(`Failed to capture shot ${shot.id}: ${shot.file}`);
      }
      const b64 = dataUrl.slice('data:image/jpeg;base64,'.length);
      const outPath = path.join(photosDir, shot.file);
      fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
      const kb = (fs.statSync(outPath).size / 1024).toFixed(0);
      console.log(`Captured [${shot.id}/20] ${shot.file} (${kb} KB)`);
    }

    // Write manifest JSON for the swipeable gallery page
    fs.writeFileSync(
      path.join(photosDir, 'manifest.json'),
      JSON.stringify(
        SHOTS.map(({ id, file, room, title, caption, lighting }) => ({
          id, file, room, title, caption, lighting,
        })),
        null,
        2
      )
    );

    ws.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
