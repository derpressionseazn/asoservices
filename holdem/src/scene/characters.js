import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { ease } from './anim.js';
import { merge, ball, lock, hairCap } from './geometry.js';
import { drawFace } from './face.js';

const HEAD_R = 0.46;
const HEAD_SCALE = [0.92, 1.06, 0.95];
const GOLD = 0xe3b23c;

// ---------- hair: one distinct silhouette each ----------

const mirror = (fn) => [-1, 1].flatMap(fn);

/** Ringlets scattered over the skull, leaving the face clear. */
function curls(count, radius, size, lowest) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * (1 - lowest);
    const ring = Math.sqrt(1 - y * y);
    const turn = i * 2.39996;
    const [x, z] = [Math.cos(turn) * ring, Math.sin(turn) * ring];
    if (z > 0.3 && y < 0.62) return null;
    return ball(size * (0.85 + ((i * 7) % 5) * 0.07), [x * radius, y * radius + 0.03, z * radius - 0.03]);
  }).filter(Boolean);
}

const HAIR = {
  /** Big, bouncy brown waves streaked with blonde. */
  leslie: () => {
    const wave = (s, x, z, r, phase, drop) => {
      const pts = [[s * 0.05, 0.48, 0.08], [s * (x - 0.08), 0.32, z + 0.06]];
      for (let i = 0; i < 5; i++) {
        pts.push([s * (x + 0.1 * Math.sin(i * 2.1 + phase)), 0.08 - (i * drop) / 4, z + 0.06 * Math.cos(i * 2.1 + phase)]);
      }
      return lock(pts, r, r * 0.6);
    };
    return {
      base: [
        hairCap(0.515, 1.5),
        ball(0.5, [0, -0.04, -0.17], [1.14, 1.12, 0.8]),
        ball(0.3, [0, 0.42, -0.06], [1.3, 0.8, 1]), // volume on top
        ...mirror((s) => [wave(s, 0.5, 0.14, 0.14, 0, 0.82), wave(s, 0.6, 0, 0.16, 1.4, 0.88), wave(s, 0.48, -0.13, 0.17, 2.6, 0.95)]),
        lock([[0.06, 0.53, 0.14], [-0.16, 0.48, 0.34], [-0.36, 0.28, 0.33], [-0.47, 0.02, 0.24]], 0.11, 0.05),
      ],
      // The highlights: ribbons of blonde over the top and down the waves.
      shine: [
        ...mirror((s) => [wave(s, 0.52, 0.245, 0.05, 0.2, 0.74), wave(s, 0.66, 0.1, 0.055, 1.4, 0.82), wave(s, 0.71, -0.02, 0.04, 1.9, 0.78)]),
        lock([[0.08, 0.54, 0.19], [-0.14, 0.49, 0.4], [-0.33, 0.31, 0.41], [-0.43, 0.1, 0.34]], 0.045, 0.02),
        lock([[0.08, 0.54, 0.19], [0.25, 0.48, 0.35], [0.41, 0.28, 0.33], [0.49, 0.05, 0.26]], 0.045, 0.02),
      ],
    };
  },

  /** Short, neat and dark brown, with a full beard. */
  matt: () => ({
    base: [
      hairCap(0.492, 1.3, -0.62),
      lock([[-0.3, 0.33, 0.24], [-0.05, 0.47, 0.27], [0.22, 0.43, 0.27], [0.36, 0.28, 0.24]], 0.1, 0.05),
      // Beard: sideburns down the jaw to a rounded chin, leaving the mouth clear.
      ...mirror((s) => [lock([[s * 0.43, 0.08, 0.1], [s * 0.4, -0.2, 0.2], [s * 0.27, -0.4, 0.28], [0, -0.47, 0.31]], 0.05, 0.11)]),
      ball(0.13, [0, -0.43, 0.26], [1.5, 0.85, 0.9]),
    ],
    shine: [lock([[-0.18, 0.46, 0.27], [0.06, 0.53, 0.25], [0.26, 0.45, 0.26]], 0.04, 0.015)],
  }),

  /** Long, dark and straight, like her sister's. */
  sian: () => HAIR.tara(),

  /** Short, tight auburn curls. */
  seamus: () => ({
    base: [hairCap(0.485, 1.3, -0.6), ...curls(90, 0.47, 0.085, -0.15)],
    shine: curls(17, 0.54, 0.045, 0.25),
  }),

  /** Loose blond curls down over the ears. */
  austin: () => ({
    base: [hairCap(0.49, 1.35, -0.62), ...curls(70, 0.49, 0.125, -0.45)],
    shine: curls(19, 0.59, 0.055, 0),
  }),

  /** Cropped close. */
  brandon: () => ({
    base: [hairCap(0.477, 1.28, -0.66)],
    shine: [hairCap(0.479, 0.45, -0.5)],
  }),

  /** A floppy dark mop falling over the forehead. */
  timothee: () => ({
    base: [
      hairCap(0.495, 1.42, -0.62),
      ...curls(45, 0.48, 0.12, -0.35),
      lock([[-0.12, 0.5, 0.1], [0.12, 0.45, 0.36], [0.28, 0.3, 0.42], [0.3, 0.16, 0.44]], 0.12, 0.035),
      lock([[-0.14, 0.5, 0.08], [-0.3, 0.38, 0.3], [-0.42, 0.14, 0.28], [-0.45, -0.08, 0.2]], 0.11, 0.03),
    ],
    shine: [lock([[-0.14, 0.56, 0.14], [0.08, 0.52, 0.38], [0.24, 0.38, 0.47], [0.3, 0.24, 0.49]], 0.04, 0.015)],
  }),

  /** Swept back into a ponytail that falls over one shoulder. */
  tony: () => {
    const tail = [[0, 0.16, -0.46], [0.36, 0.14, -0.46], [0.56, -0.16, -0.24], [0.54, -0.55, 0.02], [0.44, -0.92, 0.12]];
    return {
      base: [
        hairCap(0.488, 1.42, -0.66),
        ball(0.44, [0, 0.02, -0.16], [1.05, 1.02, 0.82]),
        lock(tail, 0.17, 0.05),
        lock([[0.05, 0.14, -0.44], [0.42, 0.04, -0.4], [0.62, -0.3, -0.16], [0.6, -0.72, 0.04]], 0.11, 0.03),
      ],
      shine: [
        new THREE.TorusGeometry(0.15, 0.045, 8, 18).rotateY(1.25).translate(0.3, 0.14, -0.46),
      ],
    };
  },

  /** Choppy dark-blue bob with full bangs. */
  rae: () => ({
    base: [
      hairCap(0.5, 1.5),
      ball(0.46, [0, -0.02, -0.16], [1.06, 1.1, 0.8]),
      ...mirror((s) => [
        lock([[s * 0.1, 0.46, 0.05], [s * 0.42, 0.26, 0.16], [s * 0.5, -0.1, 0.14], [s * 0.41, -0.47, 0.2]], 0.15, 0.05),
        lock([[s * 0.1, 0.44, -0.1], [s * 0.47, 0.2, 0], [s * 0.55, -0.15, -0.02], [s * 0.53, -0.52, 0.04]], 0.15, 0.04),
      ]),
      // Bangs, cut straight across just above the brows.
      ...[-0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27].map((x) => lock([[x * 0.4, 0.5, 0.1], [x * 0.8, 0.43, 0.33], [x, 0.3, 0.43], [x * 1.05, 0.18, 0.44 - Math.abs(x) * 0.12]], 0.075, 0.048)),
    ],
    shine: [
      ...[-0.15, 0.08].map((x) => lock([[x * 0.4, 0.52, 0.16], [x * 0.8, 0.45, 0.39], [x, 0.32, 0.5], [x * 1.04, 0.23, 0.5]], 0.028, 0.012)),
      lock([[-0.16, 0.45, 0.14], [-0.34, 0.33, 0.29], [-0.45, 0.08, 0.27], [-0.46, -0.3, 0.27]], 0.05, 0.02),
    ],
  }),

  /** Long, black and wavy, well past the shoulders. */
  ashley: () => {
    const wave = (s, x, z, r, phase, drop = 1.12) => {
      const pts = [[s * 0.05, 0.46, 0.06], [s * (x - 0.08), 0.28, z + 0.05]];
      for (let i = 0; i < 6; i++) {
        pts.push([s * (x + 0.085 * Math.sin(i * 1.75 + phase)), 0.05 - (i * drop) / 5, z + 0.05 * Math.cos(i * 1.75 + phase)]);
      }
      return lock(pts, r, r * 0.45);
    };
    return {
      base: [
        hairCap(0.505, 1.5),
        ball(0.47, [0, -0.05, -0.17], [1.05, 1.15, 0.8]),
        ...mirror((s) => [wave(s, 0.47, 0.13, 0.13, 0), wave(s, 0.55, 0, 0.14, 1.3), wave(s, 0.44, -0.12, 0.16, 2.4)]),
        lock([[0.08, 0.46, 0.14], [-0.14, 0.43, 0.32], [-0.33, 0.25, 0.32], [-0.45, 0, 0.22]], 0.1, 0.05),
        lock([[0.08, 0.46, 0.14], [0.24, 0.41, 0.27], [0.38, 0.22, 0.27], [0.45, 0, 0.21]], 0.1, 0.05),
      ],
      shine: mirror((s) => [wave(s, 0.5, 0.21, 0.045, 0.3, 0.95), wave(s, 0.62, 0.09, 0.04, 1.6, 0.9)]),
    };
  },

  /** Red updo: a full fringe and a loose bun, so the earrings show. */
  gretchen: () => ({
    base: [
      hairCap(0.505, 1.55),
      ball(0.45, [0, 0.05, -0.17], [1.05, 1, 0.8]),
      ball(0.24, [0.03, 0.63, -0.1], [1.15, 0.92, 1]),
      lock([[-0.13, 0.62, 0.02], [0.02, 0.78, 0.08], [0.2, 0.68, 0.06], [0.23, 0.55, 0.02]], 0.08, 0.05),
      ...[-0.3, -0.17, -0.04, 0.1, 0.23].map((x, i) => lock([[0.04, 0.48, 0.12], [x * 0.7, 0.43, 0.32], [x * 1.08, 0.3, 0.41], [x * 1.22 + 0.02, 0.17 + (i % 2) * 0.03, 0.42]], 0.085, 0.03)),
      ...mirror((s) => [lock([[s * 0.24, 0.36, 0.26], [s * 0.42, 0.16, 0.2], [s * 0.4, -0.06, 0.22], [s * 0.46, -0.26, 0.2]], 0.045, 0.015)]),
    ],
    shine: [
      lock([[-0.16, 0.6, 0.08], [-0.02, 0.72, 0.13], [0.14, 0.66, 0.13]], 0.035, 0.02),
      lock([[0.04, 0.49, 0.17], [-0.07, 0.45, 0.35], [-0.12, 0.33, 0.44], [-0.13, 0.22, 0.46]], 0.035, 0.015),
      lock([[0.04, 0.49, 0.17], [0.13, 0.44, 0.35], [0.2, 0.32, 0.42], [0.23, 0.21, 0.43]], 0.035, 0.015),
    ],
  }),

  /** Long, straight and brown with a middle part. */
  tara: () => {
    const fall = (s, x, z, r, end) => lock([[s * 0.02, 0.48, 0.12], [s * 0.24, 0.41, z + 0.08], [s * x, 0.14, z + 0.03], [s * (x + 0.03), -0.4, z], [s * (x - 0.01), end, z + 0.02]], r, r * 0.55);
    return {
      base: [
        hairCap(0.505, 1.5),
        ball(0.47, [0, -0.05, -0.17], [1.04, 1.15, 0.8]),
        ...mirror((s) => [fall(s, 0.42, 0.17, 0.12, -1.02), fall(s, 0.5, 0.05, 0.13, -1.12), fall(s, 0.46, -0.1, 0.16, -1.16)]),
      ],
      shine: mirror((s) => [fall(s, 0.4, 0.26, 0.022, -0.92), fall(s, 0.48, 0.235, 0.02, -0.98), fall(s, 0.56, 0.15, 0.022, -1.02), fall(s, 0.6, 0.08, 0.018, -0.95)]),
    };
  },
  /** Big, wild dark-orange curls, everywhere at once. */
  megan: () => ({
    base: [
      hairCap(0.51, 1.5),
      ball(0.52, [0, 0.02, -0.2], [1.25, 1.15, 0.9]),
      ...curls(120, 0.58, 0.15, -0.7),
    ],
    shine: curls(26, 0.68, 0.06, -0.1),
  }),

  /** Bald on top, with a short band of hair round the sides and back. */
  john: () => {
    // A sphere slice that leaves the crown bare and the forehead clear.
    const band = (r, top, depth) => new THREE.SphereGeometry(r, 28, 6, Math.PI / 2 + 1.15, Math.PI * 2 - 2.3, top, depth);
    return {
      base: [band(0.478, 1.02, 0.62), ball(0.36, [0, -0.06, -0.24], [1.1, 0.7, 0.6])],
      shine: [band(0.484, 1.1, 0.12)],
    };
  },

  /** Long brown curls tumbling past the shoulders. */
  delaney: () => {
    const fall = (s) => Array.from({ length: 16 }, (_, i) => {
      const row = Math.floor(i / 4);
      const col = i % 4;
      return ball(0.105 + (i % 3) * 0.012, [s * (0.36 + (col % 2) * 0.1 + row * 0.03), -0.12 - row * 0.24, 0.12 - col * 0.11]);
    });
    return {
      base: [
        hairCap(0.5, 1.5),
        ball(0.47, [0, -0.08, -0.18], [1.08, 1.2, 0.82]),
        ...curls(90, 0.52, 0.12, -0.3),
        ...mirror(fall),
        ...Array.from({ length: 10 }, (_, i) => ball(0.12, [-0.36 + (i % 5) * 0.18, -0.45 - Math.floor(i / 5) * 0.3, -0.3])),
      ],
      shine: curls(20, 0.6, 0.05, 0),
    };
  },

  /** A sleek dark-orange lob with a deep side part and a sweeping fringe. */
  kaela: () => {
    const side = (s, z, r, end) => lock([[s * 0.06, 0.48, 0.06], [s * 0.4, 0.3, z + 0.06], [s * 0.5, -0.05, z], [s * 0.46, end, z + 0.05]], r, r * 0.6);
    return {
      base: [
        hairCap(0.505, 1.5),
        ball(0.47, [0, -0.04, -0.17], [1.05, 1.08, 0.8]),
        ...mirror((s) => [side(s, 0.14, 0.13, -0.42), side(s, 0, 0.15, -0.46), side(s, -0.14, 0.16, -0.44)]),
        // The fringe sweeps from a part over one eyebrow down past the ear.
        lock([[-0.2, 0.5, 0.06], [0.0, 0.47, 0.32], [0.24, 0.32, 0.42], [0.44, 0.08, 0.3], [0.5, -0.2, 0.18]], 0.12, 0.05),
      ],
      shine: [
        lock([[-0.17, 0.53, 0.1], [0.02, 0.5, 0.37], [0.25, 0.36, 0.47], [0.44, 0.12, 0.36]], 0.035, 0.015),
        lock([[-0.12, 0.5, 0.05], [-0.42, 0.3, 0.24], [-0.52, 0, 0.2], [-0.5, -0.3, 0.2]], 0.04, 0.015),
      ],
    };
  },

  /** Short and grey, neatly combed. */
  andy: () => ({
    base: [
      hairCap(0.49, 1.3, -0.62),
      lock([[-0.32, 0.32, 0.22], [-0.08, 0.46, 0.26], [0.2, 0.44, 0.26], [0.36, 0.3, 0.22]], 0.09, 0.05),
    ],
    shine: [hairCap(0.493, 0.5, -0.5), lock([[-0.2, 0.47, 0.25], [0.06, 0.52, 0.24], [0.24, 0.45, 0.25]], 0.035, 0.015)],
  }),

  /** Sleek black hair to the shoulders, with curtain bangs parted in the middle. */
  monica: () => {
    const fall = (s, x, z, r) => lock([[s * 0.02, 0.48, 0.12], [s * 0.26, 0.4, z + 0.08], [s * x, 0.1, z + 0.03], [s * (x + 0.02), -0.3, z], [s * (x + 0.06), -0.55, z + 0.04]], r, r * 0.6);
    const bang = (s) => lock([[s * 0.02, 0.5, 0.2], [s * 0.14, 0.42, 0.4], [s * 0.3, 0.26, 0.44], [s * 0.42, 0.06, 0.34]], 0.085, 0.035);
    return {
      base: [
        hairCap(0.505, 1.5),
        ball(0.47, [0, -0.06, -0.17], [1.04, 1.12, 0.8]),
        ...mirror((s) => [fall(s, 0.44, 0.15, 0.12), fall(s, 0.5, 0.02, 0.14), fall(s, 0.45, -0.12, 0.16), bang(s)]),
      ],
      shine: mirror((s) => [lock([[s * 0.04, 0.53, 0.24], [s * 0.16, 0.45, 0.45], [s * 0.3, 0.3, 0.49]], 0.03, 0.012), fall(s, 0.56, 0.12, 0.02)]),
    };
  },

  /** Short auburn hair, a little tousled. */
  casey: () => ({
    base: [
      hairCap(0.492, 1.36, -0.6),
      ...[-0.22, -0.05, 0.12, 0.27].map((x, i) => lock([[x * 0.5, 0.52, 0.02], [x * 0.9, 0.5, 0.22], [x + 0.04, 0.4 + (i % 2) * 0.03, 0.36]], 0.08, 0.035)),
    ],
    shine: [lock([[-0.1, 0.55, 0.1], [0.02, 0.53, 0.28], [0.12, 0.45, 0.38]], 0.035, 0.015)],
  }),
};

