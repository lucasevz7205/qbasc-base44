# Aprendizagem por evidências: Arquiteto → Navegador

## Comportamento

- Abra **Tutor Socrático → Aprendizagem por evidências** e escolha um subtópico do edital. O fluxo usa o ID canônico, não o nome digitado nem um nó do mapa. A sessão comum do Arquiteto continua disponível.
- A primeira passagem verificada estabelece um recorte e seus critérios. Ler a explicação é exposição, não domínio. As perguntas seguintes preservam os mesmos critérios, independentemente da redação. O rótulo na tela explicita o recorte efetivamente aferido; não é certificação de toda a matéria nem alteração de `edital.status`.
- Evocação independente leva a um caso novo. Uma parcial conserva os critérios demonstrados, discrimina as lacunas e oferece uma pista; é possível complementar sem reescrever tudo, mas essa resposta é assistida. Um acerto assistido não abre a transferência: exige nova evocação sem ajuda. Um erro devolve o trecho de correção e pede nova verificação.
- Uma aplicação independente abre a revisão após 24h; revisões subsequentes miram 3 e 7 dias com ao menos 24h entre novas tentativas. Só uma revisão independente após 7 dias pode demonstrar retenção. Feynman pode ser escolhido para **revisão**, não para substituir a exposição inicial. O laboratório Feynman existente preserva seus próprios dados e não promove domínio nesta skill.
- O servidor lê passagens dos materiais vinculados ao subtópico no acervo da conta. Título de referência, mapa, resumo avulso, card, gabarito e NEXO não são prova documental. Mapas, questões, cards e NEXO podem ser abertos como apoios opcionais no próprio fluxo, quando disponíveis, antes de uma tentativa. Nenhum desses recursos é obrigatório. Sem passagem utilizável, a skill sinaliza a lacuna sem fabricar uma citação ou pontuar compreensão. Uma citação localizada não comprova autenticidade, vigência ou toda a interpretação do modelo.
- O Navegador combina fase, lacunas e prazo com o ranking de desempenho existente. A recomendação explica o motivo e abre o recorte no Arquiteto. É apenas uma sugestão: 45 min, um subtópico, intervalo à parte, sem data imposta. Não move, cria, exclui, agrupa nem conclui metas. Para alunos com Arquiteto habilitado, somente o cartão de orientação é disponibilizado; o planejador e o chat administrativos preservam as permissões anteriores.

## Proteção e operação

- Flag **server-side** `QB_COGNITION_ENABLED` só ativa com o valor textual `true`. Ausente/desligada por padrão. Publicação não faz parte desta entrega.
- RPCs novos: `readCognition`, `advanceCognition`, `listCognition`; todos com sessão obrigatória. O servidor deriva a conta da sessão, valida acesso ao Arquiteto e o tópico no catálogo da conta, e usa serviço somente em consultas delimitadas por proprietário. Não recebe IDs de dono, histórico, rubrica, fontes ou resultados do cliente.
- Entidade dedicada `CognitionEvidence`, sem CRUD direto por cliente, inclusive administrador. Cada evento guarda estado suficiente para retomar a pergunta, resultado, trechos mínimos da tentativa e fonte, sem armazenar a resposta integral. O evento é acrescentado; histórico anterior não é editado. O cursor impede reavaliar uma resposta de aba desatualizada. Duplicatas concorrentes podem existir fisicamente porque a Base44 não oferece uma transação para este fluxo; apenas o primeiro ramo canônico é considerado. A cota branda é de 40 eventos gravados por aluno/dia; não é uma garantia contra chamadas simultâneas nem contra falhas do provedor.
- O plano continua fora da fronteira de gravação. A skill usa o gateway `Core.InvokeLLM` existente no servidor com saída estruturada. Não depende de Claude, sessão externa, instalação de DeepTutor ou subprocesso.
- O panorama consulta até 32 recortes entre os 200 eventos recentes. O histórico de um tópico é lido inteiro até o teto de segurança (1.000 eventos); ultrapassar o teto sinaliza erro, não cria novo histórico vazio. Monitorar esses limites antes de oferta ampla.
- Antes de ativar em qualquer ambiente remoto, aplicar e verificar o schema no ambiente de **teste** da Base44; confirmar que a RLS nega SDK direto, que duas contas não enxergam os dados uma da outra e que o gateway real aceita a saída estruturada e corrige paráfrases adequadamente. Só então considerar a flag em produção; desligá-la não apaga evidências.

## Referência técnica

Padrões consultados no DeepTutor, revisão [9fb92e0](https://github.com/HKUDS/DeepTutor/tree/9fb92e0e84b9c5bebf684438964a3750c2a4ec5d): em `capabilities/mastery`, vincular tentativa à pergunta pendente e preservar a retomada; em `learning/service.py`, distinguir exposição, evidência parcial, assistência e aplicação independente; em `web/lib/reading-citations.ts`, só ancorar uma fonte efetivamente lida. Aqui a âncora é ID e trecho literal do acervo, não página inventada. Não há código nem runtime do DeepTutor importado. Para a fronteira de dados, ver [Entity Schemas](https://docs.base44.com/developers/backend/resources/entities/entity-schemas) e [segurança](https://docs.base44.com/developers/backend/resources/entities/security).

## Reproduzir os testes sem produção

1. `npm ci`, `npm run lint`, `node --test tests/cognition.test.mjs`.
2. Para o teste de interface, inicie `node scripts/cognition/fixture-backend.mjs` em loopback (porta 4194). Use uma cópia limpa do checkout, sem link remoto. Em `.dev.vars`, configure apenas `QB_COGNITION_ENABLED="true"`.
3. Em outro terminal, inicie `VITE_BASE44_APP_ID=000000000000000000000001 VITE_BASE44_APP_BASE_URL=http://127.0.0.1:4194 npm run dev -- --host 127.0.0.1 --port 4195`. Esses são identificadores fictícios. Rode `node scripts/cognition/browser.mjs` com Playwright instalado localmente; `COGNITION_PLAYWRIGHT` e `COGNITION_CHROMIUM` aceitam caminhos explícitos.
4. O navegador usa as rotas reais `/tutor` e `/planejamento`, o Worker real e a SDK normal apontada ao servidor de teste. Entidade, autenticação e provedor são fixtures locais. Nenhuma prova de produção se infere desse teste.

### Evidência da execução local

- Chromium, 1.360 px: três matérias até abrir um caso de transferência (Linguística LG 2, TI 5.1 e Ciência Política com recorte sintético sem mapa/NEXO). Em LG 2, parcial → pista → recarregamento → complemento → nova evocação independente. Recorte sem texto-fonte exibiu aviso, sem citação.
- Chromium, 390 px: conta de aluno fictício não viu histórico do administrador fictício; o Navegador exibiu a recomendação sem chat/plano administrativo. RPC anônimo retornou HTTP 401. O mock registrou zero tentativas de escrita na grade, que permaneceu idêntica.
- Dez testes específicos passaram, incluindo ciclo de transferência e retenção em 7+ dias com relógio fixado, resposta equivalente, invalidação de fonte, conta isolada, flag, repetição e recomendação sem alterar metas.
- Suíte geral: 955 passaram, quatro falharam. Reproduzidos os mesmos quatro no commit-base: inventário de rotas, arte do menu, contrato de correção de flashcards e limiar do resumo do Navegador. Lint geral: os mesmos 11 erros preexistentes. O teste local não valida autenticação, RLS, créditos ou avaliação semântica do provedor hospedado no Base44.
