// Bocas (frases rápidas) também enviadas no online.
import { app } from '../app/state.js';
import { sfx } from '../audio/sfx.js';
import { NET } from '../net/rollback.js';
import { emotes } from '../render/fighter.js';

// ---- bocas (emotes): P1 teclas 1-4, P2 teclas 7-0 ----
export const EMOS=['Ahahah!','Bora!','GG','Calma aí...'];
export const EMOKEYS={Digit1:[0,0],Digit2:[0,1],Digit3:[0,2],Digit4:[0,3],Digit7:[1,0],Digit8:[1,1],Digit9:[1,2],Digit0:[1,3]};
export const emoT=[0,0];
export function emote(p,n,remote){ const now=performance.now(); if(app.mode==='spec'&&!remote) return;
 if(!remote){ if(app.mode==='host'||app.mode==='guest'){ p=NET.me; if(NET.out) NET.out({t:'emo',n}); } else if(app.mode!=='local') p=0; }
 if(now-emoT[p]<900) return; emoT[p]=now; emotes.push({i:p,s:EMOS[n],t:now}); sfx('ui'); }
