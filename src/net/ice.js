// Servidores que ajudam os dois lados a encontrar-se. STUN: descobre o endereço público de cada um.
// TURN: passa o tráfego quando as redes não deixam ligar diretamente (dados móveis, Wi-Fi de escolas...).
// Os TURN que vêm no PeerJS (eu-0/us-0.turn.peerjs.com) deixaram de existir, por isso usamos o Open Relay
// (grátis e sem conta: https://www.metered.ca/tools/openrelay/). O segredo é público, publicado por eles para este uso.
const TURN_HOST='staticauth.openrelay.metered.ca', TURN_SECRET='openrelayprojectsecret', HORAS=24;
const STUN={urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']};
let turn=null;
// senha temporária: o nome é a hora a que expira e a senha é o HMAC-SHA1 desse nome
async function renew(){
 try{ const enc=new TextEncoder(), username=String(Math.floor(Date.now()/1000)+HORAS*3600);
  const key=await crypto.subtle.importKey('raw',enc.encode(TURN_SECRET),{name:'HMAC',hash:'SHA-1'},false,['sign']);
  const mac=new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(username)));
  turn={urls:['turn:'+TURN_HOST+':80','turn:'+TURN_HOST+':443?transport=tcp','turns:'+TURN_HOST+':443?transport=tcp'],username,credential:btoa(String.fromCharCode(...mac))};
 }catch(e){} // sem crypto.subtle (página sem https): fica só o STUN
}
renew(); setInterval(renew,3600000);
// relayOnly (?relay=1): obriga a passar pelo TURN, para confirmar que está a funcionar
export function iceConfig(relayOnly){ return {iceServers:turn?[STUN,turn]:[STUN],...(relayOnly?{iceTransportPolicy:'relay'}:{})}; }
