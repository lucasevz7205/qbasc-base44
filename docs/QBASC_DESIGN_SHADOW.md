# QBAsc · revisão de interface

Base desta rodada: merge #39 (`2714f6f`). O trabalho é de interface, não de conteúdo ou regras de treino.

## Inventário e decisões

| Superfície | Observação | Decisão |
| --- | --- | --- |
| Cabeçalho e navegação | O botão principal O Arquiteto retoma a última ferramenta, mas o item homônimo em Ferramentas abria só o Tutor. | Retirar o item ambíguo; preservar a entrada principal, o lançador flutuante (para acessar durante a rolagem), a aba do Tutor e os atalhos de Cornell/temporizador/teclado. |
| Cabeçalho e navegação | “Recolher” ocultava os controles, mas a volta dizia apenas “Menu”. O avatar executava logout, sem abrir perfil. | Explicitar o que cada ação faz; não alterar logout nem permissões. |
| Preferências e atalhos | Menus improvisados com foco incerto, sem seleção visível tão clara por teclado ou colisão tratada em telas estreitas. | Usar o menu acessível já instalado, manter estado, seta, Escape e retorno de foco; preservar tema e contraste. |
| Estudo / Mapas mentais | O radial inicial exibia um botão desativado sem explicar por quê. Com mapa vinculado, havia duas saídas idênticas para voltar ao mapa. | Quando o radial já está aberto sem mapa, não mostrar saída impossível. Se houver mapa, uma única saída. Preservar radial e seletor de assunto: trabalham com a mesma seleção, mas oferecem maneiras de navegar diferentes. |
| Estudo / Materiais, revisão e cards | As abas podem esconder opções em telefone e o painel radial repete rótulos pouco claros. | Mostrar opções em grade compacta, distinguir o título da página dos painéis e tornar materiais expansíveis mais fáceis de tocar. Conteúdo, contagens e caminhos não mudam. |
| O Arquiteto / Laboratório Visual | O cabeçalho repetia o nome/estado e exibia, mesmo dentro do NEXO, o contexto de outro instrumento. As abas longas disputavam espaço com “Fechar”. | Uma identidade em título; contexto só nas ferramentas que o usam; abas legíveis e próximas, com setas/Home/End e vinculação ao painel. Nenhuma mudança em fonte, histórico ou modelo do NEXO. |

Os ajustes seguem a identidade local: marinho no estudo, ouro para foco/seleção, rótulos em português e controles de toque de pelo menos 44 px nas superfícies revisadas. Não há alteração em kits, mapas armazenados, regras do NEXO ou deploy.

## Verificação pela entrada real

Usar sessão fictícia, com requisições de produção bloqueadas. Verificar `/estudo` a 360, 390 e 1360 px: aba de recursos por seta, flashcards por End, retorno a mapas por Home, radial inicial sem botão morto, menu Preferências por teclado com Escape devolvendo foco, menus sem item homônimo do Arquiteto, abertura do Arquiteto, aba Laboratório Visual visível e carregamento de Piloto curado, fechamento pelo teclado. Verificar contraste/foco e ausência de estouro horizontal. Já existem percursos mais extensos dos modelos em `scripts/nexo/account-pilot-browser.mjs` e `scripts/nexo/revision-kits-browser.mjs`.

## Rodada seguinte · Planejamento e Treinar

- Em Planejamento → Hoje, selecione uma tarefa: as ações de início mostram o tipo e o assunto do edital. Uma tarefa de revisão abre só questões, cartões ou materiais do assunto vinculado; se trouxer IDs explícitos, esses IDs delimitam a rodada. Uma revisão automática usa os itens devidos no escopo, sem cair no banco geral. Abrir não conclui a tarefa nem registra respostas.
- Se uma tarefa antiga não tem vínculo seguro, escolha um assunto no editor do cronograma, em vez de deduzi-lo a partir de um título aproximado. O título livre continua sendo exibido.
- Em Treinar, a Revisão de hoje aparece primeiro em tela estreita. O filtro da rodada fica ao lado do seletor de prática e afeta somente as questões daquele seletor. A ação radial Revisão de hoje leva ao painel da fila e não muda para um baralho quando a fila está vazia.
- O roteiro local em `scripts/qa/plan-training-browser.mjs` usa um navegador novo, conta fictícia, e bloqueia requisições externas e gravações. A rota real é `/planejamento`, e a checagem de layout é em `/treinar`.

## Rodada de navegação · NEXO, Mapas e Edital

- Dentro do NEXO, **Voltar ao Laboratório Visual** mostra a escolha de atividade sem sair da aba e sem desmontar o exercício. Navegar pelo seletor não troca a atividade até **Abrir atividade**. Reabrir a mesma mantém o contexto e as tentativas.
- O endereço `/mapas` abre Mapas mentais e oferece as três abas funcionais. A troca de abas não limpa o assunto nem o nó selecionado. Selecionar um assunto ou abrir e fechar o radial move o foco para o título correspondente, sem esconder o destino atrás do cabeçalho fixo.
- No Edital, os filtros aparecem com rótulos visíveis; no celular, a busca ocupa uma linha completa. A lista usa botões nativos de expansão, e escolher uma célula no mapa de calor abre o tópico e transfere o foco para ele. O recurso de evocação só aparece quando o Caderno Cornell está disponível.
- Roteiro isolado: `scripts/qa/study-navigation-browser.mjs` (Mapas e Edital), `scripts/nexo/account-pilot-browser.mjs` (catálogo, contexto, sete revisões, transferência e tentativa D+7). Ambos usam contas fictícias e bloqueiam tráfego externo e gravações de dados de estudo.

## Rodada do catálogo e dos treinos visuais

- O seletor reaproveita Matéria → Assunto do app. Matérias e assuntos com atividades seguem a ordem do edital. Vínculos legados aparecem por último; busca e consulta ao seletor não mudam a atividade.
- **Exploração livre** e **Treino de avaliação** são modos distintos. O link de mapa, quando disponível, fica após o exercício. A prévia local do Navegador saiu do Laboratório Visual; o Navegador do produto e os dados de estudo não mudaram.
- O aceite integrado percorre os 31 Tópicos diretos dos seis mapas de revisão e a bancada mista de contratação direta do DA 10.1. Em DA, a bancada avalia os casos e as evidências em conjunto, sem separar dispensa e inexigibilidade antes do treino.
- Para conferir no navegador isolado, use o roteiro scripts/nexo/account-pilot-browser.mjs com --seven-integrated (360 px) e --seven-integrated --wide (1360 px). O roteiro abre tanto Treinar → Mais ferramentas → Armadilhas da banca → Abrir O Arquiteto quanto Tutor → Laboratório Visual com uma conta fictícia.
