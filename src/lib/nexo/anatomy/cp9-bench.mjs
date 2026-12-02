// Bancada isométrica das práticas do CP 9. Desenha o modelo que a correção usa:
// modeloDaBancada (motor) → kitPracticeBench (desenho). Função pura.
import { modeloDaBancada } from '../kit-practice-engine.js';
import { kitPracticeBench } from './kit-practice-bench.mjs';

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object|string[]} resposta  decisões do aluno (ou ordem, em ordenar)
 * @param {{ corrigido?: boolean, width?: number, height?: number, standalone?: boolean }} [opcoes]
 */
export function cp9Bench(modelo, resposta, { corrigido = false, ...opcoes } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  return kitPracticeBench(bancada, { tema: 'estado', ...opcoes });
}

export const CP9_BENCH_LABEL = 'Bancada CP 9';
