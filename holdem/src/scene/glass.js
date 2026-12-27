import * as THREE from 'three';
import { toon } from './materials.js';

const beerGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.3, 12);
const foamGeo = new THREE.CylinderGeometry(0.128, 0.122, 0.09, 12);
const handleGeo = new THREE.TorusGeometry(0.085, 0.022, 6, 12, Math.PI);

/** A little mug of something amber. */
export function createGlass(stout = false) {
  const g = new THREE.Group();
  const beer = new THREE.Mesh(beerGeo, toon(stout ? 0x2a140a : 0xf2a71b));
  beer.position.y = 0.15;
  const foam = new THREE.Mesh(foamGeo, toon(0xfff6dd));
  foam.position.y = 0.34;
  const handle = new THREE.Mesh(handleGeo, toon(0xfff6dd));
  handle.position.set(0.11, 0.17, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(beer, foam, handle);
  return g;
}
