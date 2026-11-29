import mapa from '../../data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import cartoes from '../../data/kits/rf/rf-1-2/cartoes.json' with { type: 'json' };
import itens from '../../data/kits/rf/rf-1-2/itens.json' with { type: 'json' };
import { BRANCO, reduzirCtc } from '../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';

const boards = {
  r1: {
    prompt: 'Uma emissora está construindo um reconhecedor end-to-end. Relacione o objetivo do treino, o preparo da entrada e o alinhamento. Depois, encaixe a recomendação para testar o desenho.',
    slots: [
      ['Preparação da entrada', 'r1.2', 'Converter o áudio em espectrograma log-Mel.'],
      ['Objetivo do reconhecedor', 'r1.1', 'Aprender com pares áudio–texto em um objetivo conjunto.'],
      ['Relação entrada–saída', 'r1.3', 'Alinhar muitos quadros a uma sequência mais curta de símbolos.'],
    ],
    feedback: 'O pré-processamento prepara a entrada, o treino conjunto define o reconhecedor e o alinhamento liga quadros e símbolos de comprimentos diferentes.',
  },
  r2: {
    prompt: 'O reconhecedor CTC foi treinado com pares de áudio e transcrição sem timestamps por letra. Na saída por quadro, cada rótulo é previsto sem consultar os anteriores, dado o áudio. Reduza este caminho quadro a quadro. Una as ocorrências adjacentes do mesmo rótulo e, em seguida, retire os grupos de branco (∅) para produzir o texto.',
    path: ['M', 'M', BRANCO, 'M', 'A', 'A', BRANCO, BRANCO],
    nodes: ['r2.1', 'r2.2', 'r2.3', 'r2.4'],
    feedback: 'O branco que fica entre os dois grupos de M mantém as duas ocorrências separadas na fusão. O branco some do texto depois dessa etapa.',
  },
  r3: {
    prompt: 'Monte o fluxo de um RNN-T para legendagem ao vivo. Encaixe as duas entradas que alimentam a decisão conjunta, o que acontece ao sair um branco e como o texto chega enquanto a fala continua. Neste instante a emissão é branco e a fala prossegue; monte o que o sistema deve entregar e manter para o quadro seguinte.',
    slots: [
      ['Entrada acústica da rede conjunta', 'r3.1', 'Representação do quadro pelo codificador.'],
      ['Entrada textual da rede conjunta', 'r3.1', 'Histórico de símbolos representado pela rede de predição.'],
      ['Emissão de branco', 'r3.2', 'Avançar um quadro sem acrescentar símbolo à legenda.'],
      ['Uso com áudio em chegada', 'r3.3', 'Entregar hipóteses parciais ao longo da transmissão.'],
    ],
    feedback: 'A rede conjunta combina quadro e histórico. O branco avança o tempo acústico e o processamento incremental permite entregar hipóteses parciais.',
  },
  r4: {
    prompt: 'No Whisper, “a sessão” corresponde à fala já conferida. A continuação soa plausível no texto, mas o trecho seguinte da gravação está encoberto por ruído. Monte a origem das duas evidências e o encaminhamento da revisão.',
    slots: [
      ['Evidência da gravação', 'r4.1', 'A atenção consulta as representações do trecho seguinte, sem evidência suficiente para confirmar palavras.'],
      ['Contexto para gerar o próximo token', 'r4.2', 'Prefixo “a sessão” produzido pelo decodificador.'],
      ['Limite da hipótese gerada', 'r4.3', 'Uma continuação fluente pode carecer de apoio acústico.'],
    ],
    feedback: 'A atenção fornece evidência do áudio e o prefixo condiciona a próxima emissão. A fluência depende também do contexto textual, por isso a hipótese precisa de apoio acústico.',
  },
  r5: {
    prompt: 'A equipe precisa captar pistas locais e distantes. Um acervo tem só gravações; outro tem muito áudio com legendas imperfeitas. Monte o papel do codificador, a estratégia para cada acervo e o plano que aproveita os dois.',
    slots: [
      ['Representar pistas locais e distantes com Conformer', 'r5.1', 'Combinar convolução e autoatenção no codificador.'],
      ['Aprender representações com áudio sem texto', 'r5.2', 'Pré-treinar wav2vec 2.0 e depois ajustar com fala transcrita.'],
      ['Aproveitar pares áudio–texto de qualidade variável', 'r5.3', 'Treinar Whisper em grande escala com transcrições disponíveis.'],
    ],
    feedback: 'Conformer resolve uma escolha de arquitetura. O pré-treino de wav2vec 2.0 e a supervisão fraca do Whisper resolvem escolhas diferentes de dados.',
  },
  r6: {
    prompt: 'Durante uma suspensão de sessão, o reconhecedor end-to-end gera uma frase fluente. A revisão encontrou apenas uma pausa sem fala no trecho correspondente. Monte o diagnóstico, a verificação e o encaminhamento para a publicação e o próximo lote.',
    slots: [
      ['Vantagem que a equipe mantém', 'r6.1', 'Um reconhecedor com otimização conjunta.'],
      ['Como a frase pode ter surgido', 'r6.2', 'O prefixo textual sustenta uma continuação com pouca evidência de fala.'],
      ['Prevenir antes da decodificação', 'r6.3', 'Detectar atividade de voz para reduzir trechos sem fala.'],
      ['Validar a frase depois da decodificação', 'r6.3', 'Conferir a hipótese no áudio de origem.'],
    ],
    feedback: 'A detecção de voz reduz a exposição a trechos sem fala. A revisão no áudio verifica se há evidência para a frase gerada.',
  },
};

