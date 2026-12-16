// Hunt screen: the two panels side by side, the twin cursor and loupe, marks and beams, the HUD,
// and the hand-off to the results screen when the last lantern is lit or night falls.
import { SW, SH } from '../art/backdrops.js';
import { drawPanelAt } from '../render/sky.js';
import { renderSceneArt } from '../render/sceneRenderer.js';
import { drawFoundMark, drawMissMark, drawMissedMark, drawHintBeam } from '../fx/marks.js';
import { drawFog, drawSnow, drawUrgency } from '../fx/weather.js';
import { tickHunt, clickHunt, useHint, hourOf, isFound, daylightLeft, MISS_COST } from '../hunt/huntSession.js';
import { drawTopBar, drawPanelLabels, drawDuskClock, drawLedger, drawTools, drawStatus } from '../ui/hud.js';
import { PANELS, W, H, C, SERIF, text, card, measure } from '../ui/theme.js';
import { MODS } from '../world/districts.js';
import { sfx, setDusk } from '../audio/synth.js';

const panelAt = (p) => {
  for (const side of ['left', 'right']) {
    const o = PANELS[side];
    if (p.x >= o.x && p.x < o.x + SW && p.y >= o.y && p.y < o.y + SH) return { side, x: p.x - o.x, y: p.y - o.y };
  }
  return null;
};

