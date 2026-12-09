import * as THREE from 'three';
import { materials } from '../texturas/materials.js';

// ============================================================================
// 1. MODELAGEM PROCEDURAL DO ESCUDO
// Como a câmera só vê a parte interna do escudo quando o jogador defende,
// construímos o verso detalhado com tábuas, travessas de ferro e alça.
// ============================================================================
export function createShield(camera) {
  // Agrupador principal que conterá todas as peças do escudo
  const shield = new THREE.Group();

  // Desenha o contorno 2D assimétrico do escudo usando curvas quadráticas
  const profile = new THREE.Shape();
  profile.moveTo(-0.25, 0.29);
  profile.quadraticCurveTo(0, 0.35, 0.25, 0.29);    // Topo levemente arqueado
  profile.lineTo(0.23, -0.04);                       // Lateral direita reta
  profile.quadraticCurveTo(0.18, -0.24, 0, -0.34);   // Curva inferior direita até a ponta
  profile.quadraticCurveTo(-0.18, -0.24, -0.23, -0.04); // Curva inferior esquerda
  profile.closePath();

  // Extruda o perfil 2D para dar volume 3D com bordas chanfradas (bevel)
  // O array de materiais aplica:
  // - Índice 0 (materials.woodPlanks): faces frontal e traseira (tábuas de madeira)
  // - Índice 1 (materials.iron): bordas laterais extrudadas (aro metálico)
  const board = new THREE.Mesh(
    new THREE.ExtrudeGeometry(profile, {
      depth: 0.03,           // Profundidade da extrusão: espessura reta da tábua no eixo Z (3 cm)
      bevelEnabled: true,    // Ativa o chanfro (borda arredondada/inclinada) nas quinas do escudo
      bevelSize: 0.008,      // Largura do chanfro: o quanto a borda expande para fora no plano XY (8 mm)
      bevelThickness: 0.006, // Profundidade do chanfro: o quanto a borda avança no eixo Z antes e depois do 'depth' (6 mm de cada lado)
      bevelSegments: 2,      // Suavidade do chanfro: número de subdivisões/facetas usadas para arredondar a quina (2 gera um chanfro leve com poucos polígonos)
      steps: 1               // Subdivisões ao longo da profundidade ('depth'): como a tábua é reta no eixo Z, 1 único segmento basta (economiza polígonos)
    }),
    [materials.woodPlanks, materials.iron]
  );

  // Ajuste de mapeamento UV: reescala as coordenadas de textura para que os veios
  // das tábuas de madeira fiquem proporcionais à largura e altura do escudo
  const uv = board.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * 2 + 0.5, uv.getY(i) * 1.5 + 0.5);
  }
  shield.add(board);

  // Adiciona duas travessas horizontais de ferro e quatro rebites de latão no verso
  for (const y of [-0.10, 0.15]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.033, 0.024), materials.iron);
    bar.position.set(0, y, 0.051);
    shield.add(bar);

    for (const x of [-0.17, 0.17]) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), materials.brass);
      stud.position.set(x, y, 0.069);
      shield.add(stud);
    }
  }

  // Cria a alça central de empunhadura usando um meio-toro (arco de PI radianos)
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.015, 8, 20, Math.PI),
    materials.wood
  );
  strap.rotation.y = Math.PI / 2;
  strap.rotation.z = -Math.PI / 2;
  strap.position.set(0, 0.018, 0.06);
  shield.add(strap);

  // Anexa o escudo diretamente à câmera para que acompanhe a visão em 1ª pessoa (FPS)
  camera.add(shield);
  return shield;
}

// ============================================================================
// 2. ANIMAÇÃO DE TRANSIÇÃO (BESTA <-> ESCUDO)
// Variável 'guard' armazena o estado contínuo da defesa entre 0 (abaixado) e 1 (erguido).
// Nota: a redução de dano (10% -> 1%) consulta diretamente o clique do botão direito.
// ============================================================================
let guard = 0;

export function animateShield(dt, raised, orbit, playing, shield, weapon) {
  // Interpolação exponencial amortecida (frame-rate independent via dt):
  // suaviza a transição tanto ao apertar quanto ao soltar o botão direito do mouse
  guard = THREE.MathUtils.damp(guard, raised ? 1 : 0, 12, dt);

  // Oculta o escudo se estiver quase totalmente abaixado ou se a câmera Orbit (debug) estiver ativa
  shield.visible = !orbit && guard > 0.005;

  // Interpola posição (sobe no eixo Y para cobrir parte da altura da tela) e rotação
  shield.position.set(-0.23, -0.81 + 0.73 * guard, -0.61);
  shield.rotation.set(-0.14 - 0.65 * (1 - guard), 0.24, -0.10);

  // Enquanto o escudo sobe, abaixa a besta proporcionalmente para simular a troca de armas
  if (playing) {
    weapon.position.y -= guard * 0.62;
  }
}