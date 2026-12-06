import * as THREE from 'three';
import { Water } from '../build/jsm/objects/Water.js';
import Fire from '../libs/util/shaders/fire.js';
import { materials, texture } from './materials.js';
import { activeEnemies, collidableObjects, droppedKeys, gameState, pedestals } from './gameState.js';

const skyVertex = `
varying vec3 direction;
void main() {
  direction = position;
  // Ignorar a translação mantém a abóbada centrada também na câmera refletida.
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position,1.);
  gl_Position.z = gl_Position.w;
}`;
const skyFragment = `
uniform float time;
varying vec3 direction;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  vec3 d=normalize(direction);
  float h=max(0.,d.y);
  vec2 p=d.xz/(h+.16)*1.7+vec2(time*.021,0.);
  float clouds=noise(p)*.55+noise(p*2.)*.28+noise(p*4.)*.12+noise(p*8.)*.05;
  #ifdef NIGHT
    vec3 col=mix(vec3(.19,.24,.34),vec3(.018,.026,.08),sqrt(h));
    vec2 starUV=d.xz/(1.+h)*350.;
    float star=(1.-smoothstep(.035,.21,length(fract(starUV)-.5)));
    col+=vec3(.85,.9,1.)*star*step(.94,hash(floor(starUV)))*(.7+.3*sin(time+hash(floor(starUV))*80.))*smoothstep(0.,.2,h);
    col=mix(col,vec3(.16,.18,.27),smoothstep(.42,.78,clouds)*.65);
    float moon=distance(d,normalize(vec3(-.55,.53,-.65)));
    col+=vec3(.83,.87,1.)*(1.-smoothstep(.034,.039,moon));
  #else
    vec3 col=mix(vec3(.76,.82,.83),vec3(.15,.43,.71),sqrt(h));
    col=mix(col,vec3(.94,.93,.86),smoothstep(.47,.72,clouds)*smoothstep(0.,.12,h));
    float sun=distance(d,normalize(vec3(.65,.8,.56)));
    col+=vec3(1.,.83,.5)*(.8*exp(-sun*17.)+1.-smoothstep(.034,.045,sun));
  #endif
  gl_FragColor=vec4(col,1.);
}`;

function makeSky(night) {
  const material = new THREE.ShaderMaterial({
    vertexShader: skyVertex, fragmentShader: skyFragment, uniforms: {time:{value:0}},
    defines: night ? {NIGHT:1} : {}, side:THREE.BackSide, depthWrite:false
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(870,40,20),material);
  sky.frustumCulled = false;
  // Desenhar o céu depois da arquitetura evita sombrear pixels já cobertos.
  sky.renderOrder = 1;
  return sky;
}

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
function plantTrees(scene) {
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

export function createEnvironment(scene) {
  const skies=[makeSky(false),makeSky(true)];
  scene.add(...skies);
  const water=new Water(new THREE.PlaneGeometry(410,410),{
    textureWidth:256,textureHeight:256,waterNormals:texture('NormalMapping/waternormals.jpg',false),
    sunDirection:new THREE.Vector3(.6,.8,.5).normalize(),sunColor:0xffefce,
    waterColor:0x33554e,distortionScale:2.4
  });
  // O shader continua ondulando a cada quadro. A textura refletida pode ser reutilizada.
  let elapsed = 0;
  let lastReflection = -Infinity;
  let reflectedDay;
  const renderReflection = water.onBeforeRender;
  water.onBeforeRender = function (...args) {
    if (elapsed - lastReflection < 1 / 15 && reflectedDay === gameState.isDayMode) return;
    lastReflection = elapsed;
    reflectedDay = gameState.isDayMode;
    renderReflection.apply(this, args);
  };
  water.rotation.x=-Math.PI/2;
  water.position.y=-1.8;
  scene.add(water);
  collidableObjects.push(water);
  for(const s of [-1,1]){
    groundStrip(scene,0,s*410,1230,410,.02,materials.ground);
    groundStrip(scene,s*410,0,410,410,.02,materials.ground);
    groundStrip(scene,0,s*215,438,8,.07,materials.path);
    groundStrip(scene,s*215,0,8,422,.07,materials.path);
  }
  groundStrip(scene,0,208,8,6,.08,materials.path);
  groundStrip(scene,0,417,8,396,.08,materials.path);
  plantTrees(scene);

  const flames=[];
  const fireMap=texture('fire.png',false);
  function torch(x,y,z) {
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,1.35,8),materials.wood);
    shaft.position.set(x,y+.675,z);
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.29,.13,.39,10),materials.iron);
    cup.position.set(x,y+1.45,z);
    const flame=new Fire(fireMap);
    flame.scale.set(.63,1.16,.63);
    flame.setFileScale(flame.scale);
    flame.position.set(x,y+1.98,z);
    flame.material.depthWrite=false;
    const light=new THREE.PointLight(0xffa44c,26,14,2);
    light.position.copy(flame.position);
    scene.add(shaft,cup,flame,light);
    // As tochas ficam fixas. Só o tempo da chama e a intensidade variam.
    flame.updateMatrixWorld();
    flame.material.uniforms.invModelMatrix.value.copy(flame.matrixWorld).invert();
    flame.material.uniforms.scale.value = flame.scale;
    flames.push({flame,light});
  }
  for(const x of [-5.8,5.8]){
    const bracket=new THREE.Mesh(new THREE.BoxGeometry(.22,.18,.72),materials.iron);
    bracket.position.set(x,1.42,96.25);
    scene.add(bracket);
    torch(x,1.35,96.54);
  }
  for(const [x,z] of [[-40,-35],[40,35]]) torch(x+7,.2,z-6);
  for(const x of [-80,80]) for(const z of [-80,80]) torch(x,17.52,z);
  for(const [x,z] of [[85,0],[-85,0],[0,-85]]) torch(x,18.24,z);
  for(const [x,z] of [[0,8.2],[8.2,0],[0,-8.2],[-8.2,0]]) torch(x*1.19,.72,z*1.19);

  const localLights = [];
  const lightPosition = new THREE.Vector3();
  function selectLight(light, camera) {
    light.getWorldPosition(lightPosition);
    light.userData.distanceSquared = lightPosition.distanceToSquared(camera.position);
    localLights.push(light);
  }
  return function update(dt,camera) {
    elapsed+=dt;
    skies.forEach((sky,i)=>{
      sky.visible=i===Number(!gameState.isDayMode);
      sky.material.uniforms.time.value=elapsed;
    });
    water.material.uniforms.time.value=elapsed*.65;
    water.material.uniforms.sunColor.value.setHex(gameState.isDayMode?0xffefce:0x707fa0);
    water.material.uniforms.sunDirection.value.set(gameState.isDayMode?.6:-.55,.8,gameState.isDayMode?.5:-.65).normalize();
    // Um número fixo de luzes evita recompilar os materiais na troca de turno e na coleta.
    localLights.length = 0;
    for (const { flame, light } of flames) {
      flame.material.uniforms.time.value = elapsed + flame.position.x;
      light.intensity = 29 + 3 * Math.sin(8 * elapsed + flame.position.z);
      selectLight(light, camera);
    }
    for (const enemy of activeEnemies) {
      if (enemy.group.visible) selectLight(enemy.pointLight, camera);
    }
    for (const key of droppedKeys) selectLight(key.keyLight, camera);
    for (const pedestal of pedestals) {
      if (pedestal.keyLight) selectLight(pedestal.keyLight, camera);
    }
    localLights.sort((a, b) => a.userData.distanceSquared - b.userData.distanceSquared);
    localLights.forEach((light, i) => { light.visible = i < 5; });
  };
}
