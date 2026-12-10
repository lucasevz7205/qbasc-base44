import { normalizeDifficultyLevel } from './question-difficulty.js';

/**
 * Erro por nível de dificuldade (Lucas, 08/12/2026).
 * Errar uma fácil indica falha de base e pesa mais; errar uma difícil pesa menos.
 * O nível vem do item (questionBank[].difficulty); nada é gravado nas respostas.
 * Pesos e metas são hipóteses a calibrar com o histórico.
 */
export const NIVEIS = Object.freeze([1, 2, 3]);
export const NOME_NIVEL = Object.freeze({ 1: 'Fácil', 2: 'Médio', 3: 'Difícil' });
export const PESO_ERRO_NIVEL = Object.freeze({ 1: 3, 2: 2, 3: 1 });
export const META_ACERTO_NIVEL = Object.freeze({ 1: 0.9, 2: 0.75, 3: 0.6 });
/** Respostas válidas mínimas de difíceis no assunto para indicar revisão aprofundada. */
export const MIN_DIFICEIS_ASSUNTO = 3;
/** Respostas válidas mínimas no nível para comparar com a meta sem aviso de amostra pequena. */
export const MIN_AMOSTRA_NIVEL = 10;

const vazio = () => ({ correct: 0, wrong: 0, blank: 0 });
const fecha = group => Object.fromEntries(NIVEIS.map(level => [level, estatisticaNivel(group[level], level)]));

/** Completa as contagens de um nível com volume, válidas, acerto e situação diante da meta. */
export function estatisticaNivel(counts, level) {
  const { correct = 0, wrong = 0, blank = 0 } = counts || {};
  const valid = correct + wrong;
  const accuracy = valid ? correct / valid : null;
  const meta = META_ACERTO_NIVEL[level] ?? null;
  return {
    level, correct, wrong, blank, n: valid + blank, valid, accuracy,
    errorRate: valid ? wrong / valid : null, meta,
    belowMeta: accuracy !== null && meta !== null ? accuracy < meta : false,
    smallSample: valid < MIN_AMOSTRA_NIVEL,
  };
}

/**
 * Índice de erro ponderado: (3·erros fáceis + 2·erros médios + 1·erro difícil)
 * ÷ (3·válidas fáceis + 2·válidas médias + 1·válida difícil). Quanto menor, melhor.
 */
export function indiceErroPonderado(levels, pesos = PESO_ERRO_NIVEL) {
  let num = 0, den = 0;
  for (const level of NIVEIS) {
    const s = levels?.[level];
    if (!s) continue;
    const w = pesos[level] || 0;
    num += w * (s.wrong || 0);
    den += w * ((s.correct || 0) + (s.wrong || 0));
  }
  return den ? num / den : null;
}

const normalizaResultado = r => r === 'C' ? 'correct' : r === 'E' ? 'wrong' : r === 'B' ? 'blank' : r;

/**
 * Agrupa tentativas por nível. Aceita linhas do Desempenho ({ qid, result })
 * e do Navegador ({ itemId, resultado: 'C' | 'E' | 'B', topico }).
 * questionsById: Map de id → { difficulty, subjectId, topicId }.
 */
