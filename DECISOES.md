# Decisões

As principais escolhas do projeto, com as alternativas e o motivo de cada uma.

## 1. Rollback, em vez de um jogador mandar o jogo ao outro

- **Alternativa:** a primeira versão usava um computador como anfitrião. Ele calculava o combate e enviava o resultado ao outro.
- **Motivo:** nesse modelo, só um dos jogadores joga sem atraso. Com rollback, cada um vê logo os seus próprios golpes.
- **Custo:** todos os aparelhos têm de calcular exatamente o mesmo. Por isso, as regras do jogo não podem usar o relógio nem o acaso do browser, e há testes só para confirmar isso.

## 2. Ligação direta entre jogadores, com o Firebase como plano B

- **Alternativa:** um servidor nosso a passar as mensagens.
- **Motivo:** a ligação direta é mais rápida e não obriga a pagar nem manter um servidor.
- **Custo:** algumas redes não a permitem. Os servidores de passagem grátis que experimentámos já não respondiam, por isso as mensagens passam pelo Firebase quando a ligação direta falha. Fica mais lento, mas dá para jogar.

## 3. Firebase, sempre no plano grátis

- **Alternativa:** um servidor e uma base de dados próprios.
- **Motivo:** o jogo é para amigos e não pode custar dinheiro. O Firebase dá o login, os dados e o alojamento sem servidor para manter.
- **Custo:** não há código nosso num servidor a confirmar quem ganhou. O ranking aceita vitórias inventadas, uma de cada vez. Para um ranking entre amigos, chega.

## 4. Sem motor de jogo nem framework

- **Alternativa:** um motor de jogos para o browser, como o Phaser.
- **Motivo:** o rollback precisa de guardar o combate inteiro e voltar atrás várias vezes por segundo. Isso é mais simples quando o estado é nosso e só tem dados.
- **Custo:** o desenho, os sons e as colisões tiveram de ser feitos de raiz.

## 5. Os lutadores têm todos os mesmos atributos

- **Alternativa:** dar vida, força e velocidade diferentes a cada um.
- **Motivo:** ninguém deve perder por ter escolhido um amigo mais fraco. O que muda são os golpes especiais.
- **Como se confirma:** `tests/winrate.js` põe o computador a jogar contra si próprio. O alvo é cada lutador ganhar entre 45% e 55% das vezes. Nas medições de 22 de dezembro de 2026, no nível Difícil, só o Tomás ficou acima, com 56% a 59%.

## 6. As piadas internas ficam

- **Alternativa:** fazer uma versão só com personagens inventadas para mostrar a outras pessoas.
- **Motivo:** o jogo foi feito para nós. Sem as nossas caras e piadas, deixava de ser este jogo.
- **Limite:** só entram caras de quem aceitou aparecer.

## 7. O site só é publicado se os testes passarem

- **Alternativa:** publicar cada alteração e corrigir depois.
- **Motivo:** basta um pequeno erro nas regras para os dois jogos ficarem diferentes a meio de um combate. Isso não se nota a jogar sozinho.
- **Custo:** cada publicação demora mais alguns minutos.

## O que ficou de fora

- **Repetições dos combates, modo história e desafios de treino:** não eram o que queríamos jogar.
- **Uma voz a anunciar as rondas:** o texto no ecrã chega.
