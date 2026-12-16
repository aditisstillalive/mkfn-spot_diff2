// Shared props: street furniture, plants and creatures that appear in several districts.
// Prop contract (all prop files): { name, w, h, asym, hueKey, make(rng) -> v, draw(g, v, env),
//   box?(v), lights?(v), tweaks: [{ id, label, tier, can?(v), apply(v, rng), region(v) }] }
// Coordinates are local: x centred, y = 0 on the ground, negative upward. Regions are [x0, y0, x1, y1].
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const lampPost = {
  name: 'Street lamp', w: 18, h: 70, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([150, 200, 20, 340]), heads: 1, pennant: false, glass: 48 }),
  box: (v) => [v.heads === 2 ? -17 : -9, -72, v.heads === 2 ? 17 : 9, 0],
  draw(g, v) {
    groundShadow(g, 16, 3);
    rect(g, -5, -6, 10, 6, hsl(v.h, 25, 22), INK);
    rect(g, -1.8, -58, 3.6, 52, hsl(v.h, 25, 26), INK, 1);
    const heads = v.heads === 2 ? [-11, 11] : [0];
    if (v.heads === 2) line(g, -11, -58, 11, -58, hsl(v.h, 25, 26), 2.4);
    for (const hx of heads) {
      poly(g, [hx - 6, -60, hx + 6, -60, hx + 4, -70, hx - 4, -70], hsl(v.glass, 90, 72), INK, 1);
      poly(g, [hx - 7, -70, hx + 7, -70, hx, -75], hsl(v.h, 30, 24), INK, 1);
    }
    if (v.pennant) poly(g, [2, -50, 14, -46, 2, -42], hsl(v.h + 180, 65, 55), INK, 1);
  },
  lights: (v) => (v.heads === 2 ? [[-11, -65, 34], [11, -65, 34]] : [[0, -65, 38]]),
  tweaks: [
    { id: 'heads', label: 'Lamp has two heads', tier: 2, can: (v) => v.heads === 1, apply: (v) => { v.heads = 2; }, region: () => [-18, -76, 18, -56] },
    { id: 'pennant', label: 'Pennant on the post', tier: 2, can: (v) => !v.pennant, apply: (v) => { v.pennant = true; }, region: () => [0, -52, 15, -40] },
    { id: 'glass', label: 'Lamp glass tinted', tier: 3, apply: (v) => { v.glass = 190; }, region: () => [-8, -76, 8, -58] },
  ],
};

export const roundTree = {
  name: 'Tree', w: 46, h: 64, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(95, 135), fruit: r.chance(0.4) ? r.int(3, 5) : 0, fruitH: r.pick([0, 30, 50]), nest: false, lean: 0 }),
  draw(g, v) {
    groundShadow(g, 34, 4);
    poly(g, [-4, 0, 4, 0, 3, -26, -3, -26], hsl(25, 35, 30), INK, 1);
    circle(g, -12, -34, 14, hsl(v.h, 42, 34), INK);
    circle(g, 12, -36, 15, hsl(v.h, 42, 36), INK);
    circle(g, 0, -48, 17, hsl(v.h, 45, 42), INK);
    ellipse(g, -4, -54, 8, 5, hsl(v.h, 50, 56, 0.6));
    const spots = [[-12, -36], [10, -40], [0, -52], [-5, -42], [14, -30], [-16, -28]];
    for (let i = 0; i < v.fruit; i++) circle(g, spots[i][0], spots[i][1], 3.2, hsl(v.fruitH, 80, 55), INK, 0.8);
    if (v.nest) { ellipse(g, 9, -58, 7, 3.5, hsl(30, 40, 35), INK, 1); circle(g, 7, -61, 2.2, hsl(200, 40, 85)); }
  },
  tweaks: [
    { id: 'fruit', label: 'Fruit count changed', tier: 2, can: (v) => v.fruit >= 3, apply: (v) => { v.fruit -= 2; }, region: () => [-20, -56, 20, -24] },
    { id: 'nest', label: 'Nest in the branches', tier: 2, can: (v) => !v.nest, apply: (v) => { v.nest = true; }, region: () => [0, -64, 18, -53] },
  ],
};

export const pine = {
  name: 'Pine', w: 34, h: 72, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(130, 160), tiers: 3, snow: false, star: false }),
  box: (v) => [-17, -(18 + v.tiers * 18), 17, 0],
  draw(g, v, env) {
    groundShadow(g, 26, 3);
    rect(g, -3, -10, 6, 10, hsl(25, 35, 28), INK, 1);
    for (let i = 0; i < v.tiers; i++) {
      const y = -8 - i * 18;
      const w = 17 - i * 3.5;
      poly(g, [-w, y, w, y, 0, y - 28], hsl(v.h, 40, 26 + i * 4), INK, 1.1);
      if (v.snow || env.snow) poly(g, [-w * 0.5, y - 14, w * 0.5, y - 14, 0, y - 28], 'rgba(250,252,255,0.85)');
    }
    if (v.star) circle(g, 0, -10 - v.tiers * 18 - 20, 3.5, hsl(48, 95, 62), INK, 0.8);
  },
  tweaks: [
    { id: 'tiers', label: 'Pine grew a tier', tier: 2, can: (v) => v.tiers === 3, apply: (v) => { v.tiers = 4; }, region: () => [-12, -92, 12, -58] },
    { id: 'star', label: 'Star on the pine', tier: 2, can: (v) => !v.star, apply: (v) => { v.star = true; }, region: (v) => [-6, -v.tiers * 18 - 36, 6, -v.tiers * 18 - 22] },
  ],
};

