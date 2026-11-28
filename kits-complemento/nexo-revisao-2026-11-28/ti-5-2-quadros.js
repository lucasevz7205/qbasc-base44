import mapa from '../../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import cartoes from '../../src/data/kits/ti/ti-5-2/cartoes.json' with { type: 'json' };
import { tiKitBoards } from './ti-associacoes.js';

const { board } = tiKitBoards(mapa, cartoes);

export const ti52Boards = {
  'r1.1': board('ti52-conceito', 'r1.1', 'Do dado à previsão', 'Monte as relações entre o que o modelo observa, como ele aprende e os paradigmas do mapa.', [
    ['padroes', 'O que o modelo extrai de seus exemplos', 'r1.1', 'São essas regularidades que sustentam previsões em novas entradas.', 'Padrões estatísticos dos dados'],
    ['regras', 'O que dispensa para cada situação particular', 'c06', 'O comportamento é ajustado a partir de dados ou experiência.'],
    ['categorias', 'Como a aula organiza os vários sinais de aprendizado', 'c05', 'Os três paradigmas se distinguem pelo dado e pelo sinal de treino.'],
  ]),
  'r2.1': board('ti52-supervisionado', 'r2.1', 'Alvo conhecido e ajuste', 'Monte o quadro associando o tipo de saída de cada tarefa e o sinal de ajuste compartilhado.', [
    ['classe', 'Prever se uma nova mensagem é spam ou não spam', 'c11', 'A saída desejada é uma categoria discreta.'],
    ['valor', 'Prever por quanto um imóvel será vendido', 'c12', 'O preço observado fornece um alvo numérico para o treino.'],
    ['erro', 'Ajustar os dois modelos depois de produzir uma previsão de treino', 'c10', 'O alvo conhecido permite calcular o erro em ambos os casos.', 'Erro entre previsão e alvo conhecido'],
  ]),
  'r3.1': board('ti52-estrutura', 'r3.1', 'Dos atributos à estrutura', 'Separe o que a equipe entrega ao algoritmo do que ela procura descobrir em registros de atendimentos.', [
    ['entrada', 'Informação disponível antes da análise', 'r3.1', 'O conjunto já tem atributos, como tempo e tipo de atendimento.', 'Registros sem perfil correto fornecido'],
    ['saida', 'Resultado procurado na análise', 'c16', 'Os perfis surgem a partir dos atributos observados.', 'Padrões, grupos e estruturas latentes'],
  ]),
  'r3.2': board('ti52-tarefas', 'r3.2', 'Objetivos sem rótulos', 'Associe cada pedido da equipe ao tipo de análise ou etapa de treino.', [
    ['grupos', 'Organizar registros semelhantes em perfis', 'c19', 'A semelhança permite encontrar perfis sem categorias prévias.', 'Agrupamento'],
    ['anomalias', 'Sinalizar medições muito distantes do comportamento usual', 'c19', 'A regularidade dos dados serve de referência para o desvio.', 'Detecção de anomalias'],
    ['dimensoes', 'Representar as mesmas observações com menos variáveis', 'c19', 'O objetivo é reduzir a dimensão da representação.', 'Redução de dimensionalidade'],
    ['corpus', 'Aprender regularidades sintáticas e semânticas de um corpus', 'c20', 'O mapa cita o pré-treino em corpora sem rótulos humanos.'],
  ]),
  'r4.1': board('ti52-rotas', 'r4.1', 'Duas rotas, duas recompensas', 'Num jogo fictício, o atalho dá bônus de 5 pontos ao entrar e tira 4 na colisão. A rampa custa 1 ponto na subida e rende 6 na entrega. Monte as duas rotas, some os ganhos e encaixe as conclusões.', [
    ['bonus', 'Recompensa na entrada', 'r4.1', 'O atalho dá o maior bônus imediato.', '+5 pontos'],
    ['subida', 'Recompensa na entrada', 'r4.1', 'A subida começa com custo.', '−1 ponto'],
    ['colisao', 'Recompensa ao terminar', 'r4.1', 'A colisão desconta parte do bônus.', '−4 pontos'],
    ['entrega', 'Recompensa ao terminar', 'r4.1', 'A entrega compensa o custo inicial.', '+6 pontos'],
    ['saldo-atalho', 'Retorno acumulado', 'c27', 'A soma do bônus e da colisão é 5 − 4.', 'Saldo +1'],
    ['saldo-rampa', 'Retorno acumulado', 'c27', 'A soma do custo e da entrega é −1 + 6.', 'Saldo +5'],
    ['imediato', 'Comparação entre rotas', 'c26', 'Na entrada, o atalho rende +5 e a rampa rende −1; o atalho tem o ganho inicial maior.', 'Maior ganho imediato'],
    ['politica', 'Comparação entre rotas', 'c26', 'Depois de somar cada rota, a rampa fica com +5 (−1 + 6) contra +1 (5 − 4) do atalho. A política que maximiza o retorno prefere a rampa.', 'Maior retorno para a política'],
  ], { columns: ['Atalho', 'Rampa'] }),
  'r4.2': board('ti52-aplicacoes', 'r4.2', 'Da aplicação à decisão', 'Associe as duas aplicações e o que elas têm em comum.', [
    ['controle', 'Ações de uma máquina mudam o estado físico que a próxima ação encontra', 'c28', 'O controle usa interações sucessivas com o ambiente.', 'Robótica e controle de sistemas'],
    ['alinhamento', 'Preferências sobre respostas orientam um ajuste posterior do gerador', 'c29', 'O mapa cita o reforço no ajuste fino de modelos generativos.', 'Alinhamento ao comportamento humano'],
    ['sequencia', 'O que permite medir consequências ao longo da interação', 'c30', 'A política pode considerar efeitos que aparecem após a primeira ação.'],
  ]),
  'r5.1': board('ti52-sinais', 'r5.1', 'Três sinais de aprendizado', 'Ligue cada conjunto de dados e sinal de ajuste ao paradigma correspondente.', [
    ['rotulo', 'Entrada acompanhada da resposta certa usada para medir o erro', 'c34', 'O alvo conhecido orienta o ajuste.'],
    ['atributos', 'Atributos observados, com grupos descobertos durante a análise', 'c35', 'A estrutura decorre dos dados disponíveis.'],
    ['recompensa', 'Decisões em um ambiente com retorno associado à trajetória', 'c36', 'O sinal resulta das ações do agente.'],
  ]),
  'r5.2': board('ti52-cozinha', 'r5.2', 'Como o aprendiz melhora na cozinha', 'Associe cada situação da cozinha ao papel que ela desempenha no aprendizado.', [
    ['prato', 'Comparar o prato preparado com um prato de referência', 'c37', 'A referência representa uma saída conhecida.', 'Alvo apresentado antes da ação'],
    ['ingredientes', 'Separar ingredientes por semelhança sem categorias prévias', 'c38', 'As semelhanças fornecem uma estrutura para os ingredientes.', 'Padrões descobertos nos dados'],
    ['clientes', 'Mudar os pratos de acordo com as reações depois do serviço', 'c39', 'A reação dos clientes chega após servir e pode orientar a próxima ação.'],
  ]),
};
