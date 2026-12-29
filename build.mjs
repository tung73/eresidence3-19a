import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const bundleJsPath = path.join(distDir, 'bundle.js');
const distHtmlPath = path.join(distDir, 'index.html');
const rootHtmlPath = path.join(__dirname, 'index.html');

fs.mkdirSync(distDir, { recursive: true });

// Bundle Three.js + Flat 19A modules into a single zero-CDN ES bundle
await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/main.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  outfile: bundleJsPath,
  absWorkingDir: __dirname,
});

const bundleJs = fs.readFileSync(bundleJsPath, 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="theme-color" content="#141820" />
  <title>eResidence Tower 3 · Flat 19A — Muji 無印風 3D Model</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      overscroll-behavior: none;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #141820;
      color: #f8fafc;
      -webkit-font-smoothing: antialiased;
    }
    #viewport {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    canvas { display: block; outline: none; touch-action: none; }

    /* Floating Glassmorphic Studio HUD */
    .hud-top {
      position: fixed;
      top: max(12px, env(safe-area-inset-top));
      left: max(12px, env(safe-area-inset-left));
      right: max(12px, env(safe-area-inset-right));
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      pointer-events: none;
      z-index: 10;
    }
    .glass-card {
      pointer-events: auto;
      background: rgba(15, 20, 28, 0.84);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 14px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.26);
    }
    body.is-dragging .glass-card {
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      background: rgba(15, 20, 28, 0.92);
    }
    .title-card {
      padding: 10px 14px;
      max-width: 440px;
    }
    .title-header-flex {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .unit-badge {
      background: linear-gradient(135deg, #38bdf8, #0284c7);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 2px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .title-main {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.01em;
    }
    .title-sub {
      font-size: 12px;
      color: rgba(226, 232, 240, 0.84);
      margin-top: 3px;
      line-height: 1.35;
    }
    .mobile-options-btn {
      display: none;
      flex-shrink: 0;
    }

    .controls-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .toolbar-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      padding: 6px;
    }
    .pill-btn {
      appearance: none;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.07);
      color: rgba(241, 245, 249, 0.9);
      font-size: 12px;
      font-weight: 500;
      padding: 6px 11px;
      border-radius: 9px;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .pill-btn:hover {
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
    }
    .pill-btn.is-active {
      background: #0ea5e9;
      border-color: #38bdf8;
      color: #ffffff;
      font-weight: 600;
      box-shadow: 0 2px 10px rgba(14, 165, 233, 0.35);
    }

    /* Bottom Camera Dock */
    .hud-bottom {
      position: fixed;
      bottom: max(12px, env(safe-area-inset-bottom));
      left: max(12px, env(safe-area-inset-left));
      right: max(12px, env(safe-area-inset-right));
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      pointer-events: none;
      z-index: 10;
    }
    .cam-dock {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      max-width: calc(100% - 196px);
      scrollbar-width: none;
    }
    .cam-dock::-webkit-scrollbar { display: none; }

    .minimap-card {
      padding: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .minimap-caption {
      font-size: 11px;
      color: rgba(203, 213, 225, 0.78);
      font-weight: 500;
    }
    .hint-bar {
      position: fixed;
      bottom: 66px;
      left: 16px;
      font-size: 11px;
      color: rgba(241, 245, 249, 0.85);
      background: rgba(15, 20, 28, 0.65);
      padding: 4px 10px;
      border-radius: 999px;
      pointer-events: none;
      transition: opacity 0.4s ease;
      z-index: 9;
    }
    .hint-mobile { display: none; }

    /* On-Screen 6-Axis Move Pad (Forward / Back / Left / Right / Ascend / Descend) */
    .nav-pad {
      position: fixed;
      right: max(12px, env(safe-area-inset-right));
      bottom: 196px;
      z-index: 11;
      padding: 8px 9px 9px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      touch-action: none;
      -webkit-touch-callout: none;
    }
    .nav-pad-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 2px;
    }
    .nav-pad-title {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(203, 213, 225, 0.82);
    }
    .nav-collapse-btn {
      appearance: none;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.08);
      color: #e2e8f0;
      width: 20px;
      height: 20px;
      border-radius: 6px;
      font-size: 13px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
    }
    .nav-pad-body {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .nav-pad.is-collapsed .nav-pad-body {
      display: none;
    }
    .nav-pad.is-collapsed {
      padding: 6px 9px;
    }
    .nav-dpad {
      display: grid;
      grid-template-columns: repeat(3, 36px);
      grid-template-rows: repeat(3, 34px);
      gap: 4px;
      align-items: center;
      justify-items: center;
    }
    .nav-center-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(56, 189, 248, 0.45);
      border: 1px solid rgba(56, 189, 248, 0.85);
    }
    .nav-divider {
      width: 1px;
      height: 92px;
      background: rgba(255, 255, 255, 0.12);
    }
    .nav-elev {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .nav-btn {
      appearance: none;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.09);
      color: #f8fafc;
      border-radius: 9px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      padding: 0;
      width: 36px;
      height: 34px;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      transition: background 0.1s ease, border-color 0.1s ease, transform 0.08s ease;
    }
    .nav-btn-vert {
      width: 48px;
      height: 48px;
      gap: 2px;
    }
    .nav-btn svg {
      width: 15px;
      height: 15px;
      display: block;
      pointer-events: none;
    }
    .nav-btn span {
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: rgba(226, 232, 240, 0.86);
      line-height: 1;
      pointer-events: none;
    }
    .nav-btn:hover {
      background: rgba(255, 255, 255, 0.18);
      border-color: rgba(255, 255, 255, 0.28);
    }
    .nav-btn.is-pressed,
    .nav-btn:active {
      background: #0ea5e9;
      border-color: #38bdf8;
      color: #ffffff;
      transform: scale(0.94);
      box-shadow: 0 0 12px rgba(14, 165, 233, 0.48);
    }
    .nav-btn.is-pressed span {
      color: #ffffff;
    }

    /* Mobile Phone Responsive Layout (iPhone / Android) */
    @media (max-width: 720px) {
      .glass-card {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        background: rgba(15, 20, 28, 0.90);
      }
      .minimap-card { display: none; }
      .hint-desktop { display: none; }
      .hint-mobile { display: inline; }
      .hint-bar {
        bottom: calc(max(12px, env(safe-area-inset-bottom)) + 64px);
        left: 10px;
        transform: none;
        max-width: calc(100% - 210px);
        white-space: normal;
        line-height: 1.3;
      }
      .nav-pad {
        bottom: calc(max(12px, env(safe-area-inset-bottom)) + 62px);
        right: max(10px, env(safe-area-inset-right));
        padding: 7px 8px 8px;
      }
      .nav-dpad {
        grid-template-columns: repeat(3, 38px);
        grid-template-rows: repeat(3, 36px);
      }
      .nav-btn {
        width: 38px;
        height: 36px;
      }
      .nav-btn-vert {
        width: 48px;
        height: 50px;
      }
      .hud-top {
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
      }
      .title-card {
        max-width: 100%;
        padding: 9px 11px;
      }
      .title-main { font-size: 13px; }
      .title-sub {
        font-size: 11px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .mobile-options-btn {
        display: inline-flex;
        align-items: center;
        padding: 5px 10px;
        font-size: 12px;
      }
      .controls-right {
        display: none;
        align-items: stretch;
        gap: 6px;
      }
      .controls-right.is-open {
        display: flex;
      }
      .toolbar-row {
        justify-content: flex-start;
      }
      .cam-dock {
        max-width: 100%;
        width: 100%;
        padding: 7px;
      }
      .cam-dock .pill-btn {
        padding: 8px 13px;
        font-size: 13px;
      }
    }
  </style>
</head>
<body>
  <div id="viewport"></div>

  <!-- Top Header & Toggles -->
  <div class="hud-top">
    <div class="glass-card title-card">
      <div class="title-header-flex">
        <div class="title-row">
          <span class="unit-badge">19/F · FLAT A</span>
          <span class="title-main">eResidence 3 · 煥然懿居第三座</span>
        </div>
        <button id="btn-mobile-options" class="pill-btn mobile-options-btn" type="button">Options ▾</button>
      </div>
      <div id="room-info" class="title-sub">496 sq ft · Muji 無印風 · Family of 3</div>
    </div>

    <div id="controls-right" class="controls-right">
      <div class="glass-card toolbar-row" role="group" aria-label="Architecture and interior toggles">
        <a href="./video.html" class="pill-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;border-color:rgba(232,206,164,0.45);color:#f4dec0;">▶ Video Tour</a>
        <a href="./kitchen-album.html" class="pill-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;border-color:rgba(147,197,253,0.45);color:#dbeafe;">Kitchen Album</a>
        <a href="./living-dining-album.html" class="pill-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;border-color:rgba(167,243,208,0.45);color:#d1fae5;">Living &amp; Dining Album</a>
        <a href="./gallery.html" class="pill-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;">20 Photos</a>
        <button id="btn-nav-pad" class="pill-btn is-active" type="button">Move Pad</button>
        <button id="btn-walls" class="pill-btn is-active" type="button">Walls: Auto</button>
        <button id="btn-furniture" class="pill-btn is-active" type="button">Muji 無印風</button>
        <button id="btn-table-size" class="pill-btn" type="button">Table: 0.9×0.7m</button>
        <button id="btn-ceiling" class="pill-btn" type="button">Ceiling</button>
        <button id="btn-doors" class="pill-btn is-active" type="button">Doors Open</button>
        <button id="btn-dims" class="pill-btn" type="button">Dimensions (mm)</button>
      </div>
      <div class="glass-card toolbar-row" role="group" aria-label="Lighting time of day">
        <button class="pill-btn" data-light="morning" type="button">Morning</button>
        <button class="pill-btn is-active" data-light="noon" type="button">South Sun</button>
        <button class="pill-btn" data-light="golden" type="button">Golden</button>
        <button class="pill-btn" data-light="evening" type="button">Evening</button>
      </div>
    </div>
  </div>

  <!-- On-Screen 6-Axis View Movement Pad -->
  <div id="nav-pad" class="glass-card nav-pad" role="group" aria-label="Move camera view controls">
    <div class="nav-pad-head">
      <span class="nav-pad-title">Move View</span>
      <button id="btn-nav-collapse" class="nav-collapse-btn" type="button" aria-label="Collapse move controls" title="Collapse / Expand">−</button>
    </div>
    <div class="nav-pad-body">
      <div class="nav-dpad">
        <div></div>
        <button class="nav-btn" data-move="forward" type="button" aria-label="Move Forward" title="Move Forward (W / ↑)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
        </button>
        <div></div>

        <button class="nav-btn" data-move="left" type="button" aria-label="Move Left" title="Move Left (A / ←)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        </button>
        <div class="nav-center-dot" aria-hidden="true"></div>
        <button class="nav-btn" data-move="right" type="button" aria-label="Move Right" title="Move Right (D / →)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
        </button>

        <div></div>
        <button class="nav-btn" data-move="backward" type="button" aria-label="Move Backward" title="Move Backward (S / ↓)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>
        </button>
        <div></div>
      </div>

      <div class="nav-divider" aria-hidden="true"></div>

      <div class="nav-elev">
        <button class="nav-btn nav-btn-vert" data-move="up" type="button" aria-label="Ascend" title="Ascend (E / PgUp)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/><path d="M18 9l-6-6-6 6"/></svg>
          <span>Ascend</span>
        </button>
        <button class="nav-btn nav-btn-vert" data-move="down" type="button" aria-label="Descend" title="Descend (Q / PgDn)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/><path d="M6 15l6 6 6-6"/></svg>
          <span>Descend</span>
        </button>
      </div>
    </div>
  </div>

  <div id="hint-bar" class="hint-bar">
    <span class="hint-desktop">Drag to Orbit · Scroll to Zoom · WASD / Q-E or Move Pad to Fly</span>
    <span class="hint-mobile">1 finger Orbit · Pinch Zoom</span>
  </div>

  <!-- Bottom Camera Presets & Minimap -->
  <div class="hud-bottom">
    <div class="glass-card cam-dock" role="group" aria-label="Room camera views">
      <button class="pill-btn is-active" data-cam="dollhouse" type="button">3D Dollhouse</button>
      <button class="pill-btn" data-cam="muji_cabinet" type="button">Entry Cabinet</button>
      <button class="pill-btn" data-cam="living_dining" type="button">Living &amp; Dining</button>
      <button class="pill-btn" data-cam="br1" type="button">Kid BR1 (7yo)</button>
      <button class="pill-btn" data-cam="mbr" type="button">Master BR</button>
      <button class="pill-btn" data-cam="kitchen" type="button">Kitchen</button>
      <button class="pill-btn" data-cam="bathroom" type="button">Bathroom</button>
      <button class="pill-btn" data-cam="balcony" type="button">Balcony</button>
      <button class="pill-btn" data-cam="plan2d" type="button">Top Plan</button>
      <button class="pill-btn" data-cam="exterior" type="button">South Facade</button>
    </div>

    <div class="glass-card minimap-card">
      <canvas id="minimap" width="166" height="148"></canvas>
      <span class="minimap-caption">Flat 19A · Live Radar</span>
    </div>
  </div>

  <script>${bundleJs}</script>
</body>
</html>
`;

fs.writeFileSync(distHtmlPath, html, 'utf8');
fs.writeFileSync(rootHtmlPath, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built self-contained mobile-ready 3D viewer: ${distHtmlPath} & ${rootHtmlPath} (${kb} KB)`);
