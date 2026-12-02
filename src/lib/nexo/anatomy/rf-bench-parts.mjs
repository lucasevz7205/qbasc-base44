// Peças isométricas das bancadas RF 1.5–1.7. Recebe a CENA (estado físico calculado por
// cenaDe em rf-practices-core.js) e desenha o instrumento: seletores, lâmpadas, caixas, pares
// ou trilho de etapas. Não recebe gabarito. Função pura: mesma cena → mesmo SVG.

import {
  cylinder, dotsSvg, figureSvg, fitProjection, lineOnTop, lineSvg, pointsAt, slabOf, solidSvg,
} from './iso-kit.mjs';
import { CENAS } from './kit-cenas.mjs';

const MUNDO = { x0: -110, x1: 110, y0: -70, y1: 70, zTopo: 22 };
const Z_BASE = 0;
const H_BASE = 6;
const Z_TAMPO = H_BASE;
const RAIO_SELETOR = 13;
const ALTURA_SELETOR = 6;
const RAIO_DETENTE = 17;
const RAIO_LAMPADA = 5.5;
const ALTURA_LAMPADA = 4;

// Posições dos detentes: um seletor com n posições vai de −60° a 60°; com duas, de −35° a 35°.
export function detentesDe(total) {
  if (total <= 1) return [0];
  const meio = total === 2 ? 35 : 60;
  return Array.from({ length: total }, (_, i) => -meio + (2 * meio * i) / (total - 1));
}

function ponteiroDoSeletor(cx, cy, angulo, p) {
  const rad = (angulo - 90) * Math.PI / 180;
  const ponta = [cx + Math.cos(rad) * (RAIO_SELETOR - 2), cy + Math.sin(rad) * (RAIO_SELETOR - 2)];
  return lineSvg(lineOnTop([cx, cy], ponta, Z_TAMPO + ALTURA_SELETOR + 0.2, p), { tone: 'hi' });
}

