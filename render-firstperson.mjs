import fs from 'node:fs';
import path from 'node:path';
import { startStaticServer, launchChromeCDP } from './fp-lib.mjs';
import { buildPath } from './fp-path.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FPS = Number(arg('fps', 12));
const VSCALE = arg('vscale', '0.75');
const STEP = Number(arg('step', 1)); // render every Nth frame (test sheets)
const OUT = path.resolve(arg('out', 'video/fp-frames'));
const SHARD = Number(arg('shard', 0)), SHARDS = Number(arg('shards', 1));
const PORT = Number(arg('cdp', 9261));
const W = 1280, H = 720;
fs.mkdirSync(OUT, { recursive: true });

const P = buildPath(120);
const total = Math.floor(P.duration * FPS);
console.log(`duration ${P.duration.toFixed(1)}s, ${total} frames @${FPS}fps`);
if (process.argv.includes('--info')) { console.log(JSON.stringify(P.rooms)); process.exit(0); }

const dist = path.resolve('dist');
const { port } = await startStaticServer({ dist, plates: dist });
const { chrome, cdp } = await launchChromeCDP(PORT, W, H);
await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await cdp('Page.enable');
await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/?aa=0&vscale=${VSCALE}&shadow=basic` });
for (let i = 0; i < 80; i++) {
  const r = await cdp('Runtime.evaluate', { expression: 'Boolean(window.__FLAT_19A__&&window.__FLAT_19A__.renderVideoFrame)', returnByValue: true });
  if (r.result.value) break;
  await new Promise((r) => setTimeout(r, 250));
}
const t0 = Date.now();
let done = 0;
for (let f = 0; f < total; f++) {
  if (f % STEP !== 0 || (f / STEP) % SHARDS !== SHARD) continue;
  const file = path.join(OUT, `f${String(f).padStart(5, '0')}.jpg`);
  if (fs.existsSync(file)) continue;
  const s = P.sample(f / FPS);
  const cfg = { pos: s.pos, target: s.target, fov: 74, ceiling: true, doorProgress: 1, wallMode: 'full', lighting: 'noon', furnitureOn: true, dims: false };
  const expr = `(async()=>{const c=window.__FLAT_19A__.renderVideoFrame(${JSON.stringify(cfg)});const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode.apply(null,buf.subarray(i,i+32768));return btoa(s);})()`;
  const res = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const b64 = res?.result?.value;
  if (!b64) throw new Error('frame fail ' + f + JSON.stringify(res));
  fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  done++;
  if (done % 20 === 0) console.log(`frame ${f}/${total} (${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame)`);
}
console.log('done', done, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's');
chrome.kill('SIGTERM');
process.exit(0);
