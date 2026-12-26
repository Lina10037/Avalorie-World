-- Salto da Melodia nos recordes. Rode depois de 20261227000000_portal_expansao.sql.
-- Pode rodar mais de uma vez sem problema.
alter table public.scores drop constraint if exists scores_mode_check;
alter table public.scores add constraint scores_mode_check
  check (mode in ('principal', 'especial', 'dia_01_01', 'corrida', 'pet', 'impostor', 'corredeira', 'baile', 'pesca',
                  'fut', 'ascensao', 'morro', 'pipas', 'sinuca', 'melodia'));

create or replace function public.submit_score(p_mode text, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); lim integer; t timestamp := now() at time zone 'America/Sao_Paulo'; prof public.profiles;
begin
  lim := case p_mode when 'principal' then 40000 when 'especial' then 20000 when 'dia_01_01' then 20000
         when 'corrida' then 20000 when 'pet' then 10000 when 'impostor' then 8000
         when 'corredeira' then 60000 when 'baile' then 15000 when 'pesca' then 15000
         when 'fut' then 20000 when 'ascensao' then 30000 when 'morro' then 30000
         when 'pipas' then 15000 when 'sinuca' then 15000 when 'melodia' then 30000 end;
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

-- Pontos dos jogadores simulados (is_sim).
insert into public.scores (profile_id, mode, best)
select p.id, v.mode, v.pts from (values
  ('rafa_mendes', 'melodia', 8400),
  ('beatriz.lima', 'melodia', 7633),
  ('thiago_caxias', 'melodia', 6852),
  ('camila_souza', 'melodia', 6117),
  ('lucas_ferreira', 'melodia', 5308),
  ('mariana_rocha', 'melodia', 4545),
  ('diego_alves', 'melodia', 3828),
  ('ana_carolina', 'melodia', 3037),
  ('pedro_henrique', 'melodia', 2292),
  ('juliana_costa', 'melodia', 1533)
) as v(u, mode, pts) join public.profiles p on p.username = v.u and p.is_sim
on conflict (profile_id, mode) do nothing;
