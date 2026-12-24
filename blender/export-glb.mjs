import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromeCDP } from '../fp-lib.mjs';
import { buildPath, CROSSFADE_SEC } from '../fp-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const esbuildBin = path.join(rootDir, 'node_modules/@esbuild/linux-x64/bin/esbuild');
const outGlb = path.join(__dirname, 'eResidence3_Flat19A.glb');
const outCamJson = path.join(__dirname, 'camera-path.json');

// 1. Export 5 turn-free forward-flow shots (with shortest-path Slerp-damped unit quaternions)
//    + 12 named room cameras in flat-local Three.js coordinates.
const FPS = 30;
const P = buildPath(120);

let frameCursor = 1;
const shotsOut = [];
for (const sh of P.shots) {
  const nFrames = Math.max(2, Math.round(sh.duration * FPS));
  const startFrame = frameCursor;
  const endFrame = frameCursor + nFrames - 1;
  const keyframes = [];
  for (let i = 0; i < nFrames; i++) {
    const s = sh.sample(i / FPS);
    keyframes.push({
      frame: startFrame + i,
      pos: s.pos.map((v) => Number(v.toFixed(4))),
      target: s.target.map((v) => Number(v.toFixed(4))),
      quat: s.quat.map((v) => Number(v.toFixed(6))), // Three.js [x, y, z, w]
    });
  }
  shotsOut.push({
    id: sh.id,
    zh: sh.zh,
    en: sh.en,
    fov: sh.fov,
    duration: Number(sh.duration.toFixed(3)),
    startFrame,
    endFrame,
    frameCount: nFrames,
    maxDegPerSec: sh.maxDegPerSec,
    rooms: sh.rooms,
    keyframes,
  });
  frameCursor = endFrame + 1;
}
const totalFrames = frameCursor - 1;

const ROOM_CAMERAS = [
  { name: 'Cam_01_Foyer',        pos: [0.95, 1.46, 0.98], target: [4.20, 1.24, 1.26], fov: 64 },
  { name: 'Cam_02_EntryCabinet', pos: [4.15, 1.42, 2.55], target: [3.15, 1.38, 0.38], fov: 62 },
  { name: 'Cam_03_LivingDining', pos: [2.35, 1.48, 1.48], target: [6.90, 1.15, 1.50], fov: 56 },
  { name: 'Cam_04_LivingSofa',   pos: [7.05, 1.42, 2.25], target: [5.72, 0.96, 0.55], fov: 60 },
  { name: 'Cam_05_Balcony',      pos: [8.86, 1.52, 2.28], target: [7.68, 0.95, 1.15], fov: 64 },
  { name: 'Cam_06_Kitchen',      pos: [1.48, 1.52, 1.68], target: [0.75, 1.02, 4.05], fov: 58 },
  { name: 'Cam_07_Bathroom',     pos: [2.22, 1.52, 3.08], target: [3.82, 1.12, 4.12], fov: 60 },
  { name: 'Cam_08_KidBR1_Loft',  pos: [5.32, 1.44, 3.56], target: [6.78, 1.18, 3.96], fov: 66 },
  { name: 'Cam_09_KidBR1_Desk',  pos: [5.48, 1.36, 3.85], target: [6.65, 1.12, 2.95], fov: 62 },
  { name: 'Cam_10_MasterBR',     pos: [6.35, 1.48, 7.12], target: [4.45, 1.05, 5.82], fov: 62 },
  { name: 'Cam_11_MasterBR_Bed', pos: [4.32, 1.40, 6.72], target: [5.95, 1.02, 5.55], fov: 62 },
  { name: 'Cam_12_Exterior19F',  pos: [13.8, 3.80, 7.60], target: [5.80, 1.35, 3.70], fov: 42 },
];

fs.writeFileSync(
  outCamJson,
  JSON.stringify(
    {
      fps: FPS,
      crossfadeSec: CROSSFADE_SEC,
      duration: Number((totalFrames / FPS).toFixed(2)),
      totalFrames,
      rooms: P.rooms,
      roomCameras: ROOM_CAMERAS,
      shots: shotsOut,
    },
    null,
    0
  ),
  'utf8'
);
console.log(`Wrote ${outCamJson} (${shotsOut.length} forward-flow shots, ${totalFrames} frames @ ${FPS} fps, ${ROOM_CAMERAS.length} room cameras)`);

