// The HTML layer: nameplates, bet tags, bubbles, messages and the action bar.

import { SEATS, POT } from './scene/layout.js';

const $ = (id) => document.getElementById(id);

/** How much longer than the base time a chat bubble stays up. */
const LINGER_MS = 2000;

export class UI {
  constructor(scene, { onPlateTap }) {
    this.scene = scene;
    this.cast = [];
    this.hud = $('hud');
    this.seats = SEATS.map((_, seat) => {
      const plate = document.createElement(seat ? 'button' : 'div');
      plate.className = 'plate';
      plate.style.setProperty('--seat', '#22a86b');
      const name = document.createElement('b');
      name.textContent = 'You';
      const info = document.createElement('span');
      plate.append(name, info);
      if (seat) plate.addEventListener('click', () => this.cast[seat] && onPlateTap(this.cast[seat]));
      const tag = document.createElement('div');
      tag.className = 'chip-tag';
      tag.hidden = true;
      this.hud.append(plate, tag);
      return { plate, name, info, tag };
    });
    scene.onResize = () => this.layout();
    this.layout();
  }

  /** Puts names and colours on the plates for whoever is playing. */
  setCast(cast, me = null, playerName = '') {
    this.cast = [];
    for (const p of cast) this.cast[p.seat] = p;
    this.seats.forEach(({ plate, name }, seat) => {
      const p = seat ? this.cast[seat] : me?.profile;
      plate.hidden = Boolean(seat) && !p; // a smaller table leaves chairs empty
      plate.style.setProperty('--seat', p?.css ?? '#22a86b');
      const dot = document.createElement('i');
      dot.className = 'dot';
      if (!seat && me) {
        const face = document.createElement('img');
        face.src = me.portrait;
        face.alt = '';
        name.replaceChildren(face, playerName || p.name);
      } else name.replaceChildren(dot, p?.name ?? (playerName || 'You'));
    });
    this.layout();
  }

  place(el, point, halfWidth = 0) {
    const width = this.hud.clientWidth;
    el.style.left = `${Math.max(halfWidth + 3, Math.min(width - halfWidth - 3, point.x))}px`;
    el.style.top = `${point.y}px`;
  }

  layout() {
    this.seats.forEach(({ plate, tag }, seat) => {
      const { body, bet } = SEATS[seat];
      // The far seats wear their plate on their chest so it clears their cards.
      const far = body && body[1] < 0;
      const anchor = body ? this.scene.project(body[0], far ? 0.48 : -0.25, body[1] + (far ? 0.37 : 0.55)) : this.scene.project(0, 0, 3.5);
      this.place(plate, anchor, plate.offsetWidth / 2);
      this.place(tag, this.scene.project(bet[0], 0, bet[1] + 0.38));
    });
    this.place($('pot-label'), this.scene.project(POT[0], 0, POT[1] + 0.58));
    // Messages go on the empty floor below you when there is room for them.
    const you = this.seats[0].plate;
    $('toast').classList.toggle('low', this.hud.clientHeight - parseFloat(you.style.top) - you.offsetHeight > 78);
    const peek = $('peek-zone');
    const a = this.scene.project(-1.15, 0, 1.85);
    const b = this.scene.project(1.15, 0, 3.3);
    peek.style.width = `${b.x - a.x}px`;
    peek.style.height = `${Math.max(48, b.y - a.y)}px`;
    this.place(peek, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  }

  /** Draws stacks, bets and pot from a game event snapshot. */
  update(snap, players, activeSeat = null) {
    this.seats.forEach(({ plate, info, tag }, seat) => {
      const p = players[seat];
      if (!p) { tag.hidden = true; return; }
      const stack = snap.stacks[seat];
      const out = p.out;
      const folded = snap.folded[seat] && !out;
      const money = out ? 'Out' : folded ? `${stack} · fold` : stack === 0 ? 'ALL IN' : `${stack}`;
      info.textContent = p.drinks && !out ? `${money} 🍺${p.drinks}` : money;
      plate.classList.toggle('out', out);
      plate.classList.toggle('folded', Boolean(folded));
      plate.classList.toggle('active', seat === activeSeat);
      tag.hidden = !snap.bets[seat];
      tag.textContent = snap.bets[seat];
    });
    // A drink count can widen a plate enough to push it off a narrow screen.
    this.layout();
    const pot = $('pot-label');
    pot.hidden = !snap.pot;
    pot.textContent = `Pot ${snap.pot}`;
  }

  setWinners(seats) {
    this.seats.forEach(({ plate }, i) => {
      plate.classList.toggle('winner', seats.includes(i));
      if (seats.length) plate.classList.remove('active', 'folded');
    });
  }

  /**
   * A bubble over someone's head. `action` is the bold game move, `speech` what
   * they say. Tells are a small icon beside the head instead.
   */
  bubble(seat, action, { speech = '', tell = false, ms = 1500 } = {}) {
    const el = document.createElement('div');
    el.className = `bubble${tell ? ' tell' : ''}${speech ? ' speech' : ''}`;
    if (action) {
      const strong = document.createElement('strong');
      strong.textContent = action;
      el.append(strong);
    }
    if (speech) el.append(speech);
    const { body } = SEATS[seat];
    let point = body ? this.scene.project(body[0], body[1] < 0 ? 1.6 : 1.42, body[1] - 0.6) : this.scene.project(0, 0, 1.9);
    if (tell) point = { x: point.x + (point.x > this.hud.clientWidth / 2 ? -52 : 52), y: point.y + 34 };
    else this.seats[seat].bubble?.remove();
    this.hud.append(el);
    const half = el.offsetWidth / 2;
    this.place(el, { x: point.x, y: Math.max(el.offsetHeight + 4, point.y) }, half);
    // Keep the tail under the bubble pointing at the speaker.
    const shift = point.x - parseFloat(el.style.left);
    el.style.setProperty('--tail', `${Math.max(16 - half, Math.min(half - 16, shift))}px`);
    if (!tell) this.seats[seat].bubble = el;
    setTimeout(() => el.remove(), tell ? ms : ms + LINGER_MS);
  }

  /** A short-lived bubble at any point on the table view. */
  floating(point, text) {
    const el = document.createElement('div');
    el.className = 'bubble';
    el.textContent = text;
    this.hud.append(el);
    this.place(el, { x: point.x, y: Math.max(40, point.y) }, el.offsetWidth / 2);
    setTimeout(() => el.remove(), 1600 + LINGER_MS);
  }

  clearBubbles() {
    this.hud.querySelectorAll('.bubble').forEach((el) => el.remove());
  }

  toast(text, ms = 0) {
    const el = $('toast');
    clearTimeout(this.toastTimer);
    const show = (value) => {
      el.hidden = !value;
      el.textContent = value || '';
    };
    // Timed messages fall back to the lasting one (e.g. the winner banner).
    if (!ms) this.sticky = text;
    show(text);
    if (ms) this.toastTimer = setTimeout(() => show(this.sticky), ms);
  }

  status(text) {
    $('status').textContent = text;
  }

  setBlinds(handNo, [small, big], ante) {
    $('blinds').textContent = `Hand ${handNo} · Blinds ${small}/${big} · Ante ${ante}`;
  }

  setDealer(seat) {
    this.seats.forEach(({ plate }, i) => plate.classList.toggle('dealer', i === seat));
  }

  /** Shows the action buttons and resolves with the player's choice. */
  askAction({ legal, pot, currentBet, wobbly = false }) {
    const actions = $('actions');
    const panel = $('raise-panel');
    const slider = $('raise-slider');
    const confirm = $('raise-confirm');
    const call = $('call-btn');
    const raise = $('raise-btn');
    const fold = $('fold-btn');
    const verb = currentBet ? 'Raise' : 'Bet';
    const clamp = (v) => Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, Math.round(v)));

