// decay.js — the DECAY mechanic: seeded randomness and letter bans.
//
// After every guess, one letter of the alphabet crumbles away and can
// never be typed again. The banned letter is always one that is NOT in
// the secret word, so the game can always still be won — but every ban
// shrinks the space of words you are allowed to guess with.

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** A small deterministic PRNG (mulberry32) so a daily game is stable. */
export function rngFromSeed(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seed for a calendar day: days since the Unix epoch, in UTC. */
export function dailySeed(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
}

/** A short label for the daily puzzle, e.g. "Day 20426". */
export function dailyLabel(date = new Date()) {
  return `Day ${dailySeed(date)}`;
}

/**
 * Pick the next letter to ban. Candidates are letters that are not in the
 * answer and not already banned. Returns null when nothing is left to ban.
 */
export function pickBan(answer, banned, rng) {
  const inAnswer = new Set(answer.split(''));
  const candidates = ALPHABET.filter((ch) => !inAnswer.has(ch) && !banned.has(ch));
  if (candidates.length === 0) return null;
  return candidates[Math.floor(rng() * candidates.length)];
}
