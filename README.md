# WORDVAULT 5 — 575 hidden words · 717 valid guesses · 3 modes · 6 guesses · 1 peek token · 1 daily vault

[![bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**WORDVAULT 5** is an original 5-letter word-deduction game that runs entirely from
static files — no install, no network, no external assets. Guess the vault's hidden
word in 6 tries; after every guess the tiles flip green / yellow / grey with strict
duplicate-letter handling.

## The twist: the Vault Meter

Most word games leave you to track the logic in your head. WORDVAULT 5 shows it:
after every guess, the **Vault Meter** counts exactly how many of the 575 hidden
words are still consistent with all the feedback so far. You watch the vault narrow
— 575 → 40 → 7 → 1 — so every guess becomes a visible act of deduction, and the
meter tells you when the answer is forced.

## Systems

- **Core loop** — 6 guesses, three-state letter feedback, flip animations, shake on
  invalid words, win/lose banners with the answer revealed.
- **Dictionary** — 575 common words the vault can hide, 717 valid guesses in total
  (the counts on screen are computed from the lists at runtime, so they are true).
- **3 modes** — 1 · Classic (no clock), 2 · Hard (every revealed hint must be
  reused: greens stay in place, yellows must reappear), 3 · Blitz (the vault seals
  in 3:00; run out of time and you lose).
- **Daily + Random vaults** — the daily word is seeded by the calendar date, so
  everyone who plays on the same day cracks the same vault; Random deals a fresh
  word every game.
- **Peek token** — once per game, spend 1 token to expose one hidden letter in
  place, at −150 points if you go on to win.
- **Scoring** — 600 for the win + 100 per unused row + up to 200 speed bonus
  (400 in Blitz) − 150 if you peeked. A loss scores 0.
- **Session stats** — games played, wins, current streak and best score, kept
  across games in the session.
- **Settings** — a colour-blind palette toggle (blue / orange) in the help card.
- **Help on screen** — the rules, the colour key, the scoring and the controls are
  all shown beside the board, in the game itself.

## Controls

Type with a physical keyboard or tap the on-screen keys. **Enter** submits a
guess, **⌫** deletes a letter. Mode pills, Daily / Random buttons and the Peek
button are mouse- or touch-friendly.

## Screenshots

1. `screenshots/1-cover.jpg` — a fresh daily vault: empty board, the Vault Meter
   at 575, modes, stats and the how-to-play card.
2. `screenshots/2-midgame.jpg` — three guesses in (SLATE, PRIDE, GLINT): the
   meter has narrowed 575 → 1 and the next guess is being typed.
3. `screenshots/3-win.jpg` — the vault cracked in 3 guesses, with the score
   breakdown (600 + 300 unused rows + 200 speed bonus = 1100) and updated stats.
4. `screenshots/4-blitz.jpg` — Blitz mode mid-game: 2:37 left on the clock, the
   meter at 7 words.

## Layout

- `game/index.html` — the page and all styling (no external fonts, images or scripts).
- `game/src/words.js` — the dictionary: the answer list and the extra valid guesses.
- `game/src/engine.js` — the rules with no DOM: letter feedback, the Vault Meter
  candidate count, hard-mode validation, scoring, the daily seed.
- `game/src/game.js` — the controller: board, keyboard, modes, timer, stats, and
  the deterministic `?shot=` states the screenshots were taken from.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

Play it locally with `node serve.ts`, then open http://localhost:8080.
