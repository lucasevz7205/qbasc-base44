# Revisão cega 5 — 2026-12-09

Kits: ti-5-2 (31 itens) e ti-5-3 (27 itens) — 58 itens com `revisaoCegaPendente: true` e sem `arquivadoPorAuditoria`. Método: SKILL kit-de-estudo, passo 6, como nas revisões cegas anteriores — julgamento só pelo enunciado (contexto, comando, assertiva) e pelo texto do nó em mapa.json (`e`, `ex`, `src`), sem gabarito, mecanismo, comentário, evidência, vacina ou correção mínima; o julgamento cego (gabarito, nível, mecanismo, obs) foi gravado à parte antes da comparação com o registro do autor. Não houve item de lei ou regimento nestes kits; os fatos técnicos foram julgados pelo texto do nó (scikit-learn, Google MLCC, Sutton e Barto, IBM/Meta, Microsoft Learn).

Gravado em cada item: `revisaoCega` {data, gabarito, dificuldade, mecanismo, obs}, `revisaoCegaPendente: false`; nível cego em `dificuldade`, nível do autor em `dificuldadeAutor` (já preenchido), `dificuldadeOrigem` marcando a revisão. Em ti-5-3, que já usa `status_revisao`, o campo passou de "revisão cega pendente (auditoria 2026-12-09)" para "ok". Nenhum dos dois kits usa `gabarito_cego`/`mecanismo_cego`/`concorda_*`, então eles não foram criados. Enunciados e gabaritos não foram alterados. Cópia anterior: `backups/auditoria-2026-12-09/ti/<kit>/itens.pre-revisao-cega-5.json`.

## Resultado

- Divergências de gabarito: nenhuma (58/58 concordam). Nenhum item recebeu `statusConfronto`.
- Divergências só de mecanismo (anotadas na obs): ti-5-2-q46 (cego F4 × autor F6), ti-5-2-q59 (F3 × F6), ti-5-3-q35 (F4 × F6), ti-5-3-q45 (F3 × F7), ti-5-3-q49 (F6 × F4), ti-5-3-q55 (F4 × F7).
- Divergências de dificuldade: 19 itens. ti-5-2: 9 (7 abaixo do autor — q02, q43, q44, q47, q53, q57 de 3 para 2; q52 de 2 para 1 — e 2 acima — q60 e q64 de 1 para 2). ti-5-3: 10, todos abaixo (q35, q37, q43, q44, q47, q50, q55, q59 de 3 para 2; q53 e q58 de 2 para 1).
- Critério: nível 3 = caso que exige aplicação não trivial ou combinação de regras. Nos rebaixamentos de 3 para 2, o caso é curto e se resolve com uma distinção só (ou o caso já traz os dois fatos explícitos, como ti-5-3-q44). Se a leitura do Lucas for "qualquer caso concreto = 3", esses itens voltam a 3.
- Regra 3-2-1 (`node scripts/check-kit-dificuldade.mjs ti-5-2 ti-5-3`): antes da revisão os dois kits estavam dentro (ti-5-2 32/21/11; ti-5-3 29/20/10, nível do autor). Depois: ti-5-2 31/28/5 (meta 32/21/11) FORA — faltam 6 difíceis, sobram 7 médios; ti-5-3 31/26/2 (meta 29/20/10) FORA — faltam 8 difíceis. Pela SKILL, o reequilíbrio exige itens novos do autor no nível 3, com nova revisão cega; nenhum nível foi ajustado para fechar a conta.
- C/E sem mudança: ti-5-2 32 C / 32 E; ti-5-3 30 C / 29 E.
- Itens datados ou dependentes de fornecedor/biblioteca: ti-5-3-q41 (ChatGPT, Copilot, Gemini — produtos de fornecedor), ti-5-3-q42 (DALL·E como exemplo); ti-5-2-q43 (limiar padrão 0,5 do scikit-learn) e ti-5-2-q53 (PCA do scikit-learn centraliza sem padronizar) dependem da implementação da biblioteca, mas o enunciado nomeia o scikit-learn. ti-5-2-q56 repete a pegadinha da questão Cebraspe/TRF6 2025 registrada no nó.
- Ambiguidade leve: ti-5-3-q47 — o texto do nó r6.2 só cita "matriz FAT" e "verificação humana", sem definir transparência; o item se resolve pelo conhecimento geral de FAT (fairness, accountability, transparency) e pelo comentário do autor. Sugestão: acrescentar ao nó a definição dos três componentes.

