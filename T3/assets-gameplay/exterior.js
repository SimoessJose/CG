import * as THREE from 'three';
import { materials, texture } from '../texturas/materials.js';
import { collidableObjects } from '../gameState.js';

// Quatro margens cercam o fosso. Cada faixa termina na borda da seguinte.
function groundStrip(scene, x, z, width, depth, height, material) {
  const geom = new THREE.PlaneGeometry(width,depth);
  const uv = geom.attributes.uv;
  for (let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*width/9,uv.getY(i)*depth/9);
  geom.rotateX(-Math.PI/2);
  const mesh = new THREE.Mesh(geom,material);
  mesh.position.set(x,height,z);
  mesh.receiveShadow = true;
  scene.add(mesh);
  collidableObjects.push(mesh);
}
// Frente de novos assets. Troncos e dois formatos de copa compartilham geometrias por instanciamento.
function plantTrees(scene) {
  // Uma semente fixa reproduz a distribuição das árvores a cada partida, inclusive a abertura que
  // dá acesso ao caminho.
  let seed=411;
  function rand() { seed=(1664525*seed+1013904223)>>>0; return seed/4294967296; }
  const trunks=[], oak=[], pine=[];
  const dummy=new THREE.Object3D();
  function part(list,x,y,z,sx,sy,sz,angle) {
    dummy.position.set(x,y,z); dummy.scale.set(sx,sy,sz); dummy.rotation.y=angle;
    dummy.updateMatrix(); list.push(dummy.matrix.clone());
  }
  for(let i=0;i<360;i++){
    const side=i%4, along=(rand()-.5)*650, offset=225+rand()*98;
    const x=side<2?along:offset*(side===2?1:-1), z=side<2?offset*(side===0?1:-1):along;
    if(Math.abs(x)<10 && z>0) continue;
    const h=6+rand()*7, a=rand()*6;
    const conifer = rand() < .48;
    // Mantém a faixa junto ao caminho e rarefaz as fileiras ao fundo.
    if (offset > 254 && Math.floor(i / 4) % 5 !== 0) continue;
    part(trunks,x,h*.27,z,h*.065,h*.54,h*.065,a);
    if(conifer){
      for(let k=0;k<3;k++) part(pine,x,h*(.45+k*.19),z,h*(.34-k*.065),h*(.57-k*.08),h*(.34-k*.065),a+k);
    }else{
      for(let k=0;k<2;k++) part(oak,x+Math.cos(a+k*2)*h*.17,h*(.65+k*.055),z+Math.sin(a+k*2)*h*.17,h*.32,h*.34,h*.31,a+k);
    }
  }
  function batch(geometry,material,parts) {
    const mesh=new THREE.InstancedMesh(geometry,material,parts.length);
    parts.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    scene.add(mesh);
  }
  function foliage(color){ return new THREE.MeshStandardMaterial({color,map:texture('grass.jpg'),roughness:1,flatShading:true}); }
  batch(new THREE.CylinderGeometry(.78,1,1,7),materials.wood,trunks);
  batch(new THREE.IcosahedronGeometry(1,1),foliage(0x829a66),oak);
  batch(new THREE.ConeGeometry(1,1,9),foliage(0x527e68),pine);
}

export function createExterior(scene) {
  // O fosso ocupa a célula central. As faixas de grama cobrem as oito células externas.
  for(const s of [-1,1]){
    groundStrip(scene,0,s*410,1230,410,.02,materials.ground);
    groundStrip(scene,s*410,0,410,410,.02,materials.ground);
    groundStrip(scene,0,s*215,438,8,.07,materials.path);
    groundStrip(scene,s*215,0,8,422,.07,materials.path);
  }
  groundStrip(scene,0,208,8,6,.08,materials.path);
  groundStrip(scene,0,417,8,396,.08,materials.path);
  plantTrees(scene);
}
