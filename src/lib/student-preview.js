import { pickQuestionRound } from './study-session-rules.js';

// Allowlist only the fields rendered by the preview. Personal history is never a data source.
export function projectStudentPreview({ data, profile, records, user, adaptStudy }) {
  const exam = typeof profile.exam === 'string' ? profile.exam : '';
  const central = new Set();
  const { QB_DATA, QB_EDITAL } = adaptStudy(records, user, undefined, { previewCentralCardIds: central });
  if (data.screen === 'edital') {
    const subjects = QB_EDITAL.subjects.map(({ id, name, block, blockLabel, topics }) => ({
      id, name, block, blockLabel, topics: topics.map(({ id, num, title }) => ({ id, num, title })),
    }));
    return { screen: 'edital', exam, edital: { subjects, blocks: QB_EDITAL.blocks, groupTitles: {} } };
  }
  const topic = QB_EDITAL.subjects.flatMap(s => s.topics).find(t => t.id === data.topic);
  if (!topic) throw new Error('Assunto indisponível nesta prévia.');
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
