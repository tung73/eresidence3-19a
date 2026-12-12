// First-person walk path for Flat 19A (flat-local metres; X east/balcony, Z south on plan, Y up)
export const EYE = 1.55;

// Waypoints: p = [x,z]; dwell = sequence of [lookX, lookY, lookZ, seconds] (camera stops and looks around)
// room = lower-third label shown when this waypoint is reached
export const WAYPOINTS = [
  { p: [0.62, 0.74], room: ['玄關', 'Entrance Foyer'], dwell: [[3.2, 1.25, 0.5, 2.2]] },
  { p: [1.55, 0.95] },
  { p: [2.5, 1.15], dwell: [[3.1, 1.2, 0.3, 2.2]], room: ['訂製無印櫃', 'Custom Muji Cabinet'] },
  { p: [3.7, 1.2], room: ['客飯廳', 'Living & Dining'], dwell: [[2.9, 0.9, 2.1, 1.8]] },
  { p: [4.9, 1.45], dwell: [[6.1, 0.9, 0.5, 2.4]] },
  { p: [6.3, 1.65], dwell: [[6.1, 1.1, 2.8, 2.2]] },
  { p: [7.3, 1.57] },
  { p: [8.2, 1.57], room: ['南向露台', 'South Balcony'], dwell: [[9.1, 1.2, 1.2, 1.8], [9.1, 1.2, 2.2, 1.6]] },
  { p: [7.4, 1.57] },
  { p: [6.2, 1.75] },
  { p: [4.9, 1.3] },
  { p: [3.2, 1.15] },
  { p: [1.7, 1.12] },
  { p: [1.45, 1.75], room: ['梗廚', 'Enclosed Kitchen'] },
  { p: [1.45, 2.7], dwell: [[1.0, 1.1, 4.2, 2.4], [0.5, 1.2, 2.8, 1.6]] },
  { p: [1.45, 1.75] },
  { p: [2.0, 1.2] },
  { p: [3.5, 1.2] },
  { p: [4.6, 1.8] },
  { p: [4.6, 2.8] },
  { p: [4.6, 3.3], room: ['浴室', 'Bathroom'] },
  { p: [3.7, 3.35], dwell: [[3.2, 1.0, 4.3, 2.0], [2.2, 1.2, 3.1, 1.6]] },
  { p: [4.6, 3.35] },
  { p: [5.55, 3.35], room: ['兒童房', "Kid's Room"], dwell: [[6.9, 1.0, 4.4, 2.2]] },
  { p: [6.2, 3.45], dwell: [[5.8, 1.2, 4.7, 2.2], [6.6, 1.1, 2.9, 2.2]] },
  { p: [5.5, 3.4] },
  { p: [4.6, 3.45] },
  { p: [4.6, 4.3] },
  { p: [4.6, 5.3], room: ['主人房', 'Master Bedroom'] },
  { p: [5.05, 6.25], dwell: [[6.4, 1.0, 6.7, 2.0]] },
  { p: [4.75, 6.65], dwell: [[3.9, 1.1, 6.9, 2.0], [6.0, 1.0, 5.7, 2.2], [4.6, 1.5, 3.3, 2.6]] },
];

const V = 0.95; // m/s walking speed (calm, cinematic)
const DW = 1.55; // dwell multiplier

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
}

function lowpass(arr, win) {
  const half = Math.floor(win / 2);
  const out = new Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    let s = 0, n = 0;
    for (let k = -half; k <= half; k++) {
      const j = Math.min(arr.length - 1, Math.max(0, i + k));
      // triangular weights
      const w = half + 1 - Math.abs(k);
      s += arr[j] * w; n += w;
    }
    out[i] = s / n;
  }
  return out;
}

