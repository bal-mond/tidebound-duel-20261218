// state.js — game state and rules: pearls, drawing, playing cards,
// suit gifts, Surge combos, attacking, blocking and win/loss checks.
import { buildDeck, cardByName } from './cards.js';

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function hero(name) {
  return { name, life: 20, maxLife: 20, pearls: 0, pearlCap: 0, deck: [], hand: [], board: [], lastSuit: null };
}

export function newGame(seed = 1) {
  const rng = seededRng(seed);
  const you = hero('You, Tidebound');
  const foe = hero('The Reef Keeper');
  you.deck = buildDeck(rng); foe.deck = buildDeck(rng);
  const state = { you, foe, turn: 1, phase: 'title', log: [], winner: null, rng, seed, floaters: [] };
  for (let i = 0; i < 4; i++) { drawCard(state, you); drawCard(state, foe); }
  return state;
}

export function drawCard(state, who) {
  if (!who.deck.length) { who.life -= 1; log(state, `${who.name} is out of cards and takes 1 fatigue.`); return null; }
  if (who.hand.length >= 7) { log(state, `${who.name}'s hand is full — a card washes away.`); who.deck.pop(); return null; }
  const card = who.deck.pop();
  who.hand.push(card);
  return card;
}

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 30) state.log.shift();
}

export function startTurn(state, who) {
  who.pearlCap = Math.min(8, who.pearlCap + 1);
  who.pearls = who.pearlCap;
  who.lastSuit = null;
  for (const c of who.board) c.ready = true;
  drawCard(state, who);
}

export function canPlay(who, card) {
  return who.pearls >= card.cost && who.board.length < 5;
}

// Play a hand card onto the reef row; applies the suit gift and Surge.
// Returns a short event string for the log / sound choice.
export function playCard(state, who, card) {
  const foe = who === state.you ? state.foe : state.you;
  who.hand = who.hand.filter((c) => c !== card);
  who.pearls -= card.cost;
  card.ready = false;
  let event = 'play';
  if (who.lastSuit === card.suit) {
    card.power += 2; card.health += 1; card.maxHealth += 1;
    log(state, `SURGE! ${card.name} rides the ${card.suit} current: +2 power.`);
    event = 'surge';
  }
  who.lastSuit = card.suit;
  who.board.push(card);
  if (card.suit === 'shell') { who.life = Math.min(who.maxLife, who.life + 2); log(state, `${card.name} mends ${who.name} for 2.`); event = 'heal'; }
  if (card.suit === 'moon') { drawCard(state, who); log(state, `${card.name} dreams up a new card.`); }
  if (card.suit === 'coral') { for (const c of who.board) { c.power += 1; c.health += 1; c.maxHealth += 1; } log(state, `${card.name} grows the whole reef: +1/+1.`); }
  if (card.suit === 'wave' && event === 'play') log(state, `${card.name} splashes onto the reef.`);
  else if (event === 'play') log(state, `${who.name} plays ${card.name}.`);
  checkEnd(state);
  return event;
}

// Attacker strikes a defending card (they trade damage) or, with
// target=null, the opposing hero — unless a Shell guardian blocks:
// any ready Shell card on defence must be attacked first.
export function guardians(foe) { return foe.board.filter((c) => c.suit === 'shell'); }

export function attack(state, who, attacker, target) {
  const foe = who === state.you ? state.foe : state.you;
  attacker.ready = false;
  if (target) {
    target.health -= attacker.power;
    attacker.health -= target.power;
    log(state, `${attacker.name} (${attacker.power}) strikes ${target.name} (${target.power}).`);
    state.floaters.push({ text: `-${attacker.power}`, side: who === state.you ? 'foe' : 'you', id: target.id });
    state.floaters.push({ text: `-${target.power}`, side: who === state.you ? 'you' : 'foe', id: attacker.id });
  } else {
    foe.life -= attacker.power;
    log(state, `${attacker.name} hits ${foe.name} for ${attacker.power}!`);
    state.floaters.push({ text: `-${attacker.power}`, side: who === state.you ? 'foe' : 'you', hero: true });
  }
  for (const side of [state.you, state.foe]) {
    const dead = side.board.filter((c) => c.health <= 0);
    for (const d of dead) log(state, `${d.name} sinks beneath the waves.`);
    side.board = side.board.filter((c) => c.health > 0);
  }
  checkEnd(state);
}

export function checkEnd(state) {
  if (state.winner) return;
  if (state.foe.life <= 0) { state.winner = 'you'; state.phase = 'over'; }
  else if (state.you.life <= 0) { state.winner = 'foe'; state.phase = 'over'; }
}

// Rich frozen mid-game states for screenshots (?shot=table|duel|win).
export function stagedGame(kind) {
  const state = newGame(7);
  const { you, foe } = state;
  you.hand = ['Maelstrom', 'Nautilus Knight', 'Eclipse Eel', 'Foam Sprite', 'Tide Oracle'].map(cardByName);
  foe.hand = ['Breaker', 'Moon Jelly', 'Staghorn Stag', 'Conch Herald'].map(cardByName);
  you.board = ['Tide Runner', 'Pearl Warden', 'Ember Polyp'].map(cardByName);
  foe.board = ['Abyssal Clam', 'Moon Jelly', 'Reef Gardener'].map(cardByName);
  for (const c of [...you.board, ...foe.board]) c.ready = true;
  you.board[0].power += 2; // a Surged Tide Runner
  you.life = 16; foe.life = 13; you.pearls = 5; you.pearlCap = 6; foe.pearls = 2; foe.pearlCap = 6;
  state.turn = 6; state.phase = 'you';
  state.log = ['SURGE! Tide Runner rides the wave current: +2 power.', 'The Reef Keeper is gathering pearls…'];
  if (kind === 'duel') {
    foe.life = 9; you.life = 11;
    state.log = ['Tide Runner lunges at Abyssal Clam!', 'Shell guardians must be broken first.'];
    state.floaters = [{ text: '-5', side: 'foe', id: foe.board[0].id }, { text: '-3', side: 'you', id: you.board[0].id }];
    state.duelAttacker = you.board[0].id;
  }
  if (kind === 'win') {
    foe.life = 0; you.life = 14; state.winner = 'you'; state.phase = 'over';
    state.log = ['Maelstrom hits The Reef Keeper for 7!', 'The reef is yours.'];
  }
  if (kind === 'loss') {
    you.life = 0; foe.life = 8; state.winner = 'foe'; state.phase = 'over';
  }
  return state;
}
