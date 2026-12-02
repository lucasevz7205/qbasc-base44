// Cenas temáticas das bancadas por Tópico (TI 1.1, CP 9, CP 10, RF 1.5 a 1.7).
// Regra de verossimilhança: a figura mostra os objetos reais do assunto. A mecânica de cada prática
// (bandejas, balança, postes, trilho, painel) fica na frente; a cena fica ao fundo da bancada.
// Cada cena devolve `fundo` (profundidade extra da base), `altura` (para enquadrar) e `svg(p, ctx)`.
// A cena não recebe gabarito. Função pura: mesmo contexto → mesmo SVG.

import {
  cylinder, faceTextSvg, groupSvg, lineSvg, planOutline, segment, sideMatrix, slabOf, solidSvg,
} from './iso-kit.mjs';

const Z0 = 5; // topo da base (H_BASE da bancada)
const curto = (texto, max) => (texto.length > max ? texto.slice(0, max - 1) + '…' : texto);

// Corta o texto para caber na tela de legenda.
const curto = (texto, max) => (texto.length > max ? texto.slice(0, max - 1) + '…' : texto);

// Painel fino colado a uma face voltada ao observador (+y), sem rotular o gabarito.
function painel(p, { x, y, w, z, h, tom = 'mid', d = 0.7, className }) {
  return solidSvg(slabOf({ x, y, w, d, r: 0.3 }, z, h, p, 4, 0.1), { tone: tom, crease: 'faint', className });
}

// Janela do Word: título, guias, faixa de opções com grupos, régua e página com texto.
const GUIAS = ['Arquivo', 'Início', 'Inserir', 'Layout', 'Revisão', 'Exibir'];

