# CLAUDE.md — Luta dos Cria

Jogo de luta 2D original entre amigos (Rui, Tomás, Zé, Falcão) no browser. Vite + ES modules, canvas, sem framework. Online por rollback próprio sobre PeerJS. Site: https://ojogodoscria.web.app

O `README.md` tem teclas, modos e formatos online em detalhe. **Não leias o repositório todo**: usa o mapa abaixo e abre só os ficheiros da tarefa.

## Regras do Rui (obrigatórias)

- Responder ao Rui em **português de Portugal**, curto e direto.
- Commits/pushes em branches de trabalho: OK sem perguntar.
- **NUNCA** commit, push ou merge na `main` sem OK explícito do Rui. Trabalho novo = branch novo + PR.
- Firebase tem de ficar no plano **Spark (grátis)**. Nada que precise de Blaze (Cloud Functions, etc.).
- Caras/fotos só de amigos que deram autorização. Jogo e arte originais (não copiar jogos existentes).

## Mapa do código

| Onde | O quê |
|---|---|
| `src/main.js` | ponto de entrada, liga tudo |
| `src/game/` | **simulação determinística** (`step.js` ciclo, `fighter.js`, `combat.js`, `hitboxes.js`, `state.js`, `input.js`) |
| `src/game/moves.js` | tabelas de golpes (s arranque, a ativos, r recuperação, hs/bs atordoamento) |
| `src/game/characters.js` | `CHARS`: id, nome, cores, roupa, especiais de cada lutador |
| `src/game/constants.js` | ecrã, física, bits dos botões `B`, tempos |
| `src/render/fighter.js` | desenho do corpo (`drawBody`, braços/pernas IK) e `ALTC` (cores alternativas em espelho) |
| `src/render/poses.js` | poses por golpe/estado |
| `src/render/stage.js`, `stages2.js` | mapas `rua`, `escola`, `parque` (`app.stage`) |
| `src/render/hud.js`, `screens.js`, `effects.js`, `props.js`, `projectiles.js`, `camera.js` | HUD, ecrãs escolha/VS, partículas (`fx.*`), adereços |
| `src/input/controls.js` | `BINDINGS` (esquemas `solo`, `p1`, `p2`) e `KEY_LABELS` |
| `src/ai/cpu.js` | CPU (3 níveis) e boneco de treino |
| `src/net/lobby.js` | salas PeerJS, `PREFIX` da versão, API do lobby |
| `src/net/rollback.js`, `spectate.js` | rollback em N lugares (`NET.slot`/`NET.n`), espectadores |
| `src/ui/` | `menu.js`, `lobbyui.js`, `pause.js`, `tutorial.js`, `account.js`, `emotes.js`, `nick.js`, `moves.js` |
| `src/services/` | `firebase.js` (login Google), `history.js` (combates + ranking) |
| `src/config/firebase.js` | config da app web Firebase (projeto `ojogodoscria`) |
| `src/app/` | `state.js` (store `app`: G, mode, stage, team...), `loop.js`, `test-hooks.js` (`window.__TEST__`) |
| `index.html`, `src/styles/main.css` | menu e overlays HTML |

## Regras técnicas

- `src/game/` **não** pode usar `Math.random`, `Math.sin`, `Date`, `performance` nem nada do browser: o rollback precisa que todos os PCs calculem igual.
- Mudaste algo em `src/game/` (ou no protocolo de rede)? Sobe o `PREFIX` em `src/net/lobby.js` (agora `lutadoscria-v58-`).
- Só visual (partículas, tremor, animação) fica em `src/render/`.
- localStorage usa chaves `ldc.*` (`ldc.mapa`, `ldc.alcunha`, `ldc.salaCfg`, `ldc.tutorialVisto`, `ldc.som`...).

## Comandos

```bash
npm run dev            # http://localhost:5173 (é assim que o Rui testa)
npm test               # fuzz (determinismo) + team (modo dupla) + balance — correr depois de mexer em src/game
npm run build          # dist/ (site)
npm run build:single   # dist-single/index.html (ficheiro único, sem contas)
npm run test:browser   # smoke Playwright (CHROME_PATH=/opt/pw-browsers/chromium na cloud)
node tests/winrate.js 400 3   # equilíbrio: % de vitórias CPU vs CPU entre todos (alvo 45–55%)
```

Testes online (`tests/net*.js`) usam `dist-single` + servidor peer local em `127.0.0.1:9000` (`?peerhost=&peerport=`): faz `build:single` e arranca um servidor `peer` antes.

## Deploy

- Push/merge na `main` → GitHub Action publica o site sozinho (só hosting). Cada PR tem um URL de pré-visualização publicado pelo bot.
- Mudanças em `firestore.rules` → o Rui tem de correr `npx firebase deploy --only firestore` (o contentor não chega ao firebase.google.com). Avisa-o.
- Firestore: `users/{uid}/matches` e `ranking/{uid}` (cada um só escreve o seu).

## Para poupar contexto

- Lê só os ficheiros da tarefa; usa `grep` antes de abrir ficheiros grandes (`src/net/lobby.js`, `src/render/screens.js`).
- Não leias `package-lock.json`, `dist*/` nem `node_modules/`.
- Uma conversa por tarefa.
