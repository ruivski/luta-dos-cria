// Câmara (seguir os lutadores, zoom e tremor).
import { SW, W } from '../game/constants.js';
import { cam, clamp, fx, lerp } from './core.js';

// ===================== CÂMARA =====================
export function updCamera(G){
 const [a,b]=G.p; const mid=(a.x+b.x)/2, dist=Math.abs(a.x-b.x);
 let vw=clamp(dist+470,820,1120);
 if(fx.superFx&&fx.superFx.t<40) vw=700;
 if(G.phase==='ko'&&G.pt<70&&G.slow>0) vw=740;
 const tz=W/vw; cam.z=lerp(cam.z,tz,0.08);
 const half=W/cam.z/2;
 let tx=fx.superFx&&fx.superFx.t<40?G.p[fx.superFx.i].x:mid; tx=clamp(tx,half-120,SW-half+120);
 cam.x=lerp(cam.x,tx,0.12);
 const top=Math.min(a.y,b.y); const ty=top<-160?(top+160)*0.45:0; cam.y=lerp(cam.y,ty,0.1);
 cam.shake*=0.86; if(cam.shake<0.3) cam.shake=0;
 cam.shx=(Math.random()-0.5)*cam.shake*2; cam.shy=(Math.random()-0.5)*cam.shake*1.4;
}
