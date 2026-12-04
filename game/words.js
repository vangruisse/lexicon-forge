// LEXICON FORGE — word data.
// Every fusion is a pair of tiles that combine into one real compound word.
// Keys are "A+B" in alphabetical order so a fusion works either way round.
export const ROUNDS = [
  {
    name: 'ROUND 1 · NATURE',
    theme: 'Nature',
    tiles: ['SUN', 'FLOWER', 'RAIN', 'BOW', 'BUTTER', 'FLY', 'SEA', 'SHELL', 'MOON', 'LIGHT', 'STAR', 'FISH'],
    masters: ['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'SEASHELL', 'MOONLIGHT'],
    fusions: {
      'FLOWER+SUN': 'SUNFLOWER',
      'BOW+RAIN': 'RAINBOW',
      'BUTTER+FLY': 'BUTTERFLY',
      'SEA+SHELL': 'SEASHELL',
      'LIGHT+MOON': 'MOONLIGHT',
      'FISH+STAR': 'STARFISH',
      'LIGHT+SUN': 'SUNLIGHT',
    },
  },
  {
    name: 'ROUND 2 · HOME & TOWN',
    theme: 'Home & Town',
    tiles: ['BOOK', 'WORM', 'KEY', 'BOARD', 'TOOTH', 'BRUSH', 'CUP', 'CAKE', 'BED', 'ROOM', 'DOOR', 'BELL'],
    masters: ['BOOKWORM', 'KEYBOARD', 'TOOTHBRUSH', 'BEDROOM', 'DOORBELL'],
    fusions: {
      'BOOK+WORM': 'BOOKWORM',
      'BOARD+KEY': 'KEYBOARD',
      'BRUSH+TOOTH': 'TOOTHBRUSH',
      'CAKE+CUP': 'CUPCAKE',
      'BED+ROOM': 'BEDROOM',
      'BELL+DOOR': 'DOORBELL',
      'CAKE+PAN': 'PANCAKE',
      'BOOK+SHOP': 'BOOKSHOP',
    },
    extraTiles: ['PAN', 'SHOP'],
  },
  {
    name: 'ROUND 3 · SKY & SPACE',
    theme: 'Sky & Space',
    tiles: ['STAR', 'SHIP', 'SUN', 'SHINE', 'MOON', 'WALK', 'SPACE', 'CRAFT', 'AIR', 'PORT', 'LIGHT', 'HOUSE'],
    masters: ['STARSHIP', 'SUNSHINE', 'MOONWALK', 'SPACECRAFT', 'LIGHTHOUSE'],
    fusions: {
      'SHIP+STAR': 'STARSHIP',
      'SHINE+SUN': 'SUNSHINE',
      'MOON+WALK': 'MOONWALK',
      'CRAFT+SPACE': 'SPACECRAFT',
      'AIR+PORT': 'AIRPORT',
      'HOUSE+LIGHT': 'LIGHTHOUSE',
      'LIGHT+STAR': 'STARLIGHT',
      'BALL+FIRE': 'FIREBALL',
    },
    extraTiles: ['FIRE', 'BALL'],
  },
];

// Total compounds across all rounds (for the atlas / discovery count).
export function totalFusions() {
  return ROUNDS.reduce((n, r) => n + Object.keys(r.fusions).length, 0);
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
  [400, 'JOURNEYMAN SMITH'],
  [900, 'WORDSMITH'],
  [1500, 'LEXICON MASTER'],
];

export function rankFor(score) {
  let title = RANK_TITLES[0][1];
  for (const [min, t] of RANK_TITLES) if (score >= min) title = t;
  return title;
}