    fold.disabled = legal.canCheck;
    call.textContent = legal.canCheck ? 'Check' : legal.maxRaiseTo <= currentBet ? `All in ${legal.toCall}` : `Call ${legal.toCall}`;
    raise.textContent = verb;
    raise.disabled = !legal.canRaise;
    actions.hidden = false;

    return new Promise((resolve) => {
      const abort = new AbortController();
      const on = (el, type, fn) => el.addEventListener(type, fn, { signal: abort.signal });
      const done = (choice) => {
        abort.abort();
        actions.hidden = panel.hidden = true;
        this.cancelAction = null;
        resolve(choice);
      };
      this.cancelAction = () => done(null);

      const label = () => {
        const v = Number(slider.value);
        confirm.textContent = v >= legal.maxRaiseTo ? `All in ${v}` : currentBet ? `Raise to ${v}` : `Bet ${v}`;
      };
      on(fold, 'click', () => done({ type: 'fold' }));
      on(call, 'click', () => done({ type: 'call' }));
      on(raise, 'click', () => {
        slider.min = legal.minRaiseTo;
        slider.max = legal.maxRaiseTo;
        // After a few drinks your thumb is not to be trusted.
        slider.value = wobbly ? clamp(legal.minRaiseTo + Math.random() * (presets.half - legal.minRaiseTo)) : legal.minRaiseTo;
        label();
        panel.hidden = false;
      });
      on(slider, 'input', label);
      on($('raise-cancel'), 'click', () => { panel.hidden = true; });
      on(confirm, 'click', () => done({ type: 'raise', amount: Number(slider.value) }));
      const potAfterCall = pot + legal.toCall;
      const presets = {
        min: legal.minRaiseTo,
        half: clamp(currentBet + potAfterCall / 2),
        pot: clamp(currentBet + potAfterCall),
        max: legal.maxRaiseTo,
      };
      for (const button of panel.querySelectorAll('[data-preset]')) {
        on(button, 'click', () => {
          slider.value = presets[button.dataset.preset];
          label();
        });
      }
    });
  }

  /** Shows the big yellow button and resolves when it is tapped. */
  askNext(text) {
    const button = $('next-btn');
    button.textContent = text;
    button.hidden = false;
    return new Promise((resolve) => {
      const done = (value) => {
        button.hidden = true;
        button.onclick = null;
        this.cancelNext = null;
        resolve(value);
      };
      button.onclick = () => done(true);
      this.cancelNext = () => done(false);
    });
  }

  cancel() {
    this.cancelAction?.();
    this.cancelNext?.();
    this.clearBubbles();
    this.toast('');
    this.setWinners([]);
  }
}
