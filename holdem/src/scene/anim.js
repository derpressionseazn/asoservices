// Tiny tween system driven by the render loop. clear() settles every pending
// promise so a restart never leaves an old game loop hanging.

export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
};

export class Tweens {
  constructor() {
    this.items = new Set();
  }

  /** Calls update(k) with eased k from 0 to 1 over `ms`, after `delay`. */
  add(ms, update, { delay = 0, easing = ease.inOut } = {}) {
    return new Promise((resolve) => {
      this.items.add({ t: -delay, ms: Math.max(1, ms), update, easing, resolve });
    });
  }

  wait(ms) {
    return this.add(ms, () => {});
  }

  step(dt) {
    for (const it of this.items) {
      it.t += dt;
      if (it.t < 0) continue;
      const k = Math.min(1, it.t / it.ms);
      it.update(it.easing(k));
      if (k >= 1) {
        this.items.delete(it);
        it.resolve();
      }
    }
  }

  clear() {
    for (const it of this.items) it.resolve();
    this.items.clear();
  }
}
