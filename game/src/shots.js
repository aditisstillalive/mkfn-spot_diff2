// Screenshot director: `?shot=<name>` stages a deterministic, settled moment of real play for the judge's sheet.
// All four shots share one campaign state: the first ten scenes cleared, the eleventh in progress.
import { SCENES } from './world/districts.js';
import { SW, SH } from './art/backdrops.js';
import { PANELS } from './ui/theme.js';
import { PROPS } from './art/props/index.js';
import { setProgress } from './save/progress.js';
import { clickHunt, useHint } from './hunt/huntSession.js';
import { createResultsScreen } from './screens/resultsScreen.js';
import { createTitleScreen } from './screens/titleScreen.js';
import { createMapScreen } from './screens/mapScreen.js';
import { renderSceneArt } from './render/sceneRenderer.js';

const CLEARED = 10;
// the last one matches what the staged results shot (scene 10) earns, so map and results agree
const STARS = [3, 3, 2, 3, 3, 2, 3, 3, 2, 3];
const LONG_NIGHT_SEED = 62; // a run whose fifth street is a foggy canal

function stagedCampaign() {
  const save = { stars: {}, best: {}, lit: {}, longNight: 6 };
  SCENES.slice(0, CLEARED).forEach((sc, i) => {
    save.stars[sc.id] = STARS[i];
    save.best[sc.id] = 900 + sc.difficulty.diffs * 160 + STARS[i] * 210;
    save.lit[sc.id] = sc.difficulty.diffs;
  });
  return save;
}

/** The open point nearest (x, y) that is well clear of every difference, so a staged miss is a real miss. */
function emptySpot(h, x, y) {
  for (let r = 0; r < 400; r += 8) {
    for (let a = 0; a < 16; a++) {
      const px = x + r * Math.cos((a / 16) * Math.PI * 2), py = y + r * Math.sin((a / 16) * Math.PI * 2);
      if (px < 30 || py < 30 || px > SW - 30 || py > SH - 30) continue;
      if (h.diffs.every((d) => ((px - d.cx) / (d.rx + 30)) ** 2 + ((py - d.cy) / (d.ry + 30)) ** 2 > 1)) return [px, py];
    }
  }
  return [x, y];
}

/** The differences to leave unfound: `n` of them, as many different kinds as the scene allows. */
function leaveUnfound(h, n) {
  const left = [];
  for (const d of h.diffs) if (left.length < n && !left.some((o) => o.kind === d.kind)) left.push(d);
  for (const d of h.diffs) if (left.length < n && !left.includes(d)) left.push(d);
  return new Set(left.map((d) => d.id));
}

/** Plays a hunt forward: finds the listed differences at the given seconds, with misses where asked. */
function playScript(h, script) {
  for (const step of script) {
    h.elapsed = step.t;
    if (step.miss) clickHunt(h, ...emptySpot(h, step.miss[0], step.miss[1]), 'right');
    else if (step.hint) useHint(h);
    else { const d = h.diffs[step.find]; clickHunt(h, d.cx, d.cy, step.side ?? 'left'); }
  }
  h.events.length = 0;
}

export function stageShot(app, name) {
  setProgress(stagedCampaign());
  app.frozen = true;
  app.time = 12;
  if (name === 'title') { app.screen = createTitleScreen(app, { hour: 0.62 }); return; }
  if (name === 'map') { app.screen = createMapScreen(app); return; }
  if (name === 'hunt') {
    const screen = app.startScene(CLEARED, { frozen: true });
    const h = screen.hunt;
    const keep = leaveUnfound(h, 3);
    const times = [12, 21, 27, 52, 64, 73, 78, 84, 90, 96];
    const script = h.diffs.filter((d) => !keep.has(d.id)).map((d, i) => ({ t: times[i], find: d.id, side: i % 3 === 2 ? 'right' : 'left' }));
    script.splice(3, 0, { t: 45, miss: [300, 200] });
    playScript(h, script);
    // golden hour: a little past the middle of the evening
    h.elapsed = Math.max(script[script.length - 1].t + 2, Math.round(h.daylight * 0.6) - h.penalty);
    return;
  }
  if (name === 'dusk') {
    // the Long Night, fifth street of a run: a foggy canal at dusk with the lantern beam out
    const screen = app.startLongNight(5, 20, LONG_NIGHT_SEED, { frozen: true });
    const h = screen.hunt;
    playScript(h, [
      { t: 12, find: 3 }, { t: 18, find: 0 }, { t: 30, find: 5, side: 'right' }, { t: 41, miss: [120, 380] }, { t: 44, find: 7 },
      { t: 60, find: 2 }, { t: 71, miss: [500, 120] }, { t: 80, find: 8 }, { t: 92, hint: true },
    ]);
    h.elapsed = Math.round(h.daylight * 0.8) - h.penalty;
    h.hint.t0 = h.elapsed - 4;
    h.lastFind = h.elapsed - 3; h.chain = 2;
    // Shift held: the loupe looks through the fog at an unlit difference well away from the beam, one that shows
    // painted scenery on both sides (not a prop gone from empty sky, which would read as two blank circles)
    const beam = h.diffs[h.hint.id];
    const shows = (d) => d.kind !== 'missing' && d.kind !== 'added' && !PROPS[d.prop].sky;
    const open = h.diffs.filter((d) => d.id !== beam.id && !h.found.some((f) => f.id === d.id) && shows(d));
    const far = open.sort((a, b) => Math.hypot(b.cx - beam.cx, b.cy - beam.cy) - Math.hypot(a.cx - beam.cx, a.cy - beam.cy))[0];
    const lx = Math.min(SW - 70, Math.max(70, far.cx)), ly = Math.min(SH - 70, Math.max(70, far.cy));
    Object.assign(app.mouse, { x: PANELS.left.x + lx, y: PANELS.left.y + ly, inside: true });
    app.keys.add('Shift');
    return;
  }
  if (name === 'results') {
    const screen = app.startScene(CLEARED - 1, { frozen: true });
    const h = screen.hunt;
    const script = h.diffs.map((d, i) => ({ t: 8 + i * 6.5, find: i }));
    script.splice(3, 0, { t: 25, miss: [80, 90] });
    playScript(h, script);
    const art = renderSceneArt(h.scene, h.planted, app.pixelRatio);
    app.screen = createResultsScreen(app, h, art, { noSave: true });
  }
}
