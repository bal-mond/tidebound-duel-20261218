// main.js — wires input (mouse + keyboard), turns and screenshot modes
// to the rules in state.js, the Keeper in ai.js and the table in render.js.
import { newGame, stagedGame, startTurn, playCard, attack, canPlay, guardians, log } from './state.js';
import { keeperPlan } from './ai.js';
import { renderTable, renderTitle, renderEndScreen } from './render.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
const app = document.getElementById('app');

let state, ui = { selectedHand: null, selectedAttacker: null, hint: '' };

function freshGame() {
  state = newGame(seed + Math.floor(Math.random() * 0)); // seed pins the shuffle
  state.phase = 'title';
  ui = { selectedHand: null, selectedAttacker: null, hint: '' };
  draw();
}
function beginDuel() {
  state.phase = 'you';
  startTurn(state, state.you);
  log(state, 'The duel begins. Chain matching suits for SURGE!');
  sfx.turn();
  draw();
}
function draw() {
  let html = renderTable(state, ui);
  if (state.phase === 'title') html += renderTitle(state);
  if (state.phase === 'over') html += renderEndScreen(state);
  app.innerHTML = html;
  bind();
}

function bind() {
  document.getElementById('playBtn')?.addEventListener('click', beginDuel);
  document.getElementById('againBtn')?.addEventListener('click', () => { freshGame(); beginDuel(); });
  document.getElementById('endBtn')?.addEventListener('click', endTurn);
  app.querySelectorAll('.card[data-zone]').forEach((el) => {
    el.addEventListener('click', () => onCardClick(el.dataset.zone, Number(el.dataset.id)));
  });
  app.querySelector('.hero.foe')?.addEventListener('click', () => {
    if (ui.selectedAttacker) strike(null);
  });
}

function findCard(list, id) { return list.find((c) => c.id === id); }

function onCardClick(zone, id) {
  if (state.phase !== 'you') return;
  state.floaters = [];
  if (zone === 'hand') {
    const card = findCard(state.you.hand, id);
    if (ui.selectedHand === id) return confirmPlay(card);
    ui.selectedHand = id; ui.selectedAttacker = null;
    ui.hint = canPlay(state.you, card)
      ? `${card.name}: click again or press Space to play for ${card.cost} pearls.`
      : `${card.name} needs ${card.cost} pearls${state.you.board.length >= 5 ? ' and a free reef slot' : ''}.`;
    sfx.draw(); draw(); return;
  }
  if (zone === 'you-board') {
    const card = findCard(state.you.board, id);
    if (!card.ready) { ui.hint = `${card.name} just arrived — it can attack next turn.`; draw(); return; }
    ui.selectedAttacker = ui.selectedAttacker === id ? null : id;
    ui.selectedHand = null;
    const walls = guardians(state.foe);
    ui.hint = ui.selectedAttacker
      ? (walls.length ? `${card.name} ready — break a Shell guardian first!` : `${card.name} ready — click an enemy card or the Keeper’s ♥.`)
      : '';
    sfx.draw(); draw(); return;
  }
  if (zone === 'foe-board' && ui.selectedAttacker) {
    strike(findCard(state.foe.board, id));
  }
}

function confirmPlay(card) {
  if (!card || !canPlay(state.you, card)) return;
  const event = playCard(state, state.you, card);
  ui.selectedHand = null;
  ui.hint = event === 'surge' ? 'SURGE! Matching suits chain for +2 power.' : '';
  (sfx[event] || sfx.play)();
  draw();
}

function strike(target) {
  const attacker = findCard(state.you.board, ui.selectedAttacker);
  if (!attacker) return;
  const walls = guardians(state.foe);
  if (!target && walls.length) { ui.hint = 'A Shell guardian blocks the way — attack it first!'; draw(); return; }
  if (target && walls.length && target.suit !== 'shell') { ui.hint = 'Shell guardians must be attacked first!'; draw(); return; }
  attack(state, state.you, attacker, target);
  ui.selectedAttacker = null; ui.hint = '';
  sfx.hit();
  if (state.winner) sfx.win();
  draw();
}

function endTurn() {
  if (state.phase !== 'you') return;
  ui = { selectedHand: null, selectedAttacker: null, hint: '' };
  state.phase = 'foe';
  state.floaters = [];
  sfx.turn(); draw();
  setTimeout(() => {
    startTurn(state, state.foe);
    keeperPlan(state);
    if (state.winner) { sfx.lose(); draw(); return; }
    state.turn += 1;
    state.phase = 'you';
    startTurn(state, state.you);
    sfx.draw(); draw();
    setTimeout(() => { state.floaters = []; if (state.phase === 'you') draw(); }, 1600);
  }, 750);
}

window.addEventListener('keydown', (e) => {
  if (state.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); beginDuel(); return; }
  if (state.phase === 'over' && e.key === 'Enter') { freshGame(); beginDuel(); return; }
  if (state.phase !== 'you') return;
  if (e.key === 'Enter') { endTurn(); return; }
  if (e.key === ' ') {
    e.preventDefault();
    if (ui.selectedHand) confirmPlay(findCard(state.you.hand, ui.selectedHand));
    else if (ui.selectedAttacker) strike(null);
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= state.you.hand.length) {
    const card = state.you.hand[n - 1];
    if (ui.selectedHand === card.id) confirmPlay(card);
    else onCardClick('hand', card.id);
  }
  if (e.key === 'Escape') { ui.selectedHand = ui.selectedAttacker = null; ui.hint = ''; draw(); }
});

// Screenshot modes render rich frozen states immediately (no clicking).
if (shot === 'title') { state = stagedGame('table'); state.phase = 'title'; draw(); }
else if (shot === 'table') { state = stagedGame('table'); ui.hint = 'Your move: chain a suit for SURGE, or attack with a glowing card.'; draw(); }
else if (shot === 'duel') { state = stagedGame('duel'); ui.hint = 'Tide Runner lunges! Shell guardians must be broken first.'; draw(); }
else if (shot === 'win') { state = stagedGame('win'); draw(); }
else if (shot === 'loss') { state = stagedGame('loss'); draw(); }
else freshGame();
