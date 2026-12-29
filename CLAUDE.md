# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Luta dos Cria

Jogo de luta 2D original entre amigos (Rui, Tomás, Zé, Falcão) no browser, mais quatro personagens inventadas (Dona Rosa, Vito, O Pica, Kika). Vite + ES modules, canvas, sem framework. Online por rollback próprio sobre PeerJS. Site: https://ojogodoscria.web.app

O `docs/guia.md` tem teclas, modos e formatos online em detalhe, `docs/medicoes.md` os números do online e `DECISOES.md` o porquê das escolhas. Os READMEs (`README.md` em inglês, `README.pt.md` em português) dizem o mesmo: muda sempre os dois. **Não leias o repositório todo**: usa o mapa abaixo e abre só os ficheiros da tarefa.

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
| `src/render/hud.js`, `screens.js`, `popups.js` (textos que saltam: usa sempre `popup()`, que os arruma), `layout.js`, `effects.js`, `props.js`, `props2.js` (adereços e projécteis das personagens inventadas), `projectiles.js`, `camera.js` | HUD, ecrãs escolha/VS, partículas (`fx.*`), adereços |
| `src/input/controls.js` | `BINDINGS` (esquemas `solo`, `p1`, `p2`) e `KEY_LABELS`; o jogador pode mudá-las (`src/ui/keys.js`, `ldc.teclas`) |
| `src/input/touch.js`, `src/ui/touch.js`, `src/styles/touch.css` | telemóvel: estado do toque (entra em `readSolo()`), manípulo/botões por ecrã, estilos só com `body.touch`. Texto só para teclado leva a classe `k-only` |
| `src/audio/` | `music.js`, `sfx.js` (tudo gerado por código), `settings.js` (volumes, `ldc.som`) |
| `src/ai/cpu.js` | CPU (3 níveis) e boneco de treino |
| `src/net/lobby.js` | salas PeerJS, `PREFIX` da versão, API do lobby |
| `src/net/ice.js` | servidores STUN (não há TURN); `?relay=1` simula uma rede que não deixa ligar diretamente |
| `src/net/passagem.js` | plano B ao fim de 6 s: mensagens pela Realtime Database (`passagem/{sala}`), com a mesma cara de uma ligação PeerJS |
| `src/net/validate.js` | valida **tudo** o que chega de outro PC (`fromHost`, `fromGuest`, `fixCfg`) antes de tocar no jogo |
| `src/net/rollback.js`, `snapshot.js`, `spectate.js` | rollback em N lugares (`NET.slot`/`NET.n`), foto para quem entra a meio, espectadores |
| `src/ui/` | `menu.js`, `lobbyui.js`, `pause.js`, `tutorial.js`, `account.js`, `emotes.js`, `nick.js`, `moves.js`, `rooms.js` (salas abertas), `sound.js`, `keys.js` |
| `src/services/` | `firebase.js` (login Google/anónimo, salas públicas, Firestore), `history.js` (combates + ranking) |
| `src/config/firebase.js` | config da app web Firebase (projeto `ojogodoscria`) |
| `src/app/` | `state.js` (store `app`: G, mode, stage, team...), `loop.js`, `test-hooks.js` (`window.__TEST__`) |
| `index.html`, `src/styles/main.css` | menu e overlays HTML |

## Como as peças encaixam

- **Ciclo** (`src/app/loop.js`): 60 Hz fixos. Junta os inputs (teclado, comando, CPU) em bits `B`, chama `step(G, [i1, i2])` e depois `render(G)`. Todo o estado do combate está em `app.G`, que tem de ser clonável (`structuredClone`): só dados, sem funções.
- **Simulação → visual**: `src/game/` não desenha nem toca sons. Emite eventos com `ev(G, {k: ...})` e `handleEvents` (`src/render/effects.js`) transforma-os em partículas e som. Acaso dentro da simulação só com `rnd(G)`.
- **Rollback** (`rollback.js`): cada PC simula já com as teclas previstas dos outros; se a previsão falhar, volta a `NET.states[f]` e refaz os frames. A cada 60 frames comparam-se hashes (`hashG`), e se diferirem `NET.desync` fica ativo.
- **Lugares e lados**: um *lugar* (`NET.slot`) é uma pessoa, um *lado* (0/1) é um lutador em campo. Nas duplas há até 4 lugares para 2 lados; `sideInputs` + `G.ctl` fazem a conversão.
- **Salas** (`lobby.js`): o anfitrião é o centro da ligação e reencaminha tudo. Os espectadores (`spectate.js`) repetem o combate só com inputs confirmados.

