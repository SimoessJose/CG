import * as THREE from 'three';
import { materials, texture } from '../texturas/materials.js';
import { collidableObjects } from '../gameState.js';

// ============================================================================
// 1. FUNÇÃO AUXILIAR DE PISO (groundStrip)
// Cria um retângulo horizontal no chão com repetição de textura proporcional
// e o registra na lista de objetos sólidos do jogo.
// ============================================================================
function groundStrip(scene, x, z, width, depth, height, material) {
  // Cria uma geometria plana 2D com largura (width) e profundidade (depth)
  const geom = new THREE.PlaneGeometry(width, depth);

  // Acessa o array de coordenadas de textura (UV) dos 4 vértices do plano
  const uv = geom.attributes.uv;
  // Percorre cada vértice para reescalar a textura (dividindo por 9 unidades)
  // Isso faz a textura repetir em ladrilhos de 9x9 sem ficar esticada nos planos grandes
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * width) / 9, (uv.getY(i) * depth) / 9);
  }

  // O PlaneGeometry nasce em pé (plano XY); rotaciona -90° no eixo X para deitá-lo no chão (plano XZ)
  geom.rotateX(-Math.PI / 2);

  // Une a geometria ao material (grama ou terra) formando a malha 3D
  const mesh = new THREE.Mesh(geom, material);
  // Posiciona o centro do plano nas coordenadas (x, height, z)
  mesh.position.set(x, height, z);
  // Habilita o recebimento de sombras projetadas por outros objetos
  mesh.receiveShadow = true;

  // Adiciona o piso na cena 3D
  scene.add(mesh);
  // Adiciona o piso no array global de colisões para o jogador poder andar sobre ele
  collidableObjects.push(mesh);
}

// ============================================================================
// 2. GERAÇÃO PROCEDURAL DA FLORESTA (plantTrees)
// Cria centenas de árvores de 2 espécies (pinheiro e carvalho) usando
// InstancedMesh para renderizar tudo em apenas 3 chamadas na GPU.
// ============================================================================
function plantTrees(scene) {
  // Semente fixa do gerador aleatório (garante o mesmo mapa em toda execução)
  let seed = 423;

  // Gerador Congruente Linear (LCG) de 32 bits: substitui o Math.random() com semente fixa
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0; // Multiplica, soma e trunca para inteiro positivo de 32 bits
    return seed / 4294967296;                    // Divide por 2^32 para retornar um float entre 0 e 1
  }

  // Arrays que vão guardar as matrizes 4x4 (posição + rotação + escala) de cada peça
  const trunks = []; // Matrizes de todos os troncos
  const oak = [];    // Matrizes das esferas de copa dos carvalhos
  const pine = [];   // Matrizes dos cones de copa dos pinheiros

  // Objeto 3D vazio usado apenas como calculadora para gerar as matrizes 4x4
  const dummy = new THREE.Object3D();

  // Função que configura posição, escala e rotação no 'dummy' e salva a matriz resultante na lista
  function part(list, x, y, z, sx, sy, sz, angle) {
    dummy.position.set(x, y, z);   // Define posição no mundo
    dummy.scale.set(sx, sy, sz);   // Define largura, altura e profundidade da peça
    dummy.rotation.y = angle;      // Define giro no eixo vertical
    dummy.updateMatrix();          // Calcula a matriz 4x4 combinando posição, rotação e escala
    list.push(dummy.matrix.clone()); // Clona a matriz calculada e guarda no array correspondente
  }

  // Loop que tenta posicionar até 360 árvores ao redor dos 4 lados do fosso
  for (let i = 0; i < 360; i++) {
    const side = i % 4;                        // Alterna entre os 4 lados do mapa (0=Sul, 1=Norte, 2=Leste, 3=Oeste)
    const along = (rand() - 0.5) * 650;        // Posição ao longo do lado (-325 até +325)
    const offset = 225 + rand() * 98;          // Distância do centro (entre 225 e 323, sempre fora do caminho de 215)

    // Converte 'side', 'along' e 'offset' em coordenadas cartesianas X e Z
    const x = side < 2 ? along : offset * (side === 2 ? 1 : -1);
    const z = side < 2 ? offset * (side === 0 ? 1 : -1) : along;

    // Se cair em cima do corredor da estrada principal sul (|x| < 10 e z > 0), pula esta árvore
    if (Math.abs(x) < 10 && z > 0) continue;

    // Se a árvore estiver longe da estrada (offset > 254), descarta 4 de cada 5 árvores
    // para manter a borda da estrada densa e economizar polígonos ao fundo
    if (offset > 254 && Math.floor(i / 4) % 5 !== 0) continue;

    const h = 6 + rand() * 7;      // Sorteia altura total da árvore entre 6 e 13 unidades
    const a = rand() * 6;          // Sorteia ângulo de rotação Y (0 a ~6 radianos)
    const conifer = rand() < 0.48; // 48% de chance de ser pinheiro (true), 52% de ser carvalho (false)

    // Registra a matriz do tronco (base em y = h*0.27 pois a altura do tronco é h*0.54 e o pivô é no centro)
    part(trunks, x, h * 0.27, z, h * 0.065, h * 0.54, h * 0.065, a);

    if (conifer) {
      // TIPO 1 - PINHEIRO: empilha 3 cones (k = 0, 1, 2) subindo em Y e diminuindo o raio
      for (let k = 0; k < 3; k++) {
        part(
          pine,
          x,                       // Mesmo X do tronco
          h * (0.45 + k * 0.19),   // Sobe cada camada cônica
          z,                       // Mesmo Z do tronco
          h * (0.34 - k * 0.065),  // Afina a largura no topo
          h * (0.57 - k * 0.08),   // Diminui a altura de cada cone
          h * (0.34 - k * 0.065),  // Afina a profundidade no topo
          a + k                    // Gira levemente cada camada para variar a silhueta
        );
      }
    } else {
      // TIPO 2 - CARVALHO: junta 2 icosaedros deslocados lateralmente para formar uma copa irregular
      for (let k = 0; k < 2; k++) {
        part(
          oak,
          x + Math.cos(a + k * 2) * h * 0.17, // Desloca em X usando cosseno
          h * (0.65 + k * 0.055),             // Posiciona no topo do tronco
          z + Math.sin(a + k * 2) * h * 0.17, // Desloca em Z usando seno
          h * 0.32,                           // Largura da copa
          h * 0.34,                           // Altura da copa
          h * 0.31,                           // Profundidade da copa
          a + k                               // Rotação variada
        );
      }
    }
  }

  // Função que cria um InstancedMesh e transfere todas as matrizes do array para a GPU de uma só vez
  function batch(geometry, material, parts) {
    const mesh = new THREE.InstancedMesh(geometry, material, parts.length); // Aloca buffer para N instâncias
    parts.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));              // Copia cada matriz 4x4 para o índice i
    scene.add(mesh);                                                        // Adiciona o lote inteiro na cena
  }

  // Fábrica de material verde para as copas usando a textura de grama e sombreamento facetado (low-poly)
  function foliage(color) {
    return new THREE.MeshStandardMaterial({
      color,                     // Tonalidade de verde (mais claro no carvalho, mais escuro no pinheiro)
      map: texture('grass.jpg'), // Reaproveita textura de grama para dar ruído/detalhe orgânico
      roughness: 1,              // Superfície totalmente fosca (sem brilho plástico)
      flatShading: true          // Sombreamento plano por face (destaca o visual low-poly)
    });
  }

  // Envia os 3 lotes para a GPU (apenas 3 draw calls para toda a floresta):
  batch(new THREE.CylinderGeometry(0.78, 1, 1, 7), materials.wood, trunks); // Cilindro de 7 lados para os troncos
  batch(new THREE.IcosahedronGeometry(1, 1), foliage(0x829a66), oak);       // Icosaedro subdividido (80 faces) para carvalhos
  batch(new THREE.ConeGeometry(1, 1, 9), foliage(0x527e68), pine);          // Cone de 9 lados para pinheiros
}

