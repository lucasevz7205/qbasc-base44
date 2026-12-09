# Auditoria 2026-12-09 · ajuste dos testes depois das correções de conteúdo

Antes: `node --test tests/*.test.mjs` com 856 testes, 13 falhas (4 antigas e 9 novas).
Depois: 856 testes, 851 passam, 5 falhas: as 4 antigas (não mexidas) e 1 por conteúdo do dc-6 (ver Pendências).
`npm run build`: compila (saída 0).

Nenhum arquivo em `src/` foi alterado. Nenhum dado de kit foi alterado.

## O app quebra nos Tópicos novos sem prática NEXO?
Não. Conferido em `src/lib/nexo`:
- cp-11 (produção em massa, `massa/kit-massa.js`): as práticas vêm de `src/data/nexo-massa/cp-11.json`, uma por Tópico que já tinha prática (r2, r4, r6). O validador (`kit-practice-engine.js`) só olha o Tópico da própria prática; as baterias (`batteries.js`) pulam ramos sem casos. Os Tópicos r9 e r10 só ficam sem prática. O teste "CP 11: registrado no app, com validador, atalho…" passou o tempo todo.
- ti-5-2 e ti-5-3 (`revision-activities.js`): as atividades saem de `kit.nos` (as fichas curadas em `kits-complemento/nexo-revisao-2026-11-28/`), não dos ramos do mapa; `TI52_ACTIVITIES` (`ti52-workbench.js`) é um dicionário fixo dos 8 nós antigos. Os nós novos simplesmente não têm atividade.
- Por isso não foi preciso o filtro do pl-3-1 (`pl31-topic-practices.js`): nenhum código monta prática a partir de cada ramo desses três mapas.

## Arquivos alterados

### tests/central-kits.test.mjs
- da-10-1, cartões ativos carregados por `loadCentralKits`: 83 → 93.
- da-10-1, questões carregadas por `loadCentralKits`: 100 → 112 (o loader traz todos os itens; os 5 `arquivadoPorAuditoria` saem depois, no `adaptStudy`).
- da-10-1 no `adaptStudy`: cartões 83 → 93; banco de questões 100 → 107; `resources.cards` 83 → 93; `resources.questions` 100 → 107. Nós do mapa seguem 124.
- DA 8.1, flashcards depois de gravar o cartão de nó: 29 → 40.

### tests/central-kits-build.test.mjs (roda `tests/check-central-kit-build.mjs`)
- Antes: questões esperadas = `itens.length` (112).
- Depois: questões esperadas = itens sem `arquivadoPorAuditoria` (107), do mesmo jeito que o teste já tirava os cartões arquivados. O `qb-real-model.js` tira esses itens do banco.

### tests/kits-dc6-jur2.test.mjs
- Antes: toda questão devia ter `origem: 'inédito Claude'` e `gabaritoDiscriminador` igual ao gabarito.
- Depois: aceita também `origem: 'auditoria 2026-12-09'`. Para esses itens, o gabarito da revisão cega é `gabaritoDiscriminador` ou, se ele não existir, `revisaoCega.gabarito` (é onde a auditoria gravou a revisão cega), e precisa ser igual ao gabarito. A origem dos itens não foi trocada.

### scripts/check-nexo-massa.mjs
- Novo argumento opcional `--sem-pratica=r9,r10`: os Tópicos listados saem da conferência "uma prática por Tópico direto". O script acusa se um Tópico da lista não existir no mapa ou já tiver prática (para a lista não ficar esquecida). Sem o argumento, o comportamento é o mesmo de antes.

### tests/nexo-massa-kits.test.mjs
- Novo `SEM_PRATICA = { 'cp-11': ['r9', 'r10'] }`, passado ao script e descontado da lista esperada de nodeIds. Os demais kits seguem exigindo prática em todos os Tópicos.

### tests/nexo-ti52-cenarios.test.mjs
- Antes: todo Tópico do mapa do ti-5-2 com 2 casos.
- Depois: r1 a r5 seguem com 2 casos cada; r6 e r7 devem ter 0 (pendência). Total de quadros segue 10.

### tests/nexo-ti52-workbench.test.mjs
- Ramos do mapa: 5 → 7.
- Antes: as chaves de `TI52_ACTIVITIES` eram todos os nós de 2º nível do mapa.
- Depois: são os nós do mapa menos `SEM_BANCADA` (r2.2, r2.3, r2.4, r2.5, r3.3, r3.4, r4.3, r6.1, r6.2, r7.1, r7.2), e o teste confere que esses nós existem no mapa e não têm bancada. As 8 bancadas antigas seguem iguais.

### tests/nexo-revision-kits.test.mjs
- "ti-5-2 vincula a curadoria…": nós de 2º nível do mapa 8 → 19; selecionados seguem 8.
- "TI usa os onze Tópicos…": ramos do ti-5-2 5 → 7 e do ti-5-3 6 → 7 (o ti-5-3 também ganhou o ramo r7 nesta rodada). Os Tópicos sem prática (r6 e r7 do ti-5-2; r7 do ti-5-3) devem ter 0 fichas e são pulados; os demais seguem conferidos como antes.

## Pendências
1. **dc-6, itens i46 e i48: mecanismo `V0`.** A taxonomia do app só aceita V1 a V4 para item Certo; com `V0` o portão de qualidade marca `mecanismo_ausente` e o teste "kits dc-6 e jur-2 … contrato de qualidade" continua falhando. É conteúdo, não teste: não foi mexido. Falta escolher o mecanismo V1–V4 de cada um (o log do dc-6 descreve os dois como texto literal da CF). O i48 também tem avisos não bloqueantes de comentário curto e repetido do enunciado. O mesmo `V0` aparece em itens novos do da-10-1 (da101-60, 63, 68 pelo log), que nenhum teste confere.
2. **Práticas NEXO que faltam** (nada foi inventado):
   - cp-11: Tópicos r9 (Voto na Primeira República, 1889-1930) e r10 (Voto e partidos após 1985), em `src/data/nexo-massa/cp-11.json`.
   - ti-5-2: Tópicos r6 (Aprendizado Semissupervisionado e Autossupervisionado) e r7 (Generalização e Avaliação de Modelos); e os sub-ramos novos sem bancada r2.2, r2.3, r2.4, r2.5, r3.3, r3.4 e r4.3.
   - ti-5-3: Tópico r7 (Uso de LLMs: tokens, amostragem, prompt e RAG).
   Quando cada prática entrar, tire o Tópico das listas `SEM_PRATICA` (tests/nexo-massa-kits.test.mjs), `semCasos` (tests/nexo-ti52-cenarios.test.mjs), `SEM_BANCADA` (tests/nexo-ti52-workbench.test.mjs) e `TI52_SEM_PRATICA`/`TI53_SEM_PRATICA` (tests/nexo-revision-kits.test.mjs); os testes acusam se a lista ficar desatualizada.
3. As 4 falhas antigas seguem como estavam: "Interface oferece corrigir pelo Arquiteto…", "Navegador bloqueia falta de sessão…", "inventário cobre as rotas de aluno…", "o Menu principal usa a arte diurna…".
