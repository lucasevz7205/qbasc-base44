import { ganFailureLabel } from './gan-diagnostics.js';
import { mechanismDetail } from './cebraspe-v1-taxonomy.js';
import { questionQualityProblems } from './item-quality.js';
import { normalizeDifficultyLevel, remainingDifficultyMix } from './question-difficulty.js';

const text = value => typeof value === 'string' ? value.trim() : '';
const statementKey = value => text(value).normalize('NFC').replace(/\s+/g, ' ').toLowerCase();

export function ganReviewDraft(item) {
  return {
    statement: item.enunciado || '',
    key: item.gabarito || '',
    explanation: item.comentario || '',
    mecanismo: item.mecanismo || '',
    dificuldade: normalizeDifficultyLevel(item.dificuldade) ? String(normalizeDifficultyLevel(item.dificuldade)) : '',
    trechoDecisivo: item.trechoDecisivo || '',
    correcaoMinima: item.correcaoMinima || '',
  };
}

export function ganReviewQuality(draft, questionBank = [], currentId, { checkFalsification = false } = {}) {
  const statement = statementKey(draft.statement);
  const { problems, warnings } = questionQualityProblems(draft, { checkComment: false, checkFalsification });
  if (statement.length < 20) {
    problems.unshift({ code: 'enunciado_curto', message: 'Escreva um enunciado completo com pelo menos 20 caracteres.' });
  } else if (questionBank.some(row => row.id !== currentId && statementKey(row.statement) === statement)) {
    problems.unshift({ code: 'enunciado_repetido', message: 'Já existe uma questão no banco com este enunciado.' });
  }
  if (!['C', 'E'].includes(draft.key)) {
    problems.unshift({ code: 'gabarito_ausente', message: 'Escolha o gabarito Certo ou Errado.' });
  }
  return { problems, warnings };
}

export function canAutoApproveGan(item, targetNodeId, questionBank = []) {
  const verificacao = item.fundamentacaoCega?.verificacao;
  const grounded = verificacao === 'trecho_localizado' || verificacao === 'sem_fonte';
  return item.statusConfronto === 'aprovada_gan'
    && item.mapaNoId === targetNodeId
    && item.blindKeyMatch === true
    && item.veredictoDiscriminador === 'APROVADA'
    && Number.isFinite(item.ganScore) && item.ganScore >= 80 && item.ganScore <= 100
    && grounded
    && Boolean(text(item.comentario))
    && !ganReviewQuality(ganReviewDraft(item), questionBank, item.id, { checkFalsification: true }).problems.length;
}

export function approveGanReview(item, draft, questionBank = []) {
  const { problems } = ganReviewQuality(draft, questionBank, item.id);
  if (problems.length) throw new Error(problems[0].message);
  return {
    ...item,
    enunciado: text(draft.statement),
    gabarito: draft.key,
    comentario: text(draft.explanation),
    mecanismo: draft.mecanismo,
    mecanismoNome: mechanismDetail(draft.mecanismo).n,
    ...(normalizeDifficultyLevel(draft.dificuldade) ? { dificuldade: normalizeDifficultyLevel(draft.dificuldade) } : {}),
    trechoDecisivo: text(draft.trechoDecisivo),
    correcaoMinima: text(draft.correcaoMinima),
    statusConfronto: 'aprovada_manual',
    aprovadaParaSessao: true,
    revisaoManual: {
      statusAnterior: item.statusConfronto,
      gabaritoProposto: item.gabarito || null,
      em: new Date().toISOString(),
    },
  };
}

export function ganReviewEntries(node, result, forReview) {
  const items = Array.isArray(result.questoes)
    ? result.questoes
    : [...(result.aprovadas || []), ...(result.bloqueadas || [])];
  const saved = new Map((result.registros || []).map(record => [record.id, record]));
  return items.map(item => ({
    item,
    node,
    reviewId: result.reviewId,
    record: saved.get(item.id),
    status: saved.has(item.id) ? 'saved' : forReview ? 'pending' : 'report',
  }));
}

/**
 * Personal runs replace unsaved slots. Administrative runs keep their existing
 * target of proposals submitted for review.
 */
export async function runGanRound(parts, generateNode, isDiscarded, { targetSaved = false } = {}) {
  const entries = [];
  const seenIds = new Set();
  const sourceUnavailable = new Set();
  const maxPasses = targetSaved ? 3 : 2;
  let queued = parts;
  let failure = '';
  let saveFailures = 0;

  for (let pass = 0; pass < maxPasses && queued.length; pass++) {
    const replacements = [];
    for (const { target, count, mix, keyMix } of queued) {
      if (isDiscarded()) return null;
      if (sourceUnavailable.has(target.id)) continue;

      let received = 0;
      const receivedLevels = [];
      try {
        const result = await generateNode(target, count, mix, keyMix);
        if (isDiscarded()) return null;
        if (result?.falha) {
          failure = ganFailureLabel(result.falha);
          if (targetSaved && result.falha.codigo === 'fonte-insuficiente') {
            sourceUnavailable.add(target.id);
          }
        } else {
          const candidates = ganReviewEntries(target, result || {}, true);
          const batchEntries = targetSaved ? candidates.filter(({ item }) => {
            if (seenIds.has(item.id)) return false;
            seenIds.add(item.id);
            return true;
          }) : candidates.slice(0, count);
          const counted = targetSaved ? batchEntries.filter(entry => entry.status === 'saved') : batchEntries;
          received = counted.length;
          receivedLevels.push(...counted.map(entry => entry.record?.dificuldade ?? entry.item?.dificuldade));
          entries.push(...batchEntries);
          saveFailures += result?.falhasGravacao || 0;
        }
      } catch (err) {
        failure = err?.message || 'Falha na geração.';
      }
      if (received < count && !sourceUnavailable.has(target.id)) {
        const needed = count - received;
        replacements.push({ target, count: needed, ...(mix ? { mix: remainingDifficultyMix(mix, receivedLevels, needed) } : {}) });
      }
    }
    queued = replacements;
  }

  return { entries, failure, saveFailures };
}