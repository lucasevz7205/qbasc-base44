import { modeloDaBancada } from './kit-practice-engine.js';
import { kitPracticeBench } from './anatomy/kit-practice-bench.mjs';

export function segundaTiDcBench(modelo, resposta, { corrigido, ...options } = {}) {
  return kitPracticeBench(modeloDaBancada(modelo, resposta, { corrigido }), options);
}

// Exemplo e treino têm documentos diferentes. Cada colocação altera a figura e
// produz feedback pelo mesmo motor usado para avaliar o percurso do estudante.
export function oficina({ id, titulo, objetivo, fonte, mecanica, destinos, exemplo, desafio }) {
  const campo = { comparar: 'lados', classificar: 'categorias', associar: 'alvos' }[mecanica];
  function documento(caso) {
    return {
      mecanica, caso: caso[0], origem: 'QBAsc',
      instrucao: 'Distribua os trechos do documento. Confira a posição de cada ficha na figura antes de verificar.',
      [campo]: destinos.map(([value, label, desc]) => ({ value, label, desc })),
      itens: caso.slice(1).map(([label, expected, why], index) => ({
        id: 'f' + (index + 1), label, expected, why,
      })),
    };
  }
  const modelo = documento(exemplo);
  const treino = documento(desafio);
  let resposta = {};
  const passos = modelo.itens.map((item, index) => {
    const grupo = destinos.find(([valor]) => valor === item.expected)[1];
    resposta = { ...resposta, [item.id]: item.expected };
    return { titulo: 'Ficha ' + (index + 1), resposta, acao: 'Posicione «' + item.label + '» em «' + grupo + '».',
      efeito: 'A ficha ' + String.fromCharCode(65 + index) + ' passa ao destino «' + grupo + '».', porque: item.why };
  });
  return { nodeId: id, title: titulo, objetivo, fonte, mecanica,
    exemplo: { modelo, caso: modelo.caso, origem: 'QBAsc', passos, resumo: objetivo }, treino };
}
