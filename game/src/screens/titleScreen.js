// Title screen: a whole district painted edge to edge at golden hour, the Lamplight wordmark and the menu.
import { SW, SH } from '../art/backdrops.js';
import { drawPanelAt } from '../render/sky.js';
import { renderPanelArt } from '../render/sceneRenderer.js';
import { composeScene } from '../world/composer.js';
import { DISTRICTS, SCENES, TOTAL_DIFFERENCES, districtById } from '../world/districts.js';
import { KIND_IDS } from '../world/diffKinds.js';
import { catalogueSize } from '../art/props/index.js';
import { W, H, C, SERIF, text, button, inRect, lanternIcon, star } from '../ui/theme.js';
import { totals, nextScene, progress } from '../save/progress.js';
import { isMuted, sfx } from '../audio/synth.js';

const COVER = 1280 / SW;

export function createTitleScreen(app, opts = {}) {
  const def = SCENES[opts.sceneIndex ?? 9];
  const district = districtById(def.district);
  const scene = composeScene(district, def.seed);
  const art = app.titleArt ?? (app.titleArt = renderPanelArt(scene, scene.instances, app.pixelRatio * COVER));
  const next = nextScene();
  const t = totals();
  const cat = catalogueSize();
  const buttons = [
    { id: 'continue', x: 84, y: 430, w: 380, h: 62, label: t.cleared ? `Continue — ${next.name}` : 'Begin the evening round', sub: `${districtById(next.district).name} · scene ${next.slot + 1} of 4`, primary: true },
    { id: 'map', x: 84, y: 506, w: 380, h: 50, label: 'District map' },
    { id: 'night', x: 84, y: 566, w: 380, h: 56, label: 'The Long Night', sub: `endless streets · best ${progress().longNight ?? 0}` },
    { id: 'sound', x: 84, y: 632, w: 380, h: 46, label: '' },
  ];
  let hot = null;
  const act = (id) => {
    sfx.click();
    if (id === 'continue') app.go('hunt', next.n);
    else if (id === 'map') app.go('map');
    else if (id === 'night') app.startLongNight();
    else if (id === 'sound') app.toggleMute();
  };
  return {
    update() {},
    draw(g) {
      const hour = opts.hour ?? 0.6 + 0.08 * Math.sin(app.time * 0.25);
      g.save();
      g.scale(COVER, COVER);
      g.translate(0, -(SH - H / COVER) * 0.55);
      drawPanelAt(g, art, hour, app.time, district.sky.day, app.grain);
      g.restore();
      const shade = g.createLinearGradient(0, 0, 640, 0);
      shade.addColorStop(0, 'rgba(10,10,32,0.86)');
      shade.addColorStop(0.75, 'rgba(10,10,32,0.55)');
      shade.addColorStop(1, 'rgba(10,10,32,0)');
      g.fillStyle = shade;
      g.fillRect(0, 0, 760, H);
      lanternIcon(g, 112, 150, 78, true, 1);
      text(g, 'LAMPLIGHT', 160, 184, { size: 78, font: SERIF, weight: 'bold', color: C.lamp, shadow: true, spacing: 4 });
      text(g, 'a spot-the-difference game at dusk', 166, 222, { size: 22, font: SERIF, color: C.paper, shadow: true });
      const lines = [
        'Two paintings of the same street. Find every difference before',
        'the sun goes down — each one you spot lights a lantern there.',
        'Misses and hints spend daylight; the picture darkens as you hunt.',
      ];
      lines.forEach((l, i) => text(g, l, 86, 280 + i * 26, { size: 17, color: C.paperDim, shadow: true }));
      text(g, `Lanterns lit ${t.lit} / ${TOTAL_DIFFERENCES}`, 86, 386, { size: 16, weight: '700', color: C.gold });
      star(g, 316, 380, 9, true);
      text(g, `${t.stars} / ${SCENES.length * 3}`, 332, 386, { size: 16, weight: '700', color: C.gold });
      buttons[3].label = `Sound: ${isMuted() ? 'off' : 'on'}  (M)`;
      for (const b of buttons) button(g, b, { hot: hot === b.id, primary: b.primary });
      // catalogue strip
      g.fillStyle = 'rgba(10,10,32,0.78)';
      g.fillRect(0, H - 58, W, 58);
      const facts = [
        [`${DISTRICTS.length}`, 'districts'], [`${SCENES.length}`, 'scenes'], [`${TOTAL_DIFFERENCES}`, 'differences'],
        [`${KIND_IDS.length}`, 'kinds of change'], [`${cat.types}`, 'painted prop types'], [`${cat.tweaks}`, 'detail tweaks'],
      ];
      facts.forEach(([n, label], i) => {
        const x = 60 + i * 200;
        text(g, n, x, H - 22, { size: 26, font: SERIF, weight: 'bold', color: C.gold });
        text(g, label, x + 12 + n.length * 15, H - 24, { size: 14, color: C.paperDim });
      });
      text(g, 'all art painted live in code · all sound synthesised · plays offline', W - 24, H - 66, { size: 12, color: 'rgba(240,230,210,0.7)', align: 'right', shadow: true });
    },
    pointer(e) {
      const b = buttons.find((bb) => inRect(e, bb));
      hot = b?.id ?? null;
      if (e.type === 'down' && b) act(b.id);
    },
    key(e) {
      if (e.key === 'Enter' || e.key === ' ') act('continue');
    },
  };
}
