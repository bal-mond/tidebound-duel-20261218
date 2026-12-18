// cards.js — the Tidebound Duel card pool: four tide suits told apart by
// colour AND shape, each suit with its own on-play gift.
export const SUITS = {
  wave:  { label: 'Wave',  colour: '#1e9be0', deep: '#0b4f7c', gift: 'Surge: +2 power if your last card was Wave' },
  shell: { label: 'Shell', colour: '#f27bb5', deep: '#8c2f5e', gift: 'Mend: heal your hero 2' },
  coral: { label: 'Coral', colour: '#ff7a3c', deep: '#8f3410', gift: 'Grow: +1/+1 to every ally' },
  moon:  { label: 'Moon',  colour: '#9b7bff', deep: '#46308f', gift: 'Dream: draw a card' },
};

// SVG suit glyphs (paths drawn for this game, no emoji, no external art).
export function suitGlyph(suit, size = 34) {
  const c = SUITS[suit].colour;
  const paths = {
    wave: `<path d="M4 26 Q14 10 24 22 T44 22" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M4 38 Q14 24 24 34 T44 34" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`,
    shell: `<path d="M24 42 L6 24 A20 20 0 0 1 42 24 Z" fill="${c}"/><path d="M24 42 L14 14 M24 42 L24 10 M24 42 L34 14" stroke="#fff" stroke-width="3" opacity=".7"/>`,
    coral: `<path d="M24 44 V22 M24 30 L12 18 M24 26 L36 14 M12 18 V10 M36 14 V6 M24 22 V8" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="12" cy="8" r="5" fill="${c}"/><circle cx="36" cy="5" r="5" fill="${c}"/><circle cx="24" cy="6" r="5" fill="${c}"/>`,
    moon: `<path d="M34 6 A19 19 0 1 0 34 42 A15 15 0 1 1 34 6Z" fill="#ffd94d"/><circle cx="38" cy="12" r="3" fill="${c}"/><circle cx="42" cy="24" r="2.4" fill="${c}"/>`,
  };
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-label="${SUITS[suit].label}">${paths[suit]}</svg>`;
}

// [name, suit, cost(pearls), power, health, flavour]
const POOL = [
  ['Foam Sprite', 'wave', 1, 2, 1, 'Quick as spindrift.'],
  ['Tide Runner', 'wave', 2, 3, 2, 'Rides the seventh wave.'],
  ['Breaker', 'wave', 3, 4, 3, 'The reef remembers.'],
  ['Maelstrom', 'wave', 5, 7, 5, 'Everything circles down.'],
  ['Pearl Warden', 'shell', 1, 1, 3, 'Guards the quiet beds.'],
  ['Nautilus Knight', 'shell', 3, 3, 5, 'Older than kings.'],
  ['Conch Herald', 'shell', 2, 2, 3, 'Its call mends sails.'],
  ['Abyssal Clam', 'shell', 4, 3, 8, 'It simply will not open.'],
  ['Ember Polyp', 'coral', 1, 2, 2, 'A spark that builds cities.'],
  ['Staghorn Stag', 'coral', 3, 4, 4, 'Antlers of living stone.'],
  ['Reef Gardener', 'coral', 2, 2, 4, 'Prunes, feeds, grows.'],
  ['Living Bastion', 'coral', 6, 6, 9, 'The wall that breathes.'],
  ['Moon Jelly', 'moon', 2, 3, 2, 'Dreams drift upward.'],
  ['Eclipse Eel', 'moon', 3, 5, 3, 'Strikes unseen.'],
  ['Starfall Moth', 'moon', 1, 1, 1, 'It knows tomorrow.'],
  ['Tide Oracle', 'moon', 4, 4, 6, 'Reads the current.'],
];

let nextId = 1;
export function makeCard([name, suit, cost, power, health, flavour]) {
  return { id: nextId++, name, suit, cost, power, health, maxHealth: health, flavour, ready: false, shield: 0 };
}
export function buildDeck(rng) {
  const deck = [];
  for (const def of POOL) { deck.push(makeCard(def)); deck.push(makeCard(def)); }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export function cardByName(name) {
  return makeCard(POOL.find((p) => p[0] === name));
}
