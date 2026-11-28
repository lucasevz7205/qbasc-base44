// Each result uses the conditions supplied by two or more named board slots.
const conclusions = {
  'ti52-conceito': [['padroes', 'regras'], 'O que permite prever em uma situação sem regra escrita para ela?',
    'Aplicar ao novo caso uma regularidade encontrada nos dados.',
    'Aplicar uma regra específica que já foi programada para a nova situação.',
    'Como não há regra escrita para cada situação, a previsão usa padrões que o modelo aprendeu dos dados.'],
  'ti52-supervisionado': [['classe', 'valor', 'erro'], 'Por que os dois modelos são supervisionados apesar de terem saídas diferentes?',
    'Ambos comparam com um alvo conhecido. A categoria é classificação; o preço é regressão.',
    'Só a categoria permite comparar com um alvo conhecido; estimar preço dispensa rótulos.',
    'O alvo de referência permite medir o erro nos dois casos. É o formato do alvo, e não a existência dele, que distingue classificação de regressão.'],
  'ti52-estrutura': [['entrada', 'saida'], 'O que se pode afirmar sobre os perfis produzidos na análise?',
    'Os perfis são estruturas descobertas nos registros, não categorias fornecidas antes do treino.',
    'Os perfis são categorias corretas que a equipe forneceu junto de cada registro.',
    'A equipe fornece apenas atributos. Os grupos aparecem como resultado, não como rótulos de entrada.'],
  'ti52-tarefas': [['grupos', 'dimensoes'], 'É possível resumir cada registro sem produzir uma divisão em grupos?',
    'Sim. Reduzir a dimensão muda a representação do registro; agrupar cria conjuntos de registros.',
    'Não. Reduzir a dimensão exige que cada registro passe a pertencer a um grupo.',
    'Os dois encaixes têm propósitos diferentes mesmo quando usam os mesmos dados sem rótulos.'],
  'ti52-aplicacoes': [['controle', 'alinhamento'], 'Mesmo com objetivos diferentes, o que orienta o ajuste nos dois casos?',
    'O ajuste usa consequências ou avaliações das decisões já tomadas.',
    'O ajuste depende de uma classe correta previamente fornecida para cada decisão.',
    'O efeito de um controle físico e a avaliação de respostas podem orientar decisões posteriores; não são rótulos de classes previamente atribuídos.'],
  'ti52-sinais': [['rotulo', 'recompensa'], 'O que distingue um alvo conhecido de uma recompensa por agir?',
    'O alvo serve de referência da previsão; a recompensa avalia uma consequência e orienta a política.',
    'Os dois sinais são classes corretas fornecidas junto da entrada antes da ação.',
    'O erro diante do alvo é próprio do supervisionado. O reforço usa a recompensa recebida na interação.'],
  'ti52-cozinha': [['prato', 'clientes'], 'O que muda quando o prato de referência é substituído apenas pela avaliação depois do serviço?',
    'Sai a comparação com um alvo já disponível; entra o retorno das ações que orienta novas escolhas.',
    'Muda o prato esperado, mas o cozinheiro continua recebendo o alvo correto antes de cada serviço.',
    'O alvo disponível antes da ação é diferente da avaliação que só aparece como consequência de servir.'],
  'ti53-conceito': [['conteudo', 'variacao'], 'O que explica duas amostras novas plausíveis obtidas com o mesmo comando?',
    'O modelo amostra padrões aprendidos e pode produzir mais de uma saída, sem repetir literalmente a base.',
    'Cada comando recupera um único registro da base, por isso as duas saídas devem ser idênticas.',
    'A novidade do conteúdo decorre da geração a partir de padrões; a amostragem probabilística admite variação.'],
  'ti53-arquiteturas': [['atencao', 'autorregressao'], 'Como o contexto muda depois que o decodificador gera um token?',
    'O token novo entra no contexto e pode receber atenção quando o modelo prevê o seguinte.',
    'O token novo fica fora do contexto: a atenção considera apenas o comando original.',
    'A autorregressão acrescenta a própria saída ao contexto. A atenção pondera os elementos do contexto atualizado.'],
  'ti53-ferramentas': [['inpainting', 'outpainting'], 'Qual é o fluxo para preencher um buraco central e depois ampliar o limite da cena?',
    'Preencher o interior com inpainting e estender a moldura com outpainting.',
    'Ampliar o centro com outpainting e estender a moldura com inpainting.',
    'O primeiro pedido se limita ao interior da imagem; o segundo cria conteúdo além da moldura.'],
  'ti53-casos': [['controle', 'auditoria'], 'O que muda entre sinalizar pagamentos incomuns e preparar uma síntese de achados?',
    'A fiscalização usa o desvio como pista; a síntese redige achados que a equipe já documentou.',
    'Nas duas tarefas, redigir a síntese substitui a apuração dos pagamentos incomuns.',
    'Detectar um padrão incomum apoia a apuração. Redigir o achado pressupõe que a equipe já o documentou.'],
  'ti53-riscos': [['alucinacao', 'desatualizacao'], 'Por que verificar se a fonte existe não encerra a revisão do caso?',
    'Uma referência inventada precisa ser confirmada; uma informação antiga também precisa ser atualizada.',
    'Se a referência existir, sua atualidade fica confirmada e não exige outra verificação.',
    'Existência e atualidade são verificações diferentes: corrigem, respectivamente, invenção e defasagem de informação.'],
  'ti53-governanca': [['validacao', 'vigilancia'], 'Que controle é necessário quando a decisão não pode produzir efeito antes da revisão humana?',
    'Validação pela pessoa antes do efeito; vigiar um fluxo autônomo não substitui essa autorização.',
    'Vigiar o fluxo enquanto ele age já equivale a autorizar cada decisão antes do efeito.',
    'No human-in-the-loop a validação é parte da decisão. No human-on-the-loop a pessoa supervisiona um fluxo que pode continuar operando.'],
};

