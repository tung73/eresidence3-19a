import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const videoDir = path.join(__dirname, 'video');
fs.mkdirSync(videoDir, { recursive: true });

/**
 * Generates a warm, cinematic luxury-property-commercial (樓盤廣告) ambient felt-piano
 * & soft silk-pad stereo soundtrack in 44.1 kHz 16-bit PCM WAV.
 */
export function generateSoundtrack(durationSec = 92.0, outPath = path.join(videoDir, 'soundtrack.wav')) {
  const sr = 44100;
  const totalSamples = Math.ceil(durationSec * sr);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // Soft felt-piano / warm Rhodes voice with frequency-dependent harmonic rolloff
  function addPianoNote(midi, startSec, durSec, vel, pan = 0) {
    const startIdx = Math.floor(startSec * sr);
    if (startIdx >= totalSamples) return;
    const freq = midiToHz(midi);
    const tailSec = Math.max(durSec, 2.2) + 1.8;
    const endIdx = Math.min(totalSamples, startIdx + Math.floor(tailSec * sr));

    const gainL = vel * Math.cos((pan + 1) * Math.PI * 0.25);
    const gainR = vel * Math.sin((pan + 1) * Math.PI * 0.25);

    const w1 = (2 * Math.PI * freq) / sr;
    const w2 = (2 * Math.PI * freq * 2.0007) / sr; // tiny natural string inharmonicity
    const w3 = (2 * Math.PI * freq * 3.0018) / sr;
    const w4 = (2 * Math.PI * freq * 4.0032) / sr;

    // Higher notes decay slightly faster, lower notes resonate longer
    const decayBase = Math.max(1.3, 3.6 - (midi - 48) * 0.045);
    const attackSamples = Math.floor(0.014 * sr);

    for (let i = startIdx; i < endIdx; i++) {
      const n = i - startIdx;
      const t = n / sr;
      const atk = n < attackSamples ? n / attackSamples : 1.0;
      const env1 = atk * Math.exp(-t / decayBase);
      const env2 = atk * Math.exp(-t / (decayBase * 0.52));
      const env3 = atk * Math.exp(-t / (decayBase * 0.28));
      const env4 = atk * Math.exp(-t / (decayBase * 0.14));

      // Gentle release taper if beyond nominal duration
      const rel = t > durSec ? Math.exp(-(t - durSec) / 0.95) : 1.0;

      const s =
        (Math.sin(w1 * n) * env1 * 1.0 +
          Math.sin(w2 * n + 0.3) * env2 * 0.26 +
          Math.sin(w3 * n + 0.9) * env3 * 0.085 +
          Math.sin(w4 * n + 1.4) * env4 * 0.022) *
        rel;

      left[i] += s * gainL;
      right[i] += s * gainR;
    }
  }

  // Warm airy string/cello pad for lush architectural atmosphere
  function addWarmPad(midis, startSec, durSec, vel) {
    const startIdx = Math.floor(startSec * sr);
    if (startIdx >= totalSamples) return;
    const tailSec = durSec + 2.4;
    const endIdx = Math.min(totalSamples, startIdx + Math.floor(tailSec * sr));
    const atkSec = 1.4;
    const relSec = 2.0;

    for (let mIdx = 0; mIdx < midis.length; mIdx++) {
      const freq = midiToHz(midis[mIdx]);
      const pan = ((mIdx / Math.max(1, midis.length - 1)) * 2 - 1) * 0.55;
      const gainL = (vel / midis.length) * Math.cos((pan + 1) * Math.PI * 0.25);
      const gainR = (vel / midis.length) * Math.sin((pan + 1) * Math.PI * 0.25);
      const wA = (2 * Math.PI * freq * 0.9988) / sr;
      const wB = (2 * Math.PI * freq * 1.0012) / sr;
      const w2 = (2 * Math.PI * freq * 2.0) / sr;
      const ph = mIdx * 1.37;

      for (let i = startIdx; i < endIdx; i++) {
        const n = i - startIdx;
        const t = n / sr;
        let env = 1.0;
        if (t < atkSec) {
          env = 0.5 - 0.5 * Math.cos((Math.PI * t) / atkSec);
        } else if (t > durSec) {
          const rt = (t - durSec) / relSec;
          env = rt >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * rt);
        }
        // Subtle breathing vibrato
        const breath = 1.0 + 0.08 * Math.sin(2 * Math.PI * 0.22 * t + ph);
        const s =
          (Math.sin(wA * n + ph) * 0.5 +
            Math.sin(wB * n + ph * 0.7) * 0.5 +
            Math.sin(w2 * n) * 0.09) *
          env *
          breath;
        left[i] += s * gainL;
        right[i] += s * gainR;
      }
    }
  }

  // Warm Muji / Hong Kong property commercial progression in F Major / D Minor (72 BPM -> 0.8333s/beat, 3.333s/bar)
  const beat = 60 / 72; // 0.8333s
  const bar = beat * 4; // 3.3333s

  // 8-bar cycle repeated gracefully with melodic evolution across 3 acts (Morning -> Sunlit Living -> Cozy Evening)
  const CHORDS = [
    // Bar 0: Fmaj9
    { bass: 41, arp: [53, 57, 60, 64, 67, 64, 60, 57], pad: [53, 60, 64, 67], mel: [[0, 69, 1.8], [2.5, 72, 1.5]] },
    // Bar 1: Dm9
    { bass: 38, arp: [50, 57, 60, 64, 65, 64, 60, 57], pad: [50, 57, 60, 64], mel: [[0.5, 74, 1.6], [2.5, 72, 1.2], [3.5, 69, 0.8]] },
    // Bar 2: Bbmaj9
    { bass: 46, arp: [53, 58, 60, 62, 65, 62, 60, 58], pad: [46, 58, 62, 65], mel: [[0, 69, 2.0], [2.0, 67, 1.8]] },
    // Bar 3: C6/9
    { bass: 48, arp: [55, 57, 60, 62, 64, 62, 60, 55], pad: [48, 55, 60, 64], mel: [[0.5, 67, 2.2], [3.0, 69, 1.0]] },
    // Bar 4: Am7
    { bass: 45, arp: [52, 57, 60, 64, 67, 64, 60, 57], pad: [45, 57, 60, 64], mel: [[0, 72, 1.9], [2.0, 74, 1.8]] },
    // Bar 5: Dm9
    { bass: 38, arp: [50, 57, 60, 64, 69, 64, 60, 57], pad: [50, 57, 60, 65], mel: [[0.5, 76, 1.8], [2.5, 74, 1.5]] },
    // Bar 6: Gm9
    { bass: 43, arp: [50, 55, 58, 62, 65, 62, 58, 55], pad: [43, 55, 58, 62], mel: [[0, 72, 1.6], [2.0, 69, 1.8]] },
    // Bar 7: C13sus4 -> C9
    { bass: 48, arp: [53, 57, 60, 62, 67, 64, 60, 55], pad: [48, 55, 58, 62], mel: [[0.5, 67, 2.8]] },
  ];

  const totalBars = Math.floor((durationSec - 4.0) / bar);
  for (let b = 0; b < totalBars; b++) {
    const ch = CHORDS[b % CHORDS.length];
    const t0 = 0.6 + b * bar;
    const cycle = Math.floor(b / CHORDS.length); // 0, 1, 2, 3

    // Gentle dynamic arc: intimate intro -> blooming living rooms -> tranquil warm evening finale
    const energy =
      b < 2 ? 0.68 :
      b < 16 ? 0.92 :
      b < 22 ? 0.85 :
      0.66;

    // Warm silk pad on every bar
    addWarmPad(ch.pad, t0, bar * 0.98, 0.085 * energy);

    // Deep resonant bass note on beat 1 (and soft fifth/octave on beat 3)
    addPianoNote(ch.bass, t0, bar * 0.95, 0.16 * energy, -0.25);
    addPianoNote(ch.bass + 12, t0 + beat * 2.0, beat * 1.9, 0.085 * energy, -0.15);

    // Flowing eighth-note felt-piano arpeggio with subtle human timing & velocity
    for (let s = 0; s < 8; s++) {
      const noteMidi = ch.arp[s];
      const humanOffset = ((s * 17 + b * 11) % 7 - 3) * 0.004;
      const velAccent = s === 0 ? 1.0 : s === 4 ? 0.86 : 0.72 + ((s % 2) * 0.08);
      const pan = ((noteMidi - 60) / 18) * 0.42;
      addPianoNote(noteMidi, t0 + s * (beat * 0.5) + humanOffset, beat * 1.4, 0.115 * energy * velAccent, pan);
    }

    // Expressive lyrical right-hand melody (enters from bar 2 onward, shifts octave gracefully in Act 2)
    if (b >= 2) {
      const octShift = cycle === 1 && (b % 8) >= 4 ? 12 : 0;
      for (const [bOff, mNote, bDur] of ch.mel) {
        const melMidi = mNote + (octShift && mNote < 74 ? 12 : 0);
        const pan = 0.18 + ((melMidi - 69) / 24) * 0.25;
        addPianoNote(melMidi, t0 + bOff * beat, bDur * beat, 0.145 * energy, pan);
      }
    }
  }

  // Final resonant Fmaj9 closing chord that rings out gently over the end card
  const endChordT = 0.6 + totalBars * bar;
  const finalChord = [41, 53, 57, 60, 64, 67, 69, 72];
  finalChord.forEach((m, idx) => {
    addPianoNote(m, endChordT + idx * 0.085, 5.5, 0.12 - idx * 0.006, (idx - 3.5) * 0.12);
  });
  addWarmPad([53, 60, 64, 69], endChordT, 4.2, 0.075);

  // Lush Stereo Multi-Tap Damped Reverb (warm sunlit showroom hall)
  const tapDelaysL = [1637, 2381, 3499, 5003, 7393];
  const tapDelaysR = [1741, 2539, 3671, 5237, 7687];
  const tapGains = [0.24, 0.19, 0.15, 0.11, 0.08];

  const revL = new Float32Array(totalSamples);
  const revR = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    let rL = 0;
    let rR = 0;
    for (let t = 0; t < tapDelaysL.length; t++) {
      const idxL = i - tapDelaysL[t];
      const idxR = i - tapDelaysR[t];
      if (idxL >= 0) rL += (left[idxL] * 0.72 + right[idxL] * 0.28 + revL[idxL] * 0.28) * tapGains[t];
      if (idxR >= 0) rR += (right[idxR] * 0.72 + left[idxR] * 0.28 + revR[idxR] * 0.28) * tapGains[t];
    }
    // Gentle 1-pole lowpass damping on reverb tail for silky warmth
    revL[i] = i > 0 ? revL[i - 1] * 0.35 + rL * 0.65 : rL;
    revR[i] = i > 0 ? revR[i - 1] * 0.35 + rR * 0.65 : rR;
  }

  // Mix dry + wet, apply gentle fade-in (1.8s) & fade-out (3.6s), soft tanh master saturation
  const fadeInSamples = Math.floor(1.8 * sr);
  const fadeOutSamples = Math.floor(3.6 * sr);
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    let env = 1.0;
    if (i < fadeInSamples) {
      env = 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeInSamples);
    } else if (i > totalSamples - fadeOutSamples) {
      const rem = (totalSamples - i) / fadeOutSamples;
      env = 0.5 - 0.5 * Math.cos(Math.PI * rem);
    }
    left[i] = (left[i] * 0.78 + revL[i] * 0.48) * env;
    right[i] = (right[i] * 0.78 + revR[i] * 0.48) * env;
    const p = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (p > peak) peak = p;
  }

  // Normalize to clean -2.5 dBFS headroom with warm soft limiter
  const norm = peak > 0 ? 0.76 / peak : 1.0;
  const pcmBuf = Buffer.alloc(44 + totalSamples * 4);
  // RIFF/WAVE header
  pcmBuf.write('RIFF', 0);
  pcmBuf.writeUInt32LE(36 + totalSamples * 4, 4);
  pcmBuf.write('WAVE', 8);
  pcmBuf.write('fmt ', 12);
  pcmBuf.writeUInt32LE(16, 16);
  pcmBuf.writeUInt16LE(1, 20); // PCM
  pcmBuf.writeUInt16LE(2, 22); // Stereo
  pcmBuf.writeUInt32LE(sr, 24);
  pcmBuf.writeUInt32LE(sr * 4, 28);
  pcmBuf.writeUInt16LE(4, 32);
  pcmBuf.writeUInt16LE(16, 34);
  pcmBuf.write('data', 36);
  pcmBuf.writeUInt32LE(totalSamples * 4, 40);

  let off = 44;
  for (let i = 0; i < totalSamples; i++) {
    const sL = Math.tanh(left[i] * norm * 1.15) * 0.92;
    const sR = Math.tanh(right[i] * norm * 1.15) * 0.92;
    pcmBuf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(sL * 32767))), off);
    pcmBuf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(sR * 32767))), off + 2);
    off += 4;
  }

  fs.writeFileSync(outPath, pcmBuf);
  const mb = (pcmBuf.length / (1024 * 1024)).toFixed(2);
  console.log(`Generated cinematic ambient soundtrack: ${outPath} (${durationSec.toFixed(1)}s, ${mb} MB)`);
  return outPath;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dur = Number(process.argv[2]) || 92.0;
  generateSoundtrack(dur);
}
