# Complemento "Contratação direta" (da-10-1)

Pacote de estudo sobre dispensa e inexigibilidade de licitação (Lei 14.133/2021, arts. 72 a 76), feito a partir da aula 8 (10.1) do Estratégia, Prof. Herbert Almeida, pp. 3 a 76. Tudo é `"origem": "inédito Claude"`: nenhum item é questão de prova real.

## Conteúdo
- `mapa.json`: 55 nós (ids `da101cd-r1` a `r8.x`), cada um com citação literal e página da aula.
- `cartoes.json`: 212 cartões (4 por folha, 3 por raiz).
- `itens.json`: 162 itens C/E (79 C, 83 E), com `mecanismo` (taxonomia interna), `evidencia` literal, `ref` e `enunciado`.
- `divergencias.md`: divergências entre aula, Lei, kit atual `src/data/kits/da-10-1` e outros materiais. Nada foi resolvido em silêncio.
- `_revisao/`: revisão do mapa, 4 lotes da revisão cega e itens descartados.
- `_ferramentas/validar_contratacao_direta.py`: validador (citações palavra por palavra, campos, cobertura mínima de 5 por nó).

## Estado
- Validador: APROVADO, 0 erros, todos os nós com pelo menos 5 entre cartões e itens.
- Revisão cega (Sonnet, sem gabarito): 165 itens avaliados, o revisor discordou do gabarito em 4 (3 descartados, 1 mantido) e um quinto item foi descartado por ambiguidade; ficaram 161 dos 165. O item `r2.3-q4` entrou depois e não passou pela revisão cega.
- O complemento fica fora de `src/data/kits` (não é carregado pelo app). Os cartões e itens antigos em desacordo com a Lei foram sobrescritos em `src/data/kits/da-10-1` (ver "Resolução" em `divergencias.md`); os nós do mapa antigo também foram atualizados para a Lei, com o texto anterior em `originalAnterior`.
- Valores em reais: itens usam a base declarada no texto (Lei ou Decreto 12.807/2025), nunca misturadas. Nenhum item depende da ADI 6890 (prorrogação) nem do objeto exato do art. 75, XVI.
- O arquivo de páginas da aula é material de terceiros e não está no repositório.
