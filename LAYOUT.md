# Layout

O layout vive em `web/src/theme/estilo.css` (CSS puro, sem utilitários).

## Régua

| Nome | Largura | Observação |
|---|---|---|
| celular pequeno | ≤ 520 px | cartas do álbum em 2 colunas |
| celular / tablet | ≤ 900 px | barra de abas embaixo, navegação de cima enxuta, tudo em 1 coluna |
| computador | > 900 px | layout completo |

- Contêiner: `.wrap` = `min(1160px, 100% - 40px)`, centralizado.
- Espaço entre cartões: 16 px (10 px nas cartas em ≤ 520).
- Nada pode vazar na largura: conferir em 390 px e 320 px antes de entregar.

## Por tela

| Tela | Seção | > 900 | ≤ 900 | ≤ 520 |
|---|---|---|---|---|
| Início | Topo (texto + 3 cartas) | centralizado | centralizado, cartas mais juntas | igual |
| Início | Carta que gira | 2 colunas (texto, carta) | 1 coluna (carta em cima, texto embaixo) | igual |
| Início | Bento | grade de 6 colunas (câmera 4, álbum 2, raridade e garagem 3 cada) | 1 coluna | 1 coluna |
| Início | Tabela de raridade | 3 colunas (nível, na rua, exemplos) | 1 coluna por linha | igual |
| Início | Fatos | 3 colunas | 1 coluna | igual |
| Câmera | Vídeo + coluna lateral | `1fr 340px` | 1 coluna (resultado embaixo do vídeo) | igual |
| Álbuns | Marcas | `auto-fill, minmax(260px, 1fr)` | igual | igual |
| Álbum | Cartas | `auto-fill, minmax(200px, 1fr)` | igual | 2 colunas |
| Garagem | Cartas por marca | igual ao Álbum | igual | 2 colunas |
