// Difference kinds: the catalogue of ways the copy can differ from the original, with fairness rules per prop.

export const KINDS = {
  detail: { label: 'Detail', glyph: '✎', hue: 45 },
  missing: { label: 'Missing', glyph: '−', hue: 0 },
  added: { label: 'Added', glyph: '+', hue: 140 },
  recolor: { label: 'Recolour', glyph: '◐', hue: 290 },
  resize: { label: 'Resized', glyph: '⤢', hue: 200 },
  turned: { label: 'Turned', glyph: '⇄', hue: 25 },
  moved: { label: 'Moved', glyph: '→', hue: 170 },
};
export const KIND_IDS = Object.keys(KINDS);

// Props whose colour key is too grey or too natural for a hue swap to read fairly.
export const NO_RECOLOR = new Set(['lampPost', 'gull', 'bird', 'rock', 'cat', 'fence', 'roundTree', 'pine', 'bush', 'chimneyStack', 'beehive', 'barrel', 'crate', 'cloud', 'woodpile', 'skylight', 'snowman']);
// Props too large or too structural to vanish outright.
export const NO_MISSING = new Set(['lighthouse', 'windmill', 'archBridge', 'laundry', 'lanternString', 'canalHouse', 'stall']);
// Props small enough to be nudged along the ground or the sky.
export const MOVABLE = new Set(['bird', 'kite', 'duck', 'gull', 'cat', 'flowerPot', 'buoy', 'sled', 'amphora', 'beehive', 'crate', 'barrel', 'gondola', 'cloud', 'balloon', 'deckChair']);
// Props that can be resized without breaking the picture (only modestly: see the mutator's resize factors).
export const RESIZABLE = new Set(['roundTree', 'pine', 'bush', 'flowerPot', 'amphora', 'beehive', 'buoy', 'rock', 'kite', 'snowman', 'barrel', 'sailboat', 'waterTower', 'balloon', 'cloud']);

/** Recolour shift: far enough around the wheel to be fair, varied so it is not always complementary. */
export const recolorShift = (rng) => rng.pick([120, 150, 180, 210, 240]);
