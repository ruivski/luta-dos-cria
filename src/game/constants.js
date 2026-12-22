// Constantes da simulação: tamanho do ecrã, física, botões (B) e tempos.
// ===================== SIMULAÇÃO (determinística: sem Math.random, sem trigonometria) =====================
export const W=1280,H=720;
export const SW=1500, WALL=36, MAXD=740, GRAV=0.82, PUSHW=52;
export const B={L:1,R:2,U:4,D:8,P:16,K:32,S:64,X:128,ENT:256,G:512};
export const HIST=32, BUFW=8;
export const HITSTOP=[6,10,14,16];
export const ROUND_TIME=99*60;
export const ACTIONABLE={idle:1,walkf:1,walkb:1,crouch:1,guard:1,shield:1};
// grelha da escolha: lutadores por linha (cima/baixo salta uma linha)
export const SEL_COLS=4;
export const WALK=4.4, PARRY_WIN=6;
