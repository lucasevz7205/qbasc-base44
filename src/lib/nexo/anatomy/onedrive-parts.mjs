// Peças compartilhadas pelas bancadas do TI 1.4 (OneDrive).
// Cada bancada é um monitor sobre a mesa (kit Anatomy), visto quase de frente, com a área de trabalho
// do Windows na tela: Explorador de Arquivos, caixa Compartilhar, Histórico de versões, Lixeira e a
// barra de tarefas. O conteúdo da tela (barras de título, colunas, nomes, ícones de status nas cores
// do OneDrive) é desenhado no plano do vidro, com a mesma câmera das peças sólidas.
// Marca de "ativo": a classe `ti14-lampada--on` (verde-patina), contada pelos testes.
// Funções puras: mesmo estado, mesmo SVG.

import { cylinder, fitProjection, sideMatrix, slabOf, solidSvg } from './iso-kit.mjs';

export const ON = 'ti14-lampada ti14-lampada--on';
export const OFF = 'ti14-lampada';

// Câmera quase frontal: o eixo x corre na horizontal e a tela fica em pé, então o texto é legível.
const AZIMUTE = 80;
const ELEVACAO = 16;
const Z_TELA = 13;
const MOLDURA = 2.6;
const H_TAREFAS = 6.4;

const esc = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = valor => Math.round(valor * 100) / 100;

export const curto = (texto, max = 30) => {
  const limpo = String(texto ?? '');
  return limpo.length > max ? limpo.slice(0, max - 1).trimEnd() + '…' : limpo;
};
// "Parecer antigo, espaço sem perder a nuvem" → "Parecer antigo".
export const nomeCurto = (texto, max = 26) => curto(String(texto ?? '').split(',')[0], max);

// Monitor sobre a mesa. Devolve a projeção, as peças sólidas e `tela(conteudo)`, que desenha em
// coordenadas da tela (0..w da esquerda para a direita, 0..h de cima para baixo). A área útil vai até
// `h - H_TAREFAS`; a faixa de baixo é a barra de tarefas, que recebe `bandeja` à direita.
export function monitor(width, height, { w = 160, h = 96 } = {}) {
  const meia = w / 2 + MOLDURA;
  const topo = Z_TELA + h + MOLDURA * 2;
  const cantos = [];
  for (const x of [-meia - 6, meia + 6]) for (const y of [-12, 14]) cantos.push([x, y, 0]);
  for (const x of [-meia, meia]) for (const y of [-4, 0]) cantos.push([x, y, topo]);
  const p = fitProjection(cantos, width, height, { pad: 8, azimuth: AZIMUTE, elevation: ELEVACAO });
  const solido = (plano, z, altura, tom, bisel = 0.3) => solidSvg(slabOf(plano, z, altura, p, 8, bisel), { tone: tom, crease: 'faint' });
  const pecas = solido({ x: -meia - 6, y: -12, w: meia * 2 + 12, d: 26, r: 3 }, 0, 2.4, 'lo', 0.5)
    + solido({ x: -24, y: -9, w: 48, d: 14, r: 3 }, 2.4, 1.6, 'mid')
    + solidSvg(cylinder(0, -3.4, 3.4, 4, Z_TELA - 4 + 6, p, 24, 0.2), { tone: 'mid', crease: 'faint' })
    + solido({ x: -meia, y: -4, w: meia * 2, d: 4, r: 1.2 }, Z_TELA, h + MOLDURA * 2, 'hi', 0.4);
  const matriz = sideMatrix([-w / 2, 0.02], Z_TELA + MOLDURA + h, p, 'left');
  const tela = (conteudo, bandeja = '') => `<g class="od" transform="${matriz}">`
    + R(0, 0, w, h, 'od-papel', 0.8) + conteudo
    + R(0, h - H_TAREFAS, w, H_TAREFAS, 'od-tarefas')
    + P(`M${n(w / 2 - 3.6)} ${n(h - 4.9)}h3.2v3.2h-3.2ZM${n(w / 2 + 0.4)} ${n(h - 4.9)}h3.2v3.2h-3.2Z`, 'od-inicio')
    + `<g transform="translate(0 ${n(h - H_TAREFAS)})">${bandeja}</g></g>`;
  return { p, pecas, tela, w, h: h - H_TAREFAS };
}

// ---------- Desenho 2D no plano do tampo ----------

