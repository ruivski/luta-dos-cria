# Luta dos Cria

English | [Português](README.pt.md)

An online 2D fighting game that runs in the browser, on computers and phones. I made it to play with my friends: half of the fighters are us, and the jokes are ours. The other half are invented characters.

**[Play it at ojogodoscria.web.app](https://ojogodoscria.web.app)**. No account or install needed. Press **Fácil** (easy) to fight the computer.

![A fight between Rui and Vito that ends with Rui's super move and a knockout](docs/luta.gif)

*The game is in Portuguese because its players are.*

## What it does

- **Fights:** eight fighters with their own special moves, three maps, and a mode where each player picks two fighters.
- **Online rooms:** up to five people join with a link. They can take turns, play a small tournament or fight two against two, and those waiting watch live.
- **Phones:** touch controls, in the same rooms as computers.
- **Accounts, if you want one:** match history and a ranking among friends.

![The game on a phone, with a joystick on the left and six buttons on the right](docs/telemovel.png)

## How it works

The hard part of an online fighting game is distance: the other player's key presses always arrive late. This game doesn't wait for them. It guesses the missing keys and carries on. If a guess was wrong, it goes back and recalculates the last few frames before drawing. This technique is called rollback.

```mermaid
flowchart LR
  subgraph A["Your computer or phone"]
    T["Keyboard, touch<br>or controller"] --> R["Rollback<br>guess, go back, redo"]
    R <--> S["Game rules<br>60 frames per second"]
    S -->|events| D["Drawing and sound"]
  end
  R <-->|"key presses, over WebRTC"| B["The other player<br>runs the same game"]
  A -.->|"accounts, history, room list"| F[("Firebase")]
```

- **Same keys, same fight:** the game rules in [`src/game/`](src/game) never use the clock or the browser's random numbers. Every device calculates the same result, so during a fight only key presses need to be sent.
- **Rollback written for this game:** [`rollback.js`](src/net/rollback.js) handles two to four players and warns if their games ever differ.
- **A second way to connect:** some networks block direct connections. After six seconds the game sends its messages through Firebase instead, which is slower but works.
- **Nothing from another player is trusted:** [`validate.js`](src/net/validate.js) checks every message before it reaches the game. An earlier version let a modified game run code in a friend's browser, and [a test](tests/net-ataque.js) now repeats that attack.

There is no game engine or framework. The fighters, maps, music and sound effects are made by code, and only the faces are images.

## What I measured

**Do both players see the same fight?** Yes, in all 96 simulated one-minute matches, with up to 200 ms of delay and 5% of messages lost. The full state of both games was compared on every confirmed frame.

| Round-trip delay | Messages lost | Corrections per second | Most frames redone at once | Frames per second, slower player |
|---|---|---|---|---|
| 0 ms | 0% | 0.0 | 0 | 60.0 |
| 50 ms | 2% | 1.4 | 2 | 60.0 |
| 100 ms | 2% | 3.9 | 3 | 60.0 |
| 200 ms | 5% | 6.8 | 5 | 59.9 |

These are computer players on a simulated network, not people on real ones. `npm run bench:net` repeats the measurement, and [the full table](docs/medicoes.md) (in Portuguese) has all 12 cases.

**Does the second way to connect work?** Yes, but it is noticeably slower. In one automated test on 27 December 2026, using the real Firebase, a player joined in 8.9 seconds and played at 37 frames per second. A direct connection took 1.8 seconds and ran at 60.

## Limits

- I haven't measured matches between real people on their home networks yet. That is the next step.
- No server checks the results. Someone who modifies the game can record false wins, and the database rules only slow them down.
- Automated tests use Chromium only. Safari on a real iPhone still needs a proper check.

## Running it

You need [Node.js](https://nodejs.org) 20 or newer.

```
git clone https://github.com/ruivski/luta-dos-cria.git
cd luta-dos-cria
npm install
npm run dev
```

The game opens at `http://localhost:5173`.

| Command | What it does |
|---|---|
| `npm test` | Tests the game rules, fixed bugs and fake network messages |
| `npm run bench:net` | Repeats the online measurements |
| `npm run build:single && npm run test:browser` | Plays a fight in a real browser (run `npx playwright install chromium` once first) |

All three run on every pull request, and the site is only published if they pass. The [project guide](docs/guia.md) (in Portuguese) covers folders, controls, game modes and Firebase.

## How AI was used

Claude Code wrote almost all of the code, which is why most commits are in its name. My part was choosing what to build, making the decisions and testing the game with my friends. [DECISOES.md](DECISOES.md) (in Portuguese) lists the main decisions and the reasons for them.

## Built with

JavaScript, HTML canvas and Vite. PeerJS handles the WebRTC connections, and Firebase handles accounts, data and hosting, all on its free plan. Playwright runs the browser tests.

## Using this code

There is no open-source licence. You are welcome to read the code, but please ask before reusing it. The faces belong to real people who agreed to appear in this game only, so they can't be used anywhere else.
