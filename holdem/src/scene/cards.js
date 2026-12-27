import * as THREE from 'three';
import { canvasTexture } from './materials.js';
import { RANK_LABELS, SUIT_SYMBOLS } from '../game/deck.js';

export const CARD_W = 0.8;
export const CARD_H = 1.12;
const TEX_W = 160;
const TEX_H = 224;
const SUIT_COLORS = ['#1f2440', '#e0314b', '#1769d6', '#14844a']; // four-colour deck, easier on phones

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

const material = (tex) => new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5 });
const faces = new Map();
let back;

function faceMaterial({ r, s }) {
  const key = r * 4 + s;
  if (!faces.has(key)) {
    faces.set(key, material(canvasTexture(TEX_W, TEX_H, (c) => {
      roundRect(c, 2, 2, TEX_W - 4, TEX_H - 4, 20);
      c.fillStyle = '#fffdf6';
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = '#2b2b45';
      c.stroke();
      c.fillStyle = SUIT_COLORS[s];
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.font = '900 88px system-ui, sans-serif';
      c.fillText(RANK_LABELS[r], TEX_W / 2, 92);
      c.font = '112px system-ui, sans-serif';
      c.fillText(SUIT_SYMBOLS[s], TEX_W / 2, 196);
    })));
  }
  return faces.get(key);
}

function backMaterial() {
  back ||= material(canvasTexture(TEX_W, TEX_H, (c) => {
    roundRect(c, 2, 2, TEX_W - 4, TEX_H - 4, 20);
    c.fillStyle = '#fffdf6';
    c.fill();
    roundRect(c, 12, 12, TEX_W - 24, TEX_H - 24, 14);
    c.fillStyle = '#7b4dff';
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = '#a586ff';
    c.lineWidth = 10;
    for (let i = -TEX_H; i < TEX_W + TEX_H; i += 34) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + TEX_H, TEX_H);
      c.stroke();
    }
    c.restore();
    c.beginPath();
    c.arc(TEX_W / 2, TEX_H / 2, 34, 0, Math.PI * 2);
    c.fillStyle = '#ffd23f';
    c.fill();
  }));
  return back;
}

const geometry = new THREE.PlaneGeometry(CARD_W, CARD_H);

/** A card lies flat on the table. rotation.z = PI turns it face down. */
export function createCard(card) {
  const group = new THREE.Group();
  const front = new THREE.Mesh(geometry, card ? faceMaterial(card) : backMaterial());
  front.rotation.x = -Math.PI / 2;
  front.position.y = 0.004;
  const rear = new THREE.Mesh(geometry, backMaterial());
  rear.rotation.set(Math.PI / 2, 0, Math.PI);
  rear.position.y = -0.004;
  group.add(front, rear);
  group.rotation.order = 'YXZ';
  group.setFace = (c) => { front.material = faceMaterial(c); };
  return group;
}
