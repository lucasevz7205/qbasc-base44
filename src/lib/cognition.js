// Pure domain policy. Neither a tutoring mode nor a tool can award mastery directly.
const DAY = 86400000;
export const COGNITION_ACTION = {
  ensinar: 'Estudar a base', evocar: 'Evocar sem consulta', pista: 'Retomar com uma pista',
  corrigir: 'Corrigir a lacuna', transferir: 'Aplicar em um caso novo',
  revisar: 'Revisar o subtópico', fonte: 'Conferir o material',
};
export const COGNITION_STAGE = {
  novo: 'Ainda não avaliado', visto: 'Conteúdo visto', parcial: 'Compreensão parcial',
  assistido: 'Resposta correta com ajuda', evocado: 'Evocação independente',
  transferido: 'Transferência demonstrada', dominado: 'Retenção demonstrada (7+ dias)',
  revisar: 'Precisa de revisão',
};
export const emptyCognition = () => ({
  objective: null, seenAt: null, recallAt: null, transferAt: null, masteredAt: null,
  dueAt: null, lastGrade: null, sourceGap: false, pending: null, feedback: null,
});

export function cognitionStage(s) {
  if (s.lastGrade?.verdict === 'parcial') return 'parcial';
  if (s.lastGrade?.verdict === 'incorreta') return 'revisar';
  if (s.lastGrade?.assisted) return 'assistido';
  if (s.masteredAt) return 'dominado';
  if (s.transferAt) return 'transferido';
  if (s.recallAt) return 'evocado';
  return s.seenAt ? 'visto' : 'novo';
}

export function nextCognition(s, now) {
  if (s.sourceGap) return 'fonte';
  if (s.pending) return s.pending.assisted ? 'pista' : s.pending.kind;
  if (!s.seenAt) return 'ensinar';
  if (s.dueAt && Date.parse(s.dueAt) <= Date.parse(now)) return 'revisar';
  if (s.dueAt) return 'revisar'; // wait until due; showing a recommendation is not beginning a test
  if (s.lastGrade?.verdict === 'incorreta') return 'corrigir';
  if (s.lastGrade?.assisted || !s.recallAt) return 'evocar';
  return 'transferir';
}

const plusDays = (at, days) => new Date(Date.parse(at) + days * DAY).toISOString();

export function applyCognitionGrade(state, grade, at) {
  const { kind, assisted } = state.pending;
  const next = { ...state, lastGrade: { ...grade, kind, assisted, at }, sourceGap: false };
  if (grade.verdict === 'parcial') {
    // Keep the very same question: the learner can fill the gap without repeating known ideas.
    return { ...next, pending: { ...state.pending, assisted: true }, dueAt: null };
  }
  next.pending = null;
  if (grade.verdict === 'incorreta') {
    // Reserve mastery for a new independent across-time demonstration.
    return { ...next, recallAt: null, transferAt: null, masteredAt: null, dueAt: null };
  }
  if (assisted) return { ...next, dueAt: null };

  if (kind === 'evocar' || kind === 'corrigir') {
    return { ...next, recallAt: at, transferAt: null, masteredAt: null, dueAt: null };
  }
  if (kind === 'transferir') return { ...next, transferAt: at, dueAt: plusDays(at, 1) };
  if (kind === 'revisar' && next.transferAt && next.recallAt) {
    const age = Date.parse(at) - Date.parse(next.recallAt);
    if (age >= 7 * DAY) return { ...next, masteredAt: at, dueAt: plusDays(at, 7) };
    const day = age < 3 * DAY ? 3 : 7;
    return { ...next, dueAt: new Date(Math.max(Date.parse(plusDays(next.recallAt, day)), Date.parse(plusDays(at, 1)))).toISOString() };
  }
  // After a failed recall/review, an independent fresh answer restarts the cycle.
  return { ...next, recallAt: at, transferAt: null, masteredAt: null, dueAt: null };
}

export function cognitionDigest(state, now) {
  return {
    stage: cognitionStage(state), next: nextCognition(state, now), dueAt: state.dueAt,
    answeredAt: state.lastGrade?.at ?? null,
    gaps: state.lastGrade?.missing ?? [],
    independent: state.lastGrade?.verdict === 'correta' && !state.lastGrade.assisted,
  };
}
