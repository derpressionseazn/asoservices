// Entry point: runs the game loop and turns game events into animation.

import { Game } from './game/state.js';
import { evaluate } from './game/evaluator.js';
import { PROFILES } from './ai/profiles.js';
import { LEVELS, MAX_OPPONENTS, awayWords } from './levels.js';
import { chooseStyle, pickTell } from './ai/style.js';
import { decide } from './ai/decide.js';
import { Script, betLine, isScary, LORE, KIN, STAR_SIGN, VENUE_LINES, ASKS, POUR_FOR_YOU, starTier } from './ai/dialogue.js';
import { STAGES, HANDS_PER_LEVEL, cleanName, formatTime, newRun, createClock, checkpoint, restore, loadRun, saveRun, seatTable, carryOut, dayOf } from './tournament.js';
import { startRanked, submitTime, topTimes, submitChips, topChips } from './board.js';
import { loadDaily, addWin } from './daily.js';
import { addDrink, drunkness, drunkLabel, slur, hazyHint } from './ai/drinks.js';
import { TableScene } from './scene/scene.js';
import { UI } from './ui.js';
import * as audio from './audio.js';

const $ = (id) => document.getElementById(id);
const HUMAN = 0;
const MOODS = {
  rae: 'sly', ashley: 'nervous', gretchen: 'happy', tara: 'wink',
  tony: 'happy', seamus: 'happy', austin: 'wink', brandon: 'sly', timothee: 'nervous', matt: 'happy', sian: 'sly', leslie: 'happy',
  megan: 'happy', john: 'happy', delaney: 'sly', kaela: 'happy', andy: 'wink', casey: 'happy', monica: 'wink',
};

const scene = new TableScene($('scene'), PROFILES);
const ui = new UI(scene, {
  onPlateTap: (p) => { if (game && !gone.has(p.seat) && $('overlay').hidden) speak(p.seat, 'poke'); },
});

let game;
let level = LEVELS.kitchen;
let cast = []; // the opponents (up to five), in seat order
let me = null; // the character you're playing, or null for plain "You"
let rivals = []; // ids of opponents you asked for; empty chairs are filled for you
const script = new Script();
let styles = [];
let betMood = []; // per seat: 'raise' or 'bluff' wording for the bet being made
let drinks = [0, 0, 0, 0, 0, 0];
let nextStarAsk = 2; // hand number
let tableScene = null; // a scripted moment to play once the cards are out
let tour = null; // the tournament run being played, or null for a single table
const clock = createClock();
const storage = (() => { try { return window.localStorage; } catch { return null; } })();
// Seats that have visibly left. The rules engine is ahead of the animation, so
// players[i].out would give away the result of an all-in before the cards land.
const gone = new Set();
let run = 0; // bumps on restart so an old loop stops quietly

const profileAt = (seat) => cast.find((p) => p.seat === seat);
const nameOf = (seat) => (seat === HUMAN ? 'You' : profileAt(seat).name);
const byId = (id) => PROFILES.find((p) => p.id === id);
const seated = () => game.players.map((_, i) => ({ out: gone.has(i), drinks: drinks[i] }));
const humanFolded = () => game.players[HUMAN].folded;
const pause = (ms) => scene.tweens.wait(humanFolded() ? ms * 0.55 : ms);

function newGame() {
  // A saved tournament table keeps the same people, so reloading can't reshuffle them.
  const saved = tour?.table;
  cast = saved
    ? saved.cast.map((id, i) => ({ ...byId(id), seat: i + 1 }))
    : level.cast(Math.random, me?.profile.id, tour ? [] : rivals);
  scene.setLevel(level.id, cast);
  ui.setCast(cast, me, tour?.name);
  script.away = awayWords(level, cast);
  $('app').dataset.level = level.id;
  // A new tournament table is set up at once: your chips carry over, and the
  // others' stacks and the blinds are sized to match.
  if (tour && !saved) tour.table = seatTable(tour, cast.map((p) => p.id));
  const table = tour?.table;
  scene.chipUnit = table?.scale ?? 1;
  game = new Game({
    players: [{ id: 'you', name: 'You', isHuman: true }, ...cast.map(({ id, name }) => ({ id, name }))],
    startingStack: 1000,
    handsPerLevel: tour ? HANDS_PER_LEVEL : 5,
    blindScale: table?.scale ?? 1,
  });
  if (table) restore(game, table);
  styles = [];
  gone.clear();
  nextStarAsk = 2;
  tableScene = null;
  drinks = saved?.drinks ? [...saved.drinks] : game.players.map(() => 0);
  drinks.forEach((count, seat) => setDrinks(seat, count));
  game.players.forEach((p, seat) => {
    if (p.out) gone.add(seat);
    if (scene.characters[seat]) scene.characters[seat].root.visible = !p.out;
  });
  const snap = { stacks: game.players.map((p) => p.stack), bets: game.players.map(() => 0), folded: game.players.map(() => false), pot: 0 };
  snap.stacks.forEach((amount, seat) => scene.setStack(seat, amount));
  ui.update(snap, seated());
  ui.setBlinds(Math.max(1, game.handNo), game.blinds, game.anteSize);
  showClock();
  ui.setDealer(-1);
}

// ---------- drinks ----------

function setDrinks(seat, count) {
  drinks[seat] = count;
  scene.setDrinks(seat, count);
  scene.characters[seat]?.setDrunk(drunkness(count));
  if (seat === HUMAN) {
    // Your own view starts to swim.
    const stage = $('stage');
    stage.style.setProperty('--drunk', drunkness(count));
    stage.classList.toggle('woozy', count >= 2);
  }
}

