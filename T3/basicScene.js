import { updateHealth } from './assets-gameplay/playerHealth.js';
import * as THREE from 'three';
import { initCamera, initRenderer, onWindowResize } from '../libs/util/util.js';
import { buildCollisionIndex } from './collisions.js';
import { FPAAControls } from './cameraControls.js';
import { createWeapon } from './weapon.js';
import { createShield, animateShield } from './assets-gameplay/shield.js';
import { createExterior } from './assets-gameplay/exterior.js';
import { ShootingSystem } from './shootingSystem.js';
import { doorPivots, gameState, showNotification, updateKeysHUD } from './gameState.js';
import { createCastle } from './castle.js';
import { createPortalDais, updatePortalSystem } from './portal.js';
import { initEnemies, updateEnemies } from './enemies.js';
import { initLighting, updateShadows } from './lighting.js';
import { createEnvironment } from './shaders/environment.js';
import { startAudio, toggleMusic, sound } from './som-e-entrega/audio.js';

const scene=new THREE.Scene();
const renderer=initRenderer();
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=initCamera(new THREE.Vector3(0,2.2,155));
scene.add(camera);
initLighting(scene);
createCastle(scene);
createPortalDais(scene,new THREE.Vector3(0,.1,0));
const updateEnvironment=createEnvironment(scene);
createExterior(scene);
initEnemies(scene);
const controls=new FPAAControls(camera,renderer.domElement);
const weapon=createWeapon(camera), shield=createShield(camera);
controls.setWeapon(weapon);
const shots=new ShootingSystem(scene,camera,weapon);
const resume=document.getElementById('resume');
scene.updateMatrixWorld(true);
buildCollisionIndex();

export async function prepareGraphics() {
  updateEnvironment(0, camera);
  await renderer.compileAsync(scene, camera);
  // Primeiro envio das texturas e dos buffers acontece sob a tela de carregamento.
  renderer.render(scene, camera);
}

document.getElementById('start').onclick=()=>{
  gameState.phase='playing'; startAudio();
  document.getElementById('intro').hidden=true;
  document.getElementById('hud').hidden=false;
  updateKeysHUD(); updateHealth();
  controls.pointerControls.lock();
  showNotification('H alterna para a noite e desperta os guardiões.',4800);
};
document.getElementById('restart').onclick=()=>location.reload();
window.addEventListener('resize',()=>onWindowResize(camera,renderer));
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('mousedown',e=>{
  if(!controls.pointerControls.isLocked||gameState.phase!=='playing')return;
  if(e.button===2) gameState.shield=true;
  if(e.button===0 && !gameState.shield) shots.shoot();
});
window.addEventListener('mouseup',e=>{if(e.button===2)gameState.shield=false;});
window.addEventListener('blur',()=>{gameState.shield=false;});
const ray=new THREE.Raycaster(), center=new THREE.Vector2();
window.addEventListener('keydown',e=>{
  if(gameState.phase!=='playing'||e.repeat)return;
  if(e.code==='KeyG'){
    gameState.invincible=!gameState.invincible;updateHealth();
  }
  if(e.code==='KeyQ') showNotification(toggleMusic()?'Música ligada':'Música desligada');
  if(e.code==='KeyE'&&controls.pointerControls.isLocked){
    ray.setFromCamera(center,camera);ray.far=18;
    let hit=ray.intersectObjects(doorPivots,true)[0]?.object;
    while(hit && !doorPivots.includes(hit))hit=hit.parent;
    if(hit){hit.userData.manual=true; changeDoor(hit,!hit.userData.isOpen);}
  }
});
function changeDoor(pivot,open){
  if(open&&!pivot.userData.isOpen)sound('door');
  pivot.userData.isOpen=open;
  pivot.userData.targetAngle=open?-Math.PI/2:0;
}
const doorPosition=new THREE.Vector3();
function updateDoors(dt){
  for(const pivot of doorPivots){
    const distance=pivot.getWorldPosition(doorPosition).distanceTo(camera.position);
    if(distance>16){pivot.userData.manual=false;changeDoor(pivot,false);}
    else if(distance<12&&!pivot.userData.manual)changeDoor(pivot,true);
    pivot.rotation.y=THREE.MathUtils.damp(pivot.rotation.y,pivot.userData.targetAngle,6,dt);
  }
}
let previous=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  // Uma pausa na aba pode alongar o intervalo entre quadros. O limite evita um salto na física ao
  // voltar.
  const dt=Math.min(.06,(now-previous)/1000);
  previous=now;
  if (gameState.phase === 'playing' || gameState.phase === 'crossing') updateShadows(now);
  // Durante a travessia, a câmera acompanha o fechamento do portal e os controles do jogador
  // ficam suspensos.
  if(gameState.phase==='crossing'){
    camera.rotation.x=THREE.MathUtils.damp(camera.rotation.x,-Math.PI*.42,5,dt);
    updatePortalSystem(dt,camera.position);
    updateEnvironment(dt,camera);
    renderer.render(scene,camera);
    return;
  }
  if(gameState.phase!=='playing')return;
  const playing=controls.pointerControls.isLocked&&!controls.isOrbitActive;
  resume.hidden=playing||controls.isOrbitActive;
  if(playing){
    controls.update(dt); updateDoors(dt); shots.update(dt);
    updateEnemies(dt,camera,camera.position);
    if(gameState.phase==='playing')updatePortalSystem(dt,camera.position);
  }
  animateShield(dt, gameState.shield, controls.isOrbitActive, playing, shield, weapon);
  updateEnvironment(dt,camera);
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
