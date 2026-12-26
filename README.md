# Avalorie World

Mundo de jogos do **Canal Avalorie**, para celular e computador. A pessoa cria um `@` e um personagem, passeia pela Vila do Reino de Avalorie e entra nos jogos pelo portal.

Canvas 2D ilustrado, JavaScript puro e Web Audio. Não precisa instalar nada para jogar. Sem o Supabase, tudo funciona e fica salvo só no aparelho.

## Colocar no ar (GitHub Pages)

1. Em **Settings > Pages**, em **Source**, escolha **GitHub Actions**.
2. Envie qualquer mudança para a branch `main`, ou rode **Actions > Publicar no GitHub Pages > Run workflow**.
3. O endereço do jogo aparece na própria execução.

## Ligar o Supabase

1. Crie um projeto no Supabase.
2. Em **Authentication > Sign In / Providers**, ligue **Allow anonymous sign-ins**. O jogo usa isso no lugar do e-mail: a pessoa entra só com `@` e senha.
3. No **SQL Editor**, rode os arquivos de `supabase/migrations/`, nesta ordem:
   1. `20261225000000_avalorie_world.sql`
   2. `20261225000100_jogadores_simulados.sql`
   3. `20261226000000_adm_e_show.sql`
   4. `20261226120000_jogos_novos.sql`
   5. `20261226200000_despedida.sql`
   6. `20261227000000_portal_expansao.sql`
   7. `20261227120000_melodia.sql`
4. No GitHub, em **Settings > Secrets and variables > Actions > Variables**, crie `SUPABASE_URL` e `SUPABASE_ANON_KEY` (a chave **publishable** ou **anon**).
5. Rode o workflow de novo.

**Nunca** use a chave `service_role` ou `secret` aqui. O build para se encontrar uma.

## Conta ADM (só uma)

1. Rode a migration `20261226000000_adm_e_show.sql` e publique o site.
2. No jogo, crie a sua conta com `@` e senha, como qualquer jogador.
3. No **SQL Editor** do Supabase, rode uma vez, trocando pelo seu `@`:
   ```sql
   select private.tornar_adm('seu_usuario');
   ```
4. Saia e entre de novo no jogo. No menu de pausa aparece **Painel ADM**: ensaiar o show, mudar relógio e clima, e simular convite, sala cheia e NPC ocupado.

O banco só aceita um ADM. Rodar de novo com outro `@` troca de dono. Essa função só funciona no SQL Editor, nunca pelo jogo.

## Músicas

- **Travessia de Avalorie** toca no jogo todo: `public/assets/musica/travessia-de-avalorie.mp3`.
- **Janelas da Paz** é a surpresa do show e **não fica neste repositório**, que é público. Ela vai para o cofre privado `show` do Supabase: entre com a conta ADM, abra **Painel ADM** e use **Enviar a música do show para o cofre**. O banco só entrega o arquivo para o ADM, ou para jogadores com conta de 31/12 às 23:50 até o fim de 01/01 (Brasília).
- A letra na tela é lida de dentro do MP3. Os tempos de cada verso ficam em `VERSOS`, em `src/vila/show.js`.

## Rodar e enviar mudanças pelo computador

```bash
npm start            # abre em http://localhost:8080
npm run build        # gera dist/ usando o .env
npm run test:banco   # testa as regras do banco (precisa do PostgreSQL instalado)

git add -A
git commit -m "Descreva a mudança"
git push
```

## Organização

| Pasta | O que tem |
|---|---|
| `src/config.js` | Configuração pública |
| `src/core/` | Gráficos, áudio, progresso salvo e relógio da virada |
| `src/art/` | Cenários, Luiz Fernando, Gabriella e personagens criados |
| `src/net/` | Supabase, Realtime e modo local |
| `src/vila/` | Vila, NPCs, show e segredos |
| `src/games/` | Jogo Principal (com dupla e Especial), Corrida, Pet, 01/01, Impostor, Corredeira, Baile, Pescaria, Fut, Ascensão, Morro, Pipas e Sinuca |
| `src/ui/` | Conta, criador, loja, rankings, telas e controles |
| `public/assets/` | Imagens originais, sem alteração, e a música base |
| `public/assets/derivados/` | Vila sem as pessoas, versões de sol e chuva, e as peças dos personagens (rostos, cabelos, roupas, acessórios e o casal) recortadas da arte |
| `supabase/migrations/` | Tabelas, funções, RLS e jogadores simulados |

