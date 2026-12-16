// Caixas de dano (hurtbox) e de ataque (hitbox).
import { moveOf } from './moves.js';

// ---------- caixas ----------
export function wbox(f,b){ return f.f>0?[f.x+b[0],f.y+b[1],f.x+b[2],f.y+b[3]]:[f.x-b[2],f.y+b[1],f.x-b[0],f.y+b[3]]; }
export function ov(a,b){ return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]; }
export function hurts(f){
 if(f.inv>0||f.st==='kd'||f.st==='rise'||f.st==='ko'||f.st==='win'||f.st==='intro') return [];
 let r;
 if(f.st==='jug') r=[f.x-46,f.y-120,f.x+46,f.y-10];
 else if(f.y<0) r=[f.x-30,f.y-188,f.x+30,f.y-30];
 else if(f.cr||f.st==='crouch') r=[f.x-34,f.y-122,f.x+34,f.y];
 else r=[f.x-30,f.y-196,f.x+30,f.y];
 const out=[r];
 if(f.st==='atk'){ const m=moveOf(f.c,f.mv); if(m.box&&!m.noext&&!m.throw&&f.t>=m.s-2){ const b=wbox(f,m.box); const s=8; out.push([b[0]+s,b[1]+s,b[2]-s,b[3]-s]); } }
 return out;
}
export function hitBox(f){
 if(f.st!=='atk') return null; const m=moveOf(f.c,f.mv); if(!m.box||m.throw) return null;
 if(f.t<m.s||f.t>=m.s+m.a) return null;
 const maxh=m.hits||1; if(f.hitN>=maxh) return null; if(f.hitN>0&&f.t-f.lastHitT<(m.re||99)) return null;
 return wbox(f,m.box);
}
export function grounded(f){ return f.y>=0; }
