import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Shared Geometry Builders & Static Mesh Batcher.
 * - Produces true world-meter UVs on boxes (with directional wood grain along each board's longest axis).
 * - Merges static meshes by (material, castShadow, receiveShadow) to cut draw calls by ~80% for smooth 60 FPS.
 */

function normalizeForMerge(geom) {
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  for (const attr of Object.keys(g.attributes)) {
    if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
      g.deleteAttribute(attr);
    }
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

/**
 * Creates a BoxGeometry with crisp world-meter UVs on all 6 faces.
 * When `woodUV` is true, each face's longest edge aligns to U (horizontal grain axis),
 * preventing stretched or sideways wood grain on slender posts, beams, frames, and tabletops.
 */
export function createWorldUVBox(w, h, d, tileSize = 1.0, woodUV = false) {
  const geom = new THREE.BoxGeometry(w, h, d);
  const uv = geom.attributes.uv;
  // Three.js BoxGeometry face order (4 vertices per face):
  // 0: +X (width=d, height=h), 1: -X (d, h)
  // 2: +Y (width=w, height=d), 3: -Y (w, d)
  // 4: +Z (width=w, height=h), 5: -Z (w, h)
  const faceDims = [
    [d, h], [d, h],
    [w, d], [w, d],
    [w, h], [w, h],
  ];

  for (let f = 0; f < 6; f++) {
    const [fw, fh] = faceDims[f];
    const rotateGrain = woodUV && fh > fw * 1.08;
    for (let v = 0; v < 4; v++) {
      const idx = f * 4 + v;
      const u0 = uv.getX(idx);
      const v0 = uv.getY(idx);
      if (rotateGrain) {
        uv.setXY(idx, (v0 * fh) / tileSize, (u0 * fw) / tileSize);
      } else {
        uv.setXY(idx, (u0 * fw) / tileSize, (v0 * fh) / tileSize);
      }
    }
  }
  uv.needsUpdate = true;
  return geom;
}

export class MeshBatcher {
  constructor() {
    this.buckets = new Map();
  }

  _push(geom, material, cast = true, receive = true) {
    if (!material || !geom) return;
    const key = `${material.uuid}|${cast ? 1 : 0}|${receive ? 1 : 0}`;
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = { material, cast, receive, geoms: [] };
      this.buckets.set(key, bucket);
    }
    bucket.geoms.push(normalizeForMerge(geom));
    geom.dispose();
  }

  addBox(x0, x1, y0, y1, z0, z1, material, { cast = true, receive = true, tile = 1.0, woodUV = false } = {}) {
    const w = x1 - x0;
    const h = y1 - y0;
    const d = z1 - z0;
    if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return;
    const geom = createWorldUVBox(w, h, d, tile, woodUV);
    geom.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    this._push(geom, material, cast, receive);
  }

  addOrientedBox(cx, cy, cz, w, h, d, rotX, rotY, rotZ, material, { cast = true, receive = true, tile = 1.0, woodUV = false } = {}) {
    if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return;
    const geom = createWorldUVBox(w, h, d, tile, woodUV);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ));
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(m);
    this._push(geom, material, cast, receive);
  }

  addCyl(rTop, rBot, h, x, y, z, material, {
    seg = 14,
    cast = true,
    receive = true,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    scaleX = 1,
    scaleY = 1,
    scaleZ = 1,
  } = {}) {
    const geom = new THREE.CylinderGeometry(rTop, rBot, h, seg);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(scaleX, scaleY, scaleZ));
    geom.applyMatrix4(m);
    this._push(geom, material, cast, receive);
  }

  addSphere(r, x, y, z, material, {
    wSeg = 10,
    hSeg = 8,
    cast = true,
    receive = true,
    scaleX = 1,
    scaleY = 1,
    scaleZ = 1,
  } = {}) {
    const geom = new THREE.SphereGeometry(r, wSeg, hSeg);
    const m = new THREE.Matrix4();
    m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(scaleX, scaleY, scaleZ));
    geom.applyMatrix4(m);
    this._push(geom, material, cast, receive);
  }

  addTorus(r, tube, x, y, z, material, {
    rSeg = 10,
    tSeg = 18,
    arc = Math.PI * 2,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    cast = false,
    receive = true,
  } = {}) {
    const geom = new THREE.TorusGeometry(r, tube, rSeg, tSeg, arc);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(m);
    this._push(geom, material, cast, receive);
  }

  addTiledPlane(x0, x1, y0, y1, z0, z1, normalAxis, material, tileSizeM = 0.9) {
    const w = normalAxis === 'x+' || normalAxis === 'x-' ? z1 - z0 : x1 - x0;
    const h = y1 - y0;
    if (w <= 0.005 || h <= 0.005) return;
    const geom = new THREE.PlaneGeometry(w, h);
    const uv = geom.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * (w / tileSizeM), uv.getY(i) * (h / tileSizeM));
    }
    uv.needsUpdate = true;
    const m = new THREE.Matrix4();
    let rotY = 0;
    let px = (x0 + x1) * 0.5;
    let py = (y0 + y1) * 0.5;
    let pz = (z0 + z1) * 0.5;
    if (normalAxis === 'z+') {
      pz = z0;
    } else if (normalAxis === 'z-') {
      rotY = Math.PI;
      pz = z0;
    } else if (normalAxis === 'x+') {
      rotY = Math.PI / 2;
      px = x0;
    } else if (normalAxis === 'x-') {
      rotY = -Math.PI / 2;
      px = x0;
    }
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotY, 0));
    m.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(m);
    this._push(geom, material, false, true);
  }

  addFloorContactShadow(x0, x1, z0, z1, y, material) {
    const w = x1 - x0;
    const d = z1 - z0;
    if (w <= 0.01 || d <= 0.01) return;
    const geom = new THREE.PlaneGeometry(w, d);
    geom.rotateX(-Math.PI / 2);
    geom.translate((x0 + x1) * 0.5, y, (z0 + z1) * 0.5);
    this._push(geom, material, false, false);
  }

  flush(parent, namePrefix = 'Batch') {
    const meshes = [];
    let idx = 0;
    for (const bucket of this.buckets.values()) {
      if (bucket.geoms.length === 0) continue;
      const merged = bucket.geoms.length === 1
        ? bucket.geoms[0]
        : mergeGeometries(bucket.geoms, false);
      if (bucket.geoms.length > 1) {
        for (const g of bucket.geoms) g.dispose();
      }
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, bucket.material);
      mesh.castShadow = bucket.cast;
      mesh.receiveShadow = bucket.receive;
      mesh.name = `${namePrefix}_${idx++}`;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.buckets.clear();
    return meshes;
  }
}
