// Card catalogue for Emberfall Duels: four suits told apart by colour and shape,
// every card readable at thumbnail size from its cost, value and suit mark.

export const SUITS = {
  ember: { name: "Ember", mark: "▲", colour: "#ff7a2f", combo: "Combo: +4 damage" },
  tide: { name: "Tide", mark: "●", colour: "#35b6ff", combo: "Combo: +5 shield" },
  thorn: { name: "Thorn", mark: "◆", colour: "#62d96b", combo: "Combo: +3 poison" },
  star: { name: "Star", mark: "★", colour: "#ffd23f", combo: "Combo: +1 energy, heal 2" },
};

// dmg hits the Warden, block shields you, poison ticks each Warden turn,
// heal restores you, draw pulls cards, energy refills this turn only.
export const CARD_TYPES = [
  { id: "spark-lance", name: "Spark Lance", suit: "ember", cost: 1, value: 6, dmg: 6, text: "Deal 6 damage.", art: "lance" },
  { id: "cinder-burst", name: "Cinder Burst", suit: "ember", cost: 2, value: 11, dmg: 11, text: "Deal 11 damage.", art: "burst" },
  { id: "pyre-choir", name: "Pyre Choir", suit: "ember", cost: 3, value: 17, dmg: 17, text: "Deal 17 damage. The choir sings once.", art: "pyre" },
  { id: "ember-feint", name: "Ember Feint", suit: "ember", cost: 1, value: 4, dmg: 4, draw: 1, text: "Deal 4 damage. Draw 1.", art: "feint" },
  { id: "tide-wall", name: "Tide Wall", suit: "tide", cost: 1, value: 8, block: 8, text: "Gain 8 shield.", art: "wall" },
  { id: "deep-current", name: "Deep Current", suit: "tide", cost: 2, value: 13, block: 13, draw: 1, text: "Gain 13 shield. Draw 1.", art: "current" },
  { id: "mist-step", name: "Mist Step", suit: "tide", cost: 0, value: 3, block: 3, draw: 1, text: "Gain 3 shield. Draw 1.", art: "mist" },
  { id: "undertow", name: "Undertow", suit: "tide", cost: 2, value: 7, dmg: 7, block: 7, text: "Deal 7 damage. Gain 7 shield.", art: "tow" },
  { id: "thorn-seed", name: "Thorn Seed", suit: "thorn", cost: 1, value: 3, poison: 3, text: "Apply 3 poison.", art: "seed" },
  { id: "briar-crown", name: "Briar Crown", suit: "thorn", cost: 2, value: 5, poison: 5, dmg: 3, text: "Deal 3 damage. Apply 5 poison.", art: "crown" },
  { id: "root-snare", name: "Root Snare", suit: "thorn", cost: 1, value: 2, poison: 2, block: 5, text: "Gain 5 shield. Apply 2 poison.", art: "snare" },
  { id: "wild-bloom", name: "Wild Bloom", suit: "thorn", cost: 2, value: 6, heal: 6, poison: 2, text: "Heal 6. Apply 2 poison.", art: "bloom" },
  { id: "star-spark", name: "Star Spark", suit: "star", cost: 0, value: 1, energy: 1, text: "Gain 1 energy.", art: "spark" },
  { id: "dawn-prayer", name: "Dawn Prayer", suit: "star", cost: 1, value: 7, heal: 7, text: "Heal 7.", art: "dawn" },
  { id: "comet-rite", name: "Comet Rite", suit: "star", cost: 2, value: 9, dmg: 9, heal: 4, text: "Deal 9 damage. Heal 4.", art: "comet" },
  { id: "fate-draw", name: "Fate Draw", suit: "star", cost: 1, value: 2, draw: 2, text: "Draw 2 cards.", art: "fate" },
];

export const DECK_RECIPE = [
  ["spark-lance", 3], ["cinder-burst", 2], ["pyre-choir", 1], ["ember-feint", 2],
  ["tide-wall", 3], ["deep-current", 1], ["mist-step", 2], ["undertow", 1],
  ["thorn-seed", 2], ["briar-crown", 1], ["root-snare", 2], ["wild-bloom", 1],
  ["star-spark", 2], ["dawn-prayer", 1], ["comet-rite", 1], ["fate-draw", 1],
];

export function cardById(id) {
  return CARD_TYPES.find((card) => card.id === id);
}

export function buildDeck() {
  const deck = [];
  let serial = 0;
  for (const [id, copies] of DECK_RECIPE) {
    for (let copy = 0; copy < copies; copy += 1) {
      deck.push({ ...cardById(id), uid: `${id}-${serial}` });
      serial += 1;
    }
  }
  return deck;
}

// The Warden plays face up: its hand is its plan, so every intent can be read
// and countered before it lands.
export const WARDEN_CARDS = [
  { id: "w-slag", name: "Slag Swing", suit: "ember", value: 9, kind: "attack", text: "Attack 9" },
  { id: "w-aegis", name: "Ash Aegis", suit: "tide", value: 12, kind: "shield", text: "Shield 12, then charge" },
  { id: "w-maul", name: "Cinder Maul", suit: "ember", value: 16, kind: "heavy", text: "Heavy attack 16" },
  { id: "w-spores", name: "Spore Hex", suit: "thorn", value: 4, kind: "hex", text: "Poison you for 4" },
  { id: "w-drain", name: "Ember Drain", suit: "star", value: 8, kind: "drain", text: "Drain 8, heal itself 8" },
  { id: "w-rain", name: "Sparrow Rain", suit: "thorn", value: 5, kind: "flurry", text: "Two hits of 5" },
];

export function wardenCardById(id) {
  return WARDEN_CARDS.find((card) => card.id === id);
}
