// Alcunha para o online: com sessão usa o primeiro nome da conta; sem sessão pede uma vez e guarda no browser.
import { account } from '../services/history.js';
const KEY='ldc.alcunha';
export function nick(){ try{ return localStorage.getItem(KEY)||''; }catch(e){ return ''; } }
function setNick(v){ try{ localStorage.setItem(KEY,v); }catch(e){} showNick(); }
const box=document.getElementById('nickBox'), inp=document.getElementById('nickIn');
let after=null;
function open(cb){ after=cb; inp.value=nick()||(account.user&&account.user.name?account.user.name.split(' ')[0]:''); box.classList.remove('hidden'); setTimeout(()=>inp.focus(),0); }
function close(ok){ const v=inp.value.replace(/[<>]/g,'').trim().slice(0,20); if(ok&&!v){ inp.focus(); return; } box.classList.add('hidden'); if(ok){ setNick(v); const cb=after; after=null; if(cb) cb(); } else after=null; }
document.getElementById('nickOk').onclick=()=>close(true);
document.getElementById('nickCancel').onclick=()=>close(false);
inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') close(true); if(e.key==='Escape') close(false); });
document.getElementById('bNick').onclick=()=>open(null);
export function showNick(){ const n=nick()||(account.user&&account.user.name?account.user.name.split(' ')[0]:''); document.getElementById('nickName').textContent=n||'sem alcunha'; }
// antes de criar ou entrar numa sala: se ainda não há nome, pede
export function askNick(cb){ if(nick()||(account.user&&account.user.name)) cb(); else open(cb); }
setInterval(showNick,2000); showNick();
