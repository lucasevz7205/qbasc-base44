import mapa from '../../data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import cartoes from '../../data/kits/rf/rf-1-2/cartoes.json' with { type: 'json' };
import itens from '../../data/kits/rf/rf-1-2/itens.json' with { type: 'json' };
import { BRANCO, reduzirCtc } from '../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';

const boards = {
  r1: {
    prompt: 'Uma emissora está construindo um reconhecedor end-to-end. Relacione o objetivo do treino, uma opção para preparar a entrada e o problema que liga os quadros ao texto.',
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
    prompt: 'Monte o fluxo de um RNN-T para legendagem ao vivo. Encaixe as duas entradas que alimentam a decisão conjunta, o que acontece ao sair um branco e como o texto chega enquanto a fala continua.',
    slots: [
      ['Entrada acústica da rede conjunta', 'r3.1', 'Representação do quadro pelo codificador.'],
      ['Entrada textual da rede conjunta', 'r3.1', 'Histórico de símbolos representado pela rede de predição.'],
      ['Emissão de branco', 'r3.2', 'Avançar um quadro sem acrescentar símbolo à legenda.'],
      ['Uso com áudio em chegada', 'r3.3', 'Entregar hipóteses parciais ao longo da transmissão.'],
    ],
    feedback: 'A rede conjunta combina quadro e histórico. O branco avança o tempo acústico e o processamento incremental permite entregar hipóteses parciais.',
  },
  r4: {
    prompt: 'O Whisper já escreveu “a sessão”. Monte o que alimenta a próxima emissão e ligue essa arquitetura à sua consequência para a validação do texto.',
    slots: [
      ['Evidência da gravação', 'r4.1', 'Representações do trecho consultadas via atenção.'],
      ['Contexto para gerar o próximo token', 'r4.2', 'Prefixo “a sessão” produzido pelo decodificador.'],
      ['Limite da hipótese gerada', 'r4.3', 'Uma continuação fluente pode carecer de apoio acústico.'],
    ],
    feedback: 'A atenção fornece evidência do áudio e o prefixo condiciona a próxima emissão. A fluência depende também do contexto textual, por isso a hipótese precisa de apoio acústico.',
  },
  r5: {
    prompt: 'Monte a comparação técnica de três decisões de projeto. Relacione o papel do codificador e as duas formas de aproveitar dados de fala.',
    slots: [
      ['Representar pistas locais e distantes com Conformer', 'r5.1', 'Combinar convolução e autoatenção no codificador.'],
      ['Aprender representações com áudio sem texto', 'r5.2', 'Pré-treinar wav2vec 2.0 e depois ajustar com fala transcrita.'],
      ['Aproveitar pares áudio–texto de qualidade variável', 'r5.3', 'Treinar Whisper em grande escala com transcrições disponíveis.'],
    ],
    feedback: 'Conformer resolve uma escolha de arquitetura. O pré-treino de wav2vec 2.0 e a supervisão fraca do Whisper resolvem escolhas diferentes de dados.',
  },
  r6: {
    prompt: 'Durante uma suspensão de sessão, um reconhecedor end-to-end gera uma frase fluente. Monte o diagnóstico e o caminho de verificação no quadro.',
    slots: [
      ['Vantagem que a equipe mantém', 'r6.1', 'Um reconhecedor com otimização conjunta.'],
      ['Como a frase pode ter surgido', 'r6.2', 'O prefixo textual sustenta uma continuação com pouca evidência de fala.'],
      ['Prevenir antes da decodificação', 'r6.3', 'Detectar atividade de voz para reduzir trechos sem fala.'],
      ['Validar a frase depois da decodificação', 'r6.3', 'Conferir a hipótese no áudio de origem.'],
    ],
    feedback: 'A detecção de voz reduz a exposição a trechos sem fala. A revisão no áudio verifica se há evidência para a frase gerada.',
  },
};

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
    ...(board.slots && { puzzle: {
      id: 'rf-1-2-' + topic.id,
      layout: 'matrix',
      reviewTogether: true,
      instruction: board.prompt + ' Selecione ou arraste cada peça até seu encaixe.',
      slots: board.slots.map(([label, , piece], index) => ({
        id: 'slot-' + index, label, expected: 'piece-' + index, explanation: label + ' — ' + piece,
      })),
      pieces: board.slots.map(([, nodeId, label], index) => ({ id: 'piece-' + index, nodeId, label })),
    } }),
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