const word = {
  fundo: 22,
  larguraMin: 164,
  altura: 52,
  svg(p, { largura, meiaP, indicadores = [] }) {
    const W = Math.max(largura - 14, 150);
    const x0 = -W / 2;
    const y = -meiaP - 12; // face de trás da janela
    const yf = y + 3; // face voltada ao observador
    let svg = solidSvg(slabOf({ x: x0, y, w: W, d: 3, r: 1.5 }, Z0, 48, p, 6, 0.4), { tone: 'mid', crease: 'faint', className: 'kit-cena kit-cena-word' });
    // Barra de título com os três botões da janela.
    svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 42, h: 4.5, tom: 'lo' });
    for (let i = 0; i < 3; i += 1) svg += painel(p, { x: x0 + W - 15 + i * 4.4, y: yf + 0.7, w: 2.8, z: Z0 + 43.2, h: 2.2, tom: 'hi', d: 0.4 });
    svg += faceTextSvg(sideMatrix([x0 + 4, yf + 1.1], Z0 + 43.4, p, 'left'), 'Documento1 – Word', { size: 2.2, tone: 'mid' });
    // Guias (Arquivo, Início, Inserir…): a ativa é a Início.
    const passoGuia = (W - 8) / GUIAS.length;
    GUIAS.forEach((guia, i) => {
      const ativa = i === 1;
      svg += painel(p, { x: x0 + 4 + i * passoGuia, y: yf, w: passoGuia - 1.2, z: Z0 + 36.6, h: 4.6, tom: ativa ? 'hi' : 'lo', d: ativa ? 1 : 0.7 });
      svg += faceTextSvg(sideMatrix([x0 + 4 + i * passoGuia + (passoGuia - 1.2) / 2, yf + (ativa ? 1.4 : 1.1)], Z0 + 37.8, p, 'left'), guia, { size: 2, tone: ativa ? 'hi' : 'mid', anchor: 'middle' });
    });
    // Faixa de opções: quatro grupos de comandos separados por filetes.
    svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 28.6, h: 7.6, tom: 'mid', d: 1 });
    const grupo = (W - 8) / 4;
    for (let g = 0; g < 4; g += 1) {
      for (let c = 0; c < 3; c += 1) svg += painel(p, { x: x0 + 4 + g * grupo + c * 6.4, y: yf + 1, w: 4.6, z: Z0 + 31.2, h: 3.8, tom: 'lo', d: 0.4 });
      if (g) svg += lineSvg(segment([x0 + 3.2 + g * grupo, yf + 1.1, Z0 + 29.4], [x0 + 3.2 + g * grupo, yf + 1.1, Z0 + 35.6], p), { tone: 'faint' });
    }
    // Régua com marcas a cada 5 unidades e as duas margens.
    svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 25, h: 3, tom: 'lo', d: 0.5 });
    for (let t = 0; t <= (W - 8) / 5; t += 1) {
      const maior = t % 2 === 0;
      svg += lineSvg(segment([x0 + 4 + t * 5, yf + 0.6, Z0 + 25.6], [x0 + 4 + t * 5, yf + 0.6, Z0 + (maior ? 27.4 : 26.6)], p), { tone: 'mid' });
    }
    for (const mx of [x0 + 12, x0 + W - 12]) svg += painel(p, { x: mx - 1, y: yf + 0.5, w: 2, z: Z0 + 25.2, h: 2.6, tom: 'hi', d: 0.4 });
    // Página: folha clara com título e linhas de texto.
    const L = W - 20;
    svg += painel(p, { x: -L / 2, y: yf, w: L, z: Z0 + 2, h: 21.6, tom: 'hi', d: 1.2 });
    const yt = yf + 1.3;
    svg += lineSvg(segment([-L / 2 + 8, yt, Z0 + 19.4], [L / 2 - 30, yt, Z0 + 19.4], p), { tone: 'hi' });
    svg += lineSvg(segment([-L / 2 + 8, yt, Z0 + 18.6], [L / 2 - 30, yt, Z0 + 18.6], p), { tone: 'hi' });
    // Lista de verificação do documento: uma linha por saída ou decisão do modelo da prática.
    // A caixa acende só quando o modelo diz que acende (simular) ou que a decisão está certa.
    // Sem indicadores (figura sem estado), a página mostra linhas de texto comuns.
    if (!indicadores.length) {
      [14.4, 11.6, 8.8, 6.0].forEach((z, i) => {
        svg += lineSvg(segment([-L / 2 + 8, yt, Z0 + z], [L / 2 - 8 - (i === 3 ? 22 : 0), yt, Z0 + z], p), { tone: 'mid' });
      });
      return svg;
    }
    indicadores.slice(0, 5).forEach((item, i) => {
      const z = Z0 + 15.2 - i * 3.1;
      const classe = item.aceso ? 'kit-cena-caixa kit-cena--on' : item.ok === false ? 'kit-cena-caixa kit-cena--erro' : 'kit-cena-caixa';
      svg += painel(p, { x: -L / 2 + 5, y: yf + 1.2, w: 2.4, z: z - 0.4, h: 2.2, tom: item.aceso ? 'hi' : 'lo', d: 0.6, className: classe });
      svg += faceTextSvg(sideMatrix([-L / 2 + 9.6, yf + 1.5], z + 0.2, p, 'left'), curto(item.label, 52), { size: 1.9, tone: item.aceso ? 'hi' : 'mid' });
    });
    return svg;
  },
};


// Peças compartilhadas pelas cenas de Ciência Política.
const laje = (p, { x, y, w, d, z, h, tom = 'mid', className }) => solidSvg(slabOf({ x, y, w, d, r: 0.6 }, z, h, p, 4, 0.2), { tone: tom, crease: 'faint', className });
const coluna = (p, x, y, z, h, r = 1.3, tom = 'hi') => solidSvg(cylinder(x, y, r, z, h, p, 14, 0.15), { tone: tom, crease: 'faint' });
// Pessoa: corpo e cabeça. O povo é um dos elementos do Estado.
const pessoa = (p, x, y, tom = 'mid') => coluna(p, x, y, Z0, 5, 1.7, tom) + coluna(p, x, y, Z0 + 5, 2.6, 1.3, 'hi');

