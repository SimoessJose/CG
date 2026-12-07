import { gameState } from '../gameState.js';
import { sound, endMusic } from '../som-e-entrega/audio.js';

// G exibe a barra cheia e suspende o dano. O HP armazenado reaparece ao sair do modo.
export function updateHealth(){
  document.getElementById('health').value=gameState.invincible?100:gameState.hp;
  document.getElementById('hp-label').textContent=gameState.invincible?'Vida · invencível':'Vida';
}
export function damagePlayer(){
  if(gameState.phase!=='playing'||gameState.invincible)return;
  gameState.hp=Math.max(0,gameState.hp-(gameState.shield?1:10));
  sound('hurt'); updateHealth();
  if(!gameState.hp) finishGame(false);
}
export function finishGame(won){
  if(gameState.phase!=='playing' && gameState.phase!=='crossing')return;
  gameState.phase=won?'won':'lost';
  gameState.shield=false;
  endMusic();
  if(document.pointerLockElement)document.exitPointerLock();
  document.getElementById('result-title').textContent=won?'O portal se fechou':'Você caiu em Bodiam';
  document.getElementById('result-text').textContent=won?'Você atravessou a passagem das quatro chaves.':'Os guardiões ainda vigiam as muralhas.';
  document.getElementById('result').hidden=false;
  document.getElementById('hud').hidden=true;
  document.getElementById('restart').focus();
}
