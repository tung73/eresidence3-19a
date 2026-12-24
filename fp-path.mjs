// First-person walk-through generator for Flat 19A (flat-local metres: +X South/Balcony, +Y Up, +Z top->bottom on plan)
// Features:
//   - 5 forward-flow architectural shots (ZERO 180° dead-end turn-arounds or backtracking)
//   - Shortest-Path Quaternion Slerp + frame-rate independent exponential damping (2-stage critically damped Slerp)
//   - Natural subtle walking head-bob & lateral sway proportional to forward velocity

export const EYE = 1.54;
export const CROSSFADE_SEC = 0.6;

/**
 * 5 forward-flow shots covering the entire flat without any 180° U-turns.
 * Each waypoint:
 *   p: [x, z] in flat-local metres
 *   speed?: local walking speed m/s (default 0.72 m/s — calm Steadicam glide)
 *   look?: [tx, ty, tz] gaze cue while approaching/passing this waypoint (gentle pan <= 75°)
 *   dwell?: Array<[tx, ty, tz, seconds]> calm stop-and-look beats
 *   room?: [zh, en] room caption cue
 */
export const SHOT_SPECS = [
  {
    id: 'Shot_01_FoyerLivingBalcony',
    zh: '玄關 · 客飯廳 · 南向露台',
    en: 'Foyer, Entry Cabinet, Living & South Balcony',
    fov: 70,
    speed: 0.65,
    lambdaPos: 2.2,
    lambdaRot: 1.6,
    maxDegPerSec: 30,
    waypoints: [
      { p: [0.66, 0.78], room: ['玄關', 'Entrance Foyer'], look: [4.20, 1.38, 1.18], dwell: [[4.20, 1.38, 1.18, 1.6]] },
      { p: [1.75, 1.18], look: [3.25, 1.42, 0.46] },
      { p: [2.58, 1.54], room: ['多功能玄關展示櫃', 'Custom Entry Cabinet'], look: [3.15, 1.42, 0.38], dwell: [[3.15, 1.42, 0.38, 2.6]] },
      { p: [3.85, 1.58], room: ['客飯廳', 'Living & Dining Hall'], look: [6.40, 1.24, 1.42] },
      { p: [5.25, 1.54], look: [6.80, 1.18, 1.62], dwell: [[6.60, 1.14, 1.90, 1.8]] },
      { p: [6.70, 1.56], look: [8.80, 1.30, 1.52] },
      { p: [8.18, 1.56], room: ['南向露台', 'South Balcony'], look: [9.60, 1.26, 1.46], dwell: [[9.60, 1.24, 1.32, 2.2], [9.45, 1.22, 2.00, 1.8]] },
    ],
  },
  {
    id: 'Shot_02_Kitchen',
    zh: '明火L形梗廚',
    en: 'Enclosed Kitchen',
    fov: 68,
    speed: 0.52,
    lambdaPos: 2.2,
    lambdaRot: 1.6,
    maxDegPerSec: 28,
    waypoints: [
      { p: [1.48, 0.98], room: ['梗廚', 'Enclosed Kitchen'], look: [1.22, 1.16, 3.65], dwell: [[1.22, 1.16, 3.65, 1.2]] },
      { p: [1.45, 1.72], look: [1.05, 1.12, 3.85] },
      { p: [1.36, 2.58], look: [0.82, 1.06, 4.10], dwell: [[0.65, 1.04, 3.55, 2.0], [1.02, 1.08, 4.25, 2.2]] },
    ],
  },
  {
    id: 'Shot_03_Bathroom',
    zh: '浴室套間',
    en: 'Bathroom Suite',
    fov: 68,
    speed: 0.50,
    lambdaPos: 2.2,
    lambdaRot: 1.6,
    maxDegPerSec: 28,
    waypoints: [
      { p: [4.60, 2.68], room: ['浴室', 'Bathroom Suite'], look: [3.95, 1.22, 3.55], dwell: [[3.85, 1.22, 3.55, 1.0]] },
      { p: [4.25, 3.30], look: [2.95, 1.16, 3.85] },
      { p: [3.46, 3.44], look: [2.55, 1.15, 3.90], dwell: [[3.00, 1.14, 4.25, 1.8], [2.15, 1.18, 3.35, 2.2]] },
    ],
  },
  {
    id: 'Shot_04_KidRoom',
    zh: '兒童房 · 高架床與書枱',
    en: "Kid's Room · Loft Bed & Study Desk",
    fov: 70,
    speed: 0.52,
    lambdaPos: 2.2,
    lambdaRot: 1.6,
    maxDegPerSec: 28,
    waypoints: [
      { p: [4.66, 3.28], room: ['兒童房', "Kid's Room"], look: [6.75, 1.26, 3.62], dwell: [[6.75, 1.26, 3.62, 1.4]] },
      { p: [5.40, 3.36], look: [6.65, 1.26, 3.92] },
      { p: [6.08, 3.44], look: [6.35, 1.32, 4.52], dwell: [[6.18, 1.36, 4.78, 2.8]] },
    ],
  },
  {
    id: 'Shot_05_MasterBedroom',
    zh: '主人睡房',
    en: 'Master Bedroom',
    fov: 70,
    speed: 0.55,
    lambdaPos: 2.2,
    lambdaRot: 1.6,
    maxDegPerSec: 28,
    waypoints: [
      { p: [4.62, 3.94], room: ['主人房', 'Master Bedroom'], look: [5.35, 1.18, 6.20], dwell: [[5.35, 1.18, 6.20, 1.2]] },
      { p: [4.68, 4.92], look: [5.68, 1.10, 6.08] },
      { p: [4.78, 5.82], look: [5.45, 1.08, 6.50], dwell: [[5.85, 1.06, 6.05, 2.2]] },
      { p: [4.82, 6.42], look: [4.42, 1.12, 7.18], dwell: [[4.42, 1.12, 7.18, 2.0], [3.95, 1.22, 6.72, 2.4]] },
    ],
  },
];