export const R = (x, y, w, h, cls, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" class="${cls}"/>`;
export const T = (x, y, texto, { cls = 'od-t', size = 3.4, anchor = 'start' } = {}) => `<text x="${n(x)}" y="${n(y)}" class="${cls}" font-size="${size}" text-anchor="${anchor}">${esc(texto)}</text>`;
export const P = (d, cls) => `<path d="${d}" class="${cls}"/>`;
export const C = (cx, cy, r, cls) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" class="${cls}"/>`;
// Ícone desenhado numa caixa de 10 × 10, posicionado pelo canto e escalado.
const icone = (x, y, s, dentro, cls = '') => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"${cls ? ` class="${cls}"` : ''}>${dentro}</g>`;

const SELO = { word: ['od-word', 'W'], excel: ['od-excel', 'X'], pdf: ['od-pdf', 'P'] };
export const ICONES = {
  // Arquivo: folha com o canto dobrado e o selo do aplicativo.
  arquivo: (x, y, s = 0.8, tipo = 'word', cls = '') => {
    const [classe, letra] = SELO[tipo] ?? SELO.word;
    return icone(x, y, s, P('M1.8 0h4.7L9 2.5V10H1.8Z', 'od-folha') + P('M6.5 0v2.5H9', 'od-traco')
      + R(0, 4.6, 5.6, 4, classe, 0.6) + T(2.8, 7.9, letra, { cls: 'od-t od-selo-letra', size: 3.2, anchor: 'middle' }), cls);
  },
  pasta: (x, y, s = 0.8) => icone(x, y, s, P('M0 2.2a1 1 0 0 1 1-1h2.7l1 1.2H9a1 1 0 0 1 1 1V8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1Z', 'od-pasta')),
  // Status do OneDrive no Explorador: nuvem azul (somente online) e círculo verde cheio (sempre no dispositivo).
  nuvem: (x, y, s = 0.8, cls = 'od-nuvem') => icone(x, y, s, P('M2.7 8.2a2.4 2.4 0 0 1-.3-4.8 3.3 3.3 0 0 1 6.3-.5A2.7 2.7 0 0 1 8 8.2Z', cls)),
  sempre: (x, y, s = 0.8) => icone(x, y, s, C(5, 5, 4.3, 'od-ok-cheio') + P('M3 5.2 4.5 6.7 7.2 3.6', 'od-ok-visto')),
  pendente: (x, y, s = 0.8) => icone(x, y, s, C(5, 5, 4, 'od-pendente')),
  ausente: (x, y, s = 0.8) => icone(x, y, s, P('M2.5 5h5', 'od-traco')),
  wifi: (x, y, s, ligado) => icone(x, y, s, P('M0.8 4.4a6 6 0 0 1 8.4 0M2.5 6.1a3.6 3.6 0 0 1 5 0', ligado ? 'od-linha-ativa' : 'od-traco')
    + C(5, 8, 0.9, ligado ? 'od-ponto-ativo' : 'od-ponto') + (ligado ? '' : P('M1.4 1.2 8.6 9.4', 'od-traco-forte'))),
  pessoa: (x, y, s = 0.8) => icone(x, y, s, C(5, 5, 5, 'od-avatar') + C(5, 3.9, 1.7, 'od-avatar-traco') + P('M2.2 8.6a2.9 2.9 0 0 1 5.6 0', 'od-avatar-traco')),
  olho: (x, y, s = 0.8) => icone(x, y, s, P('M0.8 5C2.4 2.4 7.6 2.4 9.2 5 7.6 7.6 2.4 7.6.8 5Z', 'od-traco-forte') + C(5, 5, 1.3, 'od-traco-forte')),
  lapis: (x, y, s = 0.8) => icone(x, y, s, P('M2 8.2l.6-2.3L7 1.5l1.7 1.7L4.3 7.6ZM6 2.5l1.7 1.7', 'od-traco-forte')),
  lixeira: (x, y, s = 0.8, cheia = false) => icone(x, y, s, (cheia ? P('M3.2 3.1 4 0.6l2.6.5-.4 2', 'od-folha') : '')
    + P('M2.6 3.2h4.8l-.5 6H3.1ZM1.6 3.2h6.8M4.2 4.8v2.8M5.8 4.8v2.8' + (cheia ? '' : 'M4 1.8h2'), 'od-traco-forte')),
  relogio: (x, y, s = 0.8) => icone(x, y, s, C(5, 5, 4.1, 'od-traco-forte') + P('M5 2.7V5l1.8 1.1', 'od-traco-forte')),
  monitor: (x, y, s = 0.8) => icone(x, y, s, P('M0.8 1.5h8.4v5.6H0.8ZM3.4 9h3.2M5 7.1V9', 'od-traco-forte')),
  visto: (x, y, s = 0.8) => icone(x, y, s, P('M2.2 5.3 4.2 7.3 7.9 3', 'od-linha-ativa')),
};

// Janela na tela: moldura, barra de título e botão de fechar. `conteudo` é desenhado em coordenadas
// locais (0..w, 0..d). `aceso` marca a janela como peça ativa do modelo (moldura verde).
export function janela({ x, y, w, d, titulo, icone: marca = 'pasta', aceso = false, fechar = true }, conteudo = '') {
  const barra = R(0, 0, w, 7.4, 'od-barra', 1.4)
    + (ICONES[marca] ? ICONES[marca](2.2, 0.9, 0.56) : '')
    + T(ICONES[marca] ? 9.6 : 3.4, 5.2, curto(titulo, Math.floor((w - (fechar ? 18 : 12)) / 1.8)), { cls: 'od-t od-titulo', size: 3.3 })
    + (fechar ? P(`M${n(w - 6.2)} 2.3l2.8 2.8m0-2.8l-2.8 2.8`, 'od-traco') : '');
  return `<g class="od-janela-grupo${aceso ? ' ' + ON : ''}" transform="translate(${n(x)} ${n(y)})">`
    + R(0, 0, w, d, aceso ? 'od-janela od-janela--on' : 'od-janela', 1.4) + barra + conteudo + '</g>';
}
