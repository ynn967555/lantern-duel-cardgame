// main.js — Lantern Duel flow: title → duel → win/loss, mouse + keyboard.
import { newGame, playCard, startTurn, canPlay } from "./rules.js";
import { chooseCard } from "./ai.js";
import { render, showPlayed, shakeFighter, showScreen, renderEnd } from "./render.js";

let state = newGame();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function refresh() {
  render(state, { play: playYourCard });
}

function finishIfOver() {
  if (!state.over) return false;
  refresh();
  setTimeout(() => renderEnd(state), 900);
  return true;
}

function playYourCard(card) {
  if (!canPlay(state, card)) return;
  playCard(state, state.you, state.foe, card);
  showPlayed(card);
  if (card.kind === "hit" || card.kind === "mirror") shakeFighter("foe");
  refresh();
  finishIfOver();
}

async function keeperTurn() {
  startTurn(state, "foe");
  refresh();
  await sleep(650);
  while (!state.over) {
    const card = chooseCard(state);
    if (!card) break;
    playCard(state, state.foe, state.you, card);
    showPlayed(card);
    if (card.kind === "hit" || card.kind === "mirror") shakeFighter("you");
    refresh();
    await sleep(850);
  }
  if (finishIfOver()) return;
  state.log = "Your turn. Chain a suit for +2.";
  startTurn(state, "you");
  refresh();
}

function endYourTurn() {
  if (state.turn !== "you" || state.over) return;
  state.log = "You lower your lantern. The Keeper stirs…";
  refresh();
  keeperTurn();
}

function startDuel() {
  state = newGame();
  document.getElementById("played-zone").replaceChildren();
  showScreen("table-screen");
  refresh();
}

document.getElementById("start-btn").addEventListener("click", startDuel);
document.getElementById("again-btn").addEventListener("click", startDuel);
document.getElementById("end-turn-btn").addEventListener("click", endYourTurn);

document.addEventListener("keydown", (event) => {
  const titleVisible = !document.getElementById("title-screen").classList.contains("hidden");
  const endVisible = !document.getElementById("end-screen").classList.contains("hidden");
  if ((titleVisible || endVisible) && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    startDuel();
    return;
  }
  if (event.key === "Enter") { endYourTurn(); return; }
  if (event.key.toLowerCase() === "r" && state.over) { startDuel(); return; }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < state.you.hand.length) playYourCard(state.you.hand[index]);
});

// Debug hooks for screenshots and quick testing (not used in normal play).
window.__lantern = {
  get state() { return state; },
  start: startDuel,
  forceEnd(result) {
    if (result === "win") state.foe.hp = 0; else state.you.hp = 0;
    state.over = result;
    renderEnd(state);
  },
};

showScreen("title-screen");

// Screenshot staging: ?shot=table|win|loss sets up a readable mid-duel
// or end screen so the maker's screenshots show the real game.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "table" || shot === "win" || shot === "loss") {
  startDuel();
  state.you.hp = 23; state.foe.hp = 18;
  state.you.shield = 5; state.foe.shield = 3;
  state.round = 4; state.chain = 1; state.lastSuit = "ember";
  state.log = "You play Ember Lance for 8 damage. Chain +2!";
  const demo = state.you.hand.find((c) => c.suit === "ember") || state.you.hand[0];
  showPlayed(demo);
  refresh();
  if (shot !== "table") {
    state.stats = { played: 14, bestChain: 3, damage: 31 };
    window.__lantern.forceEnd(shot);
  }
}