// The terminal placement synthesizes the same evidence as the rest of the board.
// Its dependencies are local slot IDs; distractors stay in the same draggable tray.
const conclusions = {
  r1: {
    label: 'Recomendação para testar o desenho',
    dependsOn: [0, 1, 2],
    result: 'Manter o espectrograma e o treino conjunto; testar se o reconhecedor alinha trechos com muito mais quadros que símbolos.',
    distractors: [
      'Manter o treino conjunto, mas retirar o espectrograma por ser incompatível com essa arquitetura e emitir um símbolo para cada quadro.',
      'Manter o espectrograma e o ajuste separado dos módulos; tratar o alinhamento como evidência suficiente de treino conjunto.',
    ],
    explanation: 'O espectrograma prepara a entrada, sem impedir treino conjunto. A quantidade desigual de quadros e símbolos torna o alinhamento um ponto do teste, não uma razão para igualar as duas sequências.',
  },
  r3: {
    label: 'Entrega da legenda e estado para o próximo quadro',
    dependsOn: [0, 1, 2, 3],
    result: 'Manter a legenda parcial sem acrescentar símbolo; usar o quadro acústico seguinte com o mesmo histórico textual.',
    distractors: [
      'Manter a legenda parcial, mas repetir o quadro atual e acrescentar o branco ao histórico de símbolos.',
      'Avançar ao quadro seguinte e usar só a informação acústica, retendo a legenda até o fim da fala.',
    ],
    explanation: 'O branco avança a entrada sem acrescentar texto, portanto o histórico da rede de predição não muda. A rede conjunta combina esse histórico com a representação do novo quadro, e o fluxo continua entregando a legenda parcial.',
  },
  r4: {
    label: 'Encaminhamento antes de publicar a transcrição',
    dependsOn: [0, 1, 2],
    result: 'Preservar o trecho já conferido e marcar a continuação incerta para cotejo com o áudio.',
    distractors: [
      'Preservar o trecho já conferido e aceitar também a continuação: a hipótese textual é coerente com a abertura.',
      'Descartar igualmente a abertura conferida e a continuação: a incerteza no trecho seguinte anula todo o prefixo.',
    ],
    explanation: 'O prefixo confirmado continua sustentado. Ele também condiciona a próxima saída e pode torná-la fluente mesmo quando a atenção encontra pouca evidência de fala no trecho seguinte.',
  },
  r5: {
    label: 'Plano para a arquitetura e os dois acervos',
    dependsOn: [0, 1, 2],
    result: 'Tratar Conformer como escolha de codificador; pré-treinar wav2vec 2.0 nas gravações sem texto e aproveitar os pares imperfeitos na estratégia Whisper.',
    distractors: [
      'Tratar Conformer como escolha de codificador; usar o acervo só de áudio para treinar Whisper e os pares imperfeitos apenas para o pré-treino sem rótulos do wav2vec 2.0.',
      'Pré-treinar wav2vec 2.0 no áudio e treinar Whisper nos pares, mas usar a autoatenção do Conformer como a fonte das transcrições de treino.',
    ],
    explanation: 'Convolução e autoatenção resolvem o recorte acústico do codificador. As gravações sem texto permitem pré-treino autossupervisionado, e os pares existentes oferecem outro sinal: supervisão fraca em escala.',
  },
  r6: {
    label: 'Decisão para este registro e medidas para o próximo lote',
    dependsOn: [0, 1, 2, 3],
    result: 'Não publicar a frase sem apoio acústico; conservar o modelo e combinar detecção de voz antes da decodificação com revisão do áudio depois.',
    distractors: [
      'Não publicar a frase isolada; no próximo lote, considerar a detecção de voz suficiente e eliminar a revisão do áudio.',
      'Conservar o modelo, publicar a frase plausível e só consultar o áudio quando a saída tiver erros gramaticais.',
    ],
    explanation: 'A rede pode inventar uma continuação a partir do contexto, e a revisão não encontrou fala correspondente. A detecção de voz diminui a exposição ao problema, sem provar fidelidade; conservar o treino conjunto é compatível com usar as duas defesas.',
  },
};

