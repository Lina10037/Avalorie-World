-- ============================================================
-- AVALORIE WORLD: conta ADM única e cofre da música do show
-- Rode depois das duas migrations anteriores.
-- Em seguida, crie sua conta @ no jogo e rode UMA vez, no SQL Editor:
--   select private.tornar_adm('seu_usuario');
-- ============================================================

-- Só existe uma linha possível: só existe um ADM.
create table private.adm (
  unico      boolean primary key default true check (unico),
  profile_id uuid not null references public.profiles(id) on delete cascade
);
alter table private.adm enable row level security;
revoke all on private.adm from public, anon, authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.adm where profile_id = private.me());
$$;

-- Só o dono do projeto, pelo SQL Editor, consegue executar.
create function private.tornar_adm(p_usuario text) returns text
language plpgsql security definer set search_path = '' as $$
declare v uuid; u text := lower(ltrim(trim(p_usuario), '@'));
begin
  select id into v from public.profiles where username = u and not is_sim;
  if v is null then raise exception 'Não achei @%. Crie a conta no jogo primeiro.', u; end if;
  insert into private.adm (unico, profile_id) values (true, v) on conflict (unico) do update set profile_id = excluded.profile_id;
  return '@' || u || ' é a única conta ADM.';
end $$;
revoke all on function private.tornar_adm(text) from public, anon, authenticated;

-- O próprio dono da conta recebe is_admin; ninguém vê o de outra pessoa.
create or replace function private.profile_json(p public.profiles) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(p) - 'is_sim' - 'created_at' || jsonb_build_object(
    'scores', coalesce((select jsonb_object_agg(mode, best) from public.scores where profile_id = p.id), '{}'),
    'is_admin', exists (select 1 from private.adm where profile_id = p.id));
$$;

-- Horário em que o cofre abre para todos: de 31/12 23:50 até o fim de 01/01 (Brasília).
create function private.show_aberto(p_agora timestamptz default now()) returns boolean
language sql stable set search_path = '' as $$
  select (extract(month from t) = 12 and extract(day from t) = 31 and t::time >= time '23:50')
      or (extract(month from t) = 1 and extract(day from t) = 1)
  from (select p_agora at time zone 'America/Sao_Paulo' as t) q;
$$;

-- Cofre privado: o ADM ouve, envia e troca; os jogadores só leem na hora do show.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('show', 'show', false, 20971520, array['audio/mpeg', 'audio/mp3'])
on conflict (id) do update set public = false;

grant usage on schema private to authenticated;
revoke all on function private.is_admin(), private.show_aberto(timestamptz) from public, anon;
grant execute on function private.is_admin(), private.show_aberto(timestamptz) to authenticated;

create policy "show: ouvir" on storage.objects for select to authenticated
  using (bucket_id = 'show' and (private.is_admin() or (private.show_aberto() and private.me() is not null)));
create policy "show: adm envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'show' and name = 'Janelas_da_Paz.mp3' and private.is_admin());
create policy "show: adm troca" on storage.objects for update to authenticated
  using (bucket_id = 'show' and private.is_admin()) with check (bucket_id = 'show' and name = 'Janelas_da_Paz.mp3' and private.is_admin());
