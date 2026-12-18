// Pure duel rules for Emberfall Duels: turns, energy, suit combos, poison,
// the Warden's readable intent cycle, score, win and loss. No DOM here, so a
// whole session can be played headlessly in tests.

import { buildDeck, wardenCardById } from "./cards.js";

export const PLAYER_MAX_LIFE = 42;
export const WARDEN_MAX_LIFE = 84;
export const HAND_LIMIT = 7;
export const TURN_ENERGY = 3;

// The intent cycle escalates: early turns teach shielding, later turns mix
// hexes and drains so a single trick never solves the duel.
const INTENT_CYCLE = ["w-slag", "w-aegis", "w-maul", "w-spores", "w-slag", "w-drain", "w-rain", "w-aegis", "w-maul"];

export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(deck, random) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newDuel(seed = Date.now()) {
  const random = seededRandom(seed);
  const state = {
    phase: "title",
    turn: 1,
    score: 0,
    energy: TURN_ENERGY,
    player: { life: PLAYER_MAX_LIFE, maxLife: PLAYER_MAX_LIFE, shield: 0, poison: 0 },
    warden: { life: WARDEN_MAX_LIFE, maxLife: WARDEN_MAX_LIFE, shield: 0, poison: 0 },
    deck: shuffle(buildDeck(), random),
    hand: [],
    discard: [],
    played: [],
    suitsThisTurn: {},
    combosFired: 0,
    cardsPlayed: 0,
    intent: wardenCardById(INTENT_CYCLE[0]),
    wardenHand: [],
    message: "Read the Warden's intent, then answer it.",
    banner: "",
    events: [],
    random,
  };
  refreshWardenHand(state);
  drawCards(state, 5);
  return state;
}

export function refreshWardenHand(state) {
  const index = INTENT_CYCLE.indexOf(state.intent.id);
  state.wardenHand = [0, 1, 2].map((offset) =>
    wardenCardById(INTENT_CYCLE[(index + offset) % INTENT_CYCLE.length]));
}

export function startDuel(state) {
  state.phase = "play";
  state.message = "Your move. Two of a suit in one turn fire its combo.";
  return state;
}

export function drawCards(state, count) {
  for (let drawn = 0; drawn < count; drawn += 1) {
    if (state.hand.length >= HAND_LIMIT) return;
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return;
      state.deck = shuffle(state.discard.splice(0), state.random);
      pushEvent(state, "note", "Discard reshuffled into the deck.");
    }
    state.hand.push(state.deck.pop());
  }
}

function pushEvent(state, kind, text, amount = 0) {
  state.events.push({ kind, text, amount });
}

export function damageWarden(state, amount, source) {
  const blocked = Math.min(state.warden.shield, amount);
  state.warden.shield -= blocked;
  const dealt = amount - blocked;
  state.warden.life = Math.max(0, state.warden.life - dealt);
  state.score += dealt * 10;
  pushEvent(state, "damage-warden", `${source}: ${dealt} damage${blocked ? ` (${blocked} blocked)` : ""}`, dealt);
  if (state.warden.life <= 0 && state.phase === "play") {
    state.phase = "won";
    state.score += 250 + state.player.life * 5;
    state.message = "The Warden kneels. The ember is yours.";
  }
  return dealt;
}

export function damagePlayer(state, amount, source) {
  const blocked = Math.min(state.player.shield, amount);
  state.player.shield -= blocked;
  const dealt = amount - blocked;
  state.player.life = Math.max(0, state.player.life - dealt);
  pushEvent(state, "damage-player", `${source}: you take ${dealt}${blocked ? ` (${blocked} blocked)` : ""}`, dealt);
  if (state.player.life <= 0 && state.phase === "play") {
    state.phase = "lost";
    state.message = "The table goes dark. The Warden keeps the ember.";
  }
  return dealt;
}

function fireSuitCombo(state, suit) {
  state.combosFired += 1;
  state.score += 40;
  if (suit === "ember") {
    state.banner = "▲ EMBER COMBO +4 DAMAGE";
    damageWarden(state, 4, "Ember combo");
  } else if (suit === "tide") {
    state.banner = "● TIDE COMBO +5 SHIELD";
    state.player.shield += 5;
    pushEvent(state, "shield", "Tide combo: +5 shield", 5);
  } else if (suit === "thorn") {
    state.banner = "◆ THORN COMBO +3 POISON";
    state.warden.poison += 3;
    pushEvent(state, "poison", "Thorn combo: +3 poison", 3);
  } else if (suit === "star") {
    state.banner = "★ STAR COMBO +1 ENERGY, HEAL 2";
    state.energy += 1;
    healPlayer(state, 2, "Star combo");
  }
}

