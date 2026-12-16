// Hunt HUD: the top bar with the lantern counter, the dusk clock under the panels, the lamp ledger of finds,
// and the tools card (lantern beams, spark chain, score, misses).
import { C, SERIF, SANS, W, text, heading, card, lanternIcon, star, fmtTime, measure } from './theme.js';
import { KINDS } from '../world/diffKinds.js';
import { MODS, SCENES, TOTAL_DIFFERENCES } from '../world/districts.js';
import { skyColors } from '../render/sky.js';
import { hourOf, daylightLeft, remaining, starsFor, CHAIN_WINDOW, MISS_COST, HINT_COST } from '../hunt/huntSession.js';

export function drawTopBar(g, h, time) {
  const def = h.def;
  lanternIcon(g, 34, 38, 30, true, 0.8);
  text(g, def.name.toUpperCase(), 56, 34, { size: 26, font: SERIF, weight: 'bold', color: C.lamp, spacing: 1.5 });
  const pips = '◆'.repeat(Math.min(3, 1 + Math.floor(def.n / 8))) + '◇'.repeat(2 - Math.min(2, Math.floor(def.n / 8)));
  const sub = def.longNight
    ? `Long Night · street ${def.longNight.street} · ${h.district.name} · ${h.diffs.length} differences`
    : `${h.district.name} · scene ${def.slot + 1} of 4 · ${pips} · ${h.diffs.length} differences`;
  text(g, sub, 57, 58, { size: 14, color: C.paperDim });
  // scene conditions as chips after the subtitle
  let mx = 57 + measure(g, sub, 14) + 12;
  for (const m of def.mods ?? []) {
    const info = MODS[m];
    const label = `${info.glyph} ${info.label}`;
    const w = measure(g, label, 12, SANS, '700') + 16;
    g.fillStyle = 'rgba(111,214,196,0.18)';
    g.beginPath(); g.roundRect(mx, 44, w, 20, 10); g.fill();
    g.strokeStyle = 'rgba(111,214,196,0.6)'; g.lineWidth = 1; g.stroke();
    text(g, label, mx + 8, 58, { size: 12, weight: '700', color: C.teal });
    mx += w + 6;
  }
  // lantern row: one per difference
  const n = h.diffs.length;
  const gap = 27;
  const right = W - 168;
  const x0 = right - n * gap;
  for (let i = 0; i < n; i++) {
    const lit = i < h.found.length;
    lanternIcon(g, x0 + i * gap + 13, 38, 25, lit, lit ? 0.7 + 0.3 * Math.sin(time * 3 + i) : 0);
  }
  text(g, `${h.found.length} found`, x0 + 2, 64, { size: 12, color: C.mute });
  // big remaining counter
  const left = remaining(h);
  card(g, W - 156, 8, 140, 60, { r: 10, fill: 'rgba(255,200,97,0.12)', line: 'rgba(255,200,97,0.55)' });
  // the counter jumps when a lantern is lit
  const sinceFind = h.found.length ? h.elapsed - h.found[h.found.length - 1].t : 9;
  const pop = sinceFind < 0.4 ? 1 + 0.35 * Math.sin((sinceFind / 0.4) * Math.PI) : 1;
  g.save();
  g.translate(W - 112, 40);
  g.scale(pop, pop);
  text(g, String(left), 0, 16, { size: 46, font: SERIF, weight: 'bold', color: left ? C.gold : C.teal, align: 'center' });
  g.restore();
  text(g, 'LEFT', W - 56, 34, { size: 15, weight: '700', color: C.paper, align: 'center', spacing: 2 });
  text(g, `of ${n}`, W - 56, 54, { size: 13, color: C.paperDim, align: 'center' });
}

export function drawPanelLabels(g, panels) {
  for (const [p, label] of [[panels.left, 'AS IT WAS'], [panels.right, 'AS IT IS']]) {
    const w = measure(g, label, 11, SANS, '700') + label.length * 1.6 + 24;
    g.fillStyle = 'rgba(20,18,44,0.78)';
    g.beginPath(); g.roundRect(p.x + 10, p.y + 10, w, 20, 10); g.fill();
    text(g, label, p.x + 21, p.y + 24, { size: 11, weight: '700', color: C.lamp, spacing: 1.6 });
  }
}

