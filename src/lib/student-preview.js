import { pickQuestionRound } from './study-session-rules.js';

// Allowlist only the fields rendered by the preview. Personal history is never a data source.
export function projectStudentPreview({ data, profile, records, user, adaptStudy }) {
  const exam = typeof profile.exam === 'string' ? profile.exam : '';
  const central = new Set();
  const { QB_DATA, QB_EDITAL } = adaptStudy(records, user, undefined, { previewCentralCardIds: central });
  if (data.screen === 'dashboard') return { total: QB_EDITAL.subjects.reduce((n, s) => n + s.topics.length, 0) };
  if (['edital', 'train', 'study'].includes(data.screen)) {
    const counts = new Map();
    const add = (id, key) => {
      const value = counts.get(id) || { map: 0, questions: 0, flashcards: 0 };
      value[key]++;
      counts.set(id, value);
    };
    if (data.screen !== 'edital') {
      for (const q of QB_DATA.questionBank) for (const id of new Set([q.topicId, ...(q.relatedTopicIds || [])])) add(id, 'questions');
      if (data.screen === 'study') {
        for (const card of QB_DATA.flashcards) if (central.has(card.id) && !card.editorial) add(card.topicId, 'flashcards');
        for (const map of QB_DATA.mindMaps) if (visibleMap(map, records, QB_DATA)) add(map.topicId, 'map');
      }
    }
    const subjects = (data.screen === 'study' ? QB_DATA.studySubjects : QB_EDITAL.subjects).map(({ id, name, block, blockLabel, topics }) => ({
      id, name, block, blockLabel, topics: topics.map(({ id, num, title }) => ({ id, num, title, ...(counts.has(id) && { counts: counts.get(id) }) })),
    }));
    return { screen: data.screen, exam, edital: { subjects, blocks: QB_EDITAL.blocks, groupTitles: {} } };
  }
  const topic = QB_DATA.studySubjects.flatMap(s => s.topics).find(t => t.id === data.topic);
  if (!topic) throw new Error('Assunto indisponível nesta prévia.');
  if (data.screen === 'map') {
    // Only display the packaged map if the learner model kept its original nodes.
    // A stored markdown edit may replace labels or append personal annotations.
    const map = QB_DATA.mindMaps.find(m => m.topicId === topic.id && visibleMap(m, records, QB_DATA));
    return { title: topic.title || topic.num, nodes: map ? map.nodes.map(({ id, parent, label }) => ({ id, parent, label })) : [] };
  }
  const questions = data.screen === 'questions';
  const items = questions ? pickQuestionRound(QB_DATA.questionBank, { topicId: topic.id, filter: 'all' })
    : QB_DATA.flashcards.filter(c => c.topicId === topic.id && central.has(c.id) && !c.editorial);
  const item = items[data.index];
  if (!item && data.index > 0) throw new Error('Item indisponível nesta prévia.');
  const content = !item ? null : questions
    ? { code: String(item.code || ''), statement: String(item.statement), editorial: Boolean(item.editorial) }
    : { front: String(item.front), back: String(item.back) };
  return { screen: data.screen, exam, title: topic.title || topic.num, total: items.length, content };
}

function visibleMap(map, records, model) {
  return !records.revisao.some(r => r.kind === 'markdown-map' && r.topico === map.topicId)
    && map.nodes.length > 0 && map.nodes.every(n => model.concepts[n.id]?.nexo?.central === true);
}
