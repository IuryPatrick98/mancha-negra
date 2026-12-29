// ---- Aba Cartinhas: cartas estilo FIFA do elenco ----
// O OVR é sempre calculado dos 6 atributos com pesos por posição,
// igual à versão Muse aprovada. Nada de OVR fixo guardado no banco:
// editar um atributo recalcula OVR e nível na hora, na prévia e na carta.
const CARD_WEIGHTS = {
  ATA: [0.20, 0.30, 0.10, 0.25, 0.02, 0.13],
  MEI: [0.15, 0.15, 0.30, 0.25, 0.05, 0.10],
  ZAG: [0.12, 0.03, 0.10, 0.08, 0.37, 0.30],
  GK:  [0.22, 0.22, 0.08, 0.22, 0.10, 0.16]
};
const CARD_LABELS = {
  GK: ['DIV', 'HAN', 'KIC', 'REF', 'SPD', 'POS'],
  linha: ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY']
};
const CARD_LEVELS = [
  { key: 'especial', label: 'Especial', range: 'OVR acima de 80' },
  { key: 'ouro', label: 'Ouro', range: 'OVR de 75 a 80' },
  { key: 'prata', label: 'Prata', range: 'OVR de 65 a 74' },
  { key: 'bronze', label: 'Bronze', range: 'OVR abaixo de 65' }
];
let cardSearchTerm = '';
let cardPosFilter = 'todas';
let cardLevelFilter = 'todos';
let cardSort = 'ovr-desc';
let pendingCardPhoto = null; // null = não mexer; data URI = nova foto; '' = remover