/** The dusk clock: a strip of the evening sky with the sun travelling toward nightfall. */
export function drawDuskClock(g, h, time, y = 546) {
  const x0 = 20, x1 = W - 20, bw = x1 - x0;
  const hour = hourOf(h);
  const left = daylightLeft(h);
  const urgent = hour > 0.8 && h.status === 'play';
  heading(g, 'DAYLIGHT', x0, y + 14, C.paperDim);
  text(g, fmtTime(left), x0 + 92, y + 16, { size: 22, weight: '700', font: SERIF, color: urgent ? (Math.sin(time * 8) > 0 ? C.rose : C.ember) : C.lamp });
  text(g, `misses −${MISS_COST}s · beams −${HINT_COST}s`, x0 + 170, y + 14, { size: 12, color: C.mute });
  text(g, 'NIGHTFALL', x1, y + 14, { size: 13, weight: '700', color: C.paperDim, align: 'right', spacing: 2 });
  // the whole evening at a glance: campaign scale and the endless mode
  const tally = h.def.longNight
    ? `Long Night · street ${h.def.longNight.street} · endless`
    : `scene ${h.def.n + 1} of ${SCENES.length} · ${TOTAL_DIFFERENCES} differences in all · Long Night endless`;
  text(g, tally, x1 - 118, y + 14, { size: 12, weight: '700', color: C.teal, align: 'right' });
  const by = y + 24, bh = 18;
  const grad = g.createLinearGradient(x0, 0, x1, 0);
  for (let i = 0; i <= 8; i++) { const [top, bot] = skyColors(i / 8); grad.addColorStop(i / 8, i < 4 ? bot : top); }
  g.save();
  g.beginPath(); g.roundRect(x0, by, bw, bh, 9); g.fillStyle = grad; g.fill();
  g.clip();
  // spent part dimmed
  g.fillStyle = 'rgba(10,10,30,0.55)';
  g.fillRect(x0, by, bw * hour, bh);
  // penalty ticks
  g.fillStyle = 'rgba(255,90,110,0.95)';
  const pen = h.penalty / h.daylight;
  if (pen > 0) g.fillRect(x0 + bw * hour - bw * pen, by + bh - 4, bw * pen, 4);
  g.restore();
  g.beginPath(); g.roundRect(x0, by, bw, bh, 9); g.strokeStyle = 'rgba(255,200,97,0.5)'; g.lineWidth = 1.2; g.stroke();
  // the sun marker
  const sx = x0 + bw * hour;
  const rg = g.createRadialGradient(sx, by + bh / 2, 2, sx, by + bh / 2, 26);
  rg.addColorStop(0, 'rgba(255,210,120,0.9)');
  rg.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = rg;
  g.fillRect(sx - 26, by - 17, 52, 52);
  g.beginPath(); g.arc(sx, by + bh / 2, 9, 0, Math.PI * 2);
  g.fillStyle = hour < 0.6 ? '#fff1b8' : hour < 0.85 ? '#ffb46a' : '#ff7a58';
  g.fill();
  g.strokeStyle = '#3a1c08'; g.lineWidth = 1.5; g.stroke();
}

/** The lamp ledger: each find with its kind and subtlety, plus dark slots for the ones still hidden. */
export function drawLedger(g, h, x, y, w, rows = 5) {
  card(g, x, y, w, 190);
  heading(g, 'LAMP LEDGER', x + 16, y + 26);
  text(g, 'each find, its kind and subtlety ●●●', x + 132, y + 26, { size: 12, color: C.mute });
  const colW = (w - 32) / 2;
  const items = h.found.map((f) => ({ f, d: h.diffs[f.id] }));
  const shown = Math.min(h.diffs.length, rows * 2);
  // keep the newest finds, leaving room for at least the hidden ones that still fit
  const list = items.slice(Math.max(0, items.length - shown));
  const earlier = items.length - list.length;
  if (earlier > 0) text(g, `+${earlier} earlier`, x + w - 16, y + 26, { size: 12, weight: '700', color: C.gold, align: 'right' });
  for (let i = 0; i < shown; i++) {
    const cx = x + 16 + Math.floor(i / rows) * colW, cy = y + 42 + (i % rows) * 29;
    const it = list[i];
    if (it) {
      const k = KINDS[it.d.kind];
      g.fillStyle = `hsl(${k.hue},60%,42%)`;
      g.beginPath(); g.roundRect(cx, cy, 22, 22, 5); g.fill();
      text(g, k.glyph, cx + 11, cy + 16, { size: 13, weight: '700', align: 'center', color: '#fff' });
      let label = `${it.f.order}. ${it.d.label}`;
      while (measure(g, label, 13) > colW - 66 && label.length > 8) label = `${label.slice(0, -2)}…`;
      text(g, label, cx + 30, cy + 15, { size: 13, color: C.paper });
      for (let p = 0; p < 3; p++) {
        g.beginPath(); g.arc(cx + colW - 40 + p * 9, cy + 11, 3.2, 0, Math.PI * 2);
        g.fillStyle = p < it.d.tier ? C.gold : 'rgba(255,255,255,0.15)'; g.fill();
      }
    } else {
      g.strokeStyle = 'rgba(255,255,255,0.12)';
      g.setLineDash([3, 3]);
      g.beginPath(); g.roundRect(cx, cy, colW - 14, 22, 5); g.stroke();
      g.setLineDash([]);
      text(g, 'unlit — still hidden', cx + 30, cy + 15, { size: 12, color: 'rgba(200,195,230,0.35)' });
      lanternIcon(g, cx + 12, cy + 11, 14, false);
    }
  }
}