export function createHuntScreen(app, hunt, opts = {}) {
  const art = renderSceneArt(hunt.scene, hunt.planted, app.pixelRatio);
  const misses = []; // { x, y, side, t }
  const findTimes = new Map(); // diff id -> app time found
  let paused = false;
  let endAt = null;
  let banner = null; // { text, sub, t }
  const dayPair = hunt.district.sky.day;
  const mods = hunt.def.mods ?? [];
  let lastTick = -1;
  if (!opts.frozen) {
    const cond = mods.map((m) => MODS[m].note).join(' · ');
    banner = { text: hunt.def.name, sub: `${hunt.diffs.length} differences before nightfall${cond ? ` · ${cond}` : ''}`, t: app.time };
  }

  function drain() {
    for (const e of hunt.events.splice(0)) {
      if (e.type === 'find') { findTimes.set(e.diff.id, app.time); sfx.find(e.chain); }
      else if (e.type === 'miss') { misses.push({ x: e.x, y: e.y, side: e.side, t: app.time }); sfx.miss(); }
      else if (e.type === 'sputter') { banner = { text: 'Your lantern sputters…', sub: 'too many wild clicks — wait a moment', t: app.time }; sfx.sputter(); }
      else if (e.type === 'hint') sfx.hint();
      else if (e.type === 'won') { endAt = app.time + 1.6; banner = { text: 'Every lantern lit!', sub: 'the street glows for you', t: app.time }; sfx.win(); }
      else if (e.type === 'nightfall') { endAt = app.time + 2.2; banner = { text: 'Night has fallen', sub: 'the unlit differences are shown in red', t: app.time }; sfx.nightfall(); }
    }
  }

  function drawPanel(g, side, hour, mouseScene) {
    const o = PANELS[side];
    g.save();
    g.translate(o.x, o.y);
    g.beginPath(); g.rect(0, 0, SW, SH); g.clip();
    drawPanelAt(g, art[side], hour, app.time, dayPair, app.grain);
    if (mods.includes('snow')) drawSnow(g, app.time);
    if (mods.includes('fog')) drawFog(g, app.time, hour);
    if (hunt.status === 'play') drawUrgency(g, app.time, Math.min(1, Math.max(0, (hour - 0.8) / 0.12)));
    if (hunt.hint) drawHintBeam(g, hunt.diffs[hunt.hint.id], hunt.elapsed - hunt.hint.t0, SW, SH, app.time);
    for (const f of hunt.found) {
      const t0 = findTimes.get(f.id);
      drawFoundMark(g, hunt.diffs[f.id], f.order, opts.frozen || t0 === undefined ? Infinity : app.time - t0, hour);
    }
    if (hunt.status === 'night') for (const d of hunt.diffs) if (!isFound(hunt, d.id)) drawMissedMark(g, d);
    for (const m of misses) if (m.side === side) drawMissMark(g, m, app.time - m.t, MISS_COST);
    // the twin cursor: where the pointer is on the other panel
    if (mouseScene && mouseScene.side !== side && hunt.status === 'play') {
      g.strokeStyle = 'rgba(255,240,200,0.85)';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(mouseScene.x, mouseScene.y, 11, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(mouseScene.x - 17, mouseScene.y); g.lineTo(mouseScene.x - 6, mouseScene.y); g.moveTo(mouseScene.x + 6, mouseScene.y); g.lineTo(mouseScene.x + 17, mouseScene.y);
      g.moveTo(mouseScene.x, mouseScene.y - 17); g.lineTo(mouseScene.x, mouseScene.y - 6); g.moveTo(mouseScene.x, mouseScene.y + 6); g.lineTo(mouseScene.x, mouseScene.y + 17); g.stroke();
    }
    g.restore();
    g.strokeStyle = 'rgba(255,200,97,0.55)';
    g.lineWidth = 2;
    g.strokeRect(o.x - 1, o.y - 1, SW + 2, SH + 2);
  }

  function drawLoupe(g, ms, hour) {
    for (const side of ['left', 'right']) {
      const o = PANELS[side];
      const cx = o.x + ms.x, cy = o.y + ms.y, r = 66, z = 2.2;
      g.save();
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
      g.translate(cx, cy); g.scale(z, z); g.translate(-ms.x, -ms.y);
      drawPanelAt(g, art[side], hour, app.time, dayPair, null);
      for (const f of hunt.found) drawFoundMark(g, hunt.diffs[f.id], f.order, Infinity, hour);
      g.restore();
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = '#2a1606'; g.lineWidth = 6; g.stroke();
      g.strokeStyle = C.gold; g.lineWidth = 3; g.stroke();
    }
  }

  return {
    hunt,
    update(dt) {
      if (!paused && !opts.frozen) tickHunt(hunt, dt);
      drain();
      setDusk(hourOf(hunt), hunt.status === 'play' && !paused);
      // the last fifth of daylight ticks like a clock
      const secs = Math.ceil(daylightLeft(hunt));
      if (hunt.status === 'play' && !paused && hourOf(hunt) > 0.8 && secs !== lastTick) { lastTick = secs; sfx.tick(); }
      if (endAt !== null && app.time >= endAt) app.showResults(hunt, art);
    },
    draw(g) {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1b1d44');
      bg.addColorStop(1, '#0d0f26');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      const hour = hourOf(hunt);
      const ms = app.mouse.inside ? panelAt(app.mouse) : null;
      drawTopBar(g, hunt, app.time);
      drawPanel(g, 'left', hour, ms);
      drawPanel(g, 'right', hour, ms);
      drawPanelLabels(g, PANELS);
      if (ms && app.keys.has('Shift') && hunt.status === 'play') drawLoupe(g, ms, hour);
      drawDuskClock(g, hunt, app.time);
      drawLedger(g, hunt, 20, 600, 620);
      drawTools(g, hunt, 652, 600, 300, app.time);
      drawStatus(g, hunt, 964, 600, 296);
      if (banner && app.time - banner.t < 2.4) {
        const a = Math.min(1, (2.4 - (app.time - banner.t)) * 2);
        g.save(); g.globalAlpha = a;
        const bw = Math.max(460, measure(g, banner.sub, 15) + 60);
        card(g, W / 2 - bw / 2, 250, bw, 92, { fill: 'rgba(16,16,40,0.92)', line: C.gold });
        text(g, banner.text, W / 2, 292, { size: 30, font: SERIF, weight: 'bold', color: C.lamp, align: 'center' });
        text(g, banner.sub, W / 2, 322, { size: 15, color: C.paperDim, align: 'center' });
        g.restore();
      }
      if (paused) {
        g.fillStyle = 'rgba(8,8,24,0.72)';
        g.fillRect(0, 0, W, H);
        text(g, 'Paused', W / 2, 360, { size: 54, font: SERIF, weight: 'bold', color: C.lamp, align: 'center' });
        text(g, 'the sun waits for you — P to resume, Esc for the district map', W / 2, 400, { size: 17, color: C.paperDim, align: 'center' });
      }
    },
    pointer(e) {
      if (e.type !== 'down' || paused) return;
      const ps = panelAt(e);
      if (ps) clickHunt(hunt, ps.x, ps.y, ps.side);
    },
    key(e) {
      const k = e.key.toLowerCase();
      if (k === 'h') { if (!useHint(hunt)) sfx.click(); }
      else if (k === 'p') paused = !paused;
      else if (k === 'escape') app.go('map');
    },
  };
}
