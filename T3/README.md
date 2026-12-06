# Bodiam · As quatro chaves

Etapa T3 do projeto de Computação Gráfica. Ao anoitecer, os guardiões aparecem junto ao passadiço norte, às ruínas, ao salão oeste e ao pátio sul. Cada um deixa uma chave. O símbolo e a cor no inventário identificam o pedestal correspondente. Após posicionar as quatro chaves, caminhe até o centro do portal para atravessá-lo.

## Executar no Linux

Extraia a pasta `T3` no mesmo nível de `examples`, no repositório da disciplina. Ela utiliza o Three.js, os módulos auxiliares e as texturas distribuídos nas pastas `build`, `libs` e `assets`. Na raiz do repositório, execute `python3 -m http.server 8000`. Abra `http://localhost:8000/T3/` em um navegador com WebGL 2 e clique em **Iniciar jogo**. No GitHub Pages, a entrada é `/CG/T3/`.

| Comando | Ação |
| --- | --- |
| WASD ou setas, Shift, Espaço | Andar, correr, pular |
| Mouse, botão esquerdo | Mirar, disparar |
| Manter o botão direito pressionado | Erguer o escudo |
| H | Alternar dia e noite |
| Q | Ligar ou desligar a música |
| E | Abrir ou fechar a porta à frente. As portas também abrem por aproximação. |
| Esc / clique no cenário | Liberar o mouse / retomar |
| C | Inspecionar em órbita e voltar ao jogador |
| G | Alternar invencibilidade. A vida anterior reaparece ao sair do modo. |
| K | Conceder ou recolher as chaves de teste que ainda não foram depositadas |

## Implementação

- **Texturas.** Em `materials.js`, as pedras usam mapas de cor e de normais do conjunto Wall Stone 020. A projeção das coordenadas UV usa as dimensões da malha, inclusive nas superfícies produzidas por CSG. `seals.js` desenha as insígnias e o vórtice em texturas de canvas.
- **Céu e água.** `environment.js` cria duas esferas. A direção de cada fragmento define o horizonte e a posição dos astros. O tempo desloca as camadas de ruído das nuvens e modula o brilho das estrelas. O fosso usa Water do Three.js com reflexão e mapa de normais animado.
- **Tochas e árvores.** Cada tocha combina madeira, suporte metálico, fogo volumétrico do repositório e uma luz pontual. Tochas, inimigos e chaves compartilham cinco luzes locais ativas, escolhidas pela distância à câmera. O portal tem iluminação própria. Copas arredondadas, coníferas e troncos usam instâncias para reduzir o número de chamadas de desenho.
- **Combate.** `enemyCombat.js` calcula as patrulhas, limita a velocidade de giro e testa a linha de visão. Os disparos dos fantasmas percorrem 11 unidades por segundo, os dos slimes 8 e os do jogador 80. Cada impacto custa dez pontos de vida, ou um com o escudo erguido.
- **Áudio e carregamento.** `audio.js` sintetiza a trilha e os efeitos com Web Audio após o primeiro clique. `loading.js` usa o LoadingManager para aguardar a montagem da cena, as imagens e os modelos. Antes de liberar o botão, o jogo compila os materiais e renderiza o primeiro quadro.
- **Recursos visuais.** Os modelos de fantasma e slime vêm do T2. A fotografia de abertura foi extraída da referência visual do enunciado T1 da disciplina. A arquitetura e a besta partem das malhas do grupo no T2.
