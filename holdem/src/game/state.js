// The whole game as a state machine. startHand() and act() change state at
// once and return the list of events the UI should animate, in order.

import { makeDeck, shuffle } from './deck.js';
import { evaluate } from './evaluator.js';
import * as rules from './betting.js';

export const BLIND_LEVELS = [
  [10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000],
];

const STREETS = ['preflop', 'flop', 'turn', 'river'];

export class Game {
  constructor({ players, startingStack = 1000, handsPerLevel = 5, antes = true, blindScale = 1, rng = Math.random }) {
    this.rng = rng;
    this.blindScale = blindScale; // multiplies every blind level, for tables played with bigger stacks
    this.handsPerLevel = handsPerLevel;
    this.antes = antes;
    this.ante = 0; // dead money in the pot, not part of anyone's bet
    this.players = players.map((p) => ({
      ...p, stack: startingStack, bet: 0, total: 0, folded: false, allIn: false, out: false, acted: false, hole: [],
    }));
    this.handNo = 0;
    this.level = 0;
    this.dealer = -1;
    this.street = 'idle';
    this.board = [];
    this.actor = null;
    this.raises = 0; // bets and raises on the current street
    this.over = false;
    this.places = []; // seats in the order they were knocked out
  }

  get blinds() {
    return BLIND_LEVELS[this.level].map((b) => b * this.blindScale);
  }

  /** One ante per hand, paid by the dealer, so it rotates with the deal. */
  get anteSize() {
    return this.antes ? this.blinds[0] : 0;
  }

  get pot() {
    return this.players.reduce((sum, p) => sum + p.total - p.bet, this.ante);
  }

  get potWithBets() {
    return this.players.reduce((sum, p) => sum + p.total, this.ante);
  }

  nextSeat(from, test = (p) => !p.out) {
    const n = this.players.length;
    for (let k = 1; k <= n; k++) {
      const i = (from + k + n) % n;
      if (test(this.players[i], i)) return i;
    }
    return null;
  }

  emit(type, data = {}) {
    this.events.push({
      type,
      ...data,
      snap: {
        stacks: this.players.map((p) => p.stack),
        bets: this.players.map((p) => p.bet),
        folded: this.players.map((p) => p.folded),
        pot: this.pot,
      },
    });
  }

  startHand() {
    if (this.over) throw new Error('Game is over');
    if (this.street !== 'idle') throw new Error('A hand is already running');
    this.events = [];
    this.handNo++;
    const level = Math.min(Math.floor((this.handNo - 1) / this.handsPerLevel), BLIND_LEVELS.length - 1);
    const levelUp = level > this.level;
    this.level = level;

    for (const p of this.players) {
      Object.assign(p, { bet: 0, total: 0, folded: p.out, allIn: false, acted: false, hole: [] });
    }
    this.board = [];
    this.raises = 0;
    this.deck = shuffle(makeDeck(), this.rng);
    this.dealer = this.nextSeat(this.dealer);
    const headsUp = this.players.filter((p) => !p.out).length === 2;
    const sb = headsUp ? this.dealer : this.nextSeat(this.dealer);
    const bb = this.nextSeat(sb);
    const [small, big] = this.blinds;
    this.street = 'preflop';
    this.currentBet = big;
    this.minRaise = big;

    this.emit('hand', { handNo: this.handNo, dealer: this.dealer, sb, bb, blinds: this.blinds, anteSize: this.anteSize, levelUp });
    // A dealer too short to cover the ante and a big blind is let off.
    const dealer = this.players[this.dealer];
    if (this.anteSize && dealer.stack >= this.anteSize + big) {
      dealer.stack -= this.anteSize;
      this.ante = this.anteSize;
      this.emit('ante', { seat: this.dealer, amount: this.ante });
    }
    for (const [seat, amount] of [[sb, small], [bb, big]]) {
      const paid = rules.commit(this.players[seat], amount);
      this.emit('blind', { seat, amount: paid });
    }

    const order = [];
    for (let i = sb, k = 0; k < this.players.filter((p) => !p.out).length; k++, i = this.nextSeat(i)) order.push(i);
    for (let round = 0; round < 2; round++) for (const i of order) this.players[i].hole.push(this.deck.pop());
    this.emit('deal', { order });

    this.advance(bb);
    return this.events;
  }

  legalActions(seat = this.actor) {
    return rules.legalActions(this.players, seat, this);
  }

