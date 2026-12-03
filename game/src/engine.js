// WORDVAULT 5 — engine.js: the pure rules module (scoring, Vault Meter, hard mode, daily seed).
// engine.js — WORDVAULT 5 rules, with no DOM in it.
// scoreGuess: two-pass letter feedback (correct / present / absent) that handles
// repeated letters the strict way — a letter is only "present" as many times as
// it actually occurs in the answer.
// countCandidates: the Vault Meter. After every guess it counts how many hidden
// words are still consistent with ALL feedback so far, so the player watches the
// vault narrow from 575 possibilities down to 1. That narrowing number is the
// game's twist: deduction you can see, not just colours.
// dailyWordIndex / mulberry32: the daily puzzle is seeded by the calendar date,
// so everyone who opens the game on the same day cracks the same vault.

export const WORD_LEN = 5;
export const MAX_GUESSES = 6;
export const BLITZ_SECONDS = 180;
export const PEEK_COST = 150;

export function scoreGuess(guess, answer) {
  const marks = new Array(WORD_LEN).fill('absent');
  const rest = answer.split('');
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === answer[i]) { marks[i] = 'correct'; rest[i] = null; }
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (marks[i] === 'correct') continue;
    const at = rest.indexOf(guess[i]);
    if (at !== -1) { marks[i] = 'present'; rest[at] = null; }
  }
  return marks;
}

export function countCandidates(answers, history) {
  // history: [{ guess, marks }] — a word stays a candidate only if scoring every
  // past guess against it reproduces the exact marks the player was shown.
  let n = 0;
  for (const word of answers) {
    let ok = true;
    for (const h of history) {
      const m = scoreGuess(h.guess, word);
      for (let i = 0; i < WORD_LEN; i++) if (m[i] !== h.marks[i]) { ok = false; break; }
    }
    if (ok) n++;
  }
  return n;
}

// Hard mode: a guess must reuse every revealed hint — green letters stay in
// their slots, and every yellow letter must appear somewhere in the guess.
export function hardModeViolation(guess, history) {
  for (const h of history) {
    for (let i = 0; i < WORD_LEN; i++) {
      if (h.marks[i] === 'correct' && guess[i] !== h.guess[i]) {
        return `Hard mode: position ${i + 1} must stay ${h.guess[i].toUpperCase()}`;
      }
    }
    const needed = {};
    for (let i = 0; i < WORD_LEN; i++) {
      if (h.marks[i] !== 'absent') needed[h.guess[i]] = (needed[h.guess[i]] || 0) + 1;
    }
    for (const ch of Object.keys(needed)) {
      const used = guess.split('').filter((c) => c === ch).length;
      if (used < needed[ch]) return `Hard mode: the guess must use ${ch.toUpperCase()}`;
    }
  }
  return null;
}

// Score for a won game: 600 base + 100 per unused row + up to 200 time bonus
// (faster is worth more) − 150 if the Peek token was spent. Blitz doubles the
// time bonus. A loss scores 0.
export function finalScore({ won, guessesUsed, secondsLeft, secondsTotal, peekUsed, blitz }) {
  if (!won) return 0;
  const rowBonus = (MAX_GUESSES - guessesUsed) * 100;
  const timeBonus = Math.round(200 * Math.max(0, secondsLeft) / Math.max(1, secondsTotal) * (blitz ? 2 : 1));
  return 600 + rowBonus + timeBonus - (peekUsed ? PEEK_COST : 0);
}

export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function todayKey(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

export function dailyWordIndex(answerCount, now = new Date()) {
  return hashString('wordvault5:' + todayKey(now)) % answerCount;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
