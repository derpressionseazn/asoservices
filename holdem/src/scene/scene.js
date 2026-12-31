import * as THREE from 'three';
import { Tweens, ease } from './anim.js';
import { toon, canvasTexture } from './materials.js';
import { SEATS, DEALER, GLASSES, POT, DECK, MUCK, BOARD_Z, boardX } from './layout.js';
import { buildTable, buildKitchen } from './table.js';
import { createCard } from './cards.js';
import { buildPoolTable, buildPub } from './pub.js';
import { buildBoatTable, buildBoat } from './boat.js';
import { buildCasinoTable, buildCasino } from './casino.js';
import { createPile, disposePile } from './chips.js';
import { createCharacter } from './characters.js';
import { createNigel } from './cat.js';
import { createGlass } from './glass.js';

// How to build each place, and the colour beyond its walls.
const VENUES = {
  kitchen: { build: () => [buildTable(), buildKitchen()], sky: 0x8ed8f0 },
  pub: { build: () => [buildPoolTable(), buildPub()], sky: 0x2a1a14 },
  boat: { build: () => [buildBoatTable(), buildBoat()], sky: 0x2c4488 },
  casino: { build: () => [buildCasinoTable(), buildCasino()], sky: 0x1c070d },
};

const v3 = (x, z, y = 0) => new THREE.Vector3(x, y, z);
const HERO_SCALE = 1.35;
const DOWN = Math.PI;

export class TableScene {
  constructor(canvas, profiles) {
    this.canvas = canvas;
    this.tweens = new Tweens();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x8ed8f0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.5, 80);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xc9986a, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(3, 8, 6);
    this.scene.add(sun);
    this.venues = {};

    this.people = new Map(); // built the first time someone sits down
    this.characters = [];
    this.level = 'kitchen';

    this.hole = SEATS.map(() => []);
    this.board = [];
    this.betPiles = [];
    this.betAmounts = SEATS.map(() => 0);
    this.stackPiles = [];
    this.stackAmounts = [];
    this.potPile = null;
    this.potAmount = 0;
    this.moving = new Set();
    this.epoch = 0; // bumps when a hand is cleared, so late animations give up

    this.nigel = createNigel(this.tweens);
    this.scene.add(this.nigel.root);
    this.glasses = SEATS.map(() => []);

    this.dealer = this.makeDealerPuck();
    this.buildDeckPile();
    this.onResize = () => {};
    this.setLevel('kitchen', profiles.slice(0, SEATS.length - 1));

