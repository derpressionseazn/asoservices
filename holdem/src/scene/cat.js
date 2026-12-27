// Nigel: a gray cat with white stripes who lives on the counter.

import * as THREE from 'three';
import { toon, flat, canvasTexture } from './materials.js';
import { ease } from './anim.js';
import { merge, ball, lock } from './geometry.js';

const GRAY = 0x8b8f99;
const WHITE = 0xf7f5f0;
const SPOTS = [0.55, -0.55, 3.2, -3.2]; // places on the counter he likes
export const PERCH = { y: -0.12, z: -6.35 };

function stripes() {
  return canvasTexture(256, 128, (c, w, h) => {
    c.fillStyle = '#8b8f99';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f7f5f0';
    for (let x = 8; x < w; x += 42) {
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + 22, h / 2, x, h);
      c.lineTo(x + 13, h);
      c.quadraticCurveTo(x + 35, h / 2, x + 13, 0);
      c.fill();
    }
  });
}

export function createNigel(tweens) {
  const root = new THREE.Group();
  root.scale.setScalar(1.35);
  root.position.set(SPOTS[0], PERCH.y, PERCH.z);
  const striped = toon(0xffffff).clone();
  striped.map = stripes();

  // Body: a loaf. Stripes run over its back from nose to tail.
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), striped);
  body.geometry.rotateZ(Math.PI / 2);
  body.scale.set(1.3, 0.92, 0.85);
  body.position.y = 0.32;
  const paws = new THREE.Mesh(merge([-0.14, 0.14].map((x) => ball(0.1, [0.3 + x * 0.3, 0.06, 0.2 + x * 0.6], [1.2, 0.7, 1]))), toon(WHITE));

  const head = new THREE.Group();
  head.position.set(0.34, 0.68, 0.16);
  head.add(new THREE.Mesh(ball(0.27, [0, 0, 0], [1.08, 0.95, 0.95]), toon(GRAY)));
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), toon(GRAY));
    ear.position.set(s * 0.17, 0.26, 0);
    ear.rotation.z = -s * 0.28;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), toon(0xf2a6b0));
    inner.position.set(s * 0.17, 0.25, 0.045);
    inner.rotation.z = -s * 0.28;
    head.add(ear, inner);
  }
  // Forehead stripes and a white muzzle.
  head.add(new THREE.Mesh(merge([-0.09, 0, 0.09].map((x) => ball(0.05, [x, 0.17, 0.2], [0.45, 1.6, 0.6]))), toon(WHITE)));
  head.add(new THREE.Mesh(merge([ball(0.09, [-0.065, -0.09, 0.22]), ball(0.09, [0.065, -0.09, 0.22])]), toon(WHITE)));
  head.add(new THREE.Mesh(ball(0.035, [0, -0.045, 0.31]), toon(0xe8808f)));
  const eyes = [-1, 1].map((s) => {
    const eye = new THREE.Group();
    eye.position.set(s * 0.11, 0.04, 0.235);
    eye.add(new THREE.Mesh(ball(0.06, [0, 0, 0], [1, 1.1, 0.5]), flat(0xc6f04a)), new THREE.Mesh(ball(0.028, [0, 0, 0.035], [0.55, 1.5, 0.5]), flat(0x15151c)));
    head.add(eye);
    return eye;
  });
  head.add(new THREE.Mesh(merge([-1, 1].flatMap((s) => [-0.03, 0.02].map((dy) => lock([[s * 0.09, -0.08 + dy, 0.29], [s * 0.23, -0.08 + dy * 1.8, 0.28], [s * 0.38, -0.1 + dy * 2.6, 0.22]], 0.007, 0.004)))), flat(WHITE)));

  // Tail: gray with white rings, swishing from its root.
  const tail = new THREE.Group();
  tail.position.set(-0.4, 0.3, 0);
  const path = [[0, 0, 0], [-0.3, 0.08, 0.05], [-0.44, 0.38, 0.05], [-0.34, 0.66, 0.02]];
  tail.add(new THREE.Mesh(lock(path, 0.085, 0.06), toon(GRAY)));
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  for (const t of [0.3, 0.55, 0.8]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075 - t * 0.012, 0.025, 6, 14), toon(WHITE));
    ring.position.copy(curve.getPointAt(t));
    ring.lookAt(ring.position.clone().add(curve.getTangentAt(t)));
    tail.add(ring);
  }

  root.add(body, paws, head, tail);

  let spot = 0;
  let nextWalk = 14000;
  let walking = false;
  const walk = async () => {
    walking = true;
    const from = root.position.x;
    spot = (spot + 1 + Math.floor(Math.random() * (SPOTS.length - 1))) % SPOTS.length;
    const to = SPOTS[spot];
    root.rotation.y = to < from ? Math.PI : 0; // face the way he's going
    await tweens.add(Math.abs(to - from) * 650 + 300, (k) => {
      root.position.x = from + (to - from) * k;
      root.position.y = PERCH.y + Math.abs(Math.sin(k * Math.abs(to - from) * 9)) * 0.07;
    }, { easing: ease.linear });
    root.rotation.y = 0;
    walking = false;
  };

  return {
    root,
    idle(t) {
      tail.rotation.x = Math.sin(t / 520) * 0.35;
      tail.rotation.z = Math.sin(t / 900) * 0.14;
      // Turned round while walking, so keep the face toward the table.
      head.rotation.y = (walking ? 0 : Math.sin(t / 2300) * 0.35) - (root.rotation.y ? 0.6 : 0);
      const blink = t % 3700 < 130 ? 0.12 : 1;
      for (const eye of eyes) eye.scale.y = blink;
      if (t > nextWalk && !walking) {
        nextWalk = t + 16000 + Math.random() * 18000;
        walk();
      }
    },
    hop() {
      return tweens.add(450, (k) => { root.position.y = PERCH.y + Math.sin(k * Math.PI) * 0.3; }, { easing: ease.linear });
    },
  };
}
