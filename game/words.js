// LEXICON FORGE — word data (v2: 72 fusions).
// Every fusion is a pair of tiles that combine into one real compound word.
// Keys are "A+B" in alphabetical order so a fusion works either way round.
// All 72 results were checked against a 370k-word English dictionary
// (dwyl/english-words words_alpha.txt): every result is a real word.
// Four fusions are CHAINS: one ingredient is itself a forged compound —
//   SUNBURN + PROOF = SUNBURNPROOF
//   BUTTERFLY + FISH = BUTTERFLYFISH
//   RAINBOW + WEED = RAINBOWWEED
//   LIGHTHOUSE + MAN = LIGHTHOUSEMAN
// Four near-misses were rejected by the dictionary check and replaced:
//   TREEHOUSE -> TREETOP, KEYCHAIN -> BOARDWALK,
//   LIGHTYEAR -> SPACEWALK, STORMCLOUD -> SNOWSTORM.
export const ROUNDS = [
  {
    name: 'ROUND 1 · NATURE',
    theme: 'Nature',
    tiles: ['SUN', 'FLOWER', 'RAIN', 'BOW', 'BUTTER', 'FLY', 'SEA', 'SHELL', 'MOON', 'LIGHT', 'STAR', 'FISH', 'SNOW', 'BALL', 'FIRE', 'WORK', 'BIRD', 'HOUSE', 'TREE', 'TOP', 'SET', 'RISE', 'BURN', 'PROOF', 'WEED', 'SHINE', 'BEAM', 'FOOD', 'DROP', 'WATER', 'FALL'],
    masters: ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'SEASHELL', 'MOONLIGHT'],
    fusions: {
      'FLOWER+SUN': 'SUNFLOWER',
      'BOW+RAIN': 'RAINBOW',
      'BUTTER+FLY': 'BUTTERFLY',
      'SEA+SHELL': 'SEASHELL',
      'LIGHT+MOON': 'MOONLIGHT',
      'FISH+STAR': 'STARFISH',
      'LIGHT+SUN': 'SUNLIGHT',
      'BALL+SNOW': 'SNOWBALL',
      'FIRE+FLY': 'FIREFLY',
      'FIRE+WORK': 'FIREWORK',
      'BIRD+HOUSE': 'BIRDHOUSE',
      'TOP+TREE': 'TREETOP',
      'SET+SUN': 'SUNSET',
      'RISE+SUN': 'SUNRISE',
      'BURN+SUN': 'SUNBURN',
      'PROOF+SUNBURN': 'SUNBURNPROOF',
      'BUTTERFLY+FISH': 'BUTTERFLYFISH',
      'RAINBOW+WEED': 'RAINBOWWEED',
      'MOON+SHINE': 'MOONSHINE',
      'BEAM+MOON': 'MOONBEAM',
      'FOOD+SEA': 'SEAFOOD',
      'FISH+SHELL': 'SHELLFISH',
      'DROP+RAIN': 'RAINDROP',
      'FALL+WATER': 'WATERFALL',
    },
  },
  {
    name: 'ROUND 2 · HOME & TOWN',
    theme: 'Home & Town',
    tiles: ['BOOK', 'WORM', 'KEY', 'BOARD', 'TOOTH', 'BRUSH', 'BED', 'ROOM', 'DOOR', 'BELL', 'CUP', 'CAKE', 'PAN', 'SHOP', 'MARK', 'CASE', 'SHELF', 'STORE', 'PASTE', 'TIME', 'SHEET', 'STEP', 'WAY', 'KNOB', 'MAT', 'STONE', 'WALK', 'MATE'],
    masters: ['BOOKWORM', 'KEYBOARD', 'TOOTHBRUSH', 'BEDROOM', 'DOORBELL'],
    fusions: {
      'BOOK+WORM': 'BOOKWORM',
      'BOARD+KEY': 'KEYBOARD',
      'BRUSH+TOOTH': 'TOOTHBRUSH',
      'BED+ROOM': 'BEDROOM',
      'BELL+DOOR': 'DOORBELL',
      'CAKE+CUP': 'CUPCAKE',
      'CAKE+PAN': 'PANCAKE',
      'BOOK+SHOP': 'BOOKSHOP',
      'BOOK+MARK': 'BOOKMARK',
      'BOOK+CASE': 'BOOKCASE',
      'BOOK+SHELF': 'BOOKSHELF',
      'BOOK+STORE': 'BOOKSTORE',
      'PASTE+TOOTH': 'TOOTHPASTE',
      'BED+TIME': 'BEDTIME',
      'BED+SHEET': 'BEDSHEET',
      'DOOR+STEP': 'DOORSTEP',
      'DOOR+WAY': 'DOORWAY',
      'DOOR+KNOB': 'DOORKNOB',
      'DOOR+MAT': 'DOORMAT',
      'BOARD+CUP': 'CUPBOARD',
      'KEY+STONE': 'KEYSTONE',
      'CAKE+WALK': 'CAKEWALK',
      'MATE+ROOM': 'ROOMMATE',
      'BOARD+WALK': 'BOARDWALK',
    },
  },
  {
    name: 'ROUND 3 · SKY & SPACE',
    theme: 'Sky & Space',
    tiles: ['STAR', 'SHIP', 'SUN', 'SHINE', 'MOON', 'WALK', 'SPACE', 'CRAFT', 'LIGHT', 'HOUSE', 'AIR', 'PORT', 'FIRE', 'BALL', 'SKY', 'LINE', 'SCRAPER', 'WEIGHT', 'SUIT', 'MAN', 'PLANE', 'FIELD', 'BEAM', 'DUST', 'WORK'],
    masters: ['STARSHIP', 'SUNSHINE', 'MOONWALK', 'SPACECRAFT', 'LIGHTHOUSE'],
    fusions: {
      'SHIP+STAR': 'STARSHIP',
      'SHINE+SUN': 'SUNSHINE',
      'MOON+WALK': 'MOONWALK',
      'CRAFT+SPACE': 'SPACECRAFT',
      'HOUSE+LIGHT': 'LIGHTHOUSE',
      'AIR+PORT': 'AIRPORT',
      'LIGHT+STAR': 'STARLIGHT',
      'BALL+FIRE': 'FIREBALL',
      'LINE+SKY': 'SKYLINE',
      'LIGHT+SKY': 'SKYLIGHT',
      'SCRAPER+SKY': 'SKYSCRAPER',
      'LIGHT+WEIGHT': 'LIGHTWEIGHT',
      'SHIP+SPACE': 'SPACESHIP',
      'SPACE+SUIT': 'SPACESUIT',
      'MAN+SPACE': 'SPACEMAN',
      'PORT+SPACE': 'SPACEPORT',
      'AIR+PLANE': 'AIRPLANE',
      'AIR+LINE': 'AIRLINE',
      'AIR+FIELD': 'AIRFIELD',
      'DUST+STAR': 'STARDUST',
      'SPACE+WALK': 'SPACEWALK',
      'AIR+SHIP': 'AIRSHIP',
      'FIRE+WORK': 'FIREWORK',
      'LIGHTHOUSE+MAN': 'LIGHTHOUSEMAN',
    },
  },
];

// Total compounds across all rounds (for the atlas / discovery count).
export function totalFusions() {
  return ROUNDS.reduce((n, r) => n + Object.keys(r.fusions).length, 0);
}

// Every fusion result, as a Set — used to spot chained fusions
// (a fusion whose ingredient is itself a forged compound).
export function allResults() {
  const out = new Set();
  for (const r of ROUNDS) for (const v of Object.values(r.fusions)) out.add(v);
  return out;
}

// Look up a fusion: returns the compound word or null.
export function fuse(a, b) {
  const key = [a, b].sort().join('+');
  for (const r of ROUNDS) {
    if (r.fusions[key]) return r.fusions[key];
  }
  return null;
}

// All fusions of one round, as [a, b, result] triples.
export function roundFusions(round) {
  return Object.entries(round.fusions).map(([k, v]) => [...k.split('+'), v]);
}

export const RANK_TITLES = [
  [0, 'APPRENTICE'],
  [800, 'JOURNEYMAN SMITH'],
  [2000, 'WORDSMITH'],
  [4000, 'LEXICON MASTER'],
];

export function rankFor(score) {
  let title = RANK_TITLES[0][1];
  for (const [min, t] of RANK_TITLES) if (score >= min) title = t;
  return title;
}