// ============================================================================
// Quaternion & Shortest-Path Exponential Slerp Damping Math
// Convention: Three.js camera local -Z forward, +Y up, +X right -> [x, y, z, w]
// ============================================================================
function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function quatNormalize(q) {
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

export function quatDot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

/**
 * Roll-free unit quaternion orienting camera (-Z forward, +Y up) from pos toward target.
 */
export function quatLookAt(pos, target) {
  // Camera local +Z points away from target
  const zAxis = normalize3([pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]]);
  const worldUp = [0, 1, 0];
  const xAxis = normalize3(cross3(worldUp, zAxis));
  const yAxis = cross3(zAxis, xAxis);

  // Rotation matrix columns: X=xAxis, Y=yAxis, Z=zAxis
  const m00 = xAxis[0], m01 = yAxis[0], m02 = zAxis[0];
  const m10 = xAxis[1], m11 = yAxis[1], m12 = zAxis[1];
  const m20 = xAxis[2], m21 = yAxis[2], m22 = zAxis[2];
  const tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) {
    const s = 0.5 / Math.sqrt(tr + 1.0);
    w = 0.25 / s;
    x = (m21 - m12) * s;
    y = (m02 - m20) * s;
    z = (m10 - m01) * s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m00 - m11 - m22);
    w = (m21 - m12) / s;
    x = 0.25 * s;
    y = (m01 + m10) / s;
    z = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m11 - m00 - m22);
    w = (m02 - m20) / s;
    x = (m01 + m10) / s;
    y = 0.25 * s;
    z = (m12 + m21) / s;
  } else {
    const s = 2.0 * Math.sqrt(1.0 + m22 - m00 - m11);
    w = (m10 - m01) / s;
    x = (m02 + m20) / s;
    y = (m12 + m21) / s;
    z = 0.25 * s;
  }
  return quatNormalize([x, y, z, w]);
}

/**
 * Shortest-Path Spherical Linear Interpolation (Slerp) between unit quaternions a and b.
 * Always aligns hemispheres (dot < 0 => negate b) so rotations never snap the long way around.
 */
export function quatSlerpShortest(a, b, t) {
  let bx = b[0], by = b[1], bz = b[2], bw = b[3];
  let dot = quatDot(a, b);
  if (dot < 0.0) {
    dot = -dot;
    bx = -bx; by = -by; bz = -bz; bw = -bw;
  }
  if (dot > 0.9995) {
    return quatNormalize([
      a[0] + (bx - a[0]) * t,
      a[1] + (by - a[1]) * t,
      a[2] + (bz - a[2]) * t,
      a[3] + (bw - a[3]) * t,
    ]);
  }
  const theta0 = Math.acos(Math.min(1, Math.max(-1, dot)));
  const sinTheta0 = Math.sin(theta0);
  const s0 = Math.sin((1.0 - t) * theta0) / sinTheta0;
  const s1 = Math.sin(t * theta0) / sinTheta0;
  return quatNormalize([
    a[0] * s0 + bx * s1,
    a[1] * s0 + by * s1,
    a[2] * s0 + bz * s1,
    a[3] * s0 + bw * s1,
  ]);
}

