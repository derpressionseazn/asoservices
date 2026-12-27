// A dusk view of Chicago from the lakefront, painted on one wide canvas.

import { canvasTexture } from './materials.js';

const W = 1536;
const H = 640;
const SHORE = 500;

export function skylineTexture() {
  return canvasTexture(W, H, (c) => {
    let seed = 312;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const poly = (color, ...pts) => {
      c.fillStyle = color;
      c.beginPath();
      pts.forEach(([x, y]) => c.lineTo(x, y));
      c.fill();
    };
    const rect = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const lights = (x, y, w, h, gapX = 12, gapY = 14) => {
      for (let ly = y + 8; ly < y + h - 6; ly += gapY) {
        for (let lx = x + 5; lx < x + w - 6; lx += gapX) {
          if (rng() < 0.45) rect(rng() < 0.8 ? '#ffd873' : '#fff3c4', lx, ly, 5, 6);
        }
      }
    };
    const tower = (color, x, top, w) => { rect(color, x, top, w, SHORE - top); lights(x, top, w, SHORE - top); };

    const sky = c.createLinearGradient(0, 0, 0, SHORE);
    sky.addColorStop(0, '#34498f');
    sky.addColorStop(0.55, '#a86f9e');
    sky.addColorStop(1, '#ffb072');
    rect(sky, 0, 0, W, SHORE);
    c.fillStyle = '#ffe2a0';
    c.beginPath(); c.arc(1180, 300, 46, 0, 7); c.fill();

    // Distant blocks.
    for (let x = 0; x < W; x += 44 + rng() * 30) tower('#5a4d7c', x, 340 + rng() * 90, 34 + rng() * 34);

    // Hancock: tapered, cross-braced, two masts.
    poly('#22223a', [230, SHORE], [262, 150], [338, 150], [370, SHORE]);
    c.strokeStyle = '#54546f'; c.lineWidth = 4;
    for (let y = 150; y < 470; y += 70) {
      const half = 38 + ((y - 150) / 350) * 32;
      c.beginPath(); c.moveTo(300 - half, y); c.lineTo(300 + half + 6, y + 70);
      c.moveTo(300 + half, y); c.lineTo(300 - half - 6, y + 70); c.stroke();
    }
    rect('#22223a', 276, 78, 6, 74); rect('#22223a', 318, 92, 6, 60);
    lights(268, 160, 66, 320, 16, 20);

    // Aon Center: a tall pale slab.
    tower('#cfc7d6', 440, 190, 70);

    // Willis Tower: stepped black tubes and twin antennas.
    tower('#1b1b2d', 700, 250, 138);
    tower('#1b1b2d', 726, 170, 92);
    tower('#1b1b2d', 748, 96, 56);
    rect('#f3efe6', 758, 26, 6, 70); rect('#f3efe6', 790, 40, 6, 56);
    rect('#ff5a4d', 758, 24, 6, 8); rect('#ff5a4d', 790, 38, 6, 8);

    // Marina City: the two corncobs.
    for (const x of [930, 1002]) {
      tower('#b9a9b8', x, 270, 52);
      for (let y = 276; y < 380; y += 13) {
        c.fillStyle = '#8c7b92';
        for (let dx = 0; dx <= 52; dx += 13) { c.beginPath(); c.arc(x + dx, y, 7, 0, 7); c.fill(); }
      }
      for (let y = 400; y < 490; y += 14) rect('#6d5f7c', x, y, 52, 5);
    }

    // Trump tower: glassy setbacks and a spire.
    tower('#6f8fb8', 1090, 260, 92);
    tower('#7fa0c8', 1100, 190, 72);
    tower('#8fb0d6', 1112, 140, 46);
    rect('#dfe8f2', 1132, 70, 6, 72);

    // Nearer, darker blocks.
    for (let x = 0; x < W; x += 58 + rng() * 40) tower('#2f2a4d', x, 415 + rng() * 55, 44 + rng() * 34);

    // Lake Michigan with reflections.
    const lake = c.createLinearGradient(0, SHORE, 0, H);
    lake.addColorStop(0, '#d9829a');
    lake.addColorStop(1, '#27407a');
    rect(lake, 0, SHORE, W, H - SHORE);
    for (let i = 0; i < 260; i++) rect(rng() < 0.5 ? '#ffd87399' : '#ffffff55', rng() * W, SHORE + 6 + rng() * (H - SHORE - 12), 10 + rng() * 34, 3);

    // Navy Pier's Ferris wheel.
    const [fx, fy, fr] = [1370, 430, 82];
    rect('#3a2f55', 1250, SHORE - 6, 286, 16);
    c.strokeStyle = '#fff3c4'; c.lineWidth = 5;
    c.beginPath(); c.arc(fx, fy, fr, 0, 7); c.stroke();
    c.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const [x, y] = [fx + Math.cos(a) * fr, fy + Math.sin(a) * fr];
      c.beginPath(); c.moveTo(fx, fy); c.lineTo(x, y); c.stroke();
      c.fillStyle = i % 2 ? '#ff5a4d' : '#5cc4ff';
      c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
    }
    c.lineWidth = 7; c.strokeStyle = '#d8d0e0';
    c.beginPath(); c.moveTo(fx - 44, SHORE); c.lineTo(fx, fy); c.lineTo(fx + 44, SHORE); c.stroke();
  });
}
