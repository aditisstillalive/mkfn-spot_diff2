// Canal Quarter props: narrow gabled houses, arched bridges, moored boats and ducks on the water.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

const houseW = (v) => v.cols * 14 + 12;
const houseH = (v) => v.floors * 24 + 8;

export const canalHouse = {
  name: 'Canal house', w: 52, h: 110, asym: false, hueKey: 'wh',
  make: (r) => ({
    wh: r.pick([8, 22, 38, 200, 350, 160, 28]), wl: r.range(50, 66), floors: r.int(2, 4), cols: r.int(2, 3),
    roof: r.pick(['gable', 'step', 'bell']), shutters: r.chance(0.4), doorH: r.pick([0, 140, 210, 30]),
    chimney: r.chance(0.5), vane: false, clock: false, box: -1, arched: r.chance(0.3),
  }),
  box: (v) => [-houseW(v) / 2 - 2, -houseH(v) - 34, houseW(v) / 2 + 2, 0],
  draw(g, v) {
    const w = houseW(v), h = houseH(v), x0 = -w / 2;
    rect(g, x0, -h, w, h, wash(g, -h, 0, v.wh, 48, v.wl, 12), INK, 1.2);
    // roof / gable
    const top = -h;
    if (v.roof === 'gable') poly(g, [x0 - 2, top, w / 2 + 2, top, 0, top - 26], hsl(v.wh + 10, 35, 30), INK, 1.2);
    else if (v.roof === 'step') {
      const s = w / 6;
      poly(g, [x0, top, x0, top - 8, x0 + s, top - 8, x0 + s, top - 16, x0 + 2 * s, top - 16, x0 + 2 * s, top - 24, w / 2 - 2 * s, top - 24, w / 2 - 2 * s, top - 16, w / 2 - s, top - 16, w / 2 - s, top - 8, w / 2, top - 8, w / 2, top], wash(g, top - 24, top, v.wh, 48, v.wl - 6, 10), INK, 1.2);
    } else {
      g.beginPath(); g.moveTo(x0, top); g.bezierCurveTo(x0, top - 12, -8, top - 10, -6, top - 24); g.lineTo(6, top - 24); g.bezierCurveTo(8, top - 10, w / 2, top - 12, w / 2, top); g.closePath();
      g.fillStyle = wash(g, top - 24, top, v.wh, 48, v.wl - 6, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    }
    // attic window / clock
    if (v.clock) { circle(g, 0, top - 9, 6, hsl(45, 40, 92), INK, 1); line(g, 0, top - 9, 0, top - 13.5, INK, 1); line(g, 0, top - 9, 3, top - 8, INK, 1); }
    else circle(g, 0, top - 9, 3.5, hsl(210, 30, 30), INK, 0.8);
    if (v.chimney) rect(g, w / 2 - 12, top - 30, 6, 22, hsl(10, 35, 40), INK, 1);
    if (v.vane) { line(g, 0, top - 24, 0, top - 36, INK, 1.2); poly(g, [0, top - 36, 9, top - 34, 0, top - 32], hsl(45, 70, 50), INK, 0.8); }
    // windows
    for (let f = 0; f < v.floors; f++) {
      const wy = -h + 6 + f * 24;
      for (let c = 0; c < v.cols; c++) {
        const wx = x0 + 9 + c * 14;
        if (f === v.floors - 1 && c === Math.floor(v.cols / 2)) continue; // door slot
        if (v.arched) { g.beginPath(); g.moveTo(wx, wy + 14); g.lineTo(wx, wy + 4); g.arc(wx + 4, wy + 4, 4, Math.PI, 0); g.lineTo(wx + 8, wy + 14); g.closePath(); g.fillStyle = hsl(210, 35, 26); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke(); }
        else rect(g, wx, wy, 8, 14, hsl(210, 35, 26), INK, 0.9);
        line(g, wx + 4, wy + 1, wx + 4, wy + 13, hsl(v.wh, 20, 85), 0.8);
        if (v.shutters) { rect(g, wx - 3, wy, 2.6, 14, hsl(v.doorH, 45, 40), INK, 0.6); rect(g, wx + 8.4, wy, 2.6, 14, hsl(v.doorH, 45, 40), INK, 0.6); }
        if (v.box === f * 10 + c) rect(g, wx - 2, wy + 13, 12, 4, hsl(15, 50, 40), INK, 0.7), circle(g, wx + 1, wy + 12, 2, hsl(340, 80, 65)), circle(g, wx + 6, wy + 12, 2, hsl(50, 80, 65));
      }
    }
    // door
    const dc = Math.floor(v.cols / 2), dx = x0 + 8 + dc * 14;
    g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx, -14); g.arc(dx + 5, -14, 5, Math.PI, 0); g.lineTo(dx + 10, 0); g.closePath();
    g.fillStyle = hsl(v.doorH, 50, 36); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
  },
  lights(v) {
    const out = [];
    const w = houseW(v), h = houseH(v), x0 = -w / 2;
    for (let f = 0; f < v.floors; f++) for (let c = 0; c < v.cols; c++) {
      if ((f * 7 + c * 3 + v.cols) % 3 === 0) continue;
      if (f === v.floors - 1 && c === Math.floor(v.cols / 2)) continue;
      out.push([x0 + 13 + c * 14, -h + 13 + f * 24, 14, 'window']);
    }
    return out;
  },
  tweaks: [
    { id: 'shutters', label: 'Shutters on the windows', tier: 1, can: (v) => !v.shutters, apply: (v) => { v.shutters = true; }, region: (v) => [-houseW(v) / 2, -houseH(v), houseW(v) / 2, -houseH(v) + v.floors * 24 - 8] },
    { id: 'chimney', label: 'Chimney on the roof', tier: 2, can: (v) => !v.chimney && v.roof !== 'step', apply: (v) => { v.chimney = true; }, region: (v) => [houseW(v) / 2 - 14, -houseH(v) - 32, houseW(v) / 2 - 4, -houseH(v) - 14] },
    { id: 'vane', label: 'Weather vane on the gable', tier: 2, can: (v) => !v.vane, apply: (v) => { v.vane = true; }, region: (v) => [-3, -houseH(v) - 38, 11, -houseH(v) - 20] },
    { id: 'clock', label: 'Clock in the gable', tier: 2, can: (v) => !v.clock, apply: (v) => { v.clock = true; }, region: (v) => [-8, -houseH(v) - 17, 8, -houseH(v) - 1] },
    { id: 'door', label: 'Door painted another colour', tier: 2, apply: (v) => { v.doorH = (v.doorH + 150) % 360; }, region: (v) => [-houseW(v) / 2 + 6 + Math.floor(v.cols / 2) * 14, -20, -houseW(v) / 2 + 20 + Math.floor(v.cols / 2) * 14, 0] },
    { id: 'roof', label: 'Gable reshaped', tier: 1, can: (v) => v.roof !== 'step', apply: (v) => { v.roof = v.roof === 'gable' ? 'bell' : 'gable'; }, region: (v) => [-houseW(v) / 2, -houseH(v) - 27, houseW(v) / 2, -houseH(v)] },
    { id: 'box', label: 'Window box of flowers', tier: 3, can: (v) => v.box < 0, apply: (v) => { v.box = 0; }, region: (v) => [-houseW(v) / 2 + 5, -houseH(v) + 16, -houseW(v) / 2 + 21, -houseH(v) + 26] },
  ],
};