function associationWithConclusion(topic, board) {
  const conclusion = conclusions[topic.id];
  const evidenceSlots = board.slots.map(([label, , piece], index) => ({
    id: 'slot-' + index, label, expected: 'piece-' + index, explanation: label + ' — ' + piece,
  }));
  const evidencePieces = board.slots.map(([, nodeId, label], index) => ({ id: 'piece-' + index, nodeId, label }));
  const dependsOn = conclusion.dependsOn.map(index => evidenceSlots[index].id);
  const evidenceSourceIds = [...new Set(conclusion.dependsOn.map(index => evidencePieces[index].nodeId))];
  return {
    id: 'rf-1-2-' + topic.id,
    layout: 'matrix',
    reviewTogether: true,
    instruction: board.prompt + ' Selecione ou arraste cada peça. Complete as evidências antes de encaixar o desfecho; deixe de fora o que não se aplica.',
    slots: [...evidenceSlots, {
      id: 'desfecho', label: conclusion.label, expected: 'desfecho-previsto', dependsOn,
      explanation: conclusion.explanation,
    }],
    pieces: [...evidencePieces,
      { id: 'desfecho-previsto', label: conclusion.result, kind: 'conclusion', sourceIds: evidenceSourceIds },
      ...conclusion.distractors.map((label, index) => ({ id: 'desfecho-' + index, label, kind: 'conclusion' })),
    ],
  };
}

export const RF_ASR_TOPICS = mapa.ramos.map(topic => {
  const board = boards[topic.id];
  const nodeIds = [...new Set(board.nodes ?? board.slots.map(([, nodeId]) => nodeId))];
  const nodes = topic.f.filter(node => nodeIds.includes(node.id));
  const cards = nodes.map(node => cartoes.find(card => card.no === node.id));
  const items = itens.filter(item => item.no === topic.id).slice(0, 2);
  if (nodes.length !== topic.f.length || nodes.length !== nodeIds.length ||
      !nodes.every(node => node.x?.src && node.x?.e) ||
      cards.some(card => !card) || items.length !== 2) {
    throw new Error('RF 1.2: mapa, cartão ou item ausente em ' + topic.id);
  }
  return {
    ...board,
    id: topic.id,
    title: topic.t,
    reference: topic.x.src,
    explanation: topic.x.e,
    ...(board.slots && { puzzle: associationWithConclusion(topic, board) }),
    sources: nodes.map(node => ({ id: node.id, title: node.t, reference: node.x.src })),
    cards,
    items,
  };
});

export function shuffleAsrPieces(pieces, random = Math.random) {
  const shuffled = [...pieces];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function groupCtcFrames(path, joined) {
  const groups = [];
  path.forEach((label, i) => {
    if (i > 0 && joined.includes(i)) groups.at(-1).labels.push(label);
    else groups.push({ start: i, labels: [label] });
  });
  return groups;
}

export function gradeCtcPath(path, joined, removed) {
  const groups = groupCtcFrames(path, joined);
  const mergedCorrectly = path.slice(1).every((label, i) =>
    joined.includes(i + 1) === (label === path[i]));
  const removedCorrectly = groups.every(group =>
    removed.includes(group.start) === (group.labels[0] === BRANCO));
  return {
    correct: mergedCorrectly && removedCorrectly,
    assembled: groups.filter(group => !removed.includes(group.start))
      .map(group => group.labels[0]).join(''),
    ...reduzirCtc(path),
  };
}

const rfTopicByRawNode = new Map(mapa.ramos.flatMap(topic =>
  [topic, ...topic.f].map(node => [node.id, topic.id])));

// Resolve a stable canonical or effective map node, never by title or position.
export function rfAsrBoardNode(nodeId, data) {
  if (!nodeId) return null;
  if (rfTopicByRawNode.has(nodeId)) return rfTopicByRawNode.get(nodeId);
  const candidates = (data?.mindMaps ?? []).filter(map => map.subjectId === 'rf' && map.topicId === 'rf-1-2')
    .flatMap(map => map.nodes.filter(node => node.id === nodeId));
  if (candidates.length !== 1) return null;
  const rawId = data.concepts?.[nodeId]?.nexo?.rawId;
  return rfTopicByRawNode.get(rawId) ?? null;
}