export function withTiConclusion(puzzle) {
  if(puzzle.id === 'ti52-rotas'){
    // The first two totals derive from rewards; the last two comparisons derive from those entries.
    const dependencies = {
      'saldo-atalho': ['bonus', 'colisao'], 'saldo-rampa': ['subida', 'entrega'],
      imediato: ['bonus', 'subida'], politica: ['saldo-atalho', 'saldo-rampa'],
    };
    return { ...puzzle,
      slots: puzzle.slots.map(slot => dependencies[slot.expected]
        ? { ...slot, dependsOn: dependencies[slot.expected].map(id => 'encaixe-' + id) }
        : slot),
      // An unused but plausible outcome prevents elimination from revealing the comparison.
      pieces: [...puzzle.pieces, { id: 'saldo-igual', label: 'Mesmo retorno acumulado nas duas rotas' }],
    };
  }
  const conclusion = conclusions[puzzle.id];
  if(!conclusion) return puzzle;
  const [inputs, label, result, distractor, explanation] = conclusion;
  return { ...puzzle,
    instruction: puzzle.instruction + ' Use os encaixes para completar a conclusão no mesmo quadro.',
    slots: [...puzzle.slots, { id: 'fecho-ti', label: 'Conclusão · ' + label, expected: 'resultado-ti',
      dependsOn: inputs.map(id => 'encaixe-' + id), explanation }],
    pieces: [...puzzle.pieces, { id: 'resultado-ti', label: result }, { id: 'desvio-ti', label: distractor }],
  };
}

export function withTiGenDiscConclusion(stage) {
  if(stage.id !== 'matriz') return stage;
  // Replace the two function slots in-place so both matrix columns keep their layout.
  const rules = {
    'm-fun-d': { dependsOn: ['m-prob-d','m-apr-d'], label: 'Conclusão · qual uso decorre do que este modelo estima e aprende?' },
    'm-fun-g': { dependsOn: ['m-prob-g','m-apr-g'], label: 'Conclusão · qual uso decorre do que este modelo estima e aprende?' },
  };
  return { ...stage,
    instruction: stage.instruction + ' Combine probabilidade e estrutura aprendida para concluir a função nas duas colunas.',
    slots: stage.slots.map(slot => rules[slot.id] ? { ...slot, ...rules[slot.id] } : slot),
    pieces: [...stage.pieces, { id: 'memorizar-ti', label: 'Reproduzir obrigatoriamente os registros de treino, sem inferir nem gerar' }],
  };
}