export function desempenhoPorNivel(attempts, questionsById) {
  const raw = { 1: vazio(), 2: vazio(), 3: vazio() };
  const semNivel = vazio();
  const porMateria = new Map();
  const porAssunto = new Map();
  for (const a of attempts || []) {
    const id = a?.qid ?? a?.itemId;
    const result = normalizaResultado(a?.result ?? a?.resultado);
    if (!id || !(result in semNivel)) continue;
    const q = questionsById?.get(id);
    const level = normalizeDifficultyLevel(q?.difficulty);
    if (!level) { semNivel[result]++; continue; }
    raw[level][result]++;
    const subjectId = q?.subjectId;
    if (subjectId) {
      const m = porMateria.get(subjectId) || { 1: vazio(), 2: vazio(), 3: vazio() };
      m[level][result]++;
      porMateria.set(subjectId, m);
    }
    const topicId = q?.topicId || (a?.topico && a.topico !== 'sem-tópico' ? a.topico : null);
    if (topicId) {
      const t = porAssunto.get(topicId) || { topicId, subjectId, 1: vazio(), 2: vazio(), 3: vazio() };
      t[level][result]++;
      porAssunto.set(topicId, t);
    }
  }
  const levels = fecha(raw);
  const total = NIVEIS.reduce((s, l) => s + levels[l].n, 0);
  return {
    levels,
    semNivel: { ...semNivel, n: semNivel.correct + semNivel.wrong + semNivel.blank },
    total,
    indice: indiceErroPonderado(levels),
    porMateria: [...porMateria].map(([subjectId, group]) => {
      const lv = fecha(group);
      return { subjectId, levels: lv, indice: indiceErroPonderado(lv) };
    }),
    porAssunto: [...porAssunto.values()].map(group => {
      const lv = fecha(group);
      return { topicId: group.topicId, subjectId: group.subjectId, levels: lv, indice: indiceErroPonderado(lv) };
    }),
  };
}

/**
 * Situação de um nível, com a mesma regra no resumo e nas linhas do Desempenho (só apresentação).
 * Precedência: sem dados → fácil abaixo da meta (revisão de base, vale mesmo com amostra pequena)
 * → amostra pequena → abaixo da meta → na meta.
 * Retorna 'vazio' | 'base' | 'amostra' | 'abaixo' | 'meta'.
 */
export function situacaoNivel(s) {
  if (!s || !s.valid) return 'vazio';
  if (s.level === 1 && s.belowMeta) return 'base';
  if (s.smallSample) return 'amostra';
  return s.belowMeta ? 'abaixo' : 'meta';
}

/**
 * Níveis por nó do Desempenho: assunto (topicId) e matéria (id da matéria no edital).
 * A matéria soma os assuntos dela no edital, para bater com as linhas do explorador.
 */
export function niveisPorNo(resultado, subjects) {
  const out = new Map();
  const assuntos = new Map((resultado?.porAssunto || []).map(t => [t.topicId, t]));
  for (const subject of subjects || []) {
    const raw = { 1: vazio(), 2: vazio(), 3: vazio() };
    let found = false;
    for (const topic of subject.topics || []) {
      const t = assuntos.get(topic.id);
      if (!t) continue;
      found = true;
      out.set(topic.id, { levels: t.levels, indice: t.indice });
      for (const level of NIVEIS) for (const k of ['correct', 'wrong', 'blank']) raw[level][k] += t.levels[level][k];
    }
    if (found) {
      const levels = fecha(raw);
      out.set(subject.id, { levels, indice: indiceErroPonderado(levels) });
    }
  }
  return out;
}

/**
 * Indicações por assunto:
 * - base: errou ao menos uma fácil → revisão de base (mapa e flashcards).
 * - aprofundar: difíceis abaixo da meta com amostra mínima → tutor socrático, Laboratório Feynman ou NEXO, como revisão.
 */
export function alertasPorNivel(resultado, { minDificeis = MIN_DIFICEIS_ASSUNTO } = {}) {
  const assuntos = resultado?.porAssunto || [];
  const base = assuntos.filter(t => t.levels[1].wrong > 0)
    .map(t => ({ topicId: t.topicId, subjectId: t.subjectId, erros: t.levels[1].wrong, validas: t.levels[1].valid, acerto: t.levels[1].accuracy }))
    .sort((a, b) => b.erros - a.erros || (a.acerto ?? 1) - (b.acerto ?? 1) || String(a.topicId).localeCompare(String(b.topicId)));
  const aprofundar = assuntos.filter(t => t.levels[3].valid >= minDificeis && t.levels[3].belowMeta)
    .map(t => ({ topicId: t.topicId, subjectId: t.subjectId, erros: t.levels[3].wrong, validas: t.levels[3].valid, acerto: t.levels[3].accuracy }))
    .sort((a, b) => (a.acerto ?? 1) - (b.acerto ?? 1) || b.validas - a.validas || String(a.topicId).localeCompare(String(b.topicId)));
  return { base, aprofundar };
}
