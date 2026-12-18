// render.js — draws the whole table: hero bars with life and pearls,
// the Keeper's hand (backs), both reef rows, your hand face-up, the log,
// title / victory / defeat screens and floating damage numbers.
import { SUITS, suitGlyph } from './cards.js';
import { keeperIntent } from './ai.js';
import { guardians } from './state.js';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardFace(card, opts = {}) {
  const suit = SUITS[card.suit];
  const hurt = card.health < card.maxHealth;
  const classes = ['card', opts.cls || '', card.ready && opts.mine ? 'ready' : '',
    opts.selected ? 'selected' : '', opts.targetable ? 'targetable' : '',
    opts.affordable === false ? 'dim' : ''].join(' ');
  return `<div class="${classes}" data-id="${card.id}" data-zone="${opts.zone || ''}"
      style="--suit:${suit.colour};--deep:${suit.deep}" title="${esc(card.name)} — ${esc(suit.gift)}">
    <div class="cost" title="Pearl cost">${card.cost}</div>
    <div class="glyph">${suitGlyph(card.suit, opts.big ? 44 : 36)}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="csuit">${suit.label}${card.suit === 'shell' ? ' guard' : ''}</div>
    <div class="cflavour">${esc(card.flavour)}</div>
    <div class="stats"><span class="pow" title="Power">${card.power}</span>
      <span class="hp ${hurt ? 'hurt' : ''}" title="Health">${card.health}</span></div>
    ${opts.floater ? `<div class="floater">${opts.floater}</div>` : ''}
  </div>`;
}

function cardBack(i) {
  return `<div class="card back" style="--i:${i}"><div class="backwave">${suitGlyph('wave', 40)}</div><div class="backname">TIDEBOUND</div></div>`;
}

function heroBar(state, who, side) {
  const isFoe = side === 'foe';
  const intent = isFoe ? keeperIntent(state) : null;
  const floater = state.floaters.find((f) => f.hero && f.side === side);
  const pearls = Array.from({ length: who.pearlCap }, (_, i) =>
    `<span class="pearl ${i < who.pearls ? 'full' : ''}"></span>`).join('');
  return `<div class="hero ${side}" data-hero="${side}">
    <div class="avatar ${side}">${isFoe ? suitGlyph('coral', 40) : suitGlyph('moon', 40)}</div>
    <div class="heroinfo">
      <div class="heroname">${esc(who.name)}</div>
      <div class="pearls" title="Pearls">${pearls}<span class="pearlnum">${who.pearls}/${who.pearlCap} pearls</span></div>
    </div>
    ${intent ? `<div class="intent" title="The Keeper telegraphs its plan">${intent.icon} ${intent.text}</div>` : ''}
    <div class="deckpile" title="Cards left in deck">▦ ${who.deck.length}</div>
    <div class="life" title="Life"><span class="heart">♥</span>${Math.max(0, who.life)}${floater ? `<span class="floater hero-float">${floater.text}</span>` : ''}</div>
  </div>`;
}

function boardRow(state, who, side, ui) {
  const walls = side === 'foe' ? guardians(who) : [];
  const cards = who.board.map((card) => {
    const floater = state.floaters.find((f) => f.id === card.id)?.text;
    const targetable = ui.selectedAttacker && side === 'foe' && (!walls.length || card.suit === 'shell');
    return cardFace(card, {
      zone: side + '-board', mine: side === 'you', floater,
      selected: ui.selectedAttacker === card.id || state.duelAttacker === card.id,
      targetable, cls: state.duelAttacker === card.id ? 'lunging' : '',
    });
  }).join('');
  const empties = Array.from({ length: Math.max(0, 5 - who.board.length) },
    () => '<div class="slot"></div>').join('');
  return `<div class="board ${side}"><div class="rowlabel">${side === 'foe' ? 'Keeper’s reef' : 'Your reef'} ${who.board.length}/5</div>${cards}${empties}</div>`;
}

