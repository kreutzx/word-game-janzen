// scoring.js — points, per-letter feedback and end-of-run grades. No DOM.
//
// The score rewards three things a player can feel: longer flips are worth
// more, a hot streak multiplies, and a palindrome (the trap card that flips
// to itself) pays double. A wrong guess is never silent: gradeGuess marks
// every letter so the player can see how close the flip was.

/** Points for solving a card. streak is the run of solves before this one. */
export function cardPoints(card, streak, assisted) {
  let points = 40 + 20 * card.answer.length + 10 * Math.min(streak, 8);
  if (card.palindrome) points *= 2;
  if (assisted) points = Math.max(10, points - 50);
  return points;
}

/** Speed bonus for clearing every card, paid once at the end of a run. */
export function clearBonus(elapsedSeconds) {
  return Math.max(0, 600 - 5 * Math.floor(elapsedSeconds));
}

/**
 * Mark a guess against the answer, Wordle-style but for a flip:
 * 'right' = this letter, this place; 'in' = the letter is in the answer but
 * belongs elsewhere; 'out' = not in the answer (beyond copies already used).
 * Duplicate letters are handled strictly: greens are marked first, then a
 * yellow is given only while an unmatched copy of that letter remains.
 */
export function gradeGuess(guess, answer) {
  const marks = new Array(answer.length).fill('out');
  const spare = {};
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) {
      marks[i] = 'right';
    } else {
      spare[answer[i]] = (spare[answer[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < answer.length; i += 1) {
    if (marks[i] === 'right') continue;
    if (spare[guess[i]] > 0) {
      marks[i] = 'in';
      spare[guess[i]] -= 1;
    }
  }
  return marks;
}

/** How many letters sit in exactly the right place (the "so close" line). */
export function placedCount(guess, answer) {
  let placed = 0;
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) placed += 1;
  }
  return placed;
}

/** The title a finished run earns, from its score. */
export function gradeFor(score, solved, runLength) {
  if (solved === runLength && score >= 1500) return 'Mirror Master';
  if (score >= 1100) return 'Flip Wizard';
  if (score >= 700) return 'Word Turner';
  if (score >= 350) return 'Mirror Apprentice';
  return 'Still Warming Up';
}
