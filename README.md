# Luta dos Cria

Jogo de luta 2D entre amigos (Rui, Tomás, Zé e Falcão), no browser, com online entre dois PCs.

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
| `npm test` | testes da simulação: determinismo, modo dupla e equilíbrio dos golpes |
| `npm run test:browser` | abre o jogo num browser e põe dois CPUs a lutar (precisa de `npx playwright install chromium`) |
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
  audio/                sons e música gerados por código
  ui/                   menu, pausa, bocas, conta e histórico
  services/             Firebase (login Google, histórico de combates)
  config/firebase.js    configuração da app web do Firebase
  app/                  estado partilhado, ciclo de jogo, ganchos para testes
  data/faces.js         caras dos lutadores
  assets/faces/         fotos recortadas (só de amigos que deram autorização)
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

## Modos

- **Escolha de lutador**: cada um escolhe no seu lado (`J` escolhe, `K` desfaz). Quando os dois estão prontos aparece COMEÇAR e só o jogador 1 (ou quem criou a sala) arranca. Se escolherem o mesmo, o segundo leva cores alternativas.
- **Desforra online**: os dois têm de aceitar (`J`); `K` volta à escolha.
- **Modo dupla** (caixa no menu): cada um escolhe 2 lutadores. Quem perde o combate passa ao segundo; quem ganha continua com a vida que tinha (+10%). Ganha quem deitar abaixo os dois do outro. Funciona contra o CPU, a dois no mesmo PC e online (quem cria a sala decide).
- **Online**: um cria a sala e os outros escrevem o código (até 5 pessoas). Dois lutam e os outros veem em direto; quem ganha fica e quem perde vai para o fim da fila ("rei da mesa"). Com só 2 pessoas há desforra (os dois aceitam). Cada um tem uma alcunha (com sessão usa o nome da conta). Todos têm de ter a mesma versão.
- **Torneio rápido**: no menu, em "Sala online", escolhe "torneio" antes de criar a sala. Quando estiverem todos (3 a 5), o anfitrião carrega em "Começar torneio": eliminatórias sorteadas, quem fica sem par passa à ronda seguinte, e no fim aparece o campeão. Uns segundos depois começa outro com quem estiver na sala. Teste: `node tests/net-tour.js` (precisa do servidor peer local, como o `net-room.js`).
- **Mapas**: Rua à noite, Sala de aula e Parque de dia (escolhe-se no menu; no online vale o de quem cria a sala).

## Regras importantes do código

- `src/game/` não pode usar `Math.random`, `Math.sin`, datas, nem nada do browser. O online com rollback depende de os dois PCs calcularem exatamente o mesmo. `npm test` confirma isso.
- Se mudares alguma coisa em `src/game/`, muda o `PREFIX` em `src/net/lobby.js` para que versões diferentes não se liguem entre si.
- O que é só visual (partículas, tremor, animações) fica em `src/render/`.
- Golpes: tabelas em `src/game/moves.js` (s = arranque, a = frames ativos, r = recuperação, hs/bs = atordoamento ao acertar/defender).

## Contas e histórico

Com sessão iniciada (Google), cada combate que acaba fica guardado em `users/{uid}/matches` no Firestore: modo, lutadores, adversário, vitória ou derrota. O botão **Histórico** mostra vitórias, derrotas, sequências, resultados por lutador e contra quem, com filtros (contra o CPU, online, mesmo PC; normal ou dupla).

**Ranking**: cada conta publica o seu resumo em `ranking/{uid}` (todos com sessão leem, só o próprio escreve). Se mudares `firestore.rules`, publica as regras com `npx firebase deploy --only firestore` (o deploy automático só faz o site).
Sem `src/config/firebase.js` preenchido o jogo funciona na mesma, só sem contas.

## Testar antes de ir para o site

O site só muda quando algo entra na `main`. As melhorias vão primeiro para um branch:

1. `git fetch` e `git checkout <nome-do-branch>`
2. `npm install` e `npm run dev`, abre http://localhost:5173 (o login Google funciona em localhost)
3. Ou usa o link de pré-visualização que o GitHub mete no pull request.
4. Quando estiver bom, faz-se merge do pull request para a `main` e o site atualiza sozinho.
