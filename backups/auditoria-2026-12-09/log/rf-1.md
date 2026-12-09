# Auditoria 2026-12-09 — kit rf-1

Arquivos alterados: `src/data/kits/rf/rf-1/cartoes.json`, `src/data/kits/rf/rf-1/itens.json`. Mapa sem alteração. Backup intacto em `backups/auditoria-2026-12-09/rf/rf-1/`.

## Cartões: respostas encurtadas (até 12 palavras)
Os 24 cartões ativos com resposta acima de 12 palavras passaram a ter só o fato-chave na `resposta`; o restante foi para o campo `explicacao` (novo nesses cartões). Todos receberam `"revisadoAuditoria": "2026-12-09"`.
rf-1-c02, c03-a, c03-b, c04-b, c05, c06-a, c06-b, c07, c08, c09-b, c10-a, c10-b, c11, c12, c13-a, c14-a, c14-b, c15-a, c15-b, c18-a, c19-a, c19-b, c20-a, c20-b.
Perguntas mantidas (nenhuma continha a resposta).

## Fato datado (Whisper large-v3 desde 2026 + Escriba)
- rf-1-c18-b: pergunta reescrita para "Segundo o material de 2026, que modelo de ASR o Derep usa no sistema Escriba?"; resposta "Whisper large-v3 via API, com revisão humana obrigatória."; explicação marca o dado como datado (Etapa 01, 2026; início com Azure em 2023).
- rf-1-q17: assertiva reescrita (34 palavras), com a prática da Câmara atribuída "ao material de 2026"; evidência, vacina, comentário e trecho decisivo ajustados. Gabarito C mantido.

## Arquivados
Nenhum.

## Validação
JSON válido nos três arquivos; ids únicos; 30 cartões ativos, todos com resposta ≤ 12 palavras; 20 itens ativos (11 C / 9 E, inalterado).

## Pendências (fora do escopo pedido)
- Regra 3-2-1 de dificuldade já estava fora antes da auditoria: 3/16/1 (meta 10/7/3).
- O app (src/lib/qb-real-model.js) mostra no verso do cartão só `resposta`; `explicacao` fica gravada, mas hoje não aparece no flashcard.
