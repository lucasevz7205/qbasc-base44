// Bancada isométrica das práticas do LG 3.7 (seleção de inferência). Desenha o modelo que a
// correção usa: modeloDaBancada (motor) → kitPracticeBench (desenho). Função pura.
// O mostruário traz os objetos do assunto: a folha do texto, o leitor, a ponte do saber partilhado,
// a âncora, a balança da força, o selo da conclusão autorizada, os medidores de força, a escada
// dos horizontes e as folhas com acréscimo, corte ou risco (kit-emblemas.mjs, tema `inferencia`).
import { modeloDaBancada } from '../kit-practice-engine.js';
import { kitPracticeBench } from './kit-practice-bench.mjs';

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object} resposta  decisões do aluno
 * @param {{ corrigido?: boolean, width?: number, standalone?: boolean }} [opcoes]
 */
export function lg37Bench(modelo, resposta, { corrigido = false, ...opcoes } = {}) {
  const bruta = modeloDaBancada(modelo, resposta, { corrigido });
  // Teste ainda não ajustado fica neutro: no exemplo resolvido, só o que já foi decidido ganha marca.
  const bancada = bruta.tipo === 'painel'
    ? { ...bruta, controles: bruta.controles.map(controle => (controle.valor == null ? { ...controle, ok: null } : controle)) }
    : bruta;
  return kitPracticeBench(bancada, { tema: 'inferencia', ...opcoes });
}

export const LG37_BENCH_LABEL = 'Bancada LG 3.7';
