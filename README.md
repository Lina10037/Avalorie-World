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
4. No GitHub, em **Settings > Secrets and variables > Actions > Variables**, crie `SUPABASE_URL` e `SUPABASE_ANON_KEY` (a chave **publishable** ou **anon**).
5. Rode o workflow de novo.

**Nunca** use a chave `service_role` ou `secret` aqui. O build para se encontrar uma.

## Música do show

Coloque o arquivo em `assets/show.mp3` e crie as variáveis `SHOW_MP3` (`assets/show.mp3`) e `SHOW_SECONDS` (duração em segundos). Sem isso, o show usa a trilha feita pelo próprio jogo. Use só música que o canal tenha direito de usar.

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
| `src/games/` | Jogo Principal (com dupla e Especial), Corrida, Pet, 01/01 e Impostor |
| `src/ui/` | Conta, criador, loja, rankings, telas e controles |
| `supabase/migrations/` | Tabelas, funções, RLS e jogadores simulados |

## Regras que vale conhecer

- **Horário:** a virada segue o horário de Brasília. O Especial abre para quem participou do show. O modo de 01/01 fecha à meia-noite do dia 02/01.
- **Ranking Global:** soma dos recordes de cada jogo, dividida por 10.
- **Dupla:** cada `@` recebe metade dos pontos, arredondada para baixo.
- **Simulador do criador:** no menu de pausa. Muda o relógio só no aparelho de quem testa.

## Segurança

- O jogo não escreve direto nas tabelas. Tudo passa por funções que conferem de quem é a sessão, com RLS ligado.
- As senhas ficam embaralhadas (bcrypt) em um schema que a API não acessa. Não há recuperação de senha, porque não pedimos e-mail.
- Não existe chat de texto livre. Os jogadores só veem `@`, personagem e movimento uns dos outros.
- As partidas acontecem no aparelho de cada pessoa. O banco limita valores e frequência, mas alguém com conhecimento técnico ainda consegue enviar um recorde ou saldo falso. **Não use o ranking para dar prêmios** sem validar as partidas no servidor.
