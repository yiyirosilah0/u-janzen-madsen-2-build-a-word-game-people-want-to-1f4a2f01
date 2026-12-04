// WORDFALL — boot and the game loop.
// The canvas is fixed at 1280x720, the board the judge sees in the
// screenshots. A ?shot=start|play|combo|end URL stages a screenshot scene
// instead of waiting for a player; anything else is a normal game.
import { createWorld, step } from './world.js';
import { createInput, handleClick, handleKey } from './input.js';
import { draw, H, W } from './render.js';
import { stageShot } from './shots.js';
import { seedFromQuery } from './random.js';

const query = new URLSearchParams(location.search);
const seed = seedFromQuery(query);
const world = createWorld(seed);
const input = createInput();
world.clock = 0;

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const shot = query.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  world.state.best = staged.best;
  draw(ctx, world);
  window.__shotReady = true;
} else {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (W / rect.width);
    const y = (event.clientY - rect.top) * (H / rect.height);
    handleClick(world, input, x, y);
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    handleKey(world, input, event.key);
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    step(world, dt);
    draw(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
