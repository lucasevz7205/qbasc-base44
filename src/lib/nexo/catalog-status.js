import { dueDay } from './controlled-pilot.js';

// Mesma regra da tela: bancadas com revisão rotativa não exibem os itens D0/D+7.
export function transferItems(activity) {
  const revision = activity?.revision;
  const rotating = Boolean(revision?.lesson?.boards?.length && (activity.topicId === 'ti-5-2' || revision.rotateScenarios));
  const [first, followUp] = rotating ? [] : activity?.items ?? [];
  return first && followUp ? { first, followUp } : null;
}

const shortDate = day => day.split('-').reverse().slice(0, 2).join('/');

/** Estado de uma tarefa: novo, aguarda (D+7 futuro), pronto (D+7 vencido ou hoje) e feito. */
export function nexoTaskStatus(activity, attempts, today) {
  const pair = transferItems(activity);
  if (!pair || !attempts) return null;
  const d0 = attempts[pair.first.id], d7 = attempts[pair.followUp.id];
  if (d0 && d7) {
    const ok = d0.marked === pair.first.gabarito && d7.marked === pair.followUp.gabarito;
    return { code: 'feito', label: ok ? 'D0 e D+7 corretos' : 'D0 e D+7 julgados' };
  }
  if (!d0) return { code: 'novo', label: d7 ? 'D+7 julgado · falta D0' : 'Não iniciada' };
  const due = dueDay(d0);
  return due <= today
    ? { code: 'pronto', label: 'D+7 disponível hoje', due }
    : { code: 'aguarda', label: 'D0 feito · D+7 em ' + shortDate(due), due };
}

/** Anota o catálogo com estado por tarefa e destaque nos assuntos do foco de Pareto. */
export function annotateNexoCatalog(catalog, statusByTask, paretoTopics = []) {
  const focus = new Set(paretoTopics);
  const subjects = catalog.subjects.map(subject => ({
    ...subject,
    topics: subject.topics.map(topic => {
      const options = topic.options.map(option => {
        const status = statusByTask.get(option.value);
        return status ? { ...option, label: option.label + ' · ' + status.label } : option;
      });
      const inFocus = focus.has(topic.id);
      return { ...topic, options, title: inFocus ? (topic.title || topic.id) + ' · Foco 80%' : topic.title,
        searchTerms: topic.searchTerms + (inFocus ? ' foco pareto 80%' : '') };
    }),
  }));
  const topicById = new Map(subjects.flatMap(subject => subject.topics.map(topic => [topic.id, topic])));
  return { ...catalog, subjects, topicById };
}

/** Atalhos: D+7 prontos e assuntos do foco de Pareto que têm bancada, sem repetir. */
export function nexoAgenda(catalog, statusByTask, paretoTopics = []) {
  const ready = [];
  for (const topic of catalog.topicById.values()) {
    for (const option of topic.options) {
      const status = statusByTask.get(option.value);
      if (status?.code === 'pronto') ready.push({ taskId: option.value, label: option.label.split(' · D+7')[0], topic: topic.num, due: status.due });
    }
  }
  ready.sort((a, b) => a.due.localeCompare(b.due) || a.label.localeCompare(b.label, 'pt-BR'));
  const focus = paretoTopics.flatMap(topicId => {
    const topic = catalog.topicById.get(topicId);
    if (!topic?.options.length) return [];
    const pending = topic.options.find(option => statusByTask.get(option.value)?.code !== 'feito') ?? topic.options[0];
    return [{ taskId: pending.value, topic: topic.num, label: (topic.title || topic.id).replace(/ · Foco 80%$/, '') }];
  });
  return { ready, focus };
}