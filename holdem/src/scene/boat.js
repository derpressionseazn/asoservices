// Level 3: on deck in Lake Michigan, with Navy Pier across the water.

import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { TABLE } from './layout.js';
import { woodTexture } from './table.js';
import { kit, oval, ring, slots } from './venue.js';

export function buildBoatTable() {
  const { group, add } = kit();
  const { rx, rz } = TABLE;
  const teak = woodTexture(1024, 11, { base: [14, 58, 27], spread: 6, grain: 8, gap: '#230f08' });
  teak.center.set(0.5, 0.5);
  teak.rotation = Math.PI / 2;
  oval(add, rx, rz, 0.3, 0, toon(0x1d2f5c), new THREE.MeshBasicMaterial({ map: teak }));
  const brass = new THREE.MeshPhongMaterial({ color: 0xd0a64a, shininess: 100 });
  ring(add, rx, rz, 0.08, 0, brass);
  ring(add, rx, rz, 0.03, -0.3, brass);
  slots(add, 0x2a1408, 0.28);
  add(new THREE.CylinderGeometry(0.34, 0.5, 1.7, 18), toon(0xd9dde2), 0, -1.1, 0);
  add(new THREE.CylinderGeometry(1.1, 1.2, 0.14, 24), toon(0xd9dde2), 0, -1.85, 0);
  return group;
}

/** Sunset, the lake, and Navy Pier with its wheel. */
function pierTexture() {
  return canvasTexture(2048, 640, (c, w, h) => {
    let seed = 1916;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const rect = (color, x, y, rw, rh) => { c.fillStyle = color; c.fillRect(x, y, rw, rh); };
    const dot = (color, x, y, r) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const SHORE = 450;
    const sky = c.createLinearGradient(0, 0, 0, SHORE);
    sky.addColorStop(0, '#2c4488');
    sky.addColorStop(0.6, '#b0719c');
    sky.addColorStop(1, '#ffb476');
    rect(sky, 0, 0, w, SHORE);
    dot('#ffe2a0', 560, 250, 54);
    // The city behind, hazy.
    for (let x = 0; x < w; x += 36 + rng() * 30) {
      const top = 220 + rng() * 170 - (x > 420 && x < 900 ? 60 : 0);
      rect('#5b4b80', x, top, 30 + rng() * 34, SHORE - top);
      for (let i = 0; i < 9; i++) rect('#ffd87399', x + 4 + rng() * 22, top + 10 + rng() * (SHORE - top - 20), 4, 5);
    }
    // The pier: headhouse towers, the long shed and the white tent roofs.
    rect('#3a2b4f', 380, SHORE - 16, 1320, 34);
    rect('#a5473c', 520, 350, 420, 84);
    for (let x = 540; x < 920; x += 34) rect('#ffd873', x, 374, 16, 30);
    for (const x of [500, 560]) {
      rect('#b85245', x, 292, 40, 142);
      c.fillStyle = '#5a2f3d';
      c.beginPath(); c.moveTo(x - 6, 294); c.lineTo(x + 20, 252); c.lineTo(x + 46, 294); c.fill();
    }
    for (let x = 700; x < 940; x += 60) {
      c.fillStyle = '#f6f0ea';
      c.beginPath(); c.moveTo(x, 352); c.quadraticCurveTo(x + 26, 340, x + 30, 306); c.quadraticCurveTo(x + 34, 340, x + 60, 352); c.fill();
    }
    // The Ferris wheel.
    const [fx, fy, fr] = [1180, 250, 165];
    c.strokeStyle = '#d8d0e0'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(fx - 90, SHORE); c.lineTo(fx, fy); c.lineTo(fx + 90, SHORE); c.stroke();
    c.strokeStyle = '#fff3c4';
    for (const [r, lw] of [[fr, 8], [fr - 18, 3]]) { c.lineWidth = lw; c.beginPath(); c.arc(fx, fy, r, 0, 7); c.stroke(); }
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const [x, y] = [fx + Math.cos(a) * fr, fy + Math.sin(a) * fr];
      c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy); c.lineTo(x, y); c.stroke();
      dot(i % 2 ? '#ff5a4d' : '#5cc4ff', x, y + 6, 11);
    }
    dot('#fff3c4', fx, fy, 16);
    // Swing ride and the pier's lamps.
    rect('#e3b23c', 1420, 300, 12, 134);
    c.fillStyle = '#c8313c';
    c.beginPath(); c.moveTo(1360, 320); c.lineTo(1426, 270); c.lineTo(1492, 320); c.fill();
    for (let x = 392; x < 1700; x += 40) dot('#fff3c4', x, SHORE - 20, 5);
    // The lake.
    const lake = c.createLinearGradient(0, SHORE, 0, h);
    lake.addColorStop(0, '#c7809c');
    lake.addColorStop(1, '#22457c');
    rect(lake, 0, SHORE + 18, w, h - SHORE - 18);
    for (let i = 0; i < 420; i++) rect(rng() < 0.5 ? '#ffd87388' : '#ffffff55', rng() * w, SHORE + 22 + rng() * (h - SHORE - 26), 10 + rng() * 34, 3);
    // Somebody else's sailboat.
    c.fillStyle = '#fffaf0';
    c.beginPath(); c.moveTo(330, 520); c.lineTo(330, 420); c.lineTo(390, 512); c.fill();
    rect('#2b1d42', 290, 522, 130, 14);
  });
}

