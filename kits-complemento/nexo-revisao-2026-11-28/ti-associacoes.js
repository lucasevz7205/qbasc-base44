import { withTiConclusion } from './ti-conclusoes.js';
import { validPuzzle } from '../../src/lib/nexo/association-puzzle.js';

export function tiKitBoards(mapa, cartoes) {
  const descendants = nodes => nodes.flatMap(node => [node, ...descendants(node.f ?? [])]);
  const nodes = new Map(mapa.ramos.flatMap(root => descendants(root.f ?? []).map(node => [node.id, { node, root }])));
  const prefix = mapa.ramos[0].id.slice(0, -2);
  const cards = new Map(cartoes.map(card => [card.id, card]));
  const nodeId = suffix => prefix + suffix;

  function board(id, anchor, label, instruction, rows, { columns, layout = 'matrix' } = {}) {
    const scope = nodes.get(nodeId(anchor))?.root;
    const slots = [];
    const requiredNodes = new Set([nodeId(anchor)]);
    const pieces = rows.map(([key, cue, evidence, explanation, text]) => {
      const card = cards.get(mapa.topico + '-' + evidence);
      const source = card?.no ?? nodeId(evidence);
      const binding = nodes.get(source);
      if (!binding || binding.root !== scope) throw new Error('Peça fora do Tópico: ' + id + '/' + key);
      requiredNodes.add(source);
      const answer = text ?? card?.resposta.join(' · ') ?? binding.node.n;
      slots.push({ id: 'encaixe-' + key, label: cue, expected: key, explanation: cue + ' → ' + answer + '. ' + explanation });
      return { id: key, label: answer, nodeId: source, ...(card ? { cardId: card.id } : {}) };
    });
    // A ordem das posições representa a relação. A bandeja segue outra ordenação.
    pieces.sort((a, b) => a.id.localeCompare(b.id, 'pt-BR'));
    if (pieces.every((piece, index) => piece.id === slots[index].expected)) pieces.reverse();
    const puzzle = withTiConclusion({ id, label, layout, columns, instruction, pieces, slots, reviewTogether: true });
    if (slots.length < 2 || !validPuzzle(puzzle)) throw new Error('Quadro TI inválido: ' + id);
    return { ...puzzle, topicNodeId: scope.id, requiredNodes: [...requiredNodes].map(source => nodes.get(source).node) };
  }

  return { board, nodeId };
}
