# Novos assets, inimigos e gameplay · 12 pontos

| Pedido do T3 | Onde explicar e como demonstrar |
| --- | --- |
| Escudo (3) | [shield.js](shield.js) constrói o escudo e interpola sua posição ao trocar de arma. Segure o botão direito, observe a besta baixar e solte para trazê-la de volta. [basicScene.js](../basicScene.js) lê o botão e bloqueia o disparo durante a defesa. |
| Caminho externo, plano base e árvores (3) | [exterior.js](exterior.js) cerca o fosso com faixas de caminho e completa as oito células externas da área 3×3 com grama. Troncos, copas arredondadas e copas cônicas são desenhados em lotes de instâncias. Use C para mostrar o conjunto, depois volte à primeira pessoa. |
| Ataque dos inimigos (4) | Em [enemyCombat.js](enemyCombat.js), o inimigo a menos de 34 unidades gira em direção ao jogador. O disparo depende do alinhamento, da recarga e de uma linha de visão livre. À noite, aproxime-se de um guardião. O fantasma lança um cristal violeta a 11 unidades/s e o slime, um projétil verde a 8. Ambos usam material emissivo. O dardo do jogador viaja a 80. |
| Vida e finalização (1) | [playerHealth.js](playerHealth.js) desconta 10 dos 100 pontos por impacto, ou 1 com o escudo ativo. Receba um golpe de cada forma e compare a barra. Ao chegar a zero aparece a derrota. Para mostrar a vitória, use K, visite os quatro pedestais e entre no portal aberto. [portal.js](../portal.js) conclui a travessia quando a escotilha fecha. As duas telas oferecem reinício. |
| Invencibilidade (1) | Depois de perder vida, pressione G, receba um golpe e pressione G de novo. Durante a invencibilidade, a interface exibe a barra cheia e o dano é ignorado. Ao sair, a barra reflete o valor anterior. |

Os modelos dos inimigos, suas barras de vida, a coleta de chaves e a abertura do portal vêm do T2. Para explicar o combate do T3, acompanhe um disparo de `patrolAndAim` até `updateEnemyShots` e `damagePlayer`. Esse percurso liga a decisão do inimigo ao efeito visível na barra do jogador.
