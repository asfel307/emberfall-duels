// Deterministic screenshot states: ?shot=cover, title, victory or defeat sets
// a named moment directly, with no randomness and no running animation, so
// every screenshot is a real render of the submitted code at a known state.

import { cardById, wardenCardById } from "./cards.js";
import { newDuel, refreshWardenHand, startDuel } from "./engine.js";

function fixedCard(id, uid) {
  return { ...cardById(id), uid };
}

function coverState() {
  const state = startDuel(newDuel(20261218));
  state.turn = 4;
  state.score = 284;
  state.energy = 2;
  state.warden.life = 47;
  state.warden.poison = 3;
  state.player.life = 31;
  state.player.shield = 9;
  state.intent = wardenCardById("w-maul");
  refreshWardenHand(state);
  state.played = [fixedCard("spark-lance", "shot-played-1"), fixedCard("ember-feint", "shot-played-2")];
  state.hand = [
    fixedCard("tide-wall", "shot-hand-1"),
    fixedCard("briar-crown", "shot-hand-2"),
    fixedCard("comet-rite", "shot-hand-3"),
    fixedCard("mist-step", "shot-hand-4"),
    fixedCard("pyre-choir", "shot-hand-5"),
  ];
  state.suitsThisTurn = { ember: 2 };
  state.combosFired = 2;
  state.cardsPlayed = 9;
  state.banner = "▲ EMBER COMBO +4 DAMAGE";
  state.message = "Combo fired. The Warden plans a heavy 16: your 9 shield blunts it.";
  return state;
}

function victoryState() {
  const state = coverState();
  state.phase = "won";
  state.warden.life = 0;
  state.warden.poison = 0;
  state.player.life = 23;
  state.score = 812;
  state.turn = 7;
  state.combosFired = 4;
  state.banner = "";
  state.message = "The Warden kneels. The ember is yours.";
  return state;
}

function defeatState() {
  const state = coverState();
  state.phase = "lost";
  state.player.life = 0;
  state.player.shield = 0;
  state.player.poison = 2;
  state.warden.life = 17;
  state.score = 436;
  state.turn = 8;
  state.banner = "";
  state.message = "The table goes dark. The Warden keeps the ember.";
  return state;
}

export function shotState(name) {
  if (name === "cover") return coverState();
  if (name === "victory") return victoryState();
  if (name === "defeat") return defeatState();
  if (name === "title") {
    const state = coverState();
    state.phase = "title";
    state.banner = "";
    return state;
  }
  return null;
}
