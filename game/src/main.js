// Twin Harbor — game state, input, marking, timer, hints and level flow.
// The pictures themselves are painted by scene.js; this file owns the hunt.

import { LEVELS, SCENE_W, SCENE_H, differenceById } from './levels.js';
import { paintHarbour } from './scene.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('leftCanvas');
const right = $('rightCanvas');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  hintPulse: null, // {x, y, until}
  missMark: null, // {x, y, until}
  foundAt: new Map(), // id -> timestamp, for the ring pop animation
  cursor: { x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  shotMode: false,
};

function level() {
  return LEVELS[state.levelIndex];
}

function remaining() {
  return level().diffs.filter((id) => !state.found.has(id));
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeLeft = level().time;
  state.playing = true;
  state.paused = false;
  state.hintPulse = null;
  state.missMark = null;
  if (!keepScore) state.score = 0;
  $('levelName').textContent =
    `Level ${index + 1} of ${LEVELS.length} — ${level().name}`;
  say(`Level ${index + 1}: ${level().name}. ${level().diffs.length} differences are hiding.`);
  hideOverlay();
  updateHud();
  draw();
}

function say(text) {
  $('message').textContent = text;
}

function updateHud() {
  const total = level().diffs.length;
  $('foundNum').textContent = `${state.found.size}/${total}`;
  $('remainingNum').textContent = String(total - state.found.size);
  $('scoreNum').textContent = String(state.score);
  $('hintBtn').textContent = `💡 Hint (${state.hintsLeft})`;
  $('hintBtn').disabled = state.hintsLeft <= 0 || !state.playing;
  $('pauseBtn').textContent = state.paused ? 'Resume' : 'Pause';
  const t = Math.max(0, Math.ceil(state.timeLeft));
  $('timerNum').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const bar = $('timerBar');
  bar.style.width = `${(state.timeLeft / level().time) * 100}%`;
  bar.classList.toggle('low', state.timeLeft <= 30);
  const dots = $('dots');
  dots.innerHTML = '';
  level().diffs.forEach((id) => {
    const s = document.createElement('span');
    if (state.found.has(id)) s.className = 'got';
    dots.appendChild(s);
  });
}

