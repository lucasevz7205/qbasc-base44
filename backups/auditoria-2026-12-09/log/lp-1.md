# Auditoria 2026-12-09 · lp-1 (Compreensão e interpretação de textos de gêneros variados)

Arquivos criados: `src/data/kits/lp/lp-1/mapa.json` e `cartoes.json`. Arquivos alterados: `itens.json` e `LEIA-ME.md`. `mapa.md` e `cartoes.md` não foram alterados (ficam como fonte). Backup intacto em `backups/auditoria-2026-12-09/lp/lp-1/`.
Nenhum item ou cartão foi apagado ou arquivado. Todo item ou cartão mexido leva `"revisadoAuditoria": "2026-12-09"`; os reescritos e os novos levam também `"origem": "auditoria 2026-12-09"`, `"dificuldadeAutor"` e `"revisaoCegaPendente": true`.

## 1. Kit não carregava no app (mapa e cartões só em .md)
- O loader `src/lib/kits/central-kits.js` só lê `mapa.json`, `cartoes.json` e `itens.json` (glob `../../data/kits/**/{mapa,cartoes,itens}.json`). Antes desta rodada, o lp-1 entrava no app só com os 20 itens, sem mapa e sem cartões. Não foi preciso mudar código.
- **Mapa antes:** só `mapa.md` (raiz, 8 ramos, 186 nós abaixo dos ramos, divergências D1 a D12, lista "fora das fontes primárias"). **Mapa depois:** `mapa.json` no esquema de `cp/cp-1/mapa.json` e `lp/lp-2/mapa.json`: `topico` "lp-1", `materia` "lp", `centro`, `ramos` (cada nó com `id`, `t`, `n` quando o .md trazia complemento, `x.e`, `x.src`, `x.nota` para as marcações [análise], `x.trap` nos nós que citam uma divergência D1–D12, `f` para os filhos; ramos com `cor` 1–8), `ligacoes` (vazio), `fontesCentral`. Campos extras, que o app não lê: `raiz` (x e fonte da raiz do .md), `divergencias` (D1–D12 com os nós afetados), `foraDasFontes`, `origemFormato`.
- Ids: `kit-arr-lp-1-compreensao-e-interpretacao-de-textos-2026-11-20-r` + numeração do .md (R1 → `r1`, 1.4.2 → `r1.4.2`, grupo 3.1.E → `r3.1.E`), no padrão dos ids do lp-2.
- Contagem: 8 ramos + 186 descendentes = 194 nós no JSON (195 com a raiz, que vira `centro`), todos com id único.
- **Cartões:** os 237 cartões de `cartoes.md` viraram `cartoes.json` (`lp-1-c001` a `lp-1-c237`, na ordem do .md), com `id`, `no` (id do nó no mapa.json), `tema` (ramo), `pergunta`, `resposta` (lista), `fonte` (referência que estava entre parênteses na resposta), `nota` (linha `Obs.:`), `origemFormato: "cartoes.md"`. Todos os `no` existem no mapa.
- Ajustes de conteúdo na conversão (com `revisadoAuditoria`):
  - Respostas com mais de 12 palavras encurtadas, resto em `explicacao`: c007 (ressalva da AULA 11, p. 40, foi para a explicação e para a fonte), c044 (três formulações viraram lista de três itens curtos), c123, c202.
  - Fonte preenchida onde a referência estava só na pergunta ou no Obs.: c052 (AULA 11, p. 73, l. 6056–6059); c085–c088 e c132–c134 recebem "mapa.md (agrupamento do mapa, sem fonte própria)".
- Leitura conferida com script node que importa `loadCentralKits` e passa os três JSON do lp-1: 1 revisão `lp-1.mapa`, 194 nós, 237 cartões (o normalizador de frente não alterou nenhuma pergunta), 28 questões.

## 2. Itens reescritos (sem referência a página e linha no enunciado)
Todos em três parágrafos (contexto com texto-base / comando / assertiva), gabarito mantido, `origemAnterior: "inédito Claude"`, texto anterior guardado em `versaoAnterior`, `dificuldadeAnterior` registrada, `trecho_decisivo_item` antigo retirado (lp1-17 tinha um). Nenhum tinha `gabaritoDiscriminador`.
- **lp1-05** (E, d1): contexto com as definições de tipo e gênero; assertiva inverte tipo × gênero (romance, fábula, conto e crônica como "tipos"). Sem citação de página.
- **lp1-14** (E, d2): trecho descritivo curto elaborado para o item ("era", "filtravam", "havia", "pareciam"); assertiva diz pretérito perfeito.
- **lp1-15** (C, d1): enunciados "A água ferve a 100 graus. A Terra gira em torno do Sol." no próprio item; presente do indicativo = verdades universais.
- **lp1-17** (C, d2): era ambíguo (o exemplo da aula, do golfinho, concluía sobre um caso particular, e o item o chamava de generalização). Trocado por exemplo elaborado para o item (três reuniões com atraso → "sempre começam com atraso"), que é generalização a partir de casos.
- **lp1-18** (E, d2): diálogo telefônico curto no enunciado; assertiva restringe a função fática a "estabelecer" o contato.

