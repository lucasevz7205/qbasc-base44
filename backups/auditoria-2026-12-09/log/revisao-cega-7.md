# Revisão cega 7 — 2026-12-09

Kits: dc-6 (7 itens pendentes), lp-1 (13), cp-11 (15). Método: SKILL kit-de-estudo, passo 6. O julgamento usou só o enunciado (contexto, comando, assertiva) e o texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima. O julgamento cego (gabarito, nível, mecanismo) foi gravado em arquivo antes da comparação com o registro do autor.

Ressalva de método: ao procurar a tabela de mecanismos F/V no repositório, um grep devolveu por acaso linhas de log/dc-6.md com o mecanismo do autor de i42 a i46. Isso aconteceu depois de decididos o gabarito e o nível desses itens, mas antes de gravado o mecanismo cego. Em i45 o mecanismo cego ficou diferente do autor (F5 × F3); nos outros quatro coincidiu.

Conferências fora do mapa: tese do HC 232.627 / Inq 4.787 (2025) em acórdãos publicados no DJe do STF (digital.stf.jus.br); Lei 426/1896, art. 8º (normas.leg.br); Decreto 200-A/1890, arts. 4º, 58 e 69 (planalto.gov.br); urna eletrônica de 1996 (página Informatização do voto do TSE); taxa de analfabetismo de 2025 (Agência de Notícias do IBGE). CF/88, arts. 14, 53 a 56, e EC 25/1985: conhecimento do texto, sem nova consulta.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs} e `revisaoCegaPendente: false`. O nível cego foi para `dificuldade`, o do autor ficou em `dificuldadeAutor`, e `dificuldadeOrigem` marca a revisão. Em cp-11, que já usa esses campos, também `gabarito_cego`, `mecanismo_cego`, `concorda_gabarito`, `concorda_mecanismo` e `status_revisao: "ok"`; dc-6 e lp-1 não os usam, e eles não foram criados. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/<matéria>/<kit>/itens.pre-revisao-cega-7.json`. Todas as assertivas têm 25 a 35 palavras e os enunciados estão em três parágrafos.

Critério de nível 3: caso que exige aplicação não trivial ou combinação de regras. Caso que se resolve com uma única regra ou distinção ficou em 2.

## Resultado

- Divergências de gabarito: nenhuma (35/35 concordam). Nenhum item recebeu statusConfronto.
- Divergências só de mecanismo (anotadas): dc-6-i45 (cego F5 × autor F3); lp1-14 (cego F4 × autor F3); cp-11-q05 (cego F4 × autor F3); cp-11-q13 (cego F4 × autor F3).
- Divergências de dificuldade: 17 itens (dc-6-i43 1→2; dc-6-i44 1→2; dc-6-i45 1→2; dc-6-i48 1→2; lp1-05 1→2; lp1-21 3→2; lp1-23 3→2; lp1-24 1→2; lp1-25 3→2; lp1-26 1→2; cp-e05-q18 3→2; cp-11-q01 1→2; cp-11-q02 1→2; cp-11-q03 3→2; cp-11-q05 3→2; cp-11-q09 3→2; cp-11-q11 3→2). Nos rebaixamentos de 3 para 2, o caso se resolve com uma distinção só; nas subidas de 1 para 2, o item depende de marco, quórum, idade ou aplicação ao texto.
- Itens ambíguos: nenhum. lp1-17, antes marcado como ambíguo, ficou sem ambiguidade (generalização com "sempre" a partir de três casos). cp-e05-q18 reescrito também ficou claro.
- Itens datados: dc-6-i42 (jurisprudência de 2025 sobre o foro; acompanhar embargos e novas balizas, já citadas no nó r4.2 como HC 232.627 ED de 2026); lp1-21 e lp1-22 (notícia de 19/6/2026 com dados da Pnad 2025; o texto-base está no enunciado, então o gabarito não muda com novos dados).
- Observação de fonte (não afeta item): o nó r10.4 de cp-11 e a página do TSE falam em "todo o estado do Rio de Janeiro" e em 57 cidades, o que não fecha; o TRE-PR descreve as 57 cidades como as 26 capitais e os municípios acima de 200 mil eleitores. cp-11-q14 não depende desse ponto.
- Regra 3-2-1 (`node scripts/check-kit-dificuldade.mjs dc-6 lp-1 cp-11`): dc-6 8/26/14 (meta 24/16/8), lp-1 11/16/1 (meta 14/9/5), cp-11 19/22/2 (meta 22/14/7). Os três FORA, e antes desta revisão também estavam (dc-6 12/22/14; lp-1 14/10/4; cp-11 21/15/7). Pela SKILL, o reequilíbrio exige itens novos do autor no nível que falta, não reclassificação.
- C/E sem mudança: dc-6 24/24, lp-1 14/14, cp-11 22/21.

## dc-6

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| dc-6-i42 | C | 1 | C | 1 | Reproduz a tese do STF de 2025 (HC 232.627 / Inq 4.787 AgR-QO): foro do crime funcional subsiste após a saída, ainda que a investigação comece depois. Tese conferida em acórdãos publicados no DJe do STF. Datado: jurisprudência de 2025. |
| dc-6-i43 | E | 1 | E | 2 | Foro no STF desde a expedição do diploma, não desde a posse (art. 53, § 1º). Dificuldade cega 2 × autor 1. |
| dc-6-i44 | C | 1 | C | 2 | Licença de saúde de 150 dias supera 120 dias: convoca-se o suplente (art. 56, § 1º). Caso de aplicação direta. Dificuldade cega 2 × autor 1. |
| dc-6-i45 | E | 1 | E | 2 | As imunidades subsistem no estado de sítio; só podem ser suspensas por voto de dois terços da Casa, para atos fora do recinto e incompatíveis com a medida (art. 53, § 8º). Mecanismo cego F5 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 1. |
| dc-6-i46 | C | 1 | C | 1 | Art. 55, II e IV, quase literal. |
| dc-6-i47 | E | 1 | E | 1 | Só flagrante de crime inafiançável (art. 53, § 2º); o item estende ao afiançável. |
| dc-6-i48 | C | 1 | C | 2 | Art. 54, II, a, literal; exige distinguir o marco da posse (II) do diploma (I). Dificuldade cega 2 × autor 1. |

## lp-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| lp1-05 | E | 1 | E | 2 | Inverte tipo e gênero: narração é o tipo; romance, fábula, conto e crônica são gêneros. Dificuldade cega 2 × autor 1. |
| lp1-14 | E | 2 | E | 2 | As formas estão no pretérito imperfeito, não no perfeito; o imperfeito é o tempo típico da descrição (ação continuada). Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). |
| lp1-15 | C | 1 | C | 1 | Presente do indicativo como verdade universal na dissertação. |
| lp1-17 | C | 2 | C | 2 | Casos particulares → generalização ('sempre'); conclusão provável, não necessária. Sem a ambiguidade da versão antiga. |
| lp1-18 | E | 2 | E | 2 | A função fática visa a testar, estabelecer, manter ou encerrar a comunicação; o item a restringe a estabelecer o contato. |
| lp1-21 | C | 3 | C | 2 | Primeira vez abaixo de 5% em 2025, meta até 2024 e 'Apesar do avanço' sustentam a inferência. Dados conferidos na Agência de Notícias do IBGE (4,9% em 2025). Texto jornalístico datado (2026). Dificuldade cega 2 × autor 3. |
| lp1-22 | E | 1 | E | 1 | Notícia objetiva em 3ª pessoa: função referencial, não emotiva. Texto jornalístico datado (2026). |
| lp1-23 | C | 3 | C | 2 | 'Não posso dizer positivamente' e 'há toda a probabilidade de crer' modalizam a afirmação como hipótese. Dificuldade cega 2 × autor 3. |
| lp1-24 | E | 1 | E | 2 | Definição de crônica correta, mas o trecho usa a primeira pessoa ('Não posso dizer'). Dificuldade cega 2 × autor 1. |
| lp1-25 | E | 3 | E | 2 | O autor afirma que o aniquilamento 'não pode ser total'; o item diz 'completamente'. Dificuldade cega 2 × autor 3. |
| lp1-26 | C | 1 | C | 2 | Tese (superioridade do jornal) sustentada por justificativas com 'porque' e 'Ora'. Dificuldade cega 2 × autor 1. |
| lp1-27 | E | 3 | E | 3 | O texto normativo é injuntivo mesmo com infinitivo impessoal (estratégia de neutralidade); o item exige imperativo e 2ª pessoa. |
| lp1-28 | C | 1 | C | 1 | 'salvo quando' introduz exceção à regra do sentido comum. |

## cp-11

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| cp-e05-q18 | E | 3 | E | 2 | Lei dos Círculos: maioria absoluta; com 42% haveria nova votação entre os mais votados. Dificuldade cega 2 × autor 3. |
| cp-11-q01 | E | 1 | E | 2 | CF/1891, art. 70: maiores de 21 anos, não de 18; a lista de excluídos está certa. Dificuldade cega 2 × autor 1. |
| cp-11-q02 | E | 1 | E | 2 | O fim do voto censitário não incluiu os analfabetos, que seguiram excluídos (art. 70, § 1º, 2º). Dificuldade cega 2 × autor 1. |
| cp-11-q03 | C | 3 | C | 2 | Sem renda mínima na República; mulheres fora do eleitorado em 1910. Duas regras simples. Dificuldade cega 2 × autor 3. |
| cp-11-q04 | C | 3 | C | 3 | Decreto 200-A/1890 incluiu os qualificados pela Lei Saraiva; analfabeto seguiu excluído. Combina legislação do Império e da República. Conferido: Decreto 200-A/1890, arts. 4º, 58 e 69 (planalto.gov.br). |
| cp-11-q05 | E | 3 | E | 2 | Pela Lei 426/1896, a mesa não podia recusar o voto a descoberto; a segunda parte (voto secreto não abolido) está certa. Conferido: Lei 426/1896, art. 8º (normas.leg.br). Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| cp-11-q06 | C | 1 | C | 1 | Definição de voto de cabresto. |
| cp-11-q07 | C | 1 | C | 1 | EC 25/1985, art. 74: sufrágio universal e voto direto e secreto, em todo o País. |
| cp-11-q08 | E | 1 | E | 1 | Facultativo para maiores de 70, não de 60 (art. 14, § 1º, II, b). |
| cp-11-q09 | C | 3 | C | 2 | Lei 5.682/1971, art. 2º (direito público interno); Lei 9.096/1995, art. 1º (direito privado) e art. 63 (revogação). Dificuldade cega 2 × autor 3. |
| cp-11-q10 | E | 1 | E | 1 | Em 1996 a urna alcançou cerca de um terço do eleitorado; 100% só em 2000. |
| cp-11-q11 | E | 3 | E | 2 | EC 25 deu voto ao analfabeto, não elegibilidade (art. 150). Dificuldade cega 2 × autor 3. |
| cp-11-q12 | C | 3 | C | 3 | Três hipóteses do art. 14, § 1º, II (16-17 anos, analfabeto, maior de 70) combinadas num caso. |
| cp-11-q13 | E | 1 | E | 1 | O estatuto é registrado no TSE, não no TRE (art. 7º). Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). |
| cp-11-q14 | C | 1 | C | 1 | Dados do TSE: 57 cidades, capitais e municípios acima de 200 mil eleitores, cerca de um terço do eleitorado. Conferido na página do TSE (Informatização do voto). Obs. de fonte: a página fala em 'todo o estado do Rio de Janeiro' e em 57 cidades, o que não fecha (o estado tem mais de 57 municípios); o item não depende disso. |

## Cartões novos (origem "auditoria 2026-12-09")

Conferidos: dc-6 (1: c42), cp-11 (16: cp-e05-c35, cp-e05-c50, cp-11-c01 a c14). lp-1 não tem cartão com essa origem (os 237 cartões convertidos do .md não foram conferidos aqui). Nenhuma pergunta entrega a resposta e nenhuma resposta passa de 12 palavras. Pontos de atenção, sem erro:

| cartão | ponto |
|---|---|
| dc-6-c42 | Resposta "Subsiste, mesmo com inquérito iniciado depois" junta a regra e uma condição; é um fato só, no limite. |
| cp-11-c02 | Resposta é lista de quatro grupos (10 palavras); o método admite lista curta. |
| cp-11-c12 | Resposta é lista de três grupos e chega ao limite de 12 palavras. |
