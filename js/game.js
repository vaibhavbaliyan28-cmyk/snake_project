/**
 * Snake Game — Arcade Edition
 * js/game.js
 */

// ── Canvas Setup ──────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

const CELL = 20;
const COLS = 25;
const ROWS = 25;
canvas.width  = COLS * CELL;
canvas.height = ROWS * CELL;

// ── DOM References ────────────────────────────────────────────
const scoreEl       = document.getElementById('score');
const bestEl        = document.getElementById('best');
const finalScoreEl  = document.getElementById('finalScore');
const newBestMsg    = document.getElementById('newBestMsg');
const startScreen   = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn      = document.getElementById('startBtn');
const restartBtn    = document.getElementById('restartBtn');

// ── Speed Levels (ms per tick) ────────────────────────────────
const SPEED_LEVELS = [180, 140, 110, 85, 65];

// ── Game State ────────────────────────────────────────────────
let snake, dir, nextDir, food;
let score  = 0;
let paused = false;
let running = false;
let gameLoop;

// Persist best score
let best = parseInt(localStorage.getItem('snakeBest') || '0');
bestEl.textContent = best;

// ── Helpers ───────────────────────────────────────────────────
function getSpeedLevel(sc) {
  if (sc < 5)  return 0;
  if (sc < 10) return 1;
  if (sc < 18) return 2;
  if (sc < 28) return 3;
  return 4;
}

function updateSpeedBar(lvl) {
  const pips = document.querySelectorAll('.speed-pip');
  pips.forEach((pip, i) => pip.classList.toggle('active', i <= lvl));
}

function randomFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  return pos;
}

function scheduleLoop() {
  clearInterval(gameLoop);
  const delay = SPEED_LEVELS[getSpeedLevel(score)];
  gameLoop = setInterval(tick, delay);
}

// ── Game Control ──────────────────────────────────────────────
function startGame() {
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');

  snake = [
    { x: 12, y: 12 },
    { x: 11, y: 12 },
    { x: 10, y: 12 },
  ];
  dir      = { x: 1, y: 0 };
  nextDir  = { x: 1, y: 0 };
  score    = 0;
  paused   = false;
  running  = true;
  food     = randomFood();

  scoreEl.textContent = '0';
  updateSpeedBar(0);

  scheduleLoop();
}

function endGame() {
  running = false;
  clearInterval(gameLoop);

  if (score > best) {
    best = score;
    localStorage.setItem('snakeBest', best);
    bestEl.textContent = best;
    newBestMsg.classList.remove('hidden');
  } else {
    newBestMsg.classList.add('hidden');
  }

  finalScoreEl.textContent = `SCORE: ${score}`;
  gameOverScreen.classList.remove('hidden');

  flashCanvas();
}

// ── Tick (Game Loop) ──────────────────────────────────────────
function tick() {
  if (paused || !running) return;

  dir = { ...nextDir };
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // Wall collision
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    endGame(); return;
  }
  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    endGame(); return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    updateSpeedBar(getSpeedLevel(score));
    food = randomFood();
    scheduleLoop(); // re-schedule with updated speed
  } else {
    snake.pop();
  }

  draw();
}

// ── Drawing ───────────────────────────────────────────────────
function draw() {
  // Background
  ctx.fillStyle = '#080f14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid lines
  ctx.strokeStyle = 'rgba(0,255,136,0.04)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL, 0);
    ctx.lineTo(x * CELL, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL);
    ctx.lineTo(canvas.width, y * CELL);
    ctx.stroke();
  }

  // Food — animated diamond
  drawFood();

  // Snake
  snake.forEach((seg, i) => drawSegment(seg, i));

  // Pause label
  if (paused) drawPaused();
}