// ---------- arms ----------

/** Rae's sleeves: bands, a rose, a swallow, a snake, stars and dotwork. */
function tattooTexture(skin) {
  // The canvas matches the arm's real proportions: 512 around, 400 along.
  return canvasTexture(512, 400, (c, w, h) => {
    const ink = '#1d2b45';
    c.fillStyle = `#${skin.toString(16).padStart(6, '0')}`;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = c.fillStyle = ink;
    const band = (y, t) => c.fillRect(0, y, w, t);
    const star = (x, y, r) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const q = i % 2 ? r * 0.42 : r;
        c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      c.closePath(); c.fill();
    };
    const rose = (x, y, r) => {
      c.fillStyle = '#3f7050';
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 1.1, y + r * 0.75, r * 0.75, r * 0.34, s * 0.6, 0, 7); c.fill(); }
      c.fillStyle = '#b52f45'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.strokeStyle = ink; c.lineWidth = 6; c.stroke();
      c.lineWidth = 5;
      c.beginPath();
      for (let a = 0; a < 11; a += 0.3) c.lineTo(x + Math.cos(a) * a * r * 0.075, y + Math.sin(a) * a * r * 0.075);
      c.stroke();
      c.fillStyle = ink;
    };
    const swallow = (x, y) => {
      c.beginPath();
      c.moveTo(x - 46, y - 20); c.quadraticCurveTo(x - 12, y - 24, x, y - 4); c.quadraticCurveTo(x + 12, y - 24, x + 46, y - 20);
      c.quadraticCurveTo(x + 18, y - 2, x + 8, y + 14); c.lineTo(x + 15, y + 36); c.lineTo(x, y + 22); c.lineTo(x - 15, y + 36); c.lineTo(x - 8, y + 14);
      c.quadraticCurveTo(x - 18, y - 2, x - 46, y - 20);
      c.fill();
    };
    band(52, 11); band(70, 5);
    c.lineWidth = 13;
    c.beginPath();
    for (let x = -10; x <= w + 10; x += 4) c.lineTo(x, 208 + Math.sin((x / w) * Math.PI * 8) * 15);
    c.stroke();
    // Motifs repeat around the arm so something always faces the camera.
    for (const x of [0, 256]) {
      rose(x + 64, 128, 36); swallow(x + 192, 122);
      star(x + 128, 96, 13); star(x + 126, 160, 9);
      swallow(x + 64, 278); rose(x + 192, 288, 36);
      star(x + 128, 262, 13); star(x + 2, 262, 13);
    }
    for (let x = 8; x < w; x += 20) { c.beginPath(); c.arc(x, 342, 5, 0, 7); c.fill(); }
    band(356, 12);
  });
}

