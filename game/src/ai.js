// ai.js — the Reef Keeper: a readable opponent. Its intent is telegraphed
// on screen (attack / grow / mend / dream) and it plays by simple,
// counterable rules: match suits for Surge, trade up, finish when it can.
import { canPlay, playCard, attack, guardians, log } from './state.js';

export function keeperIntent(state) {
  const foe = state.foe;
  const readyPower = foe.board.filter((c) => c.ready).reduce((s, c) => s + c.power, 0);
  if (readyPower >= state.you.life && !guardians(state.you).length) return { icon: '⚔', text: 'Intent: FINISH YOU' };
  if (foe.life <= 8 && foe.hand.some((c) => c.suit === 'shell')) return { icon: '✚', text: 'Intent: MEND' };
  if (foe.board.length >= 3 && foe.hand.some((c) => c.suit === 'coral')) return { icon: '✿', text: 'Intent: GROW REEF' };
  if (foe.hand.some((c) => c.suit === 'moon')) return { icon: '☾', text: 'Intent: DREAM' };
  return { icon: '⚔', text: 'Intent: ATTACK' };
}

// One full Reef Keeper turn, as a list of steps the UI plays back with
// pauses so the player can watch each card land and each attack lunge.
export function keeperPlan(state) {
  const steps = [];
  const foe = state.foe;
  // Play cards: prefer continuing a suit chain (Surge), then biggest first.
  let guard = 0;
  while (guard++ < 8) {
    const playable = foe.hand.filter((c) => canPlay(foe, c));
    if (!playable.length) break;
    playable.sort((a, b) =>
      ((b.suit === foe.lastSuit) - (a.suit === foe.lastSuit)) ||
      (b.cost - a.cost) || (b.power - a.power));
    const card = playable[0];
    steps.push(() => playCard(state, foe, card));
    // Apply now so later planning sees the true board; UI re-renders per step.
    steps[steps.length - 1]();
    steps[steps.length - 1] = () => {};
    if (state.winner) return steps;
  }
  // Attack: break Shell guardians, take free trades, else hit the hero.
  for (const attacker of [...foe.board]) {
    if (!attacker.ready || state.winner) continue;
    const walls = guardians(state.you);
    let target = null;
    if (walls.length) target = walls.sort((a, b) => a.health - b.health)[0];
    else {
      const killable = state.you.board.filter((c) => c.health <= attacker.power && c.power >= 3);
      if (killable.length && attacker.health > killable[0].power) target = killable[0];
    }
    const t = target;
    attack(state, foe, attacker, t);
    steps.push(() => {});
    if (!foe.board.includes(attacker) && t) log(state, 'The Keeper trades a minion away.');
  }
  return steps;
}