## ti-5-2

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| ti-5-2-q02 | C | 3 | C | 2 | Caso numérico (99% treino × 71% validação, perdas divergentes) = sobreajuste; causas (complexidade, dados pouco representativos) estão no nó. Dificuldade cega 2 × autor 3. |
| ti-5-2-q03 | E | 2 | E | 2 | No autotreinamento entram as previsões com probabilidade ACIMA do limiar, não abaixo. |
| ti-5-2-q09 | E | 2 | E | 2 | Classificar mensagens como pertinentes ou não é tarefa de classificação, não de regressão; o resto (supervisionado, rótulos) está certo. |
| ti-5-2-q15 | E | 2 | E | 2 | No não supervisionado o modelo não recebe a lista de temas (saídas); descreve supervisão. Sem palavra absoluta. |
| ti-5-2-q24 | E | 2 | E | 2 | Comparar com a decisão correta indicada por especialistas é supervisionado; no reforço o sinal é recompensa/penalidade. |
| ti-5-2-q32 | E | 3 | E | 3 | Q-learning é off-policy: estima a função de valor de ação ótima independentemente da política ε-gulosa seguida. |
| ti-5-2-q40 | C | 1 | C | 1 | Árvores, k-NN e SVM são supervisionados; o caso é só moldura. |
| ti-5-2-q41 | E | 1 | E | 1 | Regressão logística e árvore de decisão são supervisionadas; usam mensagens rotuladas. |
| ti-5-2-q42 | C | 2 | C | 2 | Valor em reais → regressão linear (mínimos quadrados); probabilidade e classe → logística, modelo linear de classificação. |
| ti-5-2-q43 | C | 3 | C | 2 | 0,62 > limiar padrão 0,5 → aprovada; sigmoide sobre combinação linear. Dificuldade cega 2 × autor 3. |
| ti-5-2-q44 | E | 3 | E | 2 | Inverte o remédio: sobreajuste de árvore se combate reduzindo profundidade ou podando. Dificuldade cega 2 × autor 3. |
| ti-5-2-q45 | E | 1 | E | 1 | Árvore de decisão é caixa branca, traduzível em regras se-então. |
| ti-5-2-q46 | E | 2 | E | 2 | k maior suprime ruído, mas torna as fronteiras MENOS nítidas; primeira parte certa. Mecanismo cego F4 × autor F6 (divergência só de mecanismo, anotada). |
| ti-5-2-q47 | C | 3 | C | 2 | 3 de 5 vizinhos → pertinente; k-NN é baseado em instâncias (não generalizante). Dificuldade cega 2 × autor 3. |
| ti-5-2-q48 | E | 3 | E | 3 | Primeira parte certa (eficaz com mais atributos que amostras); erro: SVM não é invariante à escala, padronização é necessária. Combina duas regras no caso. |
| ti-5-2-q49 | C | 1 | C | 1 | k-means agrupa, PCA reduz dimensionalidade; ambos sem rótulos. |
| ti-5-2-q50 | E | 2 | E | 2 | O k-means exige k informado antes; não estima o número de grupos. Segunda parte (recálculo do centróide) certa. |
| ti-5-2-q51 | C | 3 | C | 3 | Interpretar resultados diferentes como mínimos locais conforme a inicialização; remédios (várias inicializações, k-means++). |
| ti-5-2-q52 | E | 2 | E | 1 | PCA é não supervisionada; não usa rótulos. Dificuldade cega 1 × autor 2. |
| ti-5-2-q53 | E | 3 | E | 2 | A PCA do scikit-learn centraliza mas não padroniza; escalas diferentes devem ser tratadas antes. Dificuldade cega 2 × autor 3. |
| ti-5-2-q54 | C | 2 | C | 2 | Alvo do Q-learning = recompensa + maior Q descontado do estado seguinte. |
| ti-5-2-q55 | C | 1 | C | 1 | Definições de semissupervisionado e autossupervisionado. |
| ti-5-2-q56 | E | 1 | E | 1 | IA generativa aprende, em geral, de forma auto/semissupervisionada (questão Cebraspe/TRF6 2025 citada no nó). |
| ti-5-2-q57 | C | 3 | C | 2 | Usa não rotulados para captar a distribuição; ganho depende de suposições sobre ela. Dificuldade cega 2 × autor 3. |
| ti-5-2-q58 | C | 2 | C | 2 | Prever a próxima palavra: a palavra real é a verdade de referência tirada dos próprios dados. |
| ti-5-2-q59 | E | 3 | E | 3 | Diferentemente do k-means, o autossupervisionado compara a previsão com verdade de referência tirada dos próprios dados e otimiza perda. Mecanismo cego F3 × autor F6 (divergência só de mecanismo, anotada). |
| ti-5-2-q60 | C | 1 | C | 2 | Medir no próprio treino é erro de método; modelo que só repete rótulos teria nota perfeita. Dificuldade cega 2 × autor 1. |
| ti-5-2-q61 | E | 1 | E | 1 | Generalizar = prever bem dados novos, não reproduzir o treino. |
| ti-5-2-q62 | E | 2 | E | 2 | Erro alto e parecido em treino e validação = subajuste; o item inverte as definições. |
| ti-5-2-q63 | E | 3 | E | 3 | Escolher hiperparâmetro pelo teste é vazamento; a justificativa (não ajustou parâmetros internos) não salva a métrica. Exige distinguir parâmetro × hiperparâmetro. |
| ti-5-2-q64 | C | 1 | C | 2 | k-fold com k=5: treina em 4, avalia na restante; dispensa validação separada; teste reservado. Dificuldade cega 2 × autor 1. |

