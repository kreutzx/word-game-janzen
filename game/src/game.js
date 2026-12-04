// game.js — BACKWORDS controller: cards, tiles, keyboard, timer, stats.
//
// The deck lives in deck.js, the words in pairs.js, the points in
// scoring.js; this file only owns the page. It also stages the deterministic
// ?shot= states the maker's screenshots are taken from: ?shot=mid shows a
// graded wrong flip, ?shot=flip a card the moment it turns, ?shot=end a
// finished run — all frozen, all built from the game's own state functions.

import { buildRun, dailySeed, flipWord, randomSeed, HEARTS_PER_RUN } from './deck.js';
import { cardPoints, clearBonus, gradeFor, gradeGuess, placedCount } from './scoring.js';

const $ = (id) => document.getElementById(id);

const PRAISE = [
  'FLIPPED!',
  'Two in a row!',
  'Three flips running!',
  'The mirror loves you!',
  'Unstoppable — keep flipping!',
];

const state = {
  screen: 'start',
  cards: [],
  index: 0,
  slots: [],
  lockedSlots: new Set(),
  score: 0,
  cardPointsTotal: 0,
  streak: 0,
  bestStreak: 0,
  hearts: HEARTS_PER_RUN,
  solved: 0,
  palindromes: 0,
  assistLeft: 1,
  assistedThisCard: false,
  keyMarks: {},
  startedAt: 0,
  elapsed: 0,
  timerId: null,
  locked: false,
};

const session = { runs: 0, bestScore: 0, bestStreak: 0 };

/* ---------------- small helpers ---------------- */

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function currentCard() {
  return state.cards[state.index];
}

function typedWord() {
  return state.slots.join('');
}

function showScreen(name) {
  state.screen = name;
  $('startPanel').classList.toggle('hidden', name !== 'start');
  $('playPanel').classList.toggle('hidden', name !== 'play');
  $('endPanel').classList.toggle('hidden', name !== 'end');
}

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = `message${kind ? ` ${kind}` : ''}`;
}

/* ---------------- rendering ---------------- */

function renderStats() {
  $('scoreVal').textContent = state.score.toLocaleString('en-US');
  $('streakVal').textContent = state.streak;
  $('heartsVal').textContent = '♥'.repeat(state.hearts) + '♡'.repeat(HEARTS_PER_RUN - state.hearts);
  $('cardVal').textContent = state.cards.length
    ? `${Math.min(state.index + 1, state.cards.length)} / ${state.cards.length}`
    : '– / 10';
  $('timeVal').textContent = formatClock(state.elapsed);
}

function renderSession() {
  $('sessionStats').textContent =
    `Runs ${session.runs} · Best score ${session.bestScore.toLocaleString('en-US')} · Best streak ${session.bestStreak}`;
}

function renderTiles() {
  const box = $('tiles');
  box.innerHTML = '';
  state.slots.forEach((letter, i) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    if (letter) tile.classList.add(state.lockedSlots.has(i) ? 'hint' : 'filled');
    tile.textContent = letter;
    box.appendChild(tile);
  });
  renderGhost();
}

function renderFeedback(guess, marks) {
  const box = $('tiles');
  box.innerHTML = '';
  [...guess].forEach((letter, i) => {
    const tile = document.createElement('div');
    tile.className = `tile ${marks[i]}`;
    tile.textContent = letter;
    box.appendChild(tile);
  });
  $('mirrorGhost').innerHTML = '';
}