/** Tools card: lantern beams left, the spark chain fuse and the score. */
export function drawTools(g, h, x, y, w) {
  card(g, x, y, w, 190);
  heading(g, 'LANTERN BEAMS', x + 16, y + 26);
  text(g, '[H]', x + w - 16, y + 26, { size: 13, weight: '700', color: C.paperDim, align: 'right' });
  const total = h.def.difficulty.hints;
  for (let i = 0; i < total; i++) lanternIcon(g, x + 30 + i * 34, y + 52, 26, i < h.hints, i < h.hints ? 0.8 : 0);
  text(g, h.hint ? 'beam is lit' : h.hints ? 'ready' : 'spent', x + 30 + total * 34, y + 57, { size: 13, color: h.hint ? C.gold : C.mute });
  heading(g, 'SPARK CHAIN', x + 16, y + 100);
  const fuse = h.chain > 0 ? Math.max(0, 1 - (h.elapsed - h.lastFind) / CHAIN_WINDOW) : 0;
  text(g, `×${Math.max(1, h.chain)}`, x + w - 16, y + 102, { size: 22, weight: '700', font: SERIF, color: fuse > 0 ? C.ember : C.mute, align: 'right' });
  g.fillStyle = 'rgba(255,255,255,0.1)';
  g.beginPath(); g.roundRect(x + 16, y + 112, w - 32, 8, 4); g.fill();
  if (fuse > 0) { g.fillStyle = C.ember; g.beginPath(); g.roundRect(x + 16, y + 112, (w - 32) * fuse, 8, 4); g.fill(); }
  text(g, `best ×${h.bestChain}`, x + 16, y + 138, { size: 12, color: C.mute });
  heading(g, 'SCORE', x + 16, y + 172, C.paperDim);
  text(g, h.score.toLocaleString('en-US'), x + w - 16, y + 174, { size: 26, weight: '700', font: SERIF, color: C.lamp, align: 'right' });
}

/** Status card: misses, the stars this pace would earn, and the controls. */
export function drawStatus(g, h, x, y, w) {
  card(g, x, y, w, 190);
  heading(g, 'MISSES', x + 16, y + 26);
  text(g, `${h.misses}`, x + w - 16, y + 28, { size: 22, weight: '700', font: SERIF, color: h.misses ? C.rose : C.paper, align: 'right' });
  text(g, `daylight lost to misses: ${h.misses * MISS_COST}s`, x + 16, y + 48, { size: 12, color: C.mute });
  heading(g, 'PACE', x + 16, y + 82);
  const pace = starsFor({ ...h, status: 'won' });
  for (let i = 0; i < 3; i++) star(g, x + w - 76 + i * 26, y + 76, 10, i < pace);
  heading(g, 'CONTROLS', x + 16, y + 118);
  text(g, 'click either picture to light a lantern', x + 16, y + 140, { size: 12, color: C.paperDim });
  text(g, 'Shift loupe · H beam · P pause · Esc map', x + 16, y + 160, { size: 12, color: C.paperDim });
  text(g, 'M sound', x + 16, y + 180, { size: 12, color: C.paperDim });
}
