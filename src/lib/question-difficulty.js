const DIFFICULTY_META = Object.freeze({
  1: Object.freeze({ level: 1, label: 'Fácil', tone: 'correct' }),
  2: Object.freeze({ level: 2, label: 'Médio', tone: 'attention' }),
  3: Object.freeze({ level: 3, label: 'Difícil', tone: 'incorrect' }),
});

export const DIFFICULTY_OPTIONS = Object.freeze([
  { value: '1', label: 'Fácil' },
  { value: '2', label: 'Médio' },
  { value: '3', label: 'Difícil' },
]);

/** Normaliza o nível de dificuldade para 1 (Fácil), 2 (Médio), 3 (Difícil) ou null. */
export function normalizeDifficultyLevel(value) {
  if (value === 1 || value === 2 || value === 3) return value;
  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (clean === '1' || clean === 'facil') return 1;
    if (clean === '2' || clean === 'medio' || clean === 'media') return 2;
    if (clean === '3' || clean === 'dificil') return 3;
  }
  return null;
}

/** Regra 3-2-1 (Lucas, 08/12/2026): 3 fáceis : 2 médios : 1 difícil em cada kit ou pacote. */
export const DIFFICULTY_RATIO = Object.freeze({ 1: 3, 2: 2, 3: 1 });

export const GAN_DIFFICULTY_MODES = Object.freeze([
  { value: '321', label: 'Regra 3-2-1 (padrão)' },
  { value: '1', label: 'Só fáceis' },
  { value: '2', label: 'Só médias' },
  { value: '3', label: 'Só difíceis' },
]);

/** Quantos itens de cada nível um total de N itens deve ter pela regra 3-2-1. */
export function difficultyTargets(total) {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  const hard = Math.round(n / 6);
  const medium = Math.round(n / 3);
  return { 1: n - medium - hard, 2: medium, 3: hard };
}

/** Sequência de níveis intercalada, para que cada lote pequeno saia misturado. */
export function difficultySequence(total, mode = '321') {
  const n = Math.max(0, Math.floor(Number(total) || 0));
  const single = normalizeDifficultyLevel(mode);
  if (single) return Array.from({ length: n }, () => single);
  const targets = difficultyTargets(n);
  const used = { 1: 0, 2: 0, 3: 0 };
  const sequence = [];
  for (let i = 1; i <= n; i++) {
    let pick = 1, best = -Infinity;
    for (const level of [1, 2, 3]) {
      if (used[level] >= targets[level]) continue;
      const lag = (targets[level] * i) / n - used[level];
      if (lag > best) { best = lag; pick = level; }
    }
    used[pick]++;
    sequence.push(pick);
  }
  return sequence;
}

function mixFromLevels(levels) {
  const mix = { facil: 0, medio: 0, dificil: 0 };
  for (const level of levels) mix[level === 1 ? 'facil' : level === 2 ? 'medio' : 'dificil']++;
  return mix;
}

/** Divide a regra escolhida entre os lotes de geração (cada lote recebe {facil, medio, dificil}). */
export function splitDifficultyMix(mode, counts) {
  const sizes = (counts || []).map(count => Math.max(0, Math.floor(Number(count) || 0)));
  const sequence = difficultySequence(sizes.reduce((sum, size) => sum + size, 0), mode);
  let cursor = 0;
  return sizes.map(size => {
    const slice = sequence.slice(cursor, cursor + size);
    cursor += size;
    return mixFromLevels(slice);
  });
}

/** Mistura válida para `count` itens; se ausente ou inconsistente, aplica a regra 3-2-1. */
export function resolveDifficultyMix(mix, count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  const clean = mix && ['facil', 'medio', 'dificil'].every(key => Number.isInteger(mix[key]) && mix[key] >= 0)
    ? { facil: mix.facil, medio: mix.medio, dificil: mix.dificil } : null;
  if (clean && clean.facil + clean.medio + clean.dificil === n) return clean;
  const targets = difficultyTargets(n);
  return { facil: targets[1], medio: targets[2], dificil: targets[3] };
}

/** O que falta de cada nível depois de uma rodada que entregou parte dos itens. */
export function remainingDifficultyMix(mix, receivedLevels, needed) {
  if (!mix) return undefined;
  const rest = { facil: mix.facil || 0, medio: mix.medio || 0, dificil: mix.dificil || 0 };
  for (const value of receivedLevels || []) {
    const key = ({ 1: 'facil', 2: 'medio', 3: 'dificil' })[normalizeDifficultyLevel(value)];
    if (key && rest[key] > 0) rest[key]--;
  }
  let total = rest.facil + rest.medio + rest.dificil;
  for (const key of ['dificil', 'medio', 'facil']) {
    while (total > needed && rest[key] > 0) { rest[key]--; total--; }
  }
  rest.facil += Math.max(0, needed - total);
  return rest;
}

/** Retorna os dados de exibição do selo de dificuldade no padrão do Design System. */
export function difficultyDetail(value) {
  const level = normalizeDifficultyLevel(value);
  return level ? DIFFICULTY_META[level] : null;
}