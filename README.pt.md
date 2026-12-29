# Luta dos Cria

[English](README.md) | Português

Um jogo de luta 2D online que corre no browser, no computador e no telemóvel. Fi-lo para jogar com os meus amigos: metade dos lutadores somos nós e as piadas são nossas. A outra metade são personagens inventadas.

**[Jogar em ojogodoscria.web.app](https://ojogodoscria.web.app)**. Não é preciso conta nem instalar nada. Carrega em **Fácil** para lutar contra o computador.

![Combate entre o Rui e o Vito, que acaba com o super do Rui e um K.O.](docs/luta.gif)

## O que faz

- **Combates:** oito lutadores com golpes especiais próprios, três mapas e um modo em que cada jogador escolhe dois lutadores.
- **Salas online:** até cinco pessoas entram com um link. Podem jogar à vez, fazer um pequeno torneio ou lutar dois contra dois, e quem espera vê em direto.
- **Telemóvel:** controlos de toque, nas mesmas salas que os computadores.
- **Conta, só para quem quiser:** histórico de combates e um ranking entre amigos.

![O jogo num telemóvel, com um manípulo à esquerda e seis botões à direita](docs/telemovel.png)

## Como funciona

O difícil num jogo de luta online é a distância: as teclas do outro jogador chegam sempre atrasadas. Este jogo não espera por elas. Adivinha as teclas que faltam e continua. Se adivinhou mal, volta atrás e recalcula os últimos frames antes de desenhar. Esta técnica chama-se rollback.

```mermaid
flowchart LR
  subgraph A["O teu computador ou telemóvel"]
    T["Teclado, toque<br>ou comando"] --> R["Rollback<br>adivinha, volta atrás, refaz"]
    R <--> S["Regras do jogo<br>60 frames por segundo"]
    S -->|eventos| D["Desenho e som"]
  end
  R <-->|"teclas, por WebRTC"| B["O outro jogador<br>corre o mesmo jogo"]
  A -.->|"contas, histórico, lista de salas"| F[("Firebase")]
```

- **As mesmas teclas dão o mesmo combate:** as regras do jogo, em [`src/game/`](src/game), nunca usam o relógio nem os números ao acaso do browser. Todos os aparelhos calculam o mesmo resultado, por isso durante o combate só é preciso enviar as teclas.
- **Rollback escrito para este jogo:** o [`rollback.js`](src/net/rollback.js) funciona com dois a quatro jogadores e avisa se os jogos ficarem diferentes.
- **Uma segunda forma de ligar:** algumas redes bloqueiam ligações diretas. Ao fim de seis segundos, o jogo passa a enviar as mensagens pelo Firebase, que é mais lento mas funciona.
- **Nada do que vem de outro jogador é aceite sem ver:** o [`validate.js`](src/net/validate.js) verifica cada mensagem antes de ela chegar ao jogo. Uma versão anterior deixava um jogo alterado correr código no browser de um amigo, e [um teste](tests/net-ataque.js) repete agora esse ataque.

Não há motor de jogo nem framework. Os lutadores, os mapas, a música e os efeitos são feitos por código, e só as caras são imagens.

## O que medi

**Os dois jogadores veem o mesmo combate?** Sim, nos 96 combates simulados de um minuto, com até 200 ms de atraso e 5% das mensagens perdidas. O estado completo dos dois jogos foi comparado em cada frame confirmado.

| Atraso, ida e volta | Mensagens perdidas | Correções por segundo | Máximo de frames refeitos de uma vez | Frames por segundo, pior jogador |
|---|---|---|---|---|
| 0 ms | 0% | 0,0 | 0 | 60,0 |
| 50 ms | 2% | 1,4 | 2 | 60,0 |
| 100 ms | 2% | 3,9 | 3 | 60,0 |
| 200 ms | 5% | 6,8 | 5 | 59,9 |

São jogadores controlados pelo computador numa rede simulada, não pessoas em redes reais. O `npm run bench:net` repete a medição, e [a tabela completa](docs/medicoes.md) tem os 12 casos.

**A segunda forma de ligar funciona?** Sim, mas nota-se que é mais lenta. Num teste automático de 27 de dezembro de 2026, com o Firebase verdadeiro, um jogador entrou em 8,9 segundos e jogou a 37 frames por segundo. Com ligação direta demorou 1,8 segundos e jogou a 60.

## Limites

- Ainda não medi combates entre pessoas nas redes de casa. É o próximo passo.
- Nenhum servidor confirma os resultados. Quem alterar o jogo pode registar vitórias falsas, e as regras da base de dados só o atrasam.
- Os testes automáticos só usam o Chromium. Falta ver bem o jogo no Safari de um iPhone a sério.

## Como correr

Precisas do [Node.js](https://nodejs.org) 20 ou mais recente.

```
git clone https://github.com/ruivski/luta-dos-cria.git
cd luta-dos-cria
npm install
npm run dev
```

O jogo abre em `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm test` | Testa as regras do jogo, os bugs já corrigidos e mensagens de rede falsas |
| `npm run bench:net` | Repete as medições do online |
| `npm run build:single && npm run test:browser` | Faz um combate num browser a sério (corre antes `npx playwright install chromium`, só uma vez) |

Os três correm em cada pull request, e o site só é publicado se passarem. O [guia do projeto](docs/guia.md) explica as pastas, as teclas, os modos e o Firebase.

## Como a IA foi usada

O Claude Code escreveu quase todo o código, e é por isso que a maioria dos commits está em nome dele. A minha parte foi escolher o que fazer, tomar as decisões e testar o jogo com os meus amigos. O [DECISOES.md](DECISOES.md) reúne as principais decisões e os motivos.

## Feito com

JavaScript, canvas e Vite. O PeerJS trata das ligações WebRTC, e o Firebase das contas, dos dados e do alojamento, tudo no plano grátis. O Playwright corre os testes no browser.

## Usar este código

Não há licença de código aberto. Podes ler o código à vontade, mas pede antes de o reutilizar. As caras são de pessoas reais que só aceitaram aparecer neste jogo, por isso não podem ser usadas noutro lado.