/** The winner of a pot has one more. */
function pourDrink(seat) {
  if (seat !== HUMAN && profileAt(seat).sober) return; // Casey has a seltzer instead
  const before = drunkLabel(drinks[seat]);
  setDrinks(seat, addDrink(drinks[seat]));
  scene.characters[seat]?.animate('sip');
  if (seat === HUMAN && drunkLabel(drinks[seat]) !== before) ui.status(`You drink up. You're ${drunkLabel(drinks[seat]).toLowerCase()}.`);
}

// ---------- characters ----------

const chance = (p) => Math.random() < p;
const present = () => cast.filter((p) => !gone.has(p.seat));
const someone = (exceptSeat) => {
  const pool = present().filter((p) => p.seat !== exceptSeat);
  return pool[Math.floor(Math.random() * pool.length)];
};

/** Long enough to read, short enough not to drag. */
const readingTime = (text) => 1500 + text.length * 42;

/** Shows a line over a character's head. Returns it, or null if they had none. */
function sayText(seat, line, action = '') {
  const text = slur(line, drinks[seat]);
  const ms = readingTime(text);
  ui.bubble(seat, action, { speech: text, ms });
  scene.characters[seat].talk(Math.min(2200, 350 + text.length * 32));
  return text;
}

function speak(seat, situation, vars, action) {
  const text = script.line(profileAt(seat).id, situation, vars);
  return text && sayText(seat, text, action);
}

/** Someone chips in a moment later, unless the game has moved on or restarted. */
function speakLater(seat, situation, vars, delay = 900) {
  const token = run;
  const hand = game.handNo;
  scene.tweens.wait(delay).then(() => {
    if (token === run && hand === game.handNo && !gone.has(seat)) speak(seat, situation, vars);
  });
}

async function playBanter() {
  const token = run;
  const hand = game.handNo;
  const exchange = script.banter(present().map((p) => p.id), familyHere() && chance(0.7));
  for (const [id, text] of exchange ?? []) {
    if (token !== run || hand !== game.handNo) return;
    sayText(seatOf(id), text);
    await scene.tweens.wait(readingTime(text) * 0.55);
  }
}

// ---------- set pieces ----------

const seatOf = (id) => cast.find((p) => p.id === id)?.seat;
const isHere = (id) => seatOf(id) !== undefined && !gone.has(seatOf(id));

/** Someone else still at the table, to react to a set piece. */
async function reactTo(seat, situation, odds, token) {
  const other = someone(seat);
  if (!other || !chance(odds) || token !== run) return;
  speak(other.seat, situation);
  await scene.tweens.wait(1400);
}

/** Tara needs to know. It goes worse each time. */
async function askStarSign() {
  const token = run;
  const seat = seatOf('tara');
  const tier = starTier(game.handNo);
  const text = script.draw(`star/${tier}`, STAR_SIGN[tier]);
  const tara = scene.characters[seat];
  if (tier >= 2) {
    tara.setMood('angry', 3200);
    tara.animate(tier >= 3 ? 'rage' : 'shake');
    if (tier >= 3) audio.knock();
  } else tara.setMood('wink', 2000);
  sayText(seat, text, tier >= 3 ? '♈♉♊ 💢' : '✨');
  await scene.tweens.wait(readingTime(text) * 0.75);
  await reactTo(seat, 'starReact', 0.3 + tier * 0.12, token);
}

/** Aunt Megan or Aunt Kaela wants to know all about you. */
async function askYou() {
  const askers = Object.keys(ASKS).filter(isHere);
  const id = askers[Math.floor(Math.random() * askers.length)];
  const seat = seatOf(id);
  const text = script.draw(`ask/${id}`, ASKS[id]);
  scene.characters[seat].setMood('happy', 2400);
  scene.characters[seat].animate(id === 'megan' ? 'hop' : 'wave');
  sayText(seat, text, '❓');
  await scene.tweens.wait(readingTime(text) * 0.75);
}

/** Gretchen shares what Gretchen has been reading. */
async function teachLore() {
  const token = run;
  const seat = seatOf('gretchen');
  const text = script.draw(`lore/${script.away.join()}`, LORE.filter((l) => script.fits(l)));
  scene.characters[seat].setMood('happy', 2600);
  scene.characters[seat].animate('wave');
  sayText(seat, text, '📖 Omegaverse corner');
  await scene.tweens.wait(readingTime(text) * 0.75);
  await reactTo(seat, 'loreReact', 0.65, token);
}

/** At most one scripted moment a hand, so the table doesn't talk over itself. */
function pickTableScene(e) {
  if (isHere('tara') && e.handNo >= nextStarAsk) {
    // The angrier Tara gets, the less Tara waits.
    nextStarAsk = e.handNo + (starTier(e.handNo) >= 3 ? 2 : 3);
    return askStarSign;
  }
  if (isHere('gretchen') && chance(0.3)) return teachLore;
  if (Object.keys(ASKS).some(isHere) && chance(0.3)) return askYou;
  return null;
}

