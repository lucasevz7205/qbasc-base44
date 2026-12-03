// Bancada do RF 1 (pipeline de transcrição no tempo): a estação de transcrição inteira. Ao fundo, o
// monitor lista as etapas na ordem que está na mesa; na frente, o trilho mostra cada etapa como o
// objeto real dela (rf1-trilho.mjs), com a plaquinha da posição.
//
// Recebe só o estado: no exemplo, quantas estações já acenderam (`ativas`); no treino, a ordem que o
// aluno montou (`ordem`) e, depois de verificar, o acerto de cada posição (`correcao`), o mesmo da
// correção que gera o placar. Antes de verificar, nenhuma estação muda de cor. Função pura.

import { figureSvg, slabOf, solidSvg } from './iso-kit.mjs';
import { enquadrarJusto } from './enquadrar.mjs';
import { CENAS, ESTACAO, MICROFONE, MONITOR } from './kit-cenas.mjs';
import { trilhoSvg } from './rf1-trilho.mjs';
import { RF1 as KIT } from '../rf1-pipeline.js';

const H_BASE = 5;
const L = (texto, tom = 'hi') => ({ texto, tom });

// O que está na mesa: a sequência de etapas e o estado de cada estação.
export function mesaDoRf1(practice, { modo = 'treino', ativas = 0, ordem, correcao } = {}) {
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  const porId = new Map(bloco.etapas.map(e => [e.id, e]));
  const ids = modo === 'exemplo' ? bloco.etapas.map(e => e.id) : (ordem?.length ? ordem : bloco.ordemInicial);
  return ids.map((id, i) => {
    const etapa = porId.get(id);
    let estado = 'neutro';
    if (modo === 'exemplo') estado = i < ativas ? 'aceso' : 'neutro';
    else if (Array.isArray(correcao)) estado = correcao[i] === true ? 'ok' : correcao[i] === false ? 'erro' : 'neutro';
    return { id, objeto: etapa.objeto, curto: etapa.curto, estado };
  });
}

// A tela do monitor: as etapas na ordem da mesa, numeradas como as plaquinhas do trilho.
export function legendaRf1(estacoes, { modo = 'treino' } = {}) {
  // No exemplo, as etapas ainda não acesas ficam mais apagadas; no treino, todas se leem por igual
  // (a cor de acerto e erro fica nos objetos do trilho e no texto da correção).
  const tom = estado => (modo === 'exemplo' && estado !== 'aceso' ? 'mid' : 'hi');
  return estacoes.map((estacao, i) => L((i + 1) + ' · ' + estacao.curto, tom(estacao.estado)));
}

export function rf1Bench(practice, { modo = 'treino', ativas, ordem, correcao, label, width = 560 } = {}) {
  if (!KIT.practices.includes(practice)) throw new Error('prática fora do RF 1: ' + practice?.nodeId);
  const estacoes = mesaDoRf1(practice, { modo, ativas: ativas ?? 0, ordem, correcao });
  const { x0, x1, y0, y1 } = ESTACAO;
  const pontos = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) pontos.push([x, y, 0]);
  const topo = MONITOR.z + MONITOR.h;
  pontos.push([MONITOR.x, MONITOR.y - 2, topo], [MONITOR.x + MONITOR.w, MONITOR.y - 2, topo], [MICROFONE.x - 4, MICROFONE.y, H_BASE + MICROFONE.altura]);
  const { p, height } = enquadrarJusto(pontos, width, { margem: 6, azimuth: 68, elevation: 32 });
  const mesa = solidSvg(slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 6 }, 0, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
  const cena = CENAS.fala.svg(p, { legenda: legendaRf1(estacoes, { modo }), objetos: { semOnda: true }, linhasMax: 7 });
  const rotulo = label ?? 'Bancada RF 1: ' + practice.title;
  return figureSvg({ width, height, label: rotulo, body: mesa + cena + trilhoSvg(p, estacoes) });
}
