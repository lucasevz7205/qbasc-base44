// Bancada isométrica das práticas do CP 10. Desenha o modelo que a correção usa:
// modeloDaBancada (motor) → kitPracticeBench (desenho). Função pura.
import { modeloDaBancada } from '../kit-practice-engine.js';
import { kitPracticeBench } from './kit-practice-bench.mjs';

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object|string[]} resposta  decisões do aluno (ou ordem, em ordenar)
 * @param {{ corrigido?: boolean, width?: number, height?: number, standalone?: boolean }} [opcoes]
 */
export function cp10Bench(modelo, resposta, { corrigido = false, ...opcoes } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  return kitPracticeBench(bancada, { tema: 'brasil', ...opcoes });
}

export const CP10_BENCH_LABEL = 'Bancada CP 10';
