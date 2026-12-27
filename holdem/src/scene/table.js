import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { TABLE, BOARD_Z, boardX } from './layout.js';
import { skylineTexture } from './skyline.js';

export const WINDOWS = [-2.75, 0, 2.75];

const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Planks with grain and, optionally, staggered joints. Boards run up the canvas. */
export function woodTexture(size, boards, { base, spread, grain, gap, joints }) {
  return canvasTexture(size, size, (c) => {
    const rng = rand(boards * 7919);
    const w = size / boards;
    for (let i = 0; i < boards; i++) {
      const cuts = joints ? [0, (0.2 + rng() * 0.6) * size, size] : [0, size];
      for (let j = 0; j < cuts.length - 1; j++) {
        const [y0, y1] = [cuts[j], cuts[j + 1]];
        const l = base[2] + (rng() - 0.5) * spread;
        c.save();
        c.beginPath();
        c.rect(i * w, y0, w, y1 - y0);
        c.clip();
        c.fillStyle = `hsl(${base[0]} ${base[1]}% ${l}%)`;
        c.fillRect(i * w, y0, w, y1 - y0);
        for (let g = 0; g < 9; g++) {
          const x = i * w + rng() * w;
          const bend = (rng() - 0.5) * w * 0.35;
          c.strokeStyle = `hsl(${base[0] - 3} ${base[1]}% ${l - grain * (0.4 + rng() * 0.6)}%)`;
          c.globalAlpha = 0.55;
          c.lineWidth = 0.8 + rng() * 2;
          c.beginPath();
          c.moveTo(x, y0);
          c.bezierCurveTo(x + bend, y0 + (y1 - y0) * 0.33, x - bend, y0 + (y1 - y0) * 0.66, x, y1);
          c.stroke();
        }
        c.restore();
        c.fillStyle = gap;
        c.fillRect(i * w, y0, w, 2.5);
      }
      c.fillStyle = gap;
      c.fillRect(i * w, 0, 2.5, size);
    }
  });
}

function ellipseSlab(rx, rz, height, y, side, top = side) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, height, 64), [side, top, side]);
  mesh.scale.set(rx, 1, rz);
  mesh.position.y = y - height / 2;
  return mesh;
}

/** A plain brown wooden kitchen table. */
export function buildTable() {
  const group = new THREE.Group();
  const { rx, rz } = TABLE;

  const top = woodTexture(1024, 7, { base: [24, 48, 31], spread: 5, grain: 9, gap: '#3a2010' });
  // The end cap maps the canvas sideways, so turn it to run boards lengthwise.
  top.center.set(0.5, 0.5);
  top.rotation = Math.PI / 2;
  group.add(ellipseSlab(rx, rz, 0.3, 0, toon(0x5a3219), new THREE.MeshBasicMaterial({ map: top })));

  const edge = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 72), toon(0x8a5530));
  edge.rotation.x = -Math.PI / 2;
  edge.scale.set(rx - 0.05, rz - 0.05, 1.4);
  group.add(edge);

  // Where the shared cards go: a slightly darker, worn patch of table.
  const slotMaterial = new THREE.MeshBasicMaterial({ color: 0x2a1408, transparent: true, opacity: 0.28 });
  for (let i = 0; i < 5; i++) {
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.12), slotMaterial);
    slot.rotation.x = -Math.PI / 2;
    slot.position.set(boardX(i), 0.006, BOARD_Z);
    group.add(slot);
  }

  for (const [x, z] of [[-1.6, -2], [1.6, -2], [-1.6, 2], [1.6, 2]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 1.6, 10), toon(0x4e2b15));
    leg.position.set(x, -1.1, z);
    group.add(leg);
  }
  return group;
}

/** Tier 1 setting: a cheerful kitchen. Cheap boxes and a few canvas textures. */
export function buildKitchen() {
  const group = new THREE.Group();

  const planks = woodTexture(1024, 8, { base: [32, 46, 69], spread: 7, grain: 9, gap: '#a27c50', joints: true });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  planks.repeat.set(5, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshBasicMaterial({ map: planks }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.9;
  group.add(floor);

  const tiles = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#8ed8f0';
    c.fillRect(3, 3, w - 6, h - 6);
  });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
  tiles.repeat.set(20, 6);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 8), new THREE.MeshBasicMaterial({ map: tiles }));
  wall.position.set(0, 2.1, -7.4);
  group.add(wall);

  const box = (w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color));
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };

  // Three tall windows share one panorama.
  const view = skylineTexture();
  WINDOWS.forEach((x, i) => {
    const pane = view.clone();
    pane.repeat.set(1 / 3, 1);
    pane.offset.set(i / 3, 0);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.3), new THREE.MeshBasicMaterial({ map: pane }));
    glass.position.set(x, 1.55, -7.3);
    group.add(glass);
    for (const dx of [-1.3, 0, 1.3]) box(dx ? 0.14 : 0.06, 3.5, 0.08, 0xffffff, x + dx, 1.55, -7.26);
    for (const y of [-0.12, 2.35, 3.24]) box(2.74, y === 2.35 ? 0.06 : 0.14, 0.08, 0xffffff, x, y, -7.26);
  });

  // Counter below the windows: Nigel's favourite shelf.
  box(9, 1.6, 1.1, 0xffc857, 0, -1.1, -6.7);
  box(9.2, 0.18, 1.25, 0xf4f1ea, 0, -0.21, -6.68);
  for (let x = -3.6; x <= 3.6; x += 1.8) box(0.5, 0.1, 0.06, 0x8a5a2b, x, -0.55, -6.12);

  // Fridge, kettle, fruit bowl.
  box(1.7, 4.2, 1.2, 0xff7aa2, -5.6, 0.2, -6.5);
  box(0.1, 1.0, 0.12, 0xffffff, -4.95, 0.9, -5.85);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), toon(0xff5a4d));
  kettle.position.set(3.95, 0.2, -6.6);
  group.add(kettle);
  [0xff5a4d, 0xffa62b, 0xa4de3c].forEach((color, i) => {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), toon(color));
    fruit.position.set(-4.2 + i * 0.32, 0.08 + (i === 1 ? 0.13 : 0), -6.55);
    group.add(fruit);
  });
  return group;
}