/** Capsule whose texture runs evenly from end to end. */
function limb(r, length) {
  const g = new THREE.CapsuleGeometry(r, length, 6, 18);
  const { position, uv } = g.attributes;
  const total = length + r * 2;
  for (let i = 0; i < uv.count; i++) uv.setY(i, position.getY(i) / total + 0.5);
  return g;
}

function buildArms(p, rig) {
  const skin = toon(p.skin);
  const bare = p.id === 'rae';
  let upperMat = toon(p.color);
  let foreMat = p.id === 'tara' ? skin : upperMat;
  const girth = p.slim ? 1 : p.male ? 1.18 : 1;
  if (bare) {
    upperMat = toon(0xffffff).clone();
    upperMat.map = tattooTexture(p.skin);
    foreMat = upperMat;
  }
  return [-1, 1].map((s) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * (p.male ? 0.5 : 0.42), 0.33, 0);
    shoulder.scale.set(girth, 1, girth);
    const upper = new THREE.Mesh(limb(bare ? 0.125 : 0.115, 0.32), upperMat);
    upper.position.set(s * 0.09, -0.2, 0.02);
    upper.rotation.z = s * 0.38;
    const elbow = new THREE.Group();
    elbow.position.set(s * 0.18, -0.4, 0.04);
    elbow.rotation.set(-1.0, 0, -s * 0.5);
    const fore = new THREE.Mesh(limb(bare ? 0.112 : 0.1, 0.36), foreMat);
    fore.position.y = -0.2;
    const fingers = [-0.055, -0.018, 0.018, 0.055].map((x) => {
      const g = new THREE.CapsuleGeometry(0.022, 0.08, 3, 6);
      return g.translate(x, -0.56, 0.01);
    });
    const thumb = new THREE.CapsuleGeometry(0.024, 0.06, 3, 6).rotateZ(-s * 0.6).translate(-s * 0.1, -0.47, 0.02);
    elbow.add(fore, new THREE.Mesh(merge([ball(0.088, [0, -0.46, 0], [1, 1.05, 0.65]), ...fingers, thumb]), skin));
    if (p.id === 'tara' || p.id === 'ashley' || p.id === 'leslie') { // bracelet
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 6, 18), toon(p.id === 'ashley' ? 0xdfe4ea : GOLD));
      band.rotation.x = Math.PI / 2;
      band.position.y = -0.38;
      elbow.add(band);
    }
    shoulder.add(upper, elbow);
    rig.add(shoulder);
    return shoulder;
  });
}

