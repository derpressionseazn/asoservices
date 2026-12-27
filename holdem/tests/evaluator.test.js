import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../src/game/evaluator.js';
import { parseCards } from '../src/game/deck.js';

const hand = (text) => evaluate(parseCards(text));
const beats = (a, b) => assert.ok(hand(a).score > hand(b).score, `${a} should beat ${b}`);
const ties = (a, b) => assert.equal(hand(a).score, hand(b).score, `${a} should tie ${b}`);

test('recognises every category', () => {
  const cases = [
    [0, 'Ah Jd 9c 6s 3h'],
    [1, 'Ah Ad 9c 6s 3h'],
    [2, 'Ah Ad 9c 9s 3h'],
    [3, 'Ah Ad Ac 9s 3h'],
    [4, '9h 8d 7c 6s 5h'],
    [5, 'Ah Jh 9h 6h 3h'],
    [6, 'Ah Ad Ac 9s 9h'],
    [7, 'Ah Ad Ac As 3h'],
    [8, '9h 8h 7h 6h 5h'],
    [9, 'Ah Kh Qh Jh Th'],
  ];
  for (const [category, text] of cases) assert.equal(hand(text).category, category, text);
});

test('categories rank in order', () => {
  const ladder = [
    'Ah Jd 9c 6s 3h', '2h 2d 4c 6s 8h', '2h 2d 3c 3s 8h', '2h 2d 2c 6s 8h', 'Ah 2d 3c 4s 5h',
    '2h 4h 6h 8h Th', '2h 2d 2c 3s 3h', '2h 2d 2c 2s 3h', 'Ah 2h 3h 4h 5h', 'Ah Kh Qh Jh Th',
  ];
  for (let i = 1; i < ladder.length; i++) beats(ladder[i], ladder[i - 1]);
});

test('wheel is the lowest straight and aces do not wrap', () => {
  assert.equal(hand('Ah 2d 3c 4s 5h').name, 'Straight, 5 high');
  beats('2h 3d 4c 5s 6h', 'Ah 2d 3c 4s 5h');
  assert.equal(hand('Qh Kd Ac 2s 3h').category, 0);
});

test('picks the best five of seven', () => {
  assert.equal(hand('Ah Ad Kc Ks Qh Qd 2c').name, 'Two Pair, Aces and Kings');
  assert.equal(hand('Ah Ad Ac Ks Kh Kd 2c').name, 'Full House, Aces over Kings');
  assert.equal(hand('2h 5h 9h Jh Kh Qd Tc').category, 5); // flush over straight
  assert.equal(hand('9h 8h 7h 6h 5h Ad Ac').category, 8);
  assert.equal(hand('4c 5d 6h 7s 8c 9d Th').name, 'Straight, 10 high');
  assert.equal(hand('Ah Ad Kc Ks Qh Qd 2c').cards.length, 5);
});

test('a straight and a flush in different suits is not a straight flush', () => {
  assert.equal(hand('9h 8h 7h 6h 5d 2h Ac').category, 5);
});

test('kickers decide, then tie', () => {
  beats('Ah Ad Kc 7s 3h', 'As Ac Qd 7h 3c');
  beats('Ah Ad 9c 9s Kh', 'As Ac 9d 9h Qc');
  beats('Kh Kd Kc Ks Ah', 'Kh Kd Kc Ks Qh');
  beats('Ah Jh 9h 6h 4h', 'As Js 9s 6s 3s');
  ties('Ah Ad Kc 7s 3h', 'As Ac Kd 7h 3c');
});

test('board plays: identical best five is a tie', () => {
  ties('2c 3d Ts Js Qs Ks As', '4c 5d Ts Js Qs Ks As');
});
