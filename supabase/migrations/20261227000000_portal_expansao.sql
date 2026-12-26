-- Fut, Ascensão, Morro, Pipas e Sinuca nos recordes; uniforme da Equipe Técnica só para o ADM.
-- Pode rodar mais de uma vez sem problema.
alter table public.scores drop constraint if exists scores_mode_check;
alter table public.scores add constraint scores_mode_check
  check (mode in ('principal', 'especial', 'dia_01_01', 'corrida', 'pet', 'impostor', 'corredeira', 'baile', 'pesca',
                  'fut', 'ascensao', 'morro', 'pipas', 'sinuca'));

create or replace function public.submit_score(p_mode text, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); lim integer; t timestamp := now() at time zone 'America/Sao_Paulo'; prof public.profiles;
begin
  lim := case p_mode when 'principal' then 40000 when 'especial' then 20000 when 'dia_01_01' then 20000
         when 'corrida' then 20000 when 'pet' then 10000 when 'impostor' then 8000
         when 'corredeira' then 60000 when 'baile' then 15000 when 'pesca' then 15000
         when 'fut' then 20000 when 'ascensao' then 30000 when 'morro' then 30000
         when 'pipas' then 15000 when 'sinuca' then 15000 end;
  if lim is null or p_points is null or p_points < 0 or p_points > lim then raise exception 'PONTOS_INVALIDOS'; end if;
  select * into prof from public.profiles where id = v;
  if p_mode = 'especial' and prof.show_year is null then raise exception 'NAO_PARTICIPOU'; end if;
  if p_mode = 'dia_01_01' and not (extract(month from t) = 1 and extract(day from t) in (1, 2)
     and (extract(day from t) = 1 or t::time < time '00:15')) then raise exception 'MODO_FECHADO'; end if;
  if exists (select 1 from public.scores where profile_id = v and mode = p_mode and updated_at > now() - interval '4 seconds')
  then raise exception 'MUITO_RAPIDO'; end if;
  perform private.record(v, p_mode, p_points);
  if (p_mode = 'principal' and p_points >= 25000) or (p_mode = 'especial' and p_points >= 5000) then
    update public.profiles set aurora_2027 = true where id = v;
  end if;
end $$;

-- Mais espaço para o progresso (vitórias, oficina do jipe, álbum).
alter table public.profiles drop constraint if exists profiles_progress_check;
alter table public.profiles add constraint profiles_progress_check check (pg_column_size(progress) < 12000);

-- O traje "equipe" só é aceito na conta ADM.
create or replace function public.save_account(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me();
begin
  update public.profiles set
    accent    = coalesce(lower(p->>'accent'), accent),
    gender    = coalesce(p->>'gender', gender),
    character = coalesce(p->'character', character),
    look      = case when p->>'look' = 'aurora' and not aurora_2027 then look
                     when p->>'look' = 'equipe' and not private.is_admin() then look else coalesce(p->>'look', look) end,
    coins     = least(greatest(coalesce((p->>'coins')::int, coins), 0), coins + 6000),
    secrets   = coalesce((select array_agg(distinct x) from jsonb_array_elements_text(p->'secrets') x
                 where x in ('boina','oculosd','cachecol','rua','moedas','emblema','reliquia','ovo')), secrets),
    pets      = coalesce(p->'pets', pets),
    progress  = coalesce(p->'progress', progress),
    updated_at = now()
  where id = v;
exception when check_violation or invalid_text_representation then raise exception 'DADOS_INVALIDOS';
end $$;

-- Diz aos outros aparelhos se um @ é mesmo da equipe técnica, para ninguém fingir o uniforme.
create or replace function public.equipe_tecnica(p_user text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.me() is not null and exists (
    select 1 from private.adm a join public.profiles p on p.id = a.profile_id
    where p.username = lower(p_user) and p.look = 'equipe');
$$;
revoke all on function public.equipe_tecnica(text) from public, anon;
grant execute on function public.equipe_tecnica(text) to authenticated;

-- Pontos dos jogadores simulados (is_sim) nos jogos novos.
insert into public.scores (profile_id, mode, best)
select p.id, v.mode, v.pts from (values
  ('rafa_mendes', 'fut', 4980),
  ('rafa_mendes', 'ascensao', 9240),
  ('rafa_mendes', 'morro', 8630),
  ('rafa_mendes', 'pipas', 4720),
  ('rafa_mendes', 'sinuca', 4410),
  ('beatriz.lima', 'fut', 4525),
  ('beatriz.lima', 'ascensao', 8363),
  ('beatriz.lima', 'morro', 7833),
  ('beatriz.lima', 'pipas', 4283),
  ('beatriz.lima', 'sinuca', 4013),
  ('thiago_caxias', 'fut', 4056),
  ('thiago_caxias', 'ascensao', 7472),
  ('thiago_caxias', 'morro', 7022),
  ('thiago_caxias', 'pipas', 3832),
  ('thiago_caxias', 'sinuca', 3602),
  ('camila_souza', 'fut', 3633),
  ('camila_souza', 'ascensao', 6627),
  ('camila_souza', 'morro', 6257),
  ('camila_souza', 'pipas', 3427),
  ('camila_souza', 'sinuca', 3237),
  ('lucas_ferreira', 'fut', 3136),
  ('lucas_ferreira', 'ascensao', 5708),
  ('lucas_ferreira', 'morro', 5418),
  ('lucas_ferreira', 'pipas', 2948),
  ('lucas_ferreira', 'sinuca', 2798),
  ('mariana_rocha', 'fut', 2685),
  ('mariana_rocha', 'ascensao', 4835),
  ('mariana_rocha', 'morro', 4625),
  ('mariana_rocha', 'pipas', 2515),
  ('mariana_rocha', 'sinuca', 2405),
  ('diego_alves', 'fut', 2280),
  ('diego_alves', 'ascensao', 4008),
  ('diego_alves', 'morro', 3878),
  ('diego_alves', 'pipas', 2128),
  ('diego_alves', 'sinuca', 2058),
  ('ana_carolina', 'fut', 1801),
  ('ana_carolina', 'ascensao', 3107),
  ('ana_carolina', 'morro', 3057),
  ('ana_carolina', 'pipas', 1667),
  ('ana_carolina', 'sinuca', 1637),
  ('pedro_henrique', 'fut', 1368),
  ('pedro_henrique', 'ascensao', 2252),
  ('pedro_henrique', 'morro', 2282),
  ('pedro_henrique', 'pipas', 1252),
  ('pedro_henrique', 'sinuca', 1262),
  ('juliana_costa', 'fut', 921),
  ('juliana_costa', 'ascensao', 1383),
  ('juliana_costa', 'morro', 1493),
  ('juliana_costa', 'pipas', 823),
  ('juliana_costa', 'sinuca', 873)
) as v(u, mode, pts) join public.profiles p on p.username = v.u and p.is_sim
on conflict (profile_id, mode) do nothing;
