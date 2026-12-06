import { nexoShortcutFor } from './nexo/visual-revision-topics.js';

export const NEXO_TASK_TYPE = 'pratica';

/**
 * Liga uma meta do planejamento à prática visual do NEXO.
 * `shortcut` só existe quando o assunto da meta tem prática liberada no catálogo;
 * a checagem da conta continua sendo feita na tela (useAccountPilotAccess).
 */
export function planTaskNexo(task, topicId, hasMap) {
  const shortcut = (task && topicId && nexoShortcutFor(topicId, Boolean(hasMap))) || null;
  return { isPractice: task?.type === NEXO_TASK_TYPE, shortcut };
}

/** Contexto que o Arquiteto recebe para abrir a prática ('visual-lab') do assunto da meta. */
export function nexoPracticeContext(task, topicId, shortcut, origin) {
  return { subjectId: task.subjectId, topicId, origin, ...(shortcut?.visualLabEntry && { visualLabEntry: true }) };
}
