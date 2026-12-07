import * as THREE from 'three';
import { materials } from '../texturas/materials.js';

// A câmera vê o verso de tábuas, com duas travessas e a alça de couro.
export function createShield(camera) {
  const shield=new THREE.Group();
  const profile=new THREE.Shape();
  profile.moveTo(-.25,.29); profile.quadraticCurveTo(0,.35,.25,.29);
  profile.lineTo(.23,-.04); profile.quadraticCurveTo(.18,-.24,0,-.34);
  profile.quadraticCurveTo(-.18,-.24,-.23,-.04); profile.closePath();
  const board=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{
    depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:2,steps:1
  }),[materials.woodPlanks,materials.iron]);
  // A extrusão usa as coordenadas locais das tábuas. A escala e o deslocamento das UVs enquadram
  // os veios na área visível do escudo.
  const uv=board.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*2+.5,uv.getY(i)*1.5+.5);
  shield.add(board);
  for(const y of [-.10,.15]){
    const bar=new THREE.Mesh(new THREE.BoxGeometry(.40,.033,.024),materials.iron);
    bar.position.set(0,y,.051); shield.add(bar);
    for(const x of [-.17,.17]){
      const stud=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),materials.brass);
      stud.position.set(x,y,.069); shield.add(stud);
    }
  }
  const strap=new THREE.Mesh(new THREE.TorusGeometry(.085,.015,8,20,Math.PI),materials.wood);
  strap.rotation.y=Math.PI/2; strap.rotation.z=-Math.PI/2;
  strap.position.set(0,.018,.06); shield.add(strap);
  camera.add(shield);
  return shield;
}

// O valor interpolado anima a troca. A regra de dano consulta diretamente o botão.
let guard = 0;
export function animateShield(dt, raised, orbit, playing, shield, weapon) {
  guard = THREE.MathUtils.damp(guard, raised ? 1 : 0, 12, dt);
  shield.visible = !orbit && guard > .005;
  shield.position.set(-.23, -.81 + .73 * guard, -.61);
  shield.rotation.set(-.14 - .65 * (1 - guard), .24, -.10);
  if (playing) weapon.position.y -= guard * .62;
}
