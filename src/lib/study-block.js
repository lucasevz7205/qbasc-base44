import { indiceErroPonderado, PESO_ERRO_NIVEL } from './difficulty-performance.js';

/**
 * Bloco de estudo com contagem regressiva e descanso sugerido (Lucas, 11/12/2026).
 * O bloco conta o mesmo tempo ativo do cronômetro (pausas, aba escondida e tela sem atividade não contam).
 * Os sinais usam só as respostas do bloco atual, com os pesos de erro por nível do Navegador (fácil 3, médio 2, difícil 1).
 * Limiares são hipóteses a calibrar com o uso.
 */
export const BLOCK_PRESETS = Object.freeze([25, 50, 90]);
export const MIN_BLOCK_MINUTES = 5;
export const MAX_BLOCK_MINUTES = 240;
export const REST_MIN = 5;
export const REST_MAX_BASE = 20;
export const REST_PER_SIGNAL = 5;
export const RECENT = 10;
export const MIN_COMPARE = 20;
export const DROP_ACCURACY = 0.2;
export const RISE_INDEX = 0.15;
export const EASY_ERRORS = 2;
export const SLOWDOWN = 1.5;
export const FLASHCARD_MISS_SHARE = 0.4;
export const SIGNALS_TO_STOP = 2;

export const SIGNAL_LABELS = Object.freeze({
  queda: 'Queda de acerto nas últimas 10 questões',
  base: 'Erros em itens fáceis ou índice ponderado subindo',
  lentidao: 'Tempo por questão bem maior que no início do bloco',
  flashcards: 'Muitos “Errei” nos últimos 10 flashcards',
});

export function clampBlockMinutes(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(MAX_BLOCK_MINUTES, Math.max(MIN_BLOCK_MINUTES, n));
}

const median = values => {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const accuracy = rows => {
  const valid = rows.filter(r => r.result === 'correct' || r.result === 'wrong');
  return valid.length ? valid.filter(r => r.result === 'correct').length / valid.length : null;
};

const levels = rows => {
  const out = { 1: { correct: 0, wrong: 0 }, 2: { correct: 0, wrong: 0 }, 3: { correct: 0, wrong: 0 } };
  for (const r of rows) if (out[r.level] && (r.result === 'correct' || r.result === 'wrong')) out[r.level][r.result]++;
  return out;
};

/** Tempo ativo de cada questão: diferença entre os tempos acumulados de questões em respostas seguidas. */
export function questionDurations(questions, startT = 0) {
  let last = startT;
  return questions.map(q => {
    const ms = Math.max(0, (q.t ?? last) - last);
    last = q.t ?? last;
    return ms;
  });
}

/** Resumo do bloco: volume, acerto, tempo mediano por questão e índice de erro ponderado. */
export function blockStats(events = [], startT = {}) {
  const questions = events.filter(e => e.kind === 'questions' && e.result);
  const cards = events.filter(e => e.kind === 'flashcards' && e.grade);
  const times = questionDurations(questions, startT.questions || 0);
  return {
    questions: questions.length,
    correct: questions.filter(q => q.result === 'correct').length,
    wrong: questions.filter(q => q.result === 'wrong').length,
    accuracy: accuracy(questions),
    medianMs: median(times.filter(ms => ms > 0)),
    indice: indiceErroPonderado(levels(questions), PESO_ERRO_NIVEL),
    flashcards: cards.length,
    errei: cards.filter(c => c.grade === 'errei').length,
  };
}

/** Sinais de cansaço do bloco. Cada um exige amostra mínima para não disparar com poucas respostas. */
export function blockSignals(events = [], startT = {}) {
  const questions = events.filter(e => e.kind === 'questions' && e.result);
  const cards = events.filter(e => e.kind === 'flashcards' && e.grade);
  const signals = [];
  const recent = questions.slice(-RECENT);
  const earlier = questions.slice(0, -RECENT);
  if (questions.length >= MIN_COMPARE) {
    const a = accuracy(earlier), b = accuracy(recent);
    if (a !== null && b !== null && b <= a - DROP_ACCURACY) signals.push('queda');
  }
  const easyErrors = recent.filter(q => q.level === 1 && q.result === 'wrong').length;
  let rising = false;
  if (questions.length >= MIN_COMPARE) {
    const a = indiceErroPonderado(levels(earlier)), b = indiceErroPonderado(levels(recent));
    rising = a !== null && b !== null && b - a >= RISE_INDEX;
  }
  if (easyErrors >= EASY_ERRORS || rising) signals.push('base');
  if (questions.length >= MIN_COMPARE) {
    const times = questionDurations(questions, startT.questions || 0);
    const first = median(times.slice(0, RECENT).filter(ms => ms > 0));
    const last = median(times.slice(-RECENT).filter(ms => ms > 0));
    if (first && last && last >= first * SLOWDOWN) signals.push('lentidao');
  }
  const lastCards = cards.slice(-RECENT);
  if (lastCards.length >= RECENT && lastCards.filter(c => c.grade === 'errei').length / lastCards.length >= FLASHCARD_MISS_SHARE) {
    signals.push('flashcards');
  }
  return signals;
}

/**
 * Descanso sugerido: 1 min a cada 5 min estudados no bloco (entre 5 e 20) + 5 min por sinal.
 * `stopNow` quando 2 sinais ou mais aparecem antes do fim do bloco.
 */
export function suggestRest({ studiedMs = 0, events = [], startT = {}, blockDone = false } = {}) {
  const signals = blockSignals(events, startT);
  const base = Math.min(REST_MAX_BASE, Math.max(REST_MIN, Math.round(studiedMs / 60000 / 5)));
  return {
    minutes: base + REST_PER_SIGNAL * signals.length,
    base,
    signals,
    stopNow: !blockDone && signals.length >= SIGNALS_TO_STOP,
  };
}

/** Situação do bloco a partir do tempo total ativo da sessão. */
export function blockProgress(block, totalMs) {
  if (!block?.minutes) return null;
  const targetMs = block.minutes * 60000;
  const studiedMs = Math.max(0, totalMs - (block.startMs || 0));
  return { targetMs, studiedMs, remainingMs: Math.max(0, targetMs - studiedMs), done: studiedMs >= targetMs };
}
