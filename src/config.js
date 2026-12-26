/* Configuração pública do Avalorie World.
   Preencha aqui, ou use o arquivo .env com "npm run build".
   Use SOMENTE a chave pública (anon / publishable) do Supabase.
   NUNCA coloque a chave service_role ou secret neste projeto.   */
const CONFIG = {
  SUPABASE_URL: 'https://cakngmkmqxadhgenqufc.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_m1Q7ec9AP_DrNPs2smIrOQ_1rbISvb2',
  MUSICA_BASE: 'public/assets/musica/travessia-de-avalorie.mp3',
  SHOW_MP3: '',        // só se quiser deixar a música do show pública no site (o normal é o cofre do Supabase)
  DESPEDIDA: '2027-01-03T17:00', // último dia do jogo, no horário de Brasília
  DESPEDIDA_FECHA: true, // depois da despedida, o jogo fica na mensagem final. false deixa voltar para a vila
  DESPEDIDA_AUDIO: '',  // só se quiser o áudio público no site (o normal é o cofre do Supabase)
  SHOW_SECONDS: 187,   // duração de Janelas da Paz
  TESTE_LOCAL: false   // true libera o Painel ADM sem conta. Deixe false no site público.
};