// ============================================================================
// 3. MONTAGEM DO CENÁRIO EXTERNO (createExterior)
// Constrói a matriz 3x3 de terreno ao redor do fosso, os caminhos de terra
// e chama a geração da floresta.
// ============================================================================
export function createExterior(scene) {
  // Executa duas vezes: s = -1 (Norte/Oeste) e s = +1 (Sul/Leste)
  for (const s of [-1, 1]) {
    // Faixas horizontais completas de grama (1230 x 410) em z = -410 e z = +410:
    // cobrem as 3 células superiores e as 3 células inferiores da matriz 3x3
    groundStrip(scene, 0, s * 410, 1230, 410, 0.02, materials.ground);

    // Faixas laterais de grama (410 x 410) em x = -410 e x = +410:
    // cobrem as células esquerda e direita, deixando o centro (0,0) livre para o fosso
    groundStrip(scene, s * 410, 0, 410, 410, 0.02, materials.ground);

    // Caminhos horizontais (Norte e Sul) que contornam a borda do fosso (y = 0.07 para ficar acima da grama)
    groundStrip(scene, 0, s * 215, 438, 8, 0.07, materials.path);

    // Caminhos verticais (Oeste e Leste) que fecham o anel ao redor do fosso
    groundStrip(scene, s * 215, 0, 8, 422, 0.07, materials.path);
  }

  // Pequeno trecho de ligação entre a ponte do castelo (z=205) e o anel perimetral (z=211)
  groundStrip(scene, 0, 208, 8, 6, 0.08, materials.path);

  // Estrada principal sul que sai do anel perimetral (z=219) até a borda externa do mapa (z=615)
  groundStrip(scene, 0, 417, 8, 396, 0.08, materials.path);

  // Planta todas as árvores ao redor dos caminhos externos
  plantTrees(scene);
}