-- ============================================================
-- AVALORIE WORLD — banco de dados
-- Contas @, recordes, dupla (P2), vilas de 12 lugares e fila dos NPCs.
--
-- Regra geral: o jogo NÃO escreve direto nas tabelas. Toda gravação passa
-- por funções que descobrem quem é o jogador pela sessão (auth.uid()).
-- ============================================================
create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabelas ----------
create table public.profiles (
  id          uuid primary key default gen_random_uuid(),
  username    text not null unique check (username ~ '^[a-z0-9][a-z0-9._]{1,16}[a-z0-9]$'),
  accent      text not null default '#38bdf8' check (accent ~ '^#[0-9a-f]{6}$'),
  gender      text not null default 'n' check (gender in ('f', 'm', 'n')),
  character   jsonb not null default '{}' check (pg_column_size(character) < 1200),
  look        text not null default 'proprio' check (look ~ '^[a-z]{2,12}$'),
  coins       integer not null default 150 check (coins between 0 and 1000000),
  aurora_2027 boolean not null default false,
  secrets     text[] not null default '{}' check (coalesce(array_length(secrets, 1), 0) <= 8),
  show_year   integer,
  pets        jsonb not null default '{}' check (pg_column_size(pets) < 6000),
  progress    jsonb not null default '{}' check (pg_column_size(progress) < 6000),
  is_sim      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on column public.profiles.secrets is 'Segredos achados na vila (X/8).';
comment on column public.profiles.show_year is 'Ano da virada em que participou do show das 00:00.';
comment on column public.profiles.is_sim is 'Jogador simulado do ranking.';

-- Fora do alcance da API: senha embaralhada e aparelhos ligados a cada conta.
create schema if not exists private;
create table private.account_secrets (
  profile_id uuid primary key references public.profiles on delete cascade,
  pass_hash  text not null
);
create table private.account_devices (
  user_id    uuid primary key references auth.users on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  linked_at  timestamptz not null default now()
);
create index on private.account_devices (profile_id);
create table private.login_attempts (
  username text not null,
  user_id  uuid not null,
  at       timestamptz not null default now()
);
create index on private.login_attempts (username, at);

create table public.scores (
  profile_id uuid not null references public.profiles on delete cascade,
  mode       text not null check (mode in ('principal', 'especial', 'dia_01_01', 'corrida', 'pet', 'impostor')),
  best       integer not null check (best >= 0),
  plays      integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (profile_id, mode)
);
create index on public.scores (mode, best desc);

create table public.p2_invites (
  id          uuid primary key default gen_random_uuid(),
  from_id     uuid not null references public.profiles on delete cascade,
  to_id       uuid not null references public.profiles on delete cascade,
  from_hero   text not null check (from_hero in ('G', 'L')),
  to_hero     text not null check (to_hero in ('G', 'L')),
  status      text not null default 'pendente' check (status in ('pendente', 'aceito', 'recusado', 'cancelado', 'encerrado')),
  seed        integer not null default floor(random() * 2000000000)::int,
  total_score integer,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '2 minutes',
  constraint p2_personagem_exclusivo check (from_hero <> to_hero),
  constraint p2_pessoas_diferentes check (from_id <> to_id)
);
create index on public.p2_invites (to_id, status);
create index on public.p2_invites (from_id, status);

create table public.villa_rooms (
  number     integer primary key check (number > 0),
  created_at timestamptz not null default now()
);
create table public.villa_players (
  profile_id uuid primary key references public.profiles on delete cascade,
  room       integer not null references public.villa_rooms on delete cascade,
  joined_at  timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);
create index on public.villa_players (room, seen_at);

create table public.npc_queue (
  id         bigint generated always as identity primary key,
  room       integer not null,
  npc        text not null check (npc in ('G', 'L')),
  profile_id uuid not null references public.profiles on delete cascade,
  touched_at timestamptz not null default now(),
  unique (profile_id)
);
create index on public.npc_queue (room, npc, id);

-- ---------- Funções internas ----------
create function private.me() returns uuid
language sql stable security definer set search_path = '' as $$
  select profile_id from private.account_devices where user_id = auth.uid();
$$;

create function private.need_me() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.me();
begin
  if v is null then raise exception 'SEM_CONTA'; end if;
  return v;
end $$;

create function private.profile_json(p public.profiles) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(p) - 'is_sim' - 'created_at' || jsonb_build_object('scores',
    coalesce((select jsonb_object_agg(mode, best) from public.scores where profile_id = p.id), '{}'));
$$;

create function private.record(p uuid, m text, pts integer) returns void
language sql security definer set search_path = '' as $$
  insert into public.scores as s (profile_id, mode, best) values (p, m, pts)
  on conflict (profile_id, mode) do update
    set best = greatest(s.best, excluded.best), plays = s.plays + 1, updated_at = now();
$$;

-- ---------- Conta @usuario ----------
create function public.create_account(p_username text, p_password text, p_accent text, p_gender text, p_character jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.profiles;
begin
  if auth.uid() is null then raise exception 'SEM_SESSAO'; end if;
  if char_length(p_password) < 6 or char_length(p_password) > 72 then raise exception 'SENHA_CURTA'; end if;
  begin
    insert into public.profiles (username, accent, gender, character)
    values (lower(p_username), lower(p_accent), p_gender, coalesce(p_character, '{}')) returning * into v;
  exception
    when unique_violation then raise exception 'USUARIO_EXISTE';
    when check_violation then raise exception 'DADOS_INVALIDOS';
  end;
  insert into private.account_secrets values (v.id, extensions.crypt(p_password, extensions.gen_salt('bf', 10)));
  insert into private.account_devices (user_id, profile_id) values (auth.uid(), v.id)
    on conflict (user_id) do update set profile_id = excluded.profile_id, linked_at = now();
  return private.profile_json(v);
end $$;

-- Devolve null quando a senha não confere (sem erro, para a tentativa ficar registrada).
create function public.login_account(p_username text, p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.profiles; u text := lower(p_username);
begin
  if auth.uid() is null then raise exception 'SEM_SESSAO'; end if;
  delete from private.login_attempts where at < now() - interval '1 day';
  if (select count(*) from private.login_attempts where username = u and at > now() - interval '15 minutes') >= 8
  or (select count(*) from private.login_attempts where user_id = auth.uid() and at > now() - interval '15 minutes') >= 8
  then raise exception 'MUITAS_TENTATIVAS'; end if;
  select p.* into v from public.profiles p join private.account_secrets s on s.profile_id = p.id
    where p.username = u and s.pass_hash = extensions.crypt(p_password, s.pass_hash);
  if v.id is null then
    insert into private.login_attempts (username, user_id) values (u, auth.uid());
    return null;
  end if;
  delete from private.login_attempts where username = u;
  insert into private.account_devices (user_id, profile_id) values (auth.uid(), v.id)
    on conflict (user_id) do update set profile_id = excluded.profile_id, linked_at = now();
  return private.profile_json(v);
end $$;

create function public.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.profile_json(p) from public.profiles p where p.id = private.me();
$$;

create function public.logout_account() returns void
language sql security definer set search_path = '' as $$
  delete from private.account_devices where user_id = auth.uid();
$$;

create function public.save_account(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me();
begin
  update public.profiles set
    accent    = coalesce(lower(p->>'accent'), accent),
    gender    = coalesce(p->>'gender', gender),
    character = coalesce(p->'character', character),
    look      = case when p->>'look' = 'aurora' and not aurora_2027 then look else coalesce(p->>'look', look) end,
    coins     = least(greatest(coalesce((p->>'coins')::int, coins), 0), coins + 6000),
    secrets   = coalesce((select array_agg(distinct x) from jsonb_array_elements_text(p->'secrets') x
                 where x in ('boina','oculosd','cachecol','rua','moedas','emblema','reliquia','ovo')), secrets),
    pets      = coalesce(p->'pets', pets),
    progress  = coalesce(p->'progress', progress),
    updated_at = now()
  where id = v;
exception when check_violation or invalid_text_representation then raise exception 'DADOS_INVALIDOS';
end $$;

create function public.reset_account() returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me();
begin
  delete from public.scores where profile_id = v;
  update public.profiles set coins = 150, aurora_2027 = false, secrets = '{}', show_year = null, look = 'proprio',
    pets = '{}', progress = '{}', updated_at = now() where id = v;
end $$;

-- ---------- Show da virada e Aurora 2027 (horário de Brasília) ----------
create function public.server_now() returns timestamptz language sql stable set search_path = '' as $$ select now(); $$;

create function public.join_show() returns integer
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); t timestamp := now() at time zone 'America/Sao_Paulo';
begin
  if not (extract(month from t) = 1 and extract(day from t) = 1 and t::time < time '00:10') then
    raise exception 'FORA_DO_SHOW';
  end if;
  update public.profiles set show_year = extract(year from t)::int where id = v;
  return extract(year from t)::int;
end $$;

-- ---------- Recordes ----------
create function public.submit_score(p_mode text, p_points integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); lim integer; t timestamp := now() at time zone 'America/Sao_Paulo'; prof public.profiles;
begin
  lim := case p_mode when 'principal' then 40000 when 'especial' then 20000 when 'dia_01_01' then 20000
         when 'corrida' then 20000 when 'pet' then 10000 when 'impostor' then 8000 end;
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

-- Global = soma dos recordes de cada jogo, dividida por 10.
create view public.global_ranking with (security_invoker = on) as
  select p.username, p.accent, p.character, p.is_sim, (sum(s.best) / 10)::int as points
  from public.scores s join public.profiles p on p.id = s.profile_id
  group by p.id having sum(s.best) >= 10;
create view public.mode_ranking with (security_invoker = on) as
  select s.mode, p.username, p.accent, p.character, p.is_sim, s.best as points
  from public.scores s join public.profiles p on p.id = s.profile_id;

-- ---------- Dupla (P2): convite por @, só no Jogo Principal ----------
create function public.invite_p2(p_to text, p_hero text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); t uuid; r uuid;
begin
  select id into t from public.profiles where username = lower(p_to) and not is_sim;
  if t is null then raise exception 'USUARIO_NAO_ENCONTRADO'; end if;
  if t = v then raise exception 'CONVITE_PARA_SI'; end if;
  if (select count(*) from public.p2_invites where from_id = v and created_at > now() - interval '1 minute') >= 6 then raise exception 'MUITO_RAPIDO'; end if;
  update public.p2_invites set status = 'cancelado' where from_id = v and status = 'pendente';
  insert into public.p2_invites (from_id, to_id, from_hero, to_hero)
    values (v, t, p_hero, case p_hero when 'G' then 'L' else 'G' end) returning id into r;
  return r;
end $$;

create function public.answer_p2(p_id uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); s text;
begin
  update public.p2_invites set status = case when p_accept then 'aceito' else 'recusado' end
    where id = p_id and to_id = v and status = 'pendente' and expires_at > now() returning status into s;
  if s is null then raise exception 'CONVITE_VENCIDO'; end if;
  return s;
end $$;

create function public.cancel_p2(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.p2_invites set status = 'cancelado' where id = p_id and from_id = private.me() and status = 'pendente';
$$;

-- Convites que interessam a mim, já com o @ de cada lado.
create function public.my_p2() returns table (id uuid, from_user text, to_user text, from_hero text, to_hero text, status text, seed integer, mine boolean)
language sql stable security definer set search_path = '' as $$
  select i.id, a.username, b.username, i.from_hero, i.to_hero, i.status, i.seed, i.from_id = private.me()
  from public.p2_invites i join public.profiles a on a.id = i.from_id join public.profiles b on b.id = i.to_id
  where private.me() in (i.from_id, i.to_id) and i.created_at > now() - interval '3 minutes'
  order by i.created_at desc limit 6;
$$;

-- Fecha a partida: metade dos pontos (arredondada para baixo) para cada @.
create function public.finish_p2(p_id uuid, p_total integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); i public.p2_invites; h integer;
begin
  select * into i from public.p2_invites where id = p_id and v in (from_id, to_id) for update;
  if i.id is null then raise exception 'CONVITE_NAO_ENCONTRADO'; end if;
  if i.status = 'encerrado' then return i.total_score / 2; end if;
  if i.status <> 'aceito' or p_total is null or p_total < 0 or p_total > 40000 then raise exception 'PONTOS_INVALIDOS'; end if;
  h := p_total / 2;
  update public.p2_invites set status = 'encerrado', total_score = p_total where id = p_id;
  perform private.record(i.from_id, 'principal', h);
  perform private.record(i.to_id, 'principal', h);
  if p_total >= 25000 then update public.profiles set aurora_2027 = true where id in (i.from_id, i.to_id); end if;
  return h;
end $$;

-- ---------- Vilas de até 12 jogadores ----------
create function public.join_villa(p_avoid integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); r integer; n integer;
begin
  perform pg_advisory_xact_lock(1227);  -- uma entrada por vez: nunca passa de 12
  delete from public.villa_players where seen_at < now() - interval '45 seconds' or profile_id = v;
  delete from public.npc_queue where profile_id = v;
  select g into r from generate_series(1, 500) g
    where g is distinct from p_avoid and (select count(*) from public.villa_players where room = g) < 12
    order by g limit 1;
  if r is null then raise exception 'SEM_VAGA'; end if;
  insert into public.villa_rooms (number) values (r) on conflict do nothing;
  insert into public.villa_players (profile_id, room) values (v, r);
  select count(*) into n from public.villa_players where room = r;
  return jsonb_build_object('room', r, 'count', n);
end $$;

create function public.ping_villa() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); r integer;
begin
  update public.villa_players set seen_at = now() where profile_id = v returning room into r;
  if r is null then return null; end if;
  return jsonb_build_object('room', r, 'count',
    (select count(*) from public.villa_players where room = r and seen_at > now() - interval '45 seconds'));
end $$;

create function public.leave_villa() returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.me();
begin
  delete from public.villa_players where profile_id = v;
  delete from public.npc_queue where profile_id = v;
end $$;

-- ---------- Conversa com NPC: um por vez, com fila curta e tempo limite ----------
create function private.npc_clean(p_room integer) returns void
language sql security definer set search_path = '' as $$
  delete from public.npc_queue where room = p_room and touched_at < now() - interval '25 seconds';
$$;

create function public.npc_state(p_npc text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); r integer;
begin
  select room into r from public.villa_players where profile_id = v;
  if r is null then return '[]'; end if;
  perform private.npc_clean(r);
  return coalesce((select jsonb_agg(p.username order by q.id) from public.npc_queue q join public.profiles p on p.id = q.profile_id
    where q.room = r and q.npc = p_npc), '[]');
end $$;

create function public.npc_talk(p_npc text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid := private.need_me(); r integer;
begin
  select room into r from public.villa_players where profile_id = v;
  if r is null then raise exception 'FORA_DA_VILA'; end if;
  perform pg_advisory_xact_lock(1228, r);
  perform private.npc_clean(r);
  update public.npc_queue set touched_at = now() where profile_id = v and room = r and npc = p_npc;
  if not found then
    delete from public.npc_queue where profile_id = v;
    if (select count(*) from public.npc_queue where room = r and npc = p_npc) >= 4 then raise exception 'FILA_CHEIA'; end if;
    insert into public.npc_queue (room, npc, profile_id) values (r, p_npc, v);
  end if;
  return public.npc_state(p_npc);
end $$;

create function public.npc_leave() returns void
language sql security definer set search_path = '' as $$
  delete from public.npc_queue where profile_id = private.me();
$$;

-- ---------- Segurança em nível de linha ----------
alter table public.profiles      enable row level security;
alter table public.scores        enable row level security;
alter table public.p2_invites    enable row level security;
alter table public.villa_rooms   enable row level security;
alter table public.villa_players enable row level security;
alter table public.npc_queue     enable row level security;
alter table private.account_secrets enable row level security;
alter table private.account_devices enable row level security;
alter table private.login_attempts  enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on schema private from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

-- Só aparece para os outros o que o jogo mostra na tela.
grant select (id, username, accent, character, is_sim) on public.profiles to anon, authenticated;
grant select on public.scores, public.global_ranking, public.mode_ranking to anon, authenticated;
grant select on public.villa_rooms, public.villa_players, public.npc_queue, public.p2_invites to authenticated;

create policy "perfis visíveis no ranking" on public.profiles for select to anon, authenticated using (true);
create policy "recordes visíveis"          on public.scores for select to anon, authenticated using (true);
create policy "salas visíveis"             on public.villa_rooms for select to authenticated using (true);
create policy "ocupação visível"           on public.villa_players for select to authenticated using (true);
create policy "fila visível"               on public.npc_queue for select to authenticated using (true);
grant usage on schema private to authenticated;
grant execute on function private.me() to authenticated;
create policy "convites só dos envolvidos" on public.p2_invites for select to authenticated
  using ((select private.me()) in (from_id, to_id));

grant execute on function public.server_now() to anon, authenticated;
grant execute on function
  public.create_account(text, text, text, text, jsonb), public.login_account(text, text), public.my_account(),
  public.logout_account(), public.save_account(jsonb), public.reset_account(), public.join_show(),
  public.submit_score(text, integer), public.invite_p2(text, text), public.answer_p2(uuid, boolean),
  public.cancel_p2(uuid), public.my_p2(), public.finish_p2(uuid, integer), public.join_villa(integer),
  public.ping_villa(), public.leave_villa(), public.npc_state(text), public.npc_talk(text), public.npc_leave()
  to authenticated;

-- ---------- Tempo real ----------
do $$ begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then create publication supabase_realtime; end if;
end $$;
alter publication supabase_realtime add table public.p2_invites, public.npc_queue;
