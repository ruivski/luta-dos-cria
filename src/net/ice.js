// Servidores STUN: descobrem o endereço público de cada um, para os dois lados se ligarem diretamente.
// Não há TURN (servidor de passagem, para redes que não deixam ligar diretamente): os do PeerJS (eu-0/us-0.turn.peerjs.com)
// já não existem no DNS e o Open Relay não responde (testado a 27 dez 2026). Nessas redes o plano B é src/net/passagem.js.
const STUN={urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']};
// relayOnly (?relay=1): não deixa ligar diretamente, para testar o que acontece nessas redes
export function iceConfig(relayOnly){ return {iceServers:[STUN],...(relayOnly?{iceTransportPolicy:'relay'}:{})}; }
