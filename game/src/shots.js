// WORDFALL — the screenshot scenes behind ?shot=start|play|combo|end.
// Each scene plays the real rules forward from a fresh board with the
// solver as autopilot, so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { findWord } from './solver.js';
import { reset, spellWord, startRound, step, toggleTile } from './world.js';

// Spell one word the solver finds, using the same calls a player makes.
function spellOne(world) {
  const path = findWord(world.state, 4);
  if (!path) return false;
  for (const p of path) toggleTile(world, p.r, p.c);
  spellWord(world);
  return true;
}

// Leave a word half-spelled on the board, so the frame shows a selection.
function holdOne(world) {
  const path = findWord(world.state, 4);
  if (!path) return;
  for (const p of path) toggleTile(world, p.r, p.c);
}

// Run the clock forward a little so animations settle on a stable frame.
function settle(world, seconds = 0.5) {
  for (let t = 0; t < seconds; t += 1 / 30) step(world, 1 / 30);
}

/**
 * Set `world` to the named scene and return the screen to draw.
 * start: the title screen over a fresh board.
 * play: a few words spelled, one more held mid-selection.
 * combo: a long streak, high score and combo on show.
 * end: the game-over screen with a real final score.
 */
export function stageShot(name, world) {
  reset(world);
  if (name !== 'play' && name !== 'combo' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startRound(world);
  const rounds = name === 'combo' ? 8 : name === 'end' ? 5 : 3;
  for (let i = 0; i < rounds; i += 1) {
    if (!spellOne(world)) break;
  }
  if (name === 'end') {
    world.state.timeLeft = 0.2;
    step(world, 0.3);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  holdOne(world);
  settle(world);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
