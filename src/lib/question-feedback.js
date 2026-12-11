import { mechanismDetail, mechanismForKey, mechanismOptionList } from './cebraspe-v1-taxonomy.js';

export const ERROR_ORIGINS = {
  recuperacao: 'Não lembrei',
  interferencia: 'Confundi com outra regra',
  leitura: 'Li rápido demais',
  compreensao: 'Não entendi o conceito',
};

/** Hipercorreção: por que a resposta errada parecia certa (só quando a confiança era 3). */
export const CERTAINTY_REASONS = {
  regra_parecida: 'Confundi com uma regra parecida',
  decorei_errado: 'Decorei a regra errada',
  li_rapido: 'Li rápido e confiei',
  pegadinha: 'Caí na pegadinha da banca',
};

const clean = value => typeof value === 'string' ? value.trim() : '';
const simple = value => clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ');
const cleanExcerpts = value => {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);
  const single = clean(value);
  return single ? [single] : [];
};

export function mechanismOptions(answer) {
  return mechanismOptionList(answer);
}

export function indexQuestionMechanisms(analysis, traps) {
  const byId = rows => {
    const result = new Map();
    for (const [id, row] of rows) {
      if (!id || !mechanismDetail(clean(row.mecanismo).toUpperCase())) continue;
      if (!result.has(id)) result.set(id, []);
      result.get(id).push(row);
    }
    return result;
  };
  return {
    analysis: byId((analysis || []).filter(row => row && !row.anulado).map(row => [clean(row.item), row])),
    traps: byId((traps || []).flatMap(row => Array.isArray(row?.qids) ? row.qids.map(id => [clean(id), row]) : [])),
  };
}

export function resolveQuestionTrap(question, key, links) {
  if (clean(question.mecanismo) || clean(question.mecanismoNome) || clean(question.trap?.name)) {
    return questionTrap(question, undefined, key);
  }
  const agreed = rows => {
    const compatible = (rows || []).filter(row => mechanismForKey(clean(row.mecanismo).toUpperCase(), key) &&
      (!row.gabarito || clean(row.gabarito).toUpperCase() === key));
    return new Set(compatible.map(row => clean(row.mecanismo).toUpperCase())).size === 1 ? compatible[0] : null;
  };
  const analysis = agreed(links.analysis.get(question.id));
  if (analysis) return questionTrap(question, { ...analysis, source: 'Análise de questões' }, key);
  const trap = agreed(links.traps.get(question.id));
  if (!trap) return undefined;
  return questionTrap(question, {
    mecanismo: trap.mecanismo,
    source: 'Acervo de pegadinhas',
    linkedRule: trap.regra,
    linkedSignal: trap.sinal,
  }, key);
}

/** Contrato da V1. Registros antigos com o mesmo código mas outro significado
 * permanecem sinalizados como legados para conferência, nunca reclassificados. */
export function questionTrap(question = {}, legacy, key) {
  const code = clean(question.mecanismo || legacy?.mecanismo).toUpperCase();
  const entry = mechanismDetail(code);
  const named = clean(question.mecanismoNome);
  const hasConflict = !!(entry && named && simple(named) !== simple(entry.n) &&
    !simple(named).includes(simple(entry.n)) && !simple(entry.n).includes(simple(named)));
  const suppliedName = named || clean(question.trap?.name);
  if (!entry && !suppliedName) return undefined;
  const itemExcerpts = cleanExcerpts(question.trecho_decisivo_item);
  if (hasConflict) {
    return {
      name: code + ' · ' + named + ' (classificação de versão anterior)',
      code: undefined, legacyCode: code, legacyConflict: true,
      description: clean(question.trap?.description) || clean(question.correcaoMinima),
      correction: clean(question.correcaoMinima),
      evidence: clean(question.evidencia) || clean(question.trechoDecisivo) || clean(legacy?.evidencia),
      ...(itemExcerpts.length ? { itemExcerpts } : {}),
      vaccine: 'Classificação antiga incompatível com o catálogo QB V1. Confira a fundamentação e identifique novamente; nenhum rótulo foi convertido automaticamente.',
    };
  }
  if (entry && key && !mechanismForKey(code, key)) return { name: code + ' · ' + entry.n, keyConflict: true };
  if (!entry) return {
    name: suppliedName, code: undefined, description: clean(question.trap?.description),
    correction: clean(question.correcaoMinima),
    evidence: clean(question.evidencia),
    ...(itemExcerpts.length ? { itemExcerpts } : {}),
    vaccine: clean(question.vacina),
  };
  return {
    name: code + ' · ' + entry.n, code,
    description: clean(question.trap?.description) || clean(question.correcaoMinima) || entry.o,
    // Correção mínima registrada no item: usada só para destacar o trecho alterado na tela.
    correction: clean(question.correcaoMinima),
    vaccine: clean(question.vacina) || clean(legacy?.vacina) || entry.v,
    evidence: clean(question.evidencia) || clean(question.trechoDecisivo) || clean(legacy?.evidencia),
    ...(itemExcerpts.length ? { itemExcerpts } : {}),
    source: legacy?.source,
    linkedRule: clean(legacy?.linkedRule),
    linkedSignal: clean(legacy?.linkedSignal),
    keyQuestion: entry.pergunta,
    shortRule: entry.lema,
    signs: entry.s,
    practicalAction: entry.acao,
    strategy: entry.strategy,
  };
}

export function findErrorReflection(notes, questionId, attemptAt, response) {
  if (!questionId || !attemptAt) return undefined;
  return notes?.find(note => note?.qid === questionId && note.tentativaEm === attemptAt)
    || response?.justificativas?.find?.(note => note?.tentativaEm === attemptAt);
}

export function buildErrorReflection({ questionId, sessionId, attemptAt, marked, origin, text, highConfidence = false, certainty }) {
  const note = clean(text);
  const instant = Date.parse(attemptAt);
  if (!questionId || !sessionId || !Number.isFinite(instant) || !Object.hasOwn(ERROR_ORIGINS, origin) || !note || note.length > 2000) {
    throw new Error('Marque a origem do erro e escreva uma justificativa de até 2.000 caracteres.');
  }
  if (highConfidence && !Object.hasOwn(CERTAINTY_REASONS, certainty)) {
    throw new Error('Marque por que você tinha certeza.');
  }
  return {
    ...(highConfidence ? { erroCerteza: true, porqueCerteza: certainty } : {}),
    id: 'just-' + sessionId + '-' + instant,
    qid: questionId,
    tentativaEm: attemptAt,
    marcada: marked,
    origem: origin,
    texto: note,
    em: new Date().toISOString(),
  };
}