import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videoDir = path.join(__dirname, 'video');
const platesDir = path.join(videoDir, 'plates');
const overlaysDir = path.join(videoDir, 'overlays');
const clipsDir = path.join(videoDir, 'clips');
fs.mkdirSync(overlaysDir, { recursive: true });
fs.mkdirSync(clipsDir, { recursive: true });

const FPS = 30;
const OUT_W = 1280;
const OUT_H = 720;
const XFADE = 0.85;

// Exact 18-Chapter 樓盤廣告 Timeline -> Total duration = sum(dur) - 17 * 0.85 = 100.00s!
const SHOTS = [
  {
    id: '01_opening',
    dur: 8.40,
    plate: 'p01_exterior_golden',
    motion: { z0: 1.00, z1: 1.11, x0: -0.15, x1: 0.15, y0: 0.05, y1: -0.05 },
    titleCard: {
      kind: 'opening',
      kicker: 'HONG KONG  ·  TO KWA WAN  ·  496 SQ FT',
      zhTitle: '煥然懿居第三座',
      enSub: 'eResidence Tower 3  ·  19/F Flat A',
      zhTag: '無印原木風格  ·  三口之家理想居所',
    },
    ovIn: 0.60, ovInDur: 1.25, ovOut: 6.55, ovOutDur: 1.15,
  },
  {
    id: '02_bare_to_muji_transform',
    dur: 8.85,
    plate: 'p02_dollhouse_bare',
    plateB: 'p03_dollhouse_muji',
    blendSt: 2.10, blendDur: 3.20,
    motion: { z0: 1.02, z1: 1.12, x0: 0.25, x1: -0.18, y0: -0.05, y1: 0.08 },
    caption: {
      kicker: 'ARCHITECTURAL TRANSFORMATION  ·  496 SQ FT',
      zh: '交樓清水間隔 · 蛻變無印原木家居',
      sub: '兩房梗廚方正實用，全屋度身訂造溫潤橡木傢俬及充足收納',
    },
  },
  {
    id: '03_floorplan_mm',
    dur: 6.05,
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
    dur: 6.05,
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
    dur: 8.05,
    plate: 'p06_cabinet_day',
    plateB: 'p07_cabinet_evening',
    blendSt: 3.40, blendDur: 2.60,
    motion: { z0: 1.02, z1: 1.11, x0: -0.28, x1: 0.24, y0: -0.06, y1: 0.06 },
    caption: {
      kicker: 'BESPOKE MUJI CABINET  ·  1900 × 2620 MM',
      zh: '訂造無印玄關鞋櫃 · 黑框玻璃飾物櫃',
      sub: '備有原木換鞋櫈、中空橡木飾物層、三組黑框玻璃櫃及隱藏柔光燈槽',
    },
  },
  {
    id: '06_dining_corner',
    dur: 6.05,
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
    dur: 6.45,
    plate: 'p09_living_hall_wide',
    motion: { z0: 1.00, z1: 1.14, x0: 0.0, x1: 0.0, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'LIVING & DINING HALL  ·  5300 × 2600 MM',
      zh: '五米三長直客飯廳 · 原木暖色視覺延伸',
      sub: '左側玄關櫃接連梳化區，右側實木餐桌與電視牆自然呼應',
    },
  },
  {
    id: '08_living_sofa_golden',
    dur: 6.05,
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
    dur: 5.65,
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
    dur: 6.05,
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
    dur: 5.85,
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
    dur: 5.85,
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
    dur: 5.85,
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
    dur: 5.45,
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
    dur: 5.45,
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
    dur: 5.85,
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
    dur: 6.05,
    plate: 'p19_master_golden',
    plateB: 'p20_master_evening',
    blendSt: 1.40, blendDur: 2.40,
    motion: { z0: 1.01, z1: 1.11, x0: -0.20, x1: 0.20, y0: 0.04, y1: -0.04 },
    caption: {
      kicker: 'TWILIGHT TO EVENING AMBIENCE',
      zh: '柔和夜色 · 溫馨靜謐睡房氛圍',
      sub: '磨砂玻璃圓球床頭燈緩緩亮起，享受細緻療癒的晚間歸家時刻',
    },
  },
  {
    id: '18_evening_finale',
    dur: 6.45,
    plate: 'p21_dollhouse_evening',
    motion: { z0: 1.10, z1: 1.00, x0: -0.10, x1: 0.10, y0: 0.04, y1: -0.04 },
    titleCard: {
      kind: 'closing',
      kicker: 'eRESIDENCE TOWER 3  ·  19/F FLAT A',
      zhTitle: '煥然懿居第三座 · 19樓A室',
      enSub: '496 sq ft  ·  Muji 無印風  ·  Home for Three',
      zhTag: '3D 實景建築漫遊  ·  理想家居設計方案',
    },
    ovIn: 1.50, ovInDur: 1.50, ovOut: 6.35, ovOutDur: 0.1,
  },
];