// Elementos do Estado, como objetos: povo (pessoas), poder (palácio com colunas e frontão) e território (mapa com fronteira e bandeira).
const estado = {
  fundo: 24,
  larguraMin: 164,
  altura: 36,
  svg(p, { meiaP }) {
    const y = -meiaP - 10;
    let svg = '';
    // Povo: duas fileiras de pessoas à esquerda.
    for (const [x, yy] of [[-66, y - 4], [-60, y - 4], [-54, y - 4], [-63, y + 3], [-57, y + 3], [-51, y + 3]]) svg += pessoa(p, x, yy);
    // Poder soberano: palácio com degraus, colunata e frontão.
    svg += laje(p, { x: -26, y: y - 9, w: 52, d: 22, z: Z0, h: 1.6, tom: 'lo' });
    svg += laje(p, { x: -23, y: y - 6, w: 46, d: 16, z: Z0 + 1.6, h: 1.6, tom: 'mid' });
    for (let i = 0; i < 7; i += 1) svg += coluna(p, -19.5 + i * 6.5, y + 4, Z0 + 3.2, 14);
    svg += laje(p, { x: -24, y: y - 6, w: 48, d: 14, z: Z0 + 17.2, h: 2, tom: 'mid' });
    svg += laje(p, { x: -19, y: y - 4, w: 38, d: 10, z: Z0 + 19.2, h: 1.6, tom: 'hi' });
    svg += laje(p, { x: -12, y: y - 2, w: 24, d: 6, z: Z0 + 20.8, h: 1.6, tom: 'hi' });
    svg += laje(p, { x: -5, y: y - 1, w: 10, d: 4, z: Z0 + 22.4, h: 1.4, tom: 'hi' });
    // Território: mapa com fronteira tracejada, marcos e bandeira.
    svg += laje(p, { x: 40, y: y - 10, w: 40, d: 26, z: Z0, h: 1.2, tom: 'lo' });
    svg += lineSvg(planOutline({ x: 43, y: y - 7, w: 34, d: 20, r: 3 }, Z0 + 1.2, p), { tone: 'hi', dashed: true });
    for (const [mx, my] of [[46, y - 4], [74, y + 8], [46, y + 8]]) svg += coluna(p, mx, my, Z0 + 1.2, 2.4, 0.9, 'mid');
    svg += coluna(p, 70, y - 3, Z0 + 1.2, 22, 0.45, 'mid');
    svg += laje(p, { x: 70.4, y: y - 3.3, w: 10, d: 0.6, z: Z0 + 16.4, h: 6, tom: 'hi' });
    return svg;
  },
};

// Formação do Estado brasileiro: Congresso Nacional (duas torres, cúpula e tigela), urna e mastro com bandeira.
const brasil = {
  fundo: 24,
  larguraMin: 164,
  altura: 40,
  svg(p, { meiaP }) {
    const y = -meiaP - 10;
    let svg = '';
    // Esplanada e plataforma do Congresso.
    svg += laje(p, { x: -50, y: y - 10, w: 100, d: 26, z: Z0, h: 1.2, tom: 'lo' });
    svg += laje(p, { x: -36, y: y - 5, w: 72, d: 14, z: Z0 + 1.2, h: 3, tom: 'mid' });
    // Cúpula (Senado): discos que se estreitam. Tigela (Câmara): discos que se alargam.
    [12, 10, 7.6, 4.8].forEach((r, i) => {
      svg += solidSvg(cylinder(-16, y + 2, r, Z0 + 4.2 + i * 2.4, 2.4, p, 28, 0.2), { tone: i === 3 ? 'hi' : 'mid', crease: 'faint' });
    });
    [[4.8, 0], [7.6, 2.4], [10, 4.8], [12, 7.2]].forEach(([r, dz], i) => {
      svg += solidSvg(cylinder(18, y + 2, r, Z0 + 4.2 + dz, 2.4, p, 28, 0.2), { tone: i === 0 ? 'hi' : 'mid', crease: 'faint' });
    });
    // Torres gêmeas entre as duas cúpulas.
    svg += laje(p, { x: -4, y: y - 2, w: 5.6, d: 6, z: Z0 + 4.2, h: 30, tom: 'hi' });
    svg += laje(p, { x: 3, y: y - 2, w: 5.6, d: 6, z: Z0 + 4.2, h: 30, tom: 'hi' });
    for (let j = 0; j < 6; j += 1) svg += lineSvg(segment([-4, y + 4.1, Z0 + 8 + j * 4.4], [1.6, y + 4.1, Z0 + 8 + j * 4.4], p), { tone: 'lo' });
    // Urna eleitoral à direita (Primeira República: voto e fraude).
    svg += laje(p, { x: 58, y: y - 4, w: 11, d: 11, z: Z0, h: 11, tom: 'mid' });
    svg += laje(p, { x: 60.5, y: y - 1.6, w: 6, d: 6, z: Z0 + 11, h: 1, tom: 'lo' });
    svg += lineSvg(segment([62, y + 7.1, Z0 + 6], [66, y + 7.1, Z0 + 6], p), { tone: 'lo' });
    // Mastro com bandeira à esquerda.
    svg += coluna(p, -66, y + 2, Z0, 30, 0.5, 'mid');
    svg += laje(p, { x: -65.7, y: y + 1.7, w: 12, d: 0.6, z: Z0 + 21, h: 8, tom: 'hi' });
    return svg;
  },
};

