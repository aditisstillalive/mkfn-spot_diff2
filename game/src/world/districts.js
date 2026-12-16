// District and scene data: six districts of the dusk town, four scenes each, with their composition rules
// (prop rows) and a difficulty curve that raises the count and subtlety of differences scene by scene.

/** A row places props between y0 and y1 across the panel; `tight` packs them side by side like a street. */
export const DISTRICTS = [
  {
    id: 'canal', name: 'Canal Quarter', hue: 200, blurb: 'Gabled houses lean over still water.',
    sky: { day: ['#8ec5e8', '#e9f1e4'] },
    rows: [
      { y: [300, 300], s: [1.0, 1.12], tight: true, types: [['canalHouse', 1]] },
      { y: [318, 332], s: [1.15, 1.3], count: [6, 8], types: [['lampPost', 2], ['bench', 1], ['flowerPot', 1.5], ['cat', 1], ['barrel', 1], ['crate', 0.6]] },
      { y: [364, 388], s: [1.1, 1.25], count: [3, 4], types: [['canalBoat', 3], ['duck', 2], ['mooringPost', 1]] },
      { y: [440, 446], s: [1.25, 1.3], count: [1, 1], types: [['archBridge', 1]], xBand: [0.3, 0.7] },
      { y: [400, 444], s: [1.2, 1.35], count: [2, 3], types: [['canalBoat', 2], ['duck', 2]] },
    ],
    sky_props: { count: [3, 5], y: [30, 100], types: [['bird', 2], ['kite', 1]] },
    sky_props2: { count: [2, 3], y: [60, 120], types: [['cloud', 1]] },
  },
  {
    id: 'orchard', name: 'Orchard Terraces', hue: 100, blurb: 'Hives hum between the apple rows.',
    sky: { day: ['#9fd0ee', '#f4f0d8'] },
    rows: [
      { y: [250, 258], s: [1.2, 1.35], count: [1, 1], types: [['windmill', 1]], xBand: [0.6, 0.85] },
      { y: [262, 276], s: [0.8, 0.95], count: [4, 6], types: [['roundTree', 3], ['pine', 1], ['bush', 1]], xBand: [0.02, 0.62] },
      { y: [300, 326], s: [1.05, 1.2], count: [5, 7], types: [['roundTree', 3], ['pine', 0.6], ['bush', 1], ['beehive', 1]] },
      { y: [344, 372], s: [1.25, 1.45], count: [5, 7], types: [['beehive', 2], ['fence', 1.5], ['bush', 1], ['flowerPot', 0.8], ['crate', 0.6]] },
      { y: [404, 442], s: [1.45, 1.65], count: [4, 5], types: [['hayCart', 1], ['scarecrow', 1], ['crate', 1], ['roundTree', 0.8], ['cat', 0.6], ['barrel', 0.6]] },
    ],
    sky_props: { count: [4, 6], y: [30, 150], types: [['bird', 2], ['kite', 1]] },
    sky_props2: { count: [1, 1], y: [100, 140], types: [['balloon', 1]], xBand: [0.05, 0.5] },
    sky_props3: { count: [2, 3], y: [50, 110], types: [['cloud', 1]] },
  },
  {
    id: 'market', name: 'Lantern Market', hue: 20, blurb: 'Awnings, rugs and a fortune teller.',
    sky: { day: ['#a9cfe6', '#f6e7cf'] },
    rows: [
      { y: [150, 151], s: [1.0, 1.15], count: [7, 9], types: [['flowerPot', 3], ['amphora', 1], ['cat', 0.4]] },
      { y: [244, 248], s: [1.05, 1.15], count: [4, 6], xs: [70, 138, 206, 274, 342, 410, 478, 546], types: [['banner', 1]] },
      { y: [312, 322], s: [1.3, 1.4], count: [4, 4], types: [['stall', 3], ['tent', 1]] },
      { y: [356, 384], s: [1.3, 1.5], count: [5, 6], types: [['amphora', 2], ['rugRack', 1], ['crate', 1.5], ['barrel', 1], ['lampPost', 1]] },
      { y: [404, 444], s: [1.55, 1.8], count: [5, 6], types: [['amphora', 2], ['crate', 1.5], ['barrel', 1], ['cat', 0.8], ['flowerPot', 1]] },
    ],
    sky_props: { count: [2, 2], y: [70, 118], types: [['lanternString', 1]], spread: true },
    sky_props2: { count: [2, 4], y: [24, 60], types: [['bird', 1], ['kite', 0.6]] },
    sky_props3: { count: [1, 2], y: [40, 70], types: [['cloud', 1]] },
  },
  {
    id: 'harbor', name: 'Harbour Cliffs', hue: 195, blurb: 'Sails come home under the lighthouse.',
    sky: { day: ['#86c3ea', '#eaf4f2'] },
    rows: [
      { y: [164, 168], s: [1.05, 1.1], count: [1, 1], types: [['lighthouse', 1]], xBand: [0.08, 0.18] },
      { y: [176, 178], s: [1.0, 1.1], count: [1, 2], types: [['bush', 1], ['pine', 1], ['lampPost', 1]], xBand: [0.16, 0.24] },
      { y: [236, 270], s: [0.95, 1.1], count: [3, 4], types: [['sailboat', 3], ['buoy', 1.5]], xBand: [0.34, 0.98] },
      { y: [292, 334], s: [1.2, 1.4], count: [3, 4], types: [['sailboat', 2], ['buoy', 2]], xBand: [0.3, 0.98] },
      { y: [350, 351], s: [1.2, 1.35], count: [3, 4], types: [['gull', 2], ['barrel', 1], ['crate', 1]], xBand: [0.68, 0.99] },
      { y: [396, 444], s: [1.35, 1.6], count: [5, 7], types: [['fishHut', 1], ['rock', 2], ['gull', 1.5], ['barrel', 0.6], ['crate', 0.6], ['buoy', 0.5]] },
    ],
    sky_props: { count: [4, 6], y: [30, 120], types: [['bird', 1]], xBand: [0.3, 1] },
    sky_props2: { count: [2, 3], y: [60, 150], types: [['cloud', 1]], xBand: [0.3, 1] },
    sky_props3: { count: [0, 1], y: [90, 120], types: [['balloon', 1]], xBand: [0.55, 0.9] },
  },
  {
    id: 'rooftops', name: 'Rooftop Gardens', hue: 260, blurb: 'Laundry, pigeons and a stargazer.',
    sky: { day: ['#96bde6', '#f3e6dc'] },
    rows: [
      { y: [236, 272], s: [1.2, 1.35], count: [5, 6], types: [['chimneyStack', 3], ['waterTower', 1], ['pigeonLoft', 1]] },
      { y: [266, 290], s: [1.1, 1.2], count: [2, 3], types: [['skylight', 1]], xBand: [0.1, 0.9] },
      { y: [296, 300], s: [1.1, 1.2], count: [5, 7], types: [['flowerPot', 2], ['cat', 0.6], ['bush', 1], ['barrel', 0.6], ['planterBed', 0.8]] },
      { y: [318, 340], s: [1.25, 1.4], count: [3, 4], types: [['planterBed', 1], ['deckChair', 1], ['flowerPot', 1], ['bench', 0.5]] },
      { y: [352, 372], s: [1.2, 1.3], count: [2, 2], types: [['laundry', 1], ['pigeonLoft', 0.5]] },
      { y: [400, 444], s: [1.4, 1.65], count: [5, 7], types: [['flowerPot', 1.5], ['telescope', 1], ['cat', 0.8], ['planterBed', 1.4], ['deckChair', 1], ['bush', 0.6], ['bench', 0.5]] },
    ],
    sky_props: { count: [3, 5], y: [30, 130], types: [['bird', 2], ['kite', 1]] },
    sky_props2: { count: [1, 1], y: [96, 140], types: [['balloon', 1]], xBand: [0.2, 0.8] },
    sky_props3: { count: [1, 2], y: [60, 110], types: [['cloud', 1]] },
  },
  {
    id: 'alpine', name: 'Snowbound Pass', hue: 215, blurb: 'Cable cars creak above the chalets.',
    sky: { day: ['#9ccaf0', '#eef3fa'] },
    snow: true,
    rows: [
      { y: [262, 276], s: [0.85, 0.95], count: [5, 7], types: [['pine', 3], ['chalet', 1]] },
      { y: [300, 320], s: [1.2, 1.35], count: [4, 5], types: [['chalet', 2], ['pine', 1.5]] },
      { y: [356, 390], s: [1.3, 1.5], count: [5, 6], types: [['pine', 2], ['snowman', 0.6], ['sled', 1], ['signpost', 1], ['lampPost', 1], ['woodpile', 1.2]] },
      { y: [410, 444], s: [1.6, 1.8], count: [4, 5], types: [['pine', 1.5], ['snowman', 0.6], ['sled', 1], ['woodpile', 1], ['crate', 0.6], ['cat', 0.5]] },
    ],
    sky_props: { count: [2, 2], wire: true, types: [['gondola', 1]] },
    sky_props2: { count: [2, 4], y: [24, 56], types: [['bird', 1]] },
    sky_props3: { count: [1, 2], y: [150, 190], types: [['cloud', 1]], xBand: [0.1, 0.9] },
  },
];