// Step 1: Render 20 ultra-crisp 1280x720 transparent PNG typography & cinema overlays via Chrome (~2 seconds!)
async function renderOverlays() {
  console.log('Step 1: Rendering crisp Noto Serif CJK TC transparent PNG overlays...');
  const chrome = spawn(
    '/usr/bin/google-chrome',
    ['--headless=new', '--remote-debugging-port=9246', '--no-sandbox', '--window-size=1280,720', 'about:blank'],
    { stdio: 'ignore' }
  );

  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const list = await fetch('http://127.0.0.1:9246/json/list').then((r) => r.json());
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch {}
      await new Promise((r) => setTimeout(r, 150));
    }
    const ws = new WebSocket(wsUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let msgId = 0;
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const d = JSON.parse(ev.data);
      if (d.id && pending.has(d.id)) {
        const { resolve, reject } = pending.get(d.id);
        pending.delete(d.id);
        if (d.error) reject(new Error(d.error.message));
        else resolve(d.result);
      }
    });
    const cdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    const js = `
      (() => {
        const W = ${OUT_W}, H = ${OUT_H};
        const SERIF = '"Noto Serif CJK TC", "Noto Serif CJK HK", "Noto Serif CJK SC", Georgia, serif';
        const SANS = '"Noto Sans CJK TC", "Noto Sans CJK HK", "Noto Sans CJK SC", -apple-system, sans-serif';
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');

        function drawTrackedText(text, x, y, tracking, align = 'left') {
          if (!tracking) { ctx.textAlign = align; ctx.fillText(text, x, y); return; }
          const chars = Array.from(text);
          const widths = chars.map((ch) => ctx.measureText(ch).width);
          const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
          let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
          ctx.textAlign = 'left';
          for (let i = 0; i < chars.length; i++) {
            ctx.fillText(chars[i], curX, y);
            curX += widths[i] + tracking;
          }
        }

        const out = {};
        const shots = ${JSON.stringify(SHOTS)};

        for (const sh of shots) {
          ctx.clearRect(0, 0, W, H);
          if (sh.titleCard?.kind === 'opening') {
            const card = sh.titleCard;
            const scrim = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 560);
            scrim.addColorStop(0, 'rgba(12, 14, 20, 0.72)');
            scrim.addColorStop(0.65, 'rgba(12, 14, 20, 0.36)');
            scrim.addColorStop(1, 'rgba(12, 14, 20, 0)');
            ctx.fillStyle = scrim;
            ctx.fillRect(0, 0, W, H);

            const cy = H * 0.48;
            ctx.shadowColor = 'rgba(0,0,0,0.60)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 3;

            ctx.fillStyle = '#efd6ae';
            ctx.font = '500 13px ' + SANS;
            drawTrackedText(card.kicker, W / 2, cy - 66, 3.6, 'center');

            ctx.strokeStyle = 'rgba(239, 214, 174, 0.86)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(W / 2 - 48, cy - 46);
            ctx.lineTo(W / 2 + 48, cy - 46);
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 54px ' + SERIF;
            drawTrackedText(card.zhTitle, W / 2, cy + 12, 8, 'center');

            ctx.fillStyle = 'rgba(255, 252, 248, 0.96)';
            ctx.font = '500 20px ' + SANS;
            drawTrackedText(card.enSub, W / 2, cy + 52, 2.2, 'center');

            ctx.fillStyle = '#f4dec0';
            ctx.font = '400 17px ' + SERIF;
            drawTrackedText(card.zhTag, W / 2, cy + 88, 4.2, 'center');
          } else if (sh.titleCard?.kind === 'closing') {
            const card = sh.titleCard;
            ctx.fillStyle = 'rgba(13, 16, 22, 0.84)';
            ctx.fillRect(0, 0, W, H);

            const cy = H * 0.48;
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 2;

            ctx.fillStyle = '#e8cea4';
            ctx.font = '500 13px ' + SANS;
            drawTrackedText(card.kicker, W / 2, cy - 58, 3.8, 'center');

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 44px ' + SERIF;
            drawTrackedText(card.zhTitle, W / 2, cy + 4, 5.5, 'center');

            ctx.strokeStyle = 'rgba(232, 206, 164, 0.78)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(W / 2 - 76, cy + 28);
            ctx.lineTo(W / 2 + 76, cy + 28);
            ctx.stroke();

            ctx.fillStyle = 'rgba(248, 245, 240, 0.94)';
            ctx.font = '400 17px ' + SANS;
            drawTrackedText(card.enSub, W / 2, cy + 60, 1.8, 'center');

            ctx.fillStyle = 'rgba(232, 206, 164, 0.88)';
            ctx.font = '400 15px ' + SERIF;
            drawTrackedText(card.zhTag, W / 2, cy + 90, 3.2, 'center');
          } else if (sh.caption) {
            const cap = sh.caption;
            const bgGrad = ctx.createLinearGradient(0, H - 220, 0, H - 30);
            bgGrad.addColorStop(0, 'rgba(13, 16, 22, 0)');
            bgGrad.addColorStop(0.55, 'rgba(13, 16, 22, 0.46)');
            bgGrad.addColorStop(1, 'rgba(13, 16, 22, 0.76)');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, H - 220, W, 190);

            const bx = 56, by = H - 122;
            ctx.shadowColor = 'transparent';
            ctx.fillStyle = '#e5c89b';
            ctx.fillRect(bx, by - 4, 2.5, 68);

            ctx.shadowColor = 'rgba(0,0,0,0.60)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 2;

            ctx.fillStyle = '#ecd3aa';
            ctx.font = '600 11.5px ' + SANS;
            drawTrackedText(cap.kicker, bx + 16, by + 9, 2.2, 'left');

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 25px ' + SERIF;
            drawTrackedText(cap.zh, bx + 16, by + 40, 1.8, 'left');

            ctx.fillStyle = 'rgba(248, 245, 240, 0.92)';
            ctx.font = '400 14px ' + SANS;
            drawTrackedText(cap.sub, bx + 16, by + 64, 0.6, 'left');
          }
          ctx.shadowColor = 'transparent';
          out[sh.id] = c.toDataURL('image/png');
        }

        // Cinema frame matte + radial vignette overlay
        ctx.clearRect(0, 0, W, H);
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.72);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(0.75, 'rgba(12,10,8,0.08)');
        vg.addColorStop(1, 'rgba(10,8,6,0.34)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#0d1016';
        ctx.fillRect(0, 0, W, 30);
        ctx.fillRect(0, H - 30, W, 30);
        ctx.fillStyle = 'rgba(229, 200, 155, 0.22)';
        ctx.fillRect(0, H - 30, W, 1.5);
        out['_frame'] = c.toDataURL('image/png');

        // Persistent top-right frosted luxury pill badge
        ctx.clearRect(0, 0, W, H);
        const pillW = 290, pillH = 26;
        const px = W - pillW - 36, py = 44;
        ctx.fillStyle = 'rgba(13, 16, 22, 0.50)';
        ctx.beginPath();
        ctx.roundRect(px, py, pillW, pillH, 999);
        ctx.fill();
        ctx.strokeStyle = 'rgba(232, 206, 164, 0.34)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(250, 246, 240, 0.94)';
        ctx.font = '500 11px ' + SANS;
        drawTrackedText('eRESIDENCE TOWER 3 · FLAT 19A · 無印風', px + pillW / 2, py + 17, 1.3, 'center');
        out['_badge'] = c.toDataURL('image/png');

        return JSON.stringify(out);
      })();
    `;

    const res = await cdp('Runtime.evaluate', { expression: js, returnByValue: true });
    const imgs = JSON.parse(res.result.value);
    for (const [k, dataUrl] of Object.entries(imgs)) {
      const b64 = dataUrl.slice('data:image/png;base64,'.length);
      fs.writeFileSync(path.join(overlaysDir, `${k}.png`), Buffer.from(b64, 'base64'));
    }
    console.log(`  Generated ${Object.keys(imgs).length} crisp 1280x720 transparent PNG overlays.`);
    ws.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

