// Find marks and effects drawn over the panels: the lit-lantern ring on each find, sparks, the red miss cross,
// and the lantern-beam hint that narrows onto a difference. All drawn in scene coordinates.
import { lanternIcon } from '../ui/theme.js';

const easeOutBack = (t) => { const c = 1.9; const u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const clamp01 = (t) => Math.min(1, Math.max(0, t));

/** The lit-lantern ring on a found difference; `age` is seconds since it was found (Infinity = settled). */
export function drawFoundMark(g, d, order, age, hour) {
  const t = clamp01(age / 0.45);
  const k = easeOutBack(t);
  const rx = d.rx * (0.6 + 0.4 * k), ry = d.ry * (0.6 + 0.4 * k);
  // the lantern's own light pooled on the spot: brighter as night falls
  const glowA = 0.18 + 0.5 * hour;
  const rg = g.createRadialGradient(d.cx, d.cy, 2, d.cx, d.cy, Math.max(rx, ry) * 1.25);
  rg.addColorStop(0, `rgba(255,214,120,${glowA})`);
  rg.addColorStop(1, 'rgba(255,170,60,0)');
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = rg;
  g.beginPath(); g.ellipse(d.cx, d.cy, rx * 1.25, ry * 1.25, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  // ring: dark under-stroke then gold, swept on over the first 0.35 s
  const sweep = Math.PI * 2 * clamp01(age / 0.35);
  g.save();
  g.lineCap = 'round';
  g.beginPath(); g.ellipse(d.cx, d.cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + sweep);
  g.strokeStyle = 'rgba(40,20,10,0.65)'; g.lineWidth = 5.5; g.stroke();
  g.beginPath(); g.ellipse(d.cx, d.cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + sweep);
  g.strokeStyle = '#ffcf5c'; g.lineWidth = 3; g.stroke();
  g.restore();
  // lantern tag with the find number, hung at the top of the ring
  if (t > 0.3) {
    const ty = d.cy - ry - 2;
    lanternIcon(g, d.cx, ty - 6, 15, true, 0.6 + hour * 0.4);
    g.save();
    g.font = 'bold 10px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(20,14,30,0.85)';
    g.beginPath(); g.arc(d.cx + 10, ty - 10, 6.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffe2a0';
    g.fillText(String(order), d.cx + 10, ty - 9.5);
    g.restore();
  }
  // sparks for the first second
  if (age < 1) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + d.id;
      const r = Math.max(rx, ry) * (0.9 + age * 1.6);
      const x = d.cx + Math.cos(a) * r, y = d.cy + Math.sin(a) * r * (ry / rx) + age * age * 30;
      g.fillStyle = `rgba(255,${200 + (i % 3) * 18},120,${1 - age})`;
      g.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
    g.restore();
  }
}

/** A difference revealed after nightfall: a dashed red ring, so the player sees what they missed. */
export function drawMissedMark(g, d) {
  g.save();
  g.setLineDash([5, 4]);
  g.beginPath(); g.ellipse(d.cx, d.cy, d.rx, d.ry, 0, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(20,10,20,0.7)'; g.lineWidth = 4.5; g.stroke();
  g.strokeStyle = '#ff6b7d'; g.lineWidth = 2.4; g.stroke();
  g.restore();
}

/** A wrong click: a red cross and the daylight it cost, fading over 0.9 s. */
export function drawMissMark(g, m, age, cost) {
  if (age > 0.9) return;
  const a = 1 - age / 0.9;
  const s = 9 + age * 6;
  g.save();
  g.globalAlpha = a;
  g.lineCap = 'round';
  for (const [w, c] of [[6, 'rgba(30,10,20,0.8)'], [3, '#ff5a6e']]) {
    g.beginPath(); g.moveTo(m.x - s, m.y - s); g.lineTo(m.x + s, m.y + s); g.moveTo(m.x + s, m.y - s); g.lineTo(m.x - s, m.y + s);
    g.strokeStyle = c; g.lineWidth = w; g.stroke();
  }
  g.font = 'bold 14px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#ffd0d6';
  g.fillText(`−${cost}s`, m.x, m.y - 16 - age * 22);
  g.restore();
}

/** The lantern beam: the panel dims except a circle closing in on the hinted difference. */
export function drawHintBeam(g, d, age, w, h, time) {
  const t = clamp01(age / 1.3);
  const ease = 1 - Math.pow(1 - t, 3);
  const r = 230 - (230 - (Math.max(d.rx, d.ry) + 30)) * ease;
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.arc(d.cx, d.cy, r, 0, Math.PI * 2, true);
  g.fillStyle = 'rgba(8,8,26,0.42)';
  g.fill('evenodd');
  const rg = g.createRadialGradient(d.cx, d.cy, r * 0.6, d.cx, d.cy, r);
  rg.addColorStop(0, 'rgba(255,220,140,0)');
  rg.addColorStop(1, 'rgba(255,220,140,0.28)');
  g.fillStyle = rg;
  g.beginPath(); g.arc(d.cx, d.cy, r, 0, Math.PI * 2); g.fill();
  g.setLineDash([8, 6]);
  g.lineDashOffset = -time * 30;
  g.strokeStyle = 'rgba(255,214,120,0.95)';
  g.lineWidth = 2.2;
  g.beginPath(); g.arc(d.cx, d.cy, r, 0, Math.PI * 2); g.stroke();
  g.restore();
}
