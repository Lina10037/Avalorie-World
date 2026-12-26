/* Configuração pública do Avalorie World.
   Preencha aqui, ou use o arquivo .env com "npm run build".
   Use SOMENTE a chave pública (anon / publishable) do Supabase.
   NUNCA coloque a chave service_role ou secret neste projeto.   */
const CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  MUSICA_BASE: 'public/assets/musica/travessia-de-avalorie.mp3',
  SHOW_MP3: '',        // só se quiser deixar a música do show pública no site (o normal é o cofre do Supabase)
  SHOW_SECONDS: 187,   // duração de Janelas da Paz
  TESTE_LOCAL: false   // true libera o Painel ADM sem conta. Deixe false no site público.
};
