// Peças isométricas compartilhadas pelas bancadas do TI 1.4 (OneDrive).
// Objetos do mundo real do Windows: pasta, arquivo, nuvem, marca de disponível, lixeira.
// Marca de "ativo": a classe `ti14-lampada--on` (verde-patina), contada pelos testes.
// Funções puras: mesmo estado, mesmo SVG.

import {
  cylinder, depthOf, fitProjection, lineOnTop, lineSvg, planOutline, slabOf, solidSvg,
} from './iso-kit.mjs';

export const ON = 'ti14-lampada ti14-lampada--on';
export const OFF = 'ti14-lampada';
export const BASE_TOPO = 6;

export function projecao(width, height, zMax = 30) {
  const corners = [];
  for (const x of [-76, 76]) for (const y of [-50, 50]) corners.push([x, y, 0], [x, y, zMax]);
  return fitProjection(corners, width, height, { pad: 22, headroom: 14 });
}

export function base(p) {
  return solidSvg(slabOf({ x: -76, y: -50, w: 152, d: 100, r: 6 }, 0, BASE_TOPO, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
}

// Lista de peças ordenada do fundo para a frente (painter's order).
export function pilha() {
  const itens = [];
  return {
    add(centro, svg) { itens.push({ depth: depthOf(centro, this.p), svg }); },
    p: null,
    svg() { return itens.sort((a, b) => a.depth - b.depth).map(item => item.svg).join(''); },
  };
}

export function novaPilha(p) {
  const lista = pilha();
  lista.p = p;
  return lista;
}

// Arquivo: folha com linhas de texto. `alto` levanta a folha; `aceso` marca o estado ativo.
export function arquivo(cx, cy, z, p, { alto = false, aceso = false, tom } = {}) {
  const altura = alto ? 7 : 2.4;
  const plano = { x: cx - 10, y: cy - 13, w: 20, d: 26, r: 2 };
  let svg = solidSvg(slabOf(plano, z, altura, p, 8, 0.4), {
    tone: tom ?? (aceso ? 'hi' : 'lo'), crease: 'faint', lit: aceso, className: aceso ? ON : OFF,
  });
  for (let i = 0; i < 3; i += 1) {
    svg += lineSvg(lineOnTop([cx - 6, cy - 4 + i * 5], [cx + 6 - (i === 2 ? 4 : 0), cy - 4 + i * 5], z + altura, p), { tone: 'mid' });
  }
  return { svg, topo: z + altura };
}

// Nuvem: três discos baixos juntos. Marca de arquivo só na nuvem.
export function nuvem(cx, cy, z, p, { escala = 1, tom = 'mid' } = {}) {
  const r = 2.4 * escala;
  return [[-r * 1.3, 0.4 * r, r], [r * 0.2, -0.5 * r, r * 1.25], [r * 1.5, 0.4 * r, r]]
    .map(([dx, dy, raio]) => solidSvg(cylinder(cx + dx, cy + dy, raio, z, 1.4, p, 16, 0.2), { tone: tom, crease: 'faint' }))
    .join('');
}

// Marca de "disponível neste dispositivo": disco com um visto.
export function visto(cx, cy, z, p) {
  return solidSvg(cylinder(cx, cy, 3.2, z, 1.2, p, 20, 0.2), { tone: 'hi', crease: 'faint' })
    + lineSvg(lineOnTop([cx - 1.6, cy], [cx - 0.4, cy + 1.2], z + 1.2, p), { tone: 'lo' })
    + lineSvg(lineOnTop([cx - 0.4, cy + 1.2], [cx + 1.8, cy - 1.6], z + 1.2, p), { tone: 'lo' });
}

// Pasta: corpo baixo com aba. Devolve o svg e a altura do topo, onde os arquivos se apoiam.
export function pasta(cx, cy, z, p, { largura = 112, profundidade = 34, tom = 'mid' } = {}) {
  const x = cx - largura / 2;
  const y = cy - profundidade / 2;
  const topo = z + 5;
  let svg = solidSvg(slabOf({ x, y: y - 5, w: 24, d: 6, r: 2 }, z, 5, p, 8, 0.3), { tone: tom, crease: 'faint' });
  svg += solidSvg(slabOf({ x, y, w: largura, d: profundidade, r: 3 }, z, 5, p, 8, 0.4), { tone: tom, crease: 'faint' });
  svg += lineSvg(planOutline({ x: x + 3, y: y + 3, w: largura - 6, d: profundidade - 6, r: 2 }, topo, p), { tone: 'faint' });
  return { svg, topo, x, y, largura, profundidade };
}

// Vaga vazia na pasta: contorno tracejado no lugar onde o arquivo estaria.
export function vaga(cx, cy, z, p) {
  return lineSvg(planOutline({ x: cx - 10, y: cy - 13, w: 20, d: 26, r: 2 }, z, p), { tone: 'lo', dashed: true });
}
