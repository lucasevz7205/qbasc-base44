# Retirada de lg-4, lg-5 e da-10-1 da central de kits (09/12/2026)

Pedido do Lucas (09/12 18:50Z): "LG 4 e 5 foram feitos já. DA 10-1 também. pode retira-los da central."

## O que mudou
- `src/lib/kits/central-kits.js`: novo `KITS_RETIRADOS_DA_CENTRAL = {lg-4, lg-5, da-10-1}`; o loader pula esses capítulos.
  Os arquivos dos kits continuam em `src/data/kits` (nada apagado). Para trazer um de volta, tirar o id da lista.
- Nada no banco foi alterado. Do da-10-1 seguem gravados no Base44: 101 questões (`questoes`), o mapa (`revisao` da-10-1), 90 respostas e o item do planejamento.
  Sem avaliações de cartão (`cartoes_aval`) para lg-4, lg-5 ou da-10-1; sem respostas para lg-4 e lg-5.
- Saem do app: mapa, cartões e itens desses três kits que só existiam nos arquivos (inclui os 12 itens e 10 cartões novos do da-10-1 da auditoria).
- Os subkits lg-4-1, lg-4-2, lg-5-1, lg-5-2 e lg-5-3 continuam.

## Testes (cópias antes em *.antes)
- central-kits.test.mjs: o teste do da-10-1 completo virou "lg-4, lg-5 e da-10-1 saem da central e o que está gravado no banco continua".
- central-kits-build.test.mjs: passa a usar o da-8-1.
- map-keywords.test.mjs: tira lg-4 e lg-5 da lista de mapas de hoje.
- flashcard-methodology.test.mjs: módulo injetado usa da-10-2 no lugar de da-10-1.
- Resultado: 873 testes, 869 passam, as mesmas 4 falhas da base (008fb89). `npm run build` ok.

Checkpoint antes: 6b19a35ecfea318ebfcf21c7 (commit 008fb89).
