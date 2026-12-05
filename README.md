# LETTER DECAY — the word game that eats its own alphabet

[![bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**LETTER DECAY** is an original word game that runs entirely from static
files — no install, no network, no external assets. Guess a five-letter
word in six tries, with the familiar green / amber / grey tiles. Then the
twist bites.

## The twist: decay

After **every** guess, one letter of the alphabet **crumbles away** and is
banned for the rest of the game. A decayed letter cannot be typed at all —
not on the on-screen keyboard, not on a physical one, not inside a guess.
Whole words die with it: lose **E** and there goes APPLE, EAGLE and every
plan you had. The decay rail on screen shows every letter still alive and
every letter already gone, tilted and struck through in red.

The game plays fair: it only ever bans letters that are **not** in the
secret word, so the answer can always still be found. But your guessing
space rots one letter at a time, which turns the usual opening-word
routine on its head — a brilliant first guess that spends rare letters
can cost you the alphabet you need later.

## How a game plays

- **6 guesses** at a five-letter secret, graded tile by tile with strict
  duplicate handling.
- **The decay** lands after each guess that does not win, announced in
  words: which letter fell, and that it can never be typed again.
- **Daily mode** — one puzzle per day, seeded by the date, the same word
  for everyone. **Endless mode** — a fresh word every game.
- **Stats that persist** — games played, win percentage, current and best
  streaks, kept in localStorage.
- **Share** — a finished game copies the familiar emoji grid to the
  clipboard.

## Controls

Type with a physical keyboard or click the on-screen keys. **Enter**
submits a guess, **⌫** deletes a letter. The **Daily** and **Endless**
buttons in the header start each mode.

## Screenshots

1. `screenshots/1-cover.jpg` — the cover: a fresh board, the how-to-play
   panel with the rules and the decay twist, and the full decay rail.
2. `screenshots/2-midgame.jpg` — a game in progress: three guesses graded,
   three letters already decayed on the rail and struck off the keyboard,
   and the message naming the letter that just fell.
3. `screenshots/3-end.jpg` — a won game: the word found, the answer and
   the stats line on the end panel, with Share and New word buttons.
4. `screenshots/4-rail.jpg` — a late endless game with the rail heavily
   decayed, showing how little alphabet is left to guess with.

## Layout

- `game/index.html` — the page, all styling, the rules panel (no external fonts, images or scripts).
- `game/src/words.js` — the word lists: secrets the game may pick, and extra legal guesses.
- `game/src/decay.js` — the decay mechanic: the seeded PRNG, the daily seed, and picking which letter falls.
- `game/src/game.js` — the rules as a pure state machine: scoring a guess, applying bans, win and loss, the share grid.
- `game/src/stats.js` — played / won / streak records in localStorage.
- `game/src/ui.js` — the board, the decay rail, the keyboard, all on-screen feedback, and the deterministic `?shot=` states the screenshots were taken from.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

Play it locally with `node serve.ts`, then open http://localhost:8080.