function idleChatter(e) {
  const tipsy = present().filter((p) => drinks[p.seat] >= 3);
  if (tipsy.length && chance(0.35)) speak(tipsy[Math.floor(Math.random() * tipsy.length)].seat, 'tipsy');
  else if (level.id === 'kitchen' && chance(0.1) && someone(-1)) speak(someone(-1).seat, 'nigel');
  else if (level.id === 'pub' && chance(0.25) && someone(-1)) speak(someone(-1).seat, 'pub');
  else if (VENUE_LINES[level.id] && chance(0.25) && someone(-1)) sayText(someone(-1).seat, script.draw(`venue/${level.id}`, VENUE_LINES[level.id]));
  else if (familyHere() && chance(0.35)) playBanter();
  else if (e.dealer !== HUMAN && chance(0.65)) speak(e.dealer, 'deal');
  else if (e.handNo > 1 && chance(0.6)) playBanter();
}

/** The acting character's move, expression and (often) a line. */
function emote(seat, action, label, allIn) {
  const p = profileAt(seat);
  const character = scene.characters[seat];
  character.setMood(MOODS[p.id], 1800);
  if (p.id === 'gretchen' && action === 'call') character.animate('wave');
  else if (p.id === 'tara' && chance(0.4)) character.animate('shrug');
  else if (action !== 'fold') character.animate('hop');

  const icon = p.id === 'tara' && chance(0.4) ? '🤷' : p.emote;
  const head = `${icon} ${label}`;
  const betting = action === 'bet' || action === 'raise';
  const talkative = allIn ? 1 : Math.min(1, ({ fold: 0.45, check: 0.35, call: 0.5 }[action] ?? 0.8) * (p.chatty ?? 1));
  if (chance(humanFolded() ? talkative * 0.6 : talkative)) {
    return speak(seat, allIn ? 'allin' : betting ? betMood[seat] ?? 'raise' : action, {}, head);
  }
  ui.bubble(seat, head);
  return null;
}

/** Are there family or roommates at the table? */
const familyHere = () => present().some((a) => present().some((b) => KIN[`${a.id}>${b.id}`]));

/** A spouse, sister or roommate gets the first word. Returns false if there's none to say it. */
function kinHeckle(e, big, delay) {
  const target = e.seat === HUMAN ? me?.profile.id : profileAt(e.seat).id;
  const relatives = present().filter((p) => p.seat !== e.seat && KIN[`${p.id}>${target}`]);
  const relative = relatives[Math.floor(Math.random() * relatives.length)];
  if (!relative || !chance(big ? 0.65 : 0.4)) return false;
  const lines = KIN[`${relative.id}>${target}`][big ? 'raise' : 'fold'];
  const token = run;
  const hand = game.handNo;
  scene.tweens.wait(delay).then(() => {
    if (token === run && hand === game.handNo && !gone.has(relative.seat)) sayText(relative.seat, script.draw(`kin/${relative.id}>${target}/${big}`, lines));
  });
  return true;
}

/** The rest of the table has opinions about what just happened. */
function heckle(e, spoke) {
  const big = e.action === 'bet' || e.action === 'raise' || e.allIn;
  if (!big && e.action !== 'fold') return;
  if (kinHeckle(e, big, e.seat === HUMAN ? 350 : spoke ? 1300 : 600)) return;
  const other = someone(e.seat);
  if (!other) return;
  if (e.seat === HUMAN) {
    if (chance(big ? 0.7 : 0.45)) speakLater(other.seat, big ? 'humanRaise' : 'humanFold', { amt: e.snap.bets[HUMAN] }, 350);
  } else if (chance(big ? 0.35 : 0.12)) {
    speakLater(other.seat, big ? 'reactRaise' : 'reactFold', { who: nameOf(e.seat), amt: e.snap.bets[e.seat] }, spoke ? 1300 : 600);
  }
}

/** A small, easy-to-miss sign. It never says which style is in play. */
async function showTell(seat, kind) {
  const p = profileAt(seat);
  const token = run;
  await scene.tweens.wait(350);
  if (token !== run) return;
  if (kind === 'bluff') {
    ui.bubble(seat, p.tell.bubble, { tell: true });
    scene.characters[seat].animate(p.tell.move);
  } else {
    ui.bubble(seat, '💭', { tell: true });
    scene.characters[seat].animate('sway');
  }
}

function startStyles() {
  for (const p of cast) {
    if (gone.has(p.seat)) continue;
    const previous = styles[p.seat]?.name;
    styles[p.seat] = chooseStyle(p);
    const styleChanged = Boolean(previous) && previous !== styles[p.seat].name;
    if (pickTell({ styleChanged }) === 'change') {
      scene.tweens.wait(900 + Math.random() * 700).then(() => showTell(p.seat, 'change'));
    }
  }
}

// ---------- event animation ----------

const actionText = {
  fold: () => 'Fold',
  check: () => 'Check',
  call: (e) => (e.allIn ? 'All in!' : 'Call'),
  bet: (e) => (e.allIn ? 'All in!' : `Bet ${e.amount}`),
  raise: (e) => (e.allIn ? 'All in!' : `Raise ${e.amount}`),
};

function syncStacks(snap) {
  snap.stacks.forEach((amount, seat) => scene.setStack(seat, amount));
}

async function revealLive(delayStep = 0) {
  const live = game.players.map((p, i) => i).filter((i) => i !== HUMAN && !game.players[i].folded);
  if (live.some((i) => scene.hole[i].some((m) => m && Math.abs(m.rotation.z) > 1))) audio.flip();
  await Promise.all(live.map((i, n) => scene.revealHole(i, game.players[i].hole, n * delayStep)));
}

