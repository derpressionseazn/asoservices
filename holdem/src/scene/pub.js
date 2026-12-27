// Level 2: Mrs. Murphy's Irish pub, where the game is dealt on a pool table.

import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { BOARD_Z, boardX } from './layout.js';
import { woodTexture } from './table.js';

// Felt edges. Every seat, stack and card position in layout.js falls inside.
const HALF = 2.62;
const FAR = -3.25;
const NEAR = 3.75;
const RAIL = 0.26;
const MID = (FAR + NEAR) / 2;
const LENGTH = NEAR - FAR;

function adder(group) {
  return (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
}
const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** A pool ball with its number on a white spot. */
function ball(color, number) {
  const tex = canvasTexture(128, 64, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(w / 4, h / 2, 14, 0, 7); c.fill();
    c.fillStyle = '#111';
    c.font = '900 18px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(number, w / 4, h / 2 + 1);
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshPhongMaterial({ map: tex, shininess: 90 }));
  mesh.rotation.set(-0.9, 0, 0);
  return mesh;
}

export function buildPoolTable() {
  const group = new THREE.Group();
  const add = adder(group);

  const felt = canvasTexture(512, 768, (c, w, h) => {
    c.fillStyle = '#16794a';
    c.fillRect(0, 0, w, h);
    let seed = 8;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      c.fillRect(rng() * w, rng() * h, 2, 2);
    }
    // Head string and foot spot.
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, h * 0.76); c.lineTo(w, h * 0.76); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath(); c.arc(w / 2, h * 0.24, 4, 0, 7); c.fill();
  });
  add(boxGeo(HALF * 2, 0.12, LENGTH), [null, null, new THREE.MeshBasicMaterial({ map: felt }), null, null, null].map((m) => m || toon(0x0f5c37)), 0, -0.06, MID);

  const grain = woodTexture(512, 4, { base: [12, 55, 21], spread: 4, grain: 8, gap: '#2a0e08' });
  const wood = new THREE.MeshPhongMaterial({ map: grain, shininess: 70 });
  const cushion = toon(0x0d5231);
  for (const s of [-1, 1]) {
    add(boxGeo(RAIL, 0.18, LENGTH + RAIL * 2), wood, s * (HALF + RAIL / 2), 0, MID);
    add(boxGeo(0.07, 0.09, LENGTH - 0.5), cushion, s * (HALF - 0.035), 0.035, MID);
  }
  for (const [z, inward] of [[FAR, 1], [NEAR, -1]]) {
    add(boxGeo(HALF * 2, 0.18, RAIL), wood, 0, 0, z - (inward * RAIL) / 2);
    add(boxGeo(HALF * 2 - 0.5, 0.09, 0.07), cushion, 0, 0.035, z + inward * 0.035);
  }
  // Apron and heavy turned legs.
  add(boxGeo(HALF * 2 + RAIL * 1.6, 0.45, LENGTH + RAIL * 1.6), toon(0x3a140c), 0, -0.34, MID);
  for (const x of [-2.2, 2.2]) {
    for (const z of [FAR + 0.6, NEAR - 0.6]) {
      add(new THREE.CylinderGeometry(0.28, 0.19, 1.35, 14), toon(0x4a1b10), x, -1.23, z);
      add(new THREE.SphereGeometry(0.3, 14, 10), toon(0x4a1b10), x, -0.75, z);
    }
  }

  // Six pockets with leather rims and brass caps.
  const hole = flat(0x070707);
  const leather = toon(0x2b1a12);
  const brass = new THREE.MeshPhongMaterial({ color: 0xc89b3c, shininess: 100 });
  const pockets = [[-HALF, FAR], [HALF, FAR], [-HALF, 0.25], [HALF, 0.25], [-HALF, NEAR], [HALF, NEAR]];
  for (const [x, z] of pockets) {
    add(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 20), hole, x, 0.096, z);
    add(new THREE.TorusGeometry(0.23, 0.045, 8, 22), leather, x, 0.1, z).rotation.x = Math.PI / 2;
    if (z !== 0.25) add(boxGeo(0.34, 0.2, 0.34), brass, x + Math.sign(x) * 0.2, -0.002, z + (z < 0 ? -0.2 : 0.2));
  }
  // Ivory sight diamonds.
  const ivory = flat(0xf4ead2);
  const diamond = new THREE.CircleGeometry(0.045, 4).rotateX(-Math.PI / 2);
  for (let i = 1; i < 8; i++) {
    if (i === 4) continue;
    for (const s of [-1, 1]) add(diamond, ivory, s * (HALF + RAIL / 2), 0.093, FAR + (i * LENGTH) / 8);
  }
  for (const x of [-1.31, 0, 1.31]) for (const z of [FAR - RAIL / 2, NEAR + RAIL / 2]) add(diamond, ivory, x, 0.093, z);

  for (let i = 0; i < 5; i++) {
    const slot = add(new THREE.PlaneGeometry(0.8, 1.12), new THREE.MeshBasicMaterial({ color: 0x06331d, transparent: true, opacity: 0.35 }), boardX(i), 0.006, BOARD_Z);
    slot.rotation.x = -Math.PI / 2;
  }

  // A cue and chalk resting on the right rail, and two balls waiting in pockets.
  const cueX = HALF + RAIL / 2;
  add(new THREE.CylinderGeometry(0.028, 0.055, 2.9, 10).rotateX(Math.PI / 2), toon(0xd9a86a), cueX, 0.15, -1.6);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10).rotateX(Math.PI / 2), toon(0x2f80ed), cueX, 0.15, -3.1);
  add(boxGeo(0.14, 0.12, 0.14), toon(0x3567c9), cueX, 0.15, 2.3);
  const eight = ball('#14141a', '8');
  eight.position.set(-HALF + 0.05, 0.13, FAR + 0.05);
  const three = ball('#c8313c', '3');
  three.position.set(HALF - 0.05, 0.13, FAR + 0.05);
  group.add(eight, three);
  return group;
}

