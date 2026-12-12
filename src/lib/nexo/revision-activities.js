import rfCanonical from '../../data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import plCanonical from '../../data/kits/pl/pl-3-1/mapa.json' with { type: 'json' };
import { generationSources } from './generation.js';
import { rccn } from '../../../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../../../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { ti53 } from '../../../kits-complemento/nexo-revisao-2026-11-28/ti-5-3.js';
import { RF13_VISUAL_ACTIVITIES } from './rf13-visual-companion.js';
import { RF_ASR_TOPICS } from './rf-asr-topics.js';
import { LP2_REVISION_ACTIVITIES } from './lp-2-revision.js';
import { PL31_SECTION_PRACTICES, PL31_TOPICS } from './pl31-topic-practices.js';
import { AP83_REVISION_ACTIVITIES } from '../../../kits-complemento/nexo-revisao-2026-11-29/ap-8-3.js';
import { TI6_REVISION_ACTIVITIES } from '../../../kits-complemento/nexo-revisao-2026-11-29/ti-6.js';
import { DC82_ACTIVITIES } from './dc82-procedures.js';
import { LG2_REVISION_ACTIVITIES } from '../../../kits-complemento/nexo-revisao-2026-11-29/lg-2.js';
import { ti14Activities, recommendTi14Practice } from './ti14-practices.js';
import { lg34Activities, recommendLg34Practice } from './lg34-practices.js';
import { rf1Activities, recommendRf1Practice } from './rf1-pipeline.js';
import { rf15Activities, recommendRf15Practice } from './rf15-practices.js';
import { rf16Activities, recommendRf16Practice } from './rf16-practices.js';
import { rf17Activities, recommendRf17Practice } from './rf17-practices.js';
import { rf41Activities, recommendRf41Practice } from './rf41-bench.js';
import { ti71Activities, recommendTi71Practice } from './ti71-esteira.js';
import { cp9Activities, recommendCp9Practice } from './cp9-practices.js';
import { lg37Activities, recommendLg37Practice } from './lg37-practices.js';
import { cp10Activities, recommendCp10Practice } from './cp10-practices.js';
import { ti11Activities, recommendTi11Practice } from './ti11-practices.js';
import { lg35Activities, recommendLg35Practice } from './lg35-practices.js';
import { lg36Activities, recommendLg36Practice } from './lg36-practices.js';
import { lg38Activities, recommendLg38Practice } from './lg38-practices.js';
import { lg62Activities, recommendLg62Practice } from './lg62-practices.js';
import { MONDAY_KITS } from './monday-kits.js';
import { MASSA_VALIDATORS, massaActivities } from './massa/index.js';
import { pl21Activities, recommendPl21Practice } from './pl21-comissoes-practice.js';
import { PL21P_NODE_ID, pl21PlenarioActivities, recommendPl21PlenarioPractice } from './pl21-plenario-practice.js';
import { ti13Activities, recommendTi13Practice } from './ti13-practices.js';
import { rfNomesActivities, recommendRfNomesPractice } from './rf-modelos-nomes.js';

export const revisionTaskId = (topicId, nodeId) => 'revisao:' + topicId + ':' + nodeId;

const rfTopicActivities = RF_ASR_TOPICS.map(board => ({
  subjectId: fala.materia, topicId: fala.topico, nodeId: board.id,
  modelId: revisionTaskId(fala.topico, board.id), label: board.title,
  revision: { kit: fala, board, lesson: { titulo: board.title, referencia: board.reference, explicacao: board.explanation } },
  items: board.items,
}));
const withModelId = activity => ({
  ...activity, modelId: revisionTaskId(activity.topicId, activity.nodeId),
});
export const NOV29_VISUAL_ACTIVITIES = [
  ...AP83_REVISION_ACTIVITIES, ...TI6_REVISION_ACTIVITIES, ...LG2_REVISION_ACTIVITIES,
].map(activity => withModelId({
  ...activity, revision: { ...activity.revision, visualOnly: true, rotateScenarios: true },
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
}))), ...LP2_REVISION_ACTIVITIES.map(withModelId), ...NOV29_VISUAL_ACTIVITIES, ...DC82_ACTIVITIES.map(withModelId), ...RF13_VISUAL_ACTIVITIES.map(withModelId), ...ti14Activities(), ...rf1Activities(), ...rf15Activities(), ...rf16Activities(), ...rf17Activities(), ...rf41Activities(), ...ti71Activities(), ...cp9Activities(), ...cp10Activities(), ...ti11Activities(), ...lg34Activities(), ...lg35Activities(), ...lg36Activities(), ...lg37Activities(), ...lg38Activities(), ...lg62Activities(), ...pl21Activities(), ...pl21PlenarioActivities(), ...ti13Activities(), ...rfNomesActivities(), ...massaActivities(), ...MONDAY_KITS.flatMap(kit => kit.activities())];

