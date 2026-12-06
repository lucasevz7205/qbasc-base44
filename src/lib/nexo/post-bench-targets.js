import { lp2RevisionTargets, LP2_TOPIC } from './lp-2-revision.js';

function subtreeIds(nodes, rootId) {
  const children = new Map();
  for (const node of nodes ?? []) {
    if (!node?.parent) continue;
    const list = children.get(node.parent) ?? [];
    list.push(node.id);
    children.set(node.parent, list);
  }
  const seen = new Set([rootId]);
  const stack = [rootId];
  while (stack.length) {
    const current = stack.pop();
    for (const child of children.get(current) ?? []) {
      if (!seen.has(child)) {
        seen.add(child);
        stack.push(child);
      }
    }
  }
  return seen;
}

function matchMapNode(maps, nodeId, concepts) {
  if (!nodeId) return null;
  for (const map of maps) {
    for (const node of map.nodes ?? []) {
      if (node.id === nodeId || concepts?.[node.id]?.nexo?.rawId === nodeId) {
        return { map, nodeId: node.id };
      }
    }
  }
  return null;
}

/**
 * Resolve atalhos pós-bancada (mapa mental, questões C/E e flashcards) para qualquer matéria,
 * incluindo Português 1 (lp-1) e Português 2 (lp-2).
 */
export function nexoPostBenchTargets(binding, data) {
  const topicId = binding?.topicId;
  const subjectId = binding?.subjectId;
  const nodeId = binding?.nodeId;
  if (!topicId || !data) return null;

  const maps = (data.mindMaps ?? []).filter(
    map => map.topicId === topicId && (!subjectId || !map.subjectId || map.subjectId === subjectId),
  );
  const questions = (data.questionBank ?? []).filter(
    q => q?.id && q.topicId === topicId && (!subjectId || !q.subjectId || q.subjectId === subjectId),
  );
  const cards = (data.flashcards ?? []).filter(
    c => c?.id && c.topicId === topicId && (!subjectId || !c.subjectId || c.subjectId === subjectId),
  );

  // Português 2 mantém a resolução específica por ramo do núcleo quando há correspondência exata.
  if (topicId === LP2_TOPIC && nodeId) {
    const lp2 = lp2RevisionTargets(nodeId, data);
    if (lp2) {
      const matchedMap = maps.find(m => m.nodes?.some(n => n.id === lp2.map.node));
      const scopeNodes = matchedMap ? subtreeIds(matchedMap.nodes, lp2.map.node) : new Set([lp2.map.node]);
      const nodeCardIds = [...new Set(cards.filter(c => scopeNodes.has(c.node)).map(c => c.id))];
      const allCardIds = [...new Set(cards.map(c => c.id))];
      const resolvedQuestions = lp2.questions
        ? { ...lp2.questions, scope: 'node', count: lp2.questions.questionIds.length }
        : questions.length
          ? { topicId, subjectId: subjectId || 'lp', filter: 'all', scope: 'topic', count: questions.length }
          : null;
      return {
        map: { ...lp2.map, scope: 'node' },
        questions: resolvedQuestions,
        flashcards: nodeCardIds.length
          ? { topicId, cardIds: nodeCardIds, scope: 'node', count: nodeCardIds.length }
          : allCardIds.length
            ? { topicId, scope: 'topic', count: allCardIds.length }
            : null,
      };
    }
  }

  const matched = matchMapNode(maps, nodeId, data.concepts);
  const scopeNodes = matched ? subtreeIds(matched.map.nodes, matched.nodeId) : null;

  const mapTarget = matched
    ? { topicId, node: matched.nodeId, scope: 'node' }
    : maps.length
      ? { topicId, scope: 'topic' }
      : null;

  const nodeQuestionIds = scopeNodes
    ? [...new Set(questions.filter(q => scopeNodes.has(q.node)).map(q => q.id))]
    : [];
  const questionsTarget = nodeQuestionIds.length
    ? { topicId, subjectId, questionIds: nodeQuestionIds, filter: 'all', scope: 'node', count: nodeQuestionIds.length }
    : questions.length
      ? { topicId, subjectId, filter: 'all', scope: 'topic', count: questions.length }
      : null;

  const nodeCardIds = scopeNodes
    ? [...new Set(cards.filter(c => scopeNodes.has(c.node)).map(c => c.id))]
    : [];
  const flashcardsTarget = nodeCardIds.length
    ? { topicId, cardIds: nodeCardIds, scope: 'node', count: nodeCardIds.length }
    : cards.length
      ? { topicId, scope: 'topic', count: cards.length }
      : null;

  if (!mapTarget && !questionsTarget && !flashcardsTarget) return null;
  return { map: mapTarget, questions: questionsTarget, flashcards: flashcardsTarget };
}