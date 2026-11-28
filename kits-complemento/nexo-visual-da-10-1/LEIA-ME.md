# Visual NEXO · Dispensa e inexigibilidade

Complemento de leitura ao DA 10.1. O visual usa o [mapa](../../src/data/kits/da-10-1/mapa.json), os [itens](../../src/data/kits/da-10-1/itens.json) e os [cards](../../src/data/kits/da-10-1/cartoes.json) existentes. Ações de navegação e abertura de material servem à consulta e ficam apenas na memória da página.

O percurso liga o nó comparativo às rotas de inexigibilidade e dispensa e, depois, à instrução comum. A consulta cobre 14 nós existentes, com os cinco casos do art. 74 e as hipóteses selecionadas do art. 75 que constam do mapa para esse recorte. Os itens e os cards são lidos pelos IDs originais. O verso ou o gabarito fica recolhido até ser aberto.

As explicações laterais se baseiam nos arts. 72, 74 e 75 do texto consolidado. A faixa de valor mostra os limites de 2026. O nó de emergência distingue o teto de um ano da regra sobre a mesma situação e da possibilidade de participar de licitação substitutiva. [Lei 14.133/2021](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm), [Decreto 12.807/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12807.htm), [ADI 6890](https://noticias.stf.jus.br/postsnoticias/empresas-contratadas-sem-licitacao-em-casos-emergenciais-so-podem-ser-recontratadas-dentro-de-um-ano-decide-stf/).

## Abrir a prévia local

No QBAsc, entre pelo **Tutor** ou pelo atalho **O Arquiteto**, abra **Laboratório Visual** e selecione **DA 10.1 · Dispensa e inexigibilidade** em **Tarefa de estudo**. O acesso segue as permissões do piloto e exige DA 10.1 no edital da conta.

No **Modo guiado** e no **Treino livre**, escolha **Inexigibilidade** ou **Dispensa**. Em **Situações**, encaixe os casos nos ramos do mapa. Em **Requisitos**, ligue cada ramo à prova, condição ou providência pertinente. Os dois tópicos usam o art. 72 como instrução comum. Os modos e as etapas ficam disponíveis desde a abertura. Só **Conferir respostas** revela a correção. O treino funciona em memória, inclusive na correção.

Em **Conclusão do tópico**, encaixe uma decisão em cada cenário. O quadro parte de dois fatos e mostra o que muda quando cada um é substituído, separadamente e em conjunto. O tópico fica concluído quando as quatro decisões estão corretas e o aluno confirma.

Para abrir a prévia estática da consulta, execute `python3 -m http.server 4180 --bind 127.0.0.1` da raiz do repositório e abra `http://127.0.0.1:4180/kits-complemento/nexo-visual-da-10-1/` em um Chromium recente.
