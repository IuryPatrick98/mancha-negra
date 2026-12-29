
const SUPABASE_URL = 'https://krfcibxhwvvuktjbegoi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtyZmNpYnhod3Z2dWt0amJlZ29pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzAwMzQsImV4cCI6MjExMjI0NjAzNH0.x1Omd7yAagyKfrkIJtlYaK_SpOFT4ozw2VhqjR37cX8';
const ROOT_ADMINS = ['iurytanker2012@gmail.com', 'nicolasmonteiro.nam@gmail.com'];
const isRootAdmin = (email) => ROOT_ADMINS.includes((email || '').toLowerCase());
// Patrocinadores exibidos na barra abaixo do cabeçalho, em todas as abas.
// Para trocar um nome pela logo, preencha "logo" com a URL ou caminho da imagem.
const SPONSORS = [
  { name: 'TN', logo: 'data:image/png;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkAfWQAAAQB0Uk5TAP4CMk7LbCizkRUMAwQHAkoDBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO1THrAAAAMDSURBVHja7ZrrdqQgDIA1JNzUme6+/8Mu3mZQ4gC2Ys9Z8qPtFOWDJIRApmlCASfTH1ZITa1soCkoKxqNY0+iyg5gUG/0JFiQD82Xjy7NB7ABvii/EW3lV/59fPX7+OJmvr3X/qZo+A34ZIvy9/qnq60/wEZ28zfQdF7r4bZx3LY2f37kJdaDa9GFPZ1A+x+fuwd6lFvx+Zs2RPF45SdLb8P86aEQuwaO8yjE6f2/0383D5k2Q8jgn7WD5dcgUE7Ziu6AUZR1yQz579vdCNpMIXyroBPS69xz1InwELs8avEotdEh5Q6gNaOmATqpD8LkSLf+tPcd+CtaZvOdpkeEOQrT7qeKWNXtKKsfiny+C0mOTzzftdi4T5n+pQLdntEAhO8tfCaB5XX4PG2A1p1J+Pm72cvkKUAQcNJFAc9PX896XiWQFwHemyLHz+pMLv5yTgEda/8sY74c5gwfOX7eYqLHZIHhlAsaht/rXC+GOWDgiRjA8DE/jsx7YKOyowCF/vfIjuX4PvN/iNepSzI/lGp/wxp36UXExiMkchIMV5+YgG02W+aaA32ZrWE5SbcYGSf00QB+lhYsBwROKM1LJc5OBqjZMBZmwCbl/AXxxEEbFOAlYr384ADvfrH9Pp+MFHabA/JbEwX9PvX3+KPGZ+Q+MwZmz26DbhPvf1j+qPH9tDcDEHF+4vmf4ZM4Rq8v6Qv5GDuLuHZ5IV9Ez1d96Nw/yY8eVJneK7/yfxVfVX7lV37lV37lV/5/x6/5V+XfyQe6l8+c/2UaX/0Av4H+Xv7A3JGYcvpnywE0lOQzt2QC+nJ8wd0ShmXfy/iWLzfNl579esFzFd9xuHtSWWr+RzUcMohCjDfksFRtLuOLWNHi0vk30ZvtiXMhP1aOUgd89VPzt7fyowpQ1+p//GoB3cnnk+CC/IgFxMX2jxXFr5//5wGU4H+qCRfhj8/qe9a/VxPW981/rsgKGQxBj1++4UpJkMCHDP5SE7YojZ6q7UTaSLTL/rszD6V8S9V51UZtpP4BalUnF6VB1lYAAAAASUVORK5CYII=' },
  { name: 'Lagarttus', logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG8AAABgCAMAAAAkTdyHAAADAFBMVEUAAAD///////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABrTFkDAAABAHRSTlMABfnPLq9ukE8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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' },
  { name: 'Murilo Santana', logo: 'data:image/png;base64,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' },
  { name: 'Dr. Leonardo Felix', logo: 'patrocinadores/leonardo-felix.png' },
  { name: 'Nicolas Monteiro', logo: 'patrocinadores/nicolas-monteiro.png' },
];
(function renderSponsors(){
  const list = document.getElementById('sponsorsList');
  if(!list) return;
  list.innerHTML = SPONSORS.map(s => s.logo
    ? '<span class="sponsor"><img src="' + s.logo + '" alt="' + s.name + '"></span>'
    : '<span class="sponsor">' + s.name + '</span>').join('');
})();
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let state = { players: [], matches: [], opponents: [], nextMatch: null, cards: [], cardsError: false };
let rankingMode = 'gols'; // gols | assists | jogos | ga — 4 rankings dentro da aba Ranking
let rankingExpanded = false; // lista recolhida: só do 4º ao 10º; expandida: ranking completo
let expandedYears = new Set(); // anos de Partidas começam todos recolhidos; clique expande um ano
let rankingYearFilter = 'todos'; // todos | YYYY — gols legacy não têm ano: só contam em "Todos os anos"
let playerSearchTerm = ''; // pesquisa do Elenco por nome (filtro ao digitar)
let editingScorers = {};
let pendingPhoto = null;
let pendingCrest = null; // null = não mexer no escudo; data URI = novo escudo do adversário
let profile = null;
let currentUser = null;
const isAdmin = () => !!(profile && profile.role === 'admin' && profile.status === 'approved');
const isApproved = () => !!(profile && profile.status === 'approved');
const SILHOUETTE = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sem foto"><rect width="64" height="64" fill="#1b1b1e"/><circle cx="32" cy="22" r="12" fill="#8e8e95"/><path d="M8 64c3-16 12-24 24-24s21 8 24 24z" fill="#8e8e95"/></svg>';
function avatarHTML(photo, name, cls){
  const c = 'avatar' + (cls ? ' ' + cls : '');
  if(photo && typeof photo === 'string' && photo.indexOf('data:image') === 0)
    return '<img class="' + c + '" src="' + photo + '" alt="Foto de ' + esc(name) + '">';
  return '<span class="' + c + '" title="Sem foto">' + SILHOUETTE + '</span>';
}
function cleanPhoto(v){ return (typeof v === 'string' && v.indexOf('data:image') === 0 && v.length < 500000) ? v : ''; }
function setPhotoPreview(photo){ document.getElementById('photoPreview').innerHTML = photo ? '<img src="' + photo + '" alt="Prévia da foto">' : SILHOUETTE; document.getElementById('photoRemove').style.display = photo ? 'inline-block' : 'none'; }
// Nova logo do Mancha (a mesma do cabeçalho, sem duplicar o base64 no código).
const MANCHA_LOGO = document.getElementById('logo').src;
(function(){ const hl = document.getElementById('heroLogo'); if(hl) hl.src = MANCHA_LOGO; })();
// Escudo genérico cinza para adversário sem escudo cadastrado.
const GENERIC_CREST = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escudo genérico"><path d="M32 3 L55 10 V30 C55 46 45 56 32 61 C19 56 9 46 9 30 V10 Z" fill="#55555e" stroke="#8e8e95" stroke-width="2.5"/><path d="M32 10 L48 15 V30 C48 42 41 50 32 54 C23 50 16 42 16 30 V15 Z" fill="#3a3a41"/></svg>';
function opponentKey(name){ return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
function opponentRecord(name){ const k = opponentKey(name); return (state.opponents || []).find(o => opponentKey(o.name) === k) || null; }
function opponentCrest(name){ const o = opponentRecord(name); return o ? cleanPhoto(o.crest) : ''; }
function crestHTML(crest, name){
  if(crest) return '<span class="crest"><img src="' + crest + '" alt="Escudo de ' + esc(name) + '"></span>';
  return '<span class="crest generic" title="Sem escudo cadastrado">' + GENERIC_CREST + '</span>';
}
function matchupHTML(m){
  return '<div class="matchup">'
    + '<div class="team"><span class="crest"><img src="' + MANCHA_LOGO + '" alt="Escudo do Mancha Negra"></span><span class="team-name">Mancha Negra</span></div>'
    + '<div class="score">' + Number(m.gf) + ' x ' + Number(m.ga) + '</div>'
    + '<div class="team">' + crestHTML(opponentCrest(m.opponent), m.opponent) + '<span class="team-name">' + esc(m.opponent) + '</span></div>'
    + '</div>';
}
function setCrestPreview(crest){
  const el = document.getElementById('crestPreview');
  if(!el) return;
  el.classList.toggle('generic', !crest);
  el.innerHTML = crest ? '<img src="' + crest + '" alt="Prévia do escudo do adversário">' : GENERIC_CREST;
}
// Igual ao processo da foto do jogador (máx. 256px), mas em PNG para
// preservar a transparência do escudo.
function processCrest(file, cb){
  if(!file){ cb(''); return; }
  if(file.type.indexOf('image/') !== 0){ alert('Escolha um arquivo de imagem.'); cb(null); return; }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 256, scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d'); if(!ctx){ alert('Este navegador não suporta redimensionar a imagem.'); cb(null); return; }
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL('image/png'));
    };
    img.onerror = () => { alert('Não foi possível ler essa imagem.'); cb(null); };
    img.src = reader.result;
  };
  reader.onerror = () => { alert('Não foi possível ler esse arquivo.'); cb(null); };
  reader.readAsDataURL(file);
}
function processPhoto(file, cb){
  if(!file){ cb(''); return; }
  if(file.type.indexOf('image/') !== 0){ alert('Escolha um arquivo de imagem.'); cb(null); return; }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 256, scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d'); if(!ctx){ alert('Este navegador não suporta redimensionar a foto.'); cb(null); return; } ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { alert('Não foi possível ler essa imagem.'); cb(null); };
    img.src = reader.result;
  };
  reader.onerror = () => { alert('Não foi possível ler esse arquivo.'); cb(null); };
  reader.readAsDataURL(file);
}
function esc(s){ return String(s ?? '').replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function fmtDate(iso){ if(!iso) return ''; const p = iso.split('-'); return p.length===3 ? p[2]+'/'+p[1]+'/'+p[0] : iso; }
function playerName(id){ const p = state.players.find(x=>x.id===id); return p ? p.name : 'Jogador removido'; }
function showConfigError(err){
  const el = document.getElementById('configError');
  const msg = (err && err.message) ? err.message : String(err || '');
  const missing = /relation|PGRST205|42P01|does not exist|Could not find the table/i.test(msg);
  el.style.display = 'block';
  el.innerHTML = missing
    ? '<strong>Banco ainda não configurado.</strong><br>Aplique o arquivo <code>supabase/migrations/001_init.sql</code> no SQL Editor do Supabase (projeto mancha-negra) e recarregue a página.'
    : '<strong>Não foi possível carregar seus dados.</strong><br>' + esc(msg);
}
function showScreen(name){
  const login = document.getElementById('loginSection');
  const pend = document.getElementById('pendingSection');
  const block = document.getElementById('blockedSection');
  const nav = document.querySelector('nav');
  const appSections = ['inicio','partidas','ranking','elenco','historia','cartinhas','acesso','perfil'];
  login.style.display = name === 'login' ? 'block' : 'none';
  pend.style.display = name === 'pending' ? 'block' : 'none';
  block.style.display = name === 'blocked' ? 'block' : 'none';
  nav.style.display = name === 'app' ? '' : 'none';
  appSections.forEach(id => {
    const s = document.getElementById(id);
    if(s) s.style.display = name === 'app' ? '' : 'none';
    if(s) s.classList.toggle('active', name === 'app' && id === 'inicio');
  });
  document.querySelectorAll('nav button[data-tab]').forEach(b => b.classList.toggle('active', name === 'app' && b.dataset.tab === 'inicio'));
  if(name === 'app') setMenuCurrent('inicio');
  if(name === 'app') window.scrollTo({top: 0});
}
function applyRoleUI(){
  const admin = isAdmin();
  const loggedIn = !!currentUser;
  document.getElementById('acessoTab').style.display = admin ? '' : 'none';
  document.querySelector('button[data-tab="perfil"]').style.display = loggedIn ? '' : 'none';
  document.getElementById('playerForm').style.display = admin ? '' : 'none';
  document.getElementById('matchForm').style.display = admin ? '' : 'none';
  document.getElementById('exportBtn').style.display = admin ? '' : 'none';
  document.getElementById('importBtn').style.display = admin ? '' : 'none';
  document.getElementById('clearBtn').style.display = admin ? '' : 'none';
  if(!admin) document.getElementById('nextMatchForm').style.display = 'none';
  renderNextMatch();
  if(typeof renderCards === 'function') renderCards();
  const note = document.getElementById('viewerNote');
  if(note){
    if(admin){ note.style.display = 'none'; }
    else if(loggedIn){
      note.textContent = 'Você entrou como USER: pode visualizar o histórico, mas não pode criar, editar ou excluir.';
      note.style.display = 'block';
    } else {
      note.textContent = 'Você está vendo o site sem entrar — só visualização. Use o botão Entrar no topo para acessar sua conta.';
      note.style.display = 'block';
    }
  }
}
// Site público: carrega os dados e mostra o app mesmo sem sessão.
// Exige a migração 005_public_read.sql aplicada no Supabase; sem ela,
// a leitura anônima é bloqueada pelo RLS e o site aparece vazio.
async function enterPublic(){
  document.getElementById('userBar').style.display = 'none';
  document.getElementById('headerLoginBtn').style.display = '';
  await loadData();
  applyRoleUI();
  showScreen('app');
}
// Nome exibido no cabeçalho: nome do perfil (Meu Perfil / conta Google);
// sem nome, usa a parte do e-mail antes do @. O e-mail completo fica no tooltip.
function displayUserName(){
  if(profile && profile.name && profile.name.trim()) return profile.name.trim();
  const email = (currentUser && currentUser.email) || '';
  return email ? email.split('@')[0] : '';
}
function updateHeaderUser(){
  const el = document.getElementById('userEmail');
  if(el){ el.textContent = displayUserName(); el.title = (currentUser && currentUser.email) || ''; }
}
async function enterApp(user){
  currentUser = user;
  const res = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if(res.error){ showConfigError(res.error); showScreen('login'); return; }
  let data = res.data;
  if(!data){
    const email = (user.email || '').toLowerCase();
    const isRoot = isRootAdmin(email);
    const ins = await sb.from('profiles').insert({ id: user.id, email, role: isRoot ? 'admin' : 'user', status: isRoot ? 'approved' : 'pending' });
    if(ins.error){ showConfigError(ins.error); showScreen('login'); return; }
    const r2 = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if(r2.error || !r2.data){ showConfigError(r2.error || new Error('perfil não criado')); showScreen('login'); return; }
    data = r2.data;
  }
  profile = data;
  // Nome da conta Google (quando existir) preenche o perfil, se ainda estiver vazio.
  const metaName = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || '';
  if(!profile.name && metaName){
    const upd = await sb.from('profiles').update({ name: metaName }).eq('id', user.id);
    if(!upd.error) profile.name = metaName;
  }
  document.getElementById('userEmail').textContent = displayUserName();
  document.getElementById('userEmail').title = currentUser.email || '';
  document.getElementById('userRole').textContent = profile.role === 'admin' ? 'ADMIN' : 'USER';
  document.getElementById('userBar').style.display = 'flex';
  document.getElementById('headerLoginBtn').style.display = 'none';
  renderProfile();
  if(profile.status === 'pending'){ showScreen('pending'); return; }
  if(profile.status === 'blocked'){ showScreen('blocked'); return; }
  await loadData();
  applyRoleUI();
  showScreen('app');
  if(isAdmin()) loadUsers();
}
async function loadData(){
  const [pl, mt, st, op, nm, cd] = await Promise.all([
    sb.from('players').select('*').order('name'),
    sb.from('matches').select('*').order('date', { ascending: false }),
    sb.from('match_stats').select('*'),
    // Escudos dos adversários (migração 006). Se a tabela ainda não existir,
    // o site continua funcionando e mostra o escudo genérico cinza.
    sb.from('opponents').select('*'),
    // Próximo jogo (migração 007). Se a tabela ainda não existir, o site
    // continua funcionando e mostra "Próximo jogo a definir".
    sb.from('next_match').select('*').order('updated_at', { ascending: false }).limit(1),
    // Cartinhas (migração 008). Se a tabela ainda não existir, o resto
    // do site continua funcionando e a aba avisa o que falta aplicar.
    sb.from('player_cards').select('*')
  ]);
  const err = pl.error || mt.error || st.error;
  if(err){ showConfigError(err); return; }
  state.opponents = (op && !op.error && op.data) ? op.data : [];
  state.nextMatch = (nm && !nm.error && nm.data && nm.data.length) ? nm.data[0] : null;
  state.cards = (cd && !cd.error && cd.data) ? cd.data : [];
  state.cardsError = !!(cd && cd.error);
  state.players = pl.data || [];
  const byMatch = {};
  (st.data || []).forEach(s => { (byMatch[s.match_id] = byMatch[s.match_id] || []).push({ playerId: s.player_id, goals: s.goals, assists: s.assists }); });
  state.matches = (mt.data || []).map(m => ({ id: m.id, date: m.date, type: m.type, opponent: m.opponent, tournament: m.tournament || '', gf: m.gf, ga: m.ga, notes: m.notes || '', scorers: byMatch[m.id] || [] }));
  renderAll();
}
async function loginWithGoogle(){
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
  if(error) alert('Não foi possível iniciar o login com Google: ' + error.message);
}
// ---- login com e-mail e senha ----
let authMode = 'login'; // 'login' | 'signup'
function authMsg(text, kind){
  const el = document.getElementById('authMsg');
  el.textContent = text;
  el.className = 'auth-msg ' + (kind || 'err');
}
function setAuthMode(mode){
  authMode = mode;
  const signup = mode === 'signup';
  document.getElementById('authNameField').style.display = signup ? '' : 'none';
  document.getElementById('authPassword').autocomplete = signup ? 'new-password' : 'current-password';
  document.getElementById('authSubmitBtn').textContent = signup ? 'Criar conta' : 'Entrar';
  document.getElementById('authLinksLogin').style.display = signup ? 'none' : '';
  document.getElementById('authLinksSignup').style.display = signup ? '' : 'none';
  authMsg('', '');
  document.getElementById('authMsg').className = 'auth-msg';
}
function friendlyAuthError(err){
  const m = (err && err.message) || '';
  if(/email.*confirm|confirmation|not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar: enviamos um link de confirmação para ele.';
  if(/invalid login|invalid credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if(/user already registered|already registered/i.test(m)) return 'Já existe uma conta com esse e-mail. Tente entrar ou use "Esqueci minha senha".';
  if(/password.*at least|password should/i.test(m)) return 'A senha precisa ter no mínimo 6 caracteres.';
  if(/email logins are disabled|email.*disabled/i.test(m)) return 'O login por e-mail ainda não está habilitado no Supabase. Peça ao ADMIN para habilitar Authentication > Providers > Email.';
  if(/invalid email/i.test(m)) return 'Digite um e-mail válido.';
  return m || 'Não foi possível completar. Tente de novo.';
}
async function submitEmailAuth(){
  const email = document.getElementById('authEmail').value.trim().toLowerCase();
  const password = document.getElementById('authPassword').value;
  const name = document.getElementById('authName').value.trim();
  if(!email || !password){ authMsg('Digite o e-mail e a senha.'); return; }
  const btn = document.getElementById('authSubmitBtn');
  btn.disabled = true;
  try{
    if(authMode === 'signup'){
      if(password.length < 6){ authMsg('A senha precisa ter no mínimo 6 caracteres.'); return; }
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: window.location.origin } });
      if(error){ authMsg(friendlyAuthError(error)); return; }
      if(data && data.session && data.session.user){ await enterApp(data.session.user); return; }
      authMsg('Conta criada! Confira seu e-mail e clique no link de confirmação para ativar a conta. Depois entre normalmente.', 'ok');
      setAuthMode('login');
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if(error){ authMsg(friendlyAuthError(error)); return; }
      if(data && data.user){ await enterApp(data.user); }
    }
  } finally { btn.disabled = false; }
}
async function forgotPassword(){
  const email = document.getElementById('authEmail').value.trim().toLowerCase();
  if(!email){ authMsg('Digite seu e-mail no campo acima e clique em "Esqueci minha senha".'); return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
  if(error){ authMsg(friendlyAuthError(error)); return; }
  authMsg('Enviamos um link de redefinição de senha para ' + email + '. Confira seu e-mail.', 'ok');
}
// ---- Meu Perfil ----
function renderProfile(){
  if(!profile || !currentUser) return;
  document.getElementById('profileEmail').value = currentUser.email || '';
  document.getElementById('profileName').value = profile.name || '';
  document.getElementById('profilePhone').value = profile.phone || '';
}
async function saveProfile(e){
  if(e) e.preventDefault();
  const name = document.getElementById('profileName').value.trim();
  const phone = document.getElementById('profilePhone').value.trim();
  const msg = document.getElementById('profileMsg');
  const { error } = await sb.from('profiles').update({ name, phone }).eq('id', currentUser.id);
  if(error){
    msg.textContent = /column|does not exist|PGRST204/i.test(error.message)
      ? 'As colunas de Nome/Telefone ainda não existem no banco. O ADMIN precisa aplicar a migração supabase/migrations/004_add_profile_fields.sql no SQL Editor do Supabase.'
      : 'Não foi possível salvar: ' + error.message;
    return;
  }
  profile.name = name; profile.phone = phone;
  updateHeaderUser();
  msg.textContent = 'Perfil salvo.';
}
async function changePassword(e){
  if(e) e.preventDefault();
  const current = document.getElementById('currentPassword').value;
  const next = document.getElementById('newPassword').value;
  const confirm = document.getElementById('confirmPassword').value;
  const msg = document.getElementById('passwordMsg');
  msg.textContent = '';
  if(next.length < 6){ msg.textContent = 'A nova senha precisa ter no mínimo 6 caracteres.'; return; }
  if(next !== confirm){ msg.textContent = 'A nova senha e a confirmação não são iguais.'; return; }
  // Se informou a senha atual, confirma que ela está certa antes de trocar.
  if(current){
    const { error } = await sb.auth.signInWithPassword({ email: currentUser.email, password: current });
    if(error){ msg.textContent = 'A senha atual está incorreta.'; return; }
  }
  const { error } = await sb.auth.updateUser({ password: next });
  if(error){ msg.textContent = 'Não foi possível mudar a senha: ' + error.message; return; }
  document.getElementById('currentPassword').value = '';
  document.getElementById('newPassword').value = '';
  document.getElementById('confirmPassword').value = '';
  msg.textContent = 'Senha alterada com sucesso.';
}
async function logout(){ await sb.auth.signOut(); profile = null; currentUser = null; await enterPublic(); }

const MENU_LABELS = { inicio:'Início', partidas:'Partidas', ranking:'Ranking', elenco:'Elenco', historia:'História', cartinhas:'Cartinhas', perfil:'Meu Perfil', acesso:'Acesso' };
function setMenuCurrent(tab){
  const el = document.getElementById('menuCurrent');
  if(el) el.textContent = MENU_LABELS[tab] || tab;
}
function closeNavMenu(){
  const dd = document.getElementById('navDropdown');
  const tg = document.getElementById('menuToggle');
  if(dd) dd.hidden = true;
  if(tg){ tg.setAttribute('aria-expanded', 'false'); tg.setAttribute('aria-label', 'Abrir menu de abas'); }
}
// Dropdown ancorado ao botão do menu: abre logo abaixo dele, alinhado à
// esquerda do botão, recuando só o necessário para não vazar da tela.
function positionNavDropdown(){
  const dd = document.getElementById('navDropdown');
  const tg = document.getElementById('menuToggle');
  const nav = document.querySelector('nav.main-nav');
  if(!dd || !tg || !nav || dd.hidden) return;
  const btn = tg.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  const width = dd.offsetWidth;
  const margin = 12;
  const wanted = btn.left;
  const maxLeft = Math.max(margin, window.innerWidth - width - margin);
  const viewportLeft = Math.min(Math.max(wanted, margin), maxLeft);
  dd.style.left = (viewportLeft - navRect.left) + 'px';
}
document.getElementById('menuToggle').addEventListener('click', e => {
  e.stopPropagation();
  const dd = document.getElementById('navDropdown');
  const tg = document.getElementById('menuToggle');
  const open = dd.hidden;
  dd.hidden = !open;
  if(open) positionNavDropdown();
  tg.setAttribute('aria-expanded', open ? 'true' : 'false');
  tg.setAttribute('aria-label', open ? 'Fechar menu de abas' : 'Abrir menu de abas');
});
window.addEventListener('resize', positionNavDropdown);
window.addEventListener('scroll', positionNavDropdown, { passive: true });
document.addEventListener('click', e => {
  const nav = document.querySelector('nav.main-nav');
  if(nav && !nav.contains(e.target)) closeNavMenu();
});
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeNavMenu(); });
document.querySelectorAll('nav button[data-tab]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('nav button[data-tab]').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  document.querySelectorAll('main section').forEach(s=>s.classList.remove('active'));
  document.getElementById(b.dataset.tab).classList.add('active');
  setMenuCurrent(b.dataset.tab);
  closeNavMenu();
}));
function goTab(tab){ document.querySelector('nav button[data-tab="'+tab+'"]').click(); }
function computeRanking(year){
  // gols (total do ranking) = gols em partidas listadas + legacy_goals (partidas antigas não listadas).
  // Com um ano específico, só entram as partidas daquele ano; legacy_goals não têm
  // ano (não há partida/placar/data para eles), então ficam fora do filtro por ano.
  const y = year || 'todos';
  const map = {};
  state.players.forEach(p => map[p.id] = { id:p.id, name:p.name, pos:p.position||'', num:p.number||'', photo:cleanPhoto(p.photo), jogos:0, gols:0, assists:0, listed:0, legacy: y==='todos' ? Math.max(0, Number(p.legacy_goals)||0) : 0 });
  state.matches.forEach(m => {
    if(y!=='todos' && String(m.date||'').slice(0,4)!==y) return;
    (m.scorers||[]).forEach(s => {
      if(!map[s.playerId]) map[s.playerId] = { id:s.playerId, name:playerName(s.playerId), pos:'', num:'', photo:'', jogos:0, gols:0, assists:0, listed:0, legacy:0 };
      map[s.playerId].listed += Number(s.goals)||0;
      map[s.playerId].assists += Number(s.assists)||0;
      map[s.playerId].jogos += 1;
    });
  });
  return Object.values(map).map(r => ({...r, gols: r.listed + r.legacy, ga: r.listed + r.legacy + r.assists}));
}
function renderStats(){
  const m = state.matches;
  const w = m.filter(x=>x.gf>x.ga).length, d = m.filter(x=>x.gf===x.ga).length, l = m.filter(x=>x.gf<x.ga).length;
  const gf = m.reduce((a,x)=>a+Number(x.gf||0),0), ga = m.reduce((a,x)=>a+Number(x.ga||0),0);
  const cards = [['Partidas',m.length],['Vitórias',w],['Empates',d],['Derrotas',l],['Gols pró',gf],['Gols contra',ga],['Saldo',gf-ga]];
  document.getElementById('stats').innerHTML = cards.map(c=>'<div class="card"><div class="num">'+c[1]+'</div><div class="label">'+c[0]+'</div></div>').join('');
  const r = computeRanking();
  const top = (key,label) => { const s=[...r].filter(x=>x[key]>0).sort((a,b)=>b[key]-a[key]); return s.length ? '<div class="card dark"><div class="hl-player">'+avatarHTML(s[0].photo, s[0].name, 'lg')+'<div><div class="num" style="font-size:30px">'+s[0][key]+'</div><div class="label">'+label+'</div><div style="font-weight:800">'+esc(s[0].name)+'</div></div></div></div>' : ''; };
  document.getElementById('highlights').innerHTML = top('gols','gols — artilharia') + top('assists','assistências') + top('ga','G+A');
  renderCarousel();
  renderNextMatch();
}

