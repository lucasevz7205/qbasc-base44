# Revisão cega 6 — 2026-12-09

Kits: da-10-1 (13 itens pendentes), lg-3-6 (1). Método: SKILL kit-de-estudo, passo 6. O julgamento usou só o enunciado (contexto, comando, assertiva) e o texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima. A comparação com o registro do autor veio só depois do julgamento cego. Os itens de da-10-1 foram conferidos no texto da Lei 14.133/2021 (cópia do planalto.gov.br): arts. 1º, I; 3º, I; 5º; 6º, LVI e LVII; 11, I, II e parágrafo único; 28, § 2º; 74, II, III, e, §§ 2º e 4º; 76, I, a, b e d. Para o art. 22, XXVII, da CF foi usado o conhecimento do texto, sem nova consulta.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs} e `revisaoCegaPendente: false`. O nível cego foi para `dificuldade`, o do autor ficou em `dificuldadeAutor`, e `dificuldadeOrigem` marca a revisão. Nenhum dos dois kits usa os campos `gabarito_cego`/`mecanismo_cego`/`concorda_*`/`status_revisao`, então eles não foram criados. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/da/da-10-1/itens.pre-revisao-cega-6.json` e `backups/auditoria-2026-12-09/lg/lg-3-6/itens.pre-revisao-cega-6.json`.

Critério de nível 3: caso que exige aplicação não trivial ou combinação de regras. Um caso que se resolve com uma única regra ou exceção expressa ficou em 2.

## Resultado

- Divergências de gabarito: nenhuma (14/14 concordam). Nenhum item recebeu `statusConfronto`.
- Divergências só de mecanismo (anotadas): da101-57 (cego V3 × autor V1), da101-64 (F9 × F6), da101-65 (V0 × V1), da101-66 (V2 × V1).
- Divergências de dificuldade: 8 itens. Em 5 o nível cego ficou abaixo do do autor (3→2: da101-58, -59, -64, -65, -67). Em 3 ficou acima ou abaixo por um nível (da101-57 1→2, da101-66 1→2, lg-3-6-q10 2→1).
- Itens ambíguos ou datados: nenhum. da101-66 é incompleto (não cita avaliação prévia nem interesse público justificado), mas isso não o torna errado (V2).
- Regra 3-2-1 depois da revisão: da-10-1 37/62/8 (meta 53/36/18) e lg-3-6 11/10/3 (meta 12/8/4). Os dois estão FORA, e antes desta revisão também estavam (da-10-1 39/55/13; lg-3-6 10/11/3). Pela SKILL, o reequilíbrio exige itens novos do autor no nível que falta, não reclassificação.

## da-10-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| da101-28 | C | 1 | C | 1 | Julgamento objetivo (art. 5º): ater-se aos critérios do edital. |
| da101-57 | C | 1 | C | 2 | Art. 1º, I: Legislativo municipal no desempenho de função administrativa. Mecanismo cego V3 × autor V1. |
| da101-58 | E | 3 | E | 2 | Art. 3º, I: agente financeiro e garantia de operação de crédito ficam fora da lei. Uma exceção só, nos termos do inciso. |
| da101-59 | E | 3 | E | 2 | Art. 28, § 2º veda criar modalidades (CF, art. 22, XXVII). Uma vedação expressa resolve. |
| da101-60 | C | 1 | C | 1 | Art. 11, I e II, quase literal. |
| da101-61 | E | 3 | E | 3 | Medição a maior = superfaturamento (art. 6º, LVII, a); a justificativa usa a definição de sobrepreço (LVI). |
| da101-62 | E | 1 | E | 1 | A vinculação ao edital obriga também a Administração. |
| da101-63 | C | 1 | C | 1 | Art. 74, II, literal. |
| da101-64 | E | 3 | E | 2 | A consagração é requisito cumulativo; a exclusividade (§ 2º) não basta. Mecanismo cego F9 × autor F6. |
| da101-65 | C | 3 | C | 2 | Art. 74, III, e, e § 4º: vedada subcontratação ou troca de profissionais. Mecanismo cego V0 × autor V1. |
| da101-66 | C | 1 | C | 2 | Art. 76, I, a e d. Incompleto sem ser errado. Mecanismo cego V2 × autor V1. |
| da101-67 | E | 3 | E | 2 | Art. 76, I, b: doação só a órgão ou entidade da Administração; o contexto afasta as alíneas f, g e h. |
| da101-68 | C | 1 | C | 1 | Art. 11, parágrafo único, literal. |

## lg-3-6

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| lg-3-6-q10 | C | 2 | C | 1 | Pressuposto da pergunta ("o atraso") aplicado ao trecho; o nó r3.4 traz um exemplo quase idêntico. |

## Cartões novos (origem "auditoria 2026-12-09")

da-10-1: 10 cartões (c17 a c26), todos com uma resposta de 1 a 9 palavras. Os cartões c18 (art. 186, "subsidiariamente") e c19 a c25 foram conferidos na lei. lg-3-6: nenhum cartão novo.

| id | problema |
|---|---|
| da101-c23 | "Que princípio do art. 5º impede julgar propostas por critério não previsto no edital?" admite também "vinculação ao edital" como resposta. Além disso, "julgar" na pergunta aproxima a resposta ("julgamento objetivo"). Sugestão: perguntar pelo princípio que exige critérios objetivos previamente definidos para julgar, sem citar o edital. |
| da101-c17 | Leve: a resposta junta dois elementos (fundos especiais + entidades controladas), mas é o conteúdo de um inciso só (art. 1º, II); dentro de 12 palavras. Sem correção necessária. |