// Helper: build smooth eased zoompan filter string (upscaled to 2560x1440 for sub-pixel smoothness!)
function makeZoompanFilter(m, dur) {
  const N = Math.round(dur * FPS);
  const p = `(0.65*on/${N}+0.35*(0.5-0.5*cos(PI*on/${N})))`;
  const zExpr = `${m.z0}+(${m.z1 - m.z0})*${p}`;
  const xExpr = `(iw-iw/zoom)/2+(${m.x0}+(${m.x1 - m.x0})*${p})*(iw-iw/zoom)/2`;
  const yExpr = `(ih-ih/zoom)/2+(${m.y0}+(${m.y1 - m.y0})*${p})*(ih-ih/zoom)/2`;
  return `scale=2560:1440:flags=lanczos,zoompan=z='${zExpr}':x='${xExpr}':y='${yExpr}':d=${N}:s=${OUT_W}x${OUT_H}:fps=${FPS},setsar=1,setpts=PTS-STARTPTS`;
}

// Step 2: Render each of the 18 silky 30fps clips in native C via ffmpeg
function renderClip(sh) {
  const outClip = path.join(clipsDir, `${sh.id}.mp4`);
  const plateA = path.join(platesDir, `${sh.plate}.jpg`);
  const ovPng = path.join(overlaysDir, `${sh.id}.png`);
  const zp = makeZoompanFilter(sh.motion, sh.dur);

  const ovIn = sh.ovIn ?? 0.55;
  const ovInDur = sh.ovInDur ?? 0.75;
  const ovOut = sh.ovOut ?? Math.max(ovIn + ovInDur + 0.5, sh.dur - 1.25);
  const ovOutDur = sh.ovOutDur ?? 0.65;

  let args;
  if (sh.plateB) {
    const plateB = path.join(platesDir, `${sh.plateB}.jpg`);
    const fc = [
      `[0:v]${zp}[va]`,
      `[1:v]${zp},format=yuva420p,fade=t=in:st=${sh.blendSt}:d=${sh.blendDur}:alpha=1[vb]`,
      `[va][vb]overlay=shortest=1:format=auto[vbase]`,
      `[2:v]format=rgba,fade=t=in:st=${ovIn}:d=${ovInDur}:alpha=1,fade=t=out:st=${ovOut}:d=${ovOutDur}:alpha=1[ov]`,
      `[vbase][ov]overlay=shortest=1:format=auto[vout]`,
    ].join(';');
    args = [
      '-y',
      '-i', plateA,
      '-i', plateB,
      '-loop', '1', '-t', String(sh.dur), '-r', String(FPS), '-i', ovPng,
      '-filter_complex', fc,
      '-map', '[vout]',
      '-t', String(sh.dur),
      '-r', String(FPS),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-preset', 'veryfast',
      outClip,
    ];
  } else {
    const fc = [
      `[0:v]${zp}[vbase]`,
      `[1:v]format=rgba,fade=t=in:st=${ovIn}:d=${ovInDur}:alpha=1,fade=t=out:st=${ovOut}:d=${ovOutDur}:alpha=1[ov]`,
      `[vbase][ov]overlay=shortest=1:format=auto[vout]`,
    ].join(';');
    args = [
      '-y',
      '-i', plateA,
      '-loop', '1', '-t', String(sh.dur), '-r', String(FPS), '-i', ovPng,
      '-filter_complex', fc,
      '-map', '[vout]',
      '-t', String(sh.dur),
      '-r', String(FPS),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-preset', 'veryfast',
      outClip,
    ];
  }

  execFileSync('ffmpeg', args, { stdio: 'ignore' });
}

