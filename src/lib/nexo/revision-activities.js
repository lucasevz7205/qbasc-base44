import { rccn } from '../../../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../../../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { PL31_TOPICS } from './pl31-topic-practices.js';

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

const LESSON_TASKS = REVISION_ACTIVITIES.map(activity => ({
  id: activity.modelId,
  modelId: activity.modelId,
  title: activity.label,
  group: activity.revision.kit.titulo,
}));

const PL31_TOPIC_TASKS = PL31_TOPICS.map(practice => ({
  id: revisionTaskId(practice.kit.topico, practice.nodeId),
  modelId: revisionTaskId(practice.kit.topico, practice.lessons[0].id),
  title: practice.title,
  group: practice.kit.titulo,
  practice,
}));

export const REVISION_TASKS = [
  ...PL31_TOPIC_TASKS.flatMap(task => [task, ...LESSON_TASKS.filter(lesson =>
    lesson.group === task.group && task.practice.lessons.some(node =>
      lesson.id === revisionTaskId(task.practice.kit.topico, node.id)))]),
  ...LESSON_TASKS.filter(task => task.group !== PL31_TOPIC_TASKS[0].group),
];

export function recommendRevision(activity, effectiveSources, practice) {
  const { subjectId, topicId, nodeId, revision } = activity;
  const matches = effectiveSources.filter(source => source.subjectId === subjectId &&
    source.topicId === topicId && source.nodeId === nodeId);
  const source = matches[0];
  if (matches.length !== 1 || !source.central || source.referenceLevel !== 'node' ||
      source.reference !== revision.lesson.referencia) {
    return { status: 'review', reason: 'Confira o nó e a referência individual no mapa efetivo.' };
  }
  if (practice) {
    const hasReviewedSource = (node, reference) => {
      const rows = effectiveSources.filter(row => row.subjectId === subjectId &&
        row.topicId === topicId && row.nodeId === node);
      const [entry] = rows;
      return rows.length === 1 && entry.central && entry.referenceLevel === 'node' &&
        entry.reference === reference ? entry : null;
    };
    const parent = hasReviewedSource(practice.nodeId, practice.reference);
    const children = practice.lessons.map(lesson => hasReviewedSource(lesson.id, lesson.referencia));
    if (!parent || !children.every(child => child &&
        parent.children?.some(link => link.nodeId === child.mapNodeId))) {
      return { status: 'review', reason: 'Confira o Tópico e seus Ramos no mapa efetivo.' };
    }
  }
  return {
    status: 'recommended',
    model: { title: practice?.title ?? revision.lesson.titulo },
    reference: source.reference,
  };
}
