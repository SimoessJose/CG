import * as THREE from 'three';
import { Water } from '../../build/jsm/objects/Water.js';
import Fire from '../../libs/util/shaders/fire.js';
import { materials, texture } from '../texturas/materials.js';
import { activeEnemies, collidableObjects, droppedKeys, gameState, pedestals } from '../gameState.js';

const skyVertex = `
varying vec3 direction;
void main() {
  direction = position;
  // Ignorar a translação mantém a abóbada centrada também na câmera refletida.
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position,1.);
  gl_Position.z = gl_Position.w;
}`;
// Frente de shaders. O tempo desloca as nuvens nas duas esferas. NIGHT seleciona estrelas e lua.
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

export function createEnvironment(scene) {
  const skies=[makeSky(false),makeSky(true)];
  scene.add(...skies);
  // Water combina a reflexão da cena com o mapa de normais. O relógio das ondas avança em update().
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
    // A troca entre sol e lua força uma nova reflexão, mesmo que a de antes da troca ainda esteja
    // dentro do intervalo de atualização.
    if (elapsed - lastReflection < 1 / 15 && reflectedDay === gameState.isDayMode) return;
    lastReflection = elapsed;
    reflectedDay = gameState.isDayMode;
    renderReflection.apply(this, args);
  };
  water.rotation.x=-Math.PI/2;
  water.position.y=-1.8;
  scene.add(water);
  collidableObjects.push(water);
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