## ti-5-3

| id | autor C/E | autor dif | cego C/E | cego dif | obs |
|---|---|---|---|---|---|
| ti-5-3-q33 | E | 1 | E | 1 | Inverte o traço distintivo: a IA generativa se distingue por produzir conteúdo novo, não por classificar e analisar. |
| ti-5-3-q34 | C | 1 | C | 1 | Definição de modelos de base reproduzida. |
| ti-5-3-q35 | E | 3 | E | 2 | Ordem alterada: o treinamento (e o alinhamento) antecede a implantação; a justificativa também é falsa. Mecanismo cego F4 × autor F6 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| ti-5-3-q36 | C | 1 | C | 1 | P(Y\|X) e fronteiras a partir de exemplos rotulados. |
| ti-5-3-q37 | C | 3 | C | 2 | Gerar exemplos sem entrada pressupõe distribuição conjunta P(X,Y); discriminativo só P(Y\|X). Caso curto com uma distinção. Dificuldade cega 2 × autor 3. |
| ti-5-3-q38 | E | 1 | E | 1 | LLMs trabalham com tokens convertidos em vetores numéricos (embeddings), não com palavras armazenadas como texto. |
| ti-5-3-q39 | E | 3 | E | 3 | O redator só lê texto: é unimodal; a cadeia de sistemas independentes não é integração no mesmo modelo. Exige aplicar a definição a um arranjo em cascata. |
| ti-5-3-q40 | C | 1 | C | 1 | GAN competição, VAE codificação probabilística, difusão refinamento a partir de ruído. |
| ti-5-3-q41 | E | 1 | E | 1 | O nó diz que a diferença entre os assistentes está no foco e no ecossistema; o item iguala os três. Depende de produtos de fornecedor (datável). |
| ti-5-3-q42 | C | 1 | C | 1 | Texto → imagem sem conhecimento de desenho; DALL·E é exemplo de produto (fornecedor). |
| ti-5-3-q43 | C | 3 | C | 2 | Indeferimento automático sem exame de servidor viola a supervisão humana; caso direto. Dificuldade cega 2 × autor 3. |
| ti-5-3-q44 | E | 3 | E | 2 | Revisão humana é condição, mas não basta: confidencialidade e LGPD também condicionam o uso (dados pessoais nas planilhas). Dificuldade cega 2 × autor 3. |
| ti-5-3-q45 | E | 1 | E | 1 | O profissional mantém a interpretação; a IA acelera a etapa inicial. Mecanismo cego F3 × autor F7 (divergência só de mecanismo, anotada). |
| ti-5-3-q46 | C | 1 | C | 1 | Lista de riscos da fonte reproduzida. |
| ti-5-3-q47 | E | 3 | E | 2 | Verificação humana não é transparência; não divulgar uso, critérios, dados e limitações fere a transparência da FAT. O texto do nó não detalha os componentes da FAT. Dificuldade cega 2 × autor 3. |
| ti-5-3-q48 | C | 1 | C | 1 | Tokenizador divide o texto em tokens (palavras, conjuntos de caracteres, combinações com pontuação). |
| ti-5-3-q49 | E | 2 | E | 2 | Relação invertida: subpalavras/caracteres geram MAIS tokens, e cabe menos texto sob limite fixo. Mecanismo cego F6 × autor F4 (divergência só de mecanismo, anotada). |
| ti-5-3-q50 | C | 3 | C | 2 | 8.000 − 7.500 = 500 tokens para a saída, porque a janela abrange entrada e saída. Dificuldade cega 2 × autor 3. |
| ti-5-3-q51 | C | 1 | C | 1 | Temperatura controla a aleatoriedade. |
| ti-5-3-q52 | E | 1 | E | 1 | Consistência pede temperatura baixa; temperatura alta torna a saída mais variada, não mais determinística. |
| ti-5-3-q53 | C | 2 | C | 1 | Definição de top-p com o exemplo 0,1 da documentação. Dificuldade cega 1 × autor 2. |
| ti-5-3-q54 | E | 1 | E | 1 | Engenharia de prompt atua só na entrada; não altera parâmetros, ao contrário do fine-tuning. |
| ti-5-3-q55 | E | 3 | E | 2 | Few-shot está certo; os exemplos só condicionam a inferência atual, não mudam o modelo de forma permanente. Mecanismo cego F4 × autor F7 (divergência só de mecanismo, anotada). Dificuldade cega 2 × autor 3. |
| ti-5-3-q56 | C | 1 | C | 1 | Cadeia de raciocínio: passo a passo, reduz erro e facilita avaliar. |
| ti-5-3-q57 | C | 1 | C | 1 | RAG = busca + geração com base no conteúdo recuperado. |
| ti-5-3-q58 | E | 2 | E | 1 | Na RAG o conteúdo recuperado entra no prompt como dado de fundamentação; o modelo não é retreinado. Dificuldade cega 1 × autor 2. |
| ti-5-3-q59 | C | 3 | C | 2 | RAG reduz, não elimina, respostas inexatas; depende da relevância da recuperação. Dificuldade cega 2 × autor 3. |

