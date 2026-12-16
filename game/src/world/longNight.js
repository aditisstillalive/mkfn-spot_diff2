// Long Night: the endless mode. Street after street from any district, each newly seeded and a little harder,
// with a third of the daylight you save carried into the next street. It ends when night falls.
import { createRng, hashSeed } from '../core/rng.js';
import { DISTRICTS, difficultyFor } from './districts.js';

const STREET_NAMES = ['Wick Lane', 'Ember Row', 'Tallow Court', 'Moth Walk', 'Lampblack Yard', 'Glimmer Steps', 'Owl Street', 'Cinder Close', 'Halo Square', 'Taper Way', 'Dimlight Mews', 'Starling End'];

/** The scene definition for street `k` (1-based) of a Long Night run started from `runSeed`. */
export function longNightScene(k, carry, runSeed) {
  const rng = createRng(hashSeed(runSeed, k));
  const district = DISTRICTS[(k - 1 + (runSeed % DISTRICTS.length)) % DISTRICTS.length];
  const difficulty = difficultyFor(Math.min(23, 8 + k * 2));
  difficulty.daylight = Math.round(difficulty.daylight * 0.85 + carry);
  const mods = [];
  if (k >= 3 && rng.chance(0.35)) mods.push(district.snow ? 'snow' : 'fog');
  return {
    id: `night-${k}`, n: -1, district: district.id, districtIndex: -1, slot: k - 1,
    name: rng.pick(STREET_NAMES), seed: hashSeed(runSeed, `street${k}`) % 1000000007, difficulty, mods,
    longNight: { street: k, runSeed, carry },
  };
}

/** Daylight carried into the next street: a third of what was left, at most forty seconds. */
export const carryFrom = (daylightLeftSeconds) => Math.min(40, Math.round(daylightLeftSeconds / 3));
