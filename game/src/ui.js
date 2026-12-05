// ui.js — everything the player sees, and the hands that drive game.js.
//
// The page is three columns of furniture around one board: a rules panel
// that never hides, the board with its DECAY RAIL of crumbling letters,
// and an on-screen keyboard that greys out what has decayed. All feedback
// is written in words on the page — nothing about the twist is hidden.

import { MAX_GUESSES, WORD_LENGTH, createGame, submitGuess, shareGrid } from './game.js';
import { ALPHABET, dailyLabel } from './decay.js';
import { loadStats, recordGame, winPercent } from './stats.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const SHOT_GUESSES = ['crane', 'slate', 'about', 'above', 'actor', 'acute', 'admit'];

const el = (id) => document.getElementById(id);

export function startApp() {
  const ui = {
    board: el('board'),
    rail: el('rail'),
    keys: el('keys'),
    message: el('message'),
    decayNote: el('decay-note'),
    endPanel: el('end-panel'),
    endTitle: el('end-title'),
    endText: el('end-text'),
    statsLine: el('stats-line'),
    modeLabel: el('mode-label'),
    current: '',
    game: null,
    stats: loadStats(),
    recorded: false,
  };

  function newGame(mode) {
    ui.game = createGame(mode);
    ui.current = '';
    ui.recorded = false;
    ui.modeLabel.textContent = mode === 'daily'
      ? `Daily puzzle — ${dailyLabel()}`
      : 'Endless — a fresh word every game';
    el('btn-again').textContent = mode === 'daily' ? 'Play endless' : 'New word';
    render(ui);
    setMessage(ui, mode === 'daily'
      ? 'Guess the five-letter word. One letter decays after every guess.'
      : 'A fresh word. One letter decays after every guess.');
  }

  el('btn-daily').addEventListener('click', () => newGame('daily'));
  el('btn-endless').addEventListener('click', () => newGame('endless'));
  el('btn-again').addEventListener('click', () => newGame(ui.game.mode === 'daily' ? 'endless' : 'endless'));
  el('btn-share').addEventListener('click', async () => {
    const title = ui.game.mode === 'daily' ? `Letter Decay ${dailyLabel()}` : 'Letter Decay (endless)';
    try {
      await navigator.clipboard.writeText(shareGrid(ui.game, title));
      setMessage(ui, 'Result copied — paste it anywhere to share.');
    } catch {
      setMessage(ui, 'Sharing needs clipboard permission in this browser.');
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    handleKey(ui, ev.key, () => newGame(ui.game.mode));
  });
  ui.newGame = newGame;
  newGame('daily');
  applyShotState(ui);
  return ui;
}

function setMessage(ui, text) {
  ui.message.textContent = text;
}

function letterStates(ui) {
  const best = {};
  ui.game.guesses.forEach((guess, gi) => {
    guess.split('').forEach((ch, i) => {
      const mark = ui.game.marks[gi][i];
      const rank = { wrong: 1, close: 2, right: 3 }[mark];
      if (!best[ch] || rank > best[ch].rank) best[ch] = { rank, mark };
    });
  });
  return best;
}

export function render(ui) {
  const { game } = ui;
  // Board: finished rows show their marks; the live row shows typing.
  ui.board.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r += 1) {
    const row = document.createElement('div');
    row.className = 'row';
    for (let c = 0; c < WORD_LENGTH; c += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (r < game.guesses.length) {
        cell.textContent = game.guesses[r][c].toUpperCase();
        cell.classList.add(game.marks[r][c]);
      } else if (r === game.guesses.length && game.status === 'playing') {
        cell.textContent = (ui.current[c] || '').toUpperCase();
        if (ui.current[c]) cell.classList.add('filled');
      }
      row.appendChild(cell);
    }
    ui.board.appendChild(row);
  }
  // Decay rail: every letter of the alphabet, banned ones crumbled.
  ui.rail.innerHTML = '';
  for (const ch of ALPHABET) {
    const chip = document.createElement('span');
    chip.className = 'chip' + (game.banned.has(ch) ? ' banned' : '');
    chip.textContent = ch.toUpperCase();
    ui.rail.appendChild(chip);
  }
  const left = 26 - 5 - game.banned.size;
  ui.decayNote.textContent = game.banned.size === 0
    ? 'No letters have decayed yet. The first falls after your first guess.'
    : `${game.banned.size} letter${game.banned.size === 1 ? '' : 's'} decayed: ${[...game.banned].map((c) => c.toUpperCase()).join(' ')} — ${left} safe letters remain outside the word.`;
  // Keyboard.
  const states = letterStates(ui);
  ui.keys.innerHTML = '';
  for (const rowText of KEY_ROWS) {
    const row = document.createElement('div');
    row.className = 'keyrow';
    if (rowText.startsWith('z')) row.appendChild(keyButton(ui, 'Enter', 'wide'));
    for (const ch of rowText) {
      const btn = document.createElement('button');
      btn.className = 'key';
      btn.textContent = ch.toUpperCase();
      if (game.banned.has(ch)) btn.classList.add('banned');
      else if (states[ch]) btn.classList.add(states[ch].mark);
      btn.addEventListener('click', () => handleKey(ui, ch, () => {}));
      row.appendChild(btn);
    }
    if (rowText.startsWith('z')) row.appendChild(keyButton(ui, '⌫', 'wide'));
    ui.keys.appendChild(row);
  }
  // End panel.
  if (game.status === 'playing') {
    ui.endPanel.classList.add('hidden');
  } else {
    ui.endPanel.classList.remove('hidden');
    if (!ui.recorded) {
      ui.recorded = true;
      ui.stats = recordGame(ui.stats, {
        won: game.status === 'won',
        guesses: game.guesses.length,
        dailyKey: game.mode === 'daily' ? dailyLabel() : null,
      });
    }
    ui.endTitle.textContent = game.status === 'won' ? 'You got it!' : 'Out of guesses';
    ui.endText.textContent = game.status === 'won'
      ? `The word was ${game.answer.toUpperCase()} — found in ${game.guesses.length} of ${MAX_GUESSES} guesses, with ${game.banned.size} letter${game.banned.size === 1 ? '' : 's'} decayed.`
      : `The word was ${game.answer.toUpperCase()}. The decay got there first this time.`;
    const s = ui.stats;
    ui.statsLine.textContent = `Played ${s.played} · Won ${winPercent(s)}% · Streak ${s.streak} · Best ${s.bestStreak}`;
  }
}

