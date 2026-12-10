# Marcação de prime e palavras-chave dos mapas (estado em 10/12/2026)

Cada arquivo `<id>.json` aqui é a marcação de um mapa: `{topico, versao, nos: {"<caminho>": {t, prime, chaves[]}}}`.
O caminho segue o mapa central do kit (`0`, `0.0`, `0.0.1`...). Prime e chaves são trechos exatos da síntese do nó.
Para ligar um arquivo novo: importar em `src/lib/map-keywords.js`, pôr na lista OVERLAYS, e acrescentar o tópico em `tests/map-keywords.test.mjs` (registro do edital e lista do laço).

## Já marcados (só prévia até ordem de publicar)
CP 10, DA 8.3, DA 10.1, LG 4 a 13 (com subtópicos), CP 6, CP 5, LG 3.3, LG 3.8, CP 1, LG 3.4, RF 1.3, RF 1.4, DA 8.1, CP 3, PL 2.1, CP 4, CP 9, DA 8.2, LG 3.6, RF 1.5, RF 1.6, TI 5.2, TI 5.3, CP 11, RF 4.1, RF 4.2, RF 4.3, DA 2.1, DA 2.2, RF 1.2 (RF 1.2 pelo arquivo `rf-1-2.kit.json`, com os 25 nós do kit; o `rf-1-2.json` atende ao mapa salvo no Controle).

## Faltam (27 kits centrais, cerca de 1.350 nós)
Ordem: seguir a coleção `planejamento` do app, do dia mais próximo ao mais distante (não a planilha).
cp-0, cp-2, cp-7, cp-8, da-1-1, dc-3, dc-4, dc-6, jur-2, lg-2, lg-3-1, lg-3-2, lg-3-5, lg-3-7, li-1, lp-1 (194 nós), lp-2, pl-1, pl-3-1, rf-1, rf-1-1, rf-1-7, rf-3, ti-1-1, ti-1-3, ti-1-4, ti-6.

## Mapas que não estão nos kits centrais
- Mapas importados do banco (ClaudeDocument, coleção `revisao`, kind `markdown-map`), como PL 1.2: `importResult` em `src/lib/map-import.js` não chama `mapKeywords`, então uma marcação aqui não aparece neles. Precisa de mudança de código antes de marcar.
- Mapas do banco com campo `mapa` usam o mesmo caminho dos kits e já funcionam com estes arquivos.
- Sem mapa nenhum encontrado em 14–17/12: TI 8.3, TI 2, DA 2.2, DA 3.1–3.3, DA 5.2, TI 4, LP 6.3, DA 10.2, DA 4.3, DA 4.4, DA 9.2, TI 4.1, TI 5, RF 2.1, RF 2.2, RF 2.5, LI 2, LI 3, DA 6.1–6.3, DA 9.3, DA 9.4, DA 10.4, PL 1.1. RF 4 também não tem mapa.