export const bush = {
  name: 'Bush', w: 34, h: 20, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(90, 140), flowers: r.chance(0.5) ? r.pick([0, 330, 50, 280]) : -1 }),
  draw(g, v) {
    groundShadow(g, 30, 3);
    circle(g, -9, -8, 9, hsl(v.h, 40, 32), INK, 1);
    circle(g, 9, -8, 9, hsl(v.h, 40, 34), INK, 1);
    circle(g, 0, -13, 10, hsl(v.h, 44, 40), INK, 1);
    if (v.flowers >= 0) for (const [x, y] of [[-9, -12], [3, -18], [10, -10], [-2, -8]]) circle(g, x, y, 2.2, hsl(v.flowers, 80, 70));
  },
  tweaks: [
    { id: 'flowers', label: 'Flowers on the bush', tier: 2, can: (v) => v.flowers < 0, apply: (v) => { v.flowers = 330; }, region: () => [-16, -22, 16, -4] },
  ],
};

export const cat = {
  name: 'Cat', w: 22, h: 20, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([25, 30, 0, 220]), l: r.pick([30, 55, 70]), tail: 'up', collar: false }),
  draw(g, v) {
    groundShadow(g, 18, 2);
    const fur = hsl(v.h, v.l > 60 ? 10 : 45, v.l);
    if (v.tail === 'up') { g.beginPath(); g.moveTo(7, -5); g.quadraticCurveTo(16, -8, 13, -20); g.strokeStyle = fur; g.lineWidth = 3.2; g.lineCap = 'round'; g.stroke(); }
    else { g.beginPath(); g.moveTo(7, -3); g.quadraticCurveTo(14, 0, 17, -2); g.strokeStyle = fur; g.lineWidth = 3.2; g.stroke(); }
    ellipse(g, 0, -7, 9, 7, fur, INK, 1);
    circle(g, -7, -14, 5.5, fur, INK, 1);
    poly(g, [-11, -17, -10, -22, -7, -18], fur, INK, 0.8);
    poly(g, [-6, -18, -3, -22, -3, -16], fur, INK, 0.8);
    circle(g, -9, -14, 0.9, INK);
    if (v.collar) line(g, -10, -10, -4, -9, hsl(350, 80, 55), 1.8);
  },
  tweaks: [
    { id: 'tail', label: 'Cat lowered its tail', tier: 2, can: (v) => v.tail === 'up', apply: (v) => { v.tail = 'down'; }, region: () => [4, -22, 18, 0] },
    { id: 'collar', label: 'Cat wears a collar', tier: 3, can: (v) => !v.collar, apply: (v) => { v.collar = true; }, region: () => [-12, -13, -2, -6] },
  ],
};

export const flowerPot = {
  name: 'Flower pot', w: 16, h: 24, asym: false, hueKey: 'fh',
  make: (r) => ({ fh: r.pick([0, 330, 48, 280, 200]), pot: r.pick([15, 200, 30]), stems: 3 }),
  draw(g, v) {
    groundShadow(g, 14, 2);
    poly(g, [-7, -11, 7, -11, 5, 0, -5, 0], hsl(v.pot, 50, 45), INK, 1);
    const xs = v.stems === 3 ? [-4, 0, 4] : [-3, 3];
    for (const x of xs) { line(g, x * 0.5, -11, x, -19, hsl(120, 40, 30), 1.2); circle(g, x, -20, 3, hsl(v.fh, 80, 62), INK, 0.7); }
  },
  tweaks: [
    { id: 'stems', label: 'A flower is missing', tier: 3, can: (v) => v.stems === 3, apply: (v) => { v.stems = 2; }, region: () => [-8, -25, 8, -12] },
  ],
};

export const barrel = {
  name: 'Barrel', w: 18, h: 22, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(20, 35), hoops: 2, lid: false }),
  draw(g, v) {
    groundShadow(g, 18, 2.5);
    rrect(g, -9, -22, 18, 22, 5, wash(g, -22, 0, v.h, 45, 38, 14), INK, 1.1);
    const hy = v.hoops === 2 ? [-17, -5] : [-17, -11, -5];
    for (const y of hy) line(g, -9, y, 9, y, hsl(220, 10, 30), 1.6);
    if (v.lid) ellipse(g, 0, -23, 8, 2.5, hsl(v.h, 40, 50), INK, 0.8);
  },
  tweaks: [
    { id: 'hoops', label: 'Barrel gained a hoop', tier: 3, can: (v) => v.hoops === 2, apply: (v) => { v.hoops = 3; }, region: () => [-10, -19, 10, -3] },
  ],
};