function buildBody(p, rig) {
  const profile = [[0.3, -0.75], [0.31, -0.35], [0.38, 0.0], [0.42, 0.2], [0.4, 0.34], [0.27, 0.45], [0.14, 0.5]];
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const torso = new THREE.Mesh(lathe(profile), toon(p.color));
  torso.scale.z = 0.66;
  const broad = p.slim ? 1.03 : p.male ? 1.2 : 1;
  torso.scale.x = broad;
  const skin = toon(p.skin);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.14, 0.34, 16), skin);
  neck.position.y = 0.58;
  rig.add(torso, neck);

  // Skin above the neckline, so clothes read as clothes.
  const cut = { rae: 0.52, tara: 0.42, ashley: 0.3, gretchen: 0.3, tony: 0.34, seamus: 0.3, austin: 0.34, brandon: 0.36, timothee: 0.26, matt: 0.34, sian: 0.36, leslie: 0.46, megan: 0.5, john: 0.34, delaney: 0.4, kaela: 0.3, andy: 0.28, casey: 0.3, monica: 0.32 }[p.id];
  const chest = new THREE.Mesh(ball(0.26, [0, 0.42, 0.085], [cut * 2, 0.8, 0.8]), skin);
  rig.add(chest);

  if (p.id === 'brandon') { // suit: shirt front, tie and lapels
    rig.add(new THREE.Mesh(ball(0.3, [0, 0.14, 0.085], [0.55, 1.1, 0.8]), toon(0xf4f1e8)));
    rig.add(new THREE.Mesh(lock([[0, 0.45, 0.31], [0, 0.22, 0.345], [0, -0.08, 0.31]], 0.035, 0.055), toon(0x41a7e0)));
    rig.add(new THREE.Mesh(merge([-1, 1].map((s) => lock([[s * 0.12, 0.47, 0.25], [s * 0.2, 0.24, 0.3], [s * 0.07, -0.06, 0.29]], 0.05, 0.02))), toon(0x2c4070)));
  } else if (p.id === 'seamus' || p.id === 'timothee' || p.id === 'andy' || p.id === 'casey') { // crew neck, Timothée with a fine chain
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 22), toon({ seamus: 0x25562f, timothee: 0x34323f, andy: 0x3a4730, casey: 0x5f3a6e }[p.id]));
    neck.rotation.x = Math.PI / 2 - 0.25;
    neck.position.set(0, 0.5, 0.03);
    rig.add(neck);
    if (p.id === 'timothee') {
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.009, 6, 24), toon(0xdfe4ea));
      chain.rotation.x = Math.PI / 2 - 0.8;
      chain.position.set(0, 0.42, 0.14);
      rig.add(chain);
    }
  } else if (p.id === 'tony' || p.id === 'austin' || p.id === 'matt' || p.id === 'john') { // open collar and a button placket
    rig.add(new THREE.Mesh(merge([-1, 1].map((s) => lock([[s * 0.05, 0.3, 0.29], [s * 0.19, 0.46, 0.21], [s * 0.2, 0.52, 0.04]], 0.06, 0.04))), toon(0xf4f1e8)));
    rig.add(new THREE.Mesh(merge([0.2, 0.04, -0.12].map((y) => ball(0.024, [0, y, 0.28]))), toon(0xf4f1e8)));
  } else if (p.id === 'rae') { // tank-top straps
    rig.add(new THREE.Mesh(merge([-1, 1].map((s) => lock([[s * 0.21, 0.24, 0.3], [s * 0.25, 0.42, 0.2], [s * 0.24, 0.5, 0], [s * 0.22, 0.4, -0.2]], 0.045, 0.045))), toon(p.color)));
  } else if (p.id === 'gretchen') { // open cardigan over a cream top, with buttons
    rig.add(new THREE.Mesh(ball(0.3, [0, 0.12, 0.085], [0.6, 1.05, 0.8]), toon(0xf3e6cf)));
    rig.add(new THREE.Mesh(merge([0.1, -0.05, -0.2].map((y) => ball(0.026, [0.2, y, 0.265]))), toon(GOLD)));
  } else if (p.id === 'kaela') { // a patterned silk scarf, knotted at the side
    rig.add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 24).rotateX(Math.PI / 2 - 0.25).translate(0, 0.5, 0.03), toon(0xe0a43a)));
    rig.add(new THREE.Mesh(merge([lock([[0.12, 0.47, 0.2], [0.2, 0.3, 0.3], [0.17, 0.1, 0.32]], 0.06, 0.04), lock([[0.12, 0.47, 0.2], [0.06, 0.28, 0.32], [0.08, 0.12, 0.34]], 0.05, 0.03)]), toon(0x2a9d8f)));
  } else if (p.id === 'ashley') { // knitted collar
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 22), toon(0x5a8bcb));
    collar.rotation.x = Math.PI / 2 - 0.25;
    collar.position.set(0, 0.5, 0.03);
    rig.add(collar);
  } else if (p.id === 'tara') { // a marathon finisher's medal on a striped ribbon
    const strap = (s, x, color, width) => lock([[s * (0.19 + x), 0.49, 0.14], [s * (0.13 + x), 0.32, 0.31], [s * x * 0.5, 0.12, 0.345]], width, width);
    rig.add(new THREE.Mesh(merge([-1, 1].map((s) => strap(s, 0, 0, 0.038))), toon(0x2f80ed)));
    rig.add(new THREE.Mesh(merge([-1, 1].map((s) => strap(s, 0.045, 0, 0.018))), toon(0xf4f1e8)));
    rig.add(new THREE.Mesh(ball(0.13, [0, 0.03, 0.35], [1, 1, 0.28]), toon(GOLD)));
    rig.add(new THREE.Mesh(ball(0.085, [0, 0.03, 0.375], [1, 1, 0.22]), toon(0xffd966)));
    rig.add(new THREE.Mesh(lock([[-0.045, 0.02, 0.4], [-0.012, -0.012, 0.405], [0.05, 0.065, 0.4]], 0.012, 0.012), toon(0x9a6a12)));
  } else { // pendant
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.011, 6, 24), toon(GOLD));
    chain.rotation.x = Math.PI / 2 - 0.75;
    chain.position.set(0, 0.44, 0.13);
    rig.add(chain, new THREE.Mesh(ball(0.036, [0, 0.31, 0.29], [1, 1.3, 0.6]), toon(0x39b6a6)));
  }
  return { torso, broad };
}