export function buildBoat() {
  const { group, add, box } = kit();
  const water = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#24507f';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4b7fae';
    c.lineWidth = 4;
    for (let y = 16; y < h; y += 32) {
      c.beginPath();
      for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin((x / w) * Math.PI * 8 + y) * 5);
      c.stroke();
    }
  });
  water.wrapS = water.wrapT = THREE.RepeatWrapping;
  water.repeat.set(8, 8);
  add(new THREE.PlaneGeometry(44, 44), new THREE.MeshBasicMaterial({ map: water }), 0, -2.6, 0).rotation.x = -Math.PI / 2;

  const deck = woodTexture(1024, 14, { base: [33, 42, 56], spread: 8, grain: 8, gap: '#5b4127', joints: true });
  add(new THREE.PlaneGeometry(11, 13), new THREE.MeshBasicMaterial({ map: deck }), 0, -1.9, 0.1).rotation.x = -Math.PI / 2;
  box(11, 0.6, 0.3, 0xf4f1ea, 0, -2.2, -6.55);
  for (const x of [-5.6, 5.6]) box(0.3, 0.6, 13, 0xf4f1ea, x, -2.2, 0.1);

  add(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshBasicMaterial({ map: pierTexture() }), 0, 1.45, -7.3);
  add(new THREE.PlaneGeometry(40, 6), flat(0x2c4488), 0, 6.6, -7.35);

  // Guard rail along the stern.
  for (let x = -5.4; x <= 5.4; x += 1.2) box(0.08, 1.5, 0.08, 0xe8ecf0, x, -1.15, -6.5);
  for (const y of [-0.4, -1.0]) box(11, 0.09, 0.09, y > -0.5 ? 0x8a5a2b : 0xe8ecf0, 0, y, -6.5);

  // Life ring, in quarters.
  for (let i = 0; i < 4; i++) {
    const quarter = add(new THREE.TorusGeometry(0.42, 0.13, 10, 12, Math.PI / 2), toon(i % 2 ? 0xffffff : 0xe5483c), -3.3, -0.55, -6.3);
    quarter.rotation.z = (i * Math.PI) / 2;
  }
  // A cooler and a coil of rope.
  box(1.0, 0.6, 0.7, 0x2f80ed, 4.4, -1.6, -5.6);
  box(1.05, 0.14, 0.75, 0xffffff, 4.4, -1.23, -5.6);
  for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.45 - i * 0.07, 0.07, 8, 28), toon(0xd9b77e), -4.5, -1.83 + i * 0.1, -5.4).rotation.x = Math.PI / 2;
  return group;
}
