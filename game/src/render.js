// DOM rendering for the card table: both hands face up, life totals, energy,
// combo tracker, intent telegraph and the title, victory and defeat overlays.

import { SUITS } from "./cards.js";
import { canPlay, intentHint } from "./engine.js";

const ART_GLYPHS = {
  lance: "▲", burst: "✦", pyre: "♨", feint: "➤", wall: "▦", current: "≋",
  mist: "☁", tow: "↺", seed: "◆", crown: "♛", snare: "✿", bloom: "❀",
  spark: "★", dawn: "☀", comet: "☄", fate: "✧",
};

function el(id) {
  return document.getElementById(id);
}

export function cardElement(card, options = {}) {
  const suit = SUITS[card.suit];
  const node = document.createElement(options.button ? "button" : "article");
  node.className = `card suit-${card.suit}${options.small ? " card-small" : ""}${options.played ? " card-played" : ""}${options.intent ? " card-intent" : ""}`;
  node.style.setProperty("--suit", suit.colour);
  if (options.button) {
    node.type = "button";
    node.disabled = options.disabled;
    node.dataset.uid = card.uid;
    node.setAttribute("aria-label", `${card.name}, cost ${card.cost}, ${card.text}`);
  }
  const keyHint = options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : "";
  node.innerHTML = `
    <span class="card-top">
      <span class="card-cost" title="Energy cost">${card.cost ?? card.value}</span>
      <span class="card-suit">${suit.mark} ${suit.name}</span>
      ${keyHint}
    </span>
    <span class="card-art art-${card.art || "burst"}" aria-hidden="true">${ART_GLYPHS[card.art] || suit.mark}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-value">${card.value}</span>
    <span class="card-text">${card.text}</span>`;
  return node;
}

function statusChips(fighter, extra = "") {
  const chips = [];
  if (fighter.shield > 0) chips.push(`<span class="chip shield-chip">Shield ${fighter.shield}</span>`);
  if (fighter.poison > 0) chips.push(`<span class="chip poison-chip">Poison ${fighter.poison}</span>`);
  if (extra) chips.push(extra);
  return chips.join("") || `<span class="chip dim-chip">No status</span>`;
}

function renderLife(prefix, fighter) {
  const percent = Math.max(0, Math.round((fighter.life / fighter.maxLife) * 100));
  el(`${prefix}-life-fill`).style.width = `${percent}%`;
  el(`${prefix}-life-text`).textContent = `${fighter.life} / ${fighter.maxLife} life`;
}

export function renderTable(state, onPlayCard) {
  el("hud-turn").textContent = `Turn ${state.turn}`;
  el("hud-score").textContent = `Score ${state.score}`;
  el("hud-deck").textContent = `Deck ${state.deck.length} · Discard ${state.discard.length}`;
  renderLife("enemy", state.warden);
  renderLife("player", state.player);
  el("enemy-status").innerHTML = statusChips(state.warden);
  el("player-status").innerHTML = statusChips(state.player);

  el("intent").innerHTML = `
    <div class="intent-label">WARDEN INTENDS</div>
    <div class="intent-name">${SUITS[state.intent.suit].mark} ${state.intent.name} · ${state.intent.value}</div>
    <div class="intent-text">${state.intent.text}</div>
    <div class="intent-hint">${intentHint(state.intent)}</div>`;

  const enemyHand = el("enemy-hand");
  enemyHand.innerHTML = `<div class="hand-label">Warden hand, face up</div>`;
  state.wardenHand.forEach((card, index) => {
    enemyHand.append(cardElement(
      { ...card, cost: card.value, art: card.kind === "shield" ? "wall" : card.kind === "hex" ? "seed" : "burst" },
      { small: true, intent: index === 0 },
    ));
  });

  const played = el("played-row");
  played.innerHTML = state.played.length ? "" : `<div class="played-empty">Played cards land here. Pair a suit to fire its combo.</div>`;
  state.played.forEach((card) => played.append(cardElement(card, { small: true, played: true })));
  el("combo-banner").textContent = state.banner;
  el("combo-banner").classList.toggle("show", Boolean(state.banner));
  el("message").textContent = state.message;

  el("energy-row").innerHTML =
    `<span class="energy-label">Energy</span>` +
    Array.from({ length: Math.max(3, state.energy) }, (_, index) =>
      `<span class="energy-orb${index < state.energy ? " lit" : ""}">★</span>`).join("") +
    `<span class="energy-count">${state.energy}</span>`;

  el("combo-tracker").innerHTML = Object.entries(SUITS).map(([key, suit]) => {
    const count = state.suitsThisTurn[key] || 0;
    return `<span class="combo-pip${count >= 2 ? " fired" : count === 1 ? " armed" : ""}" style="--suit:${suit.colour}" title="${suit.combo}">${suit.mark} ${count}/2</span>`;
  }).join("");

  const hand = el("hand");
  hand.innerHTML = "";
  state.hand.forEach((card, index) => {
    const node = cardElement(card, {
      button: true,
      disabled: !canPlay(state, card),
      keyHint: index < 5 ? String(index + 1) : "",
    });
    node.addEventListener("click", () => onPlayCard(card.uid));
    hand.append(node);
  });
  el("end-turn").disabled = state.phase !== "play";
}

