// Screenshot director: `?shot=<name>` stages a deterministic, settled moment of real play for the judge's sheet.
// All four shots share one campaign state: the first ten scenes cleared, the eleventh in progress.
import { SCENES } from './world/districts.js';
import { setProgress } from './save/progress.js';
import { clickHunt, useHint } from './hunt/huntSession.js';
import { createResultsScreen } from './screens/resultsScreen.js';
import { createTitleScreen } from './screens/titleScreen.js';
import { createMapScreen } from './screens/mapScreen.js';
import { renderSceneArt } from './render/sceneRenderer.js';

const CLEARED = 10;
const STARS = [3, 3, 2, 3, 3, 2, 3, 3, 3, 2];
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

/** Plays a hunt forward: finds the listed differences at the given seconds, with misses where asked. */
function playScript(h, script) {
  for (const step of script) {
    h.elapsed = step.t;
    if (step.miss) clickHunt(h, step.miss[0], step.miss[1], 'right');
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
  if (name === 'preview') {
    // art review: any scene, untouched, at any hour (?shot=preview&n=12&hour=0.5)
    const q = new URLSearchParams(location.search);
    const screen = app.startScene(Number(q.get('n') ?? 0), { frozen: true });
    screen.hunt.elapsed = screen.hunt.daylight * Number(q.get('hour') ?? 0.3);
    return;
  }
  if (name === 'map') { app.screen = createMapScreen(app); return; }
  if (name === 'hunt') {
    const screen = app.startScene(CLEARED, { frozen: true });
    playScript(screen.hunt, [
      { t: 12, find: 0 }, { t: 21, find: 2 }, { t: 27, find: 4, side: 'right' }, { t: 45, miss: [300, 200] },
      { t: 62, find: 1 }, { t: 68, find: 6, side: 'right' },
    ]);
    screen.hunt.elapsed = 71;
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
    Object.assign(app.mouse, { x: 20 + 420, y: 76 + 300, inside: true });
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
