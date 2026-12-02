// Núcleo compartilhado das práticas visuais NEXO do RF (1.6, 1.7).
// Recomenda uma prática somente se cada citação for um cartão existente do próprio Tópico.
// O `nodeOf` diz como o nodeId de cada Tópico direto é formado no mapa canônico.
import { gradeDecisions, gradeOrder } from './ti14-practices.js';

export { gradeDecisions, gradeOrder };

export function recommendRfPractice(activity, {
  topicId, label, subjectId, practices, mapa, cartoes, nodeOf, source,
}) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== topicId || activity.subjectId !== subjectId) {
    return { status: 'review', reason: `Prática visual não vinculada ao ${label}.` };
  }
  const ramo = mapa.ramos.find(item => practice.nodeId === nodeOf(item));
  if (!ramo) return { status: 'review', reason: `Tópico ausente no mapa canônico (${topicId}).` };
  if (!practices.some(item => item.nodeId === practice.nodeId)) {
    return { status: 'review', reason: 'Prática não registrada para este Tópico.' };
  }
  const childIds = new Set();
  const collect = item => (item.f || []).forEach(child => { childIds.add(child.id); collect(child); });
  collect(ramo);
  const byId = new Map(cartoes.map(card => [card.id, card]));
  const missing = practice.cartoes.filter(id => {
    const card = byId.get(id);
    return !card || (card.no !== ramo.id && !childIds.has(card.no));
  });
  if (missing.length) {
    return { status: 'review', reason: 'Citações sem cartão correspondente no Tópico: ' + missing.join(', ') + '.' };
  }
  return {
    status: 'recommended',
    reference: source + ' · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit ' + topicId + '. O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: ramo.t },
  };
}