// Reconhecimento de fala (RF 1.5 a 1.7): microfone, onda sonora e tela de legenda com texto transcrito.
const fala = {
  fundo: 30,
  larguraMin: 220,
  altura: 44,
  svg(p, { meiaP, legenda = null }) {
    const y = -meiaP - 14;
    let svg = '';
    // Microfone de mesa: base, haste, cápsula e grade.
    svg += coluna(p, -92, y, Z0, 2, 7, 'mid');
    svg += coluna(p, -92, y, Z0 + 2, 18, 0.9, 'mid');
    svg += coluna(p, -92, y, Z0 + 20, 9, 3.4, 'hi');
    svg += coluna(p, -92, y, Z0 + 29, 2.2, 3.7, 'mid');
    for (let g = 0; g < 3; g += 1) svg += lineSvg(segment([-92 - 3.4, y, Z0 + 22 + g * 2.6], [-92 + 3.4, y, Z0 + 22 + g * 2.6], p), { tone: 'lo' });
    // Onda sonora: barras de alturas diferentes, mais altas no meio da frase.
    for (let i = 0; i < 15; i += 1) {
      const altura = 3 + 12 * Math.abs(Math.sin(i * 0.72)) * (0.55 + 0.45 * Math.sin(i * 0.31 + 0.4));
      svg += laje(p, { x: -70 + i * 5, y: y - 1.6, w: 3.2, d: 3.2, z: Z0, h: altura, tom: i % 5 === 2 ? 'hi' : 'mid' });
    }
    // Tela de legenda: texto transcrito, com a última linha ainda em formação.
    const x0 = 14;
    svg += laje(p, { x: x0, y: y - 2, w: 92, d: 2.6, z: Z0 + 2, h: 34, tom: 'mid' });
    svg += painel(p, { x: x0 + 3, y: y + 0.6, w: 86, z: Z0 + 5, h: 28, tom: 'lo', d: 0.8 });
    if (legenda?.length) {
      // Legenda do Tópico: o texto da prática, como o estado escolhido o transforma.
      legenda.slice(0, 6).forEach((linha, i) => {
        svg += faceTextSvg(sideMatrix([x0 + 5, y + 1.6], Z0 + 29.6 - i * 4.6, p, 'left'), curto(linha.texto, 60), { size: 2.3, tone: linha.tom });
      });
      return svg;
    }
    [[26, 70], [21, 80], [16, 58], [11, 74]].forEach(([z, comprimento], i) => {
      svg += lineSvg(segment([x0 + 8, y + 1.5, Z0 + 5 + z], [x0 + 8 + comprimento, y + 1.5, Z0 + 5 + z], p), { tone: i === 3 ? 'mid' : 'hi' });
    });
    svg += laje(p, { x: x0 + 8, y: y + 1.4, w: 1.4, d: 0.5, z: Z0 + 6.4, h: 3.4, tom: 'hi' });
    return svg;
  },
};

// Cada cena sai num grupo marcado com data-cena, para os testes conferirem que a figura traz o objeto do assunto.
const marcar = (nome, cena) => Object.freeze({ ...cena, svg: (p, ctx) => groupSvg(cena.svg(p, ctx), { class: 'kit-cena', 'data-cena': nome }) });
export const CENAS = Object.freeze({
  word: marcar('word', word), estado: marcar('estado', estado), brasil: marcar('brasil', brasil), fala: marcar('fala', fala),
});
export const cenaDe = tema => (tema ? CENAS[tema] ?? null : null);