// 2. Bundle browser GLB exporter entry with esbuild
const entryJs = `
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { createMaterials } from '../src/materials.js';
import { buildArchitecture } from '../src/architecture.js';
import { buildHandoverFittings } from '../src/fittings.js';
import { buildFurnitureLayer } from '../src/furniture.js';

window.__EXPORT_GLB__ = async function () {
  const mats = createMaterials();
  for (const [key, mat] of Object.entries(mats)) {
    if (mat && typeof mat === 'object') mat.name = key;
  }

  const root = new THREE.Group();
  root.name = 'Flat19A_Root';

  const arch = buildArchitecture(mats);
  const fittings = buildHandoverFittings(mats, arch.attachToWall);
  const furniture = buildFurnitureLayer(mats, 'muji_family', {
    attachToWall: arch.attachToWall,
    registerTallBacker: arch.registerTallBacker,
  });

  // Full walls, ceiling on, dimension overlays off, doors open
  arch.ceilingGroup.visible = true;
  arch.overlayGroup.visible = false;
  arch.updateWallCutaway('full', new THREE.Vector3(4, 1.5, 2), new THREE.Vector3(5, 1.5, 2), true, true);
  for (const d of arch.animatedDoors) {
    if (d.kind === 'hinged') d.object.rotation.y = d.openRotY;
    else if (d.kind === 'sliding') d.object.position.z = d.openZ;
  }

  root.add(arch.root);
  root.add(fittings.group);
  root.add(furniture);

  // Strip fake contact-shadow decals and Three.js lights (Cycles provides real GI + physical lights)
  const toRemove = [];
  root.traverse((obj) => {
    if (obj.isLight) toRemove.push(obj);
    if (obj.isMesh && obj.material === mats.contactShadow) toRemove.push(obj);
  });
  for (const obj of toRemove) {
    if (obj.parent) obj.parent.remove(obj);
  }
  root.updateMatrixWorld(true);

  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (res) => resolve(res),
      (err) => reject(err),
      { binary: true, onlyVisible: true, includeCustomExtensions: false }
    );
  });

  const resp = await fetch('/upload-glb', {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: glbBuffer,
  });
  if (!resp.ok) throw new Error('Upload failed: ' + resp.status);
  return { bytes: glbBuffer.byteLength, removed: toRemove.length };
};
`;

const tmpEntry = path.join(__dirname, '.tmp-export-entry.js');
const tmpBundle = path.join(__dirname, '.tmp-export-bundle.js');
fs.writeFileSync(tmpEntry, entryJs, 'utf8');
execFileSync(esbuildBin, [tmpEntry, '--bundle', '--format=iife', `--outfile=${tmpBundle}`], { cwd: rootDir, stdio: 'inherit' });
const bundleCode = fs.readFileSync(tmpBundle, 'utf8');
fs.rmSync(tmpEntry, { force: true });
fs.rmSync(tmpBundle, { force: true });

// 3. Spin up tiny local server to serve exporter HTML & receive binary GLB
let savedBytes = 0;
const server = http.createServer((req, res) => {
  if (req.url === '/upload-glb' && req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      fs.writeFileSync(outGlb, buf);
      savedBytes = buf.length;
      res.writeHead(200);
      res.end('ok');
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html><html><body><script>${bundleCode}</script></body></html>`);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const { chrome, ws, cdp } = await launchChromeCDP(9272, 640, 480);
try {
  await cdp('Page.enable');
  await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/` });
  for (let i = 0; i < 60; i++) {
    const chk = await cdp('Runtime.evaluate', { expression: 'typeof window.__EXPORT_GLB__ === "function"', returnByValue: true });
    if (chk?.result?.value) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const r = await cdp('Runtime.evaluate', { expression: 'window.__EXPORT_GLB__()', returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) {
    throw new Error('Export exception: ' + JSON.stringify(r.exceptionDetails));
  }
  console.log('Exported GLB:', outGlb, r.result?.value, 'savedBytes:', savedBytes);
  ws.close();
} finally {
  chrome.kill('SIGTERM');
  server.close();
}
process.exit(0);
