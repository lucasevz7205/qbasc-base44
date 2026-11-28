import { rccn } from '../../../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../../../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';

export const revisionTaskId = (topicId, nodeId) => 'revisao:' + topicId + ':' + nodeId;

export const REVISION_ACTIVITIES = [rccn, fala, ti].flatMap(kit => kit.nos.map(lesson => ({
  subjectId: kit.materia,
  topicId: kit.topico,
  nodeId: lesson.id,
  modelId: revisionTaskId(kit.topico, lesson.id),
  label: lesson.titulo,
  revision: { lesson, kit },
  items: [lesson.d0, lesson.d7].map(item => ({ ...item, comentario: item.explicacao })),
})));

export const REVISION_TASKS = REVISION_ACTIVITIES.map(activity => ({
  id: activity.modelId,
  modelId: activity.modelId,
  title: activity.label,
  group: activity.revision.kit.titulo,
}));

export function recommendRevision(activity, effectiveSources) {
  const { subjectId, topicId, nodeId, revision } = activity;
  const matches = effectiveSources.filter(source => source.subjectId === subjectId &&
    source.topicId === topicId && source.nodeId === nodeId);
  const source = matches[0];
  if (matches.length !== 1 || !source.central || source.referenceLevel !== 'node' ||
      source.reference !== revision.lesson.referencia) {
    return { status: 'review', reason: 'Confira o nó e a referência individual no mapa efetivo.' };
  }
  return {
    status: 'recommended',
    model: { title: revision.lesson.titulo },
    reference: source.reference,
  };
}