## 3. Itens novos com textos reais (lp1-21 a lp1-28)
Cada item tem `textoBase` (gênero, autoria, data, URL, forma de uso).
- Notícia (citação breve com fonte: Radioagência Nacional/Agência Brasil, 19/6/2026, "Ministro celebra queda do analfabetismo no país e fala em erradicação"; usados só os parágrafos de dados do IBGE):
  - lp1-21 (C, d3, nó 1.3.1): inferência de que a meta do PNE (menos de 5% até 2024) não foi alcançada no prazo, pela concessiva "Apesar do avanço" e pelas datas.
  - lp1-22 (E, d1, nó 8.6.1): troca da função referencial pela emotiva.
- Crônica (domínio público: Machado de Assis, "O nascimento da crônica", Ilustração Brasileira, 1/11/1877; texto do Portal da Crônica Brasileira):
  - lp1-23 (C, d3, nó 4.5): "Não posso dizer positivamente" e "há toda a probabilidade de crer" como modalização.
  - lp1-24 (E, d1, nó 2.2.5): afirma relato impessoal, mas o trecho está em primeira pessoa.
- Artigo de opinião (domínio público: Machado de Assis, "O jornal e o livro", Correio Mercantil, 10 e 12/1/1859; transcrição de sanderlei.com.br; a frase "Admitido o aniquilamento [...] Seria loucura admiti-lo" e a data conferidas em SciELO, revista Linguagens/FURB e repositório da UFMG):
  - lp1-25 (E, d3, nó 1.5.6): afirma aniquilamento total, contra a ressalva explícita do autor.
  - lp1-26 (C, d1, nó 6.4): predomínio do dissertativo argumentativo (tese + "porque" + "Ora").
- Texto técnico-normativo (LC 95/1998, art. 11, conferido em planalto.gov.br):
  - lp1-27 (E, d3, nó 5.2.2): nega a injunção por falta de imperativo; o trecho usa infinitivo impessoal e lei é gênero injuntivo.
  - lp1-28 (C, d1, nó 7.1.2): "salvo quando" introduz exceção (palavra denotativa de exclusão).
- Assertivas dos 13 itens mexidos: 25 a 32 palavras.

## 4. Campo `no` nos itens antigos
- Os 20 itens não tinham `no`. Os 15 não reescritos receberam `no` e `revisadoAuditoria` (texto, gabarito e dificuldade intactos): 01→1.2, 02→1.3.2, 03→1.3.4, 04→2.2.3, 06→2.3, 07→6.3.1, 08→6.2, 09→6.5, 10→3.2.1, 11→3.2.2, 12→3.1.7, 13→5.1.5, 16→7.1.3, 19→8.5.1, 20→4.5.4. Os reescritos: 05→2.2.2, 14→5.1.2, 15→6.1.1, 17→7.3.3, 18→8.4.

## 5. LEIA-ME
- A linha que citava `itens.md` (arquivo que não existe) foi trocada por nota dizendo que o kit não tem `itens.md` e que as anotações estão no `itens.json`. Acrescentada a linha sobre `mapa.json` e `cartoes.json` e a contagem de itens após a auditoria.

## 6. Validação
- Os três JSON abrem sem erro. Ids únicos (194 nós, 237 cartões, 28 itens). Todo `no` de item e de cartão existe no `mapa.json`.
- 28 itens, todos ativos: 14 C / 14 E. Nenhuma resposta de cartão passa de 12 palavras.
- `check-kit-dificuldade lp-1`: **OK**, 14/10/4 (meta 14/9/5). Antes: 20 itens, 10/10/0 (meta 10/7/3), fora da regra. Nenhum nível foi mudado para fechar a conta; os reescritos mantiveram o nível anterior, e os novos foram escritos nos níveis que faltavam (4 fáceis, 4 difíceis). `dificuldade` = nível do autor até a revisão cega.
- Todos os nós de nível 3 em diante têm ao menos um cartão.

## Pendências
- Revisão cega (Sonnet) dos 13 itens marcados `revisaoCegaPendente` (lp1-05, 14, 15, 17, 18 e lp1-21 a 28).
- Os 15 itens antigos não reescritos continuam em parágrafo único, e vários têm assertiva acima de 35 palavras (lp1-01, 07, 08, 09, 10, 11, 12, 19, 20); fora do escopo desta rodada.
- Distribuição de itens por nó: 158 nós de nível 3 em diante seguem sem item próprio (a exceção de 30/11 cobre só as folhas do nível mais baixo, que já têm cartão).
- Cartões-meta sobre a estrutura do mapa: os 40 cartões "No ramo Rx, qual subramo..." e os 7 cartões "Como se chama, no mapa, o grupo..." (c085–c088, c132–c134) perguntam pelo nome do nó, e vários entregam a resposta na pergunta (ex.: c040, c065, c068, c089, c136, c211). Convertidos sem mudança; precisam ser reescritos ou arquivados por decisão do Lucas.
- Cartões ainda sem revisão de citação: os 107 novos citados no LEIA-ME (só os 130 originais foram revisados na geração).
- No artigo "O jornal e o livro", as frases "Depois, o espírito humano tem necessidade de discussão [...] como o jornal" foram conferidas só na transcrição de sanderlei.com.br; convém conferir numa edição crítica.
