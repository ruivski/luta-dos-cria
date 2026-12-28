// Quando um combate acaba, regista o resultado na conta de quem está com sessão iniciada.
import { app } from '../app/state.js';
import { CHARS } from '../game/characters.js';
import { NET } from '../net/rollback.js';
import { accountsEnabled, bumpRanking, saveMatch } from './firebase.js';

export const account = { user: null, lastSave: null };

const MODE_NAMES = { cpu: 'Contra o CPU', local: '2 jogadores no mesmo PC', host: 'Online', guest: 'Online' };
const teamOf = (G, i) => (G.team && G.sel[i].t.length === 2 ? G.sel[i].t : [G.sel[i].i]).map(c => CHARS[c].id);

// as regras do Firestore recusam nomes com mais de 40 caracteres (nas duplas são dois nomes juntos)
const fit = s => [...String(s)].slice(0, 40).join('');

export function buildRecord(G) {
  const online = app.mode === 'host' || app.mode === 'guest';
  const me = online ? NET.me : 0;
  return {
    mode: online ? 'online' : app.mode,
    modeName: MODE_NAMES[app.mode] || app.mode,
    team: !!G.team,
    cpuLevel: app.mode === 'cpu' ? app.cpuLevel : null,
    my: teamOf(G, me),
    opp: teamOf(G, 1 - me),
    oppName: online ? fit(app.oppName || 'Amigo') : app.mode === 'cpu' ? 'Computador' : 'Jogador 2',
    won: G.champ === me,
    hpLeft: G.p[me] ? Math.max(0, G.p[me].hp) : 0,
    myName: account.user ? String(account.user.name || '').slice(0, 40) : '',
  };
}

export function onMatchEnd(G) {
  if (!accountsEnabled || !account.user || !app.mode || app.mode === 'train' || app.mode === 'spec' || G.train) return;
  const rec = buildRecord(G);
  const u = account.user;
  account.lastSave = saveMatch(u.uid, rec).then(() => bumpRanking(u.uid, u, rec.won, rec.mode === 'online')).catch(e => console.warn('histórico: não gravou', e));
}

// Estatísticas a partir da lista de combates (mais recente primeiro)
export function summarize(list) {
  // sem protótipo: a alcunha do adversário é uma chave, e podia ser "__proto__"
  const s = { total: list.length, wins: 0, losses: 0, streak: 0, best: 0, byChar: Object.create(null), byOpp: Object.create(null) };
  let run = 0, streakOpen = true;
  for (const m of list) {
    if (m.won) s.wins++; else s.losses++;
    if (streakOpen) { if (m.won) s.streak++; else streakOpen = false; }
    for (const c of m.my || []) { const b = s.byChar[c] = s.byChar[c] || { w: 0, l: 0 }; m.won ? b.w++ : b.l++; }
    const o = s.byOpp[m.oppName] = s.byOpp[m.oppName] || { w: 0, l: 0 }; m.won ? o.w++ : o.l++;
  }
  for (const m of [...list].reverse()) { run = m.won ? run + 1 : 0; s.best = Math.max(s.best, run); }
  return s;
}