function buildHead(p) {
  const skull = new THREE.Group();
  const skin = toon(p.skin);
  skull.add(new THREE.Mesh(merge([
    ball(HEAD_R, [0, 0, 0], HEAD_SCALE),
    ball(0.2, [0, -0.33, 0.13], [1.15, 0.75, 1]), // jaw and chin
    ball(0.048, [0, -0.1, 0.455], [0.9, 0.95, 0.9]), // nose tip
    ...mirror((s) => [ball(0.085, [s * 0.425, -0.03, 0], [0.5, 1, 0.8])]),
  ]), skin));

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.5, 1.5);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const face = new THREE.Mesh(
    new THREE.SphereGeometry(HEAD_R * 1.012, 24, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.92, 1.9),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  face.scale.set(...HEAD_SCALE);
  skull.add(face);

  const hair = HAIR[p.id]();
  skull.add(new THREE.Mesh(merge(hair.base), toon(p.hair)), new THREE.Mesh(merge(hair.shine), toon(p.shine)));

  const earrings = [];
  if (p.id === 'gretchen' || p.glasses) {
    const rims = [-1, 1].map((s) => new THREE.TorusGeometry(0.122, 0.017, 8, 26).rotateY(s * 0.24).translate(s * 0.152, 0.035, 0.45));
    const bridge = lock([[-0.04, 0.05, 0.49], [0, 0.065, 0.5], [0.04, 0.05, 0.49]], 0.016, 0.016);
    const temples = [-1, 1].map((s) => lock([[s * 0.27, 0.06, 0.41], [s * 0.37, 0.05, 0.28], [s * 0.43, 0.02, 0.06]], 0.016, 0.014));
    skull.add(new THREE.Mesh(merge([...rims, bridge, ...temples]), toon(0x2c2230)));
    for (const s of p.id === 'gretchen' ? [-1, 1] : []) {
      const g = new THREE.Group();
      g.position.set(s * 0.47, -0.11, 0.1);
      g.add(
        new THREE.Mesh(merge([ball(0.028, [0, 0, 0]), ball(0.017, [0, -0.06, 0]), ball(0.017, [0, -0.105, 0]), new THREE.TorusGeometry(0.058, 0.014, 6, 18).translate(0, -0.18, 0)]), toon(GOLD)),
        new THREE.Mesh(ball(0.046, [0, -0.3, 0], [0.85, 1.4, 0.85]), toon(0x1f9e92)),
      );
      skull.add(g);
      earrings.push(g);
    }
  } else if (p.id === 'leslie' || p.id === 'megan') { // big gold hoops
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * 0.56, -0.12, 0.2);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 28).rotateY(s * 0.35).translate(0, -0.13, 0), toon(GOLD)));
      skull.add(g);
      earrings.push(g);
    }
  } else if (p.id === 'rae') { // nose ring, through the nostril
    skull.add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 20).rotateY(0.6).translate(0.038, -0.126, 0.492), flat(0xf4f7fb)));
  } else if (p.id === 'ashley') { // nose stud
    skull.add(new THREE.Mesh(ball(0.016, [-0.038, -0.112, 0.484]), flat(0xf4f7fb)));
  } else if (p.id === 'kaela') { // long gold bars ending in a teal stone
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * 0.47, -0.11, 0.1);
      g.add(
        new THREE.Mesh(lock([[0, 0, 0], [0, -0.12, 0], [0, -0.22, 0]], 0.014, 0.014), toon(GOLD)),
        new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 3).rotateZ(Math.PI).translate(0, -0.29, 0), toon(0x2a9d8f)),
      );
      skull.add(g);
      earrings.push(g);
    }
  }
  return { skull, ctx, tex, earrings };
}

