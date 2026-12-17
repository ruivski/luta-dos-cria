// Sessão (Google), histórico de vitórias com filtros e ranking entre amigos.
import { CHARS } from '../game/characters.js';
import { accountsEnabled, joinRanking, loadMatches, loadRanking, onUser, signIn, signOut } from '../services/firebase.js';
import { account, summarize } from '../services/history.js';

const $ = id => document.getElementById(id);
const nameOf = id => (CHARS.find(c => c.id === id) || { name: id }).name;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CPU_LEVELS = ['Fácil', 'Normal', 'Difícil'];

// filtros do histórico
const KINDS = [['all', 'Todos'], ['cpu', 'Contra o CPU'], ['online', 'Online'], ['local', 'Mesmo PC']];
const TEAMS = [['all', 'Todos'], ['normal', 'Normal'], ['team', 'Dupla']];
const filter = { kind: 'all', team: 'all' };
let matches = [];

export function initAccount() {
  if (!accountsEnabled) return; // sem Firebase (ou ficheiro aberto com duplo clique): sem contas
  $('account').classList.remove('hidden');
  onUser(u => {
    account.user = u;
    $('accName').textContent = u ? u.name : 'Sem sessão';
    $('accPhoto').src = u && u.photo ? u.photo : '';
    $('bLogin').classList.toggle('hidden', !!u);
    for (const id of ['bHistory', 'bRanking', 'bLogout']) $(id).classList.toggle('hidden', !u);
  });
  $('bLogin').onclick = () => signIn().catch(e => { $('status').textContent = 'Não deu para entrar: ' + (e.code || e.message); });
  $('bLogout').onclick = () => signOut();
  $('bHistory').onclick = openHistory;
  $('bRanking').onclick = openRanking;
  $('bHistoryClose').onclick = () => $('history').classList.add('hidden');
  $('bRankingClose').onclick = () => $('ranking').classList.add('hidden');
  chips('fKind', KINDS, () => filter.kind, v => { filter.kind = v; renderHistory(); });
  chips('fTeam', TEAMS, () => filter.team, v => { filter.team = v; renderHistory(); });
}

// grupo de botões tipo "chip" (só um ligado)
function chips(id, opts, get, set) {
  const box = $(id);
  const draw = () => { box.innerHTML = opts.map(([v, t]) => `<button class="chip${get() === v ? ' on' : ''}" data-v="${v}" aria-pressed="${get() === v}">${t}</button>`).join(''); };
  box.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; set(b.dataset.v); draw(); };
  draw();
}

async function openHistory() {
  if (!account.user) return;
  $('history').classList.remove('hidden');
  $('hName').textContent = account.user.name;
  $('hStats').textContent = 'A carregar...'; $('hChars').innerHTML = $('hOpp').innerHTML = $('hList').innerHTML = '';
  try { if (account.lastSave) await account.lastSave; matches = await loadMatches(account.user.uid, 1000); }
  catch (e) { $('hStats').textContent = 'Não deu para carregar o histórico (' + (e.code || e.message) + ').'; return; }
  renderHistory();
}

function renderHistory() {
  const list = matches.filter(m => (filter.kind === 'all' || m.mode === filter.kind)
    && (filter.team === 'all' || (filter.team === 'team') === !!m.team));
  const s = summarize(list);
  const pct = s.total ? Math.round(100 * s.wins / s.total) : 0;
  $('hStats').innerHTML = [['Combates', s.total], ['Vitórias', s.wins], ['Derrotas', s.losses], ['% vitórias', pct + '%'], ['Sequência atual', s.streak], ['Melhor sequência', s.best]]
    .map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('');
  const rows = (o, label) => Object.entries(o).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l))
    .map(([k, v]) => `<tr><td>${esc(label(k))}</td><td class="win">${v.w} V</td><td class="loss">${v.l} D</td></tr>`).join('') || '<tr><td>Ainda nada</td></tr>';
  $('hChars').innerHTML = rows(s.byChar, nameOf);
  $('hOpp').innerHTML = rows(s.byOpp, k => k);
  $('hList').innerHTML = list.slice(0, 40).map(m => {
    const kind = m.mode === 'cpu' ? `Contra o CPU${m.cpuLevel != null ? ' (' + CPU_LEVELS[m.cpuLevel] + ')' : ''}` : m.mode === 'online' ? 'Online' : 'Mesmo PC';
    return `<tr><td>${m.at.toLocaleDateString('pt-PT')} ${m.at.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</td>`
      + `<td class="${m.won ? 'win' : 'loss'}">${m.won ? 'VITÓRIA' : 'DERROTA'}</td>`
      + `<td>${esc(m.my.map(nameOf).join(' + '))} vs ${esc(m.opp.map(nameOf).join(' + '))}</td>`
      + `<td>${esc(m.mode === 'cpu' ? '' : m.oppName + ' · ')}${kind}${m.team ? ' · dupla' : ''}</td></tr>`;
  }).join('') || '<tr><td>Nenhum combate com estes filtros.</td></tr>';
}

// ranking
const SORTS = [['online', 'Online (contra amigos)'], ['all', 'Todos os combates']];
let sortBy = 'online', ranking = [];
async function openRanking() {
  if (!account.user) return;
  $('ranking').classList.remove('hidden');
  chips('rSort', SORTS, () => sortBy, v => { sortBy = v; renderRanking(); });
  $('rTable').innerHTML = '<tr><td>A carregar...</td></tr>';
  try {
    if (account.lastSave) await account.lastSave;
    if (!ranking.some(r => r.uid === account.user.uid)) await joinRanking(account.user.uid, account.user).catch(() => {});
    ranking = await loadRanking();
  } catch (e) { $('rTable').innerHTML = `<tr><td>Não deu para carregar o ranking (${esc(e.code || e.message)}).</td></tr>`; return; }
  renderRanking();
}
function renderRanking() {
  const w = r => sortBy === 'online' ? r.onlineWins || 0 : r.wins || 0, l = r => sortBy === 'online' ? r.onlineLosses || 0 : r.losses || 0;
  const list = ranking.filter(r => w(r) + l(r) > 0).sort((a, b) => w(b) - w(a) || l(a) - l(b));
  $('rTable').innerHTML = '<tr><th>#</th><th>Cria</th><th>Vitórias</th><th>Derrotas</th><th>%</th></tr>' + (list.map((r, i) => {
    const t = w(r) + l(r);
    return `<tr class="${r.uid === account.user.uid ? 'me' : ''}"><td class="pos">${i + 1}</td><td>${r.photo ? `<img src="${esc(r.photo)}" alt="" referrerpolicy="no-referrer">` : ''}${esc(r.name)}</td>`
      + `<td class="win">${w(r)}</td><td class="loss">${l(r)}</td><td>${t ? Math.round(100 * w(r) / t) : 0}%</td></tr>`;
  }).join('') || '<tr><td colspan="5">Ainda ninguém tem combates aqui. Joguem online!</td></tr>');
}
