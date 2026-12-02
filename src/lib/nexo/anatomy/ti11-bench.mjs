// Bancada isométrica das práticas do TI 1.1. Desenha o modelo que a correção usa:
// modeloDaBancada (motor) → kitPracticeBench (desenho). Função pura.
import { modeloDaBancada } from '../kit-practice-engine.js';
import { kitPracticeBench } from './kit-practice-bench.mjs';

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object|string[]} resposta  decisões do aluno (ou ordem, em ordenar)
 * @param {{ corrigido?: boolean, width?: number, height?: number, standalone?: boolean }} [opcoes]
 */
export function ti11Bench(modelo, resposta, { corrigido = false, ...opcoes } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  return kitPracticeBench(bancada, { tema: 'word', ...opcoes });
}

export const TI11_BENCH_LABEL = 'Bancada TI 1.1';
