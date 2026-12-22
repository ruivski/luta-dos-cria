// Ponto de entrada: carrega os estilos e liga todos os módulos.
import './styles/main.css';
import './styles/touch.css';
import './input/keyboard.js';
import './ui/pause.js';
import './ui/menu.js';
import './net/lobby.js';
import './app/loop.js';

import { initAccount } from './ui/account.js';
import { initMovesPanel } from './ui/moves.js';
import { initTutorial } from './ui/tutorial.js';
import { initSound } from './ui/sound.js';
import { initRooms } from './ui/rooms.js';
import { initKeys } from './ui/keys.js';
import { initTouch } from './ui/touch.js';
import { installTestHooks } from './app/test-hooks.js';
import { startLoop } from './app/loop.js';
import { audioInit } from './audio/sfx.js';
installTestHooks();
initAccount();
initMovesPanel();
initTutorial();
initSound(); initRooms(); initKeys(); initTouch();
startLoop();
// o browser só deixa tocar som depois do primeiro clique ou tecla: aí começa a música calma do menu
const unlock=()=>{ audioInit(); removeEventListener('pointerdown',unlock,true); removeEventListener('keydown',unlock,true); };
addEventListener('pointerdown',unlock,true); addEventListener('keydown',unlock,true);