const animations = {
  async hand(e) {
    scene.clearHand();
    ui.setWinners([]);
    ui.clearBubbles();
    ui.setBlinds(e.handNo, e.blinds, e.anteSize);
    ui.setDealer(e.dealer);
    betMood = [];
    for (const c of scene.characters) c?.setMood('neutral');
    game.players.forEach((_, i) => { if (scene.characters[i]) scene.characters[i].root.visible = !gone.has(i); });
    syncStacks(e.snap);
    await scene.moveDealer(e.dealer);
    tableScene = pickTableScene(e);
    if (e.levelUp) {
      ui.toast(`Blinds up! ${e.blinds[0]}/${e.blinds[1]}, ante ${e.anteSize}`, 1800);
      speakLater(someone(-1).seat, 'blinds', {}, 0);
    } else if (!tableScene) idleChatter(e);
  },

  async ante(e) {
    syncStacks(e.snap);
    audio.clack(1);
    await scene.payAnte(e.seat, e.amount);
  },

  async blind(e) {
    syncStacks(e.snap);
    audio.clack(2);
    await scene.setBet(e.seat, e.snap.bets[e.seat]);
  },

  async deal(e) {
    startStyles();
    const jobs = [];
    let n = 0;
    for (let i = 0; i < 2; i++) {
      for (const seat of e.order) {
        const delay = n++ * 75;
        jobs.push(scene.dealHole(seat, i, seat === HUMAN ? game.players[seat].hole[i] : null, delay));
        scene.tweens.wait(delay).then(audio.flip);
      }
    }
    await Promise.all(jobs);
    $('peek-zone').hidden = false;
    const moment = tableScene;
    tableScene = null;
    if (moment) await moment();
  },

  async action(e) {
    const { seat, action } = e;
    const label = actionText[action](e);
    let spoke = null;
    if (seat === HUMAN) ui.bubble(seat, label, { ms: 900 });
    else spoke = emote(seat, action, label, e.allIn);
    heckle(e, spoke);
    syncStacks(e.snap);
    if (action === 'fold') {
      audio.fold();
      scene.characters[seat]?.setMood('sad', 1200);
      if (seat === HUMAN) $('peek-zone').hidden = true;
      await scene.discard(seat);
    } else if (action === 'check') {
      audio.knock();
    } else {
      audio.clack(action === 'call' ? 3 : 6);
      await scene.setBet(seat, e.snap.bets[seat]);
    }
    // Leave a beat to read, then get on with it.
    await pause(spoke ? 900 : 260);
  },

  async collect(e) {
    await pause(200);
    audio.clack(4);
    await scene.collectBets(e.snap.pot);
  },

  async board(e) {
    const token = run;
    if (e.allIn) {
      await revealLive();
      await scene.tweens.wait(500);
    }
    if (token !== run) return;
    await Promise.all(e.cards.map((card, i) => {
      scene.tweens.wait(i * 150).then(audio.flip);
      return scene.dealBoard(e.start + i, card, i * 150);
    }));
    if (token !== run) return;
    const scary = isScary(game.board);
    if (chance(scary ? 0.5 : 0.25)) speak(someone(-1).seat, scary ? 'scary' : 'board');
    await scene.tweens.wait(e.allIn ? 1200 : 350);
  },

  async showdown(e) {
    const token = run;
    await revealLive(180);
    if (token !== run) return;
    for (const h of e.hands) if (h.seat !== HUMAN) ui.bubble(h.seat, h.name, { ms: 2200 });
    await scene.tweens.wait(1500);
  },

  async award(e) {
    const token = run;
    const real = e.pots.filter((p) => !p.refund);
    const winners = [...new Set(real.flatMap((p) => p.winners))];
    const lines = real.map((pot, i) => {
      const who = pot.winners.map(nameOf).join(' & ');
      const verb = pot.winners.length > 1 ? 'split' : who === 'You' ? 'win' : 'wins';
      const label = real.length > 1 ? (i === 0 ? ' (main pot)' : ' (side pot)') : '';
      return `${who} ${verb} ${pot.amount}${label}${pot.handName ? ` with ${pot.handName}` : ''}!`;
    });
    // With one winner per pot, several identical winners read better as one line.
    if (real.length > 1 && winners.length === 1) {
      const total = real.reduce((s, p) => s + p.amount, 0);
      const who = nameOf(winners[0]);
      lines.splice(0, lines.length, `${who} ${who === 'You' ? 'win' : 'wins'} ${total}${real[0].handName ? ` with ${real[0].handName}` : ''}!`);
    }

    ui.setWinners(winners);
    ui.toast(lines.join(' '));
    audio.fanfare(winners.includes(HUMAN));
    for (const h of game.players.keys()) {
      const c = scene.characters[h];
      if (!c || gone.has(h)) continue;
      if (winners.includes(h)) {
        c.setMood('happy');
        c.animate('hop').then(() => token === run && c.animate('hop'));
      } else if (e.showdown && !game.players[h].folded) {
        c.setMood('sad');
        c.animate('slump');
      }
    }
    for (const seat of winners) pourDrink(seat);
    // Aunt Megan doesn't drink alone. You'll be having one too.
    const megan = seatOf('megan');
    if (megan !== undefined && winners.includes(megan) && !winners.includes(HUMAN) && chance(0.5)) {
      const token = run;
      scene.tweens.wait(1300).then(() => {
        if (token !== run || gone.has(megan)) return;
        sayText(megan, script.draw('pour', POUR_FOR_YOU), '🍸');
        pourDrink(HUMAN);
      });
    }

    // The winner crows; then somebody who lost has a word.
    const star = winners.find((i) => i !== HUMAN);
    const sore = e.showdown ? game.players.findIndex((p, i) => i !== HUMAN && !p.folded && !winners.includes(i)) : -1;
    if (star !== undefined) speakLater(star, chance(0.3) ? 'drink' : e.showdown ? 'win' : 'steal', {}, 250);
    else if (someone(-1)) speakLater(sore >= 0 ? sore : someone(-1).seat, sore >= 0 && chance(0.5) ? 'lose' : 'humanWin', {}, 250);
    if (star !== undefined && sore >= 0 && chance(0.7)) speakLater(sore, 'lose', {}, 2100);

    if (e.showdown && real[0]?.cards.length) await scene.highlight(real[0].cards, real[0].winners);
    if (token !== run) return;
    for (const pot of e.pots) {
      for (const { seat, amount } of pot.shares) {
        audio.clack(5);
        await scene.awardChips(seat, amount);
        if (token !== run) return;
      }
    }
    syncStacks(e.snap);
  },

  async eliminated(e) {
    for (const seat of e.seats) {
      if (seat === HUMAN) continue;
      speak(seat, 'out', {}, '👋 Out!');
      scene.characters[seat].setMood('sad');
    }
    const token = run;
    await scene.tweens.wait(e.seats.some((i) => i !== HUMAN) ? 2300 : 300);
    if (token !== run) return;
    for (const seat of e.seats) gone.add(seat);
    for (const seat of e.seats) if (scene.characters[seat]) scene.characters[seat].root.visible = false;
  },

  async gameover(e) {
    const p = !e.won && someone(-1);
    if (p) speakLater(p.seat, 'humanOut', {}, 1200);
  },
};

