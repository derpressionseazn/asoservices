// Level 4: a classic casino poker table.

import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { TABLE, BOARD_Z } from './layout.js';
import { kit, oval, ring, slots } from './venue.js';

export function buildCasinoTable() {
  const { group, add } = kit();
  const { rx, rz } = TABLE;
  const felt = canvasTexture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#12704a';
    c.fillRect(0, 0, w, h);
    let seed = 52;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      c.fillRect(rng() * w, rng() * h, 2, 2);
    }
    // The betting line.
    c.strokeStyle = '#d9b45a';
    c.lineWidth = 6;
    c.beginPath(); c.arc(w / 2, h / 2, w * 0.4, 0, 7); c.stroke();
  });
  oval(add, rx, rz, 0.3, 0, toon(0x4a2414), new THREE.MeshBasicMaterial({ map: felt }));
  // Padded leather rail and a mahogany edge.
  ring(add, rx + 0.14, rz + 0.14, 0.17, -0.03, new THREE.MeshPhongMaterial({ color: 0x17120f, shininess: 40 }), 0.8);
  ring(add, rx + 0.3, rz + 0.3, 0.07, -0.14, toon(0x6b2f17));
  ring(add, rx - 0.03, rz - 0.03, 0.025, 0.005, new THREE.MeshPhongMaterial({ color: 0xc89b3c, shininess: 100 }));
  slots(add, 0x06331d, 0.35);
  add(new THREE.CylinderGeometry(0.6, 0.8, 1.6, 20), toon(0x3a1a0e), 0, -1.1, 0);
  add(new THREE.CylinderGeometry(1.7, 1.8, 0.16, 28), toon(0x3a1a0e), 0, -1.82, 0);
  // Dealer's chip tray at the far end.
  add(new THREE.BoxGeometry(1.5, 0.05, 0.34), toon(0x2b2b30), 0, 0.02, BOARD_Z - 1.75);
  [0xe5483c, 0x2f80ed, 0x22a86b, 0x1d1d22, 0xffd23f].forEach((color, i) => {
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 16), toon(color), -0.56 + i * 0.28, 0.09, BOARD_Z - 1.75);
  });
  return group;
}

function sign() {
  return canvasTexture(1024, 300, (c, w, h) => {
    c.fillStyle = '#2a0d14';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9b45a';
    c.lineWidth = 10;
    c.strokeRect(16, 16, w - 32, h - 32);
    for (let x = 48; x < w - 30; x += 46) {
      for (const y of [44, h - 44]) { c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    }
    c.fillStyle = '#f6d67a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 116px Georgia, "Times New Roman", serif';
    c.fillText('♠ CASINO ♦', w / 2, h / 2 + 4, w - 90);
  });
}

export function buildCasino() {
  const { group, add, box } = kit();
  const carpet = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#5a1424';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8d3040';
    c.lineWidth = 8;
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]]) {
      c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x + 70, y); c.lineTo(x, y + 70); c.lineTo(x - 70, y); c.closePath(); c.stroke();
      c.fillStyle = '#c89b3c'; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    }
  });
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping;
  carpet.repeat.set(12, 12);
  add(new THREE.PlaneGeometry(36, 36), new THREE.MeshBasicMaterial({ map: carpet }), 0, -1.9, 0).rotation.x = -Math.PI / 2;

  add(new THREE.PlaneGeometry(26, 8), flat(0x3b0f1c), 0, 2.1, -7.4);
  // Velvet drapes with a gold rod.
  for (let x = -6.2; x <= 6.2; x += 0.55) {
    if (Math.abs(x) < 2.6) continue;
    add(new THREE.CylinderGeometry(0.3, 0.34, 5, 10), toon(Math.round(x / 0.55) % 2 ? 0x8a1f32 : 0x6e1728), x, 0.6, -7.3);
  }
  box(13, 0.12, 0.12, 0xc89b3c, 0, 3.15, -6.95);
  add(new THREE.PlaneGeometry(4.6, 1.35), new THREE.MeshBasicMaterial({ map: sign() }), 0, 2.15, -7.2);

  // Slot machines either side.
  for (const side of [-1, 1]) {
    for (const [i, color] of [0xc8313c, 0x2f55b0].entries()) {
      const x = side * (2.3 + i * 1.15);
      box(0.9, 2.0, 0.7, color, x, -0.9, -6.8);
      box(0.72, 0.5, 0.05, 0xfff6df, x, -0.35, -6.43);
      for (let r = -1; r <= 1; r++) box(0.16, 0.26, 0.02, [0xe5483c, 0xffd23f, 0x22a86b][(r + 1 + i) % 3], x + r * 0.22, -0.35, -6.4);
      add(new THREE.SphereGeometry(0.14, 12, 8), flat(0xffd23f), x, 0.24, -6.8);
      box(0.06, 0.6, 0.06, 0xd9dde2, x + side * 0.52, -0.3, -6.7);
      add(new THREE.SphereGeometry(0.1, 10, 8), toon(0xe5483c), x + side * 0.52, 0.04, -6.7);
    }
  }
  // Velvet rope.
  for (const x of [-4.2, -1.4, 1.4, 4.2]) {
    add(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 10), toon(0xc89b3c), x, -1.35, -5.7);
    add(new THREE.SphereGeometry(0.11, 10, 8), toon(0xc89b3c), x, -0.76, -5.7);
  }
  for (const x of [-2.8, 0, 2.8]) add(new THREE.TorusGeometry(1.4, 0.05, 8, 24, Math.PI * 0.5), toon(0x9b1b30), x, 0.14, -5.7).rotation.z = -Math.PI * 0.75;
  return group;
}
