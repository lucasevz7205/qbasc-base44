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
