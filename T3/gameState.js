import { sound, endMusic } from './audio.js';
import { sigils } from './materials.js';

export const collidableObjects=[], doorPivots=[], activeEnemies=[], droppedKeys=[], pedestals=[];
export const gameState={
  phase:'loading', isDayMode:true, keys:new Set(), bonusKeys:new Set(), debugKeys:false,
  placedKeysCount:0, portalOpen:false, portalProgress:0, hp:100, invincible:false, shield:false
};
export function hasKey(index){return gameState.keys.has(index)||gameState.bonusKeys.has(index);}
export function toggleDebugKeys(){
  gameState.debugKeys=!gameState.debugKeys;
  gameState.bonusKeys.clear();
  if(gameState.debugKeys) pedestals.filter(p=>!p.hasKey).forEach(p=>gameState.bonusKeys.add(p.index));
  updateKeysHUD();
}
export function updateKeysHUD(){
  for(const [i,sigil] of sigils.entries()){
    const slot=document.getElementById('slot-'+i);
    slot.style.setProperty('--gem',sigil.color);
    slot.classList.toggle('active',hasKey(i)||Boolean(pedestals[i]?.hasKey));
    slot.textContent=sigil.symbol;
    slot.title=sigil.name+(pedestals[i]?.hasKey?' · no pedestal':hasKey(i)?' · na bolsa':' · ausente');
  }
}
let toastTimeout;
export function showNotification(message,duration=2800){
  const toast=document.getElementById('toast');
  toast.textContent=message;
  toast.hidden=false;
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>toast.hidden=true,duration);
}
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
