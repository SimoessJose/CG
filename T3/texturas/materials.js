import * as THREE from 'three';

export const loader = new THREE.TextureLoader();
const textures = new Map();
export function texture(file, color = true) {
  if (!textures.has(file)) {
    const map = loader.load('../assets/textures/' + file);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    // Imagens de cor usam sRGB. Nos mapas de normais, os canais representam componentes de uma
    // direção e devem preservar seus valores.
    if (color) map.colorSpace = THREE.SRGBColorSpace;
    textures.set(file, map);
  }
  return textures.get(file);
}

const masonry = 'displacement/Wall_Stone_020_';
// Frente de texturas. A cor define o desenho das pedras. O normalMap altera a resposta à luz em cada pixel.
function stone(color) {
  return new THREE.MeshStandardMaterial({
    color, map: texture(masonry + 'basecolor.jpg'), normalMap: texture(masonry + 'normal.jpg', false),
    normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.92
  });
}
function surface(file, color, metalness = 0) {
  return new THREE.MeshStandardMaterial({map: texture(file), color, metalness, roughness: metalness ? 0.44 : 0.91});
}

export const materials = {
  stone: stone(0xe5d7bc), stoneDark: stone(0xbdb29c), stoneLight: stone(0xe1dbca),
  ground: surface('grass.jpg', 0xa7b388), islandGrass: surface('grass.jpg', 0xaebe91),
  path: surface('sand.jpg', 0xb6a384), wood: surface('floorWood.jpg', 0xb49a7e),
  woodPlanks: surface('floorWood.jpg', 0xd5b899), floorWood: surface('floorWood.jpg', 0xc9b79f),
  roof: surface('stone.jpg', 0xb1a89b), iron: surface('darkcement.jpg', 0x787775, 0.5),
  brass: surface('cement.jpg', 0xffcb80, 0.48), steel: surface('cement.jpg', 0xbfc5c8, 0.5),
  arrowTip: surface('cement.jpg', 0xb1afab, 0.35), fletching: surface('wood.png', 0xc95242),
  hatchMetal: surface('darkcement.jpg', 0xaabac4, 0.45), hatchTrim: surface('cement.jpg', 0xeac788, 0.4)
};
materials.arrowTip.emissive.setHex(0xe9ad5a);
materials.fletching.emissive.setHex(0x963317);
export const sigils = [
  {color: '#a787ff', name: 'Ametista', symbol: '✦'},
  {color: '#69dbff', name: 'Safira', symbol: '☾'},
  {color: '#8ce28d', name: 'Esmeralda', symbol: '❧'},
  {color: '#ffb55f', name: 'Âmbar', symbol: '☀'}
];
export const keyMaterials = sigils.map(({color}) => new THREE.MeshPhongMaterial({
  color, emissive: color, emissiveIntensity: 0.55, shininess: 90
}));

// A projeção planar por face mantém o tamanho da pedra nos cortes CSG e nas caixas longas.
export function tileArchitecture(root) {
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.material.map) return;
    const g = mesh.geometry;
    const {position, normal, uv} = g.attributes;
    if (!uv) return;
    const scale = mesh.material === materials.path || mesh.material === materials.islandGrass ? 8 : 5;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const nx = normal.getX(i), ny = normal.getY(i), nz = normal.getZ(i);
      if (Math.abs(ny) > 0.7) uv.setXY(i, x / scale, z / scale);
      else if (Math.abs(nx) > Math.abs(nz)) uv.setXY(i, -Math.sign(nx) * z / scale, y / scale);
      else uv.setXY(i, Math.sign(nz) * x / scale, y / scale);
    }
    uv.needsUpdate = true;
  });
}
