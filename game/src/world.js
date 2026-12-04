// WORDFALL — the world: the board, the rules and the score.
// A board is COLS x ROWS tiles. The player picks a path of adjacent tiles
// (8-way, no tile twice) and spells a word. A real word scores, pops its
// tiles and lets the letters above fall; a false word costs a life and
// breaks the combo. Ninety seconds on the clock, three lives, and the
// round ends on the clock or on the last life.
import {
  BOARD_H,
  BOARD_W,
  COLS,
  GAP,
  LETTER_BAG,
  MIN_WORD,
  ROWS,
  ROUND_SECONDS,
  START_LIVES,
  TILE,
  wordPoints,
} from './config.js';
import { isWord, letterValue } from './words.js';
import { drawLetter, mulberry32 } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_WORD = 1;
export const EVENT_MISS = 2;
export const EVENT_OVER = 4;

export function createWorld(seed) {
  const rand = mulberry32(seed);
  const state = {
    seed,
    screen: SCREEN_TITLE,
    tiles: [],
    selected: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: START_LIVES,
    timeLeft: ROUND_SECONDS,
    wordsFound: 0,
    longestWord: '',
    lastWord: '',
    lastPoints: 0,
    lastValid: true,
    shakeAt: -1,
    popAt: -1,
    popTiles: [],
    floaters: [],
    hintPath: [],
    hintAt: -1,
    best: 0,
    startedAt: 0,
  };
  dealBoard(state, rand);
  return { state, rand };
}

// Fill every empty cell with a fresh letter from the bag.
export function dealBoard(state, rand) {
  state.tiles = [];
  for (let r = 0; r < ROWS; r += 1) {
    const row = [];
    for (let c = 0; c < COLS; c += 1) row.push({ letter: drawLetter(LETTER_BAG, rand), born: 0 });
    state.tiles.push(row);
  }
}

export function tileAt(state, r, c) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
  return state.tiles[r][c];
}

function isAdjacent(a, b) {
  return Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1 && !(a.r === b.r && a.c === b.c);
}

export function selectedWord(state) {
  return state.selected.map((p) => state.tiles[p.r][p.c].letter).join('');
}

export function selectedPoints(state) {
  const word = selectedWord(state);
  if (word.length < MIN_WORD) return 0;
  return wordPoints(word, state.combo + 1);
}

// Toggle a tile into or out of the current path. Returns true when the
// tile joined the path.
export function toggleTile(world, r, c) {
  const { state } = world;
  if (state.screen !== SCREEN_PLAY) return false;
  const last = state.selected[state.selected.length - 1];
  const at = state.selected.findIndex((p) => p.r === r && p.c === c);
  if (at >= 0) {
    // Tapping a tile already in the path trims the path back to it.
    state.selected.length = at;
    state.hintPath = [];
    return false;
  }
  if (state.selected.length > 0 && !isAdjacent(last, { r, c })) return false;
  state.selected.push({ r, c });
  state.hintPath = [];
  return true;
}

export function clearSelection(world) {
  world.state.selected = [];
}

// Spell the selected word. A real word scores and clears; anything else
// costs a life and breaks the combo.
export function spellWord(world) {
  const { state } = world;
  if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
  const word = selectedWord(state);
  if (word.length < MIN_WORD) return EVENT_NONE;
  if (isWord(word)) {
    const combo = state.combo + 1;
    const points = wordPoints(word, combo);
    state.score += points;
    state.combo = combo;
    state.bestCombo = Math.max(state.bestCombo, combo);
    state.wordsFound += 1;
    if (word.length > state.longestWord.length) state.longestWord = word;
    state.lastWord = word;
    state.lastPoints = points;
    state.lastValid = true;
    state.popTiles = state.selected.map((p) => ({ ...p }));
    state.popAt = nowSeconds(world);
    state.floaters.push({ text: `+${points}`, at: nowSeconds(world) });
    clearSelection(world);
    collapseBoard(world);
    if (state.score > state.best) state.best = state.score;
    return EVENT_WORD;
  }
  state.combo = 0;
  state.lives -= 1;
  state.lastWord = word;
  state.lastPoints = 0;
  state.lastValid = false;
  state.shakeAt = nowSeconds(world);
  clearSelection(world);
  if (state.lives <= 0) {
    endRound(world);
    return EVENT_MISS | EVENT_OVER;
  }
  return EVENT_MISS;
}

// Drop the letters above each cleared cell down, and deal fresh letters in
// from the top of the column.
export function collapseBoard(world) {
  const { state, rand } = world;
  const cleared = new Set(state.popTiles.map((p) => `${p.r},${p.c}`));
  for (let c = 0; c < COLS; c += 1) {
    const kept = [];
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      if (!cleared.has(`${r},${c}`)) kept.push(state.tiles[r][c]);
    }
    let r = ROWS - 1;
    for (const tile of kept) {
      state.tiles[r][c] = tile;
      r -= 1;
    }
    while (r >= 0) {
      state.tiles[r][c] = { letter: drawLetter(LETTER_BAG, rand), born: nowSeconds(world) };
      r -= 1;
    }
  }
}

function nowSeconds(world) {
  return world.clock ?? 0;
}

// Advance the clock by dt seconds (the loop calls this every frame).
export function step(world, dt) {
  const { state } = world;
  world.clock = (world.clock ?? 0) + dt;
  // Drop score popups older than a couple of seconds so the list never
  // grows across a long round.
  const now = world.clock;
  state.floaters = state.floaters.filter((f) => now - f.at < 2);
  if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endRound(world);
    return EVENT_OVER;
  }
  return EVENT_NONE;
}

export function startRound(world) {
  const { state, rand } = world;
  dealBoard(state, rand);
  state.screen = SCREEN_PLAY;
  state.selected = [];
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.lives = START_LIVES;
  state.timeLeft = ROUND_SECONDS;
  state.wordsFound = 0;
  state.longestWord = '';
  state.lastWord = '';
  state.lastPoints = 0;
  state.lastValid = true;
  state.floaters = [];
  state.hintPath = [];
  state.startedAt = nowSeconds(world);
}

function endRound(world) {
  const { state } = world;
  state.screen = SCREEN_OVER;
  state.selected = [];
  if (state.score > state.best) state.best = state.score;
}

export function reset(world) {
  const { state, rand } = world;
  state.screen = SCREEN_TITLE;
  state.selected = [];
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.lives = START_LIVES;
  state.timeLeft = ROUND_SECONDS;
  state.wordsFound = 0;
  state.longestWord = '';
  state.lastWord = '';
  state.lastPoints = 0;
  state.lastValid = true;
  state.floaters = [];
  state.hintPath = [];
  dealBoard(state, rand);
}

// Pixel rectangle of a tile, for hit-testing and drawing.
export function tileRect(r, c, ox, oy) {
  return {
    x: ox + c * (TILE + GAP),
    y: oy + r * (TILE + GAP),
    w: TILE,
    h: TILE,
  };
}

export { BOARD_W, BOARD_H, letterValue };
