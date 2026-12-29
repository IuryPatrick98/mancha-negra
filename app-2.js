function wrapArtText(ctx, text, maxWidth){
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach(word => {
    const test = line ? line + ' ' + word : word;
    if(line && ctx.measureText(test).width > maxWidth){ lines.push(line); line = word; }
    else line = test;
  });
  if(line) lines.push(line);
  return lines;
}
function fitArtFont(ctx, text, maxWidth, startSize, weight, family){
  let size = startSize;
  while(size > 18){
    ctx.font = weight + ' ' + size + 'px ' + family;
    if(ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  }
  return size;
}
function artNameList(items, field){
  const rows = (items || [])
    .filter(s => (Number(s[field]) || 0) > 0)
    .sort((a, b) => (Number(b[field]) || 0) - (Number(a[field]) || 0) || playerName(a.playerId).localeCompare(playerName(b.playerId), 'pt-BR'))
    .map(s => {
      const n = Number(s[field]) || 0;
      return playerName(s.playerId).toUpperCase() + (n > 1 ? ' (' + n + 'X)' : '');
    });
  if(rows.length < 2) return rows.join('');
  return rows.slice(0, -1).join(', ') + ' E ' + rows[rows.length - 1];
}
function artSlug(text){
  return String(text || 'adversario').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'adversario';
}
window.exportMatchArt = async function(id, btn){
  const m = state.matches.find(x => x.id === id);
  if(!m) return;
  const originalText = btn ? btn.textContent : '';
  if(btn){ btn.disabled = true; btn.textContent = 'Gerando arte...'; }
  try{
    // Carrega todas as imagens antes de desenhar, para a arte não sair com buraco.
    const crestSrc = opponentCrest(m.opponent);
    const [manchaImg, opponentImg, sponsorImgs] = await Promise.all([
      loadArtImage(MANCHA_LOGO),
      loadArtImage(crestSrc),
      Promise.all(SPONSORS.map(s => loadArtImage(s.logo)))
    ]);
    if(document.fonts && document.fonts.ready) await document.fonts.ready;

    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    if(!ctx) throw new Error('canvas não suportado neste navegador');
    const condensed = '"Arial Narrow", "Helvetica Neue Condensed", Arial, sans-serif';
    const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
    const gold = '#f2c230';

    // Fundo preto moderno, com brilho sutil, faixas diagonais e marca d'água da logo.
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#232329'); bg.addColorStop(0.42, '#0b0b0d'); bg.addColorStop(1, '#000000');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 470, 40, W / 2, 470, 650);
    glow.addColorStop(0, 'rgba(255,255,255,0.16)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(-0.62);
    ctx.fillStyle = 'rgba(255,255,255,0.022)';
    for(let x = -1100; x < 1100; x += 118) ctx.fillRect(x, -1100, 34, 2200);
    ctx.restore();
    if(manchaImg){
      ctx.save(); ctx.globalAlpha = 0.035;
      drawArtContain(ctx, manchaImg, W / 2 - 390, 170, 780, 900);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
    artRoundRect(ctx, 28, 28, W - 56, H - 56, 42); ctx.stroke();

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // Título e metadados da partida.
    try{ ctx.letterSpacing = '3px'; }catch(e){}
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 124px ' + condensed;
    ctx.fillText('FIM DE JOGO', W / 2, 132);
    try{ ctx.letterSpacing = '0px'; }catch(e){}
    ctx.fillStyle = gold; ctx.fillRect(W / 2 - 118, 204, 236, 7);
    const dateText = /^\d{4}-01-01$/.test(String(m.date || ''))
      ? String(m.date).slice(0, 4)
      : fmtDate(m.date);
    const meta = [dateText, m.type === 'torneio' ? (m.tournament || 'Torneio') : 'Amistoso']
      .filter(Boolean).join('  •  ').toUpperCase();
    ctx.fillStyle = '#c9c9cd'; ctx.font = '700 29px ' + sans;
    ctx.fillText(meta, W / 2, 246);

    // Painel do confronto. Escudos em caixas idênticas, alinhados pelo centro
    // na mesma altura do placar, com respiro garantido dos dois lados.
    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    artRoundRect(ctx, 64, 292, W - 128, 428, 42); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();

    const crestCY = 470;              // centro vertical dos escudos e do placar
    const crestBoxW = 264, crestBoxH = 300;
    const crestCX = [232, 848];       // centros horizontais dos dois escudos
    const crestBox = (cx, img, generic) => {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#ffffff';
      artRoundRect(ctx, cx - crestBoxW / 2, crestCY - crestBoxH / 2, crestBoxW, crestBoxH, 38); ctx.fill();
      ctx.restore();
      // Mesma área interna para os dois escudos, sempre centrados na caixa.
      if(generic) drawGenericCrestArt(ctx, cx, crestCY, 200, 240);
      else drawArtContain(ctx, img, cx - 114, crestCY - 132, 228, 264);
    };
    crestBox(crestCX[0], manchaImg, !manchaImg);
    crestBox(crestCX[1], opponentImg, !opponentImg);

    // Placar centralizado entre as caixas, sem encostar nelas nem com dois dígitos.
    const scoreGap = (crestCX[1] - crestBoxW / 2) - (crestCX[0] + crestBoxW / 2);
    const score = Number(m.gf || 0) + ' x ' + Number(m.ga || 0);
    fitArtFont(ctx, score, scoreGap - 56, 150, '900', condensed);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(score, W / 2, crestCY);
    ctx.fillStyle = gold; ctx.fillRect(W / 2 - 54, crestCY + 96, 108, 6);

    // Nomes dos times: uma linha só, na mesma altura e com o mesmo tamanho
    // de fonte nos dois lados (reduz automaticamente se algum nome for longo).
    const nameTexts = ['MANCHA NEGRA', String(m.opponent || '').toUpperCase()];
    const fitName = (t) => {
      let size = 44, text = t;
      ctx.font = '900 ' + size + 'px ' + condensed;
      while(size > 16 && ctx.measureText(text).width > 330){
        size -= 2; ctx.font = '900 ' + size + 'px ' + condensed;
      }
      while(text.length > 4 && ctx.measureText(text).width > 330){
        text = text.slice(0, -2).trim() + '…';
      }
      return { text, size };
    };
    const fittedNames = nameTexts.map(fitName);
    const nameSize = Math.min(...fittedNames.map(n => n.size));
    ctx.font = '900 ' + nameSize + 'px ' + condensed;
    ctx.fillStyle = '#ffffff';
    fittedNames.forEach((n, i) => ctx.fillText(n.text, crestCX[i], 664));

    // Resultado.
    const result = Number(m.gf) > Number(m.ga) ? 'VITÓRIA DO COLOSSAL'
      : Number(m.gf) < Number(m.ga) ? 'DERROTA' : 'EMPATE';
    fitArtFont(ctx, result, 920, 72, '900', condensed);
    ctx.fillStyle = result === 'VITÓRIA DO COLOSSAL' ? gold : '#ffffff';
    ctx.fillText(result, W / 2, 796);

    // Goleadores e assistências, com tamanho ajustado ao espaço disponível.
    const goalsText = artNameList(m.scorers, 'goals');
    const assistsText = artNameList(m.scorers, 'assists');
    let y = 876;
    const drawStat = (label, value, startSize, color, maxLines) => {
      if(!value) return;
      let size = startSize;
      let lines = [];
      while(size >= 24){
        ctx.font = '700 ' + size + 'px ' + sans;
        lines = wrapArtText(ctx, label + value, 920);
        if(lines.length <= maxLines) break;
        size -= 3;
      }
      ctx.font = '700 ' + size + 'px ' + sans;
      ctx.fillStyle = color;
      lines.slice(0, maxLines).forEach(line => { ctx.fillText(line, W / 2, y); y += size + 13; });
      y += 8;
    };
    drawStat('GOLS: ', goalsText, 40, '#ffffff', assistsText ? 2 : 3);
    drawStat('ASSISTÊNCIAS: ', assistsText, 31, '#c9c9cd', 2);

    // Patrocinadores: barra escura arredondada para as logos brancas aparecerem.
    ctx.fillStyle = '#a9a9b3'; ctx.font = '900 21px ' + sans;
    try{ ctx.letterSpacing = '5px'; }catch(e){}
    ctx.fillText('PATROCINADORES', W / 2, 1146);
    try{ ctx.letterSpacing = '0px'; }catch(e){}
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#111114';
    artRoundRect(ctx, 64, 1172, W - 128, 112, 56); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
    // Alturas ópticas aprovadas na versão Muse: cada logo na sua altura,
    // largura pela proporção natural e respiro igual calculado entre os pares.
    const sponsorHeights = { 'TN': 72, 'Lagarttus': 80, 'Murilo Santana': 70, 'Dr. Leonardo Felix': 66, 'Nicolas Monteiro': 88 };
    const sponsorItems = SPONSORS.map((s, i) => {
      const img = sponsorImgs[i];
      const h = sponsorHeights[s.name] || 72;
      let w;
      if(img && img.naturalWidth && img.naturalHeight) w = img.naturalWidth * h / img.naturalHeight;
      else {
        ctx.font = '900 30px ' + sans;
        w = ctx.measureText(s.name.toUpperCase()).width;
      }
      return { s, img, w, h };
    });
    const sponsorInnerX = 80, sponsorInnerW = W - 160;
    const sponsorTotalW = sponsorItems.reduce((sum, it) => sum + it.w, 0);
    const sponsorGap = sponsorItems.length > 1
      ? Math.max(0, (sponsorInnerW - sponsorTotalW) / (sponsorItems.length - 1)) : 0;
    let sponsorX = sponsorInnerX + Math.max(0, (sponsorInnerW - sponsorTotalW - sponsorGap * (sponsorItems.length - 1)) / 2);
    sponsorItems.forEach(it => {
      if(it.img) drawArtContain(ctx, it.img, sponsorX, 1228 - it.h / 2, it.w, it.h);
      else {
        ctx.fillStyle = '#ffffff'; ctx.font = '900 30px ' + sans;
        ctx.fillText(it.s.name.toUpperCase(), sponsorX + it.w / 2, 1228);
      }
      sponsorX += it.w + sponsorGap;
    });
    ctx.fillStyle = '#8e8e95'; ctx.font = '600 22px ' + sans;
    ctx.fillText('mancha-negra.vercel.app', W / 2, 1302);

    const filename = 'mancha-negra-' + Number(m.gf || 0) + 'x' + Number(m.ga || 0) + '-' + artSlug(m.opponent) + '.png';
    const download = url => {
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
    };
    if(canvas.toBlob){
      await new Promise((resolve, reject) => canvas.toBlob(blob => {
        if(!blob){ reject(new Error('não foi possível gerar o PNG')); return; }
        const url = URL.createObjectURL(blob);
        download(url);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve();
      }, 'image/png'));
    } else {
      download(canvas.toDataURL('image/png'));
    }
  }catch(err){
    alert('Não foi possível exportar a arte: ' + (err && err.message ? err.message : err));
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = originalText || 'Exportar arte'; }
  }
};

function renderMatches(){
  const f = document.getElementById('filterType').value;
  const yearSel = document.getElementById('filterYear');
  // Anos presentes nas partidas (do mais recente ao mais antigo).
  const years = [...new Set(state.matches.map(m=>String(m.date||'').slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort((a,b)=>b.localeCompare(a));
  const prevYear = yearSel.value;
  yearSel.innerHTML = '<option value="todos">Todos os anos</option>' + years.map(y=>'<option value="'+y+'">'+y+'</option>').join('');
  yearSel.value = years.includes(prevYear) ? prevYear : 'todos';
  const fy = yearSel.value;
  let list = [...state.matches].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  if(f!=='todos') list = list.filter(m=>m.type===f);
  if(fy!=='todos') list = list.filter(m=>String(m.date||'').slice(0,4)===fy);
  const el = document.getElementById('matchList');
  if(!list.length){ el.innerHTML = '<div class="empty">Nenhuma partida neste filtro.' + (isAdmin() ? ' Cadastre uma partida acima.' : '') + '</div>'; return; }
  const admin = isAdmin();
  const card = m => {
    const scorers = (m.scorers||[]).filter(s=>(Number(s.goals)||0)+(Number(s.assists)||0)>0);
    const det = scorers.length ? '<p>'+scorers.map(s=>esc(playerName(s.playerId))+' — '+Number(s.goals||0)+' gol(s), '+Number(s.assists||0)+' assist.').join('<br>')+'</p>' : '';
    const actions = '<div class="match-actions"><button type="button" class="btn small" onclick="exportMatchArt(\''+m.id+'\', this)">Exportar arte</button>' + (admin ? '<button type="button" class="btn small ghost" onclick="editMatch(\''+m.id+'\')">Editar</button><button type="button" class="btn small danger" onclick="deleteMatch(\''+m.id+'\')">Excluir</button>' : '') + '</div>';
    return '<div class="item"><div class="top"><div><strong>'+fmtDate(m.date)+'</strong> '+(m.type==='torneio'?'<span class="badge">Torneio</span>':'<span class="badge light">Amistoso</span>')+(m.type==='torneio'&&m.tournament?' · '+esc(m.tournament):'')+'</div></div>'+matchupHTML(m)+det+(m.notes?'<p class="muted">'+esc(m.notes)+'</p>':'')+actions+'</div>';
  };
  // Agrupa as partidas por ano, do mais recente ao mais antigo.
  // Todos os anos começam recolhidos; clicar na faixa do ano expande/recolhe.
  const groups = {};
  list.forEach(m=>{ const y = String(m.date||'').slice(0,4) || 'Sem ano'; (groups[y] = groups[y] || []).push(m); });
  const orderedYears = Object.keys(groups).sort((a,b)=>b.localeCompare(a));
  el.innerHTML = orderedYears.map(y=>{
    const ms = groups[y];
    const w = ms.filter(m=>m.gf>m.ga).length, d = ms.filter(m=>m.gf===m.ga).length, l = ms.filter(m=>m.gf<m.ga).length;
    const open = expandedYears.has(y);
    return '<div class="year-group"><button type="button" class="year-head" data-year="'+esc(y)+'" aria-expanded="'+open+'"><span>'+esc(y)+' <span class="year-summary">— '+ms.length+' partidas · '+w+'V · '+d+'E · '+l+'D</span></span><span class="year-chevron" aria-hidden="true">'+(open?'▾':'▸')+'</span></button>' + (open ? '<div class="year-body">'+ms.map(card).join('')+'</div>' : '') + '</div>';
  }).join('');
  el.querySelectorAll('.year-head').forEach(b => b.addEventListener('click', () => {
    const y = b.dataset.year;
    if(expandedYears.has(y)) expandedYears.delete(y); else expandedYears.add(y);
    renderMatches();
  }));
}
function renderRanking(){
  // 4 rankings dentro da aba Ranking: Por Gols, Por Assistências,
  // Por Partidas Jogadas e Gols + Assistências (G+A). O filtro de Ano continua valendo em todos os
  // 4 modos. Gols (total) = gols em partidas listadas + legacy_goals
  // (partidas antigas não listadas); os legacy_goals não têm ano e só
  // contam em "Todos os anos". Não há legacy de assistências.
  const yearSel = document.getElementById('filterRankingYear');
  const years = [...new Set(state.matches.map(m=>String(m.date||'').slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort((a,b)=>b.localeCompare(a));
  const prevYear = yearSel.value;
  yearSel.innerHTML = '<option value="todos">Todos os anos</option>' + years.map(y=>'<option value="'+y+'">'+y+'</option>').join('');
  yearSel.value = years.includes(prevYear) ? prevYear : 'todos';
  rankingYearFilter = yearSel.value;
  let r = computeRanking(rankingYearFilter);
  // Filtra pelo critério do ranking escolhido (só quem tem algo nele).
  if(rankingMode === 'assists') r = r.filter(x => x.assists > 0);
  else if(rankingMode === 'jogos') r = r.filter(x => x.jogos > 0);
  else if(rankingMode === 'ga') r = r.filter(x => x.ga > 0);
  else r = r.filter(x => x.gols > 0);
  const sortKey = rankingMode === 'assists' ? 'assists' : rankingMode === 'jogos' ? 'jogos' : rankingMode === 'ga' ? 'ga' : 'gols';
  r.sort((a,b)=> b[sortKey]-a[sortKey] || b.gols-a.gols || b.assists-a.assists || a.name.localeCompare(b.name));
  document.querySelectorAll('[data-rank]').forEach(b=>b.classList.toggle('ghost', b.dataset.rank!==rankingMode));
  const el = document.getElementById('rankingTable');
  if(!state.players.length){ el.innerHTML = '<div class="empty">Nenhum jogador cadastrado ainda.</div>'; return; }
  const modeLabel = rankingMode === 'assists' ? 'assistências' : rankingMode === 'jogos' ? 'partidas jogadas' : rankingMode === 'ga' ? 'gols + assistências' : 'gols';
  if(!r.length){ el.innerHTML = '<div class="empty">Nenhum jogador com '+modeLabel+' neste filtro. Ajuste o ano ou o ranking acima.</div>'; return; }
  const yearNote = rankingYearFilter !== 'todos' ? '<p class="muted">Mostrando só as partidas de <strong>'+esc(rankingYearFilter)+'</strong>. Os gols de partidas sem placar cadastrado não têm ano e não entram neste filtro — para vê-los, escolha "Todos os anos".</p>' : '';
  const modeNote = rankingMode === 'jogos'
    ? ''
    : rankingMode === 'assists'
    ? '<p class="muted">Ordenado por assistências registradas nas partidas. Não há assistências de partidas sem placar cadastrado.</p>'
    : '';
  // Pódio: top 3 em 3 cards (2º, 1º maior no meio, 3º) e o restante do 4º em diante na tabela.
  const valOf = x => rankingMode === 'assists' ? x.assists : rankingMode === 'jogos' ? x.jogos : rankingMode === 'ga' ? x.ga : x.gols;
  const valLabel = rankingMode === 'assists' ? 'Assistências' : rankingMode === 'jogos' ? 'Jogos' : rankingMode === 'ga' ? 'G+A' : 'Gols';
  const top3 = r.slice(0, 3), rest = r.slice(3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
  const podium = podiumOrder.length ? '<div class="podium">' + podiumOrder.map(x => {
    const pos = r.indexOf(x) + 1;
    return '<div class="podium-card' + (pos === 1 ? ' first' : '') + '"><span class="rank">' + pos + 'º lugar</span>' + avatarHTML(x.photo, x.name, 'lg') + '<span class="pname">' + esc(x.name) + '</span><span class="ppos">' + esc(x.pos) + (x.num ? ' · #' + esc(x.num) : '') + '</span><span class="pval">' + valOf(x) + '</span><span class="plabel">' + valLabel + '</span></div>';
  }).join('') + '</div>' : '';
  // Lista: só do 4º ao 10º quando recolhida; ranking completo quando expandida.
  const shownRest = rankingExpanded ? rest : rest.slice(0, 7);
  const table = shownRest.length ? '<div class="table-wrap"><table><thead><tr><th>#</th><th>Foto</th><th>Jogador</th><th>Posição</th><th class="num">Jogos</th><th class="num">Gols</th><th class="num">Assist.</th><th class="num">G+A</th></tr></thead><tbody>' +
    shownRest.map((x,i)=>'<tr><td>'+(i+4)+'º</td><td>'+avatarHTML(x.photo, x.name, 'sm')+'</td><td><strong>'+esc(x.name)+'</strong>'+(x.num?' · #'+esc(x.num):'')+'</td><td>'+esc(x.pos)+'</td><td class="num">'+(rankingMode==='jogos'?'<strong>'+x.jogos+'</strong>':x.jogos)+'</td><td class="num">'+(rankingMode==='gols'?'<strong>'+x.gols+'</strong>':x.gols)+'</td><td class="num">'+(rankingMode==='assists'?'<strong>'+x.assists+'</strong>':x.assists)+'</td><td class="num">'+(rankingMode==='ga'?'<strong>'+x.ga+'</strong>':x.ga)+'</td></tr>').join('') +
    '</tbody></table></div>' : '';
  const expandBtn = rest.length > 7
    ? '<div style="text-align:center;margin-top:14px"><button class="btn" id="rankingExpandBtn" type="button">' + (rankingExpanded ? 'Mostrar menos' : 'Ver ranking completo (' + r.length + ' jogadores)') + '</button></div>'
    : '';
  el.innerHTML = modeNote + yearNote + podium + table + expandBtn;
  const expBtn = document.getElementById('rankingExpandBtn');
  if(expBtn) expBtn.addEventListener('click', () => { rankingExpanded = !rankingExpanded; renderRanking(); });
}
function renderPlayers(){
  const el = document.getElementById('playerList');
  if(!state.players.length){ el.innerHTML = '<div class="empty">Elenco vazio.' + (isAdmin() ? ' Cadastre o primeiro jogador acima.' : '') + '</div>'; return; }
  const admin = isAdmin();
  // Pesquisa por nome: ignora acentos e maiúsculas/minúsculas.
  const norm = s => (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = norm(playerSearchTerm);
  const list = q ? state.players.filter(p => norm(p.name).includes(q)) : state.players;
  if(!list.length){ el.innerHTML = '<div class="empty">Nenhum jogador encontrado para "' + esc(playerSearchTerm) + '".</div>'; return; }
  el.innerHTML = list.map(p=>'<div class="item"><div class="top"><div class="player-cell">'+avatarHTML(p.photo, p.name, '')+'<div><strong>'+esc(p.name)+'</strong>'+(p.number?' · camisa '+esc(p.number):'')+'<br><span class="muted">'+esc(p.position||'')+'</span></div></div>'+(admin?'<div><button class="btn small" onclick="editPlayer(\''+p.id+'\')">Editar</button><button class="btn small danger" onclick="deletePlayer(\''+p.id+'\')">Excluir</button></div>':'')+'</div></div>').join('');
}
function renderScorers(){
  // Seletor de goleadores: escolha o jogador no dropdown, informe gols e
  // assistências e clique em "+ Adicionar". Cada jogador adicionado aparece
  // numa linha compacta, com opção de remover. Nada muda no salvamento:
  // cada linha vira um match_stats da partida.
  const hint = document.getElementById('scorerHint');
  const picker = document.getElementById('scorerPicker');
  const sel = document.getElementById('scorerPlayer');
  const box = document.getElementById('scorers');
  const hasPlayers = state.players.length > 0;
  hint.style.display = hasPlayers ? 'none' : 'block';
  picker.style.display = hasPlayers ? '' : 'none';
  if(!hasPlayers){ box.innerHTML = ''; sel.innerHTML = ''; return; }
  const added = Object.keys(editingScorers).filter(id => state.players.some(p=>p.id===id));
  const prevSel = sel.value;
  sel.innerHTML = state.players.filter(p=>!added.includes(p.id)).map(p=>'<option value="'+p.id+'">'+esc(p.name)+(p.number?' (#'+esc(p.number)+')':'')+'</option>').join('');
  if(sel.options.length){ sel.value = [...sel.options].some(o=>o.value===prevSel) ? prevSel : sel.options[0].value; }
  box.innerHTML = added.map(id=>{
    const p = state.players.find(x=>x.id===id);
    const cur = editingScorers[id] || {goals:0, assists:0};
    return '<div class="scorer">'+avatarHTML(p.photo, p.name, 'sm')+'<label>'+esc(p.name)+(p.number?' (#'+esc(p.number)+')':'')+'</label><input type="number" min="0" value="'+cur.goals+'" data-scorer="'+id+'" data-field="goals" aria-label="Gols de '+esc(p.name)+'"><input type="number" min="0" value="'+cur.assists+'" data-scorer="'+id+'" data-field="assists" aria-label="Assistências de '+esc(p.name)+'"><button type="button" class="scorer-remove" onclick="removeScorer(\''+id+'\')" aria-label="Remover '+esc(p.name)+'">×</button></div>';
  }).join('') + (added.length ? '<p class="muted">Colunas: gols, assistências. Toque no × para remover o jogador da partida.</p>' : '<p class="muted">Nenhum goleador adicionado ainda — escolha um jogador acima e clique em "+ Adicionar".</p>');
  box.querySelectorAll('input[data-scorer]').forEach(inp => inp.addEventListener('input', () => {
    editingScorers[inp.dataset.scorer] = editingScorers[inp.dataset.scorer] || {goals:0, assists:0};
    editingScorers[inp.dataset.scorer][inp.dataset.field] = Math.max(0, Number(inp.value)||0);
  }));
}
window.removeScorer = function(id){ delete editingScorers[id]; renderScorers(); };
// ---- Aba História: tudo calculado dos dados carregados do Supabase ----
function histYear(m){ return Number(String(m.date || '').slice(0, 4)) || 0; }
function histPeriodStats(matches){
  const w = matches.filter(x=>Number(x.gf)>Number(x.ga)).length;
  const d = matches.filter(x=>Number(x.gf)===Number(x.ga)).length;
  const l = matches.filter(x=>Number(x.gf)<Number(x.ga)).length;
  const gf = matches.reduce((a,x)=>a+(Number(x.gf)||0),0);
  const ga = matches.reduce((a,x)=>a+(Number(x.ga)||0),0);
  const goals = {};
  matches.forEach(m => (m.scorers||[]).forEach(s => { goals[s.playerId] = (goals[s.playerId]||0) + (Number(s.goals)||0); }));
  const maxGoals = Math.max(0, ...Object.values(goals));
  const scorers = maxGoals > 0
    ? Object.keys(goals)
        .filter(id => goals[id] === maxGoals)
        .map(id => {
          const player = state.players.find(x => x.id === id) || {};
          return { id, name: playerName(id), photo: cleanPhoto(player.photo), goals: goals[id] };
        })
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    : [];
  return { n: matches.length, w, d, l, gf, ga, scorers };
}
function histEraHTML(years, title, text, stats){
  let details = '';
  if(stats && stats.n > 0){
    const statCard = (value, singular, plural) => '<div class="era-stat"><span class="era-num">' + value + '</span><span class="era-label">' + (value === 1 ? singular : plural) + '</span></div>';
    details = '<div class="era-stats">'
      + statCard(stats.n, 'Partida', 'Partidas')
      + statCard(stats.w, 'Vitória', 'Vitórias')
      + statCard(stats.d, 'Empate', 'Empates')
      + statCard(stats.l, 'Derrota', 'Derrotas')
      + statCard(stats.gf, 'Gol pró', 'Gols pró')
      + statCard(stats.ga, 'Gol contra', 'Gols contra')
      + '</div>';
    if(stats.scorers && stats.scorers.length){
      const tied = stats.scorers.length > 1;
      const names = stats.scorers.map(scorer => '<strong>' + esc(scorer.name) + '</strong>').join(' e ');
      const goals = stats.scorers[0].goals;
      details += '<div class="era-scorer">'
        + '<span class="era-scorer-avatars">' + stats.scorers.map(scorer => avatarHTML(scorer.photo, scorer.name, 'sm')).join('') + '</span>'
        + '<span class="era-scorer-copy"><span class="era-scorer-label">' + (tied ? 'Artilheiros do período' : 'Artilheiro do período') + '</span>'
        + '<span class="era-scorer-name" style="display:block">' + names + ' com ' + goals + (goals === 1 ? ' gol' : ' gols') + '</span></span>'
        + '</div>';
    }
  }
  return '<article class="hist-era"><div class="era-years">' + years + '</div><h4>' + title + '</h4><p>' + text + '</p>' + details + '</article>';
}
function histTopListHTML(title, rows, valueKey, valueLabel){
  const body = rows.length
    ? rows.map((r, i) => '<div class="hist-row"><span class="pos">' + (i+1) + 'º</span>' + avatarHTML(r.photo, r.name, 'sm') + '<span class="pname">' + esc(r.name) + '</span><span class="pval">' + r[valueKey] + '</span><span class="plabel">' + valueLabel + '</span></div>').join('')
    : '<p class="muted">Ainda sem registros.</p>';
  return '<div class="hist-list"><h4>' + title + '</h4>' + body + '</div>';
}
// ---- Galeria de uniformes históricos: coleção fechada, de 2012 a 2027 ----
const UNIFORMS = [
  { src: 'uniformes/uniforme-2012.jpg', label: '2012' },
  { src: 'uniformes/uniforme-2014-jogador.jpg', label: '2014 · Jogador' },
  { src: 'uniformes/uniforme-2014-goleiro.jpg', label: '2014 · Goleiro', badge: 'Também em 2015', note: 'Em 2015 não houve camisa nova de goleiro. Ele seguiu com esta, a laranja de manga longa de 2014.' },
  { src: 'uniformes/uniforme-2015.jpg', label: '2015', link: 'Goleiro: 2014', note: 'O goleiro de 2015 usava a camisa laranja de manga longa de 2014, porque naquele ano não houve camisa nova de goleiro.' },
  { src: 'uniformes/uniforme-2019-2022-jogador.jpg', label: '2019-2022 · Jogador' },
  { src: 'uniformes/uniforme-2019-2022-goleiro.jpg', label: '2019-2022 · Goleiro' },
  { src: 'uniformes/uniforme-2022-2023-jogador.jpg', label: '2022-2023 · Jogador' },
  { src: 'uniformes/uniforme-2022-2023-goleiro.jpg', label: '2022-2023 · Goleiro' },
  { src: 'uniformes/uniforme-2024-jogador.jpg', label: '2024 · Jogador' },
  { src: 'uniformes/uniforme-2024-goleiro.jpg', label: '2024 · Goleiro' },
  { src: 'uniformes/uniforme-2025-2026-jogador.webp', label: '2025-2026 · Jogador' },
  { src: 'uniformes/uniforme-2025-2026-goleiro.webp', label: '2025-2026 · Goleiro' },
  { src: 'uniformes/uniforme-2027-jogador.jpg', label: '2027 · Jogador' },
  { src: 'uniformes/uniforme-2027-goleiro.jpg', label: '2027 · Goleiro' }
];
function histUniformsHTML(){
  const cards = UNIFORMS.map((u, i) =>
    '<button class="hist-uniform" type="button" onclick="openUniformLightbox(' + i + ')" aria-label="Ampliar uniforme ' + esc(u.label) + '">'
    + (u.badge ? '<span class="ubadge"><span class="udot" aria-hidden="true"></span>' + esc(u.badge) + '</span>' : '')
    + '<span class="uimg"><img src="' + u.src + '" alt="Uniforme do Mancha Negra, ' + esc(u.label) + ', frente e costas" loading="lazy" decoding="async"></span>'
    + '<span class="ulabel">' + esc(u.label)
    + (u.link ? '<span class="ulink"><span class="udot" aria-hidden="true"></span>' + esc(u.link) + '</span>' : '')
    + '</span></button>'
  ).join('');
  return '<h3>Uniformes históricos</h3>'
    + '<p class="hist-uniforms-sub">As camisas do Mancha Negra de 2012 a 2027, frente e costas, na ordem em que entraram para a história. Toque em uma camisa para ampliar.</p>'
    + '<div class="hist-uniforms">' + cards + '</div>';
}
let uniformLbIndex = 0;
function renderUniformLightbox(){
  const u = UNIFORMS[uniformLbIndex];
  const img = document.getElementById('uniformLbImg');
  img.src = u.src;
  img.alt = 'Uniforme do Mancha Negra, ' + u.label + ', frente e costas';
  document.getElementById('uniformLbLabel').textContent = u.label;
  document.getElementById('uniformLbCount').textContent = (uniformLbIndex + 1) + ' de ' + UNIFORMS.length;
  const note = document.getElementById('uniformLbNote');
  note.textContent = u.note || '';
  note.style.display = u.note ? 'block' : 'none';
}
window.openUniformLightbox = function(i){
  uniformLbIndex = i;
  renderUniformLightbox();
  const lb = document.getElementById('uniformLightbox');
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};
window.closeUniformLightbox = function(){
  const lb = document.getElementById('uniformLightbox');
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};
window.stepUniformLightbox = function(dir){
  uniformLbIndex = (uniformLbIndex + dir + UNIFORMS.length) % UNIFORMS.length;
  renderUniformLightbox();
};
(function initUniformLightbox(){
  const lb = document.getElementById('uniformLightbox');
  if(!lb) return;
  lb.addEventListener('click', e => { if(e.target === lb) closeUniformLightbox(); });
  document.addEventListener('keydown', e => {
    if(!lb.classList.contains('open')) return;
    if(e.key === 'Escape') closeUniformLightbox();
    else if(e.key === 'ArrowLeft') stepUniformLightbox(-1);
    else if(e.key === 'ArrowRight') stepUniformLightbox(1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if(touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if(Math.abs(dx) < 45) return;
    stepUniformLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
function renderHistoria(){
  const el = document.getElementById('historiaContent');
  if(!el) return;
  const matches = state.matches || [];
  const total = histPeriodStats(matches);
  const years = matches.map(histYear).filter(y => y > 0);
  const firstYear = years.length ? Math.min.apply(null, years) : 0;
  const lastYear = years.length ? Math.max.apply(null, years) : 0;
  const yearsCount = (firstYear && lastYear) ? (lastYear - firstYear + 1) : 0;
  const inRange = (a, b) => matches.filter(m => { const y = histYear(m); return y >= a && y <= b; });
  const ranking = computeRanking();
  const byKey = key => [...ranking].filter(r => r[key] > 0).sort((a,b) => b[key] - a[key] || a.name.localeCompare(b.name, 'pt-BR'));
  const topScorers = byKey('gols').slice(0, 5);
  const topAssists = byKey('assists').slice(0, 5);
  const topDecisive = byKey('ga').slice(0, 5);
  // Recordes
  let biggestWin = null, mostGoals = null;
  matches.forEach(m => {
    const diff = Number(m.gf) - Number(m.ga);
    if(diff > 0 && (!biggestWin || diff > biggestWin.diff || (diff === biggestWin.diff && Number(m.gf) > Number(biggestWin.m.gf)))) biggestWin = { m, diff };
    const sum = Number(m.gf) + Number(m.ga);
    if(!mostGoals || sum > mostGoals.sum) mostGoals = { m, sum };
  });
  const yearGoals = {};
  matches.forEach(m => { const y = histYear(m); if(!y) return; (m.scorers||[]).forEach(s => { const k = s.playerId + '|' + y; yearGoals[k] = (yearGoals[k]||0) + (Number(s.goals)||0); }); });
  let bestYear = null;
  Object.keys(yearGoals).forEach(k => {
    if(yearGoals[k] <= 0) return;
    const parts = k.split('|');
    if(!bestYear || yearGoals[k] > bestYear.goals) bestYear = { name: playerName(parts[0]), year: parts[1], goals: yearGoals[k] };
  });
  const mostMatches = byKey('jogos')[0] || null;
  const recordCard = (label, value, detail) => '<div class="hist-record"><div class="rlabel">' + label + '</div><div class="rvalue">' + value + '</div><div class="rdetail">' + detail + '</div></div>';
  const matchDetail = m => 'contra ' + esc(m.opponent) + (histYear(m) ? ', em ' + histYear(m) : '');
  const records = '<div class="hist-records">'
    + (biggestWin ? recordCard('Maior vitória', Number(biggestWin.m.gf) + ' x ' + Number(biggestWin.m.ga), matchDetail(biggestWin.m)) : '')
    + (mostGoals ? recordCard('Jogo com mais gols', mostGoals.sum + ' gols', Number(mostGoals.m.gf) + ' x ' + Number(mostGoals.m.ga) + ' ' + matchDetail(mostGoals.m)) : '')
    + (bestYear ? recordCard('Maior artilharia em um ano', bestYear.goals + ' gols', esc(bestYear.name) + ', em ' + bestYear.year) : '')
    + (mostMatches ? recordCard('Mais partidas pelo time', mostMatches.jogos + ' jogos', esc(mostMatches.name)) : '')
    + '</div>';
  const cards = [['Partidas', total.n],['Vitórias', total.w],['Empates', total.d],['Derrotas', total.l],['Gols pró', total.gf],['Gols contra', total.ga],['Saldo', total.gf - total.ga],['Jogadores na história', state.players.length],['Anos de história', yearsCount]];
  const sponsors = SPONSORS.map(s => s.logo
    ? '<img src="' + s.logo + '" alt="' + esc(s.name) + '">'
    : '<span class="sponsor">' + esc(s.name) + '</span>').join('');
  // Títulos reais do Colossal, passados pelo dono do time.
  const titles = [
    { icon: '🏆', name: 'Jogos Internos CJAV', year: 2014, place: 'Campeão', cls: '' },
    { icon: '🎖️', name: 'Prêmio Fair Play', year: 2014, place: 'Fair Play', cls: '' },
    { icon: '🥈', name: 'Copa AABB', year: 2015, place: 'Vice-campeão', cls: ' silver' },
    { icon: '🏆', name: 'Copa ASEUL', year: 2024, place: 'Campeão', cls: '' },
    { icon: '🏆', name: 'Torneio Natal Antecipado', year: 2025, place: 'Campeão', cls: '' },
    { icon: '🏆', name: 'Copa ASEUL', year: 2026, place: 'Campeão', cls: '' },
    { icon: '🥈', name: 'Torneio da B9', year: 2026, place: 'Vice-campeão', cls: ' silver' }
  ];
  const championCount = titles.filter(t => t.place === 'Campeão').length;
  const viceCount = titles.filter(t => t.place === 'Vice-campeão').length;
  const titlesHTML = '<div class="hist-titles-head"><h3 style="margin-bottom:12px">Títulos do Colossal</h3><span class="titles-count">' + championCount + ' títulos de campeão, ' + viceCount + (viceCount === 1 ? ' vice' : ' vices') + ' e 1 prêmio de Fair Play</span></div>'
    + '<div class="hist-titles">'
    + titles.map(t => '<div class="hist-title' + t.cls + '"><span class="trophy" aria-hidden="true">' + t.icon + '</span><div class="tname">' + esc(t.name) + '</div><div class="tyear">' + t.year + '</div><span class="tplace">' + esc(t.place) + '</span></div>').join('')
    + '</div>';
  el.innerHTML =
    '<div class="hist-hero">'
    + '<img src="' + MANCHA_LOGO + '" alt="Escudo do Mancha Negra">'
    + '<p class="hero-kicker">Mancha Negra' + (firstYear ? ', desde ' + firstYear : '') + '</p>'
    + '<h2 class="hero-title">A história do Colossal</h2>'
    + '<p class="hero-sub">Desde ' + (firstYear || 2012) + ', o Mancha Negra coleciona amistosos, gols e resenha. Esta página conta essa trajetória com os números registrados no site, atualizados a cada partida.</p>'
    + '</div>'
    + titlesHTML
    + '<h3>Números totais</h3>'
    + '<div class="hist-grid">' + cards.map(c => '<div class="card"><div class="num">' + c[1] + '</div><div class="label">' + c[0] + '</div></div>').join('') + '</div>'
    + '<h3>Linha do tempo</h3>'
    + '<div class="hist-timeline">'
    + histEraHTML('2012 a 2015', 'O começo', 'Os primeiros registros do time. Poucos jogos por ano, a base sendo formada e os primeiros nomes entrando para a história do Mancha. É também a era das primeiras conquistas: campeão dos Jogos Internos CJAV e Prêmio Fair Play em 2014, e vice-campeão da Copa AABB em 2015.', histPeriodStats(inRange(2012, 2015)))
    + histEraHTML('2019 a 2023', 'Anos de poucos registros', 'O time segue jogando, mas com menos partidas anotadas. Os números abaixo são só dos jogos registrados no site, então não contam tudo o que aconteceu em campo nesse período.', histPeriodStats(inRange(2019, 2023)))
    + histEraHTML('2024', 'A retomada', 'O histórico volta a ser anotado jogo a jogo e o Mancha enche a agenda de amistosos. É a partir daqui que os números ficam completos, e o ano ainda termina com título: campeão da Copa ASEUL 2024.', histPeriodStats(inRange(2024, 2024)))
    + histEraHTML('2025', 'O ano das assistências', 'Além dos gols, o site passa a registrar as assistências de cada partida. Quem decide e quem serve ganham o mesmo destaque no ranking. E tem taça de novo: campeão do Torneio Natal Antecipado 2025.', histPeriodStats(inRange(2025, 2025)))
    + histEraHTML('2026', 'O ano mais recente', 'A temporada mais recente registrada no site, com a artilharia disputada jogo a jogo até o fim, e mais um título para a vitrine: campeão da Copa ASEUL 2026, além do vice-campeonato do Torneio da B9 2026.', histPeriodStats(inRange(2026, 2026)))
    + histEraHTML('2027', 'Nova fase', 'Logo nova com três estrelas, uniforme novo e patrocinadores na camisa. Um capítulo aberto, que a gente completa a cada jogo da nova temporada.', null)
    + '</div>'
    + '<h3>Os nomes da história</h3>'
    + '<div class="hist-cols">'
    + histTopListHTML('Artilharia de todos os tempos', topScorers, 'gols', 'gols')
    + histTopListHTML('Maiores garçons', topAssists, 'assists', 'assist.')
    + histTopListHTML('Mais decisivos', topDecisive, 'ga', 'G+A')
    + '</div>'
    + '<h3>Recordes</h3>'
    + records
    + histUniformsHTML()
    + '<div class="hist-close">'
    + '<p class="close-phrase">O Colossal segue escrevendo a própria história</p>'
    + '<p class="close-sub">Cada partida registrada entra para os números desta página. Obrigado a quem joga, a quem torce e a quem apoia o Mancha Negra.</p>'
    + '<div class="hist-sponsors">' + sponsors + '</div>'
    + '</div>';
}
function renderAll(){ renderStats(); renderMatches(); renderRanking(); renderPlayers(); renderScorers(); renderHistoria(); if(typeof renderCards === 'function') renderCards(); }

window.editPlayer = function(id){ if(!isAdmin()) return; const p = state.players.find(x=>x.id===id); if(!p) return; document.getElementById('playerId').value=p.id; document.getElementById('pName').value=p.name; document.getElementById('pPos').value=p.position||'Outro'; document.getElementById('pNumber').value=p.number||''; pendingPhoto = null; document.getElementById('pPhoto').value=''; setPhotoPreview(cleanPhoto(p.photo)); document.getElementById('playerSubmit').textContent='Salvar alterações'; document.getElementById('playerCancel').style.display='inline-block'; window.scrollTo({top:0,behavior:'smooth'}); };
window.deletePlayer = async function(id){ if(!isAdmin()) return; const p = state.players.find(x=>x.id===id); if(!p) return; if(!confirm('Excluir '+p.name+' do elenco? Os gols e assistências dele nas partidas também serão removidos.')) return; const { error } = await sb.from('players').delete().eq('id', id); if(error){ alert('Não foi possível excluir: ' + error.message); return; } await loadData(); };
window.editMatch = function(id){ if(!isAdmin()) return; const m = state.matches.find(x=>x.id===id); if(!m) return; document.getElementById('matchId').value=m.id; document.getElementById('mDate').value=m.date; document.getElementById('mType').value=m.type; document.getElementById('mOpponent').value=m.opponent; document.getElementById('mTournament').value=m.tournament||''; document.getElementById('mGf').value=m.gf; document.getElementById('mGa').value=m.ga; document.getElementById('mNotes').value=m.notes||''; pendingCrest=null; document.getElementById('mCrest').value=''; setCrestPreview(opponentCrest(m.opponent)); editingScorers={}; (m.scorers||[]).forEach(s=>{ editingScorers[s.playerId]={goals:Number(s.goals)||0, assists:Number(s.assists)||0}; }); renderScorers(); document.getElementById('matchSubmit').textContent='Salvar alterações'; document.getElementById('matchCancel').style.display='inline-block'; window.scrollTo({top:0,behavior:'smooth'}); };
window.deleteMatch = async function(id){ if(!isAdmin()) return; if(!confirm('Excluir esta partida? O ranking será recalculado.')) return; const { error } = await sb.from('matches').delete().eq('id', id); if(error){ alert('Não foi possível excluir: ' + error.message); return; } await loadData(); };

async function saveMatchStats(matchId, scorers){
  await sb.from('match_stats').delete().eq('match_id', matchId);
  const rows = scorers.map(s => ({ match_id: matchId, player_id: s.playerId, goals: s.goals, assists: s.assists }));
  if(rows.length){ const { error } = await sb.from('match_stats').insert(rows); if(error) throw error; }
}

document.getElementById('playerForm').addEventListener('submit', async e => {
  e.preventDefault();
  if(!isAdmin()) return;
  const id = document.getElementById('playerId').value;
  const data = { name: document.getElementById('pName').value.trim(), position: document.getElementById('pPos').value, number: document.getElementById('pNumber').value.trim(), photo: pendingPhoto === null ? (id ? (state.players.find(x=>x.id===id)||{}).photo || '' : '') : (pendingPhoto || '') };
  if(!data.name) return;
  try{
    if(id){ const { error } = await sb.from('players').update(data).eq('id', id); if(error) throw error; }
    else { const { error } = await sb.from('players').insert(data); if(error) throw error; }
  }catch(err){ alert('Não foi possível salvar o jogador: ' + err.message); return; }
  pendingPhoto = null; document.getElementById('pPhoto').value=''; setPhotoPreview(''); e.target.reset(); document.getElementById('playerId').value=''; document.getElementById('playerSubmit').textContent='Salvar jogador'; document.getElementById('playerCancel').style.display='none';
  await loadData();
});
document.getElementById('playerCancel').addEventListener('click', () => { document.getElementById('playerForm').reset(); pendingPhoto = null; document.getElementById('pPhoto').value=''; setPhotoPreview(''); document.getElementById('playerId').value=''; document.getElementById('playerSubmit').textContent='Salvar jogador'; document.getElementById('playerCancel').style.display='none'; });
document.getElementById('pPhoto').addEventListener('change', e => {
  const f = e.target.files[0]; if(!f) return;
  processPhoto(f, (dataUrl) => { if(dataUrl){ pendingPhoto = dataUrl; setPhotoPreview(dataUrl); } else { e.target.value=''; } });
});
document.getElementById('photoRemove').addEventListener('click', () => {
  pendingPhoto = ''; document.getElementById('pPhoto').value=''; setPhotoPreview('');
});
setPhotoPreview('');
setCrestPreview('');
document.getElementById('mCrest').addEventListener('change', e => {
  const f = e.target.files[0]; if(!f) return;
  processCrest(f, (dataUrl) => { if(dataUrl){ pendingCrest = dataUrl; setCrestPreview(dataUrl); } else { e.target.value=''; } });
});
document.getElementById('mOpponent').addEventListener('input', e => {
  if(pendingCrest === null) setCrestPreview(opponentCrest(e.target.value));
});
document.getElementById('matchForm').addEventListener('submit', async e => {
  e.preventDefault();
  if(!isAdmin()) return;
  const id = document.getElementById('matchId').value;
  const scorers = Object.entries(editingScorers).filter(([k,v])=>(Number(v.goals)||0)+(Number(v.assists)||0)>0).map(([playerId,v])=>({playerId, goals:Number(v.goals)||0, assists:Number(v.assists)||0}));
  const data = { date: document.getElementById('mDate').value, type: document.getElementById('mType').value, opponent: document.getElementById('mOpponent').value.trim(), tournament: document.getElementById('mTournament').value.trim(), gf: Number(document.getElementById('mGf').value)||0, ga: Number(document.getElementById('mGa').value)||0, notes: document.getElementById('mNotes').value.trim() };
  if(!data.date || !data.opponent) return;
  try{
    let matchId = id;
    if(id){ const { error } = await sb.from('matches').update(data).eq('id', id); if(error) throw error; }
    else { const { data: rows, error } = await sb.from('matches').insert(data).select('id').single(); if(error) throw error; matchId = rows.id; }
    await saveMatchStats(matchId, scorers);
    // Escudo do adversário: vale para todas as partidas contra ele.
    // Sem mexer no campo (pendingCrest null), mantém o escudo já cadastrado.
    if(pendingCrest){
      const existing = opponentRecord(data.opponent);
      const crestRes = existing
        ? await sb.from('opponents').update({ name: data.opponent, crest: pendingCrest }).eq('id', existing.id)
        : await sb.from('opponents').insert({ name: data.opponent, crest: pendingCrest });
      if(crestRes.error){
        const missing = /relation|PGRST205|42P01|does not exist|Could not find the table/i.test(crestRes.error.message || '');
        alert(missing
          ? 'A partida foi salva, mas o escudo não: a tabela de adversários ainda não existe no banco. Aplique a migração supabase/migrations/006_opponents.sql no SQL Editor do Supabase e salve a partida de novo com o escudo.'
          : 'A partida foi salva, mas não foi possível salvar o escudo do adversário: ' + crestRes.error.message);
      }
    }
  }catch(err){ alert('Não foi possível salvar a partida: ' + err.message); return; }
  editingScorers={}; pendingCrest=null; setCrestPreview(''); e.target.reset(); document.getElementById('mDate').value = new Date().toISOString().slice(0,10); document.getElementById('mGf').value=0; document.getElementById('mGa').value=0; document.getElementById('matchId').value=''; document.getElementById('matchSubmit').textContent='Salvar partida'; document.getElementById('matchCancel').style.display='none';
  await loadData();
});
document.getElementById('matchCancel').addEventListener('click', () => { document.getElementById('matchForm').reset(); editingScorers={}; pendingCrest=null; setCrestPreview(''); document.getElementById('matchId').value=''; document.getElementById('matchSubmit').textContent='Salvar partida'; document.getElementById('matchCancel').style.display='none'; renderScorers(); });
document.getElementById('filterType').addEventListener('change', renderMatches);
document.getElementById('filterYear').addEventListener('change', renderMatches);
document.querySelectorAll('[data-rank]').forEach(b => b.addEventListener('click', () => { rankingMode = b.dataset.rank; rankingExpanded = false; renderRanking(); }));
document.getElementById('filterRankingYear').addEventListener('change', e => { rankingYearFilter = e.target.value; rankingExpanded = false; renderRanking(); });
document.getElementById('playerSearch').addEventListener('input', e => { playerSearchTerm = e.target.value; renderPlayers(); });
document.getElementById('scorerAdd').addEventListener('click', () => {
  const id = document.getElementById('scorerPlayer').value;
  if(!id){ alert('Escolha um jogador no seletor.'); return; }
  const goals = Math.max(0, Number(document.getElementById('scorerGoals').value)||0);
  const assists = Math.max(0, Number(document.getElementById('scorerAssists').value)||0);
  if(goals + assists === 0){ alert('Informe gols ou assistências para adicionar o jogador.'); return; }
  editingScorers[id] = { goals, assists };
  document.getElementById('scorerGoals').value = 0;
  document.getElementById('scorerAssists').value = 0;
  renderScorers();
  document.getElementById('scorerPlayer').focus();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mancha-negra-dados.json'; a.click(); URL.revokeObjectURL(a.href);
});
document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if(!f) return;
  const r = new FileReader();
  r.onload = async () => {
    try{
      const d = JSON.parse(r.result);
      if(!Array.isArray(d.players)||!Array.isArray(d.matches)) throw new Error('formato inválido');
      const idMap = {};
      for(const pl of d.players){
        const { data: rows, error } = await sb.from('players').insert({ name: pl.name, position: pl.position || 'Outro', number: String(pl.number || ''), photo: cleanPhoto(pl.photo), legacy_goals: Math.max(0, Number(pl.legacy_goals)||0) }).select('id').single();
        if(error) throw error;
        idMap[pl.id] = rows.id;
      }
      for(const m of d.matches){
        const { data: rows, error } = await sb.from('matches').insert({ date: m.date, type: m.type, opponent: m.opponent, tournament: m.tournament || '', gf: Number(m.gf)||0, ga: Number(m.ga)||0, notes: m.notes || '' }).select('id').single();
        if(error) throw error;
        const stats = (m.scorers||[]).filter(s=>idMap[s.playerId]).map(s=>({ match_id: rows.id, player_id: idMap[s.playerId], goals: Number(s.goals)||0, assists: Number(s.assists)||0 }));
        if(stats.length){ const se = await sb.from('match_stats').insert(stats); if(se.error) throw se.error; }
      }
      await loadData();
      alert('Dados importados para o banco compartilhado.');
    }catch(err){ alert('Não foi possível importar: ' + err.message + (String(err.message||'').indexOf('legacy_goals') !== -1 ? ' Aplique primeiro a migração 003_add_legacy_goals.sql no SQL Editor do Supabase.' : '')); }
  };
  r.readAsText(f); e.target.value='';
});
document.getElementById('clearBtn').addEventListener('click', async () => {
  if(!isAdmin()) return;
  if(!confirm('Apagar TODOS os jogadores e partidas do banco compartilhado? Faça um backup antes.')) return;
  await sb.from('match_stats').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await sb.from('matches').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await sb.from('players').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await loadData();
});

async function loadUsers(){
  const { data, error } = await sb.from('profiles').select('*').order('created_at');
  const el = document.getElementById('userList');
  if(error){ el.innerHTML = '<div class="empty">Não foi possível carregar usuários: ' + esc(error.message) + '</div>'; return; }
  const users = data || [];
  if(!users.length){ el.innerHTML = '<div class="empty">Nenhum usuário ainda.</div>'; return; }
  el.innerHTML = users.map(u => {
    const isRoot = isRootAdmin(u.email);
    const statusCls = u.status === 'approved' ? 'status-approved' : (u.status === 'blocked' ? 'status-blocked' : 'status-pending');
    const statusLabel = u.status === 'approved' ? 'Aprovado' : (u.status === 'blocked' ? 'Bloqueado' : 'Pendente');
    let actions = '';
    if(!isRoot){
      if(u.status === 'pending') actions += '<button class="btn small" onclick="setUserStatus(\''+u.id+'\',\'approved\')">Aprovar</button><button class="btn small danger" onclick="rejectUser(\''+u.id+'\')">Recusar</button>';
      if(u.status === 'approved') actions += '<button class="btn small danger" onclick="setUserStatus(\''+u.id+'\',\'blocked\')">Bloquear</button>';
      if(u.status === 'blocked') actions += '<button class="btn small" onclick="setUserStatus(\''+u.id+'\',\'approved\')">Desbloquear</button>';
      actions += '<button class="btn small danger" onclick="removeUser(\''+u.id+'\')">Remover</button>';
    } else {
      actions = '<span class="muted">ADMIN raiz — protegido</span>';
    }
    const roleSel = isRoot
      ? '<span class="role-badge">ADMIN</span>'
      : '<select onchange="changeUserRole(\''+u.id+'\', this.value)"><option value="user"'+(u.role==='user'?' selected':'')+'>USER</option><option value="admin"'+(u.role==='admin'?' selected':'')+'>ADMIN</option></select>';
    return '<div class="item"><div class="access-user"><div><strong>'+esc(u.email)+'</strong><br>'+roleSel+' <span class="status-badge '+statusCls+'">'+statusLabel+'</span></div><div class="actions">'+actions+'</div></div></div>';
  }).join('');
}
window.setUserStatus = async function(id, status){
  const { error } = await sb.from('profiles').update({ status }).eq('id', id);
  if(error){ alert('Não foi possível atualizar: ' + error.message); return; }
  loadUsers();
};
window.rejectUser = async function(id){
  if(!confirm('Recusar este login? O usuário volta a ficar sem acesso e, se entrar de novo, aparece como pendente.')) return;
  const { error } = await sb.from('profiles').delete().eq('id', id);
  if(error){ alert('Não foi possível recusar: ' + error.message); return; }
  loadUsers();
};
window.removeUser = async function(id){
  if(!confirm('Remover este usuário? Ele perde o acesso; se entrar de novo com Google, volta como pendente.')) return;
  const { error } = await sb.from('profiles').delete().eq('id', id);
  if(error){ alert('Não foi possível remover: ' + error.message); return; }
  loadUsers();
};
window.changeUserRole = async function(id, role){
  const { error } = await sb.from('profiles').update({ role }).eq('id', id);
  if(error){ alert('Não foi possível trocar o papel: ' + error.message); loadUsers(); return; }
  loadUsers();
};

document.getElementById('loginBtn').addEventListener('click', loginWithGoogle);
document.getElementById('loginBackBtn').addEventListener('click', () => enterPublic());
document.getElementById('pendingPublicBtn').addEventListener('click', () => enterPublic());
document.getElementById('blockedPublicBtn').addEventListener('click', () => enterPublic());
document.getElementById('headerLoginBtn').addEventListener('click', () => { showScreen('login'); window.scrollTo({top: 0}); });
document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('pendingLogoutBtn').addEventListener('click', logout);
document.getElementById('blockedLogoutBtn').addEventListener('click', logout);
document.getElementById('authSubmitBtn').addEventListener('click', submitEmailAuth);
document.getElementById('authToSignup').addEventListener('click', () => setAuthMode('signup'));
document.getElementById('authToLogin').addEventListener('click', () => setAuthMode('login'));
document.getElementById('authForgot').addEventListener('click', forgotPassword);
document.getElementById('authPassword').addEventListener('keydown', (e) => { if(e.key === 'Enter') submitEmailAuth(); });
document.getElementById('profileForm').addEventListener('submit', saveProfile);
document.getElementById('nextMatchForm').addEventListener('submit', saveNextMatch);
document.getElementById('nmCancel').addEventListener('click', () => { document.getElementById('nextMatchForm').style.display = 'none'; });
document.getElementById('passwordForm').addEventListener('submit', changePassword);
document.getElementById('mDate').value = new Date().toISOString().slice(0,10);
renderAll();
sb.auth.onAuthStateChange(async (event, session) => {
  if(event === 'SIGNED_IN' && session && session.user){ await enterApp(session.user); }
  if(event === 'SIGNED_OUT'){ profile = null; currentUser = null; enterPublic(); }
});
(async () => {
  const { data } = await sb.auth.getSession();
  if(data && data.session && data.session.user){ await enterApp(data.session.user); }
  else await enterPublic();
})();
