// WORDFALL — input: mouse clicks and keyboard, both driving the same rules.
// A click on a tile toggles it into the path; a click on a button presses
// it. Arrow keys move a cursor, Space picks the tile under it, Enter
// spells, Backspace clears the path, H asks for a hint.
import { BOARD_X, BOARD_Y, COLS, GAP, ROWS, TILE } from './config.js';
import { clearSelection, spellWord, startRound, tileRect, toggleTile } from './world.js';
import { findWord } from './solver.js';
import { BUTTONS } from './render.js';

function inside(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function tileFromPoint(x, y) {
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const rect = tileRect(r, c, BOARD_X, BOARD_Y);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return { r, c };
    }
  }
  return null;
}

// The keyboard cursor, kept in the input state so the render can show it.
export function createInput() {
  return { cursor: { r: 3, c: 2 } };
}

export function handleClick(world, input, x, y) {
  const { state } = world;
  if (state.screen === 'title') {
    if (inside(x, y, BUTTONS.start)) startRound(world);
    return;
  }
  if (state.screen === 'over') {
    if (inside(x, y, BUTTONS.again)) startRound(world);
    return;
  }
  if (inside(x, y, BUTTONS.spell)) {
    spellWord(world);
    return;
  }
  if (inside(x, y, BUTTONS.clear)) {
    clearSelection(world);
    return;
  }
  if (inside(x, y, BUTTONS.hint)) {
    showHint(world);
    return;
  }
  const tile = tileFromPoint(x, y);
  if (tile) {
    input.cursor = { r: tile.r, c: tile.c };
    toggleTile(world, tile.r, tile.c);
  }
}

export function showHint(world) {
  const { state } = world;
  if (state.screen !== 'play') return;
  const path = findWord(state, 4);
  if (path) {
    state.hintPath = path;
    state.hintAt = world.clock ?? 0;
  }
}

export function handleKey(world, input, key) {
  const { state } = world;
  if (key === 'Enter') {
    if (state.screen === 'title') startRound(world);
    else if (state.screen === 'over') startRound(world);
    else spellWord(world);
    return;
  }
  if (state.screen !== 'play') return;
  const cur = input.cursor;
  if (key === 'ArrowUp') cur.r = Math.max(0, cur.r - 1);
  else if (key === 'ArrowDown') cur.r = Math.min(ROWS - 1, cur.r + 1);
  else if (key === 'ArrowLeft') cur.c = Math.max(0, cur.c - 1);
  else if (key === 'ArrowRight') cur.c = Math.min(COLS - 1, cur.c + 1);
  else if (key === ' ') toggleTile(world, cur.r, cur.c);
  else if (key === 'Backspace' || key === 'Escape') clearSelection(world);
  else if (key === 'h' || key === 'H') showHint(world);
}
