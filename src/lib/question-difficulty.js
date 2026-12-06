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

/** Retorna os dados de exibição do selo de dificuldade no padrão do Design System. */
export function difficultyDetail(value) {
  const level = normalizeDifficultyLevel(value);
  return level ? DIFFICULTY_META[level] : null;
}