import { DIRECT_PROCUREMENT_TOPIC } from './visual-revision-topics.js';

export const DIRECT_PROCUREMENT = 'visual:' + DIRECT_PROCUREMENT_TOPIC + ':contratacao-direta';

const BINDING_DA = { subjectId: 'da', topicId: DIRECT_PROCUREMENT_TOPIC };
const DIRECT_TASK = { id: DIRECT_PROCUREMENT, title: 'Dispensa e inexigibilidade' };

const codeOf = (subjectId, topicId) => topicId.startsWith(subjectId + '-')
  ? topicId.slice(subjectId.length + 1).replaceAll('-', '.')
  : topicId;

// The Edital adapter already sorts by materiaOrdem and ordem. Match by exact
// bindings, never by the option's title, legacy groups or ID prefix.
export function buildNexoActivityCatalog({ syllabus, subjects, tasks, activities, directProcurementAvailable }) {
  const bindings = new Map(activities.map(activity => [activity.modelId, activity]));
  const pending = new Map();
  const add = (task, binding) => {
    const subjectId = binding?.subjectId ?? 'legado';
    const topicId = binding?.topicId ?? 'nexo-legado';
    if (!pending.has(subjectId)) pending.set(subjectId, new Map());
    const topics = pending.get(subjectId);
    if (!topics.has(topicId)) topics.set(topicId, []);
    topics.get(topicId).push({
      value: task.id,
      label: task.topicTitle ? task.topicTitle + ' · ' + task.title : task.title,
    });
  };
  for (const task of tasks) add(task, bindings.get(task.modelId));
  if (directProcurementAvailable) add(DIRECT_TASK, BINDING_DA);

  const pickerSubjects = [], topicById = new Map(), topicByTask = new Map();
  const packTopic = (subjectId, topic, options) => {
    const picked = {
      ...topic,
      num: topic.num || codeOf(subjectId, topic.id),
      searchTerms: options.map(option => option.label).join(' '),
      options,
    };
    topicById.set(topic.id, picked);
    for (const option of options) topicByTask.set(option.value, topic.id);
    return picked;
  };
  for (const subject of syllabus) {
    const available = pending.get(subject.id);
    if (!available) continue;
    const topics = subject.topics.flatMap(topic => {
      const options = available.get(topic.id);
      if (!options) return [];
      available.delete(topic.id);
      return [packTopic(subject.id, topic, options)];
    });
    if (topics.length) pickerSubjects.push({ ...subject, topics });
  }
  // Preserve old task IDs after the actual Edital groups. Missing mappings
  // never fabricate a place in the Edital ordering or broaden source access.
  for (const subject of subjects) {
    const available = pending.get(subject.id);
    if (!available?.size) continue;
    const knownTopics = new Map(subject.topics.map(topic => [topic.id, topic]));
    const topics = [...available].map(([topicId, options]) => packTopic(subject.id,
      knownTopics.get(topicId) ?? { id: topicId, title: topicId.toUpperCase() }, options));
    pickerSubjects.push({ ...subject, id: 'nexo-legado:' + subject.id,
      name: subject.name + ' · Fora do edital', topics });
    pending.delete(subject.id);
  }
  for (const [subjectId, available] of pending) {
    if (!available.size) continue;
    const topics = [...available].map(([topicId, options]) => packTopic(subjectId, {
      id: topicId,
      title: topicId === 'nexo-legado' ? 'Tarefas com vínculo antigo' : topicId.toUpperCase(),
    }, options));
    pickerSubjects.push({ id: 'nexo-legado:' + subjectId, name: 'Catálogo legado · ' + subjectId.toUpperCase(),
      short: subjectId.toUpperCase(), topics });
  }
  return { subjects: pickerSubjects, topicById, topicByTask };
}