  /** action: {type: 'fold' | 'check' | 'call' | 'raise', amount?: raise-to total} */
  act(action) {
    const seat = this.actor;
    if (seat === null) throw new Error('Nobody is waiting to act');
    const p = this.players[seat];
    const legal = this.legalActions(seat);
    this.events = [];
    let { type } = action;
    let amount = 0;

    if (type === 'fold') {
      p.folded = true;
    } else if (type === 'check') {
      if (!legal.canCheck) throw new Error('Cannot check');
    } else if (type === 'call') {
      if (legal.canCheck) type = 'check';
      else amount = rules.commit(p, legal.toCall);
    } else if (type === 'raise') {
      if (!legal.canRaise) throw new Error('Cannot raise');
      const to = Math.round(Math.max(legal.minRaiseTo, Math.min(action.amount, legal.maxRaiseTo)));
      const size = to - this.currentBet;
      if (this.currentBet === 0) type = 'bet';
      rules.commit(p, to - p.bet);
      amount = to;
      if (size >= this.minRaise) {
        this.minRaise = size;
        for (const q of this.players) if (q !== p) q.acted = false;
      }
      this.currentBet = to;
      this.raises++;
    } else {
      throw new Error(`Unknown action ${type}`);
    }
    p.acted = true;
    this.emit('action', { seat, action: type, amount, allIn: p.allIn && type !== 'fold' });
    this.advance(seat);
    return this.events;
  }

  /** Finds the next player to act, dealing streets until there is one. */
  advance(from) {
    this.actor = null;
    for (;;) {
      if (this.players.filter(rules.isLive).length === 1) return this.finish(false);
      const next = this.nextSeat(from, (_, i) => rules.needsAction(this.players, i, this.currentBet));
      if (next !== null) {
        this.actor = next;
        return undefined;
      }
      this.collect();
      if (this.street === 'river') return this.finish(true);
      this.street = STREETS[STREETS.indexOf(this.street) + 1];
      const start = this.board.length;
      this.deck.pop(); // burn
      const count = this.street === 'flop' ? 3 : 1;
      for (let i = 0; i < count; i++) this.board.push(this.deck.pop());
      this.emit('board', {
        street: this.street,
        start,
        cards: this.board.slice(start),
        allIn: this.players.filter(rules.canAct).length < 2,
      });
      from = this.dealer;
    }
  }

  collect() {
    const hadBets = this.players.some((p) => p.bet > 0);
    for (const p of this.players) {
      p.bet = 0;
      p.acted = false;
    }
    this.currentBet = 0;
    this.raises = 0;
    this.minRaise = this.blinds[1];
    if (hadBets) this.emit('collect');
  }

  finish(showdown) {
    if (this.players.some((p) => p.bet > 0)) this.collect();
    this.street = 'idle';
    this.actor = null;
    const results = this.players.map((p) => (showdown && rules.isLive(p) ? evaluate([...p.hole, ...this.board]) : null));
    if (showdown) {
      this.emit('showdown', {
        hands: results.flatMap((result, seat) => (result ? [{ seat, cards: this.players[seat].hole, name: result.name }] : [])),
      });
    }

    const built = rules.buildPots(this.players);
    if (this.ante) {
      built[0].amount += this.ante;
      built[0].refund = false;
      this.ante = 0;
    }
    const pots = built.map((pot) => {
      let winners = pot.eligible;
      if (showdown && winners.length > 1) {
        const best = Math.max(...winners.map((i) => results[i].score));
        winners = winners.filter((i) => results[i].score === best);
      }
      const shares = rules.splitPot(pot.amount, winners, this.dealer, this.players.length);
      const top = showdown && !pot.refund ? results[winners[0]] : null;
      return { amount: pot.amount, refund: pot.refund, winners, shares, handName: top?.name ?? null, cards: top?.cards ?? [] };
    });

    const stacksBefore = this.players.map((p) => p.stack);
    for (const pot of pots) for (const { seat, amount } of pot.shares) this.players[seat].stack += amount;
    for (const p of this.players) p.total = 0;
    this.emit('award', { pots, showdown, stacksBefore });

    // Players knocked out on the same hand are ranked by their starting stack.
    const busted = this.players
      .map((p, i) => i)
      .filter((i) => !this.players[i].out && this.players[i].stack === 0);
    for (const i of busted) {
      this.players[i].out = true;
      this.places.push(i);
    }
    if (busted.length) this.emit('eliminated', { seats: busted });

    const human = this.players.findIndex((p) => p.isHuman);
    const left = this.players.filter((p) => !p.out).length;
    if ((human >= 0 && this.players[human].out) || left <= 1) {
      this.over = true;
      const won = human >= 0 && !this.players[human].out;
      this.emit('gameover', { won, place: won ? 1 : left + 1 });
    }
  }
}
