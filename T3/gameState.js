import { sigils } from './texturas/materials.js';

export const collidableObjects=[], doorPivots=[], activeEnemies=[], droppedKeys=[], pedestals=[];
export const gameState={
  phase:'loading', isDayMode:true, keys:new Set(), bonusKeys:new Set(), debugKeys:false,
  placedKeysCount:0, portalOpen:false, portalProgress:0, hp:100, invincible:false, shield:false
};
export function hasKey(index){return gameState.keys.has(index)||gameState.bonusKeys.has(index);}
export function toggleDebugKeys(){
  gameState.debugKeys=!gameState.debugKeys;
  // As chaves de teste ficam em um conjunto próprio. Ao desligar K, o inventário conserva as
  // chaves coletadas no castelo.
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
