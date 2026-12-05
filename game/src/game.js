// game.js — the rules of LETTER DECAY as a pure state machine.
//
// No DOM lives here: the UI drives this module and renders what it says.
// A game is six guesses at a five-letter secret. After each guess that
// does not win, one letter outside the secret is banned forever: it can
// no longer be typed, on the keyboard or in a guess.

import { ANSWERS, VALID } from './words.js';
import { ALPHABET, dailySeed, pickBan, rngFromSeed } from './decay.js';

export const MAX_GUESSES = 6;
export const WORD_LENGTH = 5;

/** Score one guess against the answer: 'right' | 'close' | 'wrong' per cell. */
export function scoreGuess(answer, guess) {
  const marks = new Array(WORD_LENGTH).fill('wrong');
  const pool = answer.split('');
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guess[i] === answer[i]) {
      marks[i] = 'right';
      pool[i] = null;
    }
  }
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (marks[i] === 'right') continue;
    const at = pool.indexOf(guess[i]);
    if (at !== -1) {
      marks[i] = 'close';
      pool[at] = null;
    }
  }
  return marks;
}

/** Start a game. mode is 'daily' (seeded by the date) or 'endless'. */
export function createGame(mode, date = new Date()) {
  const seed = mode === 'daily' ? dailySeed(date) : Math.floor(Math.random() * 2 ** 31);
  const rng = rngFromSeed(seed);
  const answer = ANSWERS[Math.floor(rng() * ANSWERS.length)];
  return {
    mode,
    seed,
    answer,
    rng,
    guesses: [],
    marks: [],
    banned: new Set(),
    status: 'playing',
    message: '',
  };
}

/** Letters the player may still type right now. */
export function liveLetters(game) {
  return ALPHABET.filter((ch) => !game.banned.has(ch));
}

/**
 * Try to play a guess. Returns { ok, reason } — when ok is false the game
 * is unchanged and reason explains why, in words the UI can show as-is.
 * On success it also reports the letter that just decayed, if any.
 */
export function submitGuess(game, rawGuess) {
  if (game.status !== 'playing') return { ok: false, reason: 'This game is over.' };
  const guess = String(rawGuess).toLowerCase();
  if (guess.length !== WORD_LENGTH) return { ok: false, reason: 'Guesses are five letters.' };
  if (!/^[a-z]+$/.test(guess)) return { ok: false, reason: 'Letters only, please.' };
  const bannedUsed = guess.split('').find((ch) => game.banned.has(ch));
  if (bannedUsed) {
    return { ok: false, reason: `"${bannedUsed.toUpperCase()}" has decayed — it cannot be typed any more.` };
  }
  if (!VALID.has(guess)) return { ok: false, reason: 'Not a word I know. Try another.' };

  game.guesses.push(guess);
  game.marks.push(scoreGuess(game.answer, guess));

  let ban = null;
  if (guess === game.answer) {
    game.status = 'won';
  } else if (game.guesses.length >= MAX_GUESSES) {
    game.status = 'lost';
  } else {
    ban = pickBan(game.answer, game.banned, game.rng);
    if (ban) game.banned.add(ban);
  }
  return { ok: true, ban };
}

/** The emoji share grid for a finished game. */
export function shareGrid(game, title) {
  const rows = game.marks.map((marks) => marks
    .map((m) => (m === 'right' ? '🟩' : m === 'close' ? '🟨' : '⬛'))
    .join(''));
  const score = game.status === 'won' ? `${game.guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  return [`${title} ${score}`, ...rows].join('\n');
}
