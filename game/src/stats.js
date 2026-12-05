// stats.js — streaks and statistics, kept in localStorage.
//
// One record covers both modes: games played, games won, the current and
// best win streaks, and how wins split across the six guess rows.

const KEY = 'letter-decay-stats-v1';

const EMPTY = {
  played: 0,
  won: 0,
  streak: 0,
  bestStreak: 0,
  byGuesses: [0, 0, 0, 0, 0, 0],
  lastDaily: null,
};

export function loadStats() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, byGuesses: [...EMPTY.byGuesses] };
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY, byGuesses: [...EMPTY.byGuesses] };
  }
}

export function recordGame(stats, { won, guesses, dailyKey }) {
  const next = { ...stats, byGuesses: [...stats.byGuesses] };
  next.played += 1;
  if (won) {
    next.won += 1;
    next.streak += 1;
    next.bestStreak = Math.max(next.bestStreak, next.streak);
    if (guesses >= 1 && guesses <= 6) next.byGuesses[guesses - 1] += 1;
  } else {
    next.streak = 0;
  }
  if (dailyKey) next.lastDaily = dailyKey;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: stats simply do not persist */
  }
  return next;
}

export function winPercent(stats) {
  return stats.played === 0 ? 0 : Math.round((stats.won / stats.played) * 100);
}