export function renderTitle(state) {
  const legend = Object.entries(SUITS).map(([key, s]) =>
    `<div class="legenditem" style="--suit:${s.colour}">${suitGlyph(key, 34)}<b>${s.label}</b><span>${s.gift}</span></div>`).join('');
  return `<div class="overlay title-screen">
    <div class="title-kicker">A CARD DUEL ON THE LIVING REEF</div>
    <h1 class="gametitle">TIDEBOUND<br>DUEL</h1>
    <p class="tagline">Out-play the Reef Keeper. Chain matching suits for <b>SURGE</b>,
      break its Shell guardians, and drain its <span class="heart">♥</span> 20 life before it drains yours.</p>
    <div class="legend">${legend}</div>
    <button id="playBtn" class="bigbtn">▶ &nbsp;Play the duel</button>
    <div class="controls">Click a card, then a target &nbsp;·&nbsp; Keys <b>1–5</b> select &nbsp;·&nbsp; <b>Space</b> play / confirm &nbsp;·&nbsp; <b>Enter</b> end turn</div>
  </div>`;
}

export function renderEndScreen(state) {
  const won = state.winner === 'you';
  return `<div class="overlay end-screen ${won ? 'victory' : 'defeat'}">
    <div class="endglyph">${suitGlyph(won ? 'moon' : 'coral', 84)}</div>
    <h1 class="endtitle">${won ? 'VICTORY!' : 'DEFEAT'}</h1>
    <p class="tagline">${won
      ? 'The Reef Keeper bows beneath the moonlit tide. The reef — and its pearls — are yours.'
      : 'The tide closes over your reef. The Keeper keeps its pearls… this time.'}</p>
    <div class="finalscore">
      <span>You <b class="heart">♥ ${Math.max(0, state.you.life)}</b></span>
      <span class="vs">—</span>
      <span>Reef Keeper <b class="heart">♥ ${Math.max(0, state.foe.life)}</b></span>
      <span class="turns">Turn ${state.turn}</span>
    </div>
    <button id="againBtn" class="bigbtn">${won ? '▶ &nbsp;Duel again' : '▶ &nbsp;Try again'}</button>
    <div class="controls">${won ? 'Victory screen — defeat awaits if your life reaches 0.' : 'Defeat screen — victory awaits if you drain the Keeper first.'}</div>
  </div>`;
}

export function renderTable(state, ui = {}) {
  const foeHand = state.foe.hand.map((_, i) => cardBack(i)).join('');
  const yourHand = state.you.hand.map((card, i) => cardFace(card, {
    zone: 'hand', big: true, affordable: state.you.pearls >= card.cost && state.you.board.length < 5,
    selected: ui.selectedHand === card.id, cls: 'inhand',
  }).replace('class="card', `data-key="${i + 1}" class="card`)).join('');
  const logLines = state.log.slice(-2).map((l) => `<div>${esc(l)}</div>`).join('');
  const turnText = state.phase === 'you' ? `Your turn ${state.turn} — play cards, then attack`
    : state.phase === 'foe' ? 'The Reef Keeper moves…' : '';
  return `
  <div class="felt">
    <div class="toprow">
      ${heroBar(state, state.foe, 'foe')}
      <div class="foehand" title="The Reef Keeper's hand (${state.foe.hand.length} cards)">${foeHand}<div class="handcount">Keeper’s hand · ${state.foe.hand.length}</div></div>
    </div>
    ${boardRow(state, state.foe, 'foe', ui)}
    <div class="midbar">
      <div class="turnbanner">${turnText}</div>
      <div class="log">${logLines}</div>
      <button id="endBtn" class="endbtn" ${state.phase !== 'you' ? 'disabled' : ''}>End turn ⏎</button>
    </div>
    ${boardRow(state, state.you, 'you', ui)}
    <div class="bottomrow">
      ${heroBar(state, state.you, 'you')}
      <div class="yourhand">${yourHand}<div class="handcount">Your hand · keys 1–${Math.min(7, state.you.hand.length)}</div></div>
    </div>
    ${ui.hint ? `<div class="hint">${esc(ui.hint)}</div>` : ''}
  </div>`;
}