export const archBridge = {
  name: 'Stone bridge', w: 150, h: 44, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.range(25, 40), lamps: r.chance(0.6), rail: 'posts', planter: false }),
  box: () => [-75, -60, 75, 0],
  draw(g, v) {
    g.beginPath(); g.moveTo(-75, 0); g.lineTo(-75, -24); g.quadraticCurveTo(0, -48, 75, -24); g.lineTo(75, 0); g.lineTo(46, 0);
    g.bezierCurveTo(40, -26, -40, -26, -46, 0); g.closePath();
    g.fillStyle = wash(g, -44, 0, v.h, 22, 62, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
    for (let i = -3; i <= 3; i++) { const a = i / 3.6; line(g, a * 46 * 1.05, -24 + Math.abs(a) * 9 - 2, a * 52 * 1.1, -32 + Math.abs(a) * 10, hsl(v.h, 20, 48), 0.9); }
    if (v.rail === 'posts') for (let i = -6; i <= 6; i++) { const x = i * 11; const y = -24 - 12 * (1 - (x / 75) ** 2); rect(g, x - 1.5, y - 8, 3, 8, hsl(v.h, 20, 55), INK, 0.6); }
    else { g.beginPath(); for (let i = -6; i <= 6; i++) { const x = i * 11; const y = -32 - 12 * (1 - (x / 75) ** 2); i === -6 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    if (v.lamps) for (const x of [-60, 60]) { const y = -24 - 12 * (1 - (x / 75) ** 2); line(g, x, y, x, y - 18, INK, 1.6); circle(g, x, y - 20, 3.5, hsl(48, 90, 70), INK, 0.8); }
    if (v.planter) { rect(g, -8, -44, 16, 6, hsl(15, 50, 40), INK, 0.8); circle(g, -4, -46, 3, hsl(330, 80, 62)); circle(g, 3, -47, 3, hsl(50, 80, 62)); }
  },
  lights: (v) => (v.lamps ? [[-60, -56, 28], [60, -56, 28]] : []),
  tweaks: [
    { id: 'lamps', label: 'Lamps on the bridge', tier: 1, can: (v) => !v.lamps, apply: (v) => { v.lamps = true; }, region: () => [-66, -62, 66, -34] },
    { id: 'rail', label: 'Bridge railing changed', tier: 2, can: (v) => v.rail === 'posts', apply: (v) => { v.rail = 'bar'; }, region: () => [-68, -46, 68, -24] },
    { id: 'planter', label: 'Planter on the bridge', tier: 3, can: (v) => !v.planter, apply: (v) => { v.planter = true; }, region: () => [-10, -52, 10, -36] },
  ],
};

export const canalBoat = {
  name: 'Canal boat', w: 64, h: 26, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 140, 45, 280]), flag: r.chance(0.4), cargo: r.int(0, 2), oar: true, stripe: true }),
  draw(g, v) {
    g.beginPath(); g.moveTo(-30, -10); g.lineTo(26, -10); g.quadraticCurveTo(34, -14, 34, -20); g.quadraticCurveTo(28, -2, 18, 0); g.lineTo(-24, 0); g.quadraticCurveTo(-30, -4, -30, -10); g.closePath();
    g.fillStyle = wash(g, -20, 0, v.h, 55, 42, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    if (v.stripe) line(g, -27, -6, 28, -6, hsl(48, 80, 70), 1.6);
    for (let i = 0; i < v.cargo; i++) rect(g, -20 + i * 11, -19, 10, 9, hsl(30, 40, 55), INK, 0.8);
    if (v.oar) line(g, 4, -10, 14, 4, hsl(30, 40, 35), 2);
    if (v.flag) { line(g, -26, -10, -26, -28, INK, 1); poly(g, [-26, -28, -16, -25, -26, -22], hsl(v.h + 180, 70, 55), INK, 0.8); }
  },
  tweaks: [
    { id: 'flag', label: 'Flag on the boat', tier: 1, can: (v) => !v.flag, apply: (v) => { v.flag = true; }, region: () => [-28, -30, -14, -10] },
    { id: 'cargo', label: 'Cargo crate added', tier: 2, can: (v) => v.cargo < 2, apply: (v) => { v.cargo += 1; }, region: () => [-21, -20, 3, -9] },
    { id: 'oar', label: 'The oar is gone', tier: 3, can: (v) => v.oar, apply: (v) => { v.oar = false; }, region: () => [2, -12, 16, 5] },
    { id: 'stripe', label: 'Hull stripe missing', tier: 3, can: (v) => v.stripe, apply: (v) => { v.stripe = false; }, region: () => [-28, -9, 28, -3] },
  ],
};