    this.clock = performance.now();
    this.renderer.setAnimationLoop((now) => {
      const dt = Math.min(64, now - this.clock);
      this.clock = now;
      this.tweens.step(dt);
      for (const c of this.characters) c?.idle(now);
      this.nigel.idle(now);
      this.renderer.render(this.scene, this.camera);
    });
  }

  /** A head-and-shoulders picture of a character, as a data URL. */
  portrait(profile) {
    const studio = new THREE.Scene();
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(3, 8, 6);
    studio.add(new THREE.HemisphereLight(0xffffff, 0xc9986a, 1.7), sun);
    const c = createCharacter(profile, this.tweens);
    c.seatAt(3);
    c.idle(0);
    studio.add(c.root);
    const camera = new THREE.PerspectiveCamera(19, 1, 0.5, 20);
    camera.position.set(0, 0.8 + 2.5, -0.4 + 4.33);
    camera.lookAt(0, 0.8, -0.4);
    const ratio = this.renderer.getPixelRatio();
    const background = this.renderer.getClearColor(new THREE.Color()).getHex();
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(144, 144, false);
    this.renderer.setClearColor(0xf3ecdd);
    this.renderer.render(studio, camera);
    const url = this.renderer.domElement.toDataURL();
    this.renderer.setClearColor(background);
    this.renderer.setPixelRatio(ratio);
    this.resize();
    return url;
  }

  /** Swaps the room and table, and seats the cast. */
  setLevel(level, cast) {
    this.level = level;
    if (!this.venues[level]) {
      const venue = new THREE.Group();
      venue.add(...VENUES[level].build());
      this.venues[level] = venue;
      this.scene.add(venue);
    }
    for (const [id, venue] of Object.entries(this.venues)) venue.visible = id === level;
    this.renderer.setClearColor(VENUES[level].sky);
    this.nigel.root.visible = level === 'kitchen';
    GLASSES.forEach((_, seat) => this.setDrinks(seat, 0));

    for (const c of this.people.values()) c.root.visible = false;
    this.characters = [];
    for (const p of cast) {
      let c = this.people.get(p.id);
      if (!c) {
        c = createCharacter(p, this.tweens);
        this.scene.add(c.root);
        this.people.set(p.id, c);
      }
      const [x, z] = SEATS[p.seat].body;
      c.root.position.set(x, 0, z);
      c.root.visible = true;
      c.seatAt(p.seat);
      this.characters[p.seat] = c;
    }
    this.resize();
  }

  /** One glass on the table per drink, up to four. */
  setDrinks(seat, drinks) {
    const [x, z] = GLASSES[seat];
    const row = this.glasses[seat];
    const want = Math.min(4, drinks);
    while (row.length > want) this.scene.remove(row.pop());
    while (row.length < want) {
      const glass = createGlass(this.level === 'pub');
      glass.position.set(x + (row.length % 2) * 0.3, 0, z + Math.floor(row.length / 2) * 0.3);
      this.scene.add(glass);
      row.push(glass);
    }
  }

  makeDealerPuck() {
    const tex = canvasTexture(64, 64, (c) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, 64, 64);
      c.fillStyle = '#222';
      c.font = '900 44px system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('D', 32, 35);
    });
    const puck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20),
      [toon(0xffd23f), new THREE.MeshBasicMaterial({ map: tex }), toon(0xffd23f)],
    );
    puck.visible = false;
    this.scene.add(puck);
    return puck;
  }

  buildDeckPile() {
    this.deck = new THREE.Group();
    this.deck.visible = false;
    for (let i = 0; i < 4; i++) {
      const c = createCard(null);
      c.position.set(i * 0.012, 0.02 + i * 0.025, 0);
      c.scale.setScalar(0.6);
      this.deck.add(c);
    }
    this.scene.add(this.deck);
  }

  // ---------- camera ----------

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    const cam = this.camera;
    cam.aspect = w / h;
    cam.clearViewOffset();
    const elevation = THREE.MathUtils.degToRad(cam.aspect < 1 ? 51 : 44);
    const dir = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation));
    // Everything that must stay on screen.
    const points = [
      [-3.62, 0.3, 1.25], [3.62, 0.3, 1.25], [-3.62, 0.3, -2.05], [3.62, 0.3, -2.05], // the side seats' shoulders
      [-2.9, 2.15, -2.05], [2.9, 2.15, -2.05], [0, 2.2, -4.2], [-2.2, 0.8, -3.5], [2.2, 0.8, -3.5],
      [0, 0, 4.45], [0, 0, -3.9], // 4.45 leaves room for your nameplate
    ].map((p) => new THREE.Vector3(...p));
    // Keep the skyline windows in frame unless that would shrink the table on a short screen.
    if (h > 420) points.push(new THREE.Vector3(-3.6, 2.75, -7.3), new THREE.Vector3(3.6, 2.75, -7.3));

    const bounds = (d) => {
      cam.position.copy(dir).multiplyScalar(d);
      cam.lookAt(0, 0, 0);
      cam.updateMatrixWorld();
      cam.updateProjectionMatrix();
      const box = new THREE.Box2();
      for (const p of points) {
        const q = p.clone().project(cam);
        box.expandByPoint(new THREE.Vector2(q.x, q.y));
      }
      return box;
    };
    let lo = 5;
    let hi = 70;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      const b = bounds(mid);
      if (b.max.x - b.min.x > 1.99 || b.max.y - b.min.y > 1.9) lo = mid;
      else hi = mid;
    }
    const center = bounds(hi).getCenter(new THREE.Vector2());
    cam.setViewOffset(w, h, (center.x * w) / 2, (-center.y * h) / 2, w, h);
    cam.updateProjectionMatrix();
    for (const c of this.characters) c?.lookAt(cam.position);
    this.onResize();
  }

  /** If (x, y) in canvas pixels is on Nigel, returns where to put a bubble. */
  hitNigel(x, y) {
    const { position, visible } = this.nigel.root;
    if (!visible) return null;
    const at = this.project(position.x, position.y + 0.55, position.z);
    return Math.hypot(x - at.x, y - at.y) < 44 ? this.project(position.x, position.y + 1.3, position.z) : null;
  }

  /** World point to CSS pixels relative to the canvas. */
  project(x, y, z) {
    const q = new THREE.Vector3(x, y, z).project(this.camera);
    return {
      x: ((q.x + 1) / 2) * this.canvas.clientWidth,
      y: ((1 - q.y) / 2) * this.canvas.clientHeight,
    };
  }

  // ---------- cards ----------

  holePosition(seat, i, shown) {
    const [x, z] = SEATS[seat].cards;
    const hero = seat === 0;
    const spread = hero ? 0.57 : shown ? 0.37 : 0.24;
    const inward = shown && !hero ? -Math.sign(x) * 0.14 : 0; // clear of chips and hair
    return v3(x + inward + (i ? spread : -spread), z, 0.03 + i * 0.012);
  }

  async fly(mesh, to, ms, { delay = 0, arc = 0.8 } = {}) {
    const from = mesh.position.clone();
    await this.tweens.add(ms, (k) => {
      mesh.position.lerpVectors(from, to, k);
      mesh.position.y += Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * arc;
    }, { delay, easing: ease.out });
  }

  flip(mesh, faceUp, delay = 0) {
    const from = mesh.rotation.z;
    const to = faceUp ? 0 : DOWN;
    const y = mesh.position.y;
    return this.tweens.add(330, (k) => {
      mesh.rotation.z = from + (to - from) * k;
      mesh.position.y = y + Math.sin(k * Math.PI) * 0.6;
    }, { delay });
  }

  async dealHole(seat, i, card, delay = 0) {
    const mesh = createCard(card);
    mesh.position.set(this.deck.position.x, 0.3, this.deck.position.z);
    mesh.rotation.z = DOWN;
    mesh.scale.setScalar(seat === 0 ? HERO_SCALE : 0.8);
    mesh.visible = false;
    this.scene.add(mesh);
    this.hole[seat][i] = mesh;
    await this.tweens.wait(delay);
    if (this.hole[seat][i] !== mesh) return;
    mesh.visible = true;
    await this.fly(mesh, this.holePosition(seat, i), 260);
    if (seat === 0 && card) await this.flip(mesh, true);
  }

  async revealHole(seat, cards, delay = 0) {
    await Promise.all(this.hole[seat].map(async (mesh, i) => {
      if (!mesh) return;
      mesh.setFace(cards[i]);
      const to = this.holePosition(seat, i, true);
      if (seat !== 0) mesh.scale.setScalar(0.92);
      await this.fly(mesh, to, 200, { delay, arc: 0.1 });
      if (Math.abs(mesh.rotation.z) > 0.1) await this.flip(mesh, true, i * 90);
    }));
  }

  async discard(seat) {
    const meshes = this.hole[seat];
    this.hole[seat] = [];
    await Promise.all(meshes.map(async (mesh) => {
      if (Math.abs(mesh.rotation.z) < 0.1) await this.flip(mesh, false);
      await this.fly(mesh, v3(...MUCK, 0.1), 300, { arc: 0.4 });
      this.scene.remove(mesh);
    }));
  }

  /** Tap-to-peek on your own cards. */
  toggleHeroCards() {
    for (const mesh of this.hole[0]) this.flip(mesh, Math.abs(mesh.rotation.z) > 1);
  }

  async dealBoard(index, card, delay = 0) {
    const mesh = createCard(card);
    mesh.position.set(this.deck.position.x, 0.3, this.deck.position.z);
    mesh.rotation.z = DOWN;
    mesh.visible = false;
    mesh.card = card;
    this.scene.add(mesh);
    this.board[index] = mesh;
    await this.tweens.wait(delay);
    if (this.board[index] !== mesh) return;
    mesh.visible = true;
    await this.fly(mesh, v3(boardX(index), BOARD_Z, 0.03), 300);
    await this.flip(mesh, true);
  }

  /** Lifts the cards that make up a winning hand. */
  highlight(cards, winnerSeats) {
    const used = new Set(cards.map((c) => c.r * 4 + c.s));
    const meshes = this.board.filter((m) => used.has(m.card.r * 4 + m.card.s));
    for (const seat of winnerSeats) meshes.push(...this.hole[seat]);
    return Promise.all(meshes.map((m) => {
      const y = m.position.y;
      return this.tweens.add(350, (k) => { m.position.y = y + 0.3 * k; }, { easing: ease.outBack });
    }));
  }

  // ---------- chips ----------

  removePile(pile) {
    if (!pile) return;
    this.scene.remove(pile);
    disposePile(pile);
  }

  rebuild(old, amount, x, z) {
    this.removePile(old);
    const pile = createPile(amount, this.chipUnit ?? 1);
    pile.position.set(x, 0, z);
    this.scene.add(pile);
    return pile;
  }

  setStack(seat, amount) {
    if (this.stackAmounts[seat] === amount) return;
    this.stackAmounts[seat] = amount;
    this.stackPiles[seat] = this.rebuild(this.stackPiles[seat], amount, ...SEATS[seat].stack);
  }

  async slidePile(amount, from, to, ms = 340, delay = 0) {
    const pile = createPile(amount, this.chipUnit ?? 1);
    pile.position.set(from[0], 0, from[1]);
    this.scene.add(pile);
    this.moving.add(pile);
    await this.fly(pile, v3(to[0], to[1]), ms, { delay, arc: 0.5 });
    this.moving.delete(pile);
    this.removePile(pile);
  }

  async setBet(seat, amount) {
    const delta = amount - this.betAmounts[seat];
    if (delta <= 0) return;
    this.betAmounts[seat] = amount;
    await this.slidePile(delta, SEATS[seat].stack, SEATS[seat].bet);
    if (this.betAmounts[seat] !== amount) return;
    this.betPiles[seat] = this.rebuild(this.betPiles[seat], amount, ...SEATS[seat].bet);
  }

  setPot(amount) {
    this.potAmount = amount;
    this.potPile = this.rebuild(this.potPile, amount, ...POT);
  }

  async collectBets(potTotal) {
    const jobs = [];
    this.betAmounts.forEach((amount, seat) => {
      if (!amount) return;
      this.betAmounts[seat] = 0;
      this.removePile(this.betPiles[seat]);
      this.betPiles[seat] = null;
      jobs.push(this.slidePile(amount, SEATS[seat].bet, POT));
    });
    const { epoch } = this;
    await Promise.all(jobs);
    if (epoch === this.epoch) this.setPot(potTotal);
  }

  async awardChips(seat, amount) {
    this.setPot(Math.max(0, this.potAmount - amount));
    await this.slidePile(amount, POT, SEATS[seat].stack, 620);
  }

  /** The ante goes straight into the middle; it is not a bet. */
  async payAnte(seat, amount) {
    const { epoch } = this;
    await this.slidePile(amount, SEATS[seat].stack, POT);
    if (epoch === this.epoch) this.setPot(this.potAmount + amount);
  }

  async moveDealer(seat) {
    const puck = v3(...DEALER[seat], 0.05);
    const deck = v3(...DECK[seat]);
    if (!this.dealer.visible) {
      this.dealer.visible = this.deck.visible = true;
      this.dealer.position.copy(puck);
      this.deck.position.copy(deck);
      return;
    }
    await Promise.all([this.fly(this.dealer, puck, 420), this.fly(this.deck, deck, 480)]);
  }

  clearHand() {
    this.epoch++;
    for (const m of [...this.hole.flat(), ...this.board]) if (m) this.scene.remove(m);
    this.hole = SEATS.map(() => []);
    this.board = [];
    for (const p of this.betPiles) this.removePile(p);
    for (const p of this.moving) this.removePile(p);
    this.moving.clear();
    this.betPiles = [];
    this.betAmounts = SEATS.map(() => 0);
    this.setPot(0);
  }

  reset() {
    this.tweens.clear();
    this.clearHand();
    this.dealer.visible = this.deck.visible = false;
    GLASSES.forEach((_, seat) => this.setDrinks(seat, 0));
    for (const c of this.characters) c?.reset();
  }
}