const pl31Sections = new Map(PL31_SECTION_PRACTICES.map(practice => [revisionTaskId(practice.kit.topico, practice.nodeId), practice]));
const LESSON_TASKS = REVISION_ACTIVITIES.map(activity => ({
  id: activity.modelId,
  modelId: activity.modelId,
  title: activity.label,
  group: activity.revision.kit.titulo,
  ...(pl31Sections.has(activity.modelId) && { practice: pl31Sections.get(activity.modelId) }),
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
    const parent = hasReviewedSource(practice.topicNodeId ?? practice.nodeId, practice.topicReference ?? practice.reference);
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

// Curated fallbacks use the exact checked-in map and renderer, never an unverified legacy row.
// These exceptions require an exact authored board and canonical map; the effective-map gate remains unchanged elsewhere.
const curatedKits = {
  'rf-1-2': { map: rfCanonical, topics: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'], label: 'RF 1.2' },
  'pl-3-1': { map: plCanonical, topics: ['r1', 'r2', ...PL31_SECTION_PRACTICES.map(practice => practice.nodeId)], label: 'PL 3.1' },
};

// Práticas com gabarito próprio são validadas contra o kit canônico do próprio Tópico, sem o mapa efetivo.
// `anatomyPractice` (TI 1.4, RF 1, RF 1.5 a 1.7, RF 4.1, LG 3.4) e `kitPractice` (CP 9, CP 10, TI 1.1, TI 1.3, LG 3.5 a 3.8, PL 2.1) têm validadores distintos.
const ANATOMY_VALIDATORS = { 'ti-1-4': recommendTi14Practice, 'rf-1': recommendRf1Practice, 'rf-1-5': recommendRf15Practice, 'rf-1-6': recommendRf16Practice, 'rf-1-7': recommendRf17Practice, 'rf-4-1': recommendRf41Practice, 'ti-7-1': recommendTi71Practice, 'lg-3-4': recommendLg34Practice };
const KIT_VALIDATORS = { 'cp-9': recommendCp9Practice, 'cp-10': recommendCp10Practice, 'ti-1-1': recommendTi11Practice, 'lg-3-5': recommendLg35Practice, 'lg-3-6': recommendLg36Practice, 'lg-3-7': recommendLg37Practice, 'lg-3-8': recommendLg38Practice, 'lg-6-2': recommendLg62Practice, 'pl-2-1': activity => (activity?.nodeId === PL21P_NODE_ID ? recommendPl21PlenarioPractice : recommendPl21Practice)(activity), 'ti-1-3': recommendTi13Practice, 'rf-1-2': recommendRfNomesPractice, ...MASSA_VALIDATORS, ...Object.fromEntries(MONDAY_KITS.map(kit => [kit.topicId, kit.recommend])) };
const semValidador = () => ({ status: 'review', reason: 'Prática visual sem validador para este Tópico.' });

export function recommendCuratedRevision(activity, effectiveSources, practice) {
  if (activity.revision?.anatomyPractice) return (ANATOMY_VALIDATORS[activity.topicId] ?? semValidador)(activity);
  if (activity.revision?.kitPractice) return (KIT_VALIDATORS[activity.topicId] ?? semValidador)(activity);
  const effective = recommendRevision(activity, effectiveSources, practice);
  if (effective.status === 'recommended') return effective;
  const { subjectId, topicId, nodeId, revision } = activity;
  if (!Object.hasOwn(curatedKits, topicId)) return effective;
  const kit = curatedKits[topicId];
  if (kit.map.materia !== subjectId) return effective;
  const authored =
    topicId === 'rf-1-2' && !practice && revision.kit === fala && revision.board &&
      RF_ASR_TOPICS.some(board => board === revision.board && board.id === nodeId) &&
      activity.modelId === revisionTaskId(topicId, nodeId)
    || topicId === 'pl-3-1' && revision.kit === rccn && practice &&
      (PL31_TOPICS.includes(practice) || PL31_SECTION_PRACTICES.includes(practice)) && practice.lessons[0] === revision.lesson &&
      nodeId === practice.lessons[0].id && activity.modelId === revisionTaskId(topicId, nodeId);
  const targetId = practice?.nodeId ?? nodeId;
  if (!authored || !kit.topics.includes(targetId)) return effective;

  const target = kit.map.ramos.find(node => node.id === (practice?.topicNodeId ?? targetId));
  if (!target) return effective;
  const path = '../../data/kits/' + subjectId + '/' + topicId + '/mapa.json';
  const central = generationSources({ [path]: kit.map }, subjectId, topicId);
  const mapIds = new Set([target.id, ...target.f.map(node => node.id)]);
  const references = central.filter(source => mapIds.has(source.nodeId)).map(source => ({
    ...source, mapNodeId: source.nodeId, central: true, referenceLevel: 'node',
    ...(source.nodeId === target.id && { children: target.f.map(node => ({ nodeId: node.id })) }),
  }));
  const verified = recommendRevision(activity, references, practice);
  if (verified.status !== 'recommended') return effective;
  return { ...verified,
    sourceOrigin: 'curated-kit',
    reason: 'Treino do kit central ' + kit.label + '. O mapa salvo não foi alterado.',
    orientation: { nucleus: kit.map.centro, topic: target.t },
  };
}
