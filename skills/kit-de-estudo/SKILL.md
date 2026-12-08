---
name: kit-de-estudo
description: Monta o kit de estudo completo de um tópico do concurso ARR da Câmara (resumo, mapa, cartões, capítulo de itens C/E conferidos, distribuídos por ramo e subramo como os cartões) rodando a sequência fixa de subagentes com os modelos definidos. Use quando o Lucas pedir "kit de estudo de X", "pacote completo de X" ou "gere o kit de X".
---

# Kit de estudo (pacote completo do tópico)

Para os itens C/E, leia primeiro `05 - Integrações IA/02 - Skills Compartilhadas/02 - Construção de Questões/Itens Cebraspe.md`. Autoria padrão Claude Opus e revisão cega Sonnet em contextos separados. Se o autor não estiver disponível, registre o bloqueio; não substitua silenciosamente.


Regra 8 do `CLAUDE.md`: pedido de resumo + revisão ativa entrega mapa, cartões e capítulo no Treinar com no mínimo 20 itens C/E, ligado em `caps` do `edital`.

## Passos (nesta ordem)

1. **Identificar o tópico.** Confirme com o Lucas o tópico do edital e a matéria. Se for ambíguo, pergunte uma vez.
2. **Achar o material (NotebookLM primeiro).**
   - Use o notebook da matéria (ids confirmados em 20/11/2026):

     | Matéria | Notebook | id |
     |---|---|---|
     | Direito Constitucional | DIreito Constitucional | `b5b320db-8193-453b-b7df-be4245ac4fd3` |
     | Direito Administrativo | DIreito Administrativo | `87d82107-ecf3-4e97-8106-9e722cdd3e12` |
     | Administração Pública | Adm Pub | `7a11b0b2-0403-46cd-a3af-4ce490a2987f` |
     | Processo Legislativo | Processo Legislativo | `d4748373-bf15-4f03-8fc3-70474c9fcd2e` |
     | Regimentos (RICD/RCCN) | RICD | `383547e2-ddf5-478d-a7d4-24d2a318a5d8` |
     | Língua Portuguesa | Língua Portuguesa | `bbc034a9-3717-4197-af2b-30eadc6ea4dd` |
     | Língua Inglesa | Inglês | `665a8bf7-a89d-4a1b-ab2a-65f8659ed8fa` |
     | TI e Dados | TI e Noções de Dados | `8ffb1b56-b356-47b9-b257-7a1ce826034a` |
     | Linguística | Linguística | `7600951e-f109-47ef-b7f6-8d8c6436afd3` |
     | Reconhecimento de fala | Reconhecimento e Transcrição de Fala | `1670cb32-cd9f-4cc0-9040-9be764f2e2d7` |
     | Ciência Política | Ciência Política | `c9e3e8ae-439b-4491-8ef3-d2ec25215724` |
     | Trilha estratégica | Trilha estratégica | `8a35a40d-38e0-4699-8e26-511c8b67df61` |

   - Consulte com `mcp__notebooklm__chat_ask`, restrito às fontes do tópico (`source_ids`, obtidos com `source_list`). Salve as respostas com as citações (ou a ausência delas) em `material/notebooklm/<tópico>.md`.
   - Se o MCP falhar ou ficar indisponível, se o notebook só cobrir parte do pedido ou se a citação não puder ser verificada, execute imediatamente a skill `recuperar-material` para os pontos pendentes. Ela pesquisa o acervo local autorizado e aciona o Gemini para recuperação em repositórios públicos autorizados. Entregue as fontes verificadas ao `resumidor` e mantenha as lacunas explícitas.
   - **Regra de verificação:** a resposta do NotebookLM é ponto de partida, não fonte final. Sem citação verificável, o ponto vai ao `revisor-mapa` marcado como "não verificado na fonte", e o `revisor-mapa` confere contra `material/texto/`.
3. **Resumo, mapa e cartões.**
   - **Mapa (divisão de papéis, aprovada em 20/11/2026):** o **Opus** organiza a estrutura (ramos, microtópicos, folhas e o conceito de cada folha, sem texto de explicação). O **Sonnet** preenche as explicações `x` e o texto de cada nó a partir de `material/texto/`. O resumo de base, quando for preciso, segue com o `resumidor` (Haiku). Mapa em árvore ramo → microtópico → folha, com `x` (explicação) em todo nó, conforme `claude/Modelo_Mapa_Mental.md`. **Saída obrigatória em JSON:** `kits/<id>/mapa.json` (ramos, microtópicos e folhas, cada nó com `id` estável: `r1`, `r1.1` e assim por diante, e `x`). Não gerar `.mapa` nem `.md` como saída do kit; `.md` só para leitura, se pedido.
   - Cartões de evocação: **não são feitos pelo resumidor**. Seguem `kits/<id>/METODO_CARTOES.md` (pergunta direta sobre o conteúdo, resposta-chave curta, fonte separada) e são criados pelo Opus (agente de propósito geral com modelo `opus`). **Saída obrigatória em JSON:** `kits/<id>/cartoes.json`, com `id` (`<id>-c01`, `<id>-c02`…), `pergunta`, `resposta` (lista curta), `explicacao` (opcional), `fonte` (campo separado) e `no` (id exato do nó no `mapa.json`). Não repetir matéria ou assunto na frente do cartão.