function renderGhost() {
  const typed = typedWord().replace(/ /g, '');
  $('mirrorGhost').innerHTML = typed
    ? `your letters, in the mirror: <b>${flipWord(typed)}</b>`
    : '';
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const MARK_RANK = { out: 1, in: 2, right: 3 };

function buildKeyboard() {
  const kb = $('keyboard');
  kb.innerHTML = '';
  KEY_ROWS.forEach((row, rowIndex) => {
    const div = document.createElement('div');
    div.className = 'krow';
    if (rowIndex === 2) div.appendChild(makeKey('ENTER', 'ENTER', 'wide'));
    [...row].forEach((letter) => div.appendChild(makeKey(letter, letter, '')));
    if (rowIndex === 2) div.appendChild(makeKey('⌫', 'BACK', 'wide'));
    kb.appendChild(div);
  });
}

function makeKey(label, action, cls) {
  const btn = document.createElement('button');
  btn.className = `key ${cls}`.trim();
  btn.textContent = label;
  btn.dataset.action = action;
  btn.addEventListener('click', () => press(action));
  return btn;
}

function renderKeyboard() {
  document.querySelectorAll('.key').forEach((btn) => {
    const action = btn.dataset.action;
    btn.classList.remove('right', 'in', 'out');
    if (action.length === 1 && state.keyMarks[action]) {
      btn.classList.add(state.keyMarks[action]);
    }
  });
}

/* ---------------- card flow ---------------- */

function freshSlots(card) {
  state.slots = new Array(card.answer.length).fill('');
  state.lockedSlots = new Set();
  state.assistedThisCard = false;
}

function showCard() {
  const card = currentCard();
  freshSlots(card);
  state.keyMarks = {};
  $('cardEl').classList.toggle('palindrome', card.palindrome);
  $('cardEl').classList.remove('flipped');
  $('shownWord').textContent = card.shown;
  $('shownReflect').textContent = card.shown;
  $('clueText').innerHTML =
    `Clue for the flip: <b>${card.clue}</b> — type the ${card.answer.length}-letter word ${card.shown} becomes backwards.`;
  $('assistBtn').disabled = state.assistLeft <= 0;
  $('assistBtn').textContent = state.assistLeft > 0
    ? '🪞 MIRROR ASSIST (1 per run)'
    : '🪞 MIRROR ASSIST (used)';
  setMessage('');
  renderTiles();
  renderKeyboard();
  renderStats();
}

function startRun(seed) {
  stopTimer();
  state.cards = buildRun(seed);
  state.index = 0;
  state.score = 0;
  state.cardPointsTotal = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hearts = HEARTS_PER_RUN;
  state.solved = 0;
  state.palindromes = 0;
  state.assistLeft = 1;
  state.elapsed = 0;
  state.locked = false;
  state.startedAt = Date.now();
  state.timerId = setInterval(() => {
    state.elapsed = (Date.now() - state.startedAt) / 1000;
    $('timeVal').textContent = formatClock(state.elapsed);
  }, 500);
  showScreen('play');
  showCard();
}

function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function solveCard() {
  const card = currentCard();
  const points = cardPoints(card, state.streak, state.assistedThisCard);
  state.score += points;
  state.cardPointsTotal += points;
  state.solved += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (card.palindrome) state.palindromes += 1;
  $('backWord').textContent = card.answer;
  $('backPoints').textContent = `+${points}`;
  $('cardEl').classList.add('flipped');
  setMessage(
    card.palindrome
      ? `IT FLIPS TO ITSELF — palindrome, double points!`
      : PRAISE[Math.min(state.streak - 1, PRAISE.length - 1)],
    'good',
  );
  renderStats();
  state.locked = true;
  setTimeout(() => {
    state.locked = false;
    state.index += 1;
    if (state.index >= state.cards.length) endRun(false);
    else showCard();
  }, 1250);
}

function failGuess(guess) {
  const card = currentCard();
  const marks = gradeGuess(guess, card.answer);
  marks.forEach((mark, i) => {
    const letter = guess[i];
    if (!state.keyMarks[letter] || MARK_RANK[mark] > MARK_RANK[state.keyMarks[letter]]) {
      state.keyMarks[letter] = mark;
    }
  });
  state.hearts -= 1;
  state.streak = 0;
  renderFeedback(guess, marks);
  renderKeyboard();
  renderStats();
  $('tiles').classList.add('shake');
  setTimeout(() => $('tiles').classList.remove('shake'), 450);
  const placed = placedCount(guess, card.answer);
  if (state.hearts <= 0) {
    setMessage(`${placed} of ${card.answer.length} letters in place — and that was the last heart. The answer was ${card.answer}.`, 'bad');
    state.locked = true;
    setTimeout(() => { state.locked = false; endRun(true); }, 1600);
    return;
  }
  setMessage(`${placed} of ${card.answer.length} letters in place — one heart gone. Read the colours and flip again.`, 'bad');
  state.locked = true;
  const wasAssisted = state.assistedThisCard;
  setTimeout(() => {
    state.locked = false;
    freshSlots(card);
    if (wasAssisted) {
      state.assistedThisCard = true;
      applyAssistSlots();
    }
    renderTiles();
  }, 1400);
}

function submitFlip() {
  if (state.locked || state.screen !== 'play') return;
  const card = currentCard();
  if (state.slots.some((letter) => letter === '')) {
    setMessage(`Fill every tile — the flip has ${card.answer.length} letters.`, 'bad');
    $('tiles').classList.add('shake');
    setTimeout(() => $('tiles').classList.remove('shake'), 450);
    return;
  }
  const guess = typedWord();
  if (guess === card.answer) solveCard();
  else failGuess(guess);
}

function applyAssistSlots() {
  const card = currentCard();
  const last = card.answer.length - 1;
  state.slots[0] = card.answer[0];
  state.slots[last] = card.answer[last];
  state.lockedSlots = new Set([0, last]);
}

function useAssist() {
  if (state.locked || state.screen !== 'play' || state.assistLeft <= 0) return;
  state.assistLeft -= 1;
  state.assistedThisCard = true;
  applyAssistSlots();
  $('assistBtn').disabled = true;
  $('assistBtn').textContent = '🪞 MIRROR ASSIST (used)';
  setMessage('The mirror shows the first and last letters. Solving this card now pays 50 less.', '');
  renderTiles();
}

function press(action) {
  if (state.locked || state.screen !== 'play') return;
  if (action === 'ENTER') { submitFlip(); return; }
  if (action === 'BACK') {
    for (let i = state.slots.length - 1; i >= 0; i -= 1) {
      if (state.slots[i] && !state.lockedSlots.has(i)) {
        state.slots[i] = '';
        break;
      }
    }
    renderTiles();
    return;
  }
  const empty = state.slots.findIndex((letter, i) => letter === '' && !state.lockedSlots.has(i));
  if (empty === -1) return;
  state.slots[empty] = action;
  renderTiles();
}

function endRun(cracked) {
  stopTimer();
  state.elapsed = state.startedAt ? (Date.now() - state.startedAt) / 1000 : state.elapsed;
  const cleared = state.solved === state.cards.length;
  const bonus = cleared ? clearBonus(state.elapsed) : 0;
  state.score += bonus;
  session.runs += 1;
  session.bestScore = Math.max(session.bestScore, state.score);
  session.bestStreak = Math.max(session.bestStreak, state.bestStreak);
  $('endTitle').textContent = cracked ? '💔 THE MIRROR CRACKED' : 'RUN COMPLETE!';
  $('endGrade').textContent = gradeFor(state.score, state.solved, state.cards.length);
  const rows = [
    [`Cards flipped`, `${state.solved} of ${state.cards.length}`],
    [`Card points`, state.cardPointsTotal.toLocaleString('en-US')],
    [`Palindromes doubled`, `${state.palindromes}`],
    [`Speed bonus${cleared ? '' : ' (flip all 10 to earn it)'}`, cleared ? `${bonus}` : '0'],
    [`Best streak`, `${state.bestStreak}`],
    [`Time`, formatClock(state.elapsed)],
  ];
  $('endLines').innerHTML =
    rows.map(([k, v]) => `<div class="row"><span>${k}</span><b>${v}</b></div>`).join('') +
    `<div class="row total"><span>SCORE</span><b>${state.score.toLocaleString('en-US')}</b></div>`;
  renderStats();
  renderSession();
  showScreen('end');
}

/* ---------------- wiring ---------------- */

$('dailyBtn').addEventListener('click', () => startRun(dailySeed()));
$('randomBtn').addEventListener('click', () => startRun(randomSeed()));
$('againBtn').addEventListener('click', () => startRun(randomSeed()));
$('againDailyBtn').addEventListener('click', () => startRun(dailySeed()));
$('assistBtn').addEventListener('click', useAssist);
document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play') return;
  if (event.key === 'Enter') press('ENTER');
  else if (event.key === 'Backspace') press('BACK');
  else if (/^[a-zA-Z]$/.test(event.key)) press(event.key.toUpperCase());
});

