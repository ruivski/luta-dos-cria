// Ligação para testes automáticos (Playwright): window.__TEST__
import { app } from './state.js';
import { B } from '../game/constants.js';
import { cpuInput, dummyInput } from '../ai/cpu.js';
import { NET, hashG } from '../net/rollback.js';
import { SPEC } from '../net/spectate.js';
import { ROOM } from '../net/lobby.js';
import { buildRecord } from '../services/history.js';
import { startMode } from '../ui/menu.js';
import { fx } from '../render/core.js';
import { musicPlaying } from '../audio/music.js';

export const TEST = { override: null, netIn: null };

export function installTestHooks(){
 window.__TEST__={ app, fx,  ready:true, get G(){ return app.G; }, NET, start:(m)=>startMode(m), state:()=>app.G&&{screen:app.G.screen,phase:app.G.phase,fr:app.G.fr,p:app.G.p.map(f=>({x:f.x,y:f.y,hp:f.hp,st:f.st,mv:f.mv,combo:f.combo,meter:f.meter}))}, setOverride:(fn)=>{TEST.override=fn;}, setNetIn:(fn)=>{TEST.netIn=fn;}, hash:()=>hashG(app.G), cpuInput, B, SPEC, ROOM, musicPlaying, buildRecord };
}