4. **Revisão do mapa e dos cartões** → subagente `revisor-mapa` (Sonnet). Ele confere cada nó contra `material/texto/`, a explicação `x` e a estrutura, e devolve a lista de pendências. Se reprovar, eu peço ao `resumidor` a correção dos pontos apontados (no máximo uma rodada) e reenvio ao `revisor-mapa`. Não avance aos itens com o mapa reprovado.
5. **Itens C/E** → construídos pelo **Opus** (agente de propósito geral com modelo `opus`, seguindo o método de construção; aprovado em 20/11/2026), saída em `kits/<id>/itens.json` (JSON) e gravação no Controle de Estudo (JSON). Cada item leva `no` (id do nó do mapa). Distribuição igual à dos cartões (regra de 20/11/2026): cada ramo de nível 2 com tantos itens quantos forem seus subramos diretos; cada subramo e folha de nível 3 em diante com pelo menos 1 item. **Exceção (Lucas, 30/11/2026):** na folha de nível mais baixo do mapa, basta pelo menos 1 cartão (cartões e itens contam na mesma conta). Metade certos e metade errados no total, cada um com `mecanismo` (F1–F10 ou V0–V4), `evidencia` e `vacina`. Item gerado leva `"origem": "inédito Claude"`.
   - **Construção obrigatória** pelo `material/CD - ARR/claude/Metodo_Construcao_Itens_Cebraspe.md` (aprovado em 20/11/2026): bloco contexto → comando → itens; assertiva de 25 a 35 palavras escrita pela redação da fonte; um único ponto alterado, em posição secundária; mecanismos pela cota de referência (F3 cerca de 40% dos E; V0 permitido nos C, sem armadilha forçada); LI em inglês; norma no comando e dispositivo exato no comentário. Passe o caminho desse arquivo ao subagente.
   - **Dificuldade, regra 3-2-1 (Lucas, 08/12/2026):** todo item leva `dificuldade` 1 (Fácil), 2 (Médio) ou 3 (Difícil), e o kit sai na proporção de 3 fáceis para 2 médios e 1 difícil. Para N itens: difíceis = N/6 arredondado, médios = N/3 arredondado, fáceis = o restante (20 itens → 10/7/3; 24 → 12/8/4; 30 → 15/10/5). Critérios: **1 = Fácil**, regra direta e explícita na fonte; **2 = Médio**, condição, exceção, prazo, quórum ou distinção entre conceitos próximos; **3 = Difícil**, caso concreto, combinação de regras ou pegadinha sutil. O autor planeja a cota antes de escrever e registra o nível pretendido em `dificuldadeAutor`. A dificuldade só aparece para o aluno depois que ele responde o item.
   - Antes da conferência, aplique a **lista de rejeição** (seção 7 do método) e devolva ao gerador os itens que a violarem.
6. **Conferência** → revisão pelo **Sonnet** (subagente `revisor-gabarito` com modelo `sonnet`; aprovado em 20/11/2026, o Sonnet revisa as questões do Opus). Ele recebe os itens **sem gabarito, mecanismo, explicação, evidência ou origem**, julga cada um e atribui o mecanismo às cegas (passo 7 do método); depois compara com o registro. Item com divergência de gabarito volta ao gerador; divergência só de mecanismo é anotada. Ele devolve os itens aprovados e os reprovados com o motivo. Não aprove item que ele reprovou.
   - **Conferência da regra 3-2-1:** o revisor classifica a dificuldade de cada item às cegas, e o nível dele vai para `dificuldade` (o do autor fica em `dificuldadeAutor`). A proporção vale para o nível final, com tolerância de 1 item por nível. Se a revisão desequilibrar o kit, o autor escreve itens novos no nível que falta, e eles passam pela mesma revisão cega; nunca rebaixe nem suba o nível de um item só para fechar a conta. Rode `node scripts/check-kit-dificuldade.mjs <id-do-kit>` antes de gravar: o kit só é entregue se sair OK.
   - **Regra de distribuição por hierarquia (cartões e questões):** cada ramo de nível 2 precisa ter tantos cartões e tantos itens quantos forem seus subramos diretos; cada subramo e folha de nível 3 em diante precisa ter pelo menos 1 cartão e 1 item C/E. A conferência checa essa distribuição por hierarquia antes da entrega.
7. **Organização** → subagente `formatador` (Haiku): padroniza o formato e monta o capítulo.
8. **Gravação** (eu, o tutor). Só depois de conferir o que voltou:
   - grave o capítulo no Treinar com os itens aprovados e ligue em `caps` do `edital`;
   - **nunca** grave em `respostas` nem altere `status` do `edital` (a trava `proteger_respostas.js` recusa, mas eu também não tento).

## Entrega ao Lucas

Diga em poucas linhas: tópico, quantos itens entraram e quantos foram reprovados (com o motivo principal), a proporção fácil/médio/difícil do kit, onde ficou cada arquivo, e os modelos usados em cada etapa. Se algum passo falhar, diga qual e não avance sem ele.
