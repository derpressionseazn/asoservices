import * as THREE from 'three';
import { toon, flat } from './materials.js';

const COLORS = [0xef4c5c, 0x2f80ed, 0x22b35e, 0x2d3047, 0x8e44ec];
export const CHIP_H = 0.07;
const chipGeo = new THREE.CylinderGeometry(0.17, 0.17, CHIP_H * 0.86, 16);
const stripeGeo = new THREE.RingGeometry(0.085, 0.125, 16);
const MAX_PER_COLUMN = 8;

/** Frees a pile's per-column instance buffers once it leaves the table. */
export function disposePile(pile) {
  pile.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
}

/**
 * Stacks of coloured cylinders, centred on the origin. The count is for looks:
 * more money means more chips; the exact value is shown in the HUD. `unit`
 * shrinks big-stake tables to the same look as a 1000-chip one.
 */
export function createPile(amount, unit = 1) {
  const group = new THREE.Group();
  if (amount <= 0) return group;
  amount /= unit;
  let rest = Math.min(MAX_PER_COLUMN * 4, Math.max(1, Math.round(Math.sqrt(amount) / 1.8)));
  const tier = amount >= 1500 ? 2 : amount >= 400 ? 1 : 0;
  const used = [];
  while (rest > 0) {
    const n = Math.min(rest, used.length ? MAX_PER_COLUMN - 2 * (used.length % 2) : MAX_PER_COLUMN);
    used.push({ color: COLORS[(tier + used.length) % COLORS.length], n });
    rest -= n;
  }
  const perRow = Math.min(used.length, 2);
  used.forEach((col, ci) => {
    const x = ((ci % 2) - (perRow - 1) / 2) * 0.36;
    const z = (Math.floor(ci / 2) - (used.length > 2 ? 0.5 : 0)) * 0.36;
    // One instanced draw call per column keeps phones happy.
    const stack = new THREE.InstancedMesh(chipGeo, toon(col.color), col.n);
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < col.n; i++) stack.setMatrixAt(i, matrix.makeTranslation(x + (i % 2) * 0.012, CHIP_H * (i + 0.5), z));
    group.add(stack);
    const top = new THREE.Mesh(stripeGeo, flat(0xffffff));
    top.rotation.x = -Math.PI / 2;
    top.position.set(x + ((col.n - 1) % 2) * 0.012, CHIP_H * col.n + 0.002, z);
    group.add(top);
  });
  return group;
}
