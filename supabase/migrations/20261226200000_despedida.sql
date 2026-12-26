-- ============================================================
-- Despedida de 03/01/2027, às 17h (Brasília)
-- O ADM envia o áudio e as marcações das falas; os jogadores só
-- conseguem ler a partir das 16h45. Pode rodar mais de uma vez.
-- ============================================================
create or replace function private.despedida_aberta(p_agora timestamptz default now()) returns boolean
language sql stable set search_path = '' as $$ select p_agora >= timestamptz '2027-01-03 16:45:00-03'; $$;
revoke all on function private.despedida_aberta(timestamptz) from public, anon;
grant execute on function private.despedida_aberta(timestamptz) to authenticated;

update storage.buckets set allowed_mime_types = array['audio/mpeg', 'audio/mp3', 'audio/wav', 'application/json'] where id = 'show';

drop policy if exists "show: ouvir" on storage.objects;
drop policy if exists "show: adm envia" on storage.objects;
drop policy if exists "show: adm troca" on storage.objects;
create policy "show: ouvir" on storage.objects for select to authenticated
  using (bucket_id = 'show' and (private.is_admin() or (private.me() is not null and (
    (name = 'Janelas_da_Paz.mp3' and private.show_aberto()) or
    (name in ('Despedida.mp3', 'Despedida.wav', 'Despedida.json') and private.despedida_aberta())))));
create policy "show: adm envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'show' and name in ('Janelas_da_Paz.mp3', 'Despedida.mp3', 'Despedida.wav', 'Despedida.json') and private.is_admin());
create policy "show: adm troca" on storage.objects for update to authenticated
  using (bucket_id = 'show' and private.is_admin())
  with check (bucket_id = 'show' and name in ('Janelas_da_Paz.mp3', 'Despedida.mp3', 'Despedida.wav', 'Despedida.json') and private.is_admin());