export function createCharacter(profile, tweens) {
  const root = new THREE.Group();
  const pose = new THREE.Group(); // how they sit: leaning back, side seats turned to the table
  const rig = new THREE.Group(); // animated; root and pose stay put
  const TURN = { 1: 0.45, 2: 0.3, 3: 0, 4: -0.3, 5: -0.45 };
  let seat = profile.seat;
  pose.rotation.set(-0.5, TURN[seat], 0, 'YXZ');
  root.add(pose);
  pose.add(rig);

  const { torso, broad } = buildBody(profile, rig);
  const arms = buildArms(profile, rig);
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0.03);
  const { skull, ctx, tex, earrings } = buildHead(profile);
  head.add(skull);
  rig.add(head);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), flat(0x000000).clone());
  shadow.material.transparent = true;
  shadow.material.opacity = 0.16;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.88;
  root.add(shadow);

  let mood = 'neutral';
  let moodToken = 0;
  let talkUntil = 0;
  let nextBlink = 1500 + Math.random() * 3000;
  let shown = '';
  let drunk = 0;
  const paint = (blink, talk) => {
    const key = `${mood}${blink}${talk}${drunk}`;
    if (key === shown) return; // only touch the texture when the face changes
    shown = key;
    drawFace(ctx, profile, mood, { blink, talk, drunk });
    tex.needsUpdate = true;
  };

  const api = {
    root,
    /** Tony sits wherever there's a free chair. */
    seatAt(next) {
      seat = next;
      pose.rotation.y = TURN[next];
    },
    setMood(next, ms = 0) {
      const token = ++moodToken;
      mood = next;
      if (ms) tweens.wait(ms).then(() => { if (token === moodToken) mood = 'neutral'; });
    },
    /** 0 is sober, 1 is hammered. */
    setDrunk(value) { drunk = value; },
    /** Moves the mouth for a while. */
    talk(ms) { talkUntil = performance.now() + ms; },
    lookAt(target) {
      // Aim a little below the camera so the chin stays tucked.
      head.lookAt(target.x, target.y * 0.72, target.z);
    },
    /** Breathing, blinking and talking; t in milliseconds. */
    idle(t) {
      torso.scale.x = broad + Math.sin(t / 700 + seat * 1.7) * 0.012;
      skull.rotation.z = Math.sin(t / 1700 + seat * 2.1) * (0.035 + drunk * 0.16);
      pose.rotation.z = Math.sin(t / 1100 + seat) * drunk * 0.09; // swaying in the chair
      for (const e of earrings) e.rotation.z = Math.sin(t / 420) * 0.13;
      if (t > nextBlink + 130) nextBlink = t + 1800 + Math.random() * 3600;
      const talking = t < talkUntil;
      if (talking) skull.rotation.x = Math.sin(t / 130) * 0.03;
      paint(t > nextBlink, talking && Math.floor(t / 115) % 2 === 0);
    },
    animate(kind) {
      const wave = (n) => (k) => Math.sin(k * Math.PI * n);
      const moves = {
        hop: [420, (k) => { rig.position.y = wave(1)(k) * 0.16; }],
        tap: [700, (k) => { arms[1].rotation.x = -Math.abs(wave(4)(k)) * 0.35; rig.rotation.z = wave(1)(k) * 0.05; }],
        shake: [600, (k) => { rig.position.x = wave(8)(k) * 0.045; }],
        sway: [1000, (k) => { rig.rotation.z = wave(2)(k) * 0.09; }],
        wave: [1000, (k) => { arms[1].rotation.z = wave(1)(k) * 1.9 + wave(7)(k) * 0.18; }],
        shrug: [800, (k) => { arms.forEach((a, i) => { a.position.y = 0.33 + wave(1)(k) * 0.12; a.rotation.z = (i ? 1 : -1) * wave(1)(k) * 0.5; }); }],
        sip: [950, (k) => { const lift = Math.sin(Math.min(1, k * 1.25) * Math.PI); arms[1].rotation.x = -lift * 1.25; arms[1].rotation.z = -lift * 0.45; rig.rotation.x = -lift * 0.1; }],
        rage: [900, (k) => { rig.position.x = wave(14)(k) * 0.07; rig.position.y = Math.abs(wave(4)(k)) * 0.12; arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * wave(1)(k) * 1.6; }); }],
        slump: [800, (k) => { rig.position.y = -wave(1)(k) * 0.14; rig.rotation.x = wave(1)(k) * 0.12; }],
      };
      const [ms, fn] = moves[kind] || moves.hop;
      return tweens.add(ms, fn, { easing: ease.linear });
    },
    reset() {
      moodToken++;
      mood = 'neutral';
      talkUntil = 0;
      drunk = 0;
      pose.rotation.z = 0;
      rig.position.set(0, 0, 0);
      rig.rotation.set(0, 0, 0);
      arms.forEach((a) => { a.rotation.set(0, 0, 0); a.position.y = 0.33; });
      root.visible = true;
    },
  };
  paint(false, false);
  return api;
}