## Cartões novos (origem "auditoria 2026-12-09")

Conferidos 35 cartões novos em ti-5-2 (c40–c74) e 16 em ti-5-3 (c58–c73). Todas as respostas têm até 12 palavras (máximo 9). Nada foi alterado; só anotação.

| cartão | problema | sugestão |
|---|---|---|
| ti-5-2-c41 | Resposta com três fatos (árvores, k-NN, SVM); repete o conteúdo de c40. | Um algoritmo por cartão, ou arquivar por duplicação com c40. |
| ti-5-2-c45 | Resposta com dois fatos (Gini e entropia). | Perguntar só a medida padrão no scikit-learn (Gini). |
| ti-5-2-c46 | Resposta com três fatos (poda, profundidade máxima, mínimo por folha). | Perguntar um ajuste só, ou transformar em lista na `explicacao`. |
| ti-5-2-c53 | Resposta com dois fatos ("respectivamente"). | Separar em dois cartões ou deixar um (c53 sobrepõe-se a q49). |
| ti-5-2-c67 | Pergunta quase entrega a resposta ("ao prever a próxima palavra… o que serve de verdade de referência?" → "a palavra real que vem a seguir"). | Perguntar de onde vem a verdade de referência no autossupervisionado sem descrever a tarefa. |
| ti-5-3-c58 | Pergunta entrega a resposta ("em que unidades o tokenizador divide o texto?" → "Tokens"). | Perguntar o nome do componente que divide o texto (tokenizador) ou o que cada token recebe (identificador e embedding). |
| ti-5-3-c59 | Pergunta quase entrega ("partes de palavras" → "subpalavras"). | Perguntar qual método os modelos GPT usam (subpalavra, BPE). |
| ti-5-3-c72 | Resposta com dois fatos (dados privados; dados posteriores ao corte). | Um fato por cartão. |
| ti-5-3-c73 | Pergunta sim/não com palavra absoluta ("garante") que sugere o "Não". | Perguntar o que a qualidade da resposta da RAG depende (relevância dos trechos recuperados). |

Observação (não é erro pela regra, mas são cartões fracos): perguntas binárias que oferecem as duas opções — ti-5-2-c47 (caixa branca ou preta), ti-5-2-c60 (on-policy ou off-policy), ti-5-3-c60 (aumentam ou reduzem), ti-5-3-c63 (baixa ou alta).