function drawPanel(canvas, isRight, now) {
  const ctx = canvas.getContext('2d');
  const active = new Set(level().diffs);
  paintHarbour(ctx, {
    paletteName: level().palette,
    clutter: level().clutter,
    altered: (id) => isRight && active.has(id),
  });
  // Rings on everything found so far, in both pictures.
  for (const id of state.found) {
    const d = differenceById(id);
    const age = Math.min(1, (now - (state.foundAt.get(id) ?? now)) / 350);
    const pop = 1 + (1 - age) * 0.55;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 * pop, 0, Math.PI * 2);
    ctx.strokeStyle = '#7fb069';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.82 * pop, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Check badge
    const bx = d.x + d.r * 0.62;
    const by = d.y - d.r * 0.62;
    ctx.beginPath();
    ctx.arc(bx, by, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#7fb069';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.lineTo(bx - 2, by + 7);
    ctx.lineTo(bx + 9, by - 7);
    ctx.stroke();
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const phase = ((now / 450) % 1);
    ctx.beginPath();
    ctx.arc(state.hintPulse.x, state.hintPulse.y, 30 + phase * 85, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,138,${0.9 - phase * 0.7})`;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  if (state.missMark && now < state.missMark.until) {
    const { x, y } = state.missMark;
    ctx.strokeStyle = '#d1495b';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 20);
    ctx.lineTo(x + 20, y + 20);
    ctx.moveTo(x + 20, y - 20);
    ctx.lineTo(x - 20, y + 20);
    ctx.stroke();
  }
  if (state.cursor.visible && !isRight) {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 48, y); ctx.lineTo(x - 18, y);
    ctx.moveTo(x + 18, y); ctx.lineTo(x + 48, y);
    ctx.moveTo(x, y - 48); ctx.lineTo(x, y - 18);
    ctx.moveTo(x, y + 18); ctx.lineTo(x, y + 48);
    ctx.stroke();
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(12,16,38,0.55)';
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  }
}

function draw(now = performance.now()) {
  drawPanel(left, false, now);
  drawPanel(right, true, now);
}

function guess(x, y) {
  if (!state.playing || state.paused) return;
  const hit = remaining()
    .map(differenceById)
    .find((d) => Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, performance.now());
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    sfx.found(state.combo);
    const leftCount = remaining().length;
    say(leftCount === 0
      ? `Found it — ${hit.label.toLowerCase()}! That was the last one.`
      : `✓ ${hit.label}. +${gained} — ${leftCount} still hiding.`);
    updateHud();
    draw();
    if (leftCount === 0) levelCleared();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missMark = { x, y, until: performance.now() + 650 };
    sfx.miss();
    say('✗ Nothing differs there. −5 seconds.');
    updateHud();
    draw();
    if (state.timeLeft <= 0) timeUp();
  }
}

function levelCleared() {
  state.playing = false;
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  sfx.win();
  updateHud();
  draw();
  if (state.levelIndex + 1 < LEVELS.length) {
    showOverlay(
      `${level().name} cleared! 🎉`,
      `Every difference found with ${Math.ceil(state.timeLeft)}s to spare (+${bonus} time bonus). ` +
        `Score so far: ${state.score}. The harbor gets darker — and sneakier.`,
      `Next: ${LEVELS[state.levelIndex + 1].name}`,
      () => startLevel(state.levelIndex + 1),
    );
  } else {
    showOverlay(
      'Harbor Master! 🏆',
      `All three evenings solved. Final score: ${state.score} ` +
        `(including a +${bonus} time bonus). The twins can hide nothing from you.`,
      'Play again',
      () => startLevel(0, false),
    );
  }
}

function timeUp() {
  state.playing = false;
  sfx.lose();
  const missed = remaining().map((id) => differenceById(id).label).join(' · ');
  showOverlay(
    "Time's up 🌙",
    `The tide came in with ${remaining().length} still hiding: ${missed}. Score: ${state.score}.`,
    'Try this level again',
    () => startLevel(state.levelIndex),
  );
  updateHud();
  draw();
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const pool = remaining();
  if (pool.length === 0) return;
  const d = differenceById(pool[Math.floor(Math.random() * pool.length)]);
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintPulse = { x: d.x, y: d.y, until: performance.now() + 2400 };
  sfx.hint();
  say('💡 Something glimmers in the ring… (−40)');
  updateHud();
}

let overlayAction = null;
function showOverlay(title, text, button, action) {
  $('overlayTitle').textContent = title;
  $('overlayText').textContent = text;
  $('overlayBtn').textContent = button;
  overlayAction = action;
  $('overlay').classList.add('show');
}
function hideOverlay() {
  $('overlay').classList.remove('show');
  overlayAction = null;
}
$('overlayBtn').addEventListener('click', () => {
  if (overlayAction) overlayAction();
});

// ---- input ---------------------------------------------------------------

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}
for (const canvas of [left, right]) {
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { ...p, visible: false };
    guess(p.x, p.y);
  });
}

$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startLevel(state.levelIndex));
$('pauseBtn').addEventListener('click', togglePause);
function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  say(state.paused ? 'Paused. The lanterns wait for you.' : 'Back to the hunt!');
  updateHud();
  draw();
}

window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 60 : 24;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[event.key]) {
    event.preventDefault();
    state.cursor.visible = true;
    state.cursor.x = Math.min(SCENE_W, Math.max(0, state.cursor.x + moves[event.key][0]));
    state.cursor.y = Math.min(SCENE_H, Math.max(0, state.cursor.y + moves[event.key][1]));
    draw();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (overlayAction) { overlayAction(); return; }
    event.preventDefault();
    state.cursor.visible = true;
    guess(state.cursor.x, state.cursor.y);
  } else if (event.key.toLowerCase() === 'h') {
    useHint();
  } else if (event.key.toLowerCase() === 'p') {
    togglePause();
  }
});

// ---- clock ---------------------------------------------------------------

let lastTick = performance.now();
let lastWholeSecond = -1;
function frame(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (state.playing && !state.paused && !state.shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      updateHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      timeUp();
    }
  }
  const animating =
    (state.hintPulse && now < state.hintPulse.until) ||
    (state.missMark && now < state.missMark.until) ||
    [...state.foundAt.values()].some((t) => now - t < 400);
  if (animating) draw(now);
  requestAnimationFrame(frame);
}

// ---- screenshot staging ----------------------------------------------------
// ?shot=cover|start|deep|win stages a fixed, honest mid-game moment so the
// entry screenshots are real renders of this code in a browser.

function stageShot(name) {
  state.shotMode = true;
  if (name === 'start') {
    startLevel(0, false);
    showOverlay(
      'Twin Harbor ✦',
      'Two harbors at dusk, almost identical — but a few things have quietly changed. ' +
        'Find every difference before the tide timer runs out. Three evenings, each sneakier than the last.',
      'Start the hunt',
      () => startLevel(0, false),
    );
    return;
  }
  if (name === 'deep') {
    startLevel(2, false);
    state.score = 1450;
    for (const id of level().diffs.slice(0, 6)) {
      state.found.add(id);
      state.foundAt.set(id, performance.now() - 1000);
    }
    state.timeLeft = 96;
    say('✓ The shop sign lost its fish. +225 — 7 still hiding.');
  } else if (name === 'win') {
    startLevel(2, false);
    state.score = 2380;
    for (const id of level().diffs) {
      state.found.add(id);
      state.foundAt.set(id, performance.now() - 1000);
    }
    state.timeLeft = 64;
    state.playing = false;
    say('Found it — that was the last one.');
    showOverlay(
      'Harbor Master! 🏆',
      'All three evenings solved. Final score: 2700 (including a +320 time bonus). ' +
        'The twins can hide nothing from you.',
      'Play again',
      () => startLevel(0, false),
    );
  } else {
    // cover: level 2, four found with rings, six still hiding
    startLevel(1, false);
    state.score = 475;
    for (const id of ['moon', 'smoke', 'sign', 'cat']) {
      state.found.add(id);
      state.foundAt.set(id, performance.now() - 1000);
    }
    state.timeLeft = 132;
    say('✓ The dock cat slipped away. +175 — 6 still hiding.');
  }
  updateHud();
  draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(shot);
} else {
  startLevel(0, false);
  state.playing = false;
  showOverlay(
    'Twin Harbor ✦',
    'Two harbors at dusk, almost identical — but a few things have quietly changed. ' +
      'Find every difference before the tide timer runs out. Three evenings, each sneakier than the last.',
    'Start the hunt',
    () => startLevel(0, false),
  );
}
requestAnimationFrame(frame);
