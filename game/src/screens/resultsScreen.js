// Results screen: the finished copy with every lantern (and every miss) marked, the stars earned,
// the round's statistics and a tally of the differences by kind.
import { SW, SH } from '../art/backdrops.js';
import { drawPanelAt } from '../render/sky.js';
import { drawFoundMark, drawMissedMark } from '../fx/marks.js';
import { KINDS, KIND_IDS } from '../world/diffKinds.js';
import { SCENES } from '../world/districts.js';
import { starsFor, hourOf, daylightLeft, isFound } from '../hunt/huntSession.js';
import { W, H, C, SERIF, text, card, button, inRect, star, fmtTime, lanternIcon } from '../ui/theme.js';
import { recordResult, recordLongNight, progress } from '../save/progress.js';
import { carryFrom } from '../world/longNight.js';
import { sfx } from '../audio/synth.js';

const streetsLabel = (n) => `${n} ${n === 1 ? 'street' : 'streets'}`;

export function createResultsScreen(app, hunt, art, opts = {}) {
  const stars = starsFor(hunt);
  const won = hunt.status === 'won';
  const night = hunt.def.longNight;
  const prevBest = night ? progress().longNight ?? 0 : progress().best[hunt.def.id] ?? 0;
  if (night && !opts.noSave) recordLongNight(won ? night.street : night.street - 1);
  else if (!opts.noSave) recordResult(hunt.def.id, { stars, score: won ? hunt.score : 0, lit: hunt.found.length });
  const hasNext = won && (night || hunt.def.n + 1 < SCENES.length);
  const nextSub = night ? `street ${night.street + 1} · +${carryFrom(daylightLeft(hunt))}s carried` : hasNext ? SCENES[hunt.def.n + 1].name : '';
  const buttons = [
    ...(hasNext ? [{ id: 'next', x: 700, y: 680, w: 250, h: 58, label: night ? 'Next street ›' : 'Next scene ›', sub: nextSub, primary: true }] : []),
    { id: 'retry', x: hasNext ? 964 : 700, y: 680, w: hasNext ? 140 : 250, h: 58, label: night ? 'New run' : won ? 'Replay' : 'Try again', primary: !hasNext },
    { id: 'map', x: hasNext ? 1118 : 964, y: 680, w: hasNext ? 142 : 140, h: 58, label: night ? 'Title' : 'Map' },
  ];
  let hot = null;
  const hour = hourOf(hunt);
  const act = (id) => {
    sfx.click();
    if (night) {
      if (id === 'next') app.startLongNight(night.street + 1, carryFrom(daylightLeft(hunt)), night.runSeed);
      else if (id === 'retry') app.startLongNight();
      else app.go('title');
      return;
    }
    if (id === 'next') app.go('hunt', hunt.def.n + 1);
    else if (id === 'retry') app.go('hunt', hunt.def.n);
    else app.go('map');
  };
  return {
    update() {},
    draw(g) {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#24224f');
      bg.addColorStop(1, '#0d0e25');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      text(g, hunt.def.name.toUpperCase(), 40, 58, { size: 34, font: SERIF, weight: 'bold', color: C.lamp, spacing: 2 });
      text(g, night ? `Long Night · street ${night.street} · ${hunt.district.name}` : `${hunt.district.name} · scene ${hunt.def.slot + 1} of 4`, 42, 86, { size: 16, color: C.paperDim });
      // the finished copy with every mark
      const k = 0.98, px = 40, py = 110;
      g.save();
      g.translate(px, py); g.scale(k, k);
      g.beginPath(); g.rect(0, 0, SW, SH); g.clip();
      drawPanelAt(g, art.right, hour, app.time, hunt.district.sky.day, app.grain);
      for (const f of hunt.found) drawFoundMark(g, hunt.diffs[f.id], f.order, Infinity, hour);
      for (const d of hunt.diffs) if (!isFound(hunt, d.id)) drawMissedMark(g, d);
      g.restore();
      g.strokeStyle = 'rgba(255,200,97,0.6)'; g.lineWidth = 2; g.strokeRect(px - 1, py - 1, SW * k + 2, SH * k + 2);
      // kind tally under the picture
      const tally = {};
      for (const d of hunt.diffs) { tally[d.kind] ??= { all: 0, found: 0 }; tally[d.kind].all++; if (isFound(hunt, d.id)) tally[d.kind].found++; }
      let tx = 40;
      text(g, 'BY KIND', tx, 584, { size: 13, weight: '700', color: C.gold, spacing: 2 });
      tx = 40;
      KIND_IDS.filter((id) => tally[id]).forEach((id, i) => {
        const kd = KINDS[id];
        const x = tx + (i % 4) * 150, y = 598 + Math.floor(i / 4) * 34;
        g.fillStyle = `hsl(${kd.hue},60%,42%)`;
        g.beginPath(); g.roundRect(x, y, 26, 26, 6); g.fill();
        text(g, kd.glyph, x + 13, y + 19, { size: 15, weight: '700', align: 'center', color: '#fff' });
        text(g, `${kd.label} ${tally[id].found}/${tally[id].all}`, x + 34, y + 18, { size: 14, color: C.paper });
      });
      text(g, 'gold rings: lanterns you lit · red dashes: differences night hid', 40, 690, { size: 13, color: C.mute });
      // verdict card
      card(g, 680, 110, 580, 548);
      text(g, won ? 'Every lantern lit' : 'Night fell first', 970, 168, { size: 36, font: SERIF, weight: 'bold', color: won ? C.lamp : C.rose, align: 'center' });
      for (let i = 0; i < 3; i++) star(g, 900 + i * 70, 222, 26, i < stars);
      text(g, `${hunt.found.length} of ${hunt.diffs.length} differences found`, 970, 282, { size: 18, color: C.paper, align: 'center' });
      const rows = [
        ['Daylight left', fmtTime(daylightLeft(hunt))],
        ['Time searching', fmtTime(hunt.elapsed)],
        ['Misses', `${hunt.misses}  (−${hunt.misses * 4}s)`],
        ['Lantern beams used', `${hunt.def.difficulty.hints - hunt.hints}`],
        ['Best spark chain', `×${hunt.bestChain}`],
        ['Score', hunt.score.toLocaleString('en-US')],
        night
          ? ['Longest night', streetsLabel(Math.max(prevBest, won ? night.street : night.street - 1))]
          : ['Best on this scene', Math.max(prevBest, won ? hunt.score : 0).toLocaleString('en-US')],
      ];
      rows.forEach(([a, b], i) => {
        const y = 330 + i * 40;
        g.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.07)';
        g.fillRect(704, y - 26, 532, 38);
        text(g, a, 720, y, { size: 17, color: C.paperDim });
        text(g, b, 1220, y, { size: 19, weight: '700', font: SERIF, color: i === 5 ? C.gold : C.paper, align: 'right' });
      });
      lanternIcon(g, 970, 638, 22, won, 1);
      for (const b of buttons) button(g, b, { hot: hot === b.id, primary: b.primary });
    },
    pointer(e) {
      const b = buttons.find((bb) => inRect(e, bb));
      hot = b?.id ?? null;
      if (e.type === 'down' && b) act(b.id);
    },
    key(e) {
      if (e.key === 'Enter') act(hasNext ? 'next' : 'retry');
      else if (e.key === 'Escape') act('map');
    },
  };
}