function brickTexture() {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#3d2a22';
    c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 4; col++) {
        const x = col * 64 + (row % 2) * 32;
        c.fillStyle = `hsl(${10 + ((row * 7 + col * 13) % 8)} 42% ${25 + ((row * 5 + col * 11) % 9)}%)`;
        c.fillRect(x + 2, row * 32 + 2, 60, 28);
      }
    }
  });
}

function signTexture() {
  return canvasTexture(1024, 320, (c, w, h) => {
    c.fillStyle = '#0e3a25';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e3b23c';
    c.lineWidth = 14;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.lineWidth = 4;
    c.strokeRect(36, 36, w - 72, h - 72);
    c.fillStyle = '#f6d67a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'italic 900 136px Georgia, "Times New Roman", serif';
    c.fillText('Mrs. Murphy’s', w / 2, 132, w - 100);
    c.font = '700 52px Georgia, "Times New Roman", serif';
    c.fillText('☘  IRISH PUB  ☘', w / 2, 240, w - 100);
  });
}

export function buildPub() {
  const group = new THREE.Group();
  const add = adder(group);
  const box = (w, h, d, color, x, y, z) => add(boxGeo(w, h, d), toon(color), x, y, z);

  const planks = woodTexture(1024, 10, { base: [20, 45, 23], spread: 7, grain: 7, gap: '#1c0e06', joints: true });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  planks.repeat.set(5, 5);
  add(new THREE.PlaneGeometry(36, 36), new THREE.MeshBasicMaterial({ map: planks }), 0, -1.9, 0).rotation.x = -Math.PI / 2;

  const bricks = brickTexture();
  bricks.wrapS = bricks.wrapT = THREE.RepeatWrapping;
  bricks.repeat.set(11, 3.4);
  add(new THREE.PlaneGeometry(26, 8), new THREE.MeshBasicMaterial({ map: bricks }), 0, 2.1, -7.4);

  add(new THREE.PlaneGeometry(4.5, 1.42), new THREE.MeshBasicMaterial({ map: signTexture() }), 0, 2.15, -7.25);

  // Back shelves of bottles either side of the sign.
  const bottle = new THREE.CylinderGeometry(0.11, 0.12, 0.46, 10);
  const neck = new THREE.CylinderGeometry(0.04, 0.05, 0.2, 8);
  const glass = [0x2f7d4f, 0xb5772a, 0x8a2f2f, 0xd9c48a, 0x3b5f8f];
  for (const side of [-1, 1]) {
    for (const [row, y] of [0.55, 1.35, 2.15].entries()) {
      box(1.55, 0.08, 0.4, 0x4a2414, side * 3.2, y, -7.18);
      for (let i = 0; i < 5; i++) {
        const color = toon(glass[(i + row * 2 + (side > 0 ? 1 : 0)) % glass.length]);
        const x = side * 3.2 - 0.6 + i * 0.3;
        add(bottle, color, x, y + 0.27, -7.15);
        add(neck, color, x, y + 0.6, -7.15);
      }
    }
  }

  // The bar: dark panels, polished top, brass foot rail and taps.
  box(9, 1.6, 1.0, 0x4a2414, 0, -1.1, -6.55);
  box(9.3, 0.18, 1.2, 0x7a3b1c, 0, -0.21, -6.5);
  for (let x = -3.6; x <= 3.6; x += 1.44) box(1.1, 1.0, 0.06, 0x5c2f19, x, -1.05, -6.02);
  add(new THREE.CylinderGeometry(0.06, 0.06, 9, 8).rotateZ(Math.PI / 2), toon(0xc89b3c), 0, -1.6, -5.85);
  [-0.35, 0, 0.35].forEach((x, i) => {
    box(0.09, 0.42, 0.09, 0xd9dde2, x, 0.08, -6.3);
    box(0.13, 0.22, 0.13, [0x111111, 0x1f7a4d, 0xb3263a][i], x, 0.38, -6.3);
  });
  for (const x of [1.5, 2.0]) {
    add(new THREE.CylinderGeometry(0.17, 0.14, 0.42, 14), toon(0x1d0f08), x, 0.09, -6.3);
    add(new THREE.CylinderGeometry(0.175, 0.17, 0.1, 14), toon(0xf3e3c0), x, 0.35, -6.3);
  }

  // Dartboard.
  [[0.62, 0x111111], [0.5, 0xf4ead2], [0.38, 0x1f7a4d], [0.27, 0xf4ead2], [0.15, 0xb3263a], [0.06, 0x1f7a4d]].forEach(([r, color], i) => {
    add(new THREE.CircleGeometry(r, 24), flat(color), -4.75, 1.6, -7.3 + i * 0.008);
  });

  // Two low green lamps.
  for (const x of [-2.6, 2.6]) {
    add(new THREE.ConeGeometry(0.42, 0.34, 18, 1, true), new THREE.MeshToonMaterial({ color: 0x1f7a4d, side: THREE.DoubleSide }), x, 3.0, -6.2);
    add(new THREE.SphereGeometry(0.13, 12, 8), flat(0xffe9a8), x, 2.88, -6.2);
    box(0.03, 1.4, 0.03, 0x151515, x, 3.85, -6.2);
  }
  return group;
}
