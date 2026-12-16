// Sessão (Google) e ecrã de histórico de vitórias no menu.
import { CHARS } from '../game/characters.js';
import { accountsEnabled, loadMatches, onUser, signIn, signOut } from '../services/firebase.js';
import { account, summarize } from '../services/history.js';

const $ = id => document.getElementById(id);
const nameOf = id => (CHARS.find(c => c.id === id) || { name: id }).name;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initAccount() {
  if (!accountsEnabled) return; // sem Firebase configurado: o painel fica escondido
  $('account').classList.remove('hidden');
  onUser(u => {
    account.user = u;
    $('accName').textContent = u ? u.name : 'Sem sessão';
    $('accPhoto').src = u && u.photo ? u.photo : '';
    $('bLogin').classList.toggle('hidden', !!u);
    $('bHistory').classList.toggle('hidden', !u);
    $('bLogout').classList.toggle('hidden', !u);
  });
  $('bLogin').onclick = () => signIn().catch(e => { $('status').textContent = 'Não deu para entrar: ' + (e.code || e.message); });
  $('bLogout').onclick = () => signOut();
  $('bHistory').onclick = openHistory;
  $('bHistoryClose').onclick = () => $('history').classList.add('hidden');
}

async function openHistory() {
  if (!account.user) return;
  const box = $('history'); box.classList.remove('hidden');
  $('hName').textContent = account.user.name;
  $('hStats').textContent = 'A carregar...'; $('hChars').innerHTML = $('hOpp').innerHTML = $('hList').innerHTML = '';
  let list;
  try { if (account.lastSave) await account.lastSave; list = await loadMatches(account.user.uid); }
  catch (e) { $('hStats').textContent = 'Não deu para carregar o histórico (' + (e.code || e.message) + ').'; return; }
  const s = summarize(list);
  const pct = s.total ? Math.round(100 * s.wins / s.total) : 0;
  $('hStats').innerHTML = [['Combates', s.total], ['Vitórias', s.wins], ['Derrotas', s.losses], ['% vitórias', pct + '%'], ['Sequência atual', s.streak], ['Melhor sequência', s.best]]
    .map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('');
  const rows = (o, label) => Object.entries(o).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l))
    .map(([k, v]) => `<tr><td>${esc(label(k))}</td><td class="win">${v.w} V</td><td class="loss">${v.l} D</td></tr>`).join('') || '<tr><td>Ainda nada</td></tr>';
  $('hChars').innerHTML = rows(s.byChar, nameOf);
  $('hOpp').innerHTML = rows(s.byOpp, k => k);
  $('hList').innerHTML = list.slice(0, 30).map(m => `<tr><td>${m.at.toLocaleDateString('pt-PT')} ${m.at.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</td>`
    + `<td class="${m.won ? 'win' : 'loss'}">${m.won ? 'VITÓRIA' : 'DERROTA'}</td>`
    + `<td>${esc(m.my.map(nameOf).join(' + '))} vs ${esc(m.opp.map(nameOf).join(' + '))}</td><td>${esc(m.oppName)} · ${esc(m.modeName)}${m.team ? ' · dupla' : ''}</td></tr>`).join('')
    || '<tr><td>Ainda não há combates. Vai lutar!</td></tr>';
}