// Regra de verossimilhança: ao fundo da bancada fica a cena de fala (microfone, onda e legenda).
function base(p, cena, legenda) {
  const fundo = cena.fundo;
  const plano = { x: MUNDO.x0, y: MUNDO.y0 - fundo, w: MUNDO.x1 - MUNDO.x0, d: MUNDO.y1 - MUNDO.y0 + fundo, r: 6 };
  return solidSvg(slabOf(plano, Z_BASE, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' }) + cena.svg(p, { largura: MUNDO.x1 - MUNDO.x0, meiaP: -MUNDO.y0, legenda });
}

// Seletores (simular e comparar): um por decisão, na posição da opção escolhida.
function seletores(cena, p) {
  const n = cena.seletores.length;
  const centros = n === 1 ? [0] : [-46, 46];
  const corpo = [];
  cena.seletores.forEach((s, i) => {
    const cx = centros[i];
    const cy = 0;
    const angulos = detentesDe(s.total);
    const pontos = angulos.map(a => {
      const rad = (a - 90) * Math.PI / 180;
      return [cx + Math.cos(rad) * RAIO_DETENTE, cy + Math.sin(rad) * RAIO_DETENTE, Z_TAMPO];
    });
    corpo.push(dotsSvg(pointsAt(pontos, p), { size: 0.7, tone: 'mid' }));
    corpo.push(solidSvg(cylinder(cx, cy, RAIO_SELETOR, Z_TAMPO, ALTURA_SELETOR, p, 32, 0.5), { tone: 'hi', crease: 'faint' }));
    if (s.posicao >= 0) corpo.push(ponteiroDoSeletor(cx, cy, angulos[s.posicao], p));
  });
  return corpo.join('');
}

// Lâmpadas: uma fileira na frente da bancada, acesa quando a luz está on.
function lampadas(luzes, p) {
  const n = luzes.length;
  return luzes.map((luz, i) => {
    const x = n === 1 ? 0 : -60 + (120 * i) / (n - 1);
    const y = 46;
    return solidSvg(cylinder(x, y, RAIO_LAMPADA, Z_TAMPO, ALTURA_LAMPADA, p, 24, 0.3), {
      tone: luz.on ? 'hi' : 'lo',
      crease: 'faint',
      lit: luz.on,
      className: luz.on ? 'rf-lampada rf-lampada--on' : 'rf-lampada',
    });
  }).join('');
}

// Caixas (classificar): uma caixa por opção; cada item fica na caixa escolhida ou na bandeja.
function caixas(cena, p) {
  const n = cena.caixas;
  const passo = 180 / n;
  const centroDaCaixa = i => -90 + passo * (i + 0.5);
  const corpo = [];
  for (let i = 0; i < n; i++) {
    const cx = centroDaCaixa(i);
    const plano = { x: cx - passo * 0.4, y: -24, w: passo * 0.8, d: 44, r: 3 };
    corpo.push(solidSvg(slabOf(plano, Z_TAMPO, 4, p, 8, 0.4), { tone: 'hi', crease: 'faint' }));
  }
  const m = cena.itens.length;
  cena.itens.forEach((item, k) => {
    const colocado = item.caixa >= 0;
    const x = colocado ? centroDaCaixa(item.caixa) : -90 + (180 * (k + 0.5)) / m;
    const y = colocado ? 0 : 56;
    const z = colocado ? Z_TAMPO + 4 : Z_TAMPO;
    corpo.push(solidSvg(cylinder(x, y, 7, z, 7, p, 24, 0.4), { tone: colocado ? 'hi' : 'lo', crease: 'faint' }));
  });
  return corpo.join('');
}

// Pares (associar): itens da esquerda ligados por linha a caixas da direita.
function pares(cena, p) {
  const m = cena.esquerda.length;
  const n = cena.direita;
  const yEsq = i => (m === 1 ? 0 : -50 + (100 * i) / (m - 1));
  const yDir = j => (n === 1 ? 0 : -50 + (100 * j) / (n - 1));
  const corpo = [];
  cena.esquerda.forEach((item, i) => {
    if (item.alvo >= 0) {
      corpo.push(lineSvg(lineOnTop([-82, yEsq(i)], [70, yDir(item.alvo)], Z_TAMPO + 6, p), { tone: 'hi' }));
    }
  });
  cena.esquerda.forEach((item, i) => {
    corpo.push(solidSvg(cylinder(-90, yEsq(i), 7, Z_TAMPO, 7, p, 24, 0.4), { tone: item.alvo >= 0 ? 'hi' : 'lo', crease: 'faint' }));
  });
  for (let j = 0; j < n; j++) {
    const plano = { x: 66, y: yDir(j) - 7, w: 16, d: 14, r: 2 };
    corpo.push(solidSvg(slabOf(plano, Z_TAMPO, 4, p, 8, 0.3), { tone: 'hi', crease: 'faint' }));
  }
  return corpo.join('');
}

// Trilho (ordenar): uma peça por etapa; acesas as primeiras `ativas`, da esquerda para a direita.
function trilho(cena, p) {
  const q = cena.quantidade;
  const corpo = [];
  corpo.push(solidSvg(slabOf({ x: -100, y: -6, w: 200, d: 12, r: 4 }, Z_TAMPO, 2, p, 8, 0.3), { tone: 'mid', crease: 'faint' }));
  for (let i = 0; i < q; i++) {
    const cx = q === 1 ? 0 : -90 + (180 * i) / (q - 1);
    const acesa = i < cena.ativas;
    corpo.push(solidSvg(slabOf({ x: cx - 8, y: -14, w: 16, d: 28, r: 2 }, Z_TAMPO, 6, p, 8, 0.4), {
      tone: acesa ? 'hi' : 'lo', crease: 'faint', lit: acesa, className: acesa ? 'rf-etapa rf-etapa--on' : 'rf-etapa',
    }));
  }
  return corpo.join('');
}

/**
 * @param {object} cena  saída de cenaDe(bloco, mecanica, …)
 * @param {{ width?: number, height?: number, label?: string }} [opcoes]
 * @returns {string} SVG completo, com o rótulo de acessibilidade informado
 */
export function benchRf(cena, { width = 520, height = 300, label = 'Bancada de prática', legenda = null } = {}) {
  const cenaFala = CENAS.fala;
  const yFundo = MUNDO.y0 - cenaFala.fundo;
  const pontos = [
    [MUNDO.x0, yFundo, Z_BASE], [MUNDO.x1, yFundo, Z_BASE], [MUNDO.x0, MUNDO.y1, Z_BASE], [MUNDO.x1, MUNDO.y1, Z_BASE],
    [MUNDO.x0, yFundo, cenaFala.altura], [MUNDO.x1, yFundo, cenaFala.altura], [MUNDO.x1, MUNDO.y1, MUNDO.zTopo],
  ];
  const p = fitProjection(pontos, width, height, { pad: 22, headroom: 14 });
  const corpo = [base(p, cenaFala, legenda)];
  const luzes = cena.luzes ?? [];
  if (cena.mecanica === 'simular' || cena.mecanica === 'comparar') corpo.push(seletores(cena, p));
  if (cena.mecanica === 'classificar') corpo.push(caixas(cena, p));
  if (cena.mecanica === 'associar') corpo.push(pares(cena, p));
  if (cena.mecanica === 'ordenar') corpo.push(trilho(cena, p));
  if (luzes.length) corpo.push(lampadas(luzes, p));
  return figureSvg({ width, height, label, body: corpo.join('') });
}

// Lâmpadas acesas em um SVG gerado, para conferência de testes.
export function lampadasAcesasNoSvg(svg) {
  return (svg.match(/data-lit=""/g) || []).length;
}