export function spawnFloaters(events) {
  const layer = el("floaters");
  events.forEach((event, index) => {
    if (!event.amount) return;
    const node = document.createElement("div");
    node.className = `floater floater-${event.kind}`;
    const sign = event.kind.startsWith("damage") ? "-" : "+";
    node.textContent = `${sign}${event.amount}`;
    node.style.left = event.kind === "damage-player" ? "18%" : "46%";
    node.style.top = event.kind === "damage-player" ? "68%" : "16%";
    node.style.animationDelay = `${index * 0.12}s`;
    layer.append(node);
    setTimeout(() => node.remove(), 1800 + index * 120);
  });
}

export function shakeTable(heavy = false) {
  const table = el("table");
  table.classList.remove("shake", "shake-heavy");
  void table.offsetWidth;
  table.classList.add(heavy ? "shake-heavy" : "shake");
}

function suitLegend() {
  return Object.values(SUITS).map((suit) =>
    `<div class="legend-suit" style="--suit:${suit.colour}"><span>${suit.mark}</span><strong>${suit.name}</strong><small>${suit.combo}</small></div>`,
  ).join("");
}

export function renderOverlay(state, onPrimary) {
  const overlay = el("overlay");
  if (state.phase === "play") {
    overlay.hidden = true;
    overlay.innerHTML = "";
    return;
  }
  overlay.hidden = false;
  if (state.phase === "title") {
    overlay.innerHTML = `
      <div class="overlay-card title-card">
        <div class="title-marks">▲ ● ◆ ★</div>
        <h1>EMBERFALL<br>DUELS</h1>
        <p class="title-sub">A suit-combo card duel against the Warden of Cinders.
        Its hand and intent are face up. Read them, counter them, pair your suits.</p>
        <div class="legend">${suitLegend()}</div>
        <p class="title-rules">3 energy a turn · click a card or press 1 to 5 · Space ends the turn<br>
        Bring the Warden from 84 life to 0 before it brings you from 42 to 0.</p>
        <button id="overlay-primary" type="button">START THE DUEL <small>Enter</small></button>
      </div>`;
  } else if (state.phase === "won") {
    overlay.innerHTML = `
      <div class="overlay-card end-card won-card">
        <div class="end-mark">★</div>
        <h1>VICTORY</h1>
        <p>The Warden of Cinders kneels and the ember changes hands.</p>
        <div class="end-stats">
          <span>Score <strong>${state.score}</strong></span>
          <span>Turns <strong>${state.turn}</strong></span>
          <span>Combos <strong>${state.combosFired}</strong></span>
          <span>Life left <strong>${state.player.life} / ${state.player.maxLife}</strong></span>
        </div>
        <button id="overlay-primary" type="button">DUEL AGAIN <small>R</small></button>
      </div>`;
  } else {
    overlay.innerHTML = `
      <div class="overlay-card end-card lost-card">
        <div class="end-mark">▲</div>
        <h1>DEFEAT</h1>
        <p>The table goes dark. The Warden keeps the ember, this time.</p>
        <div class="end-stats">
          <span>Score <strong>${state.score}</strong></span>
          <span>Turns <strong>${state.turn}</strong></span>
          <span>Combos <strong>${state.combosFired}</strong></span>
          <span>Warden life <strong>${state.warden.life} / ${state.warden.maxLife}</strong></span>
        </div>
        <button id="overlay-primary" type="button">TRY AGAIN <small>R</small></button>
      </div>`;
  }
  el("overlay-primary").addEventListener("click", onPrimary);
}
