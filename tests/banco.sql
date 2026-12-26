-- Teste do banco. Roda num Postgres vazio (veja tests/banco.sh). Qualquer falha interrompe.
\set ON_ERROR_STOP on
create role anon nologin; create role authenticated nologin;
create schema extensions; create schema auth; grant usage on schema extensions, auth, public to anon, authenticated;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
insert into auth.users select ('00000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid from generate_series(1, 20) g;
\i supabase/migrations/20261225000000_avalorie_world.sql
\i supabase/migrations/20261225000100_jogadores_simulados.sql
-- imitação mínima do Storage do Supabase
create schema storage; grant usage on schema storage to anon, authenticated;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id serial primary key, bucket_id text, name text, unique (bucket_id, name));
alter table storage.objects enable row level security;
grant select, insert, update, delete on storage.objects to anon, authenticated; grant usage on all sequences in schema storage to anon, authenticated;
\i supabase/migrations/20261226000000_adm_e_show.sql
\i supabase/migrations/20261226120000_jogos_novos.sql
\i supabase/migrations/20261226120000_jogos_novos.sql
\i supabase/migrations/20261226200000_despedida.sql
\i supabase/migrations/20261226200000_despedida.sql
\i supabase/migrations/20261227000000_portal_expansao.sql
\i supabase/migrations/20261227000000_portal_expansao.sql
\i supabase/migrations/20261227120000_melodia.sql
\i supabase/migrations/20261227120000_melodia.sql

create function pg_temp.sou(n int) returns void language sql as $$ select set_config('test.uid', '00000000-0000-0000-0000-' || lpad(n::text, 12, '0'), false) $$;
create function pg_temp.falha(q text, esperado text) returns void language plpgsql as $$
begin execute q; raise exception 'NAO_FALHOU: %', q;
exception when others then if sqlerrm not like '%' || esperado || '%' then raise exception 'esperava %, veio % em %', esperado, sqlerrm, q; end if; end $$;
create function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$ begin if c is not true then raise exception 'FALHOU: %', m; end if; end $$;

select pg_temp.ok((select max(points) = 12808 and count(*) = 10 from global_ranking), 'global simulado');
select pg_temp.ok((select count(*) = 90 from scores where mode in ('corredeira', 'baile', 'pesca', 'fut', 'ascensao', 'morro', 'pipas', 'sinuca', 'melodia')), 'recordes simulados dos jogos novos');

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
select submit_score('corrida', 5000); select submit_score('corredeira', 41000); select submit_score('baile', 9000); select submit_score('pesca', 4000);
select submit_score('fut', 3000); select submit_score('ascensao', 30000); select submit_score('morro', 5000); select submit_score('pipas', 1000); select submit_score('sinuca', 2000); select submit_score('melodia', 1000);
select pg_temp.falha($$select submit_score('pipas', 15001)$$, 'PONTOS_INVALIDOS');
select pg_temp.falha($$select submit_score('baile', 15001)$$, 'PONTOS_INVALIDOS');
select pg_temp.falha($$select submit_score('corrida', 6000)$$, 'MUITO_RAPIDO');
select pg_temp.falha($$select submit_score('corrida', 999999)$$, 'PONTOS_INVALIDOS');
select pg_temp.falha($$select submit_score('especial', 6000)$$, 'NAO_PARTICIPOU');
select pg_temp.ok((select points = 10100 from global_ranking where username = 'jogador1'), 'global do jogador');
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
-- conta ADM única e cofre da música
select pg_temp.sou(1); select pg_temp.ok(not (my_account()->>'is_admin')::boolean, 'ninguém nasce ADM');
select pg_temp.falha($$select private.tornar_adm('jogador1')$$, 'permission denied');
select pg_temp.falha($$select * from private.adm$$, 'permission denied');
select pg_temp.falha($$insert into storage.objects (bucket_id, name) values ('show', 'Janelas_da_Paz.mp3')$$, 'row-level security');
reset role; select pg_temp.falha($$select private.tornar_adm('ninguem_aqui')$$, 'Não achei'); select pg_temp.falha($$select private.tornar_adm('rafa_mendes')$$, 'Não achei');
select private.tornar_adm('jogador5'); select private.tornar_adm('@Jogador1'); set role authenticated;
select pg_temp.sou(1); select pg_temp.ok((my_account()->>'is_admin')::boolean, 'dono é ADM');
insert into storage.objects (bucket_id, name) values ('show', 'Janelas_da_Paz.mp3'), ('show', 'Despedida.mp3'), ('show', 'Despedida.json');
select pg_temp.ok((select count(*) = 3 from storage.objects), 'ADM ouve');
select pg_temp.falha($$insert into storage.objects (bucket_id, name) values ('show', 'outro.mp3')$$, 'row-level security');
select pg_temp.sou(5); select pg_temp.ok(not (my_account()->>'is_admin')::boolean, 'só existe um ADM');
select pg_temp.ok((select count(*) from storage.objects) = case when private.show_aberto() then 1 else 0 end + case when private.despedida_aberta() then 2 else 0 end, 'jogador só ouve na hora');
select pg_temp.falha($$insert into storage.objects (bucket_id, name) values ('show', 'Despedida.wav')$$, 'row-level security');
select pg_temp.ok(private.despedida_aberta('2027-01-03 16:45:00-03') and not private.despedida_aberta('2027-01-03 16:44:00-03') and not private.despedida_aberta('2027-01-01 00:01:00-03'), 'horário da despedida');
select save_account('{"is_admin": true, "progress": {"is_admin": true}}'); select pg_temp.ok(not (my_account()->>'is_admin')::boolean, 'não dá para se promover');
select pg_temp.ok(private.show_aberto('2026-12-31 23:50:00-03') and private.show_aberto('2027-01-01 00:03:00-03') and not private.show_aberto('2026-12-31 23:49:00-03') and not private.show_aberto('2027-01-02 00:00:00-03') and not private.show_aberto('2026-12-26 12:00:00-03'), 'horário do cofre');
-- uniforme da equipe técnica
select pg_temp.sou(5); select save_account('{"look": "equipe"}'); select pg_temp.ok((my_account()->>'look') <> 'equipe' and not equipe_tecnica('jogador5'), 'jogador não veste o uniforme');
select pg_temp.sou(1); select save_account('{"look": "equipe"}'); select pg_temp.sou(5); select pg_temp.ok(equipe_tecnica('jogador1') and not equipe_tecnica('rafa_mendes'), 'uniforme só do ADM');
reset role; set role anon;
select pg_temp.falha($$select equipe_tecnica('jogador1')$$, 'permission denied');
select pg_temp.ok((select count(*) = 0 from storage.objects), 'visitante sem conta não ouve');
select pg_temp.falha($$select join_villa()$$, 'permission denied');
select pg_temp.ok((select count(*) >= 10 from global_ranking), 'ranking público');
\echo 'BANCO OK'
