// UI theme: screen size, panel layout, fonts, colours and the small drawing widgets every screen shares.
import { rrectPath } from '../art/paint.js';
import { SW, SH } from '../art/backdrops.js';

export const W = 1280;
export const H = 800;
export const PANELS = { left: { x: 20, y: 76 }, right: { x: 652, y: 76 }, w: SW, h: SH };

export const C = {
  night: '#141733',
  ink: '#1d1a33',
  paper: '#f6ecd8',
  paperDim: '#d9ccb2',
  gold: '#ffc861',
  ember: '#ff8a4c',
  lamp: '#ffe2a0',
  rose: '#ff6b7d',
  teal: '#6fd6c4',
  mute: '#9a93b8',
};

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Segoe UI", system-ui, -apple-system, Helvetica, Arial, sans-serif';

export function text(g, str, x, y, { size = 16, font = SANS, weight = '', color = C.paper, align = 'left', base = 'alphabetic', shadow = false, alpha = 1, spacing = 0 } = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = `${weight} ${size}px ${font}`.trim();
  g.textAlign = align;
  g.textBaseline = base;
  if (spacing) g.letterSpacing = `${spacing}px`;
  if (shadow) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(str, x + 1.5, y + 2); }
  g.fillStyle = color;
  g.fillText(str, x, y);
  g.restore();
}

/** A small spaced-capitals card heading, gold by default. */
export const heading = (g, str, x, y, color = C.gold) => text(g, str, x, y, { size: 13, weight: '700', color, spacing: 2 });

export function measure(g, str, size = 16, font = SANS, weight = '') {
  g.save();
  g.font = `${weight} ${size}px ${font}`.trim();
  const w = g.measureText(str).width;
  g.restore();
  return w;
}

/** Fills the whole canvas with the night-blue page gradient behind every screen. */
export function nightPage(g, top = '#22224f', bottom = '#0e0f27') {
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, top);
  bg.addColorStop(1, bottom);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
}

/** A dusk-paper card: translucent night glass with a thin gold rule. */
export function card(g, x, y, w, h, { r = 12, fill = 'rgba(20,22,52,0.86)', line = 'rgba(255,200,97,0.35)' } = {}) {
  rrectPath(g, x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = line;
  g.lineWidth = 1.2;
  g.stroke();
}

/** A button: returns its hit rectangle so screens can register it. */
export function button(g, b, { hot = false, primary = false, disabled = false } = {}) {
  const { x, y, w, h, label, sub } = b;
  rrectPath(g, x, y, w, h, h / 2.6);
  const grad = g.createLinearGradient(0, y, 0, y + h);
  if (primary) { grad.addColorStop(0, hot ? '#ffd98a' : '#ffc861'); grad.addColorStop(1, hot ? '#ff9c58' : '#f08a3e'); }
  else { grad.addColorStop(0, hot ? 'rgba(70,72,130,0.95)' : 'rgba(44,46,94,0.92)'); grad.addColorStop(1, hot ? 'rgba(52,52,104,0.95)' : 'rgba(30,32,70,0.92)'); }
  g.fillStyle = grad;
  g.globalAlpha = disabled ? 0.45 : 1;
  g.fill();
  g.strokeStyle = primary ? 'rgba(80,30,10,0.6)' : 'rgba(255,200,97,0.45)';
  g.lineWidth = 1.4;
  g.stroke();
  const col = primary ? '#2a1606' : C.paper;
  text(g, label, x + w / 2, y + h / 2 + (sub ? -3 : 1), { size: Math.min(20, h * 0.42), weight: '600', align: 'center', base: 'middle', color: col });
  if (sub) text(g, sub, x + w / 2, y + h / 2 + 13, { size: 11, align: 'center', base: 'middle', color: primary ? 'rgba(42,22,6,0.75)' : C.mute });
  g.globalAlpha = 1;
}

export const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** A small lantern icon (lit or dark) used for the remaining-differences counter and hints. */
export function lanternIcon(g, x, y, size, lit, glow = 1) {
  const s = size / 20;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (lit && glow > 0) {
    const rg = g.createRadialGradient(0, 0, 1, 0, 0, 20);
    rg.addColorStop(0, `rgba(255,214,120,${0.75 * glow})`);
    rg.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = rg;
    g.fillRect(-20, -20, 40, 40);
  }
  g.fillStyle = lit ? '#3a2410' : '#2a2a44';
  g.fillRect(-1.2, -13, 2.4, 3);
  g.beginPath(); g.moveTo(-6, -9); g.lineTo(6, -9); g.lineTo(4, -12); g.lineTo(-4, -12); g.closePath(); g.fill();
  rrectPath(g, -6, -9, 12, 16, 3);
  g.fillStyle = lit ? '#ffd57a' : '#4a4a6e';
  g.fill();
  g.strokeStyle = lit ? '#7a4612' : '#6c6a92';
  g.lineWidth = 1.4;
  g.stroke();
  g.beginPath(); g.moveTo(-6, 7); g.lineTo(6, 7); g.lineTo(4, 10); g.lineTo(-4, 10); g.closePath();
  g.fillStyle = lit ? '#3a2410' : '#2a2a44';
  g.fill();
  if (lit) { g.beginPath(); g.ellipse(0, -1, 2.4, 4, 0, 0, Math.PI * 2); g.fillStyle = '#fff6d8'; g.fill(); }
  g.restore();
}

export function star(g, x, y, r, filled) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = filled ? C.gold : 'rgba(255,255,255,0.12)';
  g.fill();
  g.strokeStyle = filled ? '#8a4a10' : 'rgba(255,200,97,0.4)';
  g.lineWidth = 1.2;
  g.stroke();
}

export const fmtTime = (s) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