export const crate = {
  name: 'Crate', w: 22, h: 18, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(28, 40), goods: r.pick([0, 30, 100, 350]), stack: false }),
  box: (v) => [-11, v.stack ? -36 : -21, 11, 0],
  draw(g, v) {
    groundShadow(g, 22, 2.5);
    const one = (y) => {
      rect(g, -11, y - 16, 22, 16, hsl(v.h, 40, 52), INK, 1);
      line(g, -11, y - 8, 11, y - 8, hsl(v.h, 40, 36), 1);
      for (let i = -1; i <= 1; i++) circle(g, i * 6, y - 18, 3.2, hsl(v.goods, 70, 55), INK, 0.7);
    };
    one(0);
    if (v.stack) one(-17);
  },
  tweaks: [
    { id: 'stack', label: 'Crates stacked higher', tier: 2, can: (v) => !v.stack, apply: (v) => { v.stack = true; }, region: () => [-12, -38, 12, -16] },
    { id: 'goods', label: 'Different goods in the crate', tier: 3, apply: (v) => { v.goods = (v.goods + 130) % 360; }, region: () => [-11, -22, 11, -14] },
  ],
};

export const bird = {
  name: 'Bird', w: 14, h: 8, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: r.pick([220, 0, 30]), l: r.pick([20, 30]), wing: 'up' }),
  draw(g, v) {
    g.beginPath();
    if (v.wing === 'up') { g.moveTo(-7, -6); g.quadraticCurveTo(-3, -9, 0, -4); g.quadraticCurveTo(3, -9, 7, -7); }
    else { g.moveTo(-7, -2); g.quadraticCurveTo(-3, -1, 0, -4); g.quadraticCurveTo(3, -1, 7, -2); }
    g.strokeStyle = hsl(v.h, 20, v.l);
    g.lineWidth = 1.8;
    g.lineCap = 'round';
    g.stroke();
    circle(g, 0, -4, 1.6, hsl(v.h, 20, v.l));
  },
  tweaks: [
    { id: 'wing', label: 'Bird wing beat', tier: 3, can: (v) => v.wing === 'up', apply: (v) => { v.wing = 'down'; }, region: () => [-8, -10, 8, 0] },
  ],
};

export const bench = {
  name: 'Bench', w: 36, h: 18, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([20, 140, 210]), slats: 3, hat: false }),
  draw(g, v) {
    groundShadow(g, 34, 2.5);
    for (const x of [-15, 13]) rect(g, x, -10, 2.5, 10, hsl(220, 10, 25), INK, 0.8);
    rect(g, -18, -11, 36, 3, hsl(v.h, 45, 45), INK, 0.9);
    for (let i = 0; i < v.slats; i++) rect(g, -18, -15 - i * 3.5 - (3 - v.slats), 36, 2.5, hsl(v.h, 45, 50), INK, 0.8);
    if (v.hat) { ellipse(g, 6, -12.5, 6, 1.8, hsl(40, 40, 35), INK, 0.7); rrect(g, 2.5, -17, 7, 4.5, 2, hsl(40, 40, 35), INK, 0.7); }
  },
  tweaks: [
    { id: 'hat', label: 'Hat left on the bench', tier: 2, can: (v) => !v.hat, apply: (v) => { v.hat = true; }, region: () => [-1, -19, 13, -10] },
    { id: 'slats', label: 'Bench back slat missing', tier: 3, can: (v) => v.slats === 3, apply: (v) => { v.slats = 2; }, region: () => [-18, -26, 18, -13] },
  ],
};

export const kite = {
  name: 'Kite', w: 20, h: 40, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: r.pick([0, 50, 190, 300]), bows: 3, split: false }),
  draw(g, v) {
    poly(g, [0, -40, 10, -28, 0, -14, -10, -28], hsl(v.h, 75, 58), INK, 1);
    if (v.split) poly(g, [0, -40, 10, -28, 0, -28], hsl(v.h + 150, 70, 58), INK, 0.8);
    line(g, 0, -40, 0, -14, INK, 0.8);
    line(g, -10, -28, 10, -28, INK, 0.8);
    g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-6, -7, 2, 0); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke();
    for (let i = 0; i < v.bows; i++) circle(g, -2 + (i % 2) * 3, -10 + i * 4, 1.8, hsl(v.h + 180, 70, 55));
  },
  tweaks: [
    { id: 'split', label: 'Kite panel recoloured', tier: 2, can: (v) => !v.split, apply: (v) => { v.split = true; }, region: () => [-1, -41, 11, -27] },
    { id: 'bows', label: 'Kite tail lost a bow', tier: 3, can: (v) => v.bows === 3, apply: (v) => { v.bows = 2; }, region: () => [-5, -13, 5, 1] },
  ],
};

export const commonProps = { lampPost, roundTree, pine, bush, cat, flowerPot, barrel, crate, bird, bench, kite };