// ---- Carrossel dos últimos jogos e card do próximo jogo ----
function matchDateLabel(m){
  const d = String(m.date || '');
  return /^\d{4}-01-01$/.test(d) ? d.slice(0, 4) : fmtDate(d);
}
function matchResultLabel(m){
  if(Number(m.gf) > Number(m.ga)) return 'Vitória do Colossal';
  if(Number(m.gf) < Number(m.ga)) return 'Derrota';
  return 'Empate';
}
function scorersLine(m){
  const goals = (m.scorers || []).filter(s => (Number(s.goals) || 0) > 0)
    .sort((a, b) => (Number(b.goals) || 0) - (Number(a.goals) || 0));
  if(!goals.length) return '';
  const parts = goals.map(s => playerName(s.playerId).toUpperCase() + ((Number(s.goals) || 0) > 1 ? ' (' + Number(s.goals) + 'X)' : ''));
  return 'GOLS: ' + parts.join(', ');
}
function carouselCrestHTML(crest, name){
  if(crest) return '<span class="cs-crest"><img src="' + crest + '" alt="Escudo de ' + esc(name) + '"></span>';
  return '<span class="cs-crest generic" title="Sem escudo cadastrado">' + GENERIC_CREST + '</span>';
}
function carouselMatchupHTML(m){
  return '<div class="cs-matchup">'
    + '<div class="cs-team"><span class="cs-crest"><img src="' + MANCHA_LOGO + '" alt="Escudo do Mancha Negra"></span><span class="cs-team-name">Mancha Negra</span></div>'
    + '<div class="cs-score">' + Number(m.gf) + ' <span class="cs-x">×</span> ' + Number(m.ga) + '</div>'
    + '<div class="cs-team">' + carouselCrestHTML(opponentCrest(m.opponent), m.opponent) + '<span class="cs-team-name">' + esc(m.opponent) + '</span></div>'
    + '</div>';
}
let carouselIndex = 0;
let carouselTimer = null;
let carouselPaused = false;
let carouselManualPaused = false;
function carouselGo(i){
  const track = document.getElementById('carouselTrack');
  if(!track) return;
  const total = track.children.length;
  if(!total) return;
  carouselIndex = ((i % total) + total) % total;
  track.style.transform = 'translateX(-' + (carouselIndex * 100) + '%)';
  document.querySelectorAll('#carouselDots button').forEach((b, j) => b.classList.toggle('active', j === carouselIndex));
  const counter = document.getElementById('carouselCounter');
  if(counter) counter.textContent = String(carouselIndex + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}
function carouselRestart(){
  if(carouselTimer) clearInterval(carouselTimer);
  carouselTimer = setInterval(() => { if(!carouselPaused && !carouselManualPaused) carouselGo(carouselIndex + 1); }, 4500);
}
function renderCarousel(){
  const el = document.getElementById('recent');
  if(!el) return;
  const recent = [...state.matches].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
  if(carouselTimer){ clearInterval(carouselTimer); carouselTimer = null; }
  if(!recent.length){
    el.innerHTML = '<div class="empty">Nenhuma partida registrada ainda.' + (isAdmin() ? ' Cadastre a primeira na aba Partidas.' : '') + '</div>';
    return;
  }
  const slide = m => {
    const meta = matchDateLabel(m) + ' · ' + (m.type === 'torneio' ? ('Torneio' + (m.tournament ? ' ' + esc(m.tournament) : '')) : 'Amistoso');
    const scorers = scorersLine(m);
    return '<div class="carousel-slide"><div class="cs-meta">' + meta + '</div>'
      + carouselMatchupHTML(m)
      + '<div class="cs-result">' + matchResultLabel(m) + '</div>'
      + (scorers ? '<div class="cs-scorers">' + esc(scorers).replace('GOLS:', '<strong>GOLS:</strong>') + '</div>' : '')
      + '</div>';
  };
  el.innerHTML = '<div class="carousel" id="carousel">'
    + '<img class="carousel-watermark" src="' + MANCHA_LOGO + '" alt="" aria-hidden="true">'
    + '<div class="carousel-head"><span class="carousel-title">Últimos jogos</span>'
    + '<span class="carousel-head-right"><span class="carousel-counter" id="carouselCounter">01 / ' + String(recent.length).padStart(2, '0') + '</span>'
    + '<button type="button" class="carousel-all" id="carouselAll">Ver todas &rsaquo;</button></span></div>'
    + '<div class="carousel-track" id="carouselTrack">' + recent.map(slide).join('') + '</div>'
    + (recent.length > 1
      ? '<div class="carousel-foot">'
        + '<button type="button" class="carousel-arrow prev" id="carouselPrev" aria-label="Jogo anterior">‹</button>'
        + '<div class="carousel-dots" id="carouselDots">' + recent.map((_, i) => '<button type="button" aria-label="Ir para o jogo ' + (i + 1) + '"></button>').join('') + '</div>'
        + '<span class="carousel-foot-right">'
        + '<button type="button" class="carousel-arrow carousel-pause" id="carouselPause" aria-label="Pausar carrossel" title="Pausar">❚❚</button>'
        + '<button type="button" class="carousel-arrow next" id="carouselNext" aria-label="Próximo jogo do carrossel">›</button>'
        + '</span></div>'
      : '')
    + '</div>';
  carouselIndex = 0;
  carouselPaused = false;
  carouselManualPaused = false;
  carouselGo(0);
  document.getElementById('carouselAll').addEventListener('click', () => goTab('partidas'));
  if(recent.length > 1){
    const box = document.getElementById('carousel');
    document.getElementById('carouselPrev').addEventListener('click', () => { carouselGo(carouselIndex - 1); carouselRestart(); });
    document.getElementById('carouselNext').addEventListener('click', () => { carouselGo(carouselIndex + 1); carouselRestart(); });
    const pauseBtn = document.getElementById('carouselPause');
    pauseBtn.addEventListener('click', () => {
      carouselManualPaused = !carouselManualPaused;
      pauseBtn.textContent = carouselManualPaused ? '▶' : '❚❚';
      pauseBtn.setAttribute('aria-label', carouselManualPaused ? 'Retomar carrossel' : 'Pausar carrossel');
      pauseBtn.title = carouselManualPaused ? 'Retomar' : 'Pausar';
      if(!carouselManualPaused) carouselRestart();
    });
    document.querySelectorAll('#carouselDots button').forEach((b, i) => b.addEventListener('click', () => { carouselGo(i); carouselRestart(); }));
    box.addEventListener('mouseenter', () => { carouselPaused = true; });
    box.addEventListener('mouseleave', () => { carouselPaused = false; });
    box.addEventListener('touchstart', () => { carouselPaused = true; }, { passive: true });
    box.addEventListener('touchend', () => { setTimeout(() => { carouselPaused = false; }, 3000); }, { passive: true });
    carouselRestart();
  }
}
function nextMatchDateLabel(nm){
  const p = String(nm.match_date || '').split('-').map(Number);
  if(p.length !== 3 || !p[0]) return '';
  const d = new Date(p[0], p[1] - 1, p[2]);
  const dias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  return dias[d.getDay()] + ', ' + p[2] + ' de ' + meses[p[1] - 1] + ' de ' + p[0];
}
function nextMatchIsUpcoming(nm){
  if(!nm || !nm.match_date) return false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const p = String(nm.match_date).split('-').map(Number);
  if(p.length !== 3) return false;
  return new Date(p[0], p[1] - 1, p[2]) >= today;
}
function renderNextMatch(){
  const el = document.getElementById('nextMatch');
  if(!el) return;
  const nm = state.nextMatch;
  const admin = isAdmin();
  const adminBtns = admin
    ? '<div class="nm-admin"><button type="button" class="btn small" id="nmEditBtn">' + (nm && nextMatchIsUpcoming(nm) ? 'Editar próximo jogo' : 'Cadastrar próximo jogo') + '</button>'
      + (nm ? '<button type="button" class="btn small ghost" id="nmClearBtn">Limpar</button>' : '') + '</div>'
    : '';
  if(!nm || !nextMatchIsUpcoming(nm)){
    el.innerHTML = '<div class="next-match"><p class="nm-kicker">Próximo jogo</p>'
      + '<div class="nm-empty">Próximo jogo a definir</div>' + adminBtns + '</div>';
  } else {
    const time = nm.match_time ? String(nm.match_time).slice(0, 5) : '';
    const when = nextMatchDateLabel(nm) + (time ? ' · ' + time : '');
    el.innerHTML = '<div class="next-match">'
      + '<p class="nm-kicker">Próximo jogo<span class="badge">' + (nm.type === 'torneio' ? 'Torneio' : 'Amistoso') + '</span></p>'
      + '<div class="matchup">'
      + '<div class="team"><span class="crest"><img src="' + MANCHA_LOGO + '" alt="Escudo do Mancha Negra"></span><span class="team-name">Mancha Negra</span></div>'
      + '<div class="nm-vs">x</div>'
      + '<div class="team">' + crestHTML(opponentCrest(nm.opponent), nm.opponent) + '<span class="team-name">' + esc(nm.opponent) + '</span></div>'
      + '</div>'
      + '<div class="nm-info"><div class="nm-when">' + esc(when) + '</div>'
      + (nm.location ? '<div class="nm-where">' + esc(nm.location) + '</div>' : '')
      + (nm.notes ? '<div class="nm-notes">' + esc(nm.notes) + '</div>' : '')
      + '</div>' + adminBtns + '</div>';
  }
  const editBtn = document.getElementById('nmEditBtn');
  if(editBtn) editBtn.addEventListener('click', openNextMatchForm);
  const clearBtn = document.getElementById('nmClearBtn');
  if(clearBtn) clearBtn.addEventListener('click', clearNextMatch);
}
function openNextMatchForm(){
  if(!isAdmin()) return;
  const nm = state.nextMatch || {};
  document.getElementById('nmOpponent').value = nm.opponent || '';
  document.getElementById('nmType').value = nm.type === 'torneio' ? 'torneio' : 'amistoso';
  document.getElementById('nmDate').value = nm.match_date || '';
  document.getElementById('nmTime').value = nm.match_time ? String(nm.match_time).slice(0, 5) : '';
  document.getElementById('nmLocation').value = nm.location || '';
  document.getElementById('nmNotes').value = nm.notes || '';
  document.getElementById('nmMsg').textContent = '';
  const form = document.getElementById('nextMatchForm');
  form.style.display = '';
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function nextMatchError(error){
  const msg = (error && error.message) || '';
  return /relation|PGRST205|42P01|does not exist|Could not find the table/i.test(msg)
    ? 'A tabela do próximo jogo ainda não existe no banco. Aplique a migração supabase/migrations/007_next_match.sql no SQL Editor do Supabase e tente de novo.'
    : 'Não foi possível salvar: ' + msg;
}
async function saveNextMatch(e){
  if(e) e.preventDefault();
  if(!isAdmin()) return;
  const data = {
    opponent: document.getElementById('nmOpponent').value.trim(),
    type: document.getElementById('nmType').value,
    match_date: document.getElementById('nmDate').value,
    match_time: document.getElementById('nmTime').value || null,
    location: document.getElementById('nmLocation').value.trim(),
    notes: document.getElementById('nmNotes').value.trim(),
    updated_at: new Date().toISOString()
  };
  if(!data.opponent || !data.match_date) return;
  const msg = document.getElementById('nmMsg');
  let res;
  if(state.nextMatch && state.nextMatch.id){
    res = await sb.from('next_match').update(data).eq('id', state.nextMatch.id).select('*').single();
  } else {
    res = await sb.from('next_match').insert(data).select('*').single();
  }
  if(res.error){ msg.textContent = nextMatchError(res.error); return; }
  state.nextMatch = res.data;
  document.getElementById('nextMatchForm').style.display = 'none';
  renderNextMatch();
}
async function clearNextMatch(){
  if(!isAdmin() || !state.nextMatch) return;
  if(!confirm('Limpar o próximo jogo cadastrado?')) return;
  const { error } = await sb.from('next_match').delete().eq('id', state.nextMatch.id);
  if(error){ alert(nextMatchError(error)); return; }
  state.nextMatch = null;
  document.getElementById('nextMatchForm').style.display = 'none';
  renderNextMatch();
}
function matchCard(m){
  const badge = m.type==='torneio' ? '<span class="badge">Torneio</span>' : '<span class="badge light">Amistoso</span>';
  const torn = m.type==='torneio' && m.tournament ? ' · '+esc(m.tournament) : '';
  return '<div class="item"><div class="top"><div><strong>'+fmtDate(m.date)+'</strong> '+badge+torn+'</div></div>'+matchupHTML(m)+(m.notes?'<p class="muted">'+esc(m.notes)+'</p>':'')+'</div>';
}

// ---- Exportar arte da partida para o Instagram (PNG 1080x1350, formato 4:5) ----
function loadArtImage(src){
  return new Promise(resolve => {
    if(!src){ resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function artRoundRect(ctx, x, y, w, h, r){
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y); ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr); ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h); ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr); ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}
function drawArtContain(ctx, img, x, y, w, h){
  if(!img || !img.width || !img.height) return false;
  const scale = Math.min(w / img.width, h / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return true;
}
function drawGenericCrestArt(ctx, cx, cy, w, h){
  const x = cx - w / 2, y = cy - h / 2;
  const shield = (inset, fill) => {
    const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
    ctx.beginPath();
    ctx.moveTo(ix + iw / 2, iy);
    ctx.lineTo(ix + iw, iy + ih * 0.11);
    ctx.lineTo(ix + iw, iy + ih * 0.48);
    ctx.bezierCurveTo(ix + iw, iy + ih * 0.76, ix + iw * 0.76, iy + ih * 0.91, ix + iw / 2, iy + ih);
    ctx.bezierCurveTo(ix + iw * 0.24, iy + ih * 0.91, ix, iy + ih * 0.76, ix, iy + ih * 0.48);
    ctx.lineTo(ix, iy + ih * 0.11);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  };
  shield(0, '#55555e');
  ctx.strokeStyle = '#9a9aa3'; ctx.lineWidth = 5; ctx.stroke();
  shield(22, '#34343b');
}