## Regras técnicas

- `src/game/` **não** pode usar `Math.random`, `Math.sin`, `Date`, `performance` nem nada do browser: o rollback precisa que todos os PCs calculem igual.
- Mudaste algo em `src/game/` (ou no protocolo de rede)? Sobe o `PREFIX` em `src/net/lobby.js` (agora `lutadoscria-v62-`).
- Mensagem de rede ou campo novo (no lobby, no rollback ou no estado `G`)? Tem de entrar em `src/net/validate.js`, senão é deitado fora. Em `innerHTML`, tudo o que venha de fora passa por `esc()`.
- Só visual (partículas, tremor, animação) fica em `src/render/`.
- localStorage usa chaves `ldc.*` (`ldc.mapa`, `ldc.alcunha`, `ldc.salaCfg`, `ldc.lobbyPick`, `ldc.teclas`, `ldc.tutorialVisto`, `ldc.som`).

## Comandos

```bash
npm run dev            # http://localhost:5173 (é assim que o Rui testa)
npm test               # fuzz (determinismo) + team (modo dupla) + rematch (desforra) + bugs (os já corrigidos: empates, arremessos, foto a meio) + seguranca (mensagens de rede falsas) + textos (sobreposições) + balance — correr depois de mexer em src/game
node tests/team.js     # um teste só: corre o ficheiro diretamente (não há framework nem lint)
npm run build          # dist/ (site)
npm run build:single   # dist-single/index.html (ficheiro único, sem contas)
npm run test:browser   # smoke Playwright (CHROME_PATH=/opt/pw-browsers/chromium na cloud)
npm run bench:net      # rollback a 0/50/100/200 ms e 0/2/5% de perda, em Node (~25 s); falha se os dois jogos diferirem. Correr depois de mexer em src/net/rollback.js
npm run test:regras    # regras do Firestore nos emuladores (~30 s, precisa de Java). Correr depois de mexer em firestore.rules ou no que o jogo grava
node tests/winrate.js 400 2   # equilíbrio: % de vitórias CPU vs CPU entre todos (alvo 45–55%); nível 0–2
```

O `balance.js` só imprime tabelas (nunca falha): é preciso ler os números. O `test:browser` abre `dist-single/`, por isso faz `build:single` antes e falha se a luta não começar ou ninguém levar dano. Em cada PR e antes de publicar a `main` correm sozinhos o `npm test`, o `bench:net`, o `test:regras` e o `test:browser` (`.github/workflows/testes.yml`); os online não.

Testes online (`tests/net*.js`) usam `dist-single/` e um servidor PeerJS local:

```bash
npm run build:single
npx -y -p peer peerjs --host 127.0.0.1 --port 9000 &   # sem --host falha na cloud (não há IPv6)
CHROME_PATH=/opt/pw-browsers/chromium node tests/net.js   # rollback com atraso simulado
```

Os outros: `net-toque` (telemóvel com toque contra PC), `net-room` (3 pessoas), `net-tour` (torneio), `net-duplas`, `net-sair`, `net-volta` (religar), `net-rede` (redes que não deixam ligar, anfitrião sem rede), `net-desforra`, `net-ataque` (jogo alterado a atacar a sala). `net-passagem` precisa também dos emuladores do Firebase (comando no topo do ficheiro). `SITE=url node tests/net-site.js` prova tudo num site publicado (só com internet aberta, ex.: GitHub Actions).

## Deploy

- Push/merge na `main` → GitHub Action publica o site sozinho (só hosting), **se os testes passarem**. Cada PR tem um URL de pré-visualização publicado pelo bot.
- Mudanças em `firestore.rules` → o Rui tem de correr `npx firebase deploy --only firestore` (o contentor não chega ao firebase.google.com). Avisa-o. O mesmo para `database.rules.json` (`--only database`).
- Firestore: `users/{uid}/matches`, `ranking/{uid}` e `salas/{uid}` (salas públicas, uma por conta; aceita contas anónimas). Cada um só escreve o seu. As regras validam os campos: um campo novo no código tem de entrar também em `firestore.rules`.

## Para poupar contexto

- Lê só os ficheiros da tarefa; usa `grep` antes de abrir ficheiros grandes (`src/net/lobby.js`, `src/render/screens.js`).
- Não leias `package-lock.json`, `dist*/` nem `node_modules/`.
- Uma conversa por tarefa.
