# Revisão cega 3 — 2026-12-09

Kit: pl-2-1 (53 itens novos ou reescritos com `revisaoCegaPendente: true`, sem `arquivadoPorAuditoria`). Método: SKILL kit-de-estudo, passo 6, como nas revisões cegas 1 e 2 — julgamento só pelo enunciado (contexto, comando, assertiva) e pelo texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima; o julgamento cego foi gravado à parte (53 itens) antes da comparação com o registro do autor. Dispositivos conferidos no texto do RICD atualizado até a Resolução nº 34/2026 (publicação do Centro de Documentação e Informação da Câmara, camara.leg.br): arts. 37, 42, 47, 49, 51, 60, 62, 64, 101, 104, 107, 108, 111, 121 a 124, 130, 131, 134 a 136, 144 a 147, 152 a 157, 165 a 171, 179, 181 a 190.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs}, `revisaoCegaPendente: false`. Nível cego em `dificuldade`, nível do autor mantido em `dificuldadeAutor`; `dificuldadeOrigem` marca a revisão. O kit não usa `gabarito_cego`/`mecanismo_cego`/`concorda_*`/`status_revisao`, por isso esses campos não foram criados. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/pl/pl-2-1/itens.pre-revisao-cega-3.json`.

Todas as assertivas ficaram entre 25 e 35 palavras (25 a 35).

## Resultado

- Divergências de gabarito: nenhuma (53/53 concordam). Nenhum item recebeu `statusConfronto`. pl-2-1-r1-q03 (gabarito trocado de E para C na auditoria) confirmado como C: o art. 157, § 2º, leva a matéria à Ordem do Dia com parecer ou sem ele, mas o Presidente designa Relator, e o art. 152, § 1º, II, não dispensa parecer.
- Divergências só de mecanismo (anotadas): 25-64-q37 (cego V2 × autor V1: omite parte do inciso II), 95-200-q111 (cego F4 × autor F3), 95-200-q132 (cego F5 × autor F1: cria exceção à regra do art. 181), 95-200-q139 (cego V1 × autor V4).
- Divergências de dificuldade: 7 de 53. Desceram de 3 para 2: 25-64-q42 (metade de 10 sessões, regra única), 95-200-q114 (aplicação direta do art. 124, II), 95-200-q121 (aplicação direta do art. 147). Desceram de 2 para 1: r2-q03 e r4-q01 (reprodução literal). Subiram de 1 para 2: 25-64-q45 (exige reconhecer lista incompleta como certa) e 95-200-q112 (exige saber a redação da Res. 21/2021 contra o quorum de um décimo). Mantidos em 3: r1-q03, 95-200-q124 e q139 (combinam duas regras). Critério: nível 3 = caso que exige aplicação não trivial ou combinação de regras.
- Ambíguos ou datados: nenhum ambíguo. 95-200-q116 tem glosa interpretativa ("os quais não seguem tramitação autônoma") do "salvo" do art. 131; leitura aceitável. 95-200-q112, q106 e q107 dependem de redações dadas pelas Res. 12/2019 e 21/2021 (vigentes no texto até a Res. 34/2026). Sobreposição já registrada: r1-q03 e r4-q03 testam o art. 157, § 2º.
- Regra 3-2-1 depois da revisão (`node scripts/check-kit-dificuldade.mjs pl-2-1`, que agora conta só os 194 itens ativos): **FORA**, 98/67/29 (meta 97/65/32) — faltam 3 difíceis e sobram 2 médios além da tolerância. Antes da revisão os ativos estavam 98/64/32 (dentro). Pela SKILL, o reequilíbrio exige itens novos do autor no nível 3 (casos que combinem regras), com revisão cega; nenhum nível foi ajustado só para fechar a conta.

## pl-2-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| pl-2-1-r1-q01 | E | 1 | E | 1 | A urgência não dispensa os pareceres das Comissões ou de Relator designado (art. 152, § 1º, II). |
| pl-2-1-r1-q03 | C | 3 | C | 3 | Combina o art. 157, § 2º (Ordem do Dia com parecer ou sem ele; Relator designado dá parecer verbal) com o art. 152, § 1º, II (parecer não se dispensa) para desfazer a aparente contradição. |
| pl-2-1-r1-q05 | C | 1 | C | 1 | Art. 152, § 1º, III: o quorum para deliberação não se dispensa. |
| pl-2-1-r2-q03 | C | 2 | C | 1 | Art. 154, I, reproduzido. Dificuldade cega 1 × autor 2. |
| pl-2-1-r3-q02 | E | 2 | E | 2 | Art. 155 exige maioria absoluta da composição (ou Líderes que a representem); um terço é o quorum do art. 154, II. Exige separar as duas urgências. |
| pl-2-1-r3-q03 | C | 1 | C | 1 | Art. 155, caput, com remissão aos demais requisitos. |
| pl-2-1-r4-q01 | C | 2 | C | 1 | Art. 157, caput: sessão imediata, primeiro lugar na Ordem do Dia. Dificuldade cega 1 × autor 2. |
| pl-2-1-r4-q03 | C | 2 | C | 2 | Caso curto de aplicação direta do art. 157, § 2º, segunda parte. |
| ricd-pl-2-1-arts-25-64-q37 | C | 1 | C | 1 | Art. 37, II; omite 'e adotem outras medidas decorrentes de suas funções institucionais' sem tornar o item errado. Mecanismo cego V2 × autor V1 (divergência só de mecanismo, anotada). |
| ricd-pl-2-1-arts-25-64-q38 | E | 1 | E | 1 | Art. 37, parágrafo único: nas remessas dos incisos II, III e V, quem remete é o Presidente da Câmara, não o da CPI. |
| ricd-pl-2-1-arts-25-64-q39 | E | 1 | E | 1 | Art. 42: a reunião é presidida pelo Presidente da Câmara, não pelo Presidente de Comissão mais idoso (regra do art. 49 para reunião conjunta). |
| ricd-pl-2-1-arts-25-64-q40 | C | 1 | C | 1 | Art. 47, parágrafo único, reproduzido. |
| ricd-pl-2-1-arts-25-64-q41 | E | 1 | E | 1 | Art. 49, caput: a reunião conjunta se faz por acordo dos respectivos Presidentes das Comissões, não por determinação do Presidente da Câmara. |
| ricd-pl-2-1-arts-25-64-q42 | C | 3 | C | 2 | Art. 49, § 2º: metade do prazo do Relator-Geral (10/2 = 5) e emendas aos Relatores-Parciais pela matéria. Cálculo imediato, uma regra só. Dificuldade cega 2 × autor 3. |
| ricd-pl-2-1-arts-25-64-q43 | C | 1 | C | 1 | Art. 51; omite 'observadas as normas fixadas neste Regimento e no Regulamento das Comissões'. |
| ricd-pl-2-1-arts-25-64-q44 | E | 1 | E | 1 | Art. 60, II: incluídos os atos da administração indireta. |
| ricd-pl-2-1-arts-25-64-q45 | C | 1 | C | 2 | Art. 60, III; a lista omite o Vice-Presidente da República e o AGU, mas incompleto não é errado. Dificuldade cega 2 × autor 1. |
| ricd-pl-2-1-arts-25-64-q46 | E | 1 | E | 1 | Art. 62, parágrafo único, IV: informações ao Presidente no último dia de cada mês, não no primeiro dia útil de cada semana (a entrega ao Relator, inc. VI, está certa). |
| ricd-pl-2-1-arts-25-64-q47 | E | 1 | E | 1 | Art. 64: o assessoramento cabe ao órgão de assessoramento institucional da Câmara, não a assessoria própria contratada pela Comissão. |
| ricd-pl-2-1-arts-95-200-q106 | C | 1 | C | 1 | Art. 101, caput (Res. 12/2019), reproduzido. |
| ricd-pl-2-1-arts-95-200-q107 | E | 1 | E | 1 | Art. 101, § 2º: proposições do Senado, do Executivo, de cidadãos e outras são incluídas no sistema digital. |
| ricd-pl-2-1-arts-95-200-q108 | C | 1 | C | 1 | Art. 107, § 2º; o recurso é o do art. 58, § 2º, I, da CF. |
| ricd-pl-2-1-arts-95-200-q109 | E | 1 | E | 1 | Art. 108 inclui os projetos de decreto legislativo e de resolução. |
| ricd-pl-2-1-arts-95-200-q110 | C | 1 | C | 1 | Art. 111, caput e § 3º. |
| ricd-pl-2-1-arts-95-200-q111 | E | 1 | E | 1 | Art. 121, parágrafo único: sempre que possível pelos mesmos Relatores da proposição nas Comissões, não por Relator escolhido entre os Líderes. Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). |
| ricd-pl-2-1-arts-95-200-q112 | E | 1 | E | 2 | Art. 122 (Res. 21/2021): Líderes que representem a maioria absoluta. 'Um décimo' imita quorum de outros requerimentos; exige saber a redação atual. Dificuldade cega 2 × autor 1. |
| ricd-pl-2-1-arts-95-200-q113 | C | 1 | C | 1 | Art. 123 reproduzido. |
| ricd-pl-2-1-arts-95-200-q114 | C | 3 | C | 2 | Art. 124, II; a pertinência temática (art. 125) é distrator. Caso de aplicação direta de uma regra. Dificuldade cega 2 × autor 3. |
| ricd-pl-2-1-arts-95-200-q115 | E | 1 | E | 1 | Art. 130, parágrafo único: o Presidente devolve o parecer à Comissão para reformulação; não arquiva nem designa Relator de Plenário. |
| ricd-pl-2-1-arts-95-200-q116 | C | 1 | C | 1 | Art. 131. A segunda oração é glosa do 'salvo' (emenda, recurso e parecer não têm curso próprio); leitura aceitável, mas interpretativa. |
| ricd-pl-2-1-arts-95-200-q117 | C | 1 | C | 1 | Art. 134 reproduzido. |
| ricd-pl-2-1-arts-95-200-q118 | E | 1 | E | 1 | Art. 135 exige que a proposição já tenha recebido pareceres dos órgãos técnicos; 'independentemente' generaliza. |
| ricd-pl-2-1-arts-95-200-q119 | C | 1 | C | 1 | Art. 136, caput, reproduzido. |
| ricd-pl-2-1-arts-95-200-q120 | E | 1 | E | 1 | Art. 144, parágrafo único: a apreciação preliminar é parte integrante do turno em que se acha a matéria. |
| ricd-pl-2-1-arts-95-200-q121 | E | 3 | E | 2 | Art. 147: reconhecidas a constitucionalidade e a juridicidade, essas preliminares não podem ser novamente arguidas. Caso de aplicação direta de uma regra. Dificuldade cega 2 × autor 3. |
| ricd-pl-2-1-arts-95-200-q122 | C | 1 | C | 1 | Art. 153, III, reproduzido. |
| ricd-pl-2-1-arts-95-200-q123 | E | 1 | E | 1 | Art. 153, IV: apreciação na mesma sessão, não na sessão seguinte; a primeira parte (inc. I) está certa. |
| ricd-pl-2-1-arts-95-200-q124 | C | 3 | C | 3 | Combina o art. 156 (retirada do requerimento de urgência segue o art. 104) com o art. 104, § 2º (iniciativa coletiva: metade mais um dos subscritores). |
| ricd-pl-2-1-arts-95-200-q125 | E | 1 | E | 1 | Art. 165, § 1º: a discussão é feita sobre o conjunto da proposição e das emendas, não separadamente. |
| ricd-pl-2-1-arts-95-200-q126 | E | 1 | E | 1 | Art. 166: a discussão é sempre reaberta; não depende de decisão do Presidente nem de ouvir o Colégio de Líderes. |
| ricd-pl-2-1-arts-95-200-q127 | C | 1 | C | 1 | Art. 167, caput e parágrafo único. |
| ricd-pl-2-1-arts-95-200-q128 | E | 1 | E | 1 | Art. 168: duas sessões em segundo turno, não três. |
| ricd-pl-2-1-arts-95-200-q129 | C | 1 | C | 1 | Art. 170, II, reproduzido. |
| ricd-pl-2-1-arts-95-200-q130 | E | 1 | E | 1 | Art. 171, § 3º: o primeiro subscritor fala antes dos oradores inscritos. |
| ricd-pl-2-1-arts-95-200-q131 | E | 1 | E | 1 | Art. 179, parágrafo único: obedecido o interstício regimental, não dispensado. |
| ricd-pl-2-1-arts-95-200-q132 | E | 1 | E | 1 | Art. 181: só por falta de quorum; a exceção por requerimento de Líderes não existe. Mecanismo cego F5 × autor F1 (divergência só de mecanismo, anotada). |
| ricd-pl-2-1-arts-95-200-q133 | C | 1 | C | 1 | Art. 182, parágrafo único, reproduzido. |
| ricd-pl-2-1-arts-95-200-q134 | E | 1 | E | 1 | Art. 183, § 2º: brancos em cédula e abstenções no sistema eletrônico só contam para quorum. |
| ricd-pl-2-1-arts-95-200-q135 | C | 1 | C | 1 | Art. 184, parágrafo único; o acréscimo 'ainda que apresentado por Líder' mantém o alcance da regra, que não excepciona ninguém. |
| ricd-pl-2-1-arts-95-200-q136 | E | 1 | E | 1 | Art. 185, § 4º: uma hora, não meia hora. |
| ricd-pl-2-1-arts-95-200-q137 | C | 1 | C | 1 | Art. 187, § 4º, caput e incs. II e III. |
| ricd-pl-2-1-arts-95-200-q138 | C | 1 | C | 1 | Art. 189, § 6º; a ressalva da CFT e da Comissão Especial não altera o certo. |
| ricd-pl-2-1-arts-95-200-q139 | C | 3 | C | 3 | Combina o art. 190, parágrafo único (mesma regra para substitutivo do Senado a projeto da Câmara), com o inc. I (pareceres em sentidos diversos: votação em grupos). Mecanismo cego V1 × autor V4 (divergência só de mecanismo, anotada). |

## Cartões novos (origem "auditoria 2026-12-09") com problema

Conferidos os 7 (95-200-c402 a c408). Todas as respostas têm até 6 palavras. Problemas leves, só anotados:

| id | problema |
|---|---|
| ricd-pl-2-1-arts-95-200-c403 | Resposta em lista de três termos (emenda, recurso, parecer); fere a regra estrita de um fato só, embora seja enumeração fechada do art. 131. |
| ricd-pl-2-1-arts-95-200-c405 | A pergunta ("que deva ser imediatamente apreciado") quase entrega a resposta ("na mesma sessão"). |
| ricd-pl-2-1-arts-95-200-c408 | Resposta junta dois fatos (votado em globo; considerado série de emendas); a pergunta pede só o modo de votação. |

c402, c404, c406 e c407 sem problema.
