// Bits shared by the boat and the casino.

import * as THREE from 'three';
import { toon, flat } from './materials.js';
import { BOARD_Z, boardX } from './layout.js';

export function kit() {
  const group = new THREE.Group();
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const box = (w, h, d, color, x, y, z) => add(new THREE.BoxGeometry(w, h, d), toon(color), x, y, z);
  return { group, add, box };
}

/** A flat-topped oval. */
export function oval(add, rx, rz, height, y, side, top = side) {
  const mesh = add(new THREE.CylinderGeometry(1, 1, height, 64), [side, top, side], 0, y - height / 2, 0);
  mesh.scale.set(rx, 1, rz);
  return mesh;
}

/** A ring lying flat around the oval. */
export function ring(add, rx, rz, tube, y, material, tall = 1) {
  const mesh = add(new THREE.TorusGeometry(1, tube / rx, 10, 96), material, 0, y, 0);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(rx, rz, tall * rx);
  return mesh;
}

/** Faint outlines where the shared cards go. */
export function slots(add, color, opacity) {
  const material = flat(color);
  material.transparent = true;
  material.opacity = opacity;
  for (let i = 0; i < 5; i++) {
    add(new THREE.PlaneGeometry(0.8, 1.12), material, boardX(i), 0.006, BOARD_Z).rotation.x = -Math.PI / 2;
  }
}
