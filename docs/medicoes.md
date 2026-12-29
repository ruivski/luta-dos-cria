# Medições do online

`npm run bench:net` põe dois jogadores a lutar com o rollback verdadeiro (`src/net/rollback.js`), em Node, com relógio virtual e uma rede simulada com semente, por isso a tabela sai igual de cada vez que corre:

| Ping | Perda | Atraso das teclas (frames) | Rollbacks/s | Frames refeitos p95 / máx. | Esperas/min | Frames/s (pior jogador) | Frames diferentes |
|---|---|---|---|---|---|---|---|
| 0 ms | 0% | 1 | 0,0 | 0 / 0 | 0,0 | 60,0 | 0 em 28800 |
| 0 ms | 2% | 1 | 0,1 | 1 / 1 | 0,0 | 60,0 | 0 em 28800 |
| 0 ms | 5% | 1 | 0,2 | 1 / 2 | 0,2 | 60,0 | 0 em 28796 |
| 50 ms | 0% | 2 | 1,3 | 1 / 1 | 0,0 | 60,0 | 0 em 28795 |
| 50 ms | 2% | 2 | 1,4 | 1 / 2 | 0,1 | 60,0 | 0 em 28794 |
| 50 ms | 5% | 2 | 1,6 | 1 / 2 | 0,4 | 60,0 | 0 em 28791 |
| 100 ms | 0% | 3 | 3,9 | 1 / 1 | 0,0 | 60,0 | 0 em 28792 |
| 100 ms | 2% | 3 | 3,9 | 1 / 3 | 0,0 | 60,0 | 0 em 28791 |
| 100 ms | 5% | 3 | 3,9 | 2 / 3 | 0,2 | 60,0 | 0 em 28791 |
| 200 ms | 0% | 4 | 6,9 | 4 / 4 | 1,0 | 60,0 | 0 em 28769 |
| 200 ms | 2% | 4 | 6,9 | 4 / 5 | 2,3 | 60,0 | 0 em 28758 |
| 200 ms | 5% | 4 | 6,8 | 4 / 5 | 5,1 | 59,9 | 0 em 28737 |

- São 96 combates de 60 s entre CPUs no Difícil (8 por linha), com todos os lutadores. "Frames diferentes" compara o estado inteiro dos dois jogos em cada frame confirmado.
- O ping é ida e volta, com ±15% de variação. A perda é pior do que na realidade: aqui a mensagem nunca chega; no jogo o canal do PeerJS volta a mandá-la e só chega mais tarde.
- Falha se os dois jogos ficarem diferentes, se um parar ou se ninguém bater. No fim estraga um jogo de propósito para confirmar que a comparação apanha.
- Não mede o desenho nem redes verdadeiras. Pessoas carregam nas teclas de outra maneira, por isso os rollbacks por segundo são indicativos.
- Só um caso: `node tests/bench-net.js 120 10` (120 ms de ping, 10% de perda).
