# Shaders · 8 pontos

[Código da frente](environment.js). A cena chama `createEnvironment` na montagem e usa a função devolvida para atualizar os efeitos a cada quadro.

- **Céus animados (4).** Em `makeSky`, duas esferas usam o mesmo programa com variantes de dia e noite. O shader de vértices ignora a translação da câmera para manter o céu ao redor do observador. No fragmento, a direção do olhar define o horizonte e os astros. O tempo desloca as camadas de ruído das nuvens e faz as estrelas cintilarem. A tecla H, herdada do T2, também seleciona a esfera visível.
- **Água (2).** O plano do fosso usa `Water`, reflexão da cena e um mapa de normais. O tempo anima as ondulações a cada quadro. A reflexão é recalculada até 15 vezes por segundo e também na troca de turno.
- **Fogo (2).** Cada chamada a `torch` monta haste, suporte, chama volumétrica e luz pontual. A escala adapta o fogo ao tamanho da tocha. A posição desloca a fase da animação para variar as chamas. Há duas tochas no pórtico e outras nas construções internas, torres e pedestais. A cena prioriza as cinco luzes locais mais próximas da câmera.

**Demonstração.** Na ponte, observe as nuvens e a reflexão do castelo na água. Pressione H para acompanhar a mudança do céu e da iluminação do fosso. Aproxime-se das tochas do pórtico e depois de um pedestal para mostrar a chama e a luz que ela projeta ao redor.
