// Registro das práticas visuais por Tópico de CP 9, CP 10, TI 1.1 e LG 3.7, em módulo próprio.
// A ligação ao app foi feita em revision-activities.js, visual-revision-topics.js e
// NexoControlledPilot.jsx (PR #93). PENDING_REGISTRATION guarda o histórico do que faltava.
import { CP9_TOPIC_ID, cp9Activities, recommendCp9Practice } from './cp9-practices.js';
import { CP10_TOPIC_ID, cp10Activities, recommendCp10Practice } from './cp10-practices.js';
import { TI11_TOPIC_ID, ti11Activities, recommendTi11Practice } from './ti11-practices.js';
import { LG35_TOPIC_ID, lg35Activities, recommendLg35Practice } from './lg35-practices.js';
import { LG36_TOPIC_ID, lg36Activities, recommendLg36Practice } from './lg36-practices.js';
import { LG37_TOPIC_ID, lg37Activities, recommendLg37Practice } from './lg37-practices.js';
import { LG38_TOPIC_ID, lg38Activities, recommendLg38Practice } from './lg38-practices.js';
import { LG62_TOPIC_ID, lg62Activities, recommendLg62Practice } from './lg62-practices.js';
import { MONDAY_KITS } from './monday-kits.js';
import { MASSA_KITS } from './massa/index.js';
import { MASSA_COMPONENTE } from './massa/kit-massa.js';

export const KIT_PRACTICE_KITS = Object.freeze([
  { topicId: CP9_TOPIC_ID, activities: cp9Activities, recommend: recommendCp9Practice, component: 'NexoCp9Practice' },
  { topicId: CP10_TOPIC_ID, activities: cp10Activities, recommend: recommendCp10Practice, component: 'NexoCp10Practice' },
  { topicId: TI11_TOPIC_ID, activities: ti11Activities, recommend: recommendTi11Practice, component: 'NexoTi11Practice' },
  { topicId: LG35_TOPIC_ID, activities: lg35Activities, recommend: recommendLg35Practice, component: 'NexoLg35Practice' },
  { topicId: LG36_TOPIC_ID, activities: lg36Activities, recommend: recommendLg36Practice, component: 'NexoLg36Practice' },
  { topicId: LG37_TOPIC_ID, activities: lg37Activities, recommend: recommendLg37Practice, component: 'NexoLg37Practice' },
  { topicId: LG38_TOPIC_ID, activities: lg38Activities, recommend: recommendLg38Practice, component: 'NexoLg38Practice' },
  { topicId: LG62_TOPIC_ID, activities: lg62Activities, recommend: recommendLg62Practice, component: 'NexoLg62Practice' },
  // Produção em massa (dez. 2026): um componente comum para todos (NexoMassaPractice).
  ...MONDAY_KITS,
  ...MASSA_KITS.map(kit => ({ topicId: kit.topicId, activities: kit.activities, recommend: kit.recommend, component: MASSA_COMPONENTE })),
]);

export const kitPracticeActivities = () => KIT_PRACTICE_KITS.flatMap(kit => kit.activities());

// Despacha a atividade ao validador canônico do seu kit.
export function recommendKitPractice(activity) {
  const kit = KIT_PRACTICE_KITS.find(item => item.topicId === activity?.topicId);
  if (!kit || !activity?.revision?.kitPractice) return { status: 'review', reason: 'Prática visual sem kit registrado.' };
  return kit.recommend(activity);
}

export const kitPracticeComponentFor = topicId => KIT_PRACTICE_KITS.find(kit => kit.topicId === topicId)?.component ?? null;

// O que falta para as práticas aparecerem no app (fora do escopo desta entrega).
export const PENDING_REGISTRATION = Object.freeze([
  'src/lib/nexo/revision-activities.js: somar kitPracticeActivities() a REVISION_ACTIVITIES e, no portão curado, enviar activity.revision.kitPractice a recommendKitPractice (antes do ramo de anatomyPractice).',
  'src/lib/nexo/visual-revision-topics.js: criar atalhos NEXO para cp-9, cp-10 e ti-1-1 (requiresMap: false), mantendo ti-1-1 restrito ao admin.',
  'src/components/qb/architect/NexoControlledPilot.jsx: renderizar NexoCp9Practice, NexoCp10Practice ou NexoTi11Practice quando revision.kitPractice existir, conforme kitPracticeComponentFor(topicId).',
  'src/lib/qb-real-model.js: ti-1-1 entra no Treinar (deixa de ser studyOnly), ainda só para admin.',
]);
