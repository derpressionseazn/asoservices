import * as THREE from 'three';

/** Joins geometries into one, so a whole hairstyle costs a single draw call. */
export function merge(geometries) {
  const position = [];
  const normal = [];
  const index = [];
  for (const g of geometries) {
    const base = position.length / 3;
    for (const v of g.attributes.position.array) position.push(v);
    for (const v of g.attributes.normal.array) normal.push(v);
    for (const i of g.index.array) index.push(base + i);
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  out.setIndex(index);
  return out;
}

export function ball(r, [x, y, z], [sx, sy, sz] = [1, 1, 1]) {
  const g = new THREE.SphereGeometry(r, 20, 14);
  g.applyMatrix4(new THREE.Matrix4().makeScale(sx, sy, sz));
  g.computeVertexNormals();
  return g.translate(x, y, z);
}

/** A tapered strand of hair through the given points. */
export function lock(points, r0, r1 = r0 * 0.3) {
  const steps = 22;
  const sides = 8;
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, steps, 1, sides);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const center = curve.getPointAt(t);
    // Pinched at the root, fullest a third of the way down, pointed at the tip.
    const r = (r0 + (r1 - r0) * t * t) * Math.min(1, 0.55 + t * 2) * (t > 0.94 ? 0.6 : 1);
    for (let j = 0; j <= sides; j++) {
      const n = i * (sides + 1) + j;
      v.fromBufferAttribute(pos, n).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  return g;
}

/** The skull-hugging part of a hairstyle, tilted back to leave a forehead. */
export function hairCap(r, reach = 1.45, tilt = -0.55) {
  return new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, reach).rotateX(tilt);
}
