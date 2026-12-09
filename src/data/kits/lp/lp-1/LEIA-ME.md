# Kit LP-1 · 1 Compreensão e interpretação de textos de gêneros variados (LP · Câmara · ARR)

Gerado em 20/11/2026. Fontes: aula 11 (teoria pp. 3 a 89) e Nivelamento 1.18 (l. 9348 a 9719), ambas em `material/texto/Língua Portuguesa/`. Não usei o NotebookLM, o arquivo de Downloads nem o kit arquivado em `kits/lp-1-v1-descartado`.

## Arquivos
- `mapa.json` e `cartoes.json`: versões que o app carrega (o loader `src/lib/kits/central-kits.js` só lê `mapa.json`, `cartoes.json` e `itens.json`). Convertidas de `mapa.md` e `cartoes.md` na auditoria de 09/12/2026, com os mesmos nós e os mesmos 237 cartões; os `.md` ficam como fonte.
- `mapa.md`: mapa mental, 8 ramos e 195 nós, com explicação `x` e fonte em cada nó. Aprovado na revisão final (9 pontos de precisão, nenhum bloqueante).
- `cartoes.md`: 237 cartões de evocação, cada um com a linha `Nó:` apontando para o nó de origem. Todos os nós de nível 3 em diante têm pelo menos um cartão; os ramos R1 a R8 têm um cartão por subramo direto (40 no total).
- `itens.json`: na geração, 20 itens C/E (10 C, 10 E), todos marcados como inéditos ("inédito Claude"), com mecanismo, evidência e vacina. Formato igual ao de `dc-8-2/itens.json`. Após a auditoria de 09/12/2026: 28 itens (14 C, 14 E); ver `backups/auditoria-2026-12-09/log/lp-1.md`.
- Não há `itens.md` neste kit: a versão anotada citada na geração não foi gravada. As anotações de cada item (comentário, evidência, vacina, referência) estão no próprio `itens.json`.
- `LEIA-ME.md`: este arquivo.

## Pendências
1. **Regra de cartões por nível** (20/11/2026): aplicada na geração. Pendente de decisão: a regra foi lida como "um cartão por subramo direto" nos ramos. Se a intenção for somar os descendentes, a contagem dos ramos muda. Cartões novos ainda não passaram por revisão de citação (só os 130 originais foram revisados).
2. **Divergências do material** (D1 a D12 no `mapa.md`): ficam sem resolução de propósito, e não devem ser resolvidas em silêncio.
3. **Item 2 e 3**: os exemplos "parou de" e "finalmente" foram conferidos em NIVEL l. 9439–9441 e 9457–9459, e batem com os comentários.

## Não gravado no Controle
Pela regra de 17/11/2026, o kit não foi gravado no Controle de Estudo antigo. A importação é feita no QB Ascensão, no repositório `CD - ARR\qbasc-base44`.