/**
 * Frame-rate independent exponential Slerp damping step:
 *   alpha = 1 - exp(-lambda * dt)
 * Optionally caps peak angular speed (deg/s) along the shortest quaternion arc.
 */
export function slerpDamp(qCurrent, qTarget, lambda, dt, maxDegPerSec = 0) {
  let alpha = 1.0 - Math.exp(-lambda * dt);
  if (maxDegPerSec > 0) {
    const ang = quatAngleDeg(qCurrent, qTarget);
    if (ang > 1e-4) {
      const maxAlpha = (maxDegPerSec * dt) / ang;
      if (alpha > maxAlpha) alpha = maxAlpha;
    }
  }
  return quatSlerpShortest(qCurrent, qTarget, alpha);
}

/**
 * Camera forward direction (-Z rotated by unit quaternion q).
 */
export function quatForward(q) {
  const [x, y, z, w] = q;
  return normalize3([
    -2 * (x * z + w * y),
    -2 * (y * z - w * x),
    -(1 - 2 * (x * x + y * y)),
  ]);
}

/**
 * Camera right direction (+X rotated by unit quaternion q).
 */
function quatRight(q) {
  const [x, y, z, w] = q;
  return normalize3([
    1 - 2 * (y * y + z * z),
    2 * (x * y + w * z),
    2 * (x * z - w * y),
  ]);
}

function quatAngleDeg(a, b) {
  const d = Math.min(1, Math.abs(quatDot(a, b)));
  return (2 * Math.acos(d) * 180) / Math.PI;
}

// ============================================================================
// Spline & Shot Trajectory Builder
// ============================================================================
function catmull2(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map(
    (k) =>
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
  );
}

