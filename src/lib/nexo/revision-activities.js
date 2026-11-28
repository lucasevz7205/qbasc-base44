import { rccn } from '../../../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../../../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { ti53 } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-3.js';
import { RF_ASR_TOPICS } from './rf-asr-topics.js';
import { LP2_REVISION_ACTIVITIES } from './lp-2-revision.js';
import { PL31_TOPICS } from './pl31-topic-practices.js';

export const revisionTaskId = (topicId, nodeId) => 'revisao:' + topicId + ':' + nodeId;

const rfTopicActivities = RF_ASR_TOPICS.map(board => ({
  subjectId: fala.materia, topicId: fala.topico, nodeId: board.id,
  modelId: revisionTaskId(fala.topico, board.id), label: board.title,
  revision: { kit: fala, board, lesson: { titulo: board.title, referencia: board.reference, explicacao: board.explanation } },
  items: board.items,
}));
export const REVISION_ACTIVITIES = [...rfTopicActivities, ...[rccn, fala, ti, ti53].flatMap(kit => kit.nos.map(lesson => ({
  subjectId: kit.materia,
  topicId: kit.topico,
  nodeId: lesson.id,
  modelId: revisionTaskId(kit.topico, lesson.id),
  label: lesson.titulo,
  topicNodeId: lesson.boards?.[0]?.topicNodeId,
  revision: { lesson, kit, ...([rccn, fala].includes(kit) && { practiceNodeId: kit.ramos.find(topic => topic.nos.includes(lesson.id))?.id }) },
  items: [lesson.d0, lesson.d7].map(item => ({ ...item, comentario: item.explicacao })),
}))), ...LP2_REVISION_ACTIVITIES.map(activity=>({ ...activity, modelId:revisionTaskId(activity.topicId,activity.nodeId) }))];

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
  if (revision.descendants?.some(id=>effectiveSources.filter(row=>row.subjectId===subjectId && row.topicId===topicId &&
    row.nodeId===id && row.central && row.referenceLevel==='node').length!==1)) {
    return { status: 'review', reason: 'Confira os descendentes usados nas peças no mapa efetivo.' };
  }
  const required = new Map(revision.lesson.boards?.flatMap(board =>
    board.requiredNodes.map(node => [node.id, node])) ?? []);
  if (revision.board?.sources.some(part => !effectiveSources.some(row => row.subjectId === subjectId && row.topicId === topicId &&
      row.nodeId === part.id && row.central && row.referenceLevel === 'node' && row.reference === part.reference)) ||
    [...required.values()].some(node => {
      const matching = effectiveSources.filter(row => row.subjectId === subjectId && row.topicId === topicId && row.nodeId === node.id);
      const [entry] = matching;
      return matching.length !== 1 || !entry.central || entry.referenceLevel !== 'node' ||
        entry.reference !== node.x.src || entry.lines?.[0] !== node.x.e;
    })) return { status: 'review', reason: 'Confira os descendentes usados nas peças no mapa efetivo.' };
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