## Regras que vale conhecer

- **Horário:** a virada segue o horário de Brasília. O Especial abre para quem participou do show. O modo de 01/01 fecha à meia-noite do dia 02/01.
- **Ranking Global:** soma dos recordes de cada jogo, dividida por 10.
- **Dupla:** cada `@` recebe metade dos pontos, arredondada para baixo.
- **Painel ADM:** muda relógio e clima só no aparelho do ADM. Durante o teste, pontos e trajes não são gravados.
- **Missões do dia:** três por dia, iguais para todos, com presente diário. Mudam à meia-noite de Brasília.
- **Pets:** a comida é comprada com moedas no Mercadinho. Preços e efeitos ficam em `COMIDAS` e `PETITENS`, em `src/games/pet.js`.
- **Explosão da Virada:** enche com inimigos, moedas e combos. No PC é a tecla R.
- **Corredeira, Baile e Pescaria:** ficam em `src/games/`. Para valerem no ranking online, rode `20261226120000_jogos_novos.sql` no Supabase.
- **Fut, Ascensão, Morro, Pipas e Sinuca:** jogos originais do Avalorie. Para valerem no ranking online, rode `20261227000000_portal_expansao.sql`.
- **Futebol de times:** `src/games/futtime.js` (criador, partida rápida, temporada e sala). O 1x1 fica em `src/games/fut.js`.
- **Salto da Melodia:** músicas em `MUSICAS` e timbres em `TIMBRES`, em `src/games/melodia.js`. São melodias em domínio público e uma original.
- **Duelo na sala:** Fut e Pipas desafiam alguém que está na mesma vila (`src/games/versus.js`). O convite por `@` é só do Jogo Principal.
- **Loja de pipas:** preços e força de cada pipa e linha ficam em `PIPAS` e `LINHAS`, em `src/games/pipas.js`. A batida é gerada em `src/core/audio.js` (`batePipa`).
- **Equipe Técnica:** o uniforme só é aceito pelo servidor na conta ADM.
- **Conversa escrita:** em `src/vila/conversa.js`. O jogo reconhece o assunto e monta a resposta no próprio aparelho, sem IA externa e sem enviar o texto. Para ensinar um assunto novo, acrescente uma linha em `TEMAS`.
- **Despedida (03/01, 17h):** o áudio é enviado pelo Painel ADM e fica no cofre até 16h45. A data está em `src/config.js` (`DESPEDIDA`). Com `DESPEDIDA_FECHA: false`, dá para voltar à vila depois.
- **Mapa aberto:** castelo, barco, outra margem e água em `src/vila/mapa.js`.
- **Visitantes fictícios:** um ou dois por vez, com agenda pelo relógio, em `src/vila/visitantes.js`. Ninguém aparece em duas salas.
- **Clima:** Tarde Dourada, Noite Estrelada e Chuva se alternam pelo relógio, iguais para todos. Perto da virada é sempre noite aberta.

## Segurança

- O jogo não escreve direto nas tabelas. Tudo passa por funções que conferem de quem é a sessão, com RLS ligado.
- As senhas ficam embaralhadas (bcrypt) em um schema que a API não acessa. Não há recuperação de senha, porque não pedimos e-mail.
- Não existe chat entre jogadores. O que se escreve para Luiz e Gabriella fica no aparelho. Os jogadores só veem `@`, personagem e movimento uns dos outros.
- O Painel ADM fica escondido para os outros, mas o código do jogo roda no navegador: alguém técnico pode forçar o próprio aparelho a mostrar as telas do show. O que o banco protege de verdade é a música, os recordes por data e a conta ADM.
- As partidas acontecem no aparelho de cada pessoa. O banco limita valores e frequência, mas alguém com conhecimento técnico ainda consegue enviar um recorde ou saldo falso. **Não use o ranking para dar prêmios** sem validar as partidas no servidor.
