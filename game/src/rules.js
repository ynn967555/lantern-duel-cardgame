// rules.js — pure duel rules: state, playing a card, chains, winning.
import { buildDeck } from "./cards.js";

export const MAX_HP = 30;
export const HAND_SIZE = 5;
export const TURN_SPARKS = 3;
export const CHAIN_BONUS = 2;

export function newFighter(name) {
  return { name, hp: MAX_HP, shield: 0, hand: [], deck: [], discard: [], sparks: 0 };
}

export function newGame(rng = Math.random) {
  const you = newFighter("You");
  const foe = newFighter("The Keeper");
  you.deck = buildDeck(rng);
  foe.deck = buildDeck(rng);
  drawCards(you, HAND_SIZE);
  drawCards(foe, HAND_SIZE);
  you.sparks = TURN_SPARKS;
  return {
    you, foe, rng, turn: "you", round: 1,
    lastSuit: null, chain: 0, over: null,
    stats: { played: 0, bestChain: 0, damage: 0 },
    log: "The lanterns are lit. Your move.",
  };
}

export function drawCards(fighter, count) {
  for (let i = 0; i < count; i++) {
    if (fighter.deck.length === 0) {
      fighter.deck = fighter.discard.splice(0).reverse();
      if (fighter.deck.length === 0) return;
    }
    if (fighter.hand.length < 7) fighter.hand.push(fighter.deck.pop());
  }
}

export function dealDamage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.hp = Math.max(0, target.hp - through);
  return { blocked, through };
}

export function canPlay(state, card) {
  return !state.over && state.turn === "you" && card.cost <= state.you.sparks;
}

// Play one card for `actor` against `rival`. Returns a readable log line.
// Chain: same suit as the previous card this turn adds +2 to its main number.
export function playCard(state, actor, rival, card) {
  const index = actor.hand.indexOf(card);
  if (index < 0 || card.cost > actor.sparks) return null;
  actor.hand.splice(index, 1);
  actor.discard.push(card);
  actor.sparks -= card.cost;

  const chained = state.lastSuit === card.suit;
  state.chain = chained ? state.chain + 1 : 0;
  state.lastSuit = card.suit;
  const power = card.amount + (chained ? CHAIN_BONUS : 0);
  const chainNote = chained ? ` Chain +${CHAIN_BONUS}!` : "";
  let line = "";

  if (card.kind === "hit") {
    const hit = dealDamage(rival, power);
    line = `${actor.name} plays ${card.name} for ${power} damage` +
      (hit.blocked ? ` (${hit.blocked} blocked)` : "") + "." + chainNote;
    if (card.id === "leaf-thorn") actor.hp = Math.min(MAX_HP, actor.hp + card.bonus);
    if (card.id === "star-fall") drawCards(actor, card.bonus);
    if (actor === state.you) state.stats.damage += hit.through;
  } else if (card.kind === "guard") {
    actor.shield += power;
    line = `${actor.name} raises ${card.name}: +${power} shield.` + chainNote;
  } else if (card.kind === "mirror") {
    actor.shield += power;
    dealDamage(rival, 3);
    line = `${actor.name} plays ${card.name}: +${power} shield, 3 damage back.` + chainNote;
  } else if (card.kind === "mend") {
    const healed = Math.min(MAX_HP - actor.hp, power);
    actor.hp += healed;
    line = `${actor.name} plays ${card.name} and heals ${healed}.` + chainNote;
  } else if (card.kind === "draw") {
    drawCards(actor, power);
    line = `${actor.name} plays ${card.name} and draws ${power}.` + chainNote;
  } else if (card.kind === "spark") {
    actor.sparks += power;
    line = `${actor.name} plays ${card.name}: +${power} spark ✦.` + chainNote;
  }

  if (actor === state.you) {
    state.stats.played++;
    state.stats.bestChain = Math.max(state.stats.bestChain, state.chain);
  }
  state.log = line;
  checkEnd(state);
  return line;
}

export function checkEnd(state) {
  if (state.foe.hp <= 0) state.over = "win";
  else if (state.you.hp <= 0) state.over = "loss";
  return state.over;
}

export function startTurn(state, who) {
  state.turn = who;
  state.lastSuit = null;
  state.chain = 0;
  const fighter = who === "you" ? state.you : state.foe;
  fighter.sparks = TURN_SPARKS;
  fighter.shield = Math.floor(fighter.shield / 2); // shields fade, keep half
  drawCards(fighter, Math.max(0, HAND_SIZE - fighter.hand.length));
  if (who === "you") state.round++;
}
