import { analiseErros, analiseMicroSubtopicos, navegadorDisciplinas, navegadorExport, navegadorSemanal, navegadorTopicos } from './navegador.js';
import { navegadorCartoes } from './navegador-cartoes.js';

const cachePorRecords = new WeakMap();
let cacheFallback = null;

function chaveEscopo(today, questions, flashcards, subjects, mapNodes) {
  return [
    today || '',
    Array.isArray(questions) ? questions.length : 0,
    Array.isArray(flashcards) ? flashcards.length : 0,
    Array.isArray(subjects) ? subjects.length : 0,
    Array.isArray(mapNodes) ? mapNodes.length : 0,
  ].join('|');
}

/**
 * Snapshot compartilhado entre Desempenho (NavegadorPanel) e o Agente Flutuante (NavegadorPlanner).
 * Evita recalcular `navegadorExport`, `navegadorTopicos`, `analiseErros`, `analiseMicroSubtopicos` e `navegadorCartoes`
 * múltiplas vezes sobre milhares de respostas quando `records` e `today` não mudaram.
 */
export function obterAnaliseNavegadorCache({ records, questions = [], flashcards = [], subjects = [], mindMaps = [], mapNodes = [], today }) {
  const key = chaveEscopo(today, questions, flashcards, subjects, mapNodes);
  if (records && typeof records === 'object') {
    const mapa = cachePorRecords.get(records);
    if (mapa?.has(key)) return mapa.get(key);
    const calculado = calcularSnapshot({ records, questions, flashcards, subjects, mindMaps, mapNodes, today });
    const novoMapa = mapa || new Map();
    novoMapa.set(key, calculado);
    cachePorRecords.set(records, novoMapa);
    return calculado;
  }
  if (cacheFallback && cacheFallback.key === key && cacheFallback.records === records) {
    return cacheFallback.value;
  }
  const value = calcularSnapshot({ records, questions, flashcards, subjects, mindMaps, mapNodes, today });
  cacheFallback = { key, records, value };
  return value;
}

function calcularSnapshot({ records, questions, flashcards, subjects, mindMaps, mapNodes, today }) {
  const payload = navegadorExport(records, questions, today);
  const semanal = navegadorSemanal(payload.respostas, today);
  const analise = navegadorTopicos(payload.respostas, today);
  const materias = navegadorDisciplinas(analise, subjects);
  const erros = analiseErros(payload.respostas, today);
  const micro = analiseMicroSubtopicos(payload.respostas, today, { mapNodes, mindMaps, questions, topicosAnalise: analise });
  const cartoes = navegadorCartoes(records?.cartoes_aval, flashcards, today);
  return { payload, semanal, analise, materias, erros, micro, cartoes };
}