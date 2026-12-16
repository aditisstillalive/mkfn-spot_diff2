// Prop registry: every drawable prop type by id, gathered from the district prop files.
import { commonProps } from './common.js';
import { canalProps } from './canal.js';
import { marketProps } from './market.js';
import { orchardProps } from './orchard.js';
import { harborProps } from './harbor.js';
import { rooftopProps } from './rooftops.js';
import { alpineProps } from './alpine.js';
import { skywardProps } from './skyward.js';

export const PROPS = { ...commonProps, ...canalProps, ...marketProps, ...orchardProps, ...harborProps, ...rooftopProps, ...alpineProps, ...skywardProps };

/** The local bounding box [x0, y0, x1, y1] of a prop variant (before scale and position). */
export function propBox(type, v) {
  const p = PROPS[type];
  return p.box ? p.box(v) : [-p.w / 2, -p.h, p.w / 2, 0];
}

/** Count of distinct prop types and of their hand-made detail tweaks, for the title screen's catalogue line. */
export function catalogueSize() {
  const types = Object.keys(PROPS).length;
  const tweaks = Object.values(PROPS).reduce((n, p) => n + p.tweaks.length, 0);
  return { types, tweaks };
}
