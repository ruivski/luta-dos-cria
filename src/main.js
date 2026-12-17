// Ponto de entrada: carrega os estilos e liga todos os módulos.
import './styles/main.css';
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
import { installTestHooks } from './app/test-hooks.js';
import { startLoop } from './app/loop.js';
installTestHooks();
initAccount();
initMovesPanel();
initTutorial();
initSound(); initRooms(); initKeys();
startLoop();