/** Scene conditions that raise the difficulty of later sets; each one is drawn into both panels alike. */
export const MODS = {
  fog: { label: 'Sea fog', glyph: '≋', note: 'fog banks drift over both pictures — the loupe sees through them' },
  snow: { label: 'Snowfall', glyph: '❄', note: 'snow falls across both pictures' },
  short: { label: 'Short evening', glyph: '☾', note: 'a fifth less daylight than usual' },
};
const SCENE_MODS = {
  'canal-4': ['fog'], 'orchard-4': ['short'], 'market-4': ['short'], 'harbor-3': ['fog'], 'harbor-4': ['fog', 'short'],
  'rooftops-3': ['short'], 'rooftops-4': ['fog'], 'alpine-1': ['snow'], 'alpine-2': ['snow'], 'alpine-3': ['snow', 'short'], 'alpine-4': ['snow', 'fog'],
};

const SCENE_NAMES = {
  canal: ['Lockkeeper\'s Bend', 'Gull Bridge', 'The Leaning Row', 'Last Ferry'],
  orchard: ['Hive Hill', 'Crow Field', 'Cider Lane', 'Windmill Rise'],
  market: ['Awning Row', 'Saffron Corner', 'Rug Alley', 'The Fortune Tent'],
  harbor: ['Low Tide', 'Signal Point', 'Net Menders', 'Storm Watch'],
  rooftops: ['Chimney Walk', 'Washing Day', 'Pigeon Post', 'The Stargazer'],
  alpine: ['First Snow', 'Gondola Halt', 'Chalet Square', 'The High Pass'],
};

