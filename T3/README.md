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

## Apresentação da terceira entrega

O enunciado distribui 33 dos 40 pontos pelas três frentes de apresentação. Cada pasta reúne o código usado pelo jogo e um roteiro com os requisitos novos, os pontos de integração e uma demonstração.

| Frente | O que mostrar | Pontos |
| --- | --- | ---: |
| [Texturas](texturas/README.md) | Pedra e relevo, superfícies internas, armas, insígnias e portal | 13 |
| [Shaders](shaders/README.md) | Céus animados, água do fosso e fogo das tochas | 8 |
| [Novos assets, inimigos e gameplay](assets-gameplay/README.md) | Escudo, entorno, ataques, vida e desfechos | 12 |
| [Sons, carregamento e entrega web](som-e-entrega/README.md) | Requisitos complementares às três frentes | 7 |

A montagem das frentes começa em [basicScene.js](basicScene.js). A arquitetura, a câmera, a besta, os modelos dos inimigos e o portal vêm das entregas anteriores. Os roteiros indicam o que o T3 acrescenta a cada um.
