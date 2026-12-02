// Bancada isométrica do TI 1.4 · Compartilhamento e permissões.
// Objeto: um painel de acesso com dois seletores (escopo e permissão) e uma
// fileira de lâmpadas, uma coluna por pessoa. Cada lâmpada acende exatamente
// quando o modelo de acesso (acessoDoLink) diz que a pessoa abre ou edita.
// Função pura: mesmo estado → mesmo SVG.

import {
  cylinder, depthOf, dotsSvg, figureSvg, fitProjection, lineOnTop, lineSvg, pointsAt,
  slabOf, solidSvg,
} from './iso-kit.mjs';

const ESCOPOS = ['especificas', 'organizacao', 'qualquer'];
const PERMISSOES = ['ver', 'editar'];

// Detentes em graus, medidos no plano do painel.
const ANGULO_ESCOPO = [-60, 0, 60];
const ANGULO_PERMISSAO = [-35, 35];

const BASE = { x: -70, y: -50, w: 140, d: 100, r: 6 };
const PAINEL = { x: -60, y: -40, w: 120, d: 80, r: 4 };
const Z_BASE = 0;
const H_BASE = 6;
const Z_PAINEL = H_BASE;
const H_PAINEL = 3;
const Z_TOPO = Z_PAINEL + H_PAINEL;
const RAIO_KNOB = 11;
const ALTURA_KNOB = 7;
const RAIO_DETENTE = 16;
const KNOB_ESCOPO = { cx: -30, cy: 0 };
const KNOB_PERMISSAO = { cx: 30, cy: 0 };
const Z_LAMPADA = Z_TOPO;

function detente(centro, angulo) {
  const rad = (angulo * Math.PI) / 180;
  return [centro.cx + Math.cos(rad) * RAIO_DETENTE, centro.cy + Math.sin(rad) * RAIO_DETENTE];
}

function ponteiro(centro, angulo, p) {
  const rad = (angulo * Math.PI) / 180;
  const ponta = [centro.cx + Math.cos(rad) * (RAIO_KNOB - 2), centro.cy + Math.sin(rad) * (RAIO_KNOB - 2)];
  return lineSvg(lineOnTop([centro.cx, centro.cy], ponta, Z_TOPO + ALTURA_KNOB + 0.2, p), { tone: 'hi' });
}

// Posição de cada pessoa na fileira (colunas iguais, centradas no painel).
function posicaoLampada(indice, total, linha) {
  const passo = 96 / Math.max(total - 1, 1);
  const x = -48 + indice * passo;
  const y = linha === 'abre' ? 24 : 36;
  return [x, y];
}

/**
 * @param {{ escopo: string, permissao: string }} estado
 * @param {Array<{ id: string, abre: boolean, edita: boolean }>} pessoas  saída de acessoDoLink
 * @param {{ width?: number, height?: number, label?: string }} [opcoes]
 * @returns {string} SVG completo, pronto para inserir em um contêiner
 */
export function ti14SharingBench({ escopo, permissao }, pessoas, { width = 520, height = 340, label } = {}) {
  // Estado sem escolha (null): seletores sem detente marcado e lâmpadas apagadas.
  if (escopo !== null && !ESCOPOS.includes(escopo)) throw new Error('escopo inválido: ' + escopo);
  if (permissao !== null && !PERMISSOES.includes(permissao)) throw new Error('permissão inválida: ' + permissao);

  // Oito cantos da caixa da bancada: o enquadramento precisa de todos os extremos.
  const pontosMundo = [];
  for (const x of [BASE.x, BASE.x + BASE.w]) {
    for (const y of [BASE.y, BASE.y + BASE.d]) {
      pontosMundo.push([x, y, Z_BASE], [x, y, Z_TOPO + ALTURA_KNOB]);
    }
  }
  const p = fitProjection(pontosMundo, width, height, { pad: 22, headroom: 14 });

  const corpo = [];

  // Base e painel.
  corpo.push(solidSvg(slabOf(BASE, Z_BASE, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' }));
  corpo.push(solidSvg(slabOf(PAINEL, Z_PAINEL, H_PAINEL, p, 8, 0.4), { tone: 'hi', crease: 'faint' }));

  // Escala de detentes sobre o painel.
  const detentesEscopo = ANGULO_ESCOPO.map(a => detente(KNOB_ESCOPO, a));
  const detentesPermissao = ANGULO_PERMISSAO.map((a) => detente(KNOB_PERMISSAO, a));
  const detentes3d = [...detentesEscopo, ...detentesPermissao].map(([x, y]) => [x, y, Z_TOPO]);
  corpo.push(dotsSvg(pointsAt(detentes3d, p), { size: 0.7, tone: 'mid' }));

  // Seletores: escopo à esquerda, permissão à direita. Ordem: do fundo para a frente.
  const seletores = [
    { centro: KNOB_ESCOPO, angulos: ANGULO_ESCOPO, indice: escopo === null ? -1 : ESCOPOS.indexOf(escopo) },
    { centro: KNOB_PERMISSAO, angulos: ANGULO_PERMISSAO, indice: permissao === null ? -1 : PERMISSOES.indexOf(permissao) },
  ];
  for (const s of seletores) {
    corpo.push(solidSvg(cylinder(s.centro.cx, s.centro.cy, RAIO_KNOB, Z_TOPO, ALTURA_KNOB, p, 32, 0.5), { tone: 'hi', crease: 'faint' }));
    if (s.indice >= 0) corpo.push(ponteiro(s.centro, s.angulos[s.indice], p));
  }

  // Lâmpadas: uma coluna por pessoa, linha de "abre" e linha de "edita".
  const lampadas = [];
  pessoas.forEach((pessoa, i) => {
    for (const linha of ['abre', 'edita']) {
      const [x, y] = posicaoLampada(i, pessoas.length, linha);
      const aceso = Boolean(pessoa[linha]);
      lampadas.push({ x, y, aceso, linha, id: pessoa.id, depth: depthOf([x, y, Z_LAMPADA], p) });
    }
  });
  lampadas.sort((a, b) => a.depth - b.depth);
  for (const l of lampadas) {
    corpo.push(solidSvg(cylinder(l.x, l.y, 3.6, Z_LAMPADA, 2.6, p, 24, 0.3), {
      tone: l.aceso ? 'hi' : 'lo',
      crease: 'faint',
      lit: l.aceso,
      className: l.aceso ? 'ti14-lampada ti14-lampada--on' : 'ti14-lampada',
    }));
  }

  const rotulo = label ?? `Bancada de compartilhamento: escopo ${escopo ?? 'sem escolha'}, permissão ${permissao ?? 'sem escolha'}`;
  return figureSvg({ width, height, label: rotulo, body: corpo.join('') });
}

// Lâmpadas acesas por configuração, para conferência de testes.
export function lampadasAcesas(pessoas) {
  return pessoas.reduce((total, pessoa) => total + Number(Boolean(pessoa.abre)) + Number(Boolean(pessoa.edita)), 0);
}

export { ESCOPOS, PERMISSOES };