// returns { duration, sample(t) => {pos:[x,y,z], target:[x,y,z], room?} , rooms:[{t,zh,en}] }
export function buildPath(fps = 120) {
  const pts = WAYPOINTS.map((w) => w.p);
  // dense polyline
  const poly = [];
  const idxAtWp = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    idxAtWp.push(poly.length);
    for (let k = 0; k < 40; k++) poly.push(catmull(p0, p1, p2, p3, k / 40));
  }
  idxAtWp.push(poly.length);
  poly.push(pts[pts.length - 1]);
  const cum = [0];
  for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const total = cum[cum.length - 1];
  const sWp = idxAtWp.map((i) => cum[i]);

  // raw time schedule: walking + dwells
  const dt = 1 / fps;
  const sRaw = [], gazeSpec = [];
  let s = 0, wpi = 0;
  const rooms = [];
  const pushWalk = () => {};
  for (let i = 0; i < WAYPOINTS.length; i++) {
    const w = WAYPOINTS[i];
    const sTarget = sWp[i];
    while (s < sTarget - 1e-6) {
      s = Math.min(sTarget, s + V * dt);
      sRaw.push(s); gazeSpec.push(null);
    }
    if (w.room) rooms.push({ t: sRaw.length * dt, zh: w.room[0], en: w.room[1] });
    if (w.dwell) {
      for (const d of w.dwell) {
        const n = Math.round(d[3] * DW * fps);
        for (let k = 0; k < n; k++) { sRaw.push(s); gazeSpec.push([d[0], d[1], d[2]]); }
      }
    }
  }
  // tail
  for (let k = 0; k < fps * 1.2; k++) { sRaw.push(s); gazeSpec.push(gazeSpec[gazeSpec.length - 1]); }
  // lead-in
  const lead = Math.round(fps * 1.0);
  for (let k = 0; k < lead; k++) { sRaw.unshift(0); gazeSpec.unshift(gazeSpec.find((g) => g) || null); }
  rooms.forEach((r) => (r.t += 1.0));

  const sSm = lowpass(sRaw, Math.round(fps * 1.1));

  const posAt = (sv) => {
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= sv) lo = m; else hi = m; }
    const f = (sv - cum[lo]) / Math.max(1e-9, cum[hi] - cum[lo]);
    return [poly[lo][0] + (poly[hi][0] - poly[lo][0]) * f, poly[lo][1] + (poly[hi][1] - poly[lo][1]) * f];
  };

  // desired yaw/pitch
  const N = sSm.length;
  const yaw = new Array(N), pitch = new Array(N);
  for (let i = 0; i < N; i++) {
    const p = posAt(sSm[i]);
    let tx, ty, tz;
    if (gazeSpec[i]) [tx, ty, tz] = gazeSpec[i];
    else { const a = posAt(Math.min(total, sSm[i] + 1.7)); tx = a[0]; tz = a[1]; ty = 1.3; }
    const dx = tx - p[0], dz = tz - p[1];
    const dist = Math.max(0.5, Math.hypot(dx, dz));
    yaw[i] = Math.atan2(dz, dx);
    pitch[i] = Math.atan2(ty - EYE, dist);
  }
  for (let i = 1; i < N; i++) { while (yaw[i] - yaw[i - 1] > Math.PI) yaw[i] -= 2 * Math.PI; while (yaw[i] - yaw[i - 1] < -Math.PI) yaw[i] += 2 * Math.PI; }
  const yawS = lowpass(lowpass(yaw, Math.round(fps * 0.9)), Math.round(fps * 0.5));
  const pitchS = lowpass(lowpass(pitch, Math.round(fps * 0.9)), Math.round(fps * 0.5));
  const duration = N * dt;

  function sample(t) {
    const f = Math.min(N - 1.001, Math.max(0, t * fps));
    const i0 = Math.floor(f), fr = f - i0;
    const sv = sSm[i0] + (sSm[i0 + 1] - sSm[i0]) * fr;
    const yw = yawS[i0] + (yawS[i0 + 1] - yawS[i0]) * fr;
    const pt = pitchS[i0] + (pitchS[i0 + 1] - pitchS[i0]) * fr;
    const p = posAt(sv);
    // speed for head-bob (m/s) from finite diff
    const sv2 = sSm[Math.min(N - 1, i0 + 2)], sv0 = sSm[Math.max(0, i0 - 1)];
    const speed = Math.max(0, (sv2 - sv0) / (3 * dt));
    const stride = sv / 0.74 * Math.PI * 2; // step phase
    const amp = Math.min(1, speed / V);
    const bobY = Math.sin(stride) * 0.011 * amp;
    const sway = Math.sin(stride * 0.5) * 0.008 * amp;
    const rx = -Math.sin(yw), rz = Math.cos(yw); // right vector in (x,z)
    const x = p[0] + rx * sway, z = p[1] + rz * sway;
    const y = EYE + bobY;
    const cp = Math.cos(pt);
    const roll = 0;
    const tgt = [x + Math.cos(yw) * cp * 3, y + Math.sin(pt) * 3 + Math.abs(Math.sin(stride)) * 0.0, z + Math.sin(yw) * cp * 3];
    return { pos: [x, y, z], target: tgt, roll, speed };
  }
  return { duration, sample, rooms };
}
