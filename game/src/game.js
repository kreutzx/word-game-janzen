// WORDVAULT 5 — game.js: the page controller module (board, keyboard, modes, timer, stats).
// game.js — WORDVAULT 5 controller: board, keyboard, modes, timer, stats.
// The rules live in engine.js and the dictionary in words.js; this file only
// owns the page. It also stages the deterministic ?shot= states the maker's
// screenshots are taken from (the kit's own pattern): ?shot=mid|win|blitz
// pre-plays fixed guesses against a fixed word, timers frozen.

import { ANSWERS, VALID_GUESSES, GUESS_SET } from './words.js';
import {
  WORD_LEN, MAX_GUESSES, BLITZ_SECONDS, PEEK_COST,
  scoreGuess, countCandidates, hardModeViolation, finalScore,
  mulberry32, hashString, dailyWordIndex, todayKey, formatClock,
} from './engine.js';

const $ = (id) => document.getElementById(id);
const boardEl = $('board'), msgEl = $('message'), kbEl = $('keyboard'), bannerEl = $('banner');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const shotSeed = Number(params.get('seed') || 1);

const stats = { played: 0, wins: 0, streak: 0, best: 0 };
let S = null; // per-game state

function pickAnswer(kind) {
  if (kind === 'daily') return ANSWERS[dailyWordIndex(ANSWERS.length)];
  const rng = mulberry32((Math.random() * 2 ** 31) >>> 0);
  return ANSWERS[Math.floor(rng() * ANSWERS.length)];
}

function newGame({ mode = S?.mode || 'classic', kind = 'random', answer = null } = {}) {
  const total = mode === 'blitz' ? BLITZ_SECONDS : 300;
  S = {
    mode, kind,
    answer: answer || pickAnswer(kind),
    row: 0, col: 0, current: '',
    history: [], keyMarks: {},
    peeked: {}, peekUsed: false,
    over: false, won: false,
    total, left: total,
    startedAt: Date.now(),
    timerId: null,
  };
  document.querySelectorAll('#modePills .pill').forEach((p) =>
    p.classList.toggle('on', p.dataset.mode === mode));
  $('peekBtn').disabled = false;
  bannerEl.className = ''; bannerEl.innerHTML = '';
  setMessage(kind === 'daily' ? `Daily vault — ${todayKey()}. Good luck.` : 'A new vault. Six guesses.');
  renderBoard(); renderKeyboard(); updateVault(); updateTimer();
  if (S.timerId) clearInterval(S.timerId);
  if (!SHOT) {
    S.timerId = setInterval(tick, 250);
  }
}

function tick() {
  const elapsed = (Date.now() - S.startedAt) / 1000;
  S.left = Math.max(0, S.total - elapsed);
  updateTimer();
  if (S.mode === 'blitz' && S.left <= 0 && !S.over) endGame(false, 'Time! The vault sealed itself.');
}

function updateTimer() {
  const el = $('timer');
  if (S.mode === 'blitz') {
    el.textContent = '⏱ ' + formatClock(S.left);
    el.classList.toggle('low', S.left <= 30);
  } else {
    el.textContent = '';
    el.classList.remove('low');
  }
}

function setMessage(text, bad = false) {
  msgEl.textContent = text;
  msgEl.classList.toggle('bad', bad);
}

function renderBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement('div');
    row.className = 'row'; row.id = 'row' + r;
    for (let c = 0; c < WORD_LEN; c++) {
      const t = document.createElement('div');
      t.className = 'tile'; t.id = `t${r}-${c}`;
      row.appendChild(t);
    }
    boardEl.appendChild(row);
  }
  S.history.forEach((h, r) => paintRow(r, h.guess, h.marks, false));
  paintCurrent();
}

function paintRow(r, guess, marks, animate) {
  for (let c = 0; c < WORD_LEN; c++) {
    const t = $(`t${r}-${c}`);
    t.textContent = guess[c].toUpperCase();
    t.className = 'tile ' + marks[c] + (animate ? ' reveal' : '');
    if (animate) t.style.animationDelay = `${c * 110}ms`;
  }
}

