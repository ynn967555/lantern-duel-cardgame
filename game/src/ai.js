// ai.js — the Keeper: readable intent, sensible card choices.
import { MAX_HP } from "./rules.js";

// Score a card for the Keeper right now. Higher = play it sooner.
export function scoreCard(state, card) {
  const foe = state.foe, you = state.you;
  const chained = state.lastSuit === card.suit;
  const power = card.amount + (chained ? 2 : 0);
  let score = power - card.cost;
  if (card.kind === "hit") {
    score += 3;
    if (power >= you.hp + you.shield) score += 100; // lethal: take it
    if (you.shield >= power) score -= 4;            // wasted into a wall
  }
  if (card.kind === "guard" || card.kind === "mirror") {
    score += foe.hp < 14 ? 5 : 1;                   // defend when dim
    if (foe.shield > 8) score -= 5;
  }
  if (card.kind === "mend") {
    score += foe.hp < 12 ? 8 : foe.hp >= MAX_HP - 3 ? -8 : 0;
  }
  if (card.kind === "draw") score += foe.hand.length <= 3 ? 4 : -2;
  if (card.kind === "spark") score += 2;
  if (chained) score += 3;                          // keep the chain lit
  return score;
}

export function chooseCard(state) {
  const playable = state.foe.hand.filter((c) => c.cost <= state.foe.sparks);
  if (playable.length === 0) return null;
  playable.sort((a, b) => scoreCard(state, b) - scoreCard(state, a));
  return scoreCard(state, playable[0]) > -3 ? playable[0] : null;
}

// The intent shown to the player: honest, so it can be countered.
export function keeperIntent(state) {
  const foe = state.foe;
  if (foe.hp < 12 && foe.hand.some((c) => c.kind === "mend")) return "mend its lantern ▲";
  const hits = foe.hand.filter((c) => c.kind === "hit");
  const biggest = hits.reduce((m, c) => Math.max(m, c.amount), 0);
  if (biggest >= 8) return `strike hard ◆ (${biggest}+ damage)`;
  if (biggest > 0) return `strike ◆ (${biggest} damage)`;
  if (foe.hand.some((c) => c.kind === "guard" || c.kind === "mirror")) return "raise a tide shield ●";
  return "gather starlight ★";
}
