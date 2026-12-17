// Definições de som (guardadas em localStorage 'ldc.som'): volume da música, dos efeitos e silêncio total.
export const DEFAULT_SOM={music:0.35,sfx:0.8,mute:false};
export const som=(()=>{ try{ const s=JSON.parse(localStorage.getItem('ldc.som')||'null'); if(s&&typeof s==='object') return {...DEFAULT_SOM,...s}; }catch(e){} return {...DEFAULT_SOM}; })();
const subs=[];
export function onSom(fn){ subs.push(fn); }
export function setSom(p){ Object.assign(som,p); som.music=Math.max(0,Math.min(1,+som.music||0)); som.sfx=Math.max(0,Math.min(1,+som.sfx||0)); som.mute=!!som.mute;
 try{ localStorage.setItem('ldc.som',JSON.stringify(som)); }catch(e){} subs.forEach(f=>f(som)); }
export function toggleMute(){ setSom({mute:!som.mute}); }
