// Emberfall Duels entry point: wires the pure engine to the table, keyboard
// and mouse input, procedural sound, and the deterministic screenshot states.

import { endTurn, newDuel, playCard, startDuel } from "./engine.js";
import { renderOverlay, renderTable, shakeTable, spawnFloaters } from "./render.js";
import { shotState } from "./shots.js";
import {
  isMuted, playCardSound, playComboSound, playEndTurnSound, playHitSound,
  playLoseSound, playShieldSound, playWinSound, setMuted,
} from "./audio.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
let state = shotState(shot) || newDuel(Number(params.get("seed")) || Date.now());
let comboStep = 0;

function draw() {
  renderTable(state, handlePlayCard);
  renderOverlay(state, handlePrimary);
}

function announceEvents() {
  const events = state.events.splice(0);
  spawnFloaters(events);
  if (events.some((event) => event.kind === "damage-player" && event.amount >= 10)) {
    shakeTable(true);
    playHitSound(true);
  } else if (events.some((event) => event.kind.startsWith("damage") && event.amount > 0)) {
    shakeTable(false);
    playHitSound(false);
  }
  if (events.some((event) => event.kind === "shield")) playShieldSound();
  if (state.phase === "won") playWinSound();
  if (state.phase === "lost") playLoseSound();
}

function handlePlayCard(uid) {
  const card = state.hand.find((candidate) => candidate.uid === uid);
  if (!card) return;
  const combosBefore = state.combosFired;
  if (!playCard(state, uid)) {
    draw();
    return;
  }
  comboStep = state.combosFired > combosBefore ? comboStep + 1 : 0;
  playCardSound(card.suit, comboStep);
  if (state.combosFired > combosBefore) playComboSound();
  announceEvents();
  draw();
}

function handleEndTurn() {
  if (state.phase !== "play") return;
  playEndTurnSound();
  endTurn(state);
  comboStep = 0;
  announceEvents();
  draw();
}

function handlePrimary() {
  if (state.phase === "title") {
    startDuel(state);
  } else {
    state = startDuel(newDuel(Date.now()));
    comboStep = 0;
  }
  draw();
}

document.getElementById("end-turn").addEventListener("click", handleEndTurn);
document.getElementById("sound-toggle").addEventListener("click", (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? "Sound off" : "Sound on";
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && state.phase === "title") handlePrimary();
  else if ((event.key === "r" || event.key === "R") && state.phase !== "play") handlePrimary();
  else if (event.key === " " && state.phase === "play") {
    event.preventDefault();
    handleEndTurn();
  } else if (event.key === "m" || event.key === "M") {
    setMuted(!isMuted());
    document.getElementById("sound-toggle").textContent = isMuted() ? "Sound off" : "Sound on";
  } else if (/^[1-5]$/.test(event.key) && state.phase === "play") {
    const card = state.hand[Number(event.key) - 1];
    if (card) handlePlayCard(card.uid);
  }
});

draw();