export const duck = {
  name: 'Duck', w: 18, h: 14, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([45, 30, 120]), ducklings: 0 }),
  box: (v) => [-9 - v.ducklings * 10, -15, 9, 0],
  draw(g, v) {
    for (let i = 0; i < v.ducklings; i++) { const x = -14 - i * 9; ellipse(g, x, -3, 4, 3, hsl(50, 85, 65), INK, 0.7); circle(g, x - 3, -6, 2.3, hsl(50, 85, 65), INK, 0.7); }
    ellipse(g, 0, -4, 9, 5, hsl(v.h, 30, 80), INK, 0.9);
    circle(g, -6, -10, 4, hsl(v.h, 55, 35), INK, 0.9);
    poly(g, [-10, -10, -14, -9, -10, -8], hsl(30, 90, 55), INK, 0.6);
  },
  tweaks: [
    { id: 'ducklings', label: 'Ducklings follow', tier: 2, can: (v) => v.ducklings === 0, apply: (v) => { v.ducklings = 2; }, region: () => [-30, -10, -9, 0] },
  ],
};

export const mooringPost = {
  name: 'Mooring post', w: 8, h: 26, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 120]), rope: true, cap: true }),
  draw(g, v) {
    rect(g, -4, -26, 8, 26, hsl(25, 30, 35), INK, 0.9);
    for (let i = 0; i < 3; i++) rect(g, -4, -24 + i * 7, 8, 3, hsl(v.h, 70, 55));
    if (v.cap) ellipse(g, 0, -26, 5, 2, hsl(v.h, 70, 50), INK, 0.7);
    if (v.rope) { g.beginPath(); g.moveTo(4, -12); g.quadraticCurveTo(14, -2, 22, -8); g.strokeStyle = hsl(40, 40, 55); g.lineWidth = 1.4; g.stroke(); }
  },
  tweaks: [
    { id: 'cap', label: 'Post lost its cap', tier: 3, can: (v) => v.cap, apply: (v) => { v.cap = false; }, region: () => [-6, -30, 6, -22] },
  ],
};

export const canalProps = { canalHouse, archBridge, canalBoat, duck, mooringPost };