buildKeyboard();
renderSession();
renderStats();

/* ---------------- deterministic screenshot states ---------------- */

function stageShot(name) {
  const drawer = { shown: 'DRAWER', answer: 'REWARD', clue: 'What you earn for winning a contest', palindrome: false };
  const stressed = { shown: 'STRESSED', answer: 'DESSERTS', clue: 'Sweet treats you eat after dinner', palindrome: false };
  if (name === 'mid') {
    state.cards = [drawer, ...buildRun(7).slice(0, 9)];
    state.index = 0;
    state.score = 640; state.streak = 0; state.hearts = 2; state.elapsed = 41;
    showScreen('play');
    showCard();
    renderFeedback('REWADR', gradeGuess('REWADR', 'REWARD'));
    state.keyMarks = { R: 'right', E: 'right', W: 'right', A: 'right', D: 'in' };
    renderKeyboard();
    setMessage('4 of 6 letters in place — one heart gone. Read the colours and flip again.', 'bad');
    renderStats();
    $('cardVal').textContent = '4 / 10';
  } else if (name === 'flip') {
    state.cards = [stressed, ...buildRun(11).slice(0, 9)];
    state.index = 0;
    state.score = 900; state.streak = 4; state.hearts = 3; state.elapsed = 37;
    showScreen('play');
    showCard();
    state.slots = [...'DESSERTS'];
    renderTiles();
    document.querySelectorAll('#tiles .tile').forEach((tile) => tile.classList.add('right'));
    $('backWord').textContent = 'DESSERTS';
    $('backPoints').textContent = '+230';
    $('cardEl').classList.add('flipped');
    setMessage(PRAISE[3], 'good');
    renderStats();
    $('cardVal').textContent = '3 / 10';
  } else if (name === 'end') {
    state.cards = buildRun(dailySeed());
    state.solved = 10; state.cardPointsTotal = 1385; state.palindromes = 2;
    state.bestStreak = 7; state.streak = 7; state.index = 9;
    state.elapsed = 67; state.score = 1385;
    session.runs = 2; session.bestScore = 1400; session.bestStreak = 6;
    endRun(false); // adds the 265 speed bonus itself: 1385 + 265 = 1650
    renderStats();
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