async function animate(events, token) {
  for (const event of events) {
    if (token !== run) return;
    await animations[event.type](event);
    if (token !== run) return;
    ui.update(event.snap, seated());
    if (event.type === 'award') ui.setWinners([...new Set(event.pots.filter((p) => !p.refund).flatMap((p) => p.winners))]);
  }
}

// ---------- turns ----------

const snapshot = () => ({
  stacks: game.players.map((p) => p.stack),
  bets: game.players.map((p) => p.bet),
  folded: game.players.map((p) => p.folded),
  pot: game.pot,
});

function describeHero() {
  const [a, b] = game.players[HUMAN].hole;
  if (game.board.length) return evaluate([a, b, ...game.board]).name;
  const hand = evaluate([a, b]);
  return hand.category === 1 ? `Pocket pair: ${hand.name.replace('Pair of ', '')}` : `${hand.name}${a.s === b.s ? ', suited' : ''}`;
}

async function takeTurn(token) {
  const seat = game.actor;
  ui.update(snapshot(), seated(), seat);
  let move;
  if (seat === HUMAN) {
    audio.yourTurn();
    ui.status(`Your turn · ${hazyHint(describeHero(), drinks[HUMAN])}`);
    // Dawdle and somebody will mention it.
    const nags = [14000, 34000].map((ms) => setTimeout(() => { if (token === run && someone(-1)) speak(someone(-1).seat, 'hurry'); }, ms));
    move = await ui.askAction({ legal: game.legalActions(), pot: game.potWithBets, currentBet: game.currentBet, wobbly: drinks[HUMAN] >= 3 });
    nags.forEach(clearTimeout);
    if (token !== run || !move) return null;
    ui.status('');
  } else {
    const p = profileAt(seat);
    ui.status(`${p.name} is thinking…`);
    scene.characters[seat].setMood('neutral');
    await pause(450 + Math.random() * 550);
    if (token !== run) return null;
    move = decide(game, p, styles[seat], Math.random, drinks[seat]);
    betMood[seat] = betLine(move.bluff);
    if (pickTell({ bluff: move.bluff }) === 'bluff') showTell(seat, 'bluff');
  }
  const events = game.act(move);
  record();
  return events;
}

async function play() {
  const token = run;
  while (token === run) {
    ui.toast('');
    ui.status('Shuffling…');
    if (tour && !document.hidden) clock.start();
    handStack = game.players[HUMAN].stack;
    const dealt = game.startHand();
    record();
    await animate(dealt, token);
    while (token === run && game.actor !== null) {
      const events = await takeTurn(token);
      if (!events) return;
      await animate(events, token);
    }
    if (token !== run) return;
    $('peek-zone').hidden = true;
    ui.status(!game.players[HUMAN].folded && game.board.length === 5 ? `You had: ${describeHero()}` : '');

    if (game.over) {
      const human = game.players[HUMAN];
      const place = human.out ? game.players.filter((p) => !p.out).length + 1 : 1;
      const suffix = ['st', 'nd', 'rd'][place - 1] ?? 'th';
      ui.status(human.out ? `Out in ${place}${suffix} place` : `${level.name} champion!`);
      ui.toast(human.out ? `💸 Game over — you finished ${place}${suffix}.` : '🏆 You win the table!');
      audio.fanfare(!human.out);
      if (tour) return tableDone(!human.out, token);
      const next = !human.out && STAGES[STAGES.indexOf(level.id) + 1];
      if (await ui.askNext(next ? `Head to ${LEVELS[next].name} ▶` : 'Play Again ↻')) {
        if (next) startLevel(next);
        else showMenu();
      }
      return;
    }
    if (!(await ui.askNext('Next Hand ▶'))) return;
    ui.clearBubbles();
  }
}

// ---------- the tournament ----------

const chips = (n) => Number(n).toLocaleString('en-US');

