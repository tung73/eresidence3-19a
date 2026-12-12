import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const videoDir = path.join(__dirname, 'video');
const platesDir = path.join(videoDir, 'plates');
fs.mkdirSync(platesDir, { recursive: true });

const FPS = 30;
const TOTAL_DURATION = 100.0;
const TOTAL_FRAMES = Math.round(TOTAL_DURATION * FPS); // 3000 silky 30fps frames!
const PLATE_W = 1920;
const PLATE_H = 1080;
const OUT_W = 1280;
const OUT_H = 720;

const SKIP_PLATES = process.argv.includes('--reuse-plates');

/**
 * 21 Ultra-Sharp 1920x1080 Full-HD Studio Plates (4x MSAA + PCF Soft Shadows)
 * Includes 3 pixel-locked transformation pairs:
 *   - Bare Handover -> Muji 無印風 Dollhouse
 *   - Custom Muji Cabinet Day -> Warm Evening LED Glow
 *   - Master Bedroom Golden Hour -> Cozy Evening Globe Lamp
 */
const PLATES = [
  { id: 'p01_exterior_golden', pos: [13.8, 3.8, 7.6], target: [5.8, 1.35, 3.7], fov: 42, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p02_dollhouse_bare', pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38, ceiling: false, doors: true, dims: false, furnitureOn: false, wallMode: 'auto', lighting: 'noon' },
  { id: 'p03_dollhouse_muji', pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38, ceiling: false, doors: true, dims: false, furnitureOn: true, wallMode: 'auto', lighting: 'noon' },
  { id: 'p04_top_plan_dims', pos: [4.7, 17.2, 4.0], target: [4.7, 0.0, 3.9], fov: 35, ceiling: false, doors: true, dims: true, furnitureOn: true, wallMode: 'auto', lighting: 'noon' },
  { id: 'p05_foyer_welcome', pos: [0.95, 1.46, 0.98], target: [4.2, 1.20, 1.30], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'morning' },
  { id: 'p06_cabinet_day', pos: [4.32, 1.32, 2.58], target: [3.12, 1.08, 0.36], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p07_cabinet_evening', pos: [4.32, 1.32, 2.58], target: [3.12, 1.08, 0.36], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'evening' },
  { id: 'p08_dining_morning', pos: [4.55, 1.45, 1.05], target: [2.85, 1.02, 2.25], fov: 60, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'morning' },
  { id: 'p09_living_hall_wide', pos: [2.35, 1.48, 1.48], target: [6.9, 1.15, 1.50], fov: 58, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p10_living_sofa_golden', pos: [7.05, 1.42, 2.25], target: [5.72, 0.96, 0.55], fov: 62, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p11_living_tv_wall', pos: [5.95, 1.32, 0.72], target: [6.05, 0.96, 2.65], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p12_balcony_south', pos: [8.86, 1.52, 2.28], target: [7.68, 0.95, 1.15], fov: 66, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p13_kitchen', pos: [1.48, 1.52, 1.68], target: [0.75, 1.02, 4.05], fov: 60, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p14_bathroom', pos: [2.22, 1.52, 3.08], target: [3.82, 1.12, 4.12], fov: 62, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p15_kid_br1_entrance', pos: [5.32, 1.44, 3.56], target: [6.78, 1.18, 3.96], fov: 68, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p16_kid_br1_loft_wardrobe', pos: [7.05, 1.38, 3.38], target: [5.75, 1.08, 4.65], fov: 68, ceiling: true, doors: false, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'morning' },
  { id: 'p17_kid_br1_study_desk', pos: [5.48, 1.36, 3.85], target: [6.65, 1.12, 2.95], fov: 62, ceiling: true, doors: false, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p18_master_day', pos: [6.35, 1.48, 7.12], target: [4.45, 1.05, 5.82], fov: 64, ceiling: true, doors: true, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'noon' },
  { id: 'p19_master_golden', pos: [4.32, 1.40, 6.72], target: [5.95, 1.02, 5.55], fov: 64, ceiling: true, doors: false, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'golden' },
  { id: 'p20_master_evening', pos: [4.32, 1.40, 6.72], target: [5.95, 1.02, 5.55], fov: 64, ceiling: true, doors: false, dims: false, furnitureOn: true, wallMode: 'full', lighting: 'evening' },
  { id: 'p21_dollhouse_evening', pos: [12.1, 10.0, 12.1], target: [4.7, 0.3, 4.0], fov: 38, ceiling: false, doors: true, dims: false, furnitureOn: true, wallMode: 'auto', lighting: 'evening' },
];

/**
 * 18-Chapter Luxury Hong Kong Property Commercial (樓盤廣告) Timeline — 100.0 seconds (1:40) @ 30fps
 * motion: { z0, z1, x0, x1, y0, y1 } where zoom >= 1.0 and (x, y) in [-1..1] normalized pan within zoom crop.
 * Every clip overlaps its neighbor by 0.85s for velvety smooth cinema cross-dissolves!
 */
const SHOTS = [
  {
    id: '01_opening',
    start: 0.0,
    end: 8.4,
    plate: 'p01_exterior_golden',
    motion: { z0: 1.00, z1: 1.11, x0: -0.15, x1: 0.15, y0: 0.05, y1: -0.05 },
    titleCard: {
      kind: 'opening',
      kicker: 'HONG KONG  ·  TO KWA WAN  ·  496 SQ FT',
      zhTitle: '煥然懿居第三座',
      enSub: 'eResidence Tower 3  ·  19/F Flat A',
      zhTag: '無印原木風格  ·  三口之家理想居所',
    },
  },
  {
    id: '02_bare_to_muji_transform',
    start: 7.55,
    end: 16.4,
    plate: 'p02_dollhouse_bare',
    plateB: 'p03_dollhouse_muji',
    blendRange: [0.24, 0.62], // Magical Bare Handover -> Muji Furnished transformation!
    motion: { z0: 1.02, z1: 1.12, x0: 0.25, x1: -0.18, y0: -0.05, y1: 0.08 },
    caption: {
      kicker: 'ARCHITECTURAL TRANSFORMATION  ·  496 SQ FT',
      zh: '交樓清水間隔 · 蛻變無印原木家居',
      sub: '兩房梗廚方正實用，全屋度身訂造溫潤橡木傢俬及充足收納',
    },
  },
  {
    id: '03_floorplan_mm',
    start: 15.55,
    end: 21.6,
    plate: 'p04_top_plan_dims',
    motion: { z0: 1.02, z1: 1.11, x0: -0.22, x1: 0.22, y0: 0.0, y1: 0.0 },
    caption: {
      kicker: 'MILLIMETER-ACCURATE LAYOUT  ·  SOUTH-FACING',
      zh: '精準毫米建築平面 · 坐北向南開揚採光',
      sub: '客飯廳及兩間睡房同向南面，附設寬敞露台連工作平台',
    },
  },
  {
    id: '04_foyer_welcome',
    start: 20.75,
    end: 26.8,
    plate: 'p05_foyer_welcome',
    motion: { z0: 1.00, z1: 1.13, x0: -0.20, x1: 0.15, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'ENTRANCE FOYER  ·  MORNING WELCOME',
      zh: '優雅玄關歸家動線 · 一望無際南北通透',
      sub: '原木掛衣鈎配圓形掛牆鏡，推門即享開闊陽光長廳視野',
    },
  },
  {
    id: '05_muji_cabinet_day_night',
    start: 25.95,
    end: 34.0,
    plate: 'p06_cabinet_day',
    plateB: 'p07_cabinet_evening',
    blendRange: [0.46, 0.78], // Daylight -> Warm Under-Cabinet LED Evening Glow!
    motion: { z0: 1.02, z1: 1.11, x0: -0.28, x1: 0.24, y0: -0.06, y1: 0.06 },
    caption: {
      kicker: 'BESPOKE MUJI CABINET  ·  1900 × 2620 MM',
      zh: '訂造無印玄關鞋櫃 · 黑框玻璃飾物櫃',
      sub: '備有原木換鞋櫈、中空橡木飾物層、三組黑框玻璃櫃及隱藏柔光燈槽',
    },
  },
  {
    id: '06_dining_corner',
    start: 33.15,
    end: 39.2,
    plate: 'p08_dining_morning',
    motion: { z0: 1.01, z1: 1.12, x0: 0.28, x1: -0.20, y0: -0.04, y1: 0.06 },
    caption: {
      kicker: 'FAMILY DINING CORNER  ·  1300 × 760 MM',
      zh: '溫馨無印飯廳 · 實木餐桌連靠牆長櫈',
      sub: '節省通道空間之餘可舒適容納一家三口，配搭亞麻布藝吊燈與掛畫',
    },
  },
  {
    id: '07_living_hall_wide',
    start: 38.35,
    end: 44.8,
    plate: 'p09_living_hall_wide',
    motion: { z0: 1.00, z1: 1.15, x0: 0.0, x1: 0.0, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'LIVING & DINING HALL  ·  5300 × 2600 MM',
      zh: '五米三長直客飯廳 · 原木暖色視覺延伸',
      sub: '左側玄關櫃接連梳化區，右側實木餐桌與電視牆自然呼應',
    },
  },
  {
    id: '08_living_sofa_golden',
    start: 43.95,
    end: 50.0,
    plate: 'p10_living_sofa_golden',
    motion: { z0: 1.02, z1: 1.12, x0: -0.25, x1: 0.25, y0: 0.05, y1: -0.05 },
    caption: {
      kicker: 'LIVING LOUNGE  ·  GOLDEN HOUR SUNLIGHT',
      zh: '燕麥麻布三座位梳化 · 午後暖陽映室',
      sub: '配搭人字紋天然黃麻地氈、暖光落地布燈及北歐植物系原木掛畫',
    },
  },
  {
    id: '09_living_tv_wall',
    start: 49.15,
    end: 54.8,
    plate: 'p11_living_tv_wall',
    motion: { z0: 1.02, z1: 1.11, x0: 0.26, x1: -0.26, y0: 0.0, y1: 0.0 },
    caption: {
      kicker: 'MEDIA FEATURE WALL  ·  SLATTED OAK CONSOLE',
      zh: '原木格柵矮身電視櫃 · 55吋掛牆電視',
      sub: '俐落流暢影音牆配搭實木圓角茶几與窗邊高身橄欖樹',
    },
  },
  {
    id: '10_balcony_south',
    start: 53.95,
    end: 60.0,
    plate: 'p12_balcony_south',
    motion: { z0: 1.01, z1: 1.12, x0: -0.26, x1: 0.24, y0: 0.05, y1: -0.05 },
    caption: {
      kicker: 'SOUTH-FACING BALCONY & UTILITY PLATFORM',
      zh: '南向露台連工作平台 · 充沛陽光與開揚景致',
      sub: '落地玻璃趟門引景入室，打造原木休閒角與陶盆綠意小庭園',
    },
  },
  {
    id: '11_enclosed_kitchen',
    start: 59.15,
    end: 65.0,
    plate: 'p13_kitchen',
    motion: { z0: 1.00, z1: 1.12, x0: 0.16, x1: -0.18, y0: -0.06, y1: 0.06 },
    caption: {
      kicker: 'ENCLOSED KITCHEN  ·  1550 × 2275 MM',
      zh: '明火梗廚 · L形石英石寬敞工作枱面',
      sub: '配備雙頭煮食爐、抽油煙機及對窗洗滌盆，實用通風光猛',
    },
  },
  {
    id: '12_bathroom_suite',
    start: 64.15,
    end: 70.0,
    plate: 'p14_bathroom',
    motion: { z0: 1.01, z1: 1.12, x0: -0.22, x1: 0.22, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'BATHROOM SUITE  ·  2150 × 1550 MM',
      zh: '明廁浴室 · 獨立強化玻璃淋浴間',
      sub: '柔和雲石紋瓷磚配原木洗手盆櫃、枱上盆及LED發光鏡櫃',
    },
  },
  {
    id: '13_kid_br1_entrance',
    start: 69.15,
    end: 75.0,
    plate: 'p15_kid_br1_entrance',
    motion: { z0: 1.00, z1: 1.11, x0: -0.20, x1: 0.22, y0: 0.02, y1: -0.02 },
    caption: {
      kicker: "KID'S BEDROOM (BR1)  ·  2100 × 2100 MM",
      zh: '兒童睡房 · 訂造橡木高架床連窗邊書枱',
      sub: '專為七歲小朋友規劃，進門右側高架床連衣櫃，左側南窗學習區',
    },
  },
  {
    id: '14_kid_br1_loft_detail',
    start: 74.15,
    end: 79.6,
    plate: 'p16_kid_br1_loft_wardrobe',
    motion: { z0: 1.02, z1: 1.12, x0: 0.24, x1: -0.24, y0: -0.05, y1: 0.05 },
    caption: {
      kicker: 'CUSTOM LOFT BED  ·  BUILT-IN 3-DOOR WARDROBE',
      zh: '實木高架床梯級 · 床底三門大衣櫃及玩具格',
      sub: '安全條子護欄與床底柔和LED燈帶，盡用每吋垂直收納空間',
    },
  },
  {
    id: '15_kid_br1_study_desk',
    start: 78.75,
    end: 84.2,
    plate: 'p17_kid_br1_study_desk',
    motion: { z0: 1.01, z1: 1.12, x0: -0.22, x1: 0.22, y0: 0.05, y1: -0.05 },
    caption: {
      kicker: 'SUNLIT STUDY CORNER  ·  1215 × 520 MM',
      zh: '南向窗邊實木書枱 · 雙層故事書架',
      sub: '充沛自然光線配合護眼枱燈，締造專注閱讀與創作小天地',
    },
  },
  {
    id: '16_master_day',
    start: 83.35,
    end: 89.2,
    plate: 'p18_master_day',
    motion: { z0: 1.01, z1: 1.12, x0: 0.24, x1: -0.22, y0: 0.02, y1: -0.04 },
    caption: {
      kicker: "MASTER BEDROOM  ·  COUPLE'S SANCTUARY",
      zh: '主人睡房 · 雙邊大窗 · 內置入牆大衣櫃',
      sub: '五呎無印橡木儲物大床、600×1250mm 凹位衣櫃及西窗梳妝枱',
    },
  },
  {
    id: '17_master_day_to_evening',
    start: 88.35,
    end: 94.4,
    plate: 'p19_master_golden',
    plateB: 'p20_master_evening',
    blendRange: [0.22, 0.62], // Live Golden Hour -> Cozy Glowing Evening Globe Lamp!
    motion: { z0: 1.01, z1: 1.11, x0: -0.20, x1: 0.20, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'TWILIGHT TO EVENING AMBIENCE',
      zh: '柔和夜色 · 溫馨靜謐睡房氛圍',
      sub: '磨砂玻璃圓球床頭燈緩緩亮起，享受細緻療癒的晚間歸家時刻',
    },
  },
  {
    id: '18_evening_finale',
    start: 93.55,
    end: 100.0,
    plate: 'p21_dollhouse_evening',
    motion: { z0: 1.10, z1: 1.00, x0: -0.10, x1: 0.10, y0: 0.04, y1: -0.04 },
    titleCard: {
      kind: 'closing',
      kicker: 'eRESIDENCE TOWER 3  ·  19/F FLAT A',
      zhTitle: '煥然懿居第三座 · 19樓A室',
      enSub: '496 sq ft  ·  Muji 無印風  ·  Home for Three',
      zhTag: '3D 實景建築漫遊  ·  理想家居設計方案',
    },
  },
];

function startStaticServer(dirs) {
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.json': 'application/json',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || '/').split('?')[0];
      if (cleanPath.startsWith('/plates/')) {
        const full = path.join(dirs.plates, cleanPath.slice('/plates/'.length));
        if (fs.existsSync(full)) {
          res.writeHead(200, { 'Content-Type': 'image/jpeg' });
          fs.createReadStream(full).pipe(res);
          return;
        }
      }
      if (cleanPath === '/compositor.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<!DOCTYPE html><html><body style="margin:0;background:#0d1016;overflow:hidden;"></body></html>');
        return;
      }
      const rel = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
      const full = path.join(dirs.dist, rel);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        const ext = path.extname(full);
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        fs.createReadStream(full).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function launchChromeCDP(cdpPort, winW, winH) {
  const chrome = spawn(
    '/usr/bin/google-chrome',
    [
      '--headless=new',
      `--remote-debugging-port=${cdpPort}`,
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      `--window-size=${winW},${winH}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  if (!wsUrl) {
    chrome.kill('SIGTERM');
    throw new Error('Chrome CDP failed to start');
  }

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

  return { chrome, ws, cdp };
}

// Phase 1: Capture 21 ultra-crisp 1920x1080 Full-HD studio plates (4x MSAA + PCF soft shadows)
async function renderStudioPlates(httpPort) {
  const missing = PLATES.filter((p) => !SKIP_PLATES || !fs.existsSync(path.join(platesDir, `${p.id}.jpg`)));
  if (missing.length === 0) {
    console.log('Reusing all 21 cached 1920x1080 Full-HD studio plates.');
    return;
  }

  console.log(`Phase 1: Rendering ${missing.length} Full-HD (${PLATE_W}x${PLATE_H}) studio plates...`);
  const { chrome, ws, cdp } = await launchChromeCDP(9241, PLATE_W, PLATE_H);
  try {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width: PLATE_W,
      height: PLATE_H,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: `http://127.0.0.1:${httpPort}/` });

    for (let i = 0; i < 60; i++) {
      const chk = await cdp('Runtime.evaluate', {
        expression: 'Boolean(window.__FLAT_19A__ && window.__FLAT_19A__.renderPhoto)',
        returnByValue: true,
      });
      if (chk?.result?.value === true) break;
      await new Promise((r) => setTimeout(r, 250));
    }

    const t0 = Date.now();
    for (let idx = 0; idx < missing.length; idx++) {
      const p = missing[idx];
      const expr = `window.__FLAT_19A__.renderPhoto(${JSON.stringify({ ...p, quality: 0.96 })})`;
      const res = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true });
      const dataUrl = res?.result?.value;
      if (!dataUrl || !dataUrl.startsWith('data:image/jpeg;base64,')) {
        throw new Error(`Failed to render plate ${p.id}`);
      }
      const outPath = path.join(platesDir, `${p.id}.jpg`);
      fs.writeFileSync(outPath, Buffer.from(dataUrl.slice('data:image/jpeg;base64,'.length), 'base64'));
      const kb = (fs.statSync(outPath).size / 1024).toFixed(0);
      console.log(`  Plate [${idx + 1}/${missing.length}] ${p.id}.jpg (${kb} KB)`);
    }
    console.log(`Phase 1 complete in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    ws.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

// Phase 2: 30 FPS Full-HD-Supersampled Cinema Compositor (sub-pixel Ken Burns + live transforms + Noto Serif CJK TC 樓盤廣告 graphics)
const COMPOSITOR_2D_JS = `
(async () => {
  const W = ${OUT_W}, H = ${OUT_H};
  const comp = document.createElement('canvas');
  comp.width = W;
  comp.height = H;
  const ctx = comp.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const bufA = document.createElement('canvas');
  bufA.width = W; bufA.height = H;
  const ctxA = bufA.getContext('2d');
  ctxA.imageSmoothingEnabled = true;
  ctxA.imageSmoothingQuality = 'high';

  const bufB = document.createElement('canvas');
  bufB.width = W; bufB.height = H;
  const ctxB = bufB.getContext('2d');
  ctxB.imageSmoothingEnabled = true;
  ctxB.imageSmoothingQuality = 'high';

  // Pre-build subtle radial film vignette
  const vig = document.createElement('canvas');
  vig.width = W; vig.height = H;
  const vctx = vig.getContext('2d');
  const vg = vctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(0.75, 'rgba(12,10,8,0.08)');
  vg.addColorStop(1, 'rgba(10,8,6,0.34)');
  vctx.fillStyle = vg;
  vctx.fillRect(0, 0, W, H);

  // Load all 21 Full-HD 1920x1080 studio plates into memory
  const plateIds = ${JSON.stringify(PLATES.map((p) => p.id))};
  const imgs = {};
  await Promise.all(
    plateIds.map(
      (id) =>
        new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => { imgs[id] = im; resolve(); };
          im.onerror = reject;
          im.src = '/plates/' + id + '.jpg';
        })
    )
  );

  const SERIF = '"Noto Serif CJK TC", "Noto Serif CJK HK", "Noto Serif CJK SC", Georgia, serif';
  const SANS = '"Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK SC", -apple-system, sans-serif';

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smoothstep(v) { const c = clamp01(v); return c * c * (3 - 2 * c); }
  function easeOutCubic(v) { const c = clamp01(v); return 1 - Math.pow(1 - c, 3); }
  function easeInOutSine(v) { const c = clamp01(v); return 0.5 - 0.5 * Math.cos(Math.PI * c); }

  // Sub-pixel Ken Burns crop from 1920x1080 Full-HD plate onto 1280x720 output
  function drawKenBurns(targetCtx, img, motion, uRaw, alpha = 1) {
    // Gentle ease-in-out blended with linear drift so motion feels effortlessly steady like a real cinema slider!
    const u = uRaw * 0.65 + easeInOutSine(uRaw) * 0.35;
    const z = motion.z0 + (motion.z1 - motion.z0) * u;
    const px = motion.x0 + (motion.x1 - motion.x0) * u;
    const py = motion.y0 + (motion.y1 - motion.y0) * u;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sw = iw / z;
    const sh = ih / z;
    const maxShiftX = (iw - sw) * 0.5;
    const maxShiftY = (ih - sh) * 0.5;
    const sx = (iw - sw) * 0.5 + px * maxShiftX;
    const sy = (ih - sh) * 0.5 + py * maxShiftY;

    if (alpha < 0.999) {
      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      targetCtx.restore();
    } else {
      targetCtx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    }
  }

  function renderShot(sh, localT, targetCtx) {
    const dur = sh.end - sh.start;
    const u = clamp01(localT / dur);
    drawKenBurns(targetCtx, imgs[sh.plate], sh.motion, u, 1);

    if (sh.plateB && sh.blendRange) {
      const [b0, b1] = sh.blendRange;
      const blend = smoothstep((u - b0) / Math.max(1e-4, b1 - b0));
      if (blend > 0.002) {
        drawKenBurns(targetCtx, imgs[sh.plateB], sh.motion, u, blend);
      }
    }
  }

  function drawTrackedText(c, text, x, y, tracking, align = 'left') {
    if (!tracking || tracking === 0) {
      c.textAlign = align;
      c.fillText(text, x, y);
      return;
    }
    const chars = Array.from(text);
    const widths = chars.map((ch) => c.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
    c.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      c.fillText(chars[i], curX, y);
      curX += widths[i] + tracking;
    }
  }

  function drawOpeningTitle(card, localT, dur) {
    const fadeIn = easeOutCubic((localT - 0.55) / 1.35);
    const fadeOut = 1 - smoothstep((localT - (dur - 1.85)) / 1.25);
    const alpha = clamp01(fadeIn * fadeOut);
    if (alpha <= 0.004) return;

    ctx.save();
    const scrim = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 540);
    scrim.addColorStop(0, 'rgba(12, 14, 20, ' + (0.68 * alpha) + ')');
    scrim.addColorStop(0.65, 'rgba(12, 14, 20, ' + (0.34 * alpha) + ')');
    scrim.addColorStop(1, 'rgba(12, 14, 20, 0)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = alpha;
    const yLift = (1 - easeOutCubic((localT - 0.55) / 1.5)) * 18;
    const cy = H * 0.48 + yLift;

    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = '#efd6ae';
    ctx.font = '500 13px ' + SANS;
    drawTrackedText(ctx, card.kicker, W / 2, cy - 66, 3.6, 'center');

    const lineW = 48 * easeOutCubic((localT - 0.8) / 1.1);
    ctx.strokeStyle = 'rgba(239, 214, 174, 0.86)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - lineW, cy - 46);
    ctx.lineTo(W / 2 + lineW, cy - 46);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px ' + SERIF;
    drawTrackedText(ctx, card.zhTitle, W / 2, cy + 12, 8, 'center');

    ctx.fillStyle = 'rgba(255, 252, 248, 0.96)';
    ctx.font = '500 20px ' + SANS;
    drawTrackedText(ctx, card.enSub, W / 2, cy + 52, 2.2, 'center');

    ctx.fillStyle = '#f4dec0';
    ctx.font = '400 17px ' + SERIF;
    drawTrackedText(ctx, card.zhTag, W / 2, cy + 88, 4.2, 'center');
    ctx.restore();
  }

  function drawClosingSlate(card, localT, dur) {
    const slateIn = smoothstep((localT - 1.4) / 1.7);
    if (slateIn <= 0.004) return;

    ctx.save();
    ctx.fillStyle = 'rgba(13, 16, 22, ' + (0.85 * slateIn) + ')';
    ctx.fillRect(0, 0, W, H);

    const textAlpha = easeOutCubic((localT - 1.9) / 1.3);
    ctx.globalAlpha = textAlpha;
    const cy = H * 0.48 + (1 - textAlpha) * 14;

    ctx.fillStyle = '#e8cea4';
    ctx.font = '500 13px ' + SANS;
    drawTrackedText(ctx, card.kicker, W / 2, cy - 58, 3.8, 'center');

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px ' + SERIF;
    drawTrackedText(ctx, card.zhTitle, W / 2, cy + 4, 5.5, 'center');

    const lineW = 76 * textAlpha;
    ctx.strokeStyle = 'rgba(232, 206, 164, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - lineW, cy + 28);
    ctx.lineTo(W / 2 + lineW, cy + 28);
    ctx.stroke();

    ctx.fillStyle = 'rgba(248, 245, 240, 0.94)';
    ctx.font = '400 17px ' + SANS;
    drawTrackedText(ctx, card.enSub, W / 2, cy + 60, 1.8, 'center');

    ctx.fillStyle = 'rgba(232, 206, 164, 0.88)';
    ctx.font = '400 15px ' + SERIF;
    drawTrackedText(ctx, card.zhTag, W / 2, cy + 90, 3.2, 'center');
    ctx.restore();
  }

  function drawLowerThird(cap, localT, dur) {
    const enter = easeOutCubic((localT - 0.55) / 0.80);
    const exit = 1 - smoothstep((localT - (dur - 1.15)) / 0.70);
    const alpha = clamp01(enter * exit);
    if (alpha <= 0.004) return;

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, H - 220, 0, H - 30);
    bgGrad.addColorStop(0, 'rgba(13, 16, 22, 0)');
    bgGrad.addColorStop(0.55, 'rgba(13, 16, 22, ' + (0.44 * alpha) + ')');
    bgGrad.addColorStop(1, 'rgba(13, 16, 22, ' + (0.74 * alpha) + ')');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, H - 220, W, 190);

    ctx.globalAlpha = alpha;
    const xSlide = (1 - enter) * -18;
    const bx = 56 + xSlide;
    const by = H - 122;

    ctx.fillStyle = '#e5c89b';
    ctx.fillRect(bx, by - 4, 2.5, 68);

    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#ecd3aa';
    ctx.font = '600 11.5px ' + SANS;
    drawTrackedText(ctx, cap.kicker, bx + 16, by + 9, 2.2, 'left');

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 25px ' + SERIF;
    drawTrackedText(ctx, cap.zh, bx + 16, by + 40, 1.8, 'left');

    ctx.fillStyle = 'rgba(248, 245, 240, 0.92)';
    ctx.font = '400 14px ' + SANS;
    drawTrackedText(ctx, cap.sub, bx + 16, by + 64, 0.6, 'left');
    ctx.restore();
  }

  function drawChromeFrame(tSec, totalSec, showWatermark) {
    ctx.drawImage(vig, 0, 0);

    const barH = 30;
    ctx.fillStyle = '#0d1016';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);

    // Subtle champagne timeline progress bar
    ctx.fillStyle = 'rgba(229, 200, 155, 0.22)';
    ctx.fillRect(0, H - barH, W, 1.5);
    ctx.fillStyle = 'rgba(229, 200, 155, 0.88)';
    ctx.fillRect(0, H - barH, W * clamp01(tSec / totalSec), 1.5);

    // Crisp translucent top-right unit badge
    if (showWatermark) {
      ctx.save();
      const pillW = 286, pillH = 26;
      const px = W - pillW - 36, py = barH + 14;
      ctx.fillStyle = 'rgba(13, 16, 22, 0.46)';
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 999);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 206, 164, 0.30)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(250, 246, 240, 0.92)';
      ctx.font = '500 11px ' + SANS;
      drawTrackedText(ctx, 'eRESIDENCE TOWER 3 · FLAT 19A · 無印風', px + pillW / 2, py + 17, 1.3, 'center');
      ctx.restore();
    }

    // Gentle fade-in from black (0..0.9s) and fade-out to black (last 1.5s)
    if (tSec < 0.9) {
      const a = 1 - smoothstep(tSec / 0.9);
      ctx.fillStyle = 'rgba(13, 16, 22, ' + a + ')';
      ctx.fillRect(0, 0, W, H);
    } else if (tSec > totalSec - 1.5) {
      const a = smoothstep((tSec - (totalSec - 1.5)) / 1.5);
      ctx.fillStyle = 'rgba(13, 16, 22, ' + a + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  window.__SHOTS__ = ${JSON.stringify(SHOTS)};
  window.__COMP_2D__ = {
    renderAt(tSec, quality = 0.93) {
      const shots = window.__SHOTS__;
      const active = [];
      for (const sh of shots) {
        if (tSec >= sh.start && tSec <= sh.end) active.push(sh);
      }
      if (active.length === 0) active.push(shots[shots.length - 1]);

      if (active.length === 1) {
        renderShot(active[0], tSec - active[0].start, ctx);
      } else {
        const outSh = active[0];
        const inSh = active[1];
        const overlap = Math.max(1e-4, outSh.end - inSh.start);
        const alpha = smoothstep((tSec - inSh.start) / overlap);
        renderShot(outSh, tSec - outSh.start, ctxA);
        renderShot(inSh, tSec - inSh.start, ctxB);
        ctx.drawImage(bufA, 0, 0);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(bufB, 0, 0);
        ctx.restore();
      }

      let showWatermark = true;
      for (const sh of active) {
        const lt = tSec - sh.start;
        const dur = sh.end - sh.start;
        if (sh.titleCard) {
          showWatermark = false;
          if (sh.titleCard.kind === 'opening') drawOpeningTitle(sh.titleCard, lt, dur);
          else drawClosingSlate(sh.titleCard, lt, dur);
        } else if (sh.caption) {
          drawLowerThird(sh.caption, lt, dur);
        }
      }

      drawChromeFrame(tSec, ${TOTAL_DURATION}, showWatermark);
      return comp.toDataURL('image/jpeg', quality);
    },
  };
  return plateIds.length;
})();
`;

async function composeAndEncodeVideo(httpPort) {
  console.log(`Phase 2: Compositing ${TOTAL_FRAMES} frames (${TOTAL_DURATION}s @ ${FPS}fps, ${OUT_W}x${OUT_H}) + encoding H.264/AAC...`);
  const { chrome, ws, cdp } = await launchChromeCDP(9242, OUT_W, OUT_H);
  const audioPath = path.join(videoDir, 'soundtrack.wav');
  const outMp4 = path.join(videoDir, 'eResidence3_Flat19A_Walkthrough.mp4');

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(FPS),
      '-i', '-',
      '-i', audioPath,
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-c:v', 'libx264',
      '-profile:v', 'high',
      '-level', '4.1',
      '-pix_fmt', 'yuv420p',
      '-crf', '18',
      '-preset', 'medium',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '44100',
      '-movflags', '+faststart',
      '-shortest',
      outMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  );

  let ffErr = '';
  ffmpeg.stderr.on('data', (d) => {
    ffErr += d.toString();
    if (ffErr.length > 4000) ffErr = ffErr.slice(-4000);
  });

  try {
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: `http://127.0.0.1:${httpPort}/compositor.html` });
    await new Promise((r) => setTimeout(r, 300));

    const initRes = await cdp('Runtime.evaluate', {
      expression: COMPOSITOR_2D_JS,
      awaitPromise: true,
      returnByValue: true,
    });
    console.log(`  Loaded ${initRes?.result?.value} Full-HD plates into 2D Cinema Compositor.`);

    const t0 = Date.now();
    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const tSec = f / FPS;
      const res = await cdp('Runtime.evaluate', {
        expression: `window.__COMP_2D__.renderAt(${tSec.toFixed(4)}, 0.93)`,
        returnByValue: true,
      });
      const dataUrl = res?.result?.value;
      if (!dataUrl || !dataUrl.startsWith('data:image/jpeg;base64,')) {
        throw new Error(`Frame ${f} failed at t=${tSec.toFixed(2)}s`);
      }
      const buf = Buffer.from(dataUrl.slice('data:image/jpeg;base64,'.length), 'base64');
      if (!ffmpeg.stdin.write(buf)) {
        await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }

      if ((f + 1) % 300 === 0 || f === TOTAL_FRAMES - 1) {
        const elapsed = (Date.now() - t0) / 1000;
        const pct = (((f + 1) / TOTAL_FRAMES) * 100).toFixed(1);
        const fpsNow = ((f + 1) / elapsed).toFixed(1);
        const eta = ((TOTAL_FRAMES - f - 1) / ((f + 1) / elapsed)).toFixed(0);
        console.log(`  [${pct}%] Frame ${f + 1}/${TOTAL_FRAMES} (t=${tSec.toFixed(1)}s) · ${fpsNow} fps · ETA ${eta}s`);
      }
    }

    ffmpeg.stdin.end();
    const exitCode = await new Promise((resolve) => ffmpeg.on('close', resolve));
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited with code ${exitCode}:\n${ffErr}`);
    }

    const sizeMb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
    console.log(`SUCCESS: Rendered ${outMp4} (${sizeMb} MB, ${TOTAL_DURATION}s @ ${FPS}fps) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    ws.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

async function run() {
  const { server, port } = await startStaticServer({ dist: distDir, plates: platesDir });
  try {
    await renderStudioPlates(port);
    await composeAndEncodeVideo(port);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
