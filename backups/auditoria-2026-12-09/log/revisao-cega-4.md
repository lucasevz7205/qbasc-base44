# Revisão cega 4 — 2026-12-09

Kits: cp-10 (3 itens), cp-5 (16), da-8-1 (12), rf-1-4 (27) — 58 itens com `revisaoCegaPendente: true` e sem `arquivadoPorAuditoria`. Método: SKILL kit-de-estudo, passo 6, como nas revisões cegas 1 e 2 — julgamento só pelo enunciado (contexto, comando, assertiva) e pelo texto do nó em mapa.json, sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima; o julgamento cego foi gravado à parte (gabarito, nível, mecanismo e obs) antes da comparação com o registro do autor. Regras do Código Eleitoral (arts. 106 a 112) conferidas no texto compilado do planalto.gov.br.

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs}, `revisaoCegaPendente: false`, nível cego em `dificuldade`, nível do autor mantido em `dificuldadeAutor`, `dificuldadeOrigem` marcando a revisão. Em cp-10 e cp-5 (kits que já usam esses campos) também `gabarito_cego`, `mecanismo_cego`, `concorda_gabarito`, `concorda_mecanismo`, `status_revisao` ("ok"; em cp-e04-q118, "ok com ressalva (premissa numérica do contexto)"). Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/<matéria>/<kit>/itens.pre-revisao-cega-4.json`.

Todas as assertivas ficaram entre 25 e 35 palavras (27 a 35).

## Resultado

- Divergências de gabarito: nenhuma (58/58 concordam). Nenhum item recebeu `statusConfronto`.
- Defeito de enunciado (gabarito mantido): **cp-e04-q118** — com 9 vagas, 90.000 votos válidos (QE 10.000), A 69.000 e B 19.500, os quocientes partidários dão 6 + 1 = 7 vagas, logo restam **duas**, não uma como diz o contexto. Na 1ª sobra A leva (9.857 × 9.750); na 2ª, B (8.625 × 9.750). O gabarito E se sustenta porque a justificativa da assertiva (maior sobra) está errada, mas um candidato pode ler "a vaga restante" como a última e hesitar. Sugestão ao autor: 8 vagas (QE 11.250; A 6, B 1; resta 1; A 9.857 × B 9.750, com B dono da maior sobra, 8.250 × 1.500), que mantém a armadilha.
- Leitura possivelmente ambígua (gabarito mantido): **rf-1-4-q050** — no material, o aglomerativo para quando os grupos restantes são diferentes demais; na formulação geral do algoritmo, o dendrograma vai até um grupo e o corte vem depois. O item se sustenta pelo material.
- Divergências só de mecanismo (anotadas; cego × autor): cp-10-q77 (V3 × V1), rf-1-4-q010 (F4 × F3), rf-1-4-q039 (F4 × F3), rf-1-4-q050 (F3 × F6), rf-1-4-q089 (F4 × F6), rf-1-4-q109 (F7 × F3), rf-1-4-q139 (F3 × F7), rf-1-4-q142 (V1 × V3), rf-1-4-q145 (F7 × F9).
- Divergências de dificuldade: 36 de 58; 31 abaixo do autor (cp-10-q74 3→2, cp-e04-q116 2→1, cp-e04-q119 2→1, cp-e04-q122 2→1, cp-e04-q123 3→2, cp-e04-q124 2→1, cp-e04-q127 2→1, cp-e04-q128 3→2, da-8-1-q23 3→2, da-8-1-q26 3→2, da-8-1-q28 3→2, da-8-1-q30 3→2, da-8-1-q31 3→2, rf-1-4-q010 3→2, rf-1-4-q023 2→1, rf-1-4-q033 3→2, rf-1-4-q039 2→1, rf-1-4-q050 3→2, rf-1-4-q053 2→1, rf-1-4-q062 2→1, rf-1-4-q068 2→1, rf-1-4-q085 2→1, rf-1-4-q086 2→1, rf-1-4-q101 2→1, rf-1-4-q125 2→1, rf-1-4-q139 3→2, rf-1-4-q140 3→2, rf-1-4-q141 3→2, rf-1-4-q143 3→2, rf-1-4-q144 3→2, rf-1-4-q145 3→2) e 5 acima (cp-10-q73 1→2, da-8-1-q24 1→2, da-8-1-q27 1→2, da-8-1-q32 1→2, rf-1-4-q014 1→2). Mesmo critério das revisões 1 e 2: nível 3 = caso que exige aplicação não trivial ou combinação de regras (cálculo de quocientes, DER, D'Hondt, combinação de etapas); caso curto resolvido com uma distinção = 2; reprodução de regra ou troca grosseira de termo da fonte = 1.
- Itens datados (dependem de documentação de fornecedor ou de jurisprudência recente): cp-e04-q122 e q123 (ADIs 7.228, 7.263 e 7.325; embargos de 13/3/2025); rf-1-4-q053, q068, q086, q089 (documentação AWS consultada em 5/10/2026), q101 (Microsoft, serviço retirado em 30/9/2025), q109 (OpenAI/Whisper, apresentação de 17/4/2026).
- Cobertura do mapa: o nó r8.2 de cp-10 (ISI) só define substituição de importações e cita a prova do IPEA; não traz a tese de Furtado (defesa do café → efeito renda → indústria) cobrada em q73 e q74, que foram julgados pelo conteúdo do tema. Vale acrescentar esse texto ao `x` do nó.
- Regra 3-2-1 depois da revisão (`node scripts/check-kit-dificuldade.mjs cp-10 cp-5 da-8-1 rf-1-4`):
  - cp-10 24/33/6 (meta 31/21/11) — FORA (antes 25/31/7, FORA)
  - cp-5 27/13/5 (meta 22/15/8) — FORA (antes 22/16/7, OK)
  - da-8-1 8/24/0 (meta 16/11/5) — FORA (antes 11/16/5, FORA)
  - rf-1-4 47/76/5 (meta 64/43/21) — FORA (antes 39/75/14, FORA)
  Pela SKILL, o reequilíbrio exige itens novos do autor no nível que falta (difíceis em todos; fáceis em cp-10, da-8-1 e rf-1-4), não reclassificação.

## cp-10

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| cp-10-q73 | C | 1 | C | 2 | Tese de Furtado: a defesa do café manteve a renda e a demanda; com divisas escassas, a demanda se voltou à produção interna. O nó r8.2 não traz essa relação (só a definição de ISI); julgado pelo conteúdo do tema. Dificuldade cega 2 × autor 1. |
| cp-10-q74 | E | 3 | E | 2 | Inverte a causalidade: foi a defesa do café (compra e destruição de estoques) que gerou o efeito renda que sustentou a indústria, não o contrário. Dificuldade cega 2 × autor 3. |
| cp-10-q77 | C | 3 | C | 3 | ISI se mede no segmento: a troca de ferramentas importadas por nacionais é substituição mesmo com alta do total importado (mudança de composição). Exige não confundir ISI com queda do total importado. Mecanismo cego V3 × autor V1 (divergência só de mecanismo, anotada). |

## cp-5

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| cp-e04-q88 | E | 1 | E | 1 | CE, art. 106: divide-se pelo número de lugares a preencher, não pelo de eleitores aptos; a regra da fração está correta. |
| cp-e04-q93 | E | 3 | E | 3 | QP de P = 290.000/100.000 = 2 (fração desprezada); C2 tem 15.000 votos, acima dos 10% do QE (10.000) exigidos pelo art. 108, logo ocupa a segunda vaga. Os 20% são do art. 109, § 2º (sobras). |
| cp-e04-q116 | C | 2 | C | 1 | CE, art. 108, parágrafo único, remete ao art. 109 (maiores médias). Dificuldade cega 1 × autor 2. |
| cp-e04-q117 | E | 2 | E | 2 | CE, art. 112, parágrafo único: não há exigência de votação nominal mínima para suplentes. |
| cp-e04-q118 | E | 3 | E | 3 | Maior média, não maior sobra. Pela regra, A leva a primeira sobra (69.000/7 = 9.857 contra 19.500/2 = 9.750). RESSALVA no enunciado: com 9 vagas e QE 10.000, A faz 6 e B 1 pelos quocientes, logo restam DUAS vagas, não uma; na segunda sobra B leva (69.000/8 = 8.625 < 9.750). O gabarito E se sustenta pela justificativa errada (maior sobra), mas a premissa 'resta uma vaga' é inconsistente com os números. Sugestão ao autor: 8 vagas (QE 11.250; A 6, B 1; resta 1; A 9.857 × B 9.750, e B tem a maior sobra, 8.250 × 1.500). |
| cp-e04-q119 | C | 2 | C | 1 | CE, art. 109, III. Dificuldade cega 1 × autor 2. |
| cp-e04-q120 | E | 2 | E | 2 | CE, art. 109, § 2º: candidato precisa de 20% do QE nas sobras; os 10% são do art. 108. |
| cp-e04-q121 | C | 3 | C | 3 | 42.000 = 84% do QE (≥ 80%) e 11.000 = 22% do QE (≥ 20%): atende às duas exigências do art. 109, § 2º. Combina duas regras com cálculo. |
| cp-e04-q122 | C | 2 | C | 1 | Paráfrase da decisão de 28/2/2024 (última fase aberta a todos os partidos). Dificuldade cega 1 × autor 2. |
| cp-e04-q123 | E | 3 | E | 2 | Nos embargos de 13/3/2025, o STF decidiu que o entendimento vale desde as eleições de 2022; a modulação para 2024 não prevaleceu. Datado (jurisprudência de 2024-2025). Dificuldade cega 2 × autor 3. |
| cp-e04-q124 | E | 2 | E | 1 | EC 97/2017 vedou coligações só nas proporcionais; nas majoritárias continuam permitidas. Dificuldade cega 1 × autor 2. |
| cp-e04-q125 | C | 3 | C | 3 | Quocientes: A 12.000/6.000/4.000/3.000; B 7.500/3.750; C 4.500; D 3.200. As 7 maiores: A 3, B 2, C 1, D 1. Exige aplicar o método. |
| cp-e04-q126 | E | 2 | E | 2 | Divisores ímpares são de Sainte-Laguë; D'Hondt usa 1, 2, 3... |
| cp-e04-q127 | C | 2 | C | 1 | Definição de magnitude e efeito sobre partidos pequenos (Nicolau e Schmitt). Dificuldade cega 1 × autor 2. |
| cp-e04-q128 | C | 3 | C | 2 | Aplicação direta: M = 70 exige fração muito menor que M = 8. Dificuldade cega 2 × autor 3. |
| cp-e04-q129 | E | 2 | E | 2 | D'Hondt favorece os maiores partidos; e, para os autores, nem fórmula nem magnitude explicam sozinhas a fragmentação (erro secundário de relação causal, F6). |

## da-8-1

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| da-8-1-q08 | C | 1 | C | 1 | Reproduz Miller citado por Fleury. |
| da-8-1-q14 | C | 1 | C | 1 | Fatores listados no nó r3.4. |
| da-8-1-q23 | C | 3 | C | 2 | Custo menor = eficiência; meta cumprida = eficácia; incidência inalterada = sem efetividade. Dificuldade cega 2 × autor 3. |
| da-8-1-q24 | E | 1 | E | 2 | 'Fazer a coisa certa' e atingir metas com foco nos fins é eficácia, não eficiência. Dificuldade cega 2 × autor 1. |
| da-8-1-q25 | C | 1 | C | 1 | Reproduz o nó r2.1a. |
| da-8-1-q26 | E | 3 | E | 2 | Metas, autonomia nos meios e controle a posteriori por resultados são marcas do modelo gerencial, não do burocrático. Dificuldade cega 2 × autor 3. |
| da-8-1-q27 | E | 1 | E | 2 | Padronização, previsibilidade e divisão do trabalho são características do tipo ideal, não disfunções. Dificuldade cega 2 × autor 1. |
| da-8-1-q28 | C | 3 | C | 2 | Excesso de papel e apego extremo às normas são disfunções. Dificuldade cega 2 × autor 3. |
| da-8-1-q29 | C | 1 | C | 1 | Reproduz os princípios da NAP no nó r2.2a. |
| da-8-1-q30 | E | 3 | E | 2 | A NAP inspira-se na empresa privada, mas não se identifica integralmente com ela. Dificuldade cega 2 × autor 3. |
| da-8-1-q31 | C | 3 | C | 2 | Usuário-cliente, satisfação e concorrência, sem participação: Consumerism. Dificuldade cega 2 × autor 3. |
| da-8-1-q32 | E | 1 | E | 2 | No Gerencialismo Puro o usuário é contribuinte (taxpayer); cidadão é visão da PSO. Dificuldade cega 2 × autor 1. |

## rf-1-4

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| rf-1-4-q010 | E | 3 | E | 2 | A verificação de locutor exige cadastro prévio de voz; sem amostras gravadas não há com que comparar. Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rf-1-4-q014 | E | 1 | E | 2 | Troca os sentidos estritos: identificar é dar nome; separar é isolar sinais sobrepostos. Dificuldade cega 2 × autor 1. |
| rf-1-4-q023 | E | 2 | E | 1 | A ressegmentação integra o pós-processamento (5ª etapa), não a detecção de atividade de voz. Dificuldade cega 1 × autor 2. |
| rf-1-4-q033 | E | 3 | E | 2 | Vetores próximos indicam o mesmo falante; a tendência é fundir os dois deputados em um rótulo. Dificuldade cega 2 × autor 3. |
| rf-1-4-q039 | E | 2 | E | 1 | O aumento de dados com ruído e reverberação ocorre no treino. Mecanismo cego F4 × autor F3 (divergência só de mecanismo, anotada). Dificuldade cega 1 × autor 2. |
| rf-1-4-q047 | E | 3 | E | 3 | Parar cedo deixa grupos de mais, cujo defeito é dividir uma pessoa em dois rótulos; fundir dois deputados é o defeito de grupos de menos. |
| rf-1-4-q050 | E | 3 | E | 2 | No material, o aglomerativo para quando os grupos restantes são diferentes demais. Nota: na formulação geral do algoritmo, o dendrograma completo vai até um grupo e o corte é feito depois; o item se sustenta pelo material, mas um candidato com essa leitura pode hesitar. Mecanismo cego F3 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rf-1-4-q053 | E | 2 | E | 1 | Limite de um serviço específico não é regra geral. Datado (documentação AWS de 5/10/2026). Dificuldade cega 1 × autor 2. |
| rf-1-4-q056 | E | 2 | E | 2 | Os dois defeitos entram como confusão de falante. |
| rf-1-4-q062 | E | 2 | E | 1 | A falha decorre do desenho do pipeline (um trecho, um grupo), não dos microfones. Dificuldade cega 1 × autor 2. |
| rf-1-4-q068 | E | 2 | E | 1 | Ordenadas pelo horário de início, não de término. Datado (Amazon Transcribe Medical, doc. de 5/10/2026). Dificuldade cega 1 × autor 2. |
| rf-1-4-q071 | E | 3 | E | 3 | Com regras de medição diferentes (margem de tolerância, exclusão da sobreposição), as DER não são comparáveis. |
| rf-1-4-q085 | E | 2 | E | 1 | Boa parte da dificuldade nasce na captação; multicanal acrescenta a pista do canal de origem. Dificuldade cega 1 × autor 2. |
| rf-1-4-q086 | C | 2 | C | 1 | Reproduz o nó r7.1. Datado (referência da API AWS de 5/10/2026). Dificuldade cega 1 × autor 2. |
| rf-1-4-q089 | E | 2 | E | 2 | O recurso precisa ser acionado; sem ele, o multicanal é transcrito de forma contínua. Datado (AWS). Mecanismo cego F4 × autor F6 (divergência só de mecanismo, anotada). |
| rf-1-4-q101 | C | 2 | C | 1 | Reproduz o nó r8.2. Datado (Microsoft, serviço retirado em 30/9/2025). Dificuldade cega 1 × autor 2. |
| rf-1-4-q109 | E | 2 | E | 2 | O Whisper large-v3 é modelo de reconhecimento de fala; na API da OpenAI a marcação de falantes cabe a outro modelo. Datado (material de 2026). Mecanismo cego F7 × autor F3 (divergência só de mecanismo, anotada). |
| rf-1-4-q114 | E | 2 | E | 2 | Inverte: a identificação exige vozes cadastradas; a diarização usa rótulos anônimos. |
| rf-1-4-q125 | E | 2 | E | 1 | VSEA cobre as quatro etapas principais; o pós-processamento fica fora da sigla. Dificuldade cega 1 × autor 2. |
| rf-1-4-q138 | C | 3 | C | 3 | Palmas = falso alarme (30 s); segundo falante sobreposto não marcado = fala perdida (18 s); 12 s de confusão. DER = 60/600 = 10%. |
| rf-1-4-q139 | E | 3 | E | 2 | Canal identifica o microfone, não a pessoa; o da tribuna serve a dezenas de oradores (o próprio contexto o diz). Mecanismo cego F3 × autor F7 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| rf-1-4-q140 | C | 3 | C | 2 | O próprio texto da sessão é metadado; a pessoa é a garantia final. Dificuldade cega 2 × autor 3. |
| rf-1-4-q141 | E | 3 | E | 2 | O x-vector guarda também informação de canal; a troca de microfone ajuda a explicar a divisão. Dificuldade cega 2 × autor 3. |
| rf-1-4-q142 | C | 3 | C | 3 | Os três arranjos permitem mais de um falante no trecho sobreposto; só no terceiro a separação de fala serve à diarização. Combina as três linhas. Mecanismo cego V1 × autor V3 (divergência só de mecanismo, anotada). |
| rf-1-4-q143 | E | 3 | E | 2 | Um para muitos, sem identidade alegada: identificação, não verificação. Dificuldade cega 2 × autor 3. |
| rf-1-4-q144 | C | 3 | C | 2 | Separação de fala devolve sinais de áudio; diarização devolve intervalos com rótulos. Dificuldade cega 2 × autor 3. |
| rf-1-4-q145 | E | 3 | E | 2 | A dica dispensa estimar o número, mas não faz o serviço devolver nomes; os rótulos seguem anônimos. Mecanismo cego F7 × autor F9 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |

## Cartões novos (origem "auditoria 2026-12-09")

Conferidos: cp-5 (cp-e04-c130 a c144, 15) e da-8-1 (da-8-1-c21 a c31, 11); cp-10 e rf-1-4 não têm cartões com essa origem. Critérios: a pergunta não entrega a resposta; resposta com um fato só e até 12 palavras. Nenhum cartão foi alterado.

| id | problema |
|---|---|
| da-8-1-c24 | A pergunta é "por que" o modelo burocrático se tornou autorreferido, mas a resposta ("Voltou-se ao controle dos próprios processos (meios)") descreve o que é ser autorreferido, não a causa. No nó r2.1a, a causa é a desconfiança prévia nos administradores e nos cidadãos. |
| da-8-1-c26 | "Cite três características" pede uma lista: a resposta traz três fatos (impessoalidade, meritocracia, hierarquia funcional), contra a regra de um fato só. |

Os outros 24 cartões passam (respostas de 1 a 9 palavras, pergunta sem a resposta). Nota leve: cp-e04-c133 é pergunta de sim/não ("Os suplentes precisam...?" → "Não"); não entrega a resposta, mas evoca pouco.
