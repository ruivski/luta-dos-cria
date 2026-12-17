// Janela "Controlos e golpes": cartões dos lutadores gerados a partir dos dados (sempre atualizados).
import { CHARS } from '../game/characters.js';
import { FACES } from '../data/faces.js';
import { applyKeyLabels } from '../input/controls.js';

const L = '<kbd data-key="solo.s">L</kbd>';
const ROWS = [['QCF', L], ['QCB', L + '<i>+</i><kbd class="dir">frente</kbd>'], ['DP', L + '<i>+</i><kbd class="dir">baixo</kbd>'], ['SU', '<span data-keys="solo.x"></span>']];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function initMovesPanel() {
  document.getElementById('charCards').innerHTML = CHARS.map(c => `
    <div class="char">
      <img src="${FACES[c.id]}" alt="">
      <div>
        <h4>${esc(c.name)}</h4>
        <p class="bio">${esc(c.bio)}</p>
        <ul>${ROWS.map(([k, keys]) => `<li class="${k === 'SU' ? 'su' : ''}"><span>${keys}</span>${esc(c.sp[k])}</li>`).join('')}</ul>
      </div>
    </div>`).join('');
  applyKeyLabels();
}