/** Difficulty for the n-th scene of the campaign (0-based): more differences, finer tiers, smaller targets. */
export function difficultyFor(n) {
  const diffs = 6 + Math.floor((n * 8) / 23);
  return {
    diffs,
    tierMax: n < 2 ? 2 : 3,
    tierBias: Math.min(1, n / 18), // how strongly the mutator prefers subtle (tier 3) changes
    minArea: Math.max(220, 560 - n * 15),
    daylight: 50 + diffs * 11, // seconds of daylight before night falls
    hints: n < 12 ? 3 : 2,
  };
}

/** The 24 campaign scenes in play order. */
export const SCENES = DISTRICTS.flatMap((d, di) =>
  SCENE_NAMES[d.id].map((name, si) => {
    const n = di * 4 + si;
    const id = `${d.id}-${si + 1}`;
    const mods = SCENE_MODS[id] ?? [];
    const difficulty = difficultyFor(n);
    if (mods.includes('short')) difficulty.daylight = Math.round(difficulty.daylight * 0.8);
    return { id, n, district: d.id, districtIndex: di, slot: si, name, seed: 7919 * (n + 3) + 104729, difficulty, mods };
  }),
);

export const districtById = (id) => DISTRICTS.find((d) => d.id === id);
export const TOTAL_DIFFERENCES = SCENES.reduce((s, sc) => s + sc.difficulty.diffs, 0);