function buildSingleShot(spec, simFps = 120) {
  const wps = spec.waypoints;
  const pts = wps.map((w) => w.p);
  const poly = [];
  const idxAtWp = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    idxAtWp.push(poly.length);
    for (let k = 0; k < 48; k++) poly.push(catmull2(p0, p1, p2, p3, k / 48));
  }
  idxAtWp.push(poly.length);
  poly.push(pts[pts.length - 1]);

  const cum = [0];
  for (let i = 1; i < poly.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  }
  const totalDist = cum[cum.length - 1];
  const sWp = idxAtWp.map((i) => cum[i]);

  const posAt = (sv) => {
    const sc = Math.min(totalDist, Math.max(0, sv));
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (cum[m] <= sc) lo = m;
      else hi = m;
    }
    const f = (sc - cum[lo]) / Math.max(1e-9, cum[hi] - cum[lo]);
    return [
      poly[lo][0] + (poly[hi][0] - poly[lo][0]) * f,
      poly[lo][1] + (poly[hi][1] - poly[lo][1]) * f,
    ];
  };

  // Build desired arc-length & gaze schedule
  const dt = 1 / simFps;
  const baseSpeed = spec.speed || 0.58;
  const sDesired = [];
  const gazeDesired = [];
  const rooms = [];
  let s = 0;

  for (let i = 0; i < wps.length; i++) {
    const w = wps[i];
    const sTarget = sWp[i];
    const segSpeed = w.speed || baseSpeed;
    while (s < sTarget - 1e-6) {
      s = Math.min(sTarget, s + segSpeed * dt);
      sDesired.push(s);
      gazeDesired.push(w.look || null);
    }
    if (w.room) {
      rooms.push({ t: sDesired.length * dt, zh: w.room[0], en: w.room[1] });
    }
    if (w.dwell) {
      for (const d of w.dwell) {
        const n = Math.round(d[3] * simFps);
        for (let k = 0; k < n; k++) {
          sDesired.push(s);
          gazeDesired.push([d[0], d[1], d[2]]);
        }
      }
    }
  }
  // Smooth settling tail so exponential Slerp & position damping finish calmly
  const tailSteps = Math.round(1.1 * simFps);
  const lastGaze = gazeDesired[gazeDesired.length - 1];
  for (let k = 0; k < tailSteps; k++) {
    sDesired.push(totalDist);
    gazeDesired.push(lastGaze);
  }

  // Frame-rate independent 2-stage critically damped exponential smoothing on arc-length `s`
  const N = sDesired.length;
  const alphaPos = 1.0 - Math.exp(-(spec.lambdaPos || 2.2) * dt);
  const sMid = new Array(N);
  const sSmooth = new Array(N);
  sMid[0] = sSmooth[0] = sDesired[0];
  for (let i = 1; i < N; i++) {
    sMid[i] = sMid[i - 1] + (sDesired[i] - sMid[i - 1]) * alphaPos;
    sSmooth[i] = sSmooth[i - 1] + (sMid[i] - sSmooth[i - 1]) * alphaPos;
  }

  // Frame-rate independent 2-stage Shortest-Path Exponential Slerp Damping on orientation
  const lambdaRot = spec.lambdaRot || 1.6;
  const maxRate = spec.maxDegPerSec || 30;
  const qTargetAt = (i) => {
    const p = posAt(sSmooth[i]);
    const g = gazeDesired[i];
    let tx, ty, tz;
    if (g) {
      [tx, ty, tz] = g;
    } else {
      const ahead = posAt(Math.min(totalDist, sSmooth[i] + 1.6));
      tx = ahead[0];
      ty = 1.32;
      tz = ahead[1];
    }
    return quatLookAt([p[0], EYE, p[1]], [tx, ty, tz]);
  };

  const qMid = new Array(N);
  const qSmooth = new Array(N);
  qMid[0] = qSmooth[0] = qTargetAt(0);
  let maxDegPerSec = 0;
  for (let i = 1; i < N; i++) {
    const qt = qTargetAt(i);
    qMid[i] = slerpDamp(qMid[i - 1], qt, lambdaRot * 1.15, dt, maxRate * 1.15);
    qSmooth[i] = slerpDamp(qSmooth[i - 1], qMid[i], lambdaRot, dt, maxRate);
    const degSec = quatAngleDeg(qSmooth[i - 1], qSmooth[i]) / dt;
    if (degSec > maxDegPerSec) maxDegPerSec = degSec;
  }

  const duration = N * dt;

  function sample(t) {
    const f = Math.min(N - 1.0001, Math.max(0, t * simFps));
    const i0 = Math.floor(f);
    const fr = f - i0;
    const sv = sSmooth[i0] + (sSmooth[i0 + 1] - sSmooth[i0]) * fr;
    const q = quatSlerpShortest(qSmooth[i0], qSmooth[i0 + 1], fr);
    const p = posAt(sv);

    // Subtle human walking head-bob & lateral sway proportional to walking speed
    const svNext = sSmooth[Math.min(N - 1, i0 + 2)];
    const svPrev = sSmooth[Math.max(0, i0 - 1)];
    const speed = Math.max(0, (svNext - svPrev) / (3 * dt));
    const amp = Math.min(1, speed / baseSpeed);
    const stride = (sv / 0.72) * Math.PI * 2;
    const bobY = Math.sin(stride) * 0.009 * amp;
    const sway = Math.sin(stride * 0.5) * 0.006 * amp;
    const right = quatRight(q);
    const pos = [p[0] + right[0] * sway, EYE + bobY, p[1] + right[2] * sway];
    const fwd = quatForward(q);
    const target = [pos[0] + fwd[0] * 3.0, pos[1] + fwd[1] * 3.0, pos[2] + fwd[2] * 3.0];
    return { pos, target, quat: q, speed, fov: spec.fov || 70 };
  }

  return {
    id: spec.id,
    zh: spec.zh,
    en: spec.en,
    fov: spec.fov || 70,
    duration,
    rooms,
    maxDegPerSec: Number(maxDegPerSec.toFixed(1)),
    sample,
  };
}

export function buildShots(simFps = 120) {
  return SHOT_SPECS.map((spec) => buildSingleShot(spec, simFps));
}

/**
 * Stitched multi-shot timeline (backward-compatible API + shots array for Blender Camera Markers & ffmpeg crossfades).
 */
export function buildPath(simFps = 120) {
  const shots = buildShots(simFps);
  const rooms = [];
  let cursor = 0;
  const segments = shots.map((sh) => {
    const start = cursor;
    const end = start + sh.duration;
    for (const r of sh.rooms) {
      rooms.push({ t: start + r.t, zh: r.zh, en: r.en, shotId: sh.id });
    }
    cursor = end;
    return { ...sh, start, end };
  });
  const duration = cursor;

  function sample(t) {
    const tc = Math.min(duration - 1e-4, Math.max(0, t));
    for (const seg of segments) {
      if (tc < seg.end || seg === segments[segments.length - 1]) {
        return { ...seg.sample(tc - seg.start), shotId: seg.id };
      }
    }
    return { ...segments[0].sample(0), shotId: segments[0].id };
  }

  return { duration, sample, rooms, shots: segments, crossfadeSec: CROSSFADE_SEC };
}