function cardAttrs(c){ return [c.attr1, c.attr2, c.attr3, c.attr4, c.attr5, c.attr6].map(v => Math.max(0, Math.min(99, Number(v) || 0))); }
function cardOvr(c){
  const w = CARD_WEIGHTS[c.position] || CARD_WEIGHTS.MEI;
  const a = cardAttrs(c);
  return Math.round(a.reduce((s, v, i) => s + v * w[i], 0));
}
function cardLevel(ovr){ return ovr > 80 ? 'especial' : ovr >= 75 ? 'ouro' : ovr >= 65 ? 'prata' : 'bronze'; }
function cardLabels(pos){ return pos === 'GK' ? CARD_LABELS.GK : CARD_LABELS.linha; }
function cardPlayer(c){ return c.player_id ? state.players.find(p => p.id === c.player_id) : null; }
function cardPhoto(c){
  const own = cleanPhoto(c.photo);
  if(own) return own;
  const p = cardPlayer(c);
  return p ? cleanPhoto(p.photo) : '';
}
function cardNorm(s){ return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function cardHTML(c, opts){
  const ovr = cardOvr(c);
  const level = cardLevel(ovr);
  const labels = cardLabels(c.position);
  const attrs = cardAttrs(c);
  const photo = cardPhoto(c);
  const admin = isAdmin() && !(opts && opts.preview);
  const attrCells = attrs.map((v, i) =>
    '<div class="fifa-attr"><strong>' + v + '</strong><span>' + labels[i] + '</span></div>').join('');
  return '<article class="fifa-card level-' + level + '">'
    + '<div class="fifa-top">'
    +   '<div class="fifa-ovr"><strong>' + ovr + '</strong><span>' + esc(c.position) + '</span>'
    +     '<img class="fifa-logo" src="' + MANCHA_LOGO + '" alt="Escudo do Mancha Negra"></div>'
    +   '<div class="fifa-photo">' + (photo ? '<img src="' + photo + '" alt="Foto de ' + esc(c.display_name) + '">' : SILHOUETTE) + '</div>'
    + '</div>'
    + '<div class="fifa-name">' + esc(c.display_name) + '</div>'
    + '<div class="fifa-attrs">' + attrCells + '</div>'
    + '<div class="fifa-foot"><span>' + CARD_LEVELS.find(l => l.key === level).label + '</span><span>Mancha Negra</span></div>'
    + '</article>'
    + ((opts && opts.preview) ? '' :
      '<div class="fifa-actions">'
      + '<button class="btn small ghost" type="button" onclick="downloadCardPng(\'' + c.id + '\')">Baixar PNG</button>'
      + (admin ? '<button class="btn small" type="button" onclick="editCard(\'' + c.id + '\')">Editar</button>'
               + '<button class="btn small danger" type="button" onclick="deleteCard(\'' + c.id + '\')">Excluir</button>' : '')
      + '</div>');
}

function renderCards(){
  const grid = document.getElementById('cardGrid');
  if(!grid) return;
  const cards = (state.cards || []).slice();
  const summary = document.getElementById('cardSummary');
  const counts = { especial: 0, ouro: 0, prata: 0, bronze: 0 };
  cards.forEach(c => counts[cardLevel(cardOvr(c))]++);
  if(summary){
    summary.innerHTML = '<span class="card-chip total">' + cards.length + ' cartinhas</span>'
      + CARD_LEVELS.map(l => '<span class="card-chip level-' + l.key + '">' + counts[l.key] + ' ' + l.label + '</span>').join('');
  }
  const legend = document.getElementById('cardLegend');
  if(legend){
    legend.textContent = CARD_LEVELS.map(l => l.label + ': ' + l.range).join(' · ')
      + '. O OVR é calculado dos 6 atributos com peso por posição.';
  }
  const newBtn = document.getElementById('cardNewBtn');
  if(newBtn) newBtn.style.display = isAdmin() ? '' : 'none';
  if(state.cardsError){
    grid.innerHTML = '<div class="empty">As cartinhas ainda não foram ativadas no banco. '
      + 'O ADMIN precisa aplicar a migração <code>supabase/migrations/008_player_cards.sql</code> '
      + 'no SQL Editor do Supabase e recarregar a página.</div>';
    return;
  }
  const q = cardNorm(cardSearchTerm);
  let list = cards.filter(c =>
    (!q || cardNorm(c.display_name).includes(q))
    && (cardPosFilter === 'todas' || c.position === cardPosFilter)
    && (cardLevelFilter === 'todos' || cardLevel(cardOvr(c)) === cardLevelFilter));
  list.sort((a, b) => {
    if(cardSort === 'nome') return a.display_name.localeCompare(b.display_name, 'pt-BR');
    if(cardSort === 'ovr-asc') return cardOvr(a) - cardOvr(b) || a.display_name.localeCompare(b.display_name, 'pt-BR');
    return cardOvr(b) - cardOvr(a) || a.display_name.localeCompare(b.display_name, 'pt-BR');
  });
  if(!list.length){
    grid.innerHTML = '<div class="empty">Nenhuma cartinha encontrada com esses filtros.</div>';
    return;
  }
  grid.innerHTML = list.map(c => '<div class="fifa-wrap">' + cardHTML(c) + '</div>').join('');
}

// ---- gestão ADMIN: criar, editar e excluir com prévia ao vivo ----
function cardFormData(){
  const attrs = [1, 2, 3, 4, 5, 6].map(i =>
    Math.max(0, Math.min(99, Number(document.getElementById('cardAttr' + i).value) || 0)));
  return {
    id: document.getElementById('cardId').value || null,
    player_id: document.getElementById('cardPlayer').value || null,
    display_name: document.getElementById('cardName').value.trim(),
    position: document.getElementById('cardPos').value,
    attr1: attrs[0], attr2: attrs[1], attr3: attrs[2],
    attr4: attrs[3], attr5: attrs[4], attr6: attrs[5]
  };
}
function refreshCardForm(){
  const pos = document.getElementById('cardPos').value;
  cardLabels(pos).forEach((label, i) => {
    document.getElementById('cardAttrLabel' + (i + 1)).textContent = label;
  });
  const data = cardFormData();
  const existing = data.id ? (state.cards || []).find(c => c.id === data.id) : null;
  const preview = Object.assign({}, data, {
    photo: pendingCardPhoto === null ? (existing ? existing.photo : '') : pendingCardPhoto
  });
  if(!preview.display_name) preview.display_name = 'Nome do jogador';
  document.getElementById('cardPreview').innerHTML = cardHTML(preview, { preview: true });
  document.getElementById('cardOvrNote').textContent =
    'OVR calculado: ' + cardOvr(preview) + ' (' + CARD_LEVELS.find(l => l.key === cardLevel(cardOvr(preview))).label + '). '
    + 'Mudar atributo ou posição recalcula na hora.';
}
function fillCardPlayerOptions(selectedId){
  const sel = document.getElementById('cardPlayer');
  const taken = new Set((state.cards || []).filter(c => c.player_id && c.id !== selectedId).map(c => c.player_id));
  sel.innerHTML = '<option value="">Sem jogador do Elenco</option>'
    + state.players.filter(p => !taken.has(p.id))
        .map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
}
function openCardForm(card){
  if(!isAdmin()) return;
  const form = document.getElementById('cardForm');
  form.style.display = '';
  pendingCardPhoto = null;
  document.getElementById('cardPhoto').value = '';
  document.getElementById('cardId').value = card ? card.id : '';
  fillCardPlayerOptions(card ? card.id : null);
  document.getElementById('cardPlayer').value = card && card.player_id ? card.player_id : '';
  document.getElementById('cardName').value = card ? card.display_name : '';
  document.getElementById('cardPos').value = card ? card.position : 'ATA';
  const attrs = card ? cardAttrs(card) : [70, 70, 70, 70, 70, 70];
  attrs.forEach((v, i) => { document.getElementById('cardAttr' + (i + 1)).value = v; });
  document.getElementById('cardSubmit').textContent = card ? 'Salvar alterações' : 'Criar cartinha';
  document.getElementById('cardFormTitle').textContent = card ? 'Editar cartinha' : 'Nova cartinha';
  document.getElementById('cardMsg').textContent = '';
  refreshCardForm();
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
window.editCard = function(id){
  const c = (state.cards || []).find(x => x.id === id);
  if(c) openCardForm(c);
};
window.deleteCard = async function(id){
  if(!isAdmin()) return;
  const c = (state.cards || []).find(x => x.id === id);
  if(!c) return;
  if(!confirm('Excluir a cartinha de ' + c.display_name + '? O jogador continua no Elenco.')) return;
  const { error } = await sb.from('player_cards').delete().eq('id', id);
  if(error){ alert('Não foi possível excluir a cartinha: ' + error.message); return; }
  await loadData();
};

document.getElementById('cardNewBtn').addEventListener('click', () => openCardForm(null));
document.getElementById('cardCancel').addEventListener('click', () => {
  document.getElementById('cardForm').style.display = 'none';
});
['cardName', 'cardPos', 'cardPlayer', 'cardAttr1', 'cardAttr2', 'cardAttr3', 'cardAttr4', 'cardAttr5', 'cardAttr6']
  .forEach(id => document.getElementById(id).addEventListener('input', refreshCardForm));
document.getElementById('cardPlayer').addEventListener('change', () => {
  const p = state.players.find(x => x.id === document.getElementById('cardPlayer').value);
  if(p && !document.getElementById('cardName').value.trim()){
    document.getElementById('cardName').value = p.name;
  }
  refreshCardForm();
});
document.getElementById('cardPhoto').addEventListener('change', e => {
  const f = e.target.files[0];
  if(!f) return;
  processPhoto(f, dataUrl => {
    if(dataUrl){ pendingCardPhoto = dataUrl; refreshCardForm(); }
    else e.target.value = '';
  });
});
document.getElementById('cardPhotoRemove').addEventListener('click', () => {
  pendingCardPhoto = '';
  document.getElementById('cardPhoto').value = '';
  refreshCardForm();
});
document.getElementById('cardForm').addEventListener('submit', async e => {
  e.preventDefault();
  if(!isAdmin()) return;
  const data = cardFormData();
  if(!data.display_name){ alert('Informe o nome exibido na cartinha.'); return; }
  const payload = Object.assign({}, data);
  delete payload.id;
  if(pendingCardPhoto !== null) payload.photo = pendingCardPhoto;
  payload.updated_at = new Date().toISOString();
  try {
    if(data.id){
      const { error } = await sb.from('player_cards').update(payload).eq('id', data.id);
      if(error) throw error;
    } else {
      const { error } = await sb.from('player_cards').insert(payload);
      if(error) throw error;
    }
  } catch(err){
    document.getElementById('cardMsg').textContent = 'Não foi possível salvar a cartinha: ' + err.message;
    return;
  }
  document.getElementById('cardForm').style.display = 'none';
  await loadData();
});
document.getElementById('cardSearch').addEventListener('input', e => { cardSearchTerm = e.target.value; renderCards(); });
document.getElementById('cardFilterPos').addEventListener('change', e => { cardPosFilter = e.target.value; renderCards(); });
document.getElementById('cardFilterLevel').addEventListener('change', e => { cardLevelFilter = e.target.value; renderCards(); });
document.getElementById('cardSort').addEventListener('change', e => { cardSort = e.target.value; renderCards(); });

// ---- baixar a cartinha como PNG (canvas, mesmo desenho da tela) ----
const CARD_PALETTES = {
  especial: { bg1: '#26262b', bg2: '#000000', ink: '#f2d98c', sub: '#ff7eb6', line: '#c9a227', foot: '#ff2e88' },
  ouro:     { bg1: '#f6dd8f', bg2: '#c99b2f', ink: '#3a2a05', sub: '#5c450a', line: '#8a6d1c', foot: '#3a2a05' },
  prata:    { bg1: '#eef1f4', bg2: '#aeb6bf', ink: '#23272c', sub: '#454c54', line: '#7d868f', foot: '#23272c' },
  bronze:   { bg1: '#d9a066', bg2: '#8f5a2b', ink: '#2e1a08', sub: '#4d2f12', line: '#6e451e', foot: '#2e1a08' }
};
window.downloadCardPng = async function(id){
  const c = (state.cards || []).find(x => x.id === id);
  if(!c) return;
  const ovr = cardOvr(c);
  const level = cardLevel(ovr);
  const pal = CARD_PALETTES[level];
  const labels = cardLabels(c.position);
  const attrs = cardAttrs(c);
  const W = 750, H = 1050;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, pal.bg1); grad.addColorStop(1, pal.bg2);
  ctx.fillStyle = grad;
  artRoundRect(ctx, 6, 6, W - 12, H - 12, 48); ctx.fill();
  ctx.lineWidth = level === 'especial' ? 10 : 6;
  ctx.strokeStyle = pal.line;
  artRoundRect(ctx, 18, 18, W - 36, H - 36, 40); ctx.stroke();
  ctx.fillStyle = pal.ink;
  ctx.textAlign = 'left';
  ctx.font = '900 150px Arial, sans-serif';
  ctx.fillText(String(ovr), 56, 196);
  ctx.font = '900 64px Arial, sans-serif';
  ctx.fillText(c.position, 60, 272);
  const logo = await loadArtImage(MANCHA_LOGO).catch(() => null);
  if(logo) drawArtContain(ctx, logo, 58, 300, 120, 150);
  const photoSrc = cardPhoto(c);
  const photo = photoSrc ? await loadArtImage(photoSrc).catch(() => null) : null;
  if(photo){
    ctx.save();
    artRoundRect(ctx, 300, 70, 390, 430, 28); ctx.clip();
    const scale = Math.max(390 / photo.width, 430 / photo.height);
    const w = photo.width * scale, h = photo.height * scale;
    ctx.drawImage(photo, 300 + (390 - w) / 2, 70 + (430 - h) / 2, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    artRoundRect(ctx, 300, 70, 390, 430, 28); ctx.fill();
    ctx.fillStyle = pal.line;
    ctx.beginPath(); ctx.arc(495, 235, 78, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(495, 470, 140, 95, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = pal.ink;
  ctx.textAlign = 'center';
  let nameSize = 72;
  ctx.font = '900 ' + nameSize + 'px Arial, sans-serif';
  while(ctx.measureText(c.display_name.toUpperCase()).width > W - 110 && nameSize > 34){
    nameSize -= 4;
    ctx.font = '900 ' + nameSize + 'px Arial, sans-serif';
  }
  ctx.fillText(c.display_name.toUpperCase(), W / 2, 592);
  ctx.strokeStyle = pal.line; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(70, 626); ctx.lineTo(W - 70, 626); ctx.stroke();
  ctx.font = '900 62px Arial, sans-serif';
  attrs.forEach((v, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = col === 0 ? 120 : 430;
    const y = 712 + row * 96;
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.ink;
    ctx.fillText(String(v), x, y);
    ctx.fillStyle = pal.sub;
    ctx.font = '800 52px Arial, sans-serif';
    ctx.fillText(labels[i], x + 112, y);
    ctx.font = '900 62px Arial, sans-serif';
  });
  ctx.fillStyle = pal.foot;
  artRoundRect(ctx, 6, H - 78, W - 12, 72, 30); ctx.fill();
  ctx.fillStyle = level === 'especial' ? '#ffffff' : pal.bg1;
  ctx.font = '900 38px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(CARD_LEVELS.find(l => l.key === level).label.toUpperCase(), 56, H - 30);
  ctx.textAlign = 'right';
  ctx.fillText('MANCHA NEGRA', W - 56, H - 30);
  const a = document.createElement('a');
  a.href = cv.toDataURL('image/png');
  a.download = 'cartinha-' + artSlug(c.display_name) + '-' + ovr + '.png';
  a.click();
};