function drawFood() {
  const t = Date.now() / 400;
  const pulse = 0.85 + 0.15 * Math.sin(t);
  const fx = food.x * CELL + CELL / 2;
  const fy = food.y * CELL + CELL / 2;
  const fr = (CELL / 2 - 3) * pulse;

  ctx.save();
  ctx.shadowColor = '#ff2d55';
  ctx.shadowBlur  = 18 * pulse;
  ctx.fillStyle   = '#ff2d55';

  ctx.beginPath();
  ctx.moveTo(fx,            fy - fr);
  ctx.lineTo(fx + fr * 0.65, fy);
  ctx.lineTo(fx,            fy + fr);
  ctx.lineTo(fx - fr * 0.65, fy);
  ctx.closePath();
  ctx.fill();

  // Bright centre
  ctx.fillStyle = '#ffaacc';
  ctx.beginPath();
  ctx.arc(fx, fy, fr * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSegment(seg, i) {
  const isHead = i === 0;
  const ratio  = 1 - i / snake.length;
  const x      = seg.x * CELL;
  const y      = seg.y * CELL;
  const pad    = isHead ? 1 : 2;
  const r      = isHead ? 5 : 4;

  ctx.save();

  if (isHead) {
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur  = 18;
    ctx.fillStyle   = '#00ff88';
  } else {
    const alpha = 0.4 + 0.6 * ratio;
    ctx.shadowColor = `rgba(0,255,136,${alpha * 0.5})`;
    ctx.shadowBlur  = 8;
    ctx.fillStyle   = `rgba(0,${Math.floor(180 + 75 * ratio)},${Math.floor(80 + 30 * ratio)},${alpha})`;
  }

  roundRect(ctx, x + pad, y + pad, CELL - pad * 2, CELL - pad * 2, r);
  ctx.fill();

  if (isHead) drawEyes(x, y);

  ctx.restore();
}

function drawEyes(x, y) {
  ctx.shadowBlur = 0;
  ctx.fillStyle  = '#050a0e';

  let ex1, ey1, ex2, ey2;
  if      (dir.x ===  1) { ex1 = x+CELL-5; ey1 = y+4;        ex2 = x+CELL-5; ey2 = y+CELL-6; }
  else if (dir.x === -1) { ex1 = x+3;       ey1 = y+4;        ex2 = x+3;       ey2 = y+CELL-6; }
  else if (dir.y === -1) { ex1 = x+4;       ey1 = y+3;        ex2 = x+CELL-6; ey2 = y+3; }
  else                   { ex1 = x+4;       ey1 = y+CELL-5;  ex2 = x+CELL-6; ey2 = y+CELL-5; }

  ctx.beginPath(); ctx.arc(ex1, ey1, 2, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex2, ey2, 2, 0, Math.PI*2); ctx.fill();

  // Eye glint
  ctx.fillStyle = '#00ff88';
  ctx.beginPath(); ctx.arc(ex1+0.5, ey1+0.5, 0.8, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex2+0.5, ey2+0.5, 0.8, 0, Math.PI*2); ctx.fill();
}

function drawPaused() {
  ctx.fillStyle = 'rgba(5,10,14,0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle   = '#00ff88';
  ctx.font        = "bold 28px 'Orbitron', monospace";
  ctx.textAlign   = 'center';
  ctx.shadowColor = '#00ff88';
  ctx.shadowBlur  = 20;
  ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
  ctx.shadowBlur  = 0;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h,     x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y,         x + r, y);
  ctx.closePath();
}

function flashCanvas() {
  let flashes = 0;
  const flash = setInterval(() => {
    ctx.fillStyle = flashes % 2 === 0 ? 'rgba(255,45,85,0.18)' : 'transparent';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (++flashes >= 6) clearInterval(flash);
  }, 60);
}

// ── Idle Animation (start / game-over screen) ─────────────────
function animateIdle() {
  if (!running) {
    ctx.fillStyle = '#080f14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(0,255,136,0.04)';
    ctx.lineWidth   = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x*CELL, 0); ctx.lineTo(x*CELL, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y*CELL); ctx.lineTo(canvas.width, y*CELL); ctx.stroke();
    }
  }
  requestAnimationFrame(animateIdle);
}

animateIdle();

// ── Event Listeners ───────────────────────────────────────────
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W':
      if (dir.y !== 1)  nextDir = { x: 0, y: -1 }; break;
    case 'ArrowDown':  case 's': case 'S':
      if (dir.y !== -1) nextDir = { x: 0, y:  1 }; break;
    case 'ArrowLeft':  case 'a': case 'A':
      if (dir.x !== 1)  nextDir = { x: -1, y: 0 }; break;
    case 'ArrowRight': case 'd': case 'D':
      if (dir.x !== -1) nextDir = { x:  1, y: 0 }; break;
    case 'p': case 'P':
      if (!running) break;
      paused = !paused;
      draw();
      break;
    case 'Escape':
      if (running || paused) {
        clearInterval(gameLoop);
        running = false;
      }
      startScreen.classList.remove('hidden');
      gameOverScreen.classList.add('hidden');
      break;
  }
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
  }
});

// Touch / Swipe Support
let touchStartX = 0, touchStartY = 0;

canvas.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx >  20 && dir.x !== -1) nextDir = { x:  1, y: 0 };
    if (dx < -20 && dir.x !==  1) nextDir = { x: -1, y: 0 };
  } else {
    if (dy >  20 && dir.y !== -1) nextDir = { x: 0, y:  1 };
    if (dy < -20 && dir.y !==  1) nextDir = { x: 0, y: -1 };
  }
  e.preventDefault();
}, { passive: false });
