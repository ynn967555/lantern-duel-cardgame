# Lantern Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ynn967555/lantern-duel-cardgame/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ynn967555/lantern-duel-cardgame/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original tiny card duel, built for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

Out-light the Keeper: both lanterns start at 30. Four suits, told apart by
colour and shape — ◆ Ember hits, ● Tide shields, ▲ Leaf heals, ★ Star draws.
Spend 3 sparks ✦ a turn, chain the same suit for +2 power, and read the
Keeper's declared intent to counter it before it lands.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.
Click cards or press keys 1–5; Enter ends your turn.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
