import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildPath } from './fp-path.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FPS_IN = Number(arg('fps', 12));
const MODE = arg('interp', 'blend'); // blend | mci | dup
const OUT = path.resolve(arg('out', 'video/eResidence3_Flat19A_FirstPerson_Walkthrough.mp4'));
const LIMIT = arg('limit', ''); // seconds, for tests
const START = arg('ss', '');    // start offset for tests
const framesDir = path.resolve('video/fp-frames');
const FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc';

const P = buildPath(120);
const nFrames = fs.readdirSync(framesDir).filter((f) => f.endsWith('.jpg')).length;
const vidDur = nFrames / FPS_IN;
console.log('frames', nFrames, 'video', vidDur.toFixed(1), 's', 'mode', MODE);

const esc = (s) => s.replace(/:/g, '\\:').replace(/'/g, '\u2019').replace(/,/g, '\\,');
const fadeAlpha = (a, b, f = 0.45) => {
  const A = a.toFixed(2), AF = (a + f).toFixed(2), BF = (b - f).toFixed(2), B = b.toFixed(2);
  return `'if(lt(t,${A}),0,if(lt(t,${AF}),(t-${A})/${f},if(lt(t,${BF}),1,if(lt(t,${B}),(${B}-t)/${f},0))))'`;
};

const filters = ['crop=iw:trunc(ih/2)*2-2:0:0'];
if (MODE === 'mci') filters.push('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1');
else if (MODE === 'dup') filters.push('fps=30');
else filters.push('framerate=fps=30:interp_start=0:interp_end=255:scene=100');
filters.push('scale=1280:720:flags=lanczos', 'unsharp=5:5:0.55:5:5:0.0');
filters.push('eq=contrast=1.03:saturation=1.06');

for (let i = 0; i < P.rooms.length; i++) {
  const r = P.rooms[i];
  const a = i === 0 ? 3.85 : r.t + 0.3;
  const b = i === 0 ? 6.35 : Math.min(vidDur - 1.5, r.t + 4.3);
  if (b <= a + 1.0) continue;
  const al = fadeAlpha(a, b);
  const en = `between(t,${(a + 0.12).toFixed(2)},${(b - 0.12).toFixed(2)})`;
  filters.push(`drawbox=x=38:y=ih-134:w=390:h=86:color=0x0d1016@0.62:t=fill:enable='${en}'`);
  filters.push(`drawbox=x=38:y=ih-134:w=5:h=86:color=0xe2c496@0.95:t=fill:enable='${en}'`);
  filters.push(`drawtext=fontfile=${FONT}:text='${esc(r.zh)}':x=60:y=h-124:fontsize=34:fontcolor=white:alpha=${al}:shadowcolor=black@0.45:shadowx=1:shadowy=1`);
  filters.push(`drawtext=fontfile=${FONT}:text='${esc(r.en.toUpperCase())}':x=62:y=h-80:fontsize=16:fontcolor=0xe8cea4:alpha=${al}:shadowcolor=black@0.45:shadowx=1:shadowy=1`);
}
// opening title scrim + title + subtle corner watermark
filters.push(`drawbox=x=180:y=ih*0.36:w=iw-360:h=136:color=0x0d1016@0.58:t=fill:enable='between(t,0.45,3.75)'`);
filters.push(`drawbox=x=180:y=ih*0.36:w=iw-360:h=3:color=0xe2c496@0.85:t=fill:enable='between(t,0.45,3.75)'`);
filters.push(`drawbox=x=180:y=ih*0.36+133:w=iw-360:h=3:color=0xe2c496@0.85:t=fill:enable='between(t,0.45,3.75)'`);
filters.push(`drawtext=fontfile=${FONT}:text='煥然懿居第三座 · 19樓A室':x=(w-text_w)/2:y=h*0.36+22:fontsize=44:fontcolor=white:alpha=${fadeAlpha(0.3, 3.9, 0.55)}:shadowcolor=black@0.55:shadowx=2:shadowy=2`);
filters.push(`drawtext=fontfile=${FONT}:text='FIRST-PERSON WALK-THROUGH  ·  eResidence Tower 3  ·  496 SQ FT':x=(w-text_w)/2:y=h*0.36+86:fontsize=19:fontcolor=0xf0dfc4:alpha=${fadeAlpha(0.3, 3.9, 0.55)}:shadowcolor=black@0.55:shadowx=1:shadowy=1`);
filters.push(`drawbox=x=iw-212:y=16:w=192:h=30:color=0x0d1016@0.40:t=fill`);
filters.push(`drawtext=fontfile=${FONT}:text='eResidence 3 · Flat 19A':x=w-text_w-30:y=23:fontsize=15:fontcolor=0xf4f0ea@0.85`);
if (!START) filters.push('fade=t=in:st=0:d=0.8');
if (!LIMIT) filters.push(`fade=t=out:st=${(vidDur - 1.2).toFixed(2)}:d=1.2`);
filters.push('format=yuv420p');

const wav = path.resolve('video/soundtrack.wav');
if (!fs.existsSync(wav)) spawnSync('node', ['generate-music.mjs', String(Math.ceil(vidDur + 1))], { stdio: 'inherit' });

const args = ['-y'];
if (START) args.push('-ss', START);
args.push('-framerate', String(FPS_IN), '-i', path.join(framesDir, 'f%05d.jpg'));
if (START) args.push('-ss', START);
args.push('-i', wav);
if (LIMIT) args.push('-t', LIMIT);
const af = LIMIT ? 'anull' : `afade=t=in:st=0:d=1.5,afade=t=out:st=${(vidDur - 2.5).toFixed(2)}:d=2.5`;
args.push(
  '-vf', filters.join(','),
  '-af', af,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', OUT
);
const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
process.exit(r.status || 0);
