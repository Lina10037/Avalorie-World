-- Corredeira, Baile e Pescaria: novos modos nos recordes.
-- Pode rodar mais de uma vez sem problema.
alter table public.scores drop constraint if exists scores_mode_check;
alter table public.scores add constraint scores_mode_check
  check (mode in ('principal', 'especial', 'dia_01_01', 'corrida', 'pet', 'impostor', 'corredeira', 'baile', 'pesca'));

create or replace function public.submit_score(p_mode text, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); lim integer; t timestamp := now() at time zone 'America/Sao_Paulo'; prof public.profiles;
begin
  lim := case p_mode when 'principal' then 40000 when 'especial' then 20000 when 'dia_01_01' then 20000
         when 'corrida' then 20000 when 'pet' then 10000 when 'impostor' then 8000
         when 'corredeira' then 60000 when 'baile' then 15000 when 'pesca' then 15000 end;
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

-- Pontos dos jogadores simulados (is_sim) nos jogos novos.
insert into public.scores (profile_id, mode, best)
select p.id, v.mode, v.pts from (values
  ('rafa_mendes', 'corredeira', 11800),
  ('rafa_mendes', 'baile', 7100),
  ('rafa_mendes', 'pesca', 4600),
  ('beatriz.lima', 'corredeira', 10760),
  ('beatriz.lima', 'baile', 6473),
  ('beatriz.lima', 'pesca', 4190),
  ('thiago_caxias', 'corredeira', 9720),
  ('thiago_caxias', 'baile', 5847),
  ('thiago_caxias', 'pesca', 3780),
  ('camila_souza', 'corredeira', 8680),
  ('camila_souza', 'baile', 5220),
  ('camila_souza', 'pesca', 3370),
  ('lucas_ferreira', 'corredeira', 7639),
  ('lucas_ferreira', 'baile', 4593),
  ('lucas_ferreira', 'pesca', 2959),
  ('mariana_rocha', 'corredeira', 6599),
  ('mariana_rocha', 'baile', 3967),
  ('mariana_rocha', 'pesca', 2550),
  ('diego_alves', 'corredeira', 5560),
  ('diego_alves', 'baile', 3341),
  ('diego_alves', 'pesca', 2140),
  ('ana_carolina', 'corredeira', 4519),
  ('ana_carolina', 'baile', 2714),
  ('ana_carolina', 'pesca', 1729),
  ('pedro_henrique', 'corredeira', 3479),
  ('pedro_henrique', 'baile', 2087),
  ('pedro_henrique', 'pesca', 1319),
  ('juliana_costa', 'corredeira', 2440),
  ('juliana_costa', 'baile', 1461),
  ('juliana_costa', 'pesca', 910)
) as v(u, mode, pts) join public.profiles p on p.username = v.u and p.is_sim
on conflict (profile_id, mode) do nothing;
