// Produção em massa de kits do NEXO (dez. 2026). Cada Tópico entra como um arquivo de dados
// (src/data/nexo-massa/<topicId>.json) com uma prática por Tópico direto do Núcleo do kit de estudo,
// no motor comum (kit-practice-engine.js) e na folha do LG 3.8 (anatomy/lg38-bench.mjs).
// Este módulo transforma o arquivo de dados no mesmo formato dos kits feitos à mão (LG 6.2):
// práticas, atividades, validador canônico e registro de verossimilhança da figura.
import { cartoesDoModelo, criarAtividades, criarValidador } from '../kit-practice-engine.js';

export const MASSA_CENA = 'paragrafo';
export const MASSA_COMPONENTE = 'NexoMassaPractice';

// Identificadores do kit encurtados para o sufixo do ramo (`…-r2.1` → `r2.1`), como no LG 6.2,
// só quando o encurtamento não cria repetição; senão, ficam os identificadores do kit.
const curto = id => String(id).replace(/^.*-(r\d+(?:\.\d+)*)$/, '$1');
function idsDoMapa(ramos, acc = []) {
  for (const ramo of ramos || []) { acc.push(ramo.id); idsDoMapa(ramo.f, acc); }
  return acc;
}
export function encurtamentoSeguro(mapa) {
  const ids = idsDoMapa(mapa.ramos);
  const curtos = ids.map(curto);
  return new Set(curtos).size === curtos.length && new Set(ids).size === ids.length;
}

export function normalizarFonte(mapaKit, cartoesKit) {
  if (!encurtamentoSeguro(mapaKit)) return { mapa: mapaKit, cartoes: cartoesKit };
  const encurtar = no => ({ ...no, id: curto(no.id), ...(no.f ? { f: no.f.map(encurtar) } : {}) });
  return {
    mapa: { ...mapaKit, ramos: mapaKit.ramos.map(encurtar) },
    cartoes: cartoesKit.map(card => ({ ...card, no: curto(card.no) })),
  };
}

// Ramos de 2º nível que recebem prática: os do mapa, sem repetição de id.
export function ramosDoKit(mapa) {
  const vistos = new Set();
  return mapa.ramos.filter(ramo => (vistos.has(ramo.id) ? false : vistos.add(ramo.id)));
}

const congelar = valor => {
  if (valor && typeof valor === 'object') { Object.values(valor).forEach(congelar); Object.freeze(valor); }
  return valor;
};

export function montarKitMassa(def, mapaKit, cartoesKit) {
  const { topicId, subjectId, rotulo, kitTitulo, etiqueta } = def;
  const { mapa, cartoes } = normalizarFonte(mapaKit, cartoesKit);
  const avisoInedito = def.inedito ?? 'Casos inéditos do treino, criados para a prática.';
  const practices = def.practices.map(p => {
    const treino = { ...p.treino, caso: p.treino.caso.includes(avisoInedito) ? p.treino.caso : p.treino.caso + ' ' + avisoInedito };
    const usados = new Set([...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(treino)]);
    return congelar({ ...structuredClone(p), treino: structuredClone(treino), mecanica: treino.mecanica, cartoes: [...usados], etiqueta });
  });
  const prefixosFonte = [...new Set(cartoes.map(card => String(card.fonte)))];
  const recommend = criarValidador({ topicId, subjectId, mapa, cartoes, prefixosFonte, rotulo });
  const activities = () => criarAtividades({ practices, topicId, subjectId, kitTitulo });
  const fidelity = Object.freeze({
    status: 'tematica',
    cena: MASSA_CENA,
    objetosReais: Object.freeze([
      'folha com os trechos do caso, um por linha', 'letra de cada trecho, a mesma da lista de comandos',
      ...(def.objetosReais ?? []),
      'marca de certo ou errado na etiqueta depois de conferir',
    ]),
  });
  return Object.freeze({ topicId, subjectId, rotulo, kitTitulo, etiqueta, mapa, cartoes, practices: Object.freeze(practices), activities, recommend, fidelity });
}
