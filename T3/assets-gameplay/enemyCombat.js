import { damagePlayer } from './playerHealth.js';
import { sceneCandidates } from '../collisions.js';
import * as THREE from 'three';
import { gameState } from '../gameState.js';
import { sound } from '../som-e-entrega/audio.js';

const shots=[], ray=new THREE.Raycaster(), direction=new THREE.Vector3(), origin=new THREE.Vector3();
const target=new THREE.Vector3(), closest=new THREE.Vector3();
const shapes={
  ghost:new THREE.OctahedronGeometry(.43), slime:new THREE.IcosahedronGeometry(.4,1)
};
const glow={
  ghost:new THREE.MeshStandardMaterial({color:0xe2daff,emissive:0x9e65ed,emissiveIntensity:1.4}),
  slime:new THREE.MeshStandardMaterial({color:0xa2e66d,emissive:0x67b43d,emissiveIntensity:1.15,roughness:.23})
};

export function patrolAndAim(enemy,dt,player,scene){
  enemy.patrolTime+=dt*.44;
  const [rx,rz]=enemy.patrolRadius, phase=enemy.patrolTime;
  const p=enemy.group.position;
  // A oscilação em Z completa dois ciclos para cada ciclo em X. Essa relação desenha a patrulha
  // em forma de oito.
  p.x=enemy.basePosition.x+rx*Math.sin(phase);
  p.z=enemy.basePosition.z+rz*Math.sin(2*phase);
  origin.copy(p); origin.y+=.85;
  direction.copy(player).sub(origin);
  const range=direction.length(), nearby=range<34;
  const yaw=nearby?Math.atan2(direction.x,direction.z):Math.atan2(rx*Math.cos(phase),2*rz*Math.cos(2*phase));
  // O inimigo gira pelo menor arco. Alcance, alinhamento e linha de visão determinam o disparo.
  const diff=Math.atan2(Math.sin(yaw-enemy.model.rotation.y),Math.cos(yaw-enemy.model.rotation.y));
  enemy.model.rotation.y+=THREE.MathUtils.clamp(diff,-2.7*dt,2.7*dt);
  enemy.cooldown-=dt;
  if(!nearby || Math.abs(diff)>.13 || enemy.cooldown>0 || range<.01) return;
  direction.divideScalar(range);
  ray.set(origin,direction); ray.far=range;
  enemy.cooldown=.24;
  if(ray.intersectObjects(sceneCandidates(ray),false).length) return;

  const type=enemy.type;
  const mesh=new THREE.Mesh(shapes[type],glow[type]);
  mesh.position.copy(origin);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),direction);
  mesh.scale.set(.8,type==='ghost'?.8:.7,type==='ghost'?1.9:1.2);
  scene.add(mesh);
  shots.push({mesh,dir:direction.clone(),speed:type==='ghost'?11:8,remaining:46});
  enemy.cooldown=type==='ghost'?2.9:3.4;
  sound(type);
}

export function updateEnemyShots(dt,player,scene){
  for(let i=shots.length-1;i>=0;i--){
    const shot=shots[i], distance=shot.speed*dt;
    const p=shot.mesh.position;
    ray.set(p,shot.dir); ray.far=distance;
    // Teste contínuo contra o volume do corpo, até a primeira parede.
    const wall=ray.intersectObjects(sceneCandidates(ray),false)[0];
    const travel=wall?wall.distance:distance;
    target.copy(p).addScaledVector(shot.dir,travel);
    // O segmento dos pés à câmera representa o corpo. A distância ao raio dá a folga lateral e
    // travel limita o teste ao trecho livre deste quadro.
    const feet=origin.copy(player); feet.y-=1.55;
    const gap=ray.ray.distanceSqToSegment(feet,player,closest);
    const hit=!gameState.isDayMode && gap<.58**2 && closest.distanceTo(p)<=travel+.001;
    if(hit) damagePlayer();
    shot.remaining-=distance;
    if(hit||wall||gameState.isDayMode||shot.remaining<=0){
      scene.remove(shot.mesh); shots.splice(i,1);
    }else p.copy(target);
  }
}
