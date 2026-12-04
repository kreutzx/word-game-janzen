# BACKWORDS — every word is another word backwards · 47 mirror pairs · 16 palindromes · 10 cards a run · 3 hearts

[![bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kreutzx/word-game-janzen/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**BACKWORDS** is an original word game that runs entirely from static files — no
install, no network, no external assets. It is built on one piece of wordplay:
some words, read backwards, are other words. STRESSED in the mirror is
DESSERTS. DRAWER flips to REWARD. The game deals you the word; you type the flip.

## The twist: the mirror

Every card shows a word above a mirror line, its reflection fading beneath it.
The word it becomes read backwards is a different real word, and that is your
answer. Each card also carries a clue describing the flipped word, so a card
can be cracked two ways: reverse the letters in your head, or solve the clue
and check it mirrors back. Two cards in every run are **mirror traps** —
palindromes like LEVEL and KAYAK that flip to themselves, announced on a gold
card and worth double.

## How a run plays

- **10 cards** a run: 8 reversals and 2 palindromes, shuffled.
- **The clue** under each card describes the word you are typing.
- **Letter-by-letter feedback** — a wrong flip is not silent: its tiles light
  green (right letter, right place), amber (right letter, wrong place) or grey
  (not in the word), with strict duplicate handling, and the page tells you how
  many letters sit in place.
- **3 hearts** — a wrong flip costs one. Lose all three and the mirror cracks.
- **Mirror Assist** — once per run, reveal the flip's first and last letters,
  at −50 points if you go on to solve the card.
- **Scoring** — 40 + 20 per letter + 10 per step of your current streak;
  palindromes pay double; flip all 10 cards for a speed bonus of up to 600.
  A finished run earns a title, from *Still Warming Up* to *Mirror Master*.
- **Daily + Random runs** — the daily run is seeded by the calendar date, so
  everyone who plays today flips the same 10 cards; Random deals a fresh set.
- **Session stats** — runs played, best score and best streak, kept across
  runs in the session.
- **The mirror ghost** — as you type, the page shows your own letters read in
  the mirror, so the mechanic is always on screen.

## Controls

Type with a physical keyboard or tap the on-screen keys. **Enter** submits
the flip, **⌫** deletes a letter. The Daily / Random buttons start a run, and
the Mirror Assist button is mouse- or touch-friendly.

## Screenshots

1. `screenshots/1-cover.jpg` — the cover: the STRESSED → DESSERTS mirror card,
   the rules, and the two ways to start a run.
2. `screenshots/2-midgame.jpg` — a run in progress: DRAWER on the card, a wrong
   flip (REWADR) lit up letter by letter — 4 of 6 in place — one heart gone.
3. `screenshots/3-flip.jpg` — the moment a card turns: STRESSED has flipped to
   DESSERTS for +230, the typed word all green, streak at 4.
4. `screenshots/4-end.jpg` — a finished run: all 10 cards flipped, the score
   breakdown with the speed bonus, and the Mirror Master title.

## Layout

- `game/index.html` — the page and all styling (no external fonts, images or scripts).
- `game/src/pairs.js` — the deck: the reversal pairs with their clues, and the palindromes.
- `game/src/deck.js` — run building with no DOM: the flip itself, the seeded shuffle, the daily seed.
- `game/src/scoring.js` — points, streaks, the letter-by-letter grading of a guess, and the end-of-run titles.
- `game/src/game.js` — the controller: cards, tiles, keyboard, timer, hearts, stats, and the deterministic `?shot=` states the screenshots were taken from.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

Play it locally with `node serve.ts`, then open http://localhost:8080.