function showClock() {
  const el = $('clock');
  el.hidden = !tour;
  if (tour) el.textContent = `Table ${Math.min(tour.stage + 1, STAGES.length)}/${STAGES.length} · ⏱ ${formatTime(clock.read())}`;
}

function saveProgress() {
  if (!tour) return;
  tour.elapsed = clock.read();
  saveRun(storage, tour);
}

// ---------- today's chips ----------

let handStack = null; // yours before the blinds, while a hand is on
let daily = loadDaily(storage, dayOf());
const myName = () => cleanName($('name').value);

/** Counts what a finished hand put on top of the stack you started it with. */
function tallyWin() {
  if (game.street !== 'idle' || handStack === null) return;
  const gain = game.players[HUMAN].stack - handStack;
  handStack = null;
  if (gain <= 0) return;
  const day = dayOf();
  if (daily.day !== day) daily = loadDaily(storage, day, () => daily.player);
  daily = addWin(storage, daily, gain);
  sendDaily();
}

/** Puts today's total on the board, once there is a name to put it under. */
function sendDaily() {
  const name = myName();
  if (!name || daily.day !== dayOf() || !daily.chips) return null;
  return submitChips({ player: daily.player, name, chips: daily.chips, day: daily.day });
}

/**
 * Called the moment the engine moves, before any animation, so that a reload
 * can't take a result back.
 */
function record() {
  tallyWin();
  if (!tour) return;
  tour.table ??= seatTable(tour, cast.map((p) => p.id));
  checkpoint(tour.table, game);
  tour.table.drinks = [...drinks];
  if (game.over) {
    clock.stop();
    tour.elapsed = clock.read();
    const lost = game.players[HUMAN].out;
    if (lost) return saveRun(storage, null);
    carryOut(tour, game);
    tour.stage++;
    tour.table = null;
    if (tour.stage === STAGES.length) {
      storage && savePending({ runId: tour.runId, name: tour.name, ms: Math.round(tour.elapsed) });
      return saveRun(storage, null);
    }
  }
  saveProgress();
}

const PENDING = 'holdem-unsent-time';
const savePending = (entry) => { try { if (entry) storage.setItem(PENDING, JSON.stringify(entry)); else storage.removeItem(PENDING); } catch { /* blocked */ } };
const pending = () => { try { return JSON.parse(storage.getItem(PENDING)); } catch { return null; } };

async function tableDone(won, token) {
  const current = tour;
  if (!won) {
    ui.status(`Tournament over at table ${current.stage + 1}. Start again from the kitchen.`);
    if (await ui.askNext('Back to the menu ↻')) showMenu();
    return;
  }
  if (current.stage < STAGES.length) {
    const next = LEVELS[STAGES[current.stage]];
    ui.status(`Table ${current.stage} of ${STAGES.length} beaten in ${formatTime(current.elapsed)}. Your ${chips(current.chips)} chips come with you.`);
    if (await ui.askNext(`On to ${next.name} ▶`)) startStage();
    return;
  }
  ui.status(`You won the tournament with ${chips(current.chips)} chips in ${formatTime(current.elapsed)}!`);
  const result = await sendTime({ runId: current.runId, name: current.name, ms: Math.round(current.elapsed) });
  if (token !== run) return;
  showMenu();
  openBoard(result);
}

/** Puts a finished time on the board, keeping it to retry if the board can't be reached. */
async function sendTime(entry) {
  savePending(entry);
  if (!entry.runId) {
    savePending(null);
    return { note: `${formatTime(entry.ms)}. This run started offline, so it can’t be ranked.` };
  }
  const result = await submitTime(entry);
  if (!result) return { note: `${formatTime(entry.ms)} is saved on this phone. Open the leaderboard again to retry.` };
  savePending(null);
  if (result.error) return { note: `${formatTime(entry.ms)}. Not added: ${result.error}` };
  return { board: result.board, mine: result.name, note: `${formatTime(entry.ms)} puts you at #${result.rank}.` };
}

let boardAsked = 0; // so that a slow answer can't land on the other tab

async function openBoard(result = null, tab = result || pending() ? 'times' : 'chips') {
  const asked = ++boardAsked;
  const list = $('board-list');
  const note = $('board-note');
  $('board').hidden = false;
  $('board-join').hidden = true;
  for (const id of ['chips', 'times']) $(`board-${id}`).setAttribute('aria-pressed', String(id === tab));
  list.replaceChildren();
  note.textContent = 'Loading…';
  let rows;
  let mine;
  if (tab === 'times') {
    const unsent = !result && pending();
    if (unsent) result = await sendTime(unsent);
    rows = result?.board ?? (await topTimes())?.board;
    mine = result?.mine;
    if (asked !== boardAsked) return;
    note.textContent = result?.note ?? (!rows ? 'The leaderboard can’t be reached right now.' : rows.length ? 'Best time per name, all four tables.' : 'No times yet. Be the first.');
  } else {
    if (daily.day !== dayOf()) daily = loadDaily(storage, dayOf(), () => daily.player);
    const sent = await sendDaily();
    rows = sent?.board ?? (await topChips())?.board;
    mine = sent?.name;
    if (asked !== boardAsked) return;
    const yours = daily.chips ? `You’ve won ${chips(daily.chips)} today.` : 'Win a hand to get on the board.';
    note.textContent = !rows ? 'The leaderboard can’t be reached right now.'
      : sent?.error ? sent.error
        : `Chips won today. Resets at midnight Chicago time. ${yours}`;
    $('board-join').hidden = Boolean(myName()) && !sent?.error;
  }
  for (const row of rows ?? []) {
    const item = document.createElement('li');
    item.classList.toggle('mine', row.name === mine);
    const who = document.createElement('b');
    who.textContent = row.name;
    const score = document.createElement('span');
    score.textContent = tab === 'times' ? formatTime(row.ms) : chips(row.chips);
    item.append(who, score);
    list.append(item);
  }
}

