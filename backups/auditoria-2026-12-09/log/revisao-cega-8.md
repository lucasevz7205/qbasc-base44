# Revisão cega 8 — 2026-12-09

Kits: pl-3-1 (35 itens), lg-2 (23 itens). Método: SKILL kit-de-estudo, passo 6 — julgamento só pelo enunciado (contexto, comando, assertiva) e pelo texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima; julgamento cego gravado antes da comparação com o registro do autor. RCCN conferido no texto oficial (Senado Federal, legis.senado.leg.br, norma 561098, redação com as Res. 1/2024-CN e 3/2025-CN), arts. 1º a 71.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs}, `revisaoCegaPendente: false`; nível cego em `dificuldade`, do autor em `dificuldadeAutor`; `dificuldadeOrigem` marca a revisão. Os dois kits não usam gabarito_cego/mecanismo_cego/concorda_*/status_revisao, e esses campos não foram criados. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/pl/pl-3-1/itens.pre-revisao-cega-8.json` e `backups/auditoria-2026-12-09/lg/lg-2/itens.pre-revisao-cega-8.json`.

Todas as assertivas revisadas estão entre 25 e 35 palavras (pl-3-1: 25 a 35; lg-2: 27 a 34), com contexto, comando e assertiva em parágrafos próprios. Gabaritos dos kits (itens ativos): pl-3-1 34 C / 34 E; lg-2 21 C / 21 E.

## Resultado

- Divergências de gabarito: nenhuma (58/58 concordam). Nenhum item recebeu `statusConfronto`.
- Divergências só de mecanismo (anotadas): pl-3-1 — q24 (V1 × V4), q35 (F4 × F3), q41 (F4 × F8), q54 (F5 × F6), q56 (F4 × F3), q64 (F7 × F1), q67 (F7 × F6); lg-2 — q35 (F1 × F3), q39 (F1 × F3), q41 (F3 × F6) (formato: cego × autor).
- Divergências de dificuldade: pl-3-1 12 (8 abaixo do autor, 4 acima); lg-2 12 (5 abaixo, 7 acima).
- Critério (SKILL, linha da regra 3-2-1, e brief): 1 = regra direta e explícita; 2 = condição, exceção, prazo, quórum ou distinção entre conceitos próximos; 3 = caso que exige aplicação não trivial ou combinação de regras. Casos concretos que o próprio nó resolve no `ex` (leitura imediata) ou que se resolvem com uma distinção só ficaram em 2; distinções forma × sentido, agente × paciente, modo × modalidade, argumento × adjunto e função × papel subiram de 1 para 2 em lg-2.
- Itens datados: pl-3-1-q41 (Res. 1/2024-CN, Líder da Minoria de 2 em 2 anos) e q42 (Res. 3/2025-CN, Liderança da Oposição). Nenhum item ambíguo.
- Regra 3-2-1 depois da revisão (`node scripts/check-kit-dificuldade.mjs pl-3-1 lg-2`): pl-3-1 23/40/5 (meta 34/23/11) — FORA (antes 26/30/12, também FORA); lg-2 13/27/2 (meta 21/14/7) — FORA (antes 20/15/7, OK pelo nível do autor). Pela SKILL, o reequilíbrio exige itens novos do autor no nível que falta (fáceis e difíceis), não reclassificação.

## pl-3-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| rccn-pl-3-1-arts-22-71-q24 | C | 3 | C | 3 | Combina o art. 55, parágrafo único (na posse não há oradores), com o art. 66 (palavra ao Presidente empossado); o nó r2.3 só traz o art. 66. Mecanismo cego V1 × autor V4 (divergência só de mecanismo, anotada). |
| rccn-pl-3-1-arts-22-71-q27 | E | 3 | E | 2 | Sessão de vetos não é solene (art. 1º, § 2º, só incisos I, II, III e § 1º); exige 1/6 de cada Casa (art. 28) e admite questão de ordem (art. 56 vale só para as solenes). Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q35 | E | 1 | E | 1 | Art. 71: a Comissão de Recepção conduz o visitante a lugar previamente designado e a sessão se encerra; não é o Presidente nem simples suspensão. Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). |
| rccn-pl-3-1-arts-22-71-q37 | C | 3 | C | 2 | Promulgação de EC é sessão solene (art. 1º, III e § 2º) e se realiza com qualquer número (art. 53, parágrafo único); a presença abaixo de 1/6 é distrator. Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q38 | E | 1 | E | 1 | Art. 1º, caput: sob a direção da Mesa do Senado; o local (art. 3º) não muda a direção. |
| rccn-pl-3-1-arts-22-71-q39 | C | 1 | C | 1 | Art. 1º, I, VI, IX e XI; o inciso IX (delegação legislativa) está vigente. |
| rccn-pl-3-1-arts-22-71-q40 | C | 1 | C | 1 | Arts. 2º e 3º quase literais. |
| rccn-pl-3-1-arts-22-71-q41 | E | 2 | E | 1 | Art. 4º, § 4º, na redação da Res. 1/2024-CN: de 2 em 2 anos, não anual. Datado: muda com nova resolução. Mecanismo cego F4 × autor F8 (divergência só de mecanismo, anotada). Dificuldade cega 1 × autor 2. |
| rccn-pl-3-1-arts-22-71-q42 | C | 1 | C | 1 | Art. 4º, § 7º, incluído pela Res. 3/2025-CN. Datado (alteração de 2025). |
| rccn-pl-3-1-arts-22-71-q43 | E | 1 | E | 1 | Art. 4º, § 1º: o Presidente da República indica o Líder do Governo; não há eleição pela base. |
| rccn-pl-3-1-arts-22-71-q44 | E | 3 | E | 2 | Art. 6º (uma única vez na sessão, até 5 min) com art. 8º: o Vice-Líder exerce as mesmas atribuições, com os mesmos limites. Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q45 | C | 1 | C | 1 | Art. 7º. |
| rccn-pl-3-1-arts-22-71-q46 | C | 1 | C | 1 | Art. 9º, caput e § 1º. |
| rccn-pl-3-1-arts-22-71-q47 | C | 3 | C | 2 | Art. 10-A: vaga acrescida a cada Casa, em rodízio, exclusiva das bancadas minoritárias sem número pela proporcionalidade. Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q48 | E | 1 | E | 1 | Art. 10, § 3º: o Presidente da Comissão Mista designa o Relator. |
| rccn-pl-3-1-arts-22-71-q49 | E | 1 | E | 1 | Art. 10, § 2º: preside a instalação o mais idoso dos componentes. |
| rccn-pl-3-1-arts-22-71-q50 | C | 1 | C | 1 | Art. 11, caput e § 1º; omite o prazo de 8 dias sem erro. |
| rccn-pl-3-1-arts-22-71-q51 | E | 3 | E | 2 | Art. 11, § 2º: apoiamento mínimo de 6 membros; com 5, o recurso não preenche o requisito (prazo de 24 h cumprido). Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q52 | C | 3 | C | 3 | Combina art. 12 (1/3 de 24 = 8 para iniciar) e art. 14 (maioria, 13, para deliberar), com cálculo. |
| rccn-pl-3-1-arts-22-71-q53 | C | 1 | C | 1 | Art. 15 e parágrafo único. |
| rccn-pl-3-1-arts-22-71-q54 | E | 3 | E | 2 | Art. 17: a Comissão sempre se pronuncia sobre o mérito, ainda quando decide pela inconstitucionalidade; o item cria exceção inexistente. Mecanismo cego F5 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q55 | E | 1 | E | 1 | Art. 13: o Relator fala em último lugar, não em primeiro. |
| rccn-pl-3-1-arts-22-71-q56 | E | 1 | E | 1 | Art. 20: sem parecer no prazo, ele é proferido oralmente em plenário; não há arquivamento. Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). |
| rccn-pl-3-1-arts-22-71-q57 | C | 1 | C | 1 | Art. 14, caput. |
| rccn-pl-3-1-arts-22-71-q58 | E | 3 | E | 3 | Art. 21: 1/3 de cada Casa (171 Deputados e 27 Senadores); 24 Senadores não bastam, e a soma não substitui o terço de cada Casa. Exige cálculo nas duas Casas. |
| rccn-pl-3-1-arts-22-71-q59 | C | 1 | C | 1 | Art. 21, parágrafo único. |
| rccn-pl-3-1-arts-22-71-q60 | C | 3 | C | 3 | Arts. 28 e 29, § 1º: 1/6 de 513 = 85,5 (86) e de 81 = 13,5 (14); 90 Deputados bastam, 12 Senadores não; 14 dentro de 30 min abrem a sessão. |
| rccn-pl-3-1-arts-22-71-q61 | E | 1 | E | 2 | Art. 25: a sessão pode ser levantada a qualquer momento por falecimento de Congressista; não depende de aprovação do Plenário. Dificuldade cega 2 × autor 1. |
| rccn-pl-3-1-arts-22-71-q62 | E | 1 | E | 2 | Art. 37, parágrafo único: a discussão e a votação da preliminar antecedem a apreciação da matéria; o item inverte a ordem. Dificuldade cega 2 × autor 1. |
| rccn-pl-3-1-arts-22-71-q63 | E | 2 | E | 2 | Art. 41: requerimento não admite discussão; os 2 membros de cada Casa encaminham a votação. |
| rccn-pl-3-1-arts-22-71-q64 | E | 1 | E | 2 | Art. 42: só o autor pode requerer a retirada; o item estende a Líder. Mecanismo cego F7 × autor F1 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 1. |
| rccn-pl-3-1-arts-22-71-q65 | C | 1 | C | 1 | Art. 38 literal. |
| rccn-pl-3-1-arts-22-71-q66 | E | 1 | E | 2 | Art. 46: o nominal se faz pelo painel; cédula com apuração eletrônica é a dos vetos; o item inverte. Dificuldade cega 2 × autor 1. |
| rccn-pl-3-1-arts-22-71-q67 | E | 3 | E | 2 | Art. 44, parágrafo único: o requerimento de 1/6 (15 > 13,5) leva o pedido à deliberação do Plenário; não impõe o nominal por si. Mecanismo cego F7 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rccn-pl-3-1-arts-22-71-q68 | C | 1 | C | 1 | Art. 62 quase literal. |

## lg-2

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| lg-2-q02 | E | 2 | E | 2 | Vítima é sobrecomum: um só gênero e um só artigo para os dois sexos; comum de dois gêneros muda o artigo. |
| lg-2-q07 | C | 1 | C | 2 | Pronome de tratamento: 2ª pessoa no sentido, 3ª na concordância. Dificuldade cega 2 × autor 1. |
| lg-2-q10 | C | 1 | C | 1 | Presente com valor de futuro: forma verbal × época do fato. |
| lg-2-q19 | C | 2 | C | 2 | Sujeito com papel de instrumento; o agente fica implícito. |
| lg-2-q24 | C | 1 | C | 2 | De + nome após nominalização: agente ou paciente. Dificuldade cega 2 × autor 1. |
| lg-2-q25 | C | 1 | C | 1 | Todo substantivo tem gênero; o sexo só em parte dos animados. |
| lg-2-q26 | C | 3 | C | 3 | Combina três regras: cargo no feminino, adjetivo concorda com o sexo, verbo na 3ª pessoa com pronome de tratamento. |
| lg-2-q27 | E | 1 | E | 1 | Coletivo tem forma singular e pede verbo no singular; 'A bancada decidiram' é erro de concordância. |
| lg-2-q28 | C | 1 | C | 1 | Nome só plural (anais) sem valor de quantidade. |
| lg-2-q29 | C | 1 | C | 1 | Benveniste: eu e tu são pessoas; ele é a não pessoa. |
| lg-2-q30 | E | 1 | E | 2 | 'A gente' leva o verbo à 3ª do singular, mas no sentido é 1ª do plural; o item tira o sentido da concordância. Dificuldade cega 2 × autor 1. |
| lg-2-q31 | C | 3 | C | 2 | Primeiro nós inclui os ouvintes; segundo ('nós, do governo') os exclui. Dificuldade cega 2 × autor 3. |
| lg-2-q32 | E | 1 | E | 1 | Generalização ('coincidem sempre'). |
| lg-2-q33 | C | 3 | C | 2 | Futuro do presente de norma e futuro do pretérito de não comprometimento. Dificuldade cega 2 × autor 3. |
| lg-2-q34 | C | 1 | C | 2 | Modalidade expressa por advérbio e por modo; modo é um dos meios. Dificuldade cega 2 × autor 1. |
| lg-2-q35 | E | 3 | E | 2 | Na norma, 'poderá' é deôntico; no comentário, 'pode ficar' é epistêmico (possibilidade). Mecanismo cego F1 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| lg-2-q36 | E | 1 | E | 2 | Inverte: 'leu' é perfectivo (todo) e 'lia' imperfectivo (por dentro); 'durante duas horas' não torna 'leu' imperfectivo. Dificuldade cega 2 × autor 1. |
| lg-2-q37 | C | 3 | C | 2 | Redigir o parecer = processo culminado; chegar = culminação. Dificuldade cega 2 × autor 3. |
| lg-2-q38 | C | 1 | C | 1 | Saber é estado (exemplo canônico). |
| lg-2-q39 | E | 3 | E | 2 | 'Temeu': sujeito experienciador, não agente; só 'retirou' tem agente. Mecanismo cego F1 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| lg-2-q40 | C | 1 | C | 2 | Entregar: três argumentos; circunstância de tempo/lugar é adjunto. Dificuldade cega 2 × autor 1. |
| lg-2-q41 | E | 1 | E | 2 | Voz passiva sintética: 'a emenda' é sujeito, mas o papel continua de paciente; a voz muda a função, não o papel. Mecanismo cego F3 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 1. |
| lg-2-q42 | C | 3 | C | 3 | Combina nominalização (paciente = complemento nominal) e apagamento do agente na versão resumida. |

## Cartões novos (origem "auditoria 2026-12-09") com problema

Conferidos: pl-3-1 52 cartões (c49–c100), lg-2 25 cartões (c25–c49). Todas as respostas têm até 12 palavras. Só anotação; nenhum cartão foi alterado.

| kit | id | problema |
|---|---|---|
| pl-3-1 | c49 | Resposta com dois fatos ("Mesa do Senado, no texto; hoje, Mesa do Congresso Nacional"); o segundo vem da CF (art. 57, § 5º), não do RCCN. Sugestão: resposta "Mesa do Senado" e o resto na explicação. |
| lg-2 | c35 | A pergunta entrega a resposta: "amanhã" no exemplo já diz que o fato é futuro. |
| lg-2 | c37 | A pergunta entrega a resposta: "Em artigo de norma" → "Valor de norma". |
| lg-2 | c30 | Pergunta quase entrega: o contraste "Deputados" × "Os deputados" mostra que a diferença é o artigo (leve). |
| lg-2 | c38 | Resposta é lista de quatro meios (fato composto); aceitável como enumeração, mas pode virar quatro cartões ou ir para a explicação (leve). |
