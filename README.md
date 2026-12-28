# Luta dos Cria

Jogo de luta 2D no browser, com online entre PCs e telemóveis. Fi-lo para jogar com os meus amigos: metade dos lutadores somos nós (Rui, Tomás, Zé e Falcão) e as piadas são nossas. A outra metade é inventada (Dona Rosa, Vito, O Pica e Kika).

**[Jogar em ojogodoscria.web.app](https://ojogodoscria.web.app)**: não precisa de conta. Carrega em **Fácil** para lutar já contra o computador.

![Rui contra Vito: o super do Rui e o K.O.](docs/luta.gif)

## Como funciona

O difícil num jogo de luta online é a distância: a tecla do outro chega sempre atrasada. Aqui cada PC não espera. Adivinha a tecla que falta, continua a jogar e, se adivinhou mal, volta atrás e refaz os últimos frames antes de desenhar (*rollback*).

```mermaid
flowchart LR
  subgraph A["O teu PC ou telemóvel"]
    T["Teclas, toque ou comando"] --> R["Rollback<br/>prevê, volta atrás e refaz"]
    R <--> S["Simulação<br/>60 frames por segundo"]
    S -->|eventos| D["Desenho e som"]
  end
  R <-->|"só teclas, por WebRTC"| B["O outro jogador<br/>corre o mesmo jogo"]
  A -.->|"contas, histórico, lista de salas"| F[("Firebase")]
```

- **Simulação determinística** (`src/game/`): com as mesmas teclas, dá o mesmo combate em qualquer PC. Por isso só as teclas passam pela rede.
- **Rollback próprio** (`src/net/rollback.js`): escrito de raiz, para 2 a 4 jogadores, com aviso se os jogos ficarem diferentes.
- **Salas até 5 pessoas** (`src/net/lobby.js`): quem cria a sala é o centro da ligação. Os outros podem ver em direto e entrar a meio.
- **Nada do que chega de fora é aceite sem validar** (`src/net/validate.js`), e as regras do Firestore limitam o que cada conta pode escrever.
- **Sem motor de jogo nem framework**: JavaScript, canvas e Vite. O desenho e o som são feitos por código; só as caras são imagens.

### Números

Em 96 combates simulados de 60 s, até 200 ms de ping e 5% de perda, os dois jogos ficaram iguais em todos os frames. A 100 ms refazem-se cerca de 4 vezes por segundo, quase sempre um frame só. `npm run bench:net` repete a medição e corre antes de cada publicação ([tabela completa](#medições-do-online)).

### Limites

- Os números são de computadores a jogar numa rede simulada, não de pessoas em redes reais.
- Não há servidor a arbitrar: quem alterar o jogo pode registar vitórias falsas no ranking. As regras só travam o abuso em massa.
- Quando as redes não deixam ligar diretamente, as mensagens passam pelo Firebase e o jogo fica mais lento.

Feito com apoio de IA (Claude Code).

## Começar

Precisas do [Node.js](https://nodejs.org) (versão 20 ou mais recente).

```bash
npm install        # uma vez, instala as dependências
npm run dev        # abre o jogo em http://localhost:5173 e recarrega sozinho quando mudas o código
```

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | gera o site em `dist/` (é isto que vai para o Firebase) |
| `npm run build:single` | gera `dist-single/index.html`, um ficheiro só para mandar a um amigo (sem contas) |
| `npm test` | testes da simulação: determinismo, modo dupla, desforra, bugs já corrigidos e equilíbrio dos golpes |
| `npm run test:browser` | abre o jogo num browser e põe dois CPUs a lutar (precisa de `npx playwright install chromium`) |
| `npm run bench:net` | mede o online com vários pings e perdas (ver [Medições do online](#medições-do-online)) |
| `npm run deploy` | gera o site e publica no Firebase (precisa de `npx firebase login` uma vez) |

## Pastas

```
index.html              página (menu, pausa, ajudas); o jogo é desenhado num <canvas>
src/
  main.js               ponto de entrada: liga tudo
  game/                 SIMULAÇÃO determinística (regras, golpes, rondas). Corre igual nos dois PCs.
  render/               desenho: cenário, lutadores, adereços, efeitos, HUD, ecrãs de escolha/VS
  input/                teclado e comando; esquemas de teclas em input/controls.js
  ai/                   computador e boneco de treino
  net/                  online: salas (PeerJS) e rollback
  audio/                sons e música gerados por código (música só nos combates; M silencia; volumes em ldc.som)
  ui/                   menu, pausa, bocas, conta e histórico
  services/             Firebase (login Google, histórico de combates)
  config/firebase.js    configuração da app web do Firebase
  app/                  estado partilhado, ciclo de jogo, ganchos para testes
  data/faces.js         caras dos lutadores
  assets/faces/         fotos recortadas (só de amigos que deram autorização) e caras desenhadas das personagens inventadas (originais em desenhos/*.svg)
  styles/main.css
tests/                  testes (Node e Playwright)
firebase.json           alojamento + regras
firestore.rules         quem pode ler/escrever na base de dados
```

## Teclas

**Contra o CPU, treino e online** (uma mão de cada lado):
`W A S D` mexer · `J` soco · `K` pontapé · `L` especial · `R` ou `I` super · `E` ou `U` arremesso · `Shift` ou `Espaço` defender (com frente/trás rola) · `1`–`4` bocas · `Esc` pausa.
As teclas antigas (`F G H`) continuam a funcionar.

**2 jogadores no mesmo PC**: jogador 1 `WASD F G H R E Shift esq.`, jogador 2 `setas , . - L K Shift dir.`.

Para mudar teclas: `src/input/controls.js` (tabela `BINDINGS` e textos em `KEY_LABELS`).

## Telemóvel

Abre o site no telemóvel: ao primeiro toque aparecem o manípulo (esquerda) e os botões (direita). Na escolha toca-se na cara (outra vez para escolher).
Joga-se deitado; ao alto aparece um aviso para rodar (os menus funcionam das duas maneiras). Na sala, **Convidar** manda um link (`?sala=CÓDIGO`) e tanto faz se o amigo abre no PC ou no telemóvel.
No Android entra em ecrã inteiro sozinho; no iPhone é com Partilhar > Adicionar ao ecrã principal.
Com um teclado ligado os botões escondem-se. Teste: `tests/net-toque.js`.

## Modos

- **Escolha de lutador**: cada um escolhe no seu lado (`J` escolhe, `K` desfaz). Quando os dois estão prontos aparece COMEÇAR e só o jogador 1 (ou quem criou a sala) arranca. Se escolherem o mesmo, o segundo leva cores alternativas.
- **Desforra online**: os dois têm de aceitar (`J`); `K` volta à escolha.
- **Modo dupla** (caixa no menu): cada um escolhe 2 lutadores. Quem perde o combate passa ao segundo; quem ganha continua com a vida que tinha (+10%). Ganha quem deitar abaixo os dois do outro. Funciona contra o CPU, a dois no mesmo PC e online (quem cria a sala decide).
- **Online (lobby)**: quem carrega em "Criar sala online" é o anfitrião e fica no lobby com o código. Os amigos entram com o código (até 5). No lobby cada um escolhe o lutador e marca "pronto"; o anfitrião escolhe as regras e carrega em COMEÇAR quando estão todos prontos.
  - Formatos: **rei da mesa** (dois lutam, os outros veem em direto; quem ganha fica), **torneio** (eliminatórias sorteadas, no fim o campeão e volta-se ao lobby) e **duplas** (até 4, 2 por equipa; quando o lutador de um cai entra o do colega; quem está sozinho joga com os dois).
  - Também se escolhe: nº de pessoas (2 a 5), modo normal/dupla, mapa (ou à sorte), rondas (1, melhor de 3 ou de 5) e tempo por ronda (60 s, 99 s ou sem tempo).
  - O anfitrião pode expulsar alguém e trocar as equipas. No Esc tem "Voltar todos ao lobby". Todos têm de ter a mesma versão.
  - Testes (precisam do servidor peer local): `tests/net.js`, `tests/net-room.js`, `tests/net-tour.js`, `tests/net-duplas.js`.
- **Mapas**: Rua à noite, Sala de aula e Parque de dia (escolhe-se no menu; no online vale o de quem cria a sala).

## Regras importantes do código

- `src/game/` não pode usar `Math.random`, `Math.sin`, datas, nem nada do browser. O online com rollback depende de os dois PCs calcularem exatamente o mesmo. `npm test` confirma isso.
- Se mudares alguma coisa em `src/game/`, muda o `PREFIX` em `src/net/lobby.js` para que versões diferentes não se liguem entre si.
- O que é só visual (partículas, tremor, animações) fica em `src/render/`.
- Golpes: tabelas em `src/game/moves.js` (s = arranque, a = frames ativos, r = recuperação, hs/bs = atordoamento ao acertar/defender).

## Medições do online

`npm run bench:net` põe dois jogadores a lutar com o rollback verdadeiro (`src/net/rollback.js`), em Node, com relógio virtual e uma rede simulada com semente, por isso a tabela sai igual de cada vez que corre:

| Ping | Perda | Atraso das teclas (frames) | Rollbacks/s | Frames refeitos p95 / máx. | Esperas/min | Frames/s (pior jogador) | Frames diferentes |
|---|---|---|---|---|---|---|---|
| 0 ms | 0% | 1 | 0,0 | 0 / 0 | 0,0 | 60,0 | 0 em 28800 |
| 0 ms | 2% | 1 | 0,1 | 1 / 1 | 0,0 | 60,0 | 0 em 28800 |
| 0 ms | 5% | 1 | 0,2 | 1 / 2 | 0,2 | 60,0 | 0 em 28796 |
| 50 ms | 0% | 2 | 1,3 | 1 / 1 | 0,0 | 60,0 | 0 em 28795 |
| 50 ms | 2% | 2 | 1,4 | 1 / 3 | 0,1 | 60,0 | 0 em 28794 |
| 50 ms | 5% | 2 | 1,6 | 1 / 3 | 0,4 | 60,0 | 0 em 28791 |
| 100 ms | 0% | 3 | 3,9 | 1 / 1 | 0,0 | 60,0 | 0 em 28792 |
| 100 ms | 2% | 3 | 4,0 | 1 / 3 | 0,0 | 60,0 | 0 em 28791 |
| 100 ms | 5% | 3 | 4,0 | 2 / 3 | 0,2 | 60,0 | 0 em 28791 |
| 200 ms | 0% | 4 | 6,9 | 4 / 4 | 1,0 | 60,0 | 0 em 28769 |
| 200 ms | 2% | 4 | 6,8 | 4 / 5 | 2,3 | 60,0 | 0 em 28758 |
| 200 ms | 5% | 4 | 6,9 | 4 / 5 | 5,1 | 59,9 | 0 em 28737 |

- São 96 combates de 60 s entre CPUs no Difícil (8 por linha), com todos os lutadores. "Frames diferentes" compara o estado inteiro dos dois jogos em cada frame confirmado.
- O ping é ida e volta, com ±15% de variação. A perda é pior do que na realidade: aqui a mensagem nunca chega; no jogo o canal do PeerJS volta a mandá-la e só chega mais tarde.
- Falha se os dois jogos ficarem diferentes, se um parar ou se ninguém bater. No fim estraga um jogo de propósito para confirmar que a comparação apanha.
- Não mede o desenho nem redes verdadeiras. Pessoas carregam nas teclas de outra maneira, por isso os rollbacks por segundo são indicativos.
- Só um caso: `node tests/bench-net.js 120 10` (120 ms de ping, 10% de perda).

## Contas e histórico

Com sessão iniciada (Google), cada combate que acaba fica guardado em `users/{uid}/matches` no Firestore: modo, lutadores, adversário, vitória ou derrota. O botão **Histórico** mostra vitórias, derrotas, sequências, resultados por lutador e contra quem, com filtros (contra o CPU, online, mesmo PC; normal ou dupla).

**Ranking**: cada conta publica o seu resumo em `ranking/{uid}` (todos com sessão leem, só o próprio escreve). Se mudares `firestore.rules`, publica as regras com `npx firebase deploy --only firestore` (o deploy automático só faz o site).
Sem `src/config/firebase.js` preenchido o jogo funciona na mesma, só sem contas.

## Segurança do Firebase (grátis, plano Spark)

- `firestore.rules`: salas só com campos válidos e uma por conta (`salas/{uid}`; sem sessão da Google o jogo usa uma conta anónima invisível — ligar "Anónimo" em Authentication);
  alcunhas/nomes com tamanho máximo; ranking só sobe 1 combate de cada vez e no máximo um a cada 10 s.
  Testar as regras: emulador (`npx firebase emulators:exec --only firestore ...`). Depois de mudar: `npx firebase deploy --only firestore:rules`.
- Salas velhas: política TTL no campo `t` da coleção `salas` (Google Cloud console > Firestore > Time-to-live), com 1 hora de margem.
- App Check: chave do site reCAPTCHA v3 em `appCheckSiteKey` (`src/config/firebase.js`). Vazia = desligado.
  Domínios da chave: `ojogodoscria.web.app`, `ojogodoscria.firebaseapp.com`, `localhost`.
  Só ligar "Impor" (Enforce) no Firestore depois de ver nas métricas que os pedidos chegam "verificados".

## Testar antes de ir para o site

O site só muda quando algo entra na `main`. As melhorias vão primeiro para um branch:

1. `git fetch` e `git checkout <nome-do-branch>`
2. `npm install` e `npm run dev`, abre http://localhost:5173 (o login Google funciona em localhost)
3. Ou usa o link de pré-visualização que o GitHub mete no pull request.
4. Quando estiver bom, faz-se merge do pull request para a `main` e o site atualiza sozinho.
