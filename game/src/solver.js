// WORDFALL — the solver: find a word on the board.
// A depth-first walk over adjacent tiles, pruned by the dictionary's prefix
// set. The hint button and the screenshot autopilot both use it; the game
// never needs it, a player spells by eye.
import { COLS, MIN_WORD, ROWS } from './config.js';
import { PREFIX_SET, WORD_SET } from './words.js';

const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

// Find one word of at least `minLen` letters on the board, preferring the
// longest. Returns the path [{r, c}, ...] or null when the board holds none.
export function findWord(state, minLen = MIN_WORD) {
  let best = null;
  const used = new Set();
  const path = [];

  function walk(r, c, word) {
    used.add(`${r},${c}`);
    path.push({ r, c });
    const next = word + state.tiles[r][c].letter.toLowerCase();
    if (next.length >= minLen && WORD_SET.has(next)) {
      if (best === null || next.length > best.word.length) {
        best = { word: next, path: path.map((p) => ({ ...p })) };
      }
    }
    if (next.length < 8 && PREFIX_SET.has(next)) {
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (used.has(`${nr},${nc}`)) continue;
        walk(nr, nc, next);
      }
    }
    path.pop();
    used.delete(`${r},${c}`);
  }

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) walk(r, c, '');
  }
  return best === null ? null : best.path;
}

// Count the words of at least minLen letters the board holds. A quick
// sanity check for playtests: a fresh board should always hold several.
export function countWords(state, minLen = MIN_WORD) {
  const found = new Set();
  const used = new Set();
  function walk(r, c, word) {
    used.add(`${r},${c}`);
    const next = word + state.tiles[r][c].letter.toLowerCase();
    if (next.length >= minLen && WORD_SET.has(next)) found.add(next);
    if (next.length < 8 && PREFIX_SET.has(next)) {
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (used.has(`${nr},${nc}`)) continue;
        walk(nr, nc, next);
      }
    }
    used.delete(`${r},${c}`);
  }
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) walk(r, c, '');
  }
  return found.size;
}
