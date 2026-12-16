// District map: six district cards, each a live thumbnail of its street with four scene slots,
// their stars, difference counts and locks. Progress totals run along the top.
import { SW, SH } from '../art/backdrops.js';
import { drawPanelAt } from '../render/sky.js';
import { renderPanelArt } from '../render/sceneRenderer.js';
import { composeScene } from '../world/composer.js';
import { DISTRICTS, SCENES, TOTAL_DIFFERENCES, MODS } from '../world/districts.js';
import { W, H, C, SERIF, text, card, inRect, star, lanternIcon, button } from '../ui/theme.js';
import { progress, totals, isUnlocked } from '../save/progress.js';
import { sfx } from '../audio/synth.js';

const CARD_W = 400, CARD_H = 334, THUMB_H = 168;

function thumbFor(app, district) {
  app.thumbs ??= {};
  if (!app.thumbs[district.id]) {
    const sc = SCENES.find((s) => s.district === district.id);
    const scene = composeScene(district, sc.seed);
    app.thumbs[district.id] = renderPanelArt(scene, scene.instances, app.pixelRatio * (CARD_W - 24) / SW);
  }
  return app.thumbs[district.id];
}

export function createMapScreen(app) {
  const slots = [];
  DISTRICTS.forEach((d, di) => {
    const cx = 20 + (di % 3) * (CARD_W + 20), cy = 96 + Math.floor(di / 3) * (CARD_H + 18);
    SCENES.filter((s) => s.district === d.id).forEach((s, si) => slots.push({ x: cx + 12 + si * 94, y: cy + THUMB_H + 74, w: 88, h: 70, scene: s }));
  });
  const back = { x: W - 190, y: 24, w: 170, h: 44, label: '‹ Title' };
  let hot = null;
  return {
    update() {},
    draw(g) {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#22224f');
      bg.addColorStop(1, '#0e0f27');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      const t = totals();
      lanternIcon(g, 40, 50, 40, true, 1);
      text(g, 'THE DISTRICTS', 70, 50, { size: 34, font: SERIF, weight: 'bold', color: C.lamp, spacing: 2 });
      text(g, `${DISTRICTS.length} districts · ${SCENES.length} scenes · ${TOTAL_DIFFERENCES} differences, each scene finer than the last`, 72, 76, { size: 15, color: C.paperDim });
      text(g, `${t.cleared}/${SCENES.length} cleared`, 760, 46, { size: 18, weight: '700', color: C.paper });
      text(g, `${t.lit}/${TOTAL_DIFFERENCES} lit`, 760, 70, { size: 15, color: C.gold });
      star(g, 920, 40, 11, true);
      text(g, `${t.stars}/${SCENES.length * 3}`, 938, 47, { size: 20, weight: '700', color: C.gold });
      text(g, `Long Night best: ${progress().longNight ?? 0} streets`, 914, 70, { size: 13, color: C.teal });
      button(g, back, { hot: hot === 'back' });
      DISTRICTS.forEach((d, di) => {
        const x = 20 + (di % 3) * (CARD_W + 20), y = 96 + Math.floor(di / 3) * (CARD_H + 18);
        const scenes = SCENES.filter((s) => s.district === d.id);
        const open = isUnlocked(scenes[0].n);
        card(g, x, y, CARD_W, CARD_H, { line: open ? 'rgba(255,200,97,0.5)' : 'rgba(255,255,255,0.12)' });
        g.save();
        g.beginPath(); g.roundRect(x + 12, y + 12, CARD_W - 24, THUMB_H, 8); g.clip();
        g.translate(x + 12, y + 12);
        const k = (CARD_W - 24) / SW;
        g.scale(k, k);
        g.translate(0, -(SH - THUMB_H / k) * 0.7);
        const done = scenes.filter((s) => progress().stars[s.id] > 0).length;
        // a district's picture moves toward evening as its scenes are cleared
        drawPanelAt(g, thumbFor(app, d), open ? 0.15 + done * 0.17 : 0.5, app.time, d.sky.day, null);
        g.restore();
        if (!open) {
          g.fillStyle = 'rgba(10,10,30,0.42)';
          g.fillRect(x + 12, y + 12, CARD_W - 24, THUMB_H);
          g.fillStyle = 'rgba(10,10,30,0.75)';
          g.beginPath(); g.roundRect(x + CARD_W / 2 - 150, y + THUMB_H / 2 - 4, 300, 30, 15); g.fill();
          lanternIcon(g, x + CARD_W / 2 - 132, y + THUMB_H / 2 + 11, 18, false);
          text(g, 'clear the previous district to light it', x + CARD_W / 2 + 10, y + THUMB_H / 2 + 16, { size: 13, color: C.paperDim, align: 'center' });
        }
        // the conditions this district's scenes bring
        const conds = [...new Set(scenes.flatMap((s) => s.mods))];
        conds.forEach((m, i) => {
          const label = `${MODS[m].glyph} ${MODS[m].label}`;
          g.fillStyle = 'rgba(10,12,34,0.8)';
          g.beginPath(); g.roundRect(x + 20 + i * 118, y + 20, 112, 20, 10); g.fill();
          text(g, label, x + 28 + i * 118, y + 34, { size: 11, weight: '700', color: C.teal });
        });
        text(g, `${di + 1}. ${d.name}`, x + 14, y + THUMB_H + 40, { size: 22, font: SERIF, weight: 'bold', color: open ? C.lamp : C.mute });
        text(g, d.blurb, x + 14, y + THUMB_H + 61, { size: 13, color: C.paperDim });
        const dStars = scenes.reduce((s, sc) => s + (progress().stars[sc.id] ?? 0), 0);
        text(g, `★ ${dStars}/12`, x + CARD_W - 14, y + THUMB_H + 40, { size: 15, weight: '700', color: C.gold, align: 'right' });
      });
      for (const s of slots) {
        const open = isUnlocked(s.scene.n);
        const stars = progress().stars[s.scene.id] ?? 0;
        const isHot = hot === s.scene.id && open;
        g.fillStyle = isHot ? 'rgba(255,200,97,0.25)' : stars ? 'rgba(255,200,97,0.12)' : 'rgba(255,255,255,0.05)';
        g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, 8); g.fill();
        const isNext = open && !stars;
        g.strokeStyle = isNext ? C.gold : open ? (stars ? 'rgba(255,200,97,0.7)' : 'rgba(255,255,255,0.35)') : 'rgba(255,255,255,0.1)';
        g.lineWidth = isNext ? 2.4 : 1.2; g.stroke();
        if (isNext) {
          g.fillStyle = C.gold;
          g.beginPath(); g.roundRect(s.x + s.w / 2 - 22, s.y - 9, 44, 16, 8); g.fill();
          text(g, 'NEXT', s.x + s.w / 2, s.y + 3, { size: 10, weight: '700', color: '#2a1606', align: 'center', spacing: 1 });
        }
        text(g, `${s.scene.slot + 1}`, s.x + 10, s.y + 22, { size: 18, font: SERIF, weight: 'bold', color: open ? C.paper : C.mute });
        s.scene.mods.forEach((m, i) => text(g, MODS[m].glyph, s.x + 26 + i * 12, s.y + 20, { size: 11, weight: '700', color: C.teal }));
        text(g, s.scene.mods.length > 1 ? `${s.scene.difficulty.diffs}` : `${s.scene.difficulty.diffs} diffs`, s.x + s.w - 8, s.y + 20, { size: 11, color: C.paperDim, align: 'right' });
        if (open) for (let i = 0; i < 3; i++) star(g, s.x + 20 + i * 24, s.y + 42, 8.5, i < stars);
        else text(g, 'locked', s.x + s.w / 2, s.y + 46, { size: 12, color: C.mute, align: 'center' });
        text(g, s.scene.name, s.x + s.w / 2, s.y + 63, { size: 10, color: open ? C.paperDim : C.mute, align: 'center' });
      }
    },
    pointer(e) {
      if (inRect(e, back)) { hot = 'back'; if (e.type === 'down') { sfx.click(); app.go('title'); } return; }
      const s = slots.find((sl) => inRect(e, sl));
      hot = s?.scene.id ?? null;
      if (e.type === 'down' && s && isUnlocked(s.scene.n)) { sfx.click(); app.go('hunt', s.scene.n); }
    },
    key(e) { if (e.key === 'Escape') app.go('title'); },
  };
}
