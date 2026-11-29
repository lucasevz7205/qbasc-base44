import mapa from '../../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import { vincular, item } from './modelo.js';
import { ti52Boards } from './ti-5-2-quadros.js';
import { ti52Scenarios } from './ti-5-2-cenarios.js';

function ficha(id, explicacao, visual, d0, d7) {
  return { id, explicacao, visual, boards: [ti52Boards[id], ...(ti52Scenarios[id] ?? [])], d0, d7 };
}

export const ti = vincular(mapa, {
  titulo: 'TI 5.2 · Paradigmas de aprendizado de máquina',
  introducao: 'Compare os dados disponíveis, o sinal que orienta o ajuste e a tarefa esperada antes de escolher um paradigma.',
  inicio: ['r5.1'],
  nos: [
    ficha('r1.1', 'Um sistema com regras manuais segue condições definidas anteriormente. Um modelo de aprendizado ajusta seu comportamento com exemplos, padrões observados nos dados ou experiência de interação com o ambiente.',
      [['Regra fixa', 'A decisão foi escrita explicitamente.'], ['Aprendizado', 'O comportamento muda em função do sinal disponível no treinamento.']],
      item('Um sistema que apenas executa regras escritas para todas as situações de interesse, sem ajustar o comportamento a partir de dados, exemplifica o aprendizado de máquina descrito na aula.', 'E', 'F3', 'A característica distintiva é ajustar o comportamento a partir de dados, experiência ou sinais de aprendizado.'),
      item('A presença de rótulos, a ausência de saídas conhecidas e a interação com recompensas são sinais que ajudam a distinguir os três paradigmas estudados.', 'C', 'V1', 'O mapa contrasta exatamente os três tipos de sinal.')),
    ficha('r2.1', 'Com pares de entrada e resposta conhecida, o modelo supervisionado compara a previsão com o alvo durante o treino. Classes discretas indicam classificação. Prever uma quantidade numérica é regressão.',
      [['Entrada', 'Características do exemplo.'], ['Alvo', 'Classe ou valor numérico já conhecido para o treinamento.'], ['Ajuste', 'A previsão é comparada com o alvo.']],
      item('Uma base de treinos já identifica cada documento como prioritário ou não prioritário. Aprender a prever essa categoria é uma tarefa de classificação supervisionada.', 'C', 'V1', 'O alvo apresentado para cada exemplo é uma classe discreta.'),
      item('Se um modelo é treinado com tempos de espera conhecidos e deve prever a duração em minutos, a tarefa de previsão do valor é classificação.', 'E', 'F3', 'Prever um valor numérico é regressão. Classificação teria classes discretas como saída.')),
    ficha('r3.1', 'Sem uma resposta conhecida para cada exemplo, o objetivo pode ser revelar estruturas ou regularidades nos dados. Os grupos descobertos são uma saída da análise.',
      [['Registros', 'Atributos sem uma classe correta fornecida.'], ['Estrutura', 'Grupos ou padrões encontrados a partir dos atributos.']],
      item('Segmentar registros em perfis semelhantes, sem que os perfis corretos estejam previamente associados aos exemplos, é uma aplicação compatível com o aprendizado não supervisionado.', 'C', 'V1', 'O modelo procura estrutura nos atributos disponíveis, sem saída correta fornecida.'),
      item('Quando um algoritmo descobre grupos nos dados e depois os numera, a numeração comprova que os exemplos usados no treino já eram rotulados.', 'E', 'F6', 'A identificação dos grupos foi produzida depois pela análise. Isso não fornece rótulos prévios de treinamento.')),
    ficha('r3.2', 'Agrupamento, detecção de anomalias e redução de dimensionalidade são exemplos do mapa. Identifique primeiro se a equipe quer formar grupos, apontar desvios ou representar os mesmos casos com menos variáveis. O mapa também apresenta o pré-treino em corpora como forma de aprender regularidades da linguagem sem rótulos humanos.',
      [['Agrupamento', 'Reúne observações semelhantes.'], ['Anomalias', 'Sinaliza observações que fogem do padrão aprendido.'], ['Redução de dimensionalidade', 'Representa os dados com menos variáveis.']],
      item('Em um conjunto de sinais sem classe atribuída, buscar padrões de funcionamento para destacar observações muito incomuns é compatível com detecção de anomalias.', 'C', 'V1', 'A tarefa é identificar desvios em relação à regularidade observada.'),
      item('Reunir observações semelhantes em grupos é redução de dimensionalidade, mesmo quando nenhuma variável da representação é reduzida.', 'E', 'F3', 'Formar grupos semelhantes descreve agrupamento. Redução procura representar a entrada em menos dimensões.')),
    ficha('r4.1', 'O agente escolhe uma ação segundo uma política e recebe um sinal do ambiente. Ele procura melhorar o retorno acumulado. Para isso, pode preferir uma ação cuja vantagem aparece só mais tarde.',
      [['Agente → ambiente', 'Escolhe e executa ação.'], ['Ambiente → agente', 'Retorna nova situação e um sinal de recompensa.'], ['Política', 'Define como o agente escolhe ações.']],
      item('Um agente recebe menos recompensa imediatamente ao evitar uma rota arriscada, mas espera obter retorno acumulado maior ao final do percurso. Essa escolha é compatível com aprendizado por reforço.', 'C', 'V1', 'O objetivo pode considerar a sequência de recompensas, e não apenas o ganho imediato.'),
      item('Em aprendizado por reforço, chama-se política o total de recompensas obtido pelo agente ao fim das ações.', 'E', 'F3', 'Política descreve a escolha de ações. As recompensas acumuladas compõem o retorno.')),
    ficha('r4.2', 'Jogos, robótica e controle são exemplos de decisões sucessivas em que um sinal de recompensa pode orientar a política. O material também aponta aplicações no alinhamento de modelos generativos.',
      [['Controle', 'Uma ação afeta estados e recompensas futuras.'], ['Alinhamento', 'O mapa cita reforço entre as técnicas que podem ser usadas no ajuste posterior.']],
      item('Entre as aplicações de aprendizado por reforço descritas no material estão robótica e controle, em que as ações escolhidas influenciam o comportamento futuro do ambiente.', 'C', 'V1', 'A interação e o efeito das ações são coerentes com os exemplos do mapa.'),
      item('A principal aplicação do aprendizado por reforço no recorte da aula é classificar exemplos a partir do gabarito previamente associado a cada entrada.', 'E', 'F3', 'Esse procedimento descreve classificação supervisionada. O reforço usa recompensa de interação.')),
    { ...ficha('r5.1', 'Classifique o cenário pelo sinal de aprendizado. Uma saída conhecida por entrada é um rótulo. Padrões sem saída externa correspondem ao caso não supervisionado. Uma recompensa obtida ao agir orienta o reforço.',
      [['Supervisionado', 'Rótulo → comparar a previsão com a resposta conhecida.'], ['Não supervisionado', 'Sem rótulo → identificar estrutura.'], ['Reforço', 'Recompensa por ação → ajustar política e melhorar retorno.']],
      item('Um valor numérico apresentado como resposta correta por exemplo e um valor recebido como consequência da ação são sinais intercambiáveis para classificar o paradigma de treinamento.', 'E', 'F3', 'O primeiro é um alvo rotulado. O segundo é recompensa ligada a uma ação no ambiente.'),
      item('No agrupamento não supervisionado, encontrar perfis nos dados não exige conhecer um grupo correto para cada observação do conjunto usado na análise.', 'C', 'V1', 'A estrutura é encontrada a partir dos dados sem categorias previamente fornecidas.')),
      saidas: [['r2.1', 'Explorar rótulos'], ['r3.1', 'Explorar dados sem rótulos'], ['r4.1', 'Explorar recompensas']],
    },
    ficha('r5.2', 'A analogia da cozinha ajuda a reconhecer o papel do sinal. Um prato de referência funciona como resposta conhecida. Agrupar ingredientes por semelhança exemplifica descobrir padrões. Aprender a partir das reações de clientes ajuda a lembrar recompensa.',
      [['Prato de referência', 'Exemplo de resultado conhecido.'], ['Ingredientes sem grupos definidos', 'Descoberta de semelhanças.'], ['Reações após servir', 'Consequências que podem orientar as escolhas seguintes.']],
      item('Na analogia da cozinha, um prato de referência entregue previamente exemplifica uma resposta conhecida que orienta a comparação do aprendiz com o resultado desejado.', 'C', 'V1', 'O prato faz o papel do alvo conhecido no exemplo supervisionado.'),
      item('Na analogia, o retorno que um cliente dá após experimentar o prato equivale a fornecer, antes da decisão, a única receita correta para o aprendiz copiar.', 'E', 'F3', 'A reação aparece após a ação e funciona como recompensa, sem prescrever uma saída correta de antemão.')),
  ],
});
