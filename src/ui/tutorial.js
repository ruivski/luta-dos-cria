// Primeira vez a jogar: antes do primeiro combate mostra os controlos essenciais (uma vez por browser).
const KEY = 'ldc.tutorialVisto';
const PLAY_BUTTONS = '[data-cpu], #bLocal, #bTrain, #bHost, #bJoin';

export function initTutorial() {
  const box = document.getElementById('tutorial');
  let pending = null;
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  // apanha o clique antes do botão: mostra o tutorial e só depois arranca o modo escolhido
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest(PLAY_BUTTONS);
    if (!b || seen()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    pending = b; box.classList.remove('hidden'); document.getElementById('tGo').focus();
  }, true);
  const close = () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* modo privado: não faz mal */ }
    box.classList.add('hidden'); const b = pending; pending = null; if (b) b.click();
  };
  document.getElementById('tGo').onclick = close;
  addEventListener('keydown', e => { if (!box.classList.contains('hidden') && (e.code === 'Enter' || e.code === 'Escape')) { e.preventDefault(); close(); } }, true);
}
