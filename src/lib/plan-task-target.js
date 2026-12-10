const normalize = value => String(value ?? '').normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const movablePlanTask = task => !!task && task.status !== 'done' && !task.auto && !task.raw?.arquivadaEm;

export function planTaskTarget(task, subjects = []) {
  if (!task) return null;
  const explicit = [task.topicId, task.raw?.topicId, task.raw?.topico].filter(x => typeof x === 'string');
  const subject = subjects.find(s => s.id === task.subjectId)
    || subjects.find(s => [s.id, s.name].some(name => normalize(name) && normalize(name) === normalize(task.subject)));
  const candidates = subject ? subject.topics || [] : subjects.flatMap(s => s.topics || []);
  for (const id of explicit) if (candidates.some(t => t.id === id)) return id;
  if (!subject) return null;
  const title = String(task.title ?? '').replace(/^(?:revis[aã]o|estudo|quest[oõ]es|itens(?:\s+c\/e)?|exerc[ií]cios|flashcards|cards|cart[oõ]es|mapa(?:\s+mental)?|(?:conversa\s+com\s+o\s+)?tutor|(?:laborat[oó]rio\s+)?feynman|pr[aá]tica(?:\s+(?:(?:no\s+)?laborat[oó]rio\s+)?visual|\s+(?:visual\s+)?nexo)?|nexo|discursiva)\s*[:–—-]\s*/i, '').trim();
  const numbered = title.match(/^(\d+(?:\.\d+)*)\s*(?:[.·:–—-]\s*|\s+|$)(.*)/);
  const cleanTitle = normalize(numbered ? numbered[2] : title);
  if (cleanTitle) {
    const exact = candidates.filter(t => normalize(t.title) === cleanTitle);
    if (exact.length === 1) return exact[0].id;
  }
  const num = task.topicNum || numbered?.[1];
  if (num) {
    const exact = candidates.filter(t => String(t.num) === String(num));
    if (exact.length === 1) return exact[0].id;
  }
  return candidates.length === 1 ? candidates[0].id : null;
}