function keyButton(ui, label, cls) {
  const btn = document.createElement('button');
  btn.className = `key ${cls}`;
  btn.textContent = label;
  btn.addEventListener('click', () => handleKey(ui, label === '⌫' ? 'Backspace' : 'Enter', () => {}));
  return btn;
}

export function handleKey(ui, key, restart) {
  const { game } = ui;
  if (game.status !== 'playing') return;
  if (key === 'Backspace') {
    ui.current = ui.current.slice(0, -1);
  } else if (key === 'Enter') {
    if (ui.current.length !== WORD_LENGTH) {
      setMessage(ui, 'Type five letters, then press Enter.');
      return;
    }
    const result = submitGuess(game, ui.current);
    if (!result.ok) {
      setMessage(ui, result.reason);
      return;
    }
    const played = ui.current.toUpperCase();
    ui.current = '';
    if (game.status === 'won') setMessage(ui, `${played} is exactly right.`);
    else if (game.status === 'lost') setMessage(ui, `${played} was the last guess.`);
    else if (result.ban) setMessage(ui, `${played} scored. But "${result.ban.toUpperCase()}" has decayed — it can never be typed again.`);
    else setMessage(ui, `${played} scored.`);
  } else if (/^[a-zA-Z]$/.test(key)) {
    const ch = key.toLowerCase();
    if (game.banned.has(ch)) {
      setMessage(ui, `"${ch.toUpperCase()}" has decayed — it cannot be typed any more.`);
      return;
    }
    if (ui.current.length < WORD_LENGTH) ui.current += ch;
  } else {
    return;
  }
  render(ui);
}

// Screenshot states: ?shot=mid plays a few guesses, ?shot=end plays to a
// win, so the maker's screenshots show the real game at real moments.
function applyShotState(ui) {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot !== 'mid' && shot !== 'end' && shot !== 'rail') return;
  const { game } = ui;
  const playable = SHOT_GUESSES.filter((w) => !w.split('').some((c) => game.banned.has(c)));
  const wrongs = playable.filter((w) => w !== game.answer);
  if (shot === 'mid') {
    let played = 0;
    for (const w of wrongs) {
      if (played >= 3 || game.status !== 'playing') break;
      if (submitGuess(game, w).ok) played += 1;
    }
    // Show two live letters being typed, never a decayed one.
    ui.current = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => !game.banned.has(c)).slice(0, 2).join('');
  } else if (shot === 'rail') {
    // Five wrong guesses: five letters decayed, one guess left.
    let played = 0;
    for (const w of wrongs) {
      if (played >= 5 || game.status !== 'playing') break;
      if (submitGuess(game, w).ok) played += 1;
    }
    render(ui);
    setMessage(ui, `Five letters have decayed and one guess is left. The rail shows what remains.`);
    return;
  } else {
    wrongs.slice(0, 2).forEach((w) => submitGuess(game, w));
    submitGuess(game, game.answer);
  }
  render(ui);
  if (shot === 'mid') {
    const lastBan = [...game.banned].pop();
    setMessage(ui, `"${(lastBan || 'S').toUpperCase()}" has decayed — it can never be typed again. Three guesses left.`);
  }
}