export function healPlayer(state, amount, source) {
  const before = state.player.life;
  state.player.life = Math.min(state.player.maxLife, state.player.life + amount);
  pushEvent(state, "heal", `${source}: heal ${state.player.life - before}`, state.player.life - before);
}

export function canPlay(state, card) {
  return state.phase === "play" && card.cost <= state.energy;
}

export function playCard(state, uid) {
  const index = state.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return false;
  const card = state.hand[index];
  if (!canPlay(state, card)) {
    state.message = `Not enough energy for ${card.name} (cost ${card.cost}).`;
    return false;
  }
  state.hand.splice(index, 1);
  state.energy -= card.cost;
  state.cardsPlayed += 1;
  state.played.push(card);
  state.banner = "";
  if (card.dmg) damageWarden(state, card.dmg, card.name);
  if (state.phase === "play" && card.block) {
    state.player.shield += card.block;
    pushEvent(state, "shield", `${card.name}: +${card.block} shield`, card.block);
  }
  if (state.phase === "play" && card.poison) {
    state.warden.poison += card.poison;
    state.score += card.poison * 6;
    pushEvent(state, "poison", `${card.name}: ${card.poison} poison`, card.poison);
  }
  if (state.phase === "play" && card.heal) healPlayer(state, card.heal, card.name);
  if (state.phase === "play" && card.energy) {
    state.energy += card.energy;
    pushEvent(state, "energy", `${card.name}: +${card.energy} energy`, card.energy);
  }
  if (state.phase === "play" && card.draw) drawCards(state, card.draw);
  state.suitsThisTurn[card.suit] = (state.suitsThisTurn[card.suit] || 0) + 1;
  if (state.phase === "play" && state.suitsThisTurn[card.suit] === 2) {
    fireSuitCombo(state, card.suit);
  }
  if (state.phase === "play") {
    state.message = state.banner || `${card.name} played. Energy ${state.energy} left.`;
  }
  return true;
}

function wardenActs(state) {
  const intent = state.intent;
  const scale = Math.floor((state.turn - 1) / 4);
  if (intent.kind === "attack") damagePlayer(state, intent.value + scale, intent.name);
  else if (intent.kind === "heavy") damagePlayer(state, intent.value + scale * 2, intent.name);
  else if (intent.kind === "shield") {
    state.warden.shield += intent.value;
    pushEvent(state, "shield", `${intent.name}: Warden gains ${intent.value} shield`, intent.value);
  } else if (intent.kind === "hex") {
    state.player.poison += intent.value;
    pushEvent(state, "poison", `${intent.name}: you are poisoned for ${intent.value}`, intent.value);
  } else if (intent.kind === "drain") {
    const dealt = damagePlayer(state, intent.value, intent.name);
    state.warden.life = Math.min(state.warden.maxLife, state.warden.life + dealt);
    pushEvent(state, "heal", `Warden drains back ${dealt} life`, dealt);
  } else if (intent.kind === "flurry") {
    damagePlayer(state, intent.value, intent.name);
    if (state.phase === "play") damagePlayer(state, intent.value, intent.name);
  }
}

export function endTurn(state) {
  if (state.phase !== "play") return false;
  state.banner = "";
  if (state.warden.poison > 0) {
    pushEvent(state, "poison", `Poison ticks for ${state.warden.poison}`, state.warden.poison);
    damageWarden(state, state.warden.poison, "Poison");
    state.warden.poison = Math.max(0, state.warden.poison - 1);
  }
  if (state.phase === "play") wardenActs(state);
  if (state.phase === "play" && state.player.poison > 0) {
    damagePlayer(state, state.player.poison, "Your poison");
    state.player.poison = Math.max(0, state.player.poison - 1);
  }
  if (state.phase !== "play") return true;
  state.discard.push(...state.played.splice(0));
  state.turn += 1;
  state.energy = TURN_ENERGY;
  state.player.shield = 0; // shield guards one Warden turn, then fades
  state.suitsThisTurn = {};
  const cycleIndex = (state.turn - 1) % INTENT_CYCLE.length;
  state.intent = wardenCardById(INTENT_CYCLE[cycleIndex]);
  refreshWardenHand(state);
  drawCards(state, 2);
  state.message = `Turn ${state.turn}. The Warden plans ${state.intent.name}: ${state.intent.text}.`;
  return true;
}

export function intentHint(intent) {
  if (intent.kind === "heavy") return "Counter: shield up or finish it now";
  if (intent.kind === "shield") return "Counter: poison and combos pierce patience";
  if (intent.kind === "hex") return "Counter: heal through it, end fast";
  if (intent.kind === "drain") return "Counter: shield denies its healing";
  if (intent.kind === "flurry") return "Counter: one big shield eats both hits";
  return "Counter: a light shield or a faster kill";
}
