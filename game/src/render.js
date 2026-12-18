// render.js — draw the table: hands, health, sparks, intent, log.
import { SUITS } from "./cards.js";
import { MAX_HP, canPlay } from "./rules.js";
import { keeperIntent } from "./ai.js";

const $ = (id) => document.getElementById(id);

export function cardElement(card, { keyHint = "", playable = true, onClick = null } = {}) {
  const el = document.createElement("button");
  el.className = `card suit-${card.suit}`;
  el.disabled = !playable;
  el.innerHTML =
    `<span class="cost">${card.cost}</span>` +
    `<div class="suit">${SUITS[card.suit].icon}</div>` +
    `<div class="cname">${card.name}</div>` +
    `<div class="ctext">${card.text}</div>` +
    (keyHint ? `<span class="key">[${keyHint}]</span>` : "");
  if (onClick) el.addEventListener("click", onClick);
  return el;
}

export function render(state, handlers) {
  $("foe-hp").textContent = state.foe.hp;
  $("you-hp").textContent = state.you.hp;
  $("foe-hp-fill").style.width = `${(state.foe.hp / MAX_HP) * 100}%`;
  $("you-hp-fill").style.width = `${(state.you.hp / MAX_HP) * 100}%`;
  $("foe-shield").textContent = `🛡 ${state.foe.shield}`;
  $("you-shield").textContent = `🛡 ${state.you.shield}`;
  $("turn-banner").textContent = state.over
    ? "Duel over"
    : state.turn === "you" ? `Round ${state.round} — your turn` : "The Keeper moves…";
  $("intent-text").textContent = keeperIntent(state);
  $("log").textContent = state.log;
  $("energy").textContent = "✦".repeat(state.you.sparks) + "✧".repeat(Math.max(0, 3 - state.you.sparks));
  $("chain").textContent = state.chain > 0 ? `Chain ×${state.chain} (+2 next same suit)` : "Chain ×0";
  $("deck-count").textContent = `Deck ${state.you.deck.length}`;
  $("end-turn-btn").disabled = state.turn !== "you" || Boolean(state.over);

  const foeHand = $("foe-hand");
  foeHand.replaceChildren(...state.foe.hand.map(() => {
    const back = document.createElement("div");
    back.className = "card back";
    back.textContent = "☾";
    return back;
  }));

  const yourHand = $("your-hand");
  yourHand.replaceChildren(...state.you.hand.map((card, i) =>
    cardElement(card, {
      keyHint: String(i + 1),
      playable: canPlay(state, card),
      onClick: () => handlers.play(card),
    })));
}

export function showPlayed(card) {
  const zone = $("played-zone");
  const el = cardElement(card, { playable: false });
  el.classList.add("played");
  zone.replaceChildren(el);
}

export function shakeFighter(who) {
  const box = $(who === "foe" ? "foe-box" : "you-box");
  box.classList.remove("shake");
  void box.offsetWidth;
  box.classList.add("shake");
}

export function showScreen(name) {
  for (const id of ["title-screen", "table-screen", "end-screen"]) {
    $(id).classList.toggle("hidden", id !== name);
  }
}

export function renderEnd(state) {
  const won = state.over === "win";
  $("end-art").textContent = won ? "☀" : "☾";
  $("end-title").textContent = won ? "You win! 🏮" : "You lose…";
  $("end-text").textContent = won
    ? "The Keeper's lantern dims. Your light fills the whole night market."
    : "Your lantern gutters out. The Keeper keeps the dark — this time.";
  $("end-stats").textContent =
    `Rounds ${state.round} · Cards played ${state.stats.played} · ` +
    `Best chain ×${state.stats.bestChain} · Damage dealt ${state.stats.damage} · ` +
    `Your light ${state.you.hp}/${MAX_HP}, Keeper ${state.foe.hp}/${MAX_HP}`;
  showScreen("end-screen");
}
