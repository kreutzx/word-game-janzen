// deck.js — turns the pair list into a run of cards. No DOM in here.
//
// A run is RUN_LENGTH cards: mostly reversals, with PALINDROMES_PER_RUN
// palindrome traps shuffled in. The order comes from a seeded shuffle, so a
// seed fully decides a run — the daily run uses the calendar date as its
// seed, which is why everyone who plays today flips the same cards.

import { PALINDROMES, REVERSALS } from './pairs.js';

export const RUN_LENGTH = 10;
export const PALINDROMES_PER_RUN = 2;
export const HEARTS_PER_RUN = 3;

/** Read a word backwards: the one move the whole game is built on. */
export function flipWord(word) {
  return [...word].reverse().join('');
}

/** mulberry32: a small seeded random source, good enough to shuffle a deck. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle of a copy, driven by the given random source. */
export function shuffled(items, next) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** One card: the word on its face, the word it flips to, and its clue. */
function toCard(entry, palindrome) {
  return {
    shown: entry.shown,
    answer: flipWord(entry.shown),
    clue: entry.clue,
    palindrome,
  };
}

/** Build the RUN_LENGTH cards of one run from a numeric seed. */
export function buildRun(seed) {
  const next = seededRandom(seed);
  const reversals = shuffled(REVERSALS, next)
    .slice(0, RUN_LENGTH - PALINDROMES_PER_RUN)
    .map((entry) => toCard(entry, false));
  const palindromes = shuffled(PALINDROMES, next)
    .slice(0, PALINDROMES_PER_RUN)
    .map((entry) => toCard(entry, true));
  return shuffled([...reversals, ...palindromes], next);
}

/** The daily seed: one number per calendar day, same for every player. */
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

/** A fresh random seed for a free run. */
export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}
