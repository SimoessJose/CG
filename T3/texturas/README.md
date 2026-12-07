# Texturas · 13 pontos

| Pedido do T3 | Onde explicar e o que observar |
| --- | --- |
| Muros, torres e pórtico com pedra semelhante à de Bodiam (6) | Em [materials.js](materials.js), `stone` combina a imagem de cor com o mapa de normais. A luz revela juntas e irregularidades. Em `tileArchitecture`, a orientação da face escolhe os eixos das coordenadas UV. Assim, a pedra se repete ao longo de um muro extenso e nos recortes CSG. |
| Entrada, portas e construções internas (3) | O catálogo de materiais associa areia ao caminho, grama ao terreno e madeira a pisos e portas. [castle.js](../castle.js) aplica esses materiais à arquitetura herdada. |
| Besta e escudo texturizados (2) | [weapon.js](../weapon.js) usa os materiais da besta. Em [shield.js](../assets-gameplay/shield.js), a frente e o verso recebem tábuas e as bordas recebem metal. O ajuste das UVs enquadra a madeira na face vista pelo jogador. |
| Pedestais e portal (2) | [seals.js](seals.js) desenha quatro insígnias e a espiral do portal em canvas. [portal.js](../portal.js) aplica a insígnia à frente e ao verso de cada pedestal. O índice identifica qual chave ele aceita. |

**Demonstração.** Comece no pórtico e observe a pedra sob luz lateral. Aproxime-se de uma porta, erga o escudo e mostre os veios na face interna. No pátio, contorne um pedestal para mostrar as duas faces. Use K para obter as chaves de teste, compare a cor e o símbolo com o inventário e revele a textura do portal.

As esferas emissivas e os inimigos importados já existiam no T2. O T3 dispensa novas texturas para esses objetos e acrescenta a correspondência individual entre chave e pedestal.