function paintCurrent() {
  if (S.over) return;
  for (let c = 0; c < WORD_LEN; c++) {
    const t = $(`t${S.row}-${c}`);
    const typed = S.current[c];
    if (typed) { t.textContent = typed.toUpperCase(); t.className = 'tile filled'; }
    else if (S.peeked[c]) { t.textContent = S.peeked[c].toUpperCase(); t.className = 'tile peeked'; }
    else { t.textContent = ''; t.className = 'tile'; }
  }
}

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function renderKeyboard() {
  kbEl.innerHTML = '';
  KEY_ROWS.forEach((letters, i) => {
    const row = document.createElement('div');
    row.className = 'krow';
    if (i === 2) row.appendChild(keyBtn('Enter', 'wide'));
    for (const ch of letters) row.appendChild(keyBtn(ch, '', ch));
    if (i === 2) row.appendChild(keyBtn('⌫', 'wide', 'Backspace'));
    kbEl.appendChild(row);
  });
}
function keyBtn(label, cls, value = label) {
  const b = document.createElement('button');
  b.className = 'key ' + cls + (S.keyMarks[value] ? ' ' + S.keyMarks[value] : '');
  b.textContent = label; b.dataset.key = value;
  b.addEventListener('click', () => press(value));
  return b;
}
function refreshKeyboard() {
  kbEl.querySelectorAll('.key').forEach((b) => {
    const v = b.dataset.key;
    if (v.length === 1 && S.keyMarks[v]) b.className = 'key ' + S.keyMarks[v];
  });
}

function updateVault() {
  const n = S.history.length === 0 ? ANSWERS.length : countCandidates(ANSWERS, S.history);
  $('vaultBig').textContent = n.toLocaleString('en-US');
  $('vaultBar').style.width = `${Math.max(1.5, (n / ANSWERS.length) * 100)}%`;
  return n;
}

function press(key) {
  if (!S || S.over) return;
  if (key === 'Backspace') { S.current = S.current.slice(0, -1); paintCurrent(); return; }
  if (key === 'Enter') { submitGuess(); return; }
  if (/^[a-z]$/i.test(key) && S.current.length < WORD_LEN) {
    S.current += key.toLowerCase(); paintCurrent();
  }
}
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Enter' || e.key === 'Backspace' || /^[a-zA-Z]$/.test(e.key)) press(e.key);
});

function shakeRow() {
  const row = $('row' + S.row);
  row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
}

function submitGuess() {
  const guess = S.current;
  if (guess.length < WORD_LEN) { setMessage('Too short — the word has 5 letters.', true); shakeRow(); return; }
  if (!GUESS_SET.has(guess)) { setMessage(`"${guess.toUpperCase()}" is not in the vault dictionary.`, true); shakeRow(); return; }
  if (S.mode === 'hard') {
    const v = hardModeViolation(guess, S.history);
    if (v) { setMessage(v, true); shakeRow(); return; }
  }
  const marks = scoreGuess(guess, S.answer);
  S.history.push({ guess, marks });
  const rank = { correct: 3, present: 2, absent: 1 };
  for (let i = 0; i < WORD_LEN; i++) {
    const ch = guess[i];
    if (!S.keyMarks[ch] || rank[marks[i]] > rank[S.keyMarks[ch]]) S.keyMarks[ch] = marks[i];
  }
  paintRow(S.row, guess, marks, true);
  refreshKeyboard();
  const left = updateVault();
  S.current = '';
  if (guess === S.answer) { endGame(true); return; }
  S.row++;
  if (S.row >= MAX_GUESSES) { endGame(false, 'Out of guesses.'); return; }
  paintCurrent();
  setMessage(`${MAX_GUESSES - S.row} guesses left · ${left} word${left === 1 ? '' : 's'} still fit${left === 1 ? 's' : ''} the clues.`);
}

