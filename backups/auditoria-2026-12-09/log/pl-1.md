# Auditoria 2026-12-09 · pl-1 (Procedimento e matérias legislativas, jurisprudência STF)

Arquivos alterados: `src/data/kits/pl/pl-1/itens.json` e `cartoes.json`. `mapa.json` não foi alterado. Backup intacto em `backups/auditoria-2026-12-09/pl/pl-1/`.
Nenhum item ou cartão foi apagado ou arquivado. Todo item ou cartão mexido leva `"revisadoAuditoria": "2026-12-09"`; os reescritos e os novos levam também `"origem": "auditoria 2026-12-09"`, `"revisaoCegaPendente": true` e `dificuldadeAutor`. Nos reescritos, a origem antiga ficou em `origemAnterior` e o nó antigo em `reescritoDe`; o `gabaritoDiscriminador` antigo (julgamento cego do texto anterior) foi retirado.

## Fontes conferidas (só oficiais)
- CF, arts. 61, § 1º, II, a, c, e; 62, § 6º; 63; 166, §§ 3º e 4º: texto compilado em planalto.gov.br.
- Tema 917 (ARE 878.911): tese e ementa transcritas em decisão do STF publicada no DJe 154/2022 (portal.stf.jus.br). A página do tema no portal devolveu 403.
- Tema 1.120 (RE 1.297.884): tese transcrita em notícia oficial do STF de 9/11/2021 (portal.stf.jus.br). A página do tema devolveu 403.
- ADI 5.127: ementa transcrita em decisão do STF publicada em stf.jus.br (MS 34.530) e no índice de jurisprudência do STF; preservação das leis anteriores, por notícia oficial do STF.
- MS 27.931: notícia oficial do STF sobre o julgamento de mérito (noticias.stf.jus.br).
- MS 32.033: ementa completa em jurisprudencia.stf.jus.br (red. p/ acórdão Min. Teori Zavascki, j. 20/6/2013) e Informativo STF 710.
- Sanção e vício de iniciativa: publicação temática “Controle de Constitucionalidade” do STF e Informativo STF 566 (AI 348.800/SP), que dão a Súmula 5 por insubsistente.

## 1. Repetições
- Grupo q04/q05/q09/q13 (autogoverno e separação dos Poderes): mantido **q05** (C, nó r7.1). q04, q09 e q13 reescritos para pontos novos.
- Grupo q07/q08/q10/q11 (esvaziamento da iniciativa, vício formal e material): mantido **q11** (E, nó r7.2, difícil). q07, q08 e q10 reescritos para pontos novos.

## 2. Itens reescritos (id mantido, ponto novo)
| Item | Antes (nó, gabarito) | Agora: ponto, nó, gabarito, mecanismo, dificuldade do autor |
|---|---|---|
| pl-1-q04 | r7.1.1, E | MS 32.033: legitimidade só do parlamentar para MS contra a tramitação (PEC contra cláusula pétrea); r7.1.2; E; F3; 1 |
| pl-1-q09 | r7.1, E | Art. 63, I: emenda não aumenta despesa em projeto de iniciativa exclusiva do Presidente, com ou sem pertinência temática; r8.2; E; F2; 1 |
| pl-1-q13 | r7.2, C | ADI 5.127: matéria estranha em lei de conversão de MP viola o princípio democrático e o devido processo legislativo; r8.1; C; V1; 1 |
| pl-1-q07 | r6.2, E | Sanção não convalida vício de iniciativa (Súmula 5 superada); r5.3; E; F8; 1 |
| pl-1-q08 | r7.2.1, C | Tema 917: lei parlamentar que cria despesa sem tratar de estrutura, atribuição de órgãos ou regime de servidores (caso das câmeras em escolas); r5.3; C; V1; 3 |
| pl-1-q10 | r6.2, C | Tema 1.120: interpretação de norma meramente regimental é interna corporis, salvo ofensa a norma constitucional do processo legislativo; r5.1; C; V1; 2 |

## 3. Item novo
- **pl-1-q24** (C, V3, dificuldade 3): MS 27.931, sobrestamento do art. 62, § 6º, alcança só projetos de lei ordinária sobre matéria passível de MP; PEC e PLP podem ser votados. Nó r5 (ramo “Processo legislativo e competência”).

## 4. Enunciados longos (i25 e i29, vindos do jur-2)
- `KIT-ARR-JUR-2-...-i25` e `...-i29`: enunciado reestruturado em três parágrafos (contexto / comando / assertiva). Assertivas mantidas, com 34 e 33 palavras. Contextos enxugados (i25 sem a frase repetida da ADI; i29 sem a alegação de seletividade, que o item não cobra). Gabarito, mecanismo e dificuldade mantidos.

## 5. Cartões novos
- `pl-1-c56` a `pl-1-c62`, um por ponto novo, nos mesmos nós dos itens: c56 (r7.1.2, MS 32.033), c57 (r8.2, art. 63), c58 (r8.1, ADI 5.127), c59 (r5.3, sanção), c60 (r5.3, Tema 917), c61 (r5.1, Tema 1.120), c62 (r5, MS 27.931). Todos com `revisaoCegaPendente: true`.

## 6. Nós do mapa usados para os pontos novos
O mapa não tem nó próprio para medidas provisórias, art. 63, sanção, Tema 917, Tema 1.120 nem MS de parlamentar. Os itens foram pendurados no nó mais próximo, sem alterar o mapa:
- ADI 5.127 → r8.1 “Relação com o projeto” (pertinência temática); art. 63 → r8.2 “Efeito sobre a despesa”.
- Sanção e Tema 917 → r5.3 “Iniciativa reservada vale para emenda estadual”; Tema 1.120 → r5.1 “Ritmo da votação é interna corporis”; MS 27.931 → r5 (ramo).
- MS 32.033 → r7.1.2 “Limite material à reforma”.

## 7. Validação
- Os três JSON abrem sem erro. Ids únicos (26 itens, 36 cartões). Todo `no` existe no `mapa.json`.
- 26 itens, nenhum arquivado: **13 C / 13 E**.
- Assertivas dos itens mexidos: 30 a 34 palavras.
- `node scripts/check-kit-dificuldade.mjs pl-1`: **FORA**, 6/16/4 (meta 13/9/4). Antes: 4/18/3 (meta 13/8/4). Difíceis na meta; faltam 7 fáceis e sobram 7 médios. Nenhum nível foi mudado só para fechar a conta.

## Pendências
- Revisão cega (Sonnet) dos 7 itens reescritos/novos (q04, q07, q08, q09, q10, q13, q24) e dos 7 cartões novos.
- Dificuldade: só fecha com itens fáceis novos ou com a revisão cega dos médios antigos (vários itens GPT classificados 2 cobram regra direta, p. ex. q15, q18).
- Distribuição: o nó r6.2 ficou sem item próprio (q07 e q10 saíram dele; os filhos r6.2.1 e r6.2.2 têm itens). Já estavam sem item: r4.1, r5.2 e os ramos r4 a r9 (nenhum item direto no ramo).
- Comentários dos itens mantidos do Informativo 1238 (q01 a q23 restantes) ainda citam o recorte do informativo, não o inteiro teor da ADI 7.751 e das ADIs 6.329/6.364; i25 e i29 citam resumo secundário (“conferir inteiro teor”).
- Assertivas abaixo de 25 palavras, fora do escopo desta rodada: q06 e q19 (24 palavras).
- Mapa sem nó para medidas provisórias, despesa em emenda e MS de parlamentar: se o kit crescer nesses pontos, vale criar nós próprios.