/** Sits down at the table the run has reached. */
function startStage() {
  level = LEVELS[STAGES[tour.stage]];
  $('overlay').hidden = true;
  audio.clack(5);
  restart();
  saveProgress(); // any forfeit is now on record, so it can't be applied twice
  const { stacks } = tour.table;
  if (tour.stage > 0 && tour.table.handNo === 0 && tour.chips != null) {
    ui.toast(`You bring ${chips(stacks[0])}. Everyone else sits down with ${chips(stacks[1])}.`, 3200);
  }
}

function resumeRun(saved) {
  if (saved.table && saved.table.stacks[0] - saved.table.committed <= 0) {
    saveRun(storage, null);
    showTournamentButtons();
    openIntro('That run is over: you left with all your chips in.');
    return;
  }
  tour = saved;
  clock.reset(saved.elapsed);
  choose(saved.me ? byId(saved.me) : null);
  startStage();
}

let starting = false;
async function startTournament() {
  if (starting) return;
  const name = cleanName($('name').value);
  if (!name) {
    openIntro('Type your name first.');
    $('name').focus();
    return;
  }
  starting = true;
  audio.unlock();
  $('intro-go').textContent = 'Starting…';
  $('intro-go').disabled = true;
  const fresh = newRun(name, me?.profile.id ?? null);
  const ranked = await startRanked();
  fresh.runId = ranked?.runId ?? null;
  starting = false;
  $('intro-go').disabled = false;
  $('intro').hidden = true;
  saveRun(storage, fresh);
  resumeRun(fresh);
  if (!fresh.runId) ui.toast('Leaderboard unreachable: this run won’t be ranked.', 4000);
}

function showTournamentButtons() {
  const saved = loadRun(storage);
  $('tournament-btn').textContent = saved
    ? `Resume tournament: table ${saved.stage + 1}/${STAGES.length} · ${chips(saved.table ? saved.table.stacks[0] - saved.table.committed : saved.chips ?? 1000)} chips · ${formatTime(saved.elapsed)}`
    : '🏆 Tournament';
}

/** Explains the tournament and asks for a name, or offers to resume. */
function openIntro(note = '') {
  const saved = loadRun(storage);
  $('new-run').hidden = Boolean(saved);
  $('abandon-btn').hidden = !saved;
  $('abandon-btn').textContent = 'Start over';
  $('intro-go').textContent = saved ? `Resume as ${saved.name}` : 'Start the clock';
  $('name-note').textContent = note;
  $('intro').hidden = false;
}

function openRules(tab) {
  for (const id of ['ranks', 'howto']) {
    $(id).hidden = id !== tab;
    $(`tab-${id}`).setAttribute('aria-pressed', String(id === tab));
  }
  $('rules-body').scrollTop = 0;
  $('rules').hidden = false;
}

setInterval(() => {
  if (!tour || !$('overlay').hidden) return;
  showClock();
  if (!game.over) saveProgress();
}, 1000);
// The timer only runs while the game is on screen.
document.addEventListener('visibilitychange', () => {
  if (!tour || !$('overlay').hidden) return;
  if (document.hidden) { clock.stop(); if (!game.over) saveProgress(); }
  else if (game.handNo > 0 && !game.over) clock.start();
});
addEventListener('pagehide', () => { if (tour && $('overlay').hidden && !game.over) saveProgress(); });

function restart() {
  run++;
  ui.cancel();
  scene.reset();
  $('peek-zone').hidden = true;
  newGame();
  play();
}

// ---------- buttons and mobile guards ----------

let restartArmed = 0;
$('restart-btn').addEventListener('click', () => {
  if (!$('overlay').hidden) return;
  if (performance.now() - restartArmed < 2500) {
    restartArmed = 0;
    if (tour) {
      // In a tournament, restarting means the whole thing, from table one.
      run++;
      ui.cancel();
      clock.stop();
      saveRun(storage, null);
      showMenu();
      startTournament();
    } else restart();
  } else {
    restartArmed = performance.now();
    ui.status(tour ? 'Tap ↻ again to restart the whole tournament' : 'Tap ↻ again to restart');
  }
});

const soundButton = $('sound-btn');
const showSound = () => { soundButton.textContent = audio.isMuted() ? '🔇' : '🔊'; };
soundButton.addEventListener('click', () => {
  audio.unlock();
  audio.toggleMute();
  showSound();
  audio.clack(2);
});
showSound();

$('scene').addEventListener('click', (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  const nigel = scene.hitNigel(e.clientX - box.left, e.clientY - box.top);
  if (!nigel) return;
  audio.meow();
  scene.nigel.hop();
  ui.floating(nigel, `Nigel: ${script.draw('nigel', ['Mrrp.', 'Prrrrt.', 'Meow.', '*slow blink*', '*knocks a chip off*'])}`);
});

$('peek-zone').addEventListener('click', () => {
  audio.flip();
  scene.toggleHeroCards();
});

