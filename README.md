# Tidebound Duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/bal-mond/tidebound-duel-20261218/rank.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/bal-mond/tidebound-duel-20261218/reward.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard)

An original card duel on a living reef: you against the Reef Keeper, an AI
that telegraphs its intent every turn. Static files, no build step, no
network — serve `game/` with any static HTTP server and open `index.html`.

## How to play

- Both heroes start at **20 life**. Drain the Keeper to 0 before it drains you.
- Each turn you gain a pearl (up to 8) and draw a card. Spend **pearls**
  (the blue cost bubble) to play cards onto your reef row (max 5).
- Cards show big **power** (orange) and **health** (red) numbers. A card can
  attack from the turn after it arrives — glowing cards are ready.
- Click a ready card, then click an enemy card or the Keeper's life total.
  Attackers and defenders trade damage.
- **Shell** cards are Guardians: they must be attacked before anything behind
  them, including the hero.
- Four tide suits, told apart by colour and shape, each with a gift:
  - **Wave** (blue crest) — chain it for Surge (below).
  - **Shell** (pink fan) — mend your hero for 2.
  - **Coral** (orange branches) — grow your whole reef +1/+1.
  - **Moon** (violet crescent) — draw a card.
- **SURGE:** playing a card whose suit matches the previous card you played
  this turn gives it +2 power and +1 health. Sequencing your hand matters.
- Watch the Keeper's **intent badge** (attack / mend / grow / dream / finish)
  and counter it: hold a Shell guardian when it wants to finish you, race it
  when it plans to mend.

## Controls

- Mouse: click a hand card, click again (or Space) to play it; click a ready
  reef card, then a target; **End turn** button when done.
- Keyboard: **1–5** select a hand card, **Space** play/confirm,
  **Enter** end turn, **Esc** cancel.

## Layout

- `game/index.html` — page and table styling
- `game/src/cards.js` — suit definitions, glyphs and the card pool
- `game/src/state.js` — rules: pearls, gifts, Surge, combat, staged shots
- `game/src/ai.js` — the Reef Keeper and its telegraphed intent
- `game/src/render.js` — table, hands, hero bars, title/win/loss screens
- `game/src/audio.js` — WebAudio synth effects (no audio files)
- `game/src/main.js` — input, turn flow, `?seed=` and `?shot=` modes

Screenshot modes: `?shot=title|table|duel|win|loss&seed=1`.
