// WORDFALL — configuration: board shape, clock, lives and scoring.
// One place holds every number the rules use, so tuning the game means
// editing this file and nothing else.
export const COLS = 6;
export const ROWS = 7;
export const MIN_WORD = 3;
export const ROUND_SECONDS = 90;
export const START_LIVES = 3;
export const TILE = 76;
export const GAP = 8;

// Letter values, Scrabble-style: common letters are cheap, rare ones pay.
export const LETTER_VALUES = {
  A: 1, E: 1, I: 1, O: 1, U: 1, L: 1, N: 1, S: 1, T: 1, R: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// How often each letter is dealt, by English frequency. The bag keeps the
// board playable: roughly two vowels in every five tiles.
export const LETTER_BAG =
  'EEEEEEEEEEEE' + 'AAAAAAAAA' + 'IIIIIIIII' + 'OOOOOOOO' +
  'NNNNNN' + 'RRRRRR' + 'TTTTTT' + 'LLLL' + 'SSSS' + 'UUUU' + 'DDDD' +
  'GGGG' + 'BB' + 'CC' + 'MM' + 'PP' + 'FF' + 'HH' + 'VV' + 'WW' + 'YY' +
  'K' + 'J' + 'X' + 'Q' + 'Z';

// Combo multiplier: 1 + half a step per word in the streak, capped at 4x.
export function comboMultiplier(combo) {
  return Math.min(4, 1 + 0.5 * Math.max(0, combo - 1));
}

// A word's points: the letters' values, times its length, times the combo.
export function wordPoints(word, combo) {
  let letters = 0;
  for (const ch of word) letters += LETTER_VALUES[ch] ?? 1;
  return Math.round(letters * word.length * comboMultiplier(combo));
}

// Board geometry on the 1280x720 canvas.
export const BOARD_X = 100;
export const BOARD_Y = 96;
export const BOARD_W = COLS * TILE + (COLS - 1) * GAP;
export const BOARD_H = ROWS * TILE + (ROWS - 1) * GAP;

// Palette: letterpress cream paper, dark ink, one warm accent.
export const COLORS = {
  paper: '#f6ead3',
  paperDark: '#efe0c2',
  ink: '#2b2620',
  inkSoft: '#6b5f4e',
  tile: '#fffaf0',
  tileEdge: '#d9c9a8',
  accent: '#e07840',
  accentDark: '#b85c28',
  good: '#3e7d4e',
  bad: '#b3402e',
  gold: '#c99a2e',
  panel: '#fbf3df',
};