// iOS ignores user-scalable=no, so block pinch, double-tap zoom and drag-scroll.
for (const type of ['gesturestart', 'gesturechange', 'dblclick']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1 || !e.target.closest('input[type="range"], .card-box')) e.preventDefault();
}, { passive: false });
// Audio can be suspended again after the tab goes to the background.
document.addEventListener('pointerdown', () => audio.unlock());

new ResizeObserver(() => scene.resize()).observe($('stage'));

// ---------- who you play ----------

const portraits = new Map(PROFILES.map((p) => [p.id, scene.portrait(p)]));

function choose(p) {
  me = p && { profile: p, portrait: portraits.get(p.id) };
  for (const b of $('roster').children) b.setAttribute('aria-pressed', String(b.dataset.id === (p?.id ?? '')));
  $('about').textContent = p ? `${p.name}: ${p.blurb}` : 'Just you, as yourself.';
  rivals = rivals.filter((id) => id !== p?.id);
  showRivals();
}

function showRivals(note = '') {
  for (const b of $('rivals').children) {
    b.hidden = b.dataset.id === me?.profile.id;
    b.setAttribute('aria-pressed', String(rivals.includes(b.dataset.id)));
  }
  $('rival-count').textContent = rivals.length ? `${rivals.length} of ${MAX_OPPONENTS} picked` : '(optional)';
  $('rival-note').textContent = note || 'Tap up to five. Empty chairs are filled for you.';
}

function toggleRival(id) {
  if (rivals.includes(id)) rivals = rivals.filter((r) => r !== id);
  else if (rivals.length >= MAX_OPPONENTS) return showRivals('All five chairs are taken. Tap someone to remove them.');
  else rivals.push(id);
  showRivals();
  newGame();
}

/** A portrait with a name under it. */
function faceButton(p, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.id = p?.id ?? '';
  b.style.setProperty('--seat', p?.css ?? '#22a86b');
  const face = document.createElement(p ? 'img' : 'i');
  if (p) {
    face.src = portraits.get(p.id);
    face.alt = '';
  } else face.textContent = '🙂';
  b.append(face, p?.name ?? 'Me');
  b.addEventListener('click', onTap);
  return b;
}

$('rivals').replaceChildren(...PROFILES.map((p) => faceButton(p, () => toggleRival(p.id))));
$('roster').replaceChildren(...[null, ...PROFILES].map((p) => faceButton(p, () => {
  choose(p);
  // Show your pick on the table behind the menu, without your double sitting there.
  newGame();
})));
choose(null);

function startLevel(id) {
  audio.unlock();
  tour = null;
  level = LEVELS[id];
  $('overlay').hidden = true;
  audio.clack(5);
  restart();
}

/** Back to the start screen to choose a venue. */
function showMenu() {
  run++;
  ui.cancel();
  scene.reset();
  $('peek-zone').hidden = true;
  clock.stop();
  tour = null;
  level = LEVELS.kitchen;
  newGame();
  $('overlay').hidden = false;
  showTournamentButtons();
  ui.status('Ready when you are');
}

for (const [button, id, label] of [['start-btn', 'kitchen', 'Kitchen 🃏'], ['pub-btn', 'pub', 'Murphy’s ☘'], ['boat-btn', 'boat', 'Lake boat ⛵'], ['casino-btn', 'casino', 'Casino ♠']]) {
  const el = $(button);
  el.disabled = false;
  el.textContent = label;
  el.addEventListener('click', () => startLevel(id));
}

const NAME_KEY = 'holdem-name';
try { $('name').value = storage.getItem(NAME_KEY) ?? ''; } catch { /* blocked */ }
$('name').addEventListener('input', () => {
  $('name-note').textContent = '';
  try { storage.setItem(NAME_KEY, cleanName($('name').value)); } catch { /* blocked */ }
});
$('name').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('intro-go').click(); });
$('tournament-btn').disabled = false;
$('tournament-btn').addEventListener('click', () => openIntro());
$('intro-close').addEventListener('click', () => { $('intro').hidden = true; });
$('intro-go').addEventListener('click', () => {
  const saved = loadRun(storage);
  if (!saved) return startTournament();
  $('intro').hidden = true;
  audio.unlock();
  resumeRun(saved);
});
$('rules-btn').addEventListener('click', () => openRules('ranks'));
$('howto-btn').addEventListener('click', () => openRules('howto'));
$('tab-ranks').addEventListener('click', () => openRules('ranks'));
$('tab-howto').addEventListener('click', () => openRules('howto'));
$('rules-close').addEventListener('click', () => { $('rules').hidden = true; });
let abandonArmed = false;
$('abandon-btn').addEventListener('click', () => {
  if (!abandonArmed) {
    abandonArmed = true;
    $('abandon-btn').textContent = 'Tap again to throw away that run';
    return;
  }
  abandonArmed = false;
  $('abandon-btn').textContent = 'Start over';
  saveRun(storage, null);
  showTournamentButtons();
  openIntro();
});
$('board-btn').addEventListener('click', () => openBoard());
$('board-chips').addEventListener('click', () => openBoard(null, 'chips'));
$('board-times').addEventListener('click', () => openBoard(null, 'times'));
$('board-join').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = cleanName($('board-name').value);
  if (!name) return;
  $('name').value = name;
  try { storage.setItem(NAME_KEY, name); } catch { /* blocked */ }
  openBoard(null, 'chips');
});
$('board-close').addEventListener('click', () => { $('board').hidden = true; });
showTournamentButtons();
ui.status('Ready when you are');
newGame();
window.__booted = true;
