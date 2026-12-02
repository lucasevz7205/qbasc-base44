// Bancada isométrica do TI 1.4 · Compartilhamento e permissões, como a janela de compartilhamento
// do OneDrive: barra do link, dois seletores em segmentos (escopo e permissão) e uma lista de
// pessoas, cada uma com duas lâmpadas (abre, edita). Cada lâmpada acende exatamente quando o
// modelo de acesso (acessoDoLink) diz que a pessoa abre ou edita.
// Função pura: mesmo estado → mesmo SVG.

import {
  cylinder, depthOf, figureSvg, lineOnTop, lineSvg, slabOf, solidSvg,
} from './iso-kit.mjs';
import { BASE_TOPO, ON, OFF, base, projecao } from './onedrive-parts.mjs';

const ESCOPOS = ['especificas', 'organizacao', 'qualquer'];
const PERMISSOES = ['ver', 'editar'];

const Z_JANELA = BASE_TOPO;
const H_JANELA = 3;
const Z_TOPO = Z_JANELA + H_JANELA;

// Seletor em segmentos: trilho com N vagas e um bloco levantado sobre a vaga escolhida.
function seletor({ x, y, largura, opcoes, indice }, p) {
  let svg = solidSvg(slabOf({ x, y, w: largura, d: 9, r: 4 }, Z_TOPO, 1.2, p, 8, 0.2), { tone: 'mid', crease: 'faint' });
  const passo = largura / opcoes;
  for (let i = 1; i < opcoes; i += 1) {
    svg += lineSvg(lineOnTop([x + i * passo, y + 2], [x + i * passo, y + 7], Z_TOPO + 1.2, p), { tone: 'faint' });
  }
  if (indice >= 0) {
    svg += solidSvg(slabOf({ x: x + indice * passo + 1.2, y: y + 1, w: passo - 2.4, d: 7, r: 3 }, Z_TOPO + 1.2, 3, p, 8, 0.3), {
      tone: 'hi', crease: 'faint',
    });
  }
  return svg;
}

/**
 * @param {{ escopo: string, permissao: string }} estado
 * @param {Array<{ id: string, abre: boolean, edita: boolean }>} pessoas  saída de acessoDoLink
 * @param {{ width?: number, height?: number, label?: string }} [opcoes]
 * @returns {string} SVG completo, pronto para inserir em um contêiner
 */
export function ti14SharingBench({ escopo, permissao }, pessoas, { width = 520, height = 340, label } = {}) {
  // Estado sem escolha (null): seletores sem bloco levantado e lâmpadas apagadas.
  if (escopo !== null && !ESCOPOS.includes(escopo)) throw new Error('escopo inválido: ' + escopo);
  if (permissao !== null && !PERMISSOES.includes(permissao)) throw new Error('permissão inválida: ' + permissao);

  const p = projecao(width, height, 24);
  const corpo = [base(p)];

  // Janela de compartilhamento.
  corpo.push(solidSvg(slabOf({ x: -70, y: -46, w: 140, d: 92, r: 4 }, Z_JANELA, H_JANELA, p, 8, 0.4), { tone: 'hi', crease: 'faint' }));

  // Barra do link: trilho comprido com o texto do endereço.
  corpo.push(solidSvg(slabOf({ x: -62, y: -40, w: 124, d: 9, r: 3 }, Z_TOPO, 1.2, p, 8, 0.2), { tone: 'mid', crease: 'faint' }));
  corpo.push(lineSvg(lineOnTop([-56, -35.5], [-14, -35.5], Z_TOPO + 1.2, p), { tone: 'mid' }));

  // Seletores: escopo (três segmentos) e permissão (dois segmentos).
  corpo.push(seletor({ x: -62, y: -24, largura: 78, opcoes: 3, indice: escopo === null ? -1 : ESCOPOS.indexOf(escopo) }, p));
  corpo.push(seletor({ x: 24, y: -24, largura: 38, opcoes: 2, indice: permissao === null ? -1 : PERMISSOES.indexOf(permissao) }, p));

  // Pessoas: uma linha por pessoa, avatar à esquerda, lâmpadas "abre" e "edita" à direita.
  const total = Math.max(pessoas.length, 1);
  const passo = Math.min(10, 52 / total);
  const linhas = pessoas.map((pessoa, i) => {
    const y = -6 + i * passo;
    return { pessoa, y, depth: depthOf([0, y, Z_TOPO], p) };
  }).sort((a, b) => a.depth - b.depth);
  for (const linha of linhas) {
    const { pessoa, y } = linha;
    corpo.push(solidSvg(slabOf({ x: -62, y: y - 3.4, w: 124, d: 6.8, r: 2 }, Z_TOPO, 1, p, 8, 0.2), { tone: 'lo', crease: 'faint' }));
    corpo.push(solidSvg(cylinder(-56, y, 2.6, Z_TOPO + 1, 1.6, p, 16, 0.2), { tone: 'mid', crease: 'faint' }));
    corpo.push(lineSvg(lineOnTop([-48, y], [-20, y], Z_TOPO + 1, p), { tone: 'lo' }));
    for (const [coluna, x] of [['abre', 22], ['edita', 46]]) {
      const aceso = Boolean(pessoa[coluna]);
      corpo.push(solidSvg(cylinder(x, y, 2.8, Z_TOPO + 1, 2.4, p, 20, 0.3), {
        tone: aceso ? 'hi' : 'lo', crease: 'faint', lit: aceso, className: aceso ? ON : OFF,
      }));
    }
  }

  const rotulo = label ?? `Bancada de compartilhamento: escopo ${escopo ?? 'sem escolha'}, permissão ${permissao ?? 'sem escolha'}`;
  return figureSvg({ width, height, label: rotulo, body: corpo.join('') });
}

// Lâmpadas acesas por configuração, para conferência de testes.
export function lampadasAcesas(pessoas) {
  return pessoas.reduce((total, pessoa) => total + Number(Boolean(pessoa.abre)) + Number(Boolean(pessoa.edita)), 0);
}

export { ESCOPOS, PERMISSOES };