function endGame(won, why = '') {
  S.over = true; S.won = won;
  if (S.timerId) clearInterval(S.timerId);
  const elapsed = (Date.now() - S.startedAt) / 1000;
  if (S.mode !== 'blitz') S.left = Math.max(0, S.total - elapsed);
  const score = finalScore({
    won, guessesUsed: S.history.length,
    secondsLeft: S.left, secondsTotal: S.total,
    peekUsed: S.peekUsed, blitz: S.mode === 'blitz',
  });
  stats.played++; if (won) { stats.wins++; stats.streak++; } else stats.streak = 0;
  stats.best = Math.max(stats.best, score);
  $('stPlayed').textContent = stats.played;
  $('stWins').textContent = stats.wins;
  $('stStreak').textContent = stats.streak;
  $('stBest').textContent = stats.best;
  const rowsLeft = MAX_GUESSES - S.history.length;
  bannerEl.innerHTML = won
    ? `<h2>🔓 Vault cracked in ${S.history.length} ${S.history.length === 1 ? 'guess' : 'guesses'}!</h2>
       <p>The word was <b>${S.answer.toUpperCase()}</b>.</p>
       <p>Score <b>${score}</b> = 600 win + ${rowsLeft * 100} unused rows + ${score - 600 - rowsLeft * 100 + (S.peekUsed ? PEEK_COST : 0)} speed bonus${S.peekUsed ? ' − 150 peek' : ''}.</p>
       <p>Press Daily or Random for the next vault.</p>`
    : `<h2>🔒 The vault stays shut.</h2>
       <p>${why} The word was <b>${S.answer.toUpperCase()}</b>.</p>
       <p>Press Daily or Random to try another vault.</p>`;
  bannerEl.className = 'show';
  setMessage(won ? 'You cracked it!' : 'So close — the vault keeps its word.');
}

// Peek: expose one still-hidden letter of the answer, once per game (−150 pts).
$('peekBtn').addEventListener('click', () => {
  if (!S || S.over || S.peekUsed) return;
  const known = new Set(Object.keys(S.peeked).map(Number));
  S.history.forEach((h) => h.marks.forEach((m, i) => { if (m === 'correct') known.add(i); }));
  const hidden = [0, 1, 2, 3, 4].filter((i) => !known.has(i));
  if (!hidden.length) { setMessage('Nothing left to peek — every letter is placed.'); return; }
  const at = hidden[0];
  S.peeked[at] = S.answer[at];
  S.peekUsed = true;
  $('peekBtn').disabled = true;
  paintCurrent();
  setMessage(`Peek: position ${at + 1} is ${S.answer[at].toUpperCase()} (−${PEEK_COST} pts if you win).`);
});

document.querySelectorAll('#modePills .pill').forEach((p) =>
  p.addEventListener('click', () => newGame({ mode: p.dataset.mode, kind: 'random' })));
$('dailyBtn').addEventListener('click', () => newGame({ mode: S.mode, kind: 'daily' }));
$('randomBtn').addEventListener('click', () => newGame({ mode: S.mode, kind: 'random' }));
$('cbToggle').addEventListener('change', (e) => document.body.classList.toggle('cb', e.target.checked));

$('specLine').innerHTML =
  `<b>${ANSWERS.length}</b> hidden words · <b>${VALID_GUESSES.length}</b> valid guesses · ` +
  `<b>3</b> modes · <b>6</b> guesses · <b>1</b> peek token · <b>1</b> daily vault`;

// ---- deterministic screenshot staging (the maker's shots; timers frozen) ----
function stageShot() {
  if (SHOT === 'mid' || SHOT === 'win') {
    newGame({ mode: 'classic', kind: 'random', answer: 'light' });
    for (const g of ['slate', 'pride']) { S.current = g; submitGuess(); }
    if (SHOT === 'mid') {
      S.current = 'glint'; submitGuess();
      S.current = 'li'; paintCurrent();
      const n = countCandidates(ANSWERS, S.history);
      setMessage(`3 guesses left · only ${n} word${n === 1 ? '' : 's'} still fit the clues.`);
    } else {
      S.current = 'light'; submitGuess();
    }
  } else if (SHOT === 'blitz') {
    newGame({ mode: 'blitz', kind: 'random', answer: 'crane' });
    for (const g of ['slate', 'audio']) { S.current = g; submitGuess(); }
    S.left = 157; updateTimer();
    setMessage('Blitz: 2:37 left before the vault seals.');
  } else {
    newGame({ mode: 'classic', kind: 'daily' });
  }
  void hashString; void shotSeed; // seed accepted for parity with shots.json
}
stageShot();