// Step 3: Stitch all 18 clips with 0.85s xfade cross-dissolves + cinema letterbox/vignette/progress bar + 100s felt-piano soundtrack
function assembleFinalMp4() {
  console.log('Step 3: Stitching 18 clips with smooth cross-dissolves + soundtrack...');
  const outMp4 = path.join(videoDir, 'eResidence3_Flat19A_Walkthrough.mp4');
  const audioPath = path.join(videoDir, 'soundtrack.wav');
  const framePng = path.join(overlaysDir, '_frame.png');
  const badgePng = path.join(overlaysDir, '_badge.png');

  const inputs = [];
  for (const sh of SHOTS) {
    inputs.push('-i', path.join(clipsDir, `${sh.id}.mp4`));
  }
  const idxFrame = SHOTS.length;
  const idxBadge = SHOTS.length + 1;
  const idxAudio = SHOTS.length + 2;
  inputs.push('-loop', '1', '-i', framePng);
  inputs.push('-loop', '1', '-i', badgePng);
  inputs.push('-i', audioPath);

  const filterParts = [];
  let prev = '0:v';
  let cumDur = SHOTS[0].dur;
  for (let i = 1; i < SHOTS.length; i++) {
    const offset = +(cumDur - XFADE).toFixed(3);
    const outTag = i === SHOTS.length - 1 ? 'vxf' : `xf${i}`;
    filterParts.push(`[${prev}][${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset}[${outTag}]`);
    prev = outTag;
    cumDur = offset + SHOTS[i].dur;
  }
  const totalDur = +cumDur.toFixed(2);
  console.log(`  Exact assembled duration: ${totalDur}s`);

  // Overlay letterbox + radial vignette, fade in top-right badge after opening title and out before closing slate, animate gold progress hairline, and master fade in/out!
  filterParts.push(
    `[vxf][${idxFrame}:v]overlay=shortest=1:format=auto[vf1]`,
    `[${idxBadge}:v]format=rgba,fade=t=in:st=7.6:d=0.8:alpha=1,fade=t=out:st=${(totalDur - 6.8).toFixed(2)}:d=0.8:alpha=1[badge]`,
    `[vf1][badge]overlay=shortest=1:format=auto[vf2]`,
    `color=c=0xe5c89b@0.90:s=${OUT_W}x2:r=${FPS}:d=${totalDur},format=rgba[prog]`,
    `[vf2][prog]overlay=x='-1280+1280*t/${totalDur}':y=${OUT_H - 30}:shortest=1:format=auto[vf3]`,
    `[vf3]fade=t=in:st=0:d=0.9:color=0x0d1016,fade=t=out:st=${(totalDur - 1.5).toFixed(2)}:d=1.5:color=0x0d1016[vfinal]`
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputs,
      '-filter_complex', filterParts.join(';'),
      '-map', '[vfinal]',
      '-map', `${idxAudio}:a:0`,
      '-t', String(totalDur),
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
    { stdio: 'inherit' }
  );

  const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`SUCCESS: ${outMp4} (${mb} MB, ${totalDur}s @ ${FPS}fps)`);
}

async function run() {
  const t0 = Date.now();
  await renderOverlays();

  console.log(`Step 2: Rendering ${SHOTS.length} silky ${FPS}fps sub-pixel Ken Burns clips via ffmpeg...`);
  for (let i = 0; i < SHOTS.length; i++) {
    const sh = SHOTS[i];
    const ts = Date.now();
    renderClip(sh);
    console.log(`  Clip [${i + 1}/${SHOTS.length}] ${sh.id} (${sh.dur}s) in ${((Date.now() - ts) / 1000).toFixed(1)}s`);
  }

  assembleFinalMp4();
  console.log(`All done in ${((Date.now() - t0) / 1000).toFixed(1)}s!`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
