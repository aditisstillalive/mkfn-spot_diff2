// App shell: the canvas, the frame loop, mouse and keyboard input, and the router between screens.
import { W, H } from './ui/theme.js';
import { makeGrain } from './art/paint.js';
import { SW, SH } from './art/backdrops.js';
import { SCENES, districtById } from './world/districts.js';
import { longNightScene } from './world/longNight.js';
import { createHunt } from './hunt/huntSession.js';
import { createHuntScreen } from './screens/huntScreen.js';
import { createTitleScreen } from './screens/titleScreen.js';
import { createMapScreen } from './screens/mapScreen.js';
import { createResultsScreen } from './screens/resultsScreen.js';
import { loadProgress, progress, saveProgress } from './save/progress.js';
import { unlockAudio, setMuted, isMuted } from './audio/synth.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const app = {
  time: 0,
  pixelRatio: shot ? 1 : Math.min(2, window.devicePixelRatio || 1),
  mouse: { x: 0, y: 0, inside: false },
  keys: new Set(),
  grain: makeGrain(SW, SH),
  screen: null,
  go(name, arg) {
    if (name === 'title') app.screen = createTitleScreen(app);
    else if (name === 'map') app.screen = createMapScreen(app, arg);
    else if (name === 'hunt') app.startScene(arg);
  },
  startScene(n, opts) {
    const def = SCENES[n];
    app.screen = createHuntScreen(app, createHunt(def, districtById(def.district)), opts);
    return app.screen;
  },
  startLongNight(street = 1, carry = 0, runSeed = (Date.now() % 100000) + 1, opts) {
    const def = longNightScene(street, carry, runSeed);
    app.screen = createHuntScreen(app, createHunt(def, districtById(def.district)), opts);
    return app.screen;
  },
  showResults(hunt, art) { app.screen = createResultsScreen(app, hunt, art); },
  toggleMute() { setMuted(!isMuted()); progress().muted = isMuted(); saveProgress(); },
};

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = W * app.pixelRatio;
  canvas.height = H * app.pixelRatio;
}

function toLocal(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
}

canvas.addEventListener('pointermove', (e) => { Object.assign(app.mouse, toLocal(e), { inside: true }); app.screen?.pointer?.({ type: 'move', ...app.mouse }); });
canvas.addEventListener('pointerleave', () => { app.mouse.inside = false; });
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  Object.assign(app.mouse, toLocal(e), { inside: true });
  if (e.button === 0) app.screen?.pointer?.({ type: 'down', ...app.mouse });
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => {
  unlockAudio();
  app.keys.add(e.key);
  if (e.key.toLowerCase() === 'm') app.toggleMute();
  else app.screen?.key?.(e);
  if ([' ', 'Tab'].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', (e) => app.keys.delete(e.key));
window.addEventListener('blur', () => app.keys.clear());
window.addEventListener('resize', fit);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!app.frozen) app.time += dt;
  app.screen.update?.(app.frozen ? 0 : dt);
  g.setTransform(app.pixelRatio, 0, 0, app.pixelRatio, 0, 0);
  app.screen.draw(g);
  requestAnimationFrame(frame);
}

if (params.has('debug')) window.lamplight = app; // play-test hook: lets an automated test read hit areas

loadProgress();
setMuted(!!progress().muted);
fit();
app.go('title');
// ?shot= stages a screenshot; that code is loaded only when asked for
if (shot) import('./shots.js').then(({ stageShot }) => stageShot(app, shot));
requestAnimationFrame(frame);
