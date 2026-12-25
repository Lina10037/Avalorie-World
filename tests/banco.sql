-- Teste do banco. Roda num Postgres vazio (veja tests/banco.sh). Qualquer falha interrompe.
\set ON_ERROR_STOP on
create role anon nologin; create role authenticated nologin;
create schema extensions; create schema auth; grant usage on schema extensions, auth, public to anon, authenticated;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
insert into auth.users select ('00000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid from generate_series(1, 20) g;
\i supabase/migrations/20261225000000_avalorie_world.sql
\i supabase/migrations/20261225000100_jogadores_simulados.sql

create function pg_temp.sou(n int) returns void language sql as $$ select set_config('test.uid', '00000000-0000-0000-0000-' || lpad(n::text, 12, '0'), false) $$;
create function pg_temp.falha(q text, esperado text) returns void language plpgsql as $$
begin execute q; raise exception 'NAO_FALHOU: %', q;
exception when others then if sqlerrm not like '%' || esperado || '%' then raise exception 'esperava %, veio % em %', esperado, sqlerrm, q; end if; end $$;
create function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$ begin if c is not true then raise exception 'FALHOU: %', m; end if; end $$;

select pg_temp.ok((select max(points) = 6420 and min(points) = 1410 and count(*) = 10 from global_ranking), 'global simulado');

set role authenticated;
do $$ begin for n in 1..14 loop perform pg_temp.sou(n); perform create_account('jogador' || n, 'segredo' || n, '#38bdf8', 'f', '{"p":"f"}'); end loop; end $$;
select pg_temp.sou(15);
select pg_temp.falha($$select create_account('jogador1', 'outrasenha', '#38bdf8', 'f', '{}')$$, 'USUARIO_EXISTE');
select pg_temp.falha($$select create_account('com espaço', 'outrasenha', '#38bdf8', 'f', '{}')$$, 'DADOS_INVALIDOS');
select pg_temp.falha($$select submit_score('corrida', 100)$$, 'SEM_CONTA');
select pg_temp.ok(login_account('jogador1', 'errada') is null, 'senha errada');
select pg_temp.ok(login_account('JOGADOR1', 'segredo1')->>'username' = 'jogador1', 'entrar em outro aparelho');
select logout_account(); select pg_temp.ok(my_account() is null, 'sair');
do $$ begin for i in 1..8 loop perform login_account('jogador2', 'x' || i); end loop; end $$;
select pg_temp.falha($$select login_account('jogador2', 'segredo2')$$, 'MUITAS_TENTATIVAS');

-- escrita direta e dados privados bloqueados
select pg_temp.falha($$update profiles set coins = 999999$$, 'permission denied');
select pg_temp.falha($$insert into scores values (gen_random_uuid(), 'corrida', 1)$$, 'permission denied');
select pg_temp.falha($$select coins from profiles$$, 'permission denied');
select pg_temp.falha($$select * from private.account_secrets$$, 'permission denied');
select pg_temp.ok((select count(*) = 24 from (select username, character from profiles) q), 'perfis públicos');

-- recordes
select pg_temp.sou(1);
select submit_score('corrida', 5000);
select pg_temp.falha($$select submit_score('corrida', 6000)$$, 'MUITO_RAPIDO');
select pg_temp.falha($$select submit_score('corrida', 999999)$$, 'PONTOS_INVALIDOS');
select pg_temp.falha($$select submit_score('especial', 6000)$$, 'NAO_PARTICIPOU');
select pg_temp.ok((select points = 500 from global_ranking where username = 'jogador1'), 'global do jogador');
select save_account('{"look":"aurora","secrets":["boina","inventado"],"coins":99999999}');
select pg_temp.ok(my_account()->>'look' = 'proprio' and my_account()->'secrets' = '["boina"]' and (my_account()->>'coins')::int = 6150, 'limites do salvamento');

-- dupla
select pg_temp.falha($$select invite_p2('rafa_mendes', 'L')$$, 'USUARIO_NAO_ENCONTRADO');
select pg_temp.falha($$select invite_p2('jogador1', 'L')$$, 'CONVITE_PARA_SI');
select invite_p2('jogador3', 'L') as inv \gset
select pg_temp.sou(4); select pg_temp.falha(format('select answer_p2(%L, true)', :'inv'), 'CONVITE_VENCIDO');
select pg_temp.ok((select count(*) = 0 from p2_invites), 'convite alheio invisível');
select pg_temp.sou(3); select pg_temp.ok((select to_hero = 'G' and from_hero = 'L' and not mine from my_p2()), 'personagem exclusivo');
select answer_p2(:'inv', true);
select pg_temp.ok(finish_p2(:'inv', 25001) = 12500, 'metade para cada');
select pg_temp.sou(1); select pg_temp.ok(finish_p2(:'inv', 40000) = 12500, 'fecha uma vez só');
select pg_temp.ok((my_account()->>'aurora_2027')::boolean and (my_account()->'scores'->>'principal')::int = 12500, 'aurora e recorde da dupla');

-- vila: 12 por sala
do $$ declare r jsonb; begin for n in 1..12 loop perform pg_temp.sou(n); r := join_villa(); perform pg_temp.ok((r->>'room')::int = 1 and (r->>'count')::int = n, 'sala 1'); end loop;
  perform pg_temp.sou(13); r := join_villa(); perform pg_temp.ok((r->>'room')::int = 2, 'sala cheia abre a 2');
  perform pg_temp.sou(1); r := join_villa(1); perform pg_temp.ok((r->>'room')::int = 2, 'trocar de sala'); end $$;

-- fila do NPC
select pg_temp.sou(2); select pg_temp.ok(npc_talk('G') = '["jogador2"]', 'primeiro fala');
select pg_temp.sou(3); select pg_temp.ok(npc_talk('G') = '["jogador2", "jogador3"]', 'segundo espera');
select pg_temp.sou(2); select npc_leave();
select pg_temp.sou(3); select pg_temp.ok(npc_state('G') = '["jogador3"]', 'a fila anda');
reset role; update npc_queue set touched_at = now() - interval '1 minute'; set role authenticated;
select pg_temp.sou(4); select pg_temp.ok(npc_state('G') = '[]', 'tempo limite');
reset role; set role anon;
select pg_temp.falha($$select join_villa()$$, 'permission denied');
select pg_temp.ok((select count(*) >= 10 from global_ranking), 'ranking público');
\echo 'BANCO OK'
