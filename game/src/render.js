// WORDFALL — the renderer: everything the player sees, on one canvas.
// Letterpress look: cream paper, dark ink tiles, one warm accent. The HUD
// sits to the right of the board; the title and game-over screens are
// overlays on the same board so a screenshot always shows the game.
import {
  BOARD_H,
  BOARD_W,
  BOARD_X,
  BOARD_Y,
  COLS,
  COLORS,
  GAP,
  MIN_WORD,
  ROWS,
  TILE,
} from './config.js';
import { selectedPoints, selectedWord, tileRect } from './world.js';
import { letterValue } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const W = 1280;
export const H = 720;

const PANEL_X = 660;
const PANEL_W = 520;

// The buttons, in canvas coordinates, shared with input.js.
export const BUTTONS = {
  start: { x: 490, y: 560, w: 300, h: 64, label: 'START PLAYING' },
  spell: { x: PANEL_X, y: 430, w: 250, h: 56, label: 'SPELL  ⏎' },
  clear: { x: PANEL_X + 262, y: 430, w: 120, h: 56, label: 'CLEAR' },
  hint: { x: PANEL_X + 394, y: 430, w: 126, h: 56, label: 'HINT' },
  again: { x: 490, y: 556, w: 300, h: 64, label: 'PLAY AGAIN' },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 600, align = 'left', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function draw(ctx, world) {
  const { state } = world;
  const now = world.clock ?? 0;
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, W, H);

  // Masthead.
  text(ctx, 'WORDFALL', 100, 48, 40, COLORS.ink, 800, 'left', 'Georgia, serif');
  text(ctx, 'letters rain down · spell words before the clock runs out', 340, 50, 19, COLORS.inkSoft, 500);
  text(ctx, `BEST  ${state.best}`, 1180, 48, 20, COLORS.inkSoft, 700, 'right');

  drawBoard(ctx, world, now);
  drawPanel(ctx, world, now);

  if (state.screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (state.screen === SCREEN_OVER) drawOver(ctx, world);
}

function drawBoard(ctx, world, now) {
  const { state } = world;
  const shake = state.shakeAt >= 0 && now - state.shakeAt < 0.45 ? Math.sin(now * 60) * 5 * (1 - (now - state.shakeAt) / 0.45) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Board backing.
  ctx.fillStyle = COLORS.paperDark;
  roundRect(ctx, BOARD_X - 14, BOARD_Y - 14, BOARD_W + 28, BOARD_H + 28, 16);
  ctx.fill();

  const selectedSet = new Set(state.selected.map((p) => `${p.r},${p.c}`));
  const hintSet = new Set(state.hintPath.map((p) => `${p.r},${p.c}`));
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const tile = state.tiles[r][c];
      const rect = tileRect(r, c, BOARD_X, BOARD_Y);
      const isSel = selectedSet.has(`${r},${c}`);
      const isHint = hintSet.has(`${r},${c}`);
      const popped = state.popTiles.some((p) => p.r === r && p.c === c) && now - state.popAt < 0.3;
      ctx.fillStyle = isSel ? COLORS.accent : isHint ? '#f3d9a4' : COLORS.tile;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
      ctx.fill();
      ctx.strokeStyle = isSel ? COLORS.accentDark : COLORS.tileEdge;
      ctx.lineWidth = isSel ? 3 : 1.5;
      ctx.stroke();
      if (!popped) {
        text(ctx, tile.letter, rect.x + rect.w / 2, rect.y + rect.h / 2 - 4, 40, isSel ? '#fffaf0' : COLORS.ink, 800, 'center', 'Georgia, serif');
        text(ctx, String(letterValue(tile.letter)), rect.x + rect.w - 12, rect.y + rect.h - 12, 14, isSel ? '#ffe8d2' : COLORS.inkSoft, 700, 'right');
      }
    }
  }
  // The selection path, drawn over the tiles.
  if (state.selected.length > 1) {
    ctx.strokeStyle = COLORS.accentDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    state.selected.forEach((p, i) => {
      const rect = tileRect(p.r, p.c, BOARD_X, BOARD_Y);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(ctx, world, now) {
  const { state } = world;
  const x = PANEL_X;
  // Score card.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, 96, PANEL_W, 150, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.tileEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'SCORE', x + 24, 122, 16, COLORS.inkSoft, 700);
  text(ctx, String(state.score), x + 24, 168, 52, COLORS.ink, 800, 'left', 'Georgia, serif');
  text(ctx, `COMBO  ×${state.combo}`, x + 330, 122, 16, COLORS.inkSoft, 700);
  text(ctx, `BEST COMBO  ×${state.bestCombo}`, x + 330, 150, 16, COLORS.inkSoft, 700);
  text(ctx, `WORDS  ${state.wordsFound}`, x + 330, 178, 16, COLORS.inkSoft, 700);
  text(ctx, `LONGEST  ${state.longestWord || '—'}`, x + 330, 206, 16, COLORS.inkSoft, 700);

  // Clock and lives.
  const mm = Math.floor(state.timeLeft / 60);
  const ss = Math.floor(state.timeLeft % 60).toString().padStart(2, '0');
  const lowTime = state.timeLeft <= 10 && state.screen === SCREEN_PLAY;
  text(ctx, 'TIME', x, 282, 16, COLORS.inkSoft, 700);
  text(ctx, `${mm}:${ss}`, x, 318, 44, lowTime ? COLORS.bad : COLORS.ink, 800, 'left', 'Georgia, serif');
  text(ctx, 'LIVES', x + 300, 282, 16, COLORS.inkSoft, 700);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? COLORS.accent : '#d9c9a8';
    ctx.beginPath();
    ctx.arc(x + 316 + i * 34, 318, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Current word.
  const word = selectedWord(state);
  const pts = selectedPoints(state);
  text(ctx, 'YOUR WORD', x, 388, 16, COLORS.inkSoft, 700);
  text(ctx, word || '— pick adjacent letters —', x, 414, 30, word ? COLORS.ink : COLORS.inkSoft, 700, 'left', 'Georgia, serif');
  if (word.length >= MIN_WORD) {
    text(ctx, pts > 0 ? `worth ${pts} points` : 'not a word', x + PANEL_W, 414, 18, pts > 0 ? COLORS.good : COLORS.bad, 700, 'right');
  }

  // Buttons.
  drawBtn(ctx, BUTTONS.spell, word.length >= MIN_WORD, true);
  drawBtn(ctx, BUTTONS.clear, word.length > 0, false);
  drawBtn(ctx, BUTTONS.hint, state.screen === SCREEN_PLAY, false);

  // Last word feedback.
  if (state.lastWord) {
    const msg = state.lastValid
      ? `✓  ${state.lastWord}  +${state.lastPoints}`
      : `✗  ${state.lastWord}  is not a word — one life lost`;
    text(ctx, msg, x, 512, 20, state.lastValid ? COLORS.good : COLORS.bad, 700);
  }
  text(ctx, 'Click tiles or use arrow keys + Space. Enter spells.', x, 548, 16, COLORS.inkSoft, 500);
  text(ctx, 'Words must be 3+ letters. Wrong words cost a life.', x, 572, 16, COLORS.inkSoft, 500);
  text(ctx, 'Longer words pay more: letters × length × combo.', x, 596, 16, COLORS.inkSoft, 500);
}

function drawBtn(ctx, b, enabled, accent) {
  ctx.fillStyle = enabled ? (accent ? COLORS.accent : COLORS.ink) : '#d8cbb2';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#fffaf0', 700, 'center');
}

function drawTitle(ctx, world) {
  const { state } = world;
  ctx.fillStyle = 'rgba(43, 38, 32, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLORS.paper;
  roundRect(ctx, 290, 110, 700, 500, 20);
  ctx.fill();
  text(ctx, 'WORDFALL', 640, 168, 64, COLORS.ink, 800, 'center', 'Georgia, serif');
  text(ctx, 'Letters rain down. You spell the words.', 640, 214, 22, COLORS.inkSoft, 500, 'center');
  const lines = [
    '1 · Click adjacent tiles to build a word — 3 letters or more.',
    '2 · Press Enter or SPELL: a real word scores and its tiles pop,',
    '      the letters above fall down and fresh ones rain in.',
    '3 · Chain words without a miss to raise your combo multiplier.',
    '4 · A word that is not in the dictionary costs one of 3 lives.',
    '5 · 90 seconds on the clock. Most words wins.',
    '',
    'The twist: every word you spell reshapes the board — gravity',
    'deals you a new puzzle with every word you find.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 268 + i * 30, 19, COLORS.ink, line.startsWith('The twist') ? 700 : 500, 'center'));
  drawBtn(ctx, BUTTONS.start, true, true);
  text(ctx, 'Mouse or keyboard · no install · works offline', 640, 648, 15, '#f6ead3', 500, 'center');
}

function drawOver(ctx, world) {
  const { state } = world;
  ctx.fillStyle = 'rgba(43, 38, 32, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLORS.paper;
  roundRect(ctx, 340, 130, 600, 470, 20);
  ctx.fill();
  text(ctx, state.lives <= 0 ? 'OUT OF LIVES!' : "TIME'S UP!", 640, 188, 44, COLORS.ink, 800, 'center', 'Georgia, serif');
  text(ctx, 'FINAL SCORE', 640, 248, 16, COLORS.inkSoft, 700, 'center');
  text(ctx, String(state.score), 640, 300, 72, COLORS.accentDark, 800, 'center', 'Georgia, serif');
  const stats = [
    `Words found   ${state.wordsFound}`,
    `Longest word   ${state.longestWord || '—'}`,
    `Best combo   ×${state.bestCombo}`,
    `Best score   ${state.best}`,
  ];
  stats.forEach((line, i) => text(ctx, line, 640, 372 + i * 32, 20, COLORS.ink, 600, 'center'));
  drawBtn(ctx, BUTTONS.again, true, true);
}
