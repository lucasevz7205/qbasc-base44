# QBAsc — validação do piloto Untangle

Escopo: refatorar as quatro fronteiras aprovadas. Candidato local: branch
audit/untangle-qbasc, base a1ff1b1. A auditoria de RF 1.7 da Antigravity, os
kits da Central, o acervo e o ambiente autenticado não fazem parte deste teste.

| Etapa | Medida antes → depois | Preservado e limites |
| --- | --- | --- |
| 1. Acesso e painéis | 1 componente circular de 5 módulos → 1 de 4 após separar a consulta → 0 após compor a interface no layout | Mesma chave por conta, checagem admin, retry, tempo de cache e autorização RPC; mesmos estados de abertura, rotas e provider de relógio. |
| 2. NEXO | 2 listas de exposição sem mapa → 1 registro; 2 exceções para abrir LP 2 → 1 política; 7 tópicos sem pré-requisito de mapa e 3 condicionados a mapa, antes e depois | Atalhos Estudo e Navegador, IDs, modos e política de conta preservados. O catálogo interno permanece separado: disponibilidade externa não equivale a material renderizável. |
| 3. Fila de revisão | 2 pontos de montagem da entrada de fila/Pareto → 1; 0 flags novas | Mesmo motor Pareto, limites, recorrência, banco ativo e exclusões. A data é de Brasília. Histórico e filtro de relatório continuam recortando os erros, não a fila global. |
| 4. RPCs | 852 → 180 linhas na fachada; 13 handlers separados em 7 módulos por domínio; 14 endpoints intactos | 34 IDs/nomes no manifesto da aplicação exatamente iguais. Métodos, validadores, middleware e handlers equivalentes, sem alterar modelos de armazenamento ou precedência do acervo/conta. |

## Verificação

- Grafo heurístico reproduzível com:
  node scripts/untangle-import-audit.mjs a1ff1b1 e07c976 aa23a2a HEAD
  Em src: 361 arquivos/952 dependências internas únicas → 375/996.
  As arestas aumentaram porque contratos e responsabilidades ficaram em módulos
  explícitos. Só conta imports/re-exports literais resolvíveis; não equivale a
  menos código, aceleração, pacote menor ou economia de tokens.
- Linha de base: 429 testes. Candidato: a mesma suíte mais testes contratuais,
  total 440/440 com: node --test 'tests/*.test.mjs' 'scripts/nexo/*.test.mjs'
- npm run lint e npm run build passaram. O lint de base falhava por dois usos
  de console no script de fixture; o import explícito corrige sem mudar o app.
  O build local sem configuração Base44 exibe aviso esperado de ID e sourcemap;
  não é um deploy.
- Testes headless, 390 e 1360 px, com contas e dados fictícios: navegação
  Estudo/Desempenho/Tutor e outros pontos, abrir/fechar painéis, Escape,
  negar Navegador a conta comum e negar o NEXO a outro admin no mesmo
  navegador; prioridades do Navegador; fila de questões/cards em Treinar,
  Desempenho diário e histórico (12 percursos). O filtro histórico não afeta
  fila global, exclusões e primeira sugestão esperadas.
- Fixtures de launcher e fila em scripts/navegador; iniciar Vite em loopback
  4239, configurar NEXO_PLAYWRIGHT e executar launcher-browser.mjs,
  review-queue-browser.mjs e prioridades-browser.mjs. Requisições externas e
  mutações não chegam ao ambiente real. Não houve login ou publicação real.
- Dois smoke tests antigos têm expectativas que já divergem da linha de
  base: grupos legados extras no catálogo e título do treino de RF 1.2. As
  expectativas antigas não foram removidas para simular êxito.

## Custo e fronteiras

Mudanças que combinem contrato e implementação RPC passam por dois arquivos
por desenho. O build continua livre para reunir os módulos, então não há
promessa de ganho de runtime. Invariantes de data, história, conta, conteúdo,
progresso, acessos e integração Base44 não foram migrados. A auditoria da
fronteira completa do adaptador de dados é etapa separada; seu comportamento
permaneceu intocado aqui.

Antes de importar ou publicar, auditar em separado este candidato e conferir
a base remota. Em 01/12/2026, tanto main quanto a branch de auditoria remota
ainda apontavam para a1ff1b1. Não houve push, PR, merge ou deploy neste trabalho.
