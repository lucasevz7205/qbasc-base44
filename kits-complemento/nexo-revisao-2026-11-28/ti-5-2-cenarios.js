import mapa from '../../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import cartoes from '../../src/data/kits/ti/ti-5-2/cartoes.json' with { type: 'json' };
import { validPuzzle } from '../../src/lib/nexo/association-puzzle.js';
import { tiKitBoards } from './ti-associacoes.js';

const { board } = tiKitBoards(mapa, cartoes);

function scenario(id, anchor, title, instruction, rows, dependencies, alternatives, options) {
  const base = board('ti52-caso-' + id, anchor, title, instruction, rows, options);
  const result = {
    ...base,
    slots: base.slots.map(slot => dependencies[slot.expected] ? {
      ...slot,
      dependsOn: dependencies[slot.expected].map(key => 'encaixe-' + key),
    } : slot),
    pieces: [...base.pieces, ...alternatives.map(([key, label]) => ({ id: key, label }))],
  };
  if (!validPuzzle(result)) throw new Error('Cenário TI 5.2 inválido: ' + id);
  return result;
}

export const ti52Scenarios = {
  'r1.1': [
    scenario('arquivo', 'r1.1', 'Triagem de documentos', 'Uma unidade testa dois fluxos. O primeiro sempre encaminha formulários com código F-17 para a mesma equipe. O segundo ajusta seus parâmetros com formulários cuja categoria foi confirmada. Compare os processos e conclua o que sustenta a decisão do segundo fluxo em um formulário novo.', [
      ['primeiro', 'Mecanismo do primeiro fluxo', 'c06', 'O código determina a equipe por uma condição escrita expressamente, sem ajuste por exemplos.', 'Condição programada antes da execução'],
      ['segundo', 'Mecanismo do segundo fluxo', 'r1.1', 'Confirmar categorias históricas oferece exemplos para ajustar o modelo.', 'Relação ajustada com exemplos anteriores'],
      ['novo', 'Base de decisão no formulário novo', 'r1.1', 'A decisão aplica regularidades aprendidas; a nova entrada não precisa ser idêntica a exemplos antigos.', 'Generalização a partir do histórico rotulado'],
    ], { novo: ['primeiro', 'segundo'] }, [['desvio', 'Recuperação obrigatória de uma ocorrência idêntica no histórico']]),
    scenario('reservas', 'r1.1', 'Estimativa de ocupação', 'Um painel prevê que a ocupação será de 80% em toda sexta-feira por instrução da equipe. Outro ajusta sua estimativa com horários, feriados e reservas já observadas. Associe os dois mecanismos e explique o que pode acontecer quando o segundo painel é treinado novamente com dados de feriados.', [
      ['painel-a', 'Painel com estimativa igual toda sexta', 'c06', 'O valor foi escrito diretamente; novos registros não o alteram sem mudar a regra.', 'Valor fixado pela equipe'],
      ['painel-b', 'Painel que consulta horários e reservas durante o ajuste', 'r1.1', 'O segundo fluxo estima a partir das relações aprendidas nos dados de treinamento.', 'Estimativa aprendida com variáveis do histórico'],
      ['novo-ajuste', 'Efeito possível do novo treinamento', 'r1.1', 'Os dados podem alterar os parâmetros do modelo aprendido. O painel de regra fixa continua igual se ninguém editar a regra.', 'A relação entre feriados e ocupação pode mudar as previsões'],
    ], { 'novo-ajuste': ['painel-a', 'painel-b'] }, [['desvio', 'Acrescentar registros muda a regra dos 80% mesmo sem editar seu código']]),
  ],
  'r2.1': [
    scenario('obras', 'r2.1', 'Dois alvos, um histórico de obras', 'O histórico já traz a situação final de cada obra (regular ou irregular) e o tempo de execução em dias. A, B e C são três lugares de um fluxo: tarefa A prevê situação; B prevê duração; C identifica o que orienta o ajuste em ambas.', [
      ['situacao', 'A · Prever a situação de nova obra', 'c11', 'Regular e irregular são classes discretas, mesmo que armazenadas como códigos.', 'Classificação binária'],
      ['duracao', 'B · Estimar os dias que a nova obra levará', 'c12', 'A saída é uma quantidade numérica, não uma classe que representa faixa de prazo.', 'Regressão'],
      ['referencia', 'C · Sinal disponível no treinamento dos dois fluxos', 'c10', 'O histórico inclui a resposta observada de cada exemplo; a perda mede a diferença relevante para cada tarefa.', 'Comparação da estimativa com o alvo registrado'],
    ], { referencia: ['situacao', 'duracao'] }, [['desvio', 'Recompensa por ações sucessivas que alteram o ambiente']]),
    scenario('fila', 'r2.1', 'Número nem sempre é quantidade', 'Num histórico de atendimento, o código 0 identifica retirada presencial e 1 entrega domiciliar. Também está registrado o tempo de espera de cada protocolo em minutos. Monte os dois fluxos e indique por que as duas previsões numéricas representam tarefas diferentes.', [
      ['via', 'Prever 0 ou 1 para um novo protocolo', 'c11', 'Cada número identifica uma categoria; a diferença aritmética entre 0 e 1 não é uma medida da modalidade.', 'Classificação pelo código da modalidade'],
      ['tempo', 'Prever a espera em minutos para um novo protocolo', 'c12', 'Minutos são uma medida numérica; o objetivo é estimar o valor e não escolher uma faixa.', 'Regressão para estimar uma duração'],
      ['sentido', 'Critério para distinguir as tarefas', 'r2.1', 'As duas têm alvos conhecidos. O significado do alvo, e não o formato usado para armazená-lo, distingue as tarefas.', 'Código identifica uma classe; unidade de tempo mede uma grandeza'],
    ], { sentido: ['via', 'tempo'] }, [['desvio', 'Qualquer alvo armazenado como número torna ambas tarefas de regressão']]),
  ],
  'r3.1': [
    scenario('bibliotecas', 'r3.1', 'Perfis de uso das bibliotecas', 'Uma rede tem horários e tipos de empréstimo. Ninguém classificou os leitores. O relatório deseja reunir leitores com comportamentos semelhantes sem impor categorias prévias. Monte o caminho da entrada ao resultado e indique o que muda se a rede passar a fornecer categorias corretas para cada leitor no treino.', [
      ['entrada', 'Material observado antes da análise', 'r3.1', 'Horários e tipos de empréstimo são atributos; não trazem uma resposta esperada para a tarefa.', 'Registros de uso sem perfis atribuídos'],
      ['saida', 'Resultado que se procura obter', 'c16', 'O objetivo é agrupar observações semelhantes sem que o grupo de cada leitor já esteja definido.', 'Grupos descobertos por semelhança'],
      ['nova-meta', 'Nova meta: prever a categoria registrada de um leitor', 'r3.1', 'Se a categoria registrada serve de alvo para aprender a prever, a tarefa passa a ter supervisão.', 'Aprender com pares de atributos e categoria conhecida'],
    ], { 'nova-meta': ['entrada', 'saida'] }, [['desvio', 'A categoria registrada só é recompensa produzida por uma ação do agente']]),
    scenario('sensores', 'r3.1', 'Leituras raras sem gabarito', 'Um centro tem medidas de ruído e temperatura, mas nenhuma etiqueta de falha. Quer localizar combinações muito além do comportamento habitual. Faça os encaixes e decida como interpretar o aviso antes de enviar uma equipe.', [
      ['entrada', 'O que chega ao algoritmo', 'r3.1', 'Há medidas observadas por intervalo, mas não um rótulo de falha por registro.', 'Medições sem resposta externa para cada caso'],
      ['saida', 'O que serve de base para localizar desvios', 'c16', 'O algoritmo primeiro identifica regularidades nos dados; o aviso aponta uma observação que foge do padrão.', 'Estrutura habitual inferida das medições'],
      ['decisao', 'O que um aviso permite concluir', 'r3.1', 'Uma anomalia é um desvio em relação ao padrão observado; o dado isolado não comprova falha e deve ser investigado.', 'Priorizar a verificação da leitura, sem tratá-la como diagnóstico'],
    ], { decisao: ['entrada', 'saida'] }, [['desvio', 'Considerar o aviso confirmação de falha, como se houvesse classe externa validada']]),
  ],
  'r4.1': [
    scenario('entregas', 'r4.1', 'Duas decisões num percurso', 'Num jogo, a Via do Mercado rende +7 ao entrar e custa 5 no fim. A Via da Praça rende +2 ao entrar e +4 no fim. Monte os eventos das duas vias. Considere a soma sem desconto como objetivo e encaixe a escolha.', [
      ['inicio-a', 'Via do Mercado · chegada ao primeiro posto', 'r4.1', 'O primeiro posto dá um ganho imediato de sete pontos.', 'Crédito de 7 pontos'],
      ['inicio-b', 'Via da Praça · chegada ao primeiro posto', 'r4.1', 'O primeiro posto dá dois pontos, um ganho imediato menor.', 'Crédito de 2 pontos'],
      ['fim-a', 'Via do Mercado · chegada ao destino', 'r4.1', 'O evento final retira cinco pontos do retorno.', 'Débito de 5 pontos'],
      ['fim-b', 'Via da Praça · chegada ao destino', 'r4.1', 'O evento final adiciona quatro pontos ao retorno.', 'Crédito de 4 pontos'],
      ['acao', 'Decisão para maximizar a soma dos dois eventos', 'c26', 'A Via da Praça rende 2 + 4 = 6. A Via do Mercado rende 7 − 5 = 2. A maior recompensa inicial não dá o maior retorno.', 'Escolher a Via da Praça'],
    ], { acao: ['inicio-a', 'inicio-b', 'fim-a', 'fim-b'] }, [['escolha-bis', 'Escolher a Via do Mercado'], ['desvio', 'As duas vias têm o mesmo retorno acumulado']]),
    scenario('manutencao', 'r4.1', 'Custo agora e retorno depois', 'Em uma simulação, revisar já custa 3 pontos e rende 10 no próximo ciclo. Adiar rende 2 agora e custa 4 no próximo ciclo. Monte os quatro eventos. A política considera a soma dos dois passos, sem desconto.', [
      ['agora-a', 'Revisar já · passo atual', 'r4.1', 'O custo inicial reduz a recompensa imediata.', 'Perda de 3 pontos'],
      ['agora-b', 'Adiar · passo atual', 'r4.1', 'Adiar produz ganho imediato de dois pontos.', 'Ganho de 2 pontos'],
      ['depois-a', 'Revisar já · ciclo seguinte', 'r4.1', 'A recompensa posterior é dez pontos.', 'Ganho de 10 pontos'],
      ['depois-b', 'Adiar · ciclo seguinte', 'r4.1', 'A consequência desfavorável só aparece depois.', 'Perda de 4 pontos'],
      ['acao', 'Decisão que maximiza o retorno acumulado', 'c26', 'Revisar já produz −3 + 10 = 7; adiar produz 2 − 4 = −2. O melhor retorno ocorre apesar do custo inicial.', 'Revisar já'],
    ], { acao: ['agora-a', 'agora-b', 'depois-a', 'depois-b'] }, [['escolha-bis', 'Adiar'], ['desvio', 'Qualquer opção maximiza igualmente o retorno']]),
  ],
  'r5.1': [
    scenario('parques', 'r5.1', 'Três equipes de manutenção', 'Uma prefeitura usa o mesmo domínio para três tarefas: prever o tipo de reparo a partir de ordens já classificadas; procurar perfis de uso em registros sem classes; ajustar um robô de limpeza em simulação, com pontos por área limpa e penalidade por colisão. Identifique o paradigma de cada tarefa e diga por que os dados não são intercambiáveis.', [
      ['ordens', 'Prever o tipo de reparo de uma nova ordem', 'c34', 'Os exemplos vêm com o tipo correto de reparo, usado como alvo.', 'Supervisionado'],
      ['registros', 'Descobrir perfis sem classes informadas', 'c35', 'Não há saída-alvo por registro; o objetivo é descobrir estrutura.', 'Não supervisionado'],
      ['robo', 'Ajustar o comportamento do robô na simulação', 'c36', 'O agente executa ações e recebe recompensas ou penalidades pelos seus efeitos.', 'Por reforço'],
      ['criterio', 'O que distingue as três tarefas', 'r5.1', 'O domínio pode coincidir, mas o mecanismo de ajuste depende da informação de referência disponível em cada fluxo.', 'Alvo por exemplo, estrutura intrínseca ou consequência de uma ação'],
    ], { criterio: ['ordens', 'registros', 'robo'] }, [['desvio', 'O algoritmo é o mesmo nas três tarefas porque os dados pertencem ao mesmo domínio']]),
    scenario('transporte', 'r5.1', 'O sinal muda, o domínio não', 'Planejadores querem prever lotação com contagens históricas, formar grupos de linhas a partir de seus atributos sem rótulos e testar ajustes sucessivos de intervalo num simulador com pontuação pela qualidade do serviço. Encaixe os três tipos de evidência e conclua como o critério muda da primeira para a terceira tarefa.', [
      ['contagens', 'Prever a lotação observada a partir do histórico', 'c34', 'A contagem conhecida de cada viagem orienta a previsão supervisionada.', 'Valor-alvo conhecido para cada exemplo'],
      ['linhas', 'Descobrir famílias de linhas com perfis semelhantes', 'c35', 'A estrutura é inferida dos atributos; não há grupos fornecidos para comparar as previsões.', 'Atributos sem uma família correta fornecida'],
      ['intervalo', 'Ajustar intervalos de modo sucessivo no simulador', 'c36', 'O sinal decorre da interação e avalia a sequência de decisões, sem indicar um único intervalo certo por caso.', 'Retorno associado às ações'],
      ['criterio', 'Diferença entre os sinais da primeira e da terceira tarefa', 'r5.1', 'A previsão da lotação compara com um resultado já observado. A política de ajuste é orientada pelas consequências de agir.', 'Erro diante do alvo na previsão; qualidade da trajetória no controle'],
    ], { criterio: ['contagens', 'linhas', 'intervalo'] }, [['desvio', 'Os dois sinais são valores numéricos e, portanto, funcionam como alvos de regressão']]),
  ],
};
