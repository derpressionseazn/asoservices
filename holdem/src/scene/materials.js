import * as THREE from 'three';

// A 3-step gradient gives the flat "cartoon" lighting bands.
const gradient = new THREE.DataTexture(new Uint8Array([130, 190, 255]), 3, 1, THREE.RedFormat);
gradient.needsUpdate = true;

const cache = new Map();
export function toon(color) {
  if (!cache.has(color)) cache.set(color, new THREE.MeshToonMaterial({ color, gradientMap: gradient }));
  return cache.get(color);
}

const flatCache = new Map();
export function flat(color) {
  if (!flatCache.has(color)) flatCache.set(color, new THREE.MeshBasicMaterial({ color }));
  return flatCache.get(color);
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
