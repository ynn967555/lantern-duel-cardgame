// cards.js — the four suits and every card in Lantern Duel.
export const SUITS = {
  ember: { icon: "◆", label: "Ember", role: "damage" },
  tide:  { icon: "●", label: "Tide",  role: "shield" },
  leaf:  { icon: "▲", label: "Leaf",  role: "heal" },
  star:  { icon: "★", label: "Star",  role: "draw" },
};

// kind: hit = damage foe, guard = gain shield, mend = heal self,
//       draw = draw cards, spark = gain energy this turn.
export const CARD_POOL = [
  { id: "ember-spark",  suit: "ember", name: "Ember Spark",  cost: 1, kind: "hit",   amount: 4,  text: "Deal 4 damage." },
  { id: "ember-lance",  suit: "ember", name: "Ember Lance",  cost: 2, kind: "hit",   amount: 8,  text: "Deal 8 damage." },
  { id: "ember-comet",  suit: "ember", name: "Ember Comet",  cost: 3, kind: "hit",   amount: 13, text: "Deal 13 damage." },
  { id: "tide-veil",    suit: "tide",  name: "Tide Veil",    cost: 1, kind: "guard", amount: 5,  text: "Gain 5 shield." },
  { id: "tide-wall",    suit: "tide",  name: "Tide Wall",    cost: 2, kind: "guard", amount: 10, text: "Gain 10 shield." },
  { id: "tide-mirror",  suit: "tide",  name: "Tide Mirror",  cost: 2, kind: "mirror", amount: 6, text: "Gain 6 shield, deal 3." },
  { id: "leaf-dew",     suit: "leaf",  name: "Leaf Dew",     cost: 1, kind: "mend",  amount: 4,  text: "Heal 4 lantern light." },
  { id: "leaf-bloom",   suit: "leaf",  name: "Leaf Bloom",   cost: 2, kind: "mend",  amount: 8,  text: "Heal 8 lantern light." },
  { id: "leaf-thorn",   suit: "leaf",  name: "Leaf Thorn",   cost: 1, kind: "hit",   amount: 3,  text: "Deal 3, heal 2.", bonus: 2 },
  { id: "star-glimpse", suit: "star",  name: "Star Glimpse", cost: 1, kind: "draw",  amount: 2,  text: "Draw 2 cards." },
  { id: "star-surge",   suit: "star",  name: "Star Surge",   cost: 0, kind: "spark", amount: 1,  text: "Gain 1 spark ✦." },
  { id: "star-fall",    suit: "star",  name: "Starfall",     cost: 2, kind: "hit",   amount: 6,  text: "Deal 6, draw 1.", bonus: 1 },
];

let uid = 0;
export function makeCard(template) {
  return { ...template, uid: ++uid };
}

export function buildDeck(rng) {
  const deck = [];
  for (const template of CARD_POOL) {
    deck.push(makeCard(template), makeCard(template));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
