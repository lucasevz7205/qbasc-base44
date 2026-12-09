// Figura das práticas «Modelos de ASR pelo nome»: a galeria dos modelos. Cada nome é uma placa; o
// esquema do modelo (os estados do HMM, a fita CTC com o branco, as três peças do transdutor, a
// janela de 30 s do Whisper…) fica atrás de uma tampa e só aparece depois de conferir, na placa que
// recebeu ficha. Antes disso a placa mostra o nome e as letras das fichas postas, sem gabarito.
// Desenha o modelo que a correção usa: modeloDaBancada (motor) → galeria. Função pura.
import { destinosDo, modeloDaBancada } from '../kit-practice-engine.js';
import { lg38Bench } from './lg38-bench.mjs';

export const RFN_CENA = 'galeria-modelos';
const W = 548;
const MARGEM = 6;
const VAO = 8;
const TOPO = 26;
const ESQ = { w: 110, h: 62 };

const esc = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ESTILO = `
.rfn-galeria{font-family:var(--font-body,ui-sans-serif,system-ui,sans-serif)}
.rfn-cab{fill:var(--qb-gold,#d0b386);font-size:11px;letter-spacing:.12em;font-weight:600}
.rfn-nota{fill:var(--qb-ivory-muted,#b9ad97);font-size:10px}
.rfn-placa>rect{fill:var(--qb-navy-raised,#12304f);stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1.2}
.rfn-placa--aberta>rect{stroke:var(--qb-gold,#d0b386)}
.rfn-nome{fill:var(--qb-ivory,#f1e8d5);font-size:14px;font-weight:700}
.rfn-tampa rect{fill:var(--qb-navy-deep,#0a1e34);stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1;stroke-dasharray:4 3}
.rfn-tampa path{stroke:var(--qb-steel-blue,#3b5d80);stroke-width:.8;opacity:.6}
.rfn-tampa text{fill:var(--qb-ivory-muted,#b9ad97);font-size:20px;font-weight:700}
.rfn-esq{fill:none;stroke:var(--qb-ivory,#f1e8d5);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.rfn-esq .o{stroke:var(--qb-gold,#d0b386)}
.rfn-esq .c{fill:var(--qb-navy-deep,#0a1e34)}
.rfn-esq .m{fill:var(--qb-steel-blue,#3b5d80);stroke:var(--qb-steel-blue,#3b5d80)}
.rfn-esq .p{stroke-dasharray:3 2.5}
.rfn-esq text{fill:var(--qb-ivory,#f1e8d5);stroke:none;font-size:10px;font-weight:600}
.rfn-esq text.o{fill:var(--qb-gold,#d0b386)}
.rfn-ficha rect{fill:#0b0b0b;stroke:var(--qb-gold,#d0b386);stroke-width:1.2}
.rfn-ficha text{fill:var(--qb-gold,#d0b386);font-size:12px;font-weight:700}
.rfn-ficha.kit-bench--ok rect{fill:var(--qb-patina,#7cc4a4);stroke:var(--qb-patina,#7cc4a4)}
.rfn-ficha.kit-bench--ok text{fill:var(--qb-navy-deep,#0a1e34)}
.rfn-ficha.kit-bench--erro rect{fill:var(--qb-crimson,#a92e3a);stroke:var(--qb-ivory,#f1e8d5);stroke-dasharray:3 2}
.rfn-ficha.kit-bench--erro text{fill:var(--qb-ivory,#f1e8d5)}
.rfn-vazia{fill:var(--qb-ivory-muted,#b9ad97);font-size:10px}
`;

const circ = (x, y, r, cls = '') => `<circle${cls ? ` class="${cls}"` : ''} cx="${x}" cy="${y}" r="${r}"/>`;
const caixa = (x, y, w, h, cls = 'c') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
const txt = (x, y, t, cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" text-anchor="middle">${esc(t)}</text>`;

// Cadeia de três estados (início, meio e fim de um fone), com avanço e repetição.
const cadeia = y => [20, 55, 90].map(x => circ(x, y, 8, 'c') + `<path class="o" d="M${x - 5} ${y - 7}C${x - 9} ${y - 18} ${x + 9} ${y - 18} ${x + 5} ${y - 7}"/>`).join('')
  + `<path d="M28 ${y}H47M63 ${y}H82"/><path d="M43 ${y - 3}L47 ${y}L43 ${y + 3}M78 ${y - 3}L82 ${y}L78 ${y + 3}"/>`;

// Esquemas, um por nome, na caixa 110 × 62. O que cada um mostra está em RFN_OBJETOS.
const ESQUEMAS = {
  // Estados do HMM em cima; mistura de gaussianas embaixo.
  hmmgmm: () => cadeia(22)
    + `<path class="o" d="M14 59C34 59 36 38 46 38C56 38 58 59 76 59"/><path class="o" d="M40 59C56 59 60 44 68 44C76 44 80 59 98 59"/><path d="M10 59H102"/>`,
  // Os mesmos estados; a rede neural no lugar das gaussianas.
  dnnhmm: () => cadeia(22)
    + [[30, [42, 50, 58]], [55, [40, 48, 56]], [80, [42, 50, 58]]].map(([x, ys], coluna, colunas) =>
      ys.map(y => (colunas[coluna + 1] ? colunas[coluna + 1][1].map(y2 => `<path class="o" d="M${x} ${y}L${colunas[coluna + 1][0]} ${y2}" stroke-width=".6"/>`).join('') : '')).join('')
      + ys.map(y => circ(x, y, 3, 'c')).join('')).join(''),
  // Fita de quadros com o branco; redução ao texto.
  ctc: () => ['o', 'o', '∅', 'l', 'l', 'á'].map((s, i) => caixa(7 + i * 16, 6, 16, 18, s === '∅' ? 'm' : 'c') + txt(15 + i * 16, 19, s)).join('')
    + `<path class="o" d="M55 27V38M51 34L55 38L59 34"/>` + caixa(34, 41, 42, 17, 'c') + txt(55, 54, 'olá', 'o'),
  // Codificador e rede de predição alimentam a rede conjunta; o símbolo emitido volta à predição.
  rnnt: () => caixa(34, 3, 42, 18) + txt(55, 16, 'conjunta') + caixa(2, 40, 44, 18) + txt(24, 53, 'codific.') + caixa(64, 40, 44, 18) + txt(86, 53, 'predição')
    + `<path d="M24 40L46 21M86 40L64 21"/><path class="o p" d="M76 12H102V40"/><path class="o" d="M99 36L102 40L105 36"/>`,
  // Ouvinte (codificador) e soletrador (decodificador), ligados pela atenção.
  las: () => caixa(3, 6, 34, 50) + caixa(73, 6, 34, 50) + txt(20, 35, 'ouve') + txt(90, 35, 'soletra')
    + [12, 22, 40, 50].map(y => `<path class="o" d="M73 31L37 ${y}" stroke-width=".9"/>`).join('') + `<path class="o" d="M73 31H37"/>`,
  // Janela de 30 s em log-Mel, codificador e decodificador, um token por vez.
  whisper: () => caixa(2, 4, 44, 22) + [8, 14, 20, 26, 32, 38].map((x, i) => `<path class="o" d="M${x} ${22 - [6, 12, 8, 14, 5, 10][i]}V22"/>`).join('') + txt(24, 38, '30 s', 'o')
    + caixa(56, 4, 22, 22) + txt(67, 19, 'cod') + caixa(84, 4, 22, 22) + txt(95, 19, 'dec') + `<path d="M46 15H56M78 15H84"/>`
    + [0, 1, 2].map(i => caixa(52 + i * 14, 44, 11, 11, 'm')).join('') + `<rect class="c p" x="94" y="44" width="11" height="11" rx="2"/><path class="o" d="M95 26V44"/>`,
  // Onda bruta, trechos mascarados no pré-treino.
  wav2vec: () => `<path class="o" d="M4 14L10 6L16 20L22 9L28 18L34 4L40 21L46 10L52 17L58 6L64 20L70 9L76 18L82 5L88 19L94 10L100 16L106 12"/>`
    + [0, 1, 2, 3, 4, 5, 6, 7].map(i => caixa(7 + i * 12, 30, 12, 13, [2, 3, 6].includes(i) ? 'm' : 'c')).join('')
    + txt(55, 57, 'trechos mascarados', 'o'),
  // Um codificador, duas metades: convolução (local) e autoatenção (global).
  conformer: () => caixa(3, 4, 104, 54) + `<path class="p" d="M55 4V58"/>`
    + [12, 20, 28, 36, 44].map(x => `<path d="M${x} 34V44"/>`).join('') + `<rect class="o" x="17" y="31" width="14" height="16" rx="2" fill="none"/>` + txt(28, 20, 'conv')
    + [64, 74, 84, 94].map(x => circ(x, 42, 2.5, 'c')).join('') + `<path class="o" d="M64 40C70 26 88 26 94 40M74 40C78 33 82 33 84 40"/>` + txt(80, 20, 'atenção'),
};
export const RFN_ESQUEMAS = Object.freeze(Object.keys(ESQUEMAS));

// Objetos do assunto que a figura mostra (lista conferida pelo revisor, item 1 da regra visual).
export const RFN_OBJETOS = Object.freeze([
  'placa com o nome de cada modelo (HMM-GMM, DNN-HMM, CTC, RNN-T, LAS, Whisper, wav2vec 2.0, Conformer)',
  'cadeia de três estados do HMM, com avanço e repetição',
  'mistura de gaussianas (HMM-GMM) e rede neural no lugar dela (DNN-HMM)',
  'fita de quadros da CTC com o branco e o texto reduzido',
  'codificador, rede de predição e rede conjunta do transdutor',
  'ouvinte e soletrador ligados pela atenção (LAS)',
  'janela de 30 s em log-Mel, codificador, decodificador e tokens um a um (Whisper)',
  'onda bruta com trechos mascarados (wav2vec 2.0)',
  'bloco de codificador com convolução e autoatenção (Conformer)',
  'letra de cada ficha na placa que a recebeu, com certo ou errado depois de conferir',
]);

const colunasPara = n => (n <= 3 ? n : n === 4 ? 4 : n <= 6 ? 3 : 4);

function tampa(x, y, w, h) {
  const riscos = [];
  for (let d = 12; d < w + h; d += 12) riscos.push(`M${x + Math.min(d, w)} ${y + Math.max(0, d - w)}L${x + Math.max(0, d - h)} ${y + Math.min(d, h)}`);
  return `<g class="rfn-tampa"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><path d="${riscos.join('')}"/><text x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">?</text></g>`;
}

function ficha(bloco, x, y) {
  const classe = 'rfn-ficha' + (bloco.ok === true ? ' kit-bench--ok' : bloco.ok === false ? ' kit-bench--erro' : '');
  const marca = bloco.ok === true ? '✓' : bloco.ok === false ? '✕' : '';
  return `<g class="${classe}" data-ficha="${esc(bloco.id)}"${bloco.ok === true ? ' data-lit=""' : ''}><rect x="${x}" y="${y}" width="28" height="20" rx="4"/><text x="${x + 14}" y="${y + 14.5}" text-anchor="middle">${esc(marca + (bloco.sigla ?? ''))}</text></g>`;
}

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object} resposta  decisões do aluno
 * @param {{ corrigido?: boolean }} [opcoes]
 */
export function rfNomesBench(modelo, resposta, opcoes = {}) {
  const { corrigido = false } = opcoes;
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  // Ordenar e simular não são mecânicas desta prática: a folha comum as desenha.
  if (!bancada.destinos) return lg38Bench(modelo, resposta, opcoes);
  const curtoDe = new Map(destinosDo(modelo).map(destino => [destino.value, destino.curto ?? destino.label]));
  const n = bancada.destinos.length;
  const colunas = colunasPara(n);
  const linhas = Math.ceil(n / colunas);
  const largura = (W - 2 * MARGEM - (colunas - 1) * VAO) / colunas;
  const escala = Math.min((largura - 14) / ESQ.w, 1.35);
  const hEsq = ESQ.h * escala;
  const maxFichas = Math.max(1, ...bancada.destinos.map(destino => destino.blocos.length));
  const porLinha = Math.max(1, Math.floor((largura - 10) / 31));
  const hFichas = Math.ceil(maxFichas / porLinha) * 23;
  const altura = 24 + hEsq + 8 + hFichas + 5;
  const placas = bancada.destinos.map((destino, i) => {
    const x = MARGEM + (i % colunas) * (largura + VAO);
    const y = TOPO + Math.floor(i / colunas) * (altura + VAO);
    const aberta = corrigido && destino.blocos.length > 0 && Boolean(ESQUEMAS[destino.value]);
    const ex = x + (largura - ESQ.w * escala) / 2;
    const ey = y + 24;
    const miolo = aberta
      ? `<g class="rfn-esq" data-esquema="${esc(destino.value)}" transform="translate(${ex.toFixed(1)} ${ey}) scale(${escala.toFixed(3)})">${ESQUEMAS[destino.value]()}</g>`
      : tampa(ex, ey, ESQ.w * escala, hEsq);
    const fy = ey + hEsq + 8;
    const fichas = destino.blocos.length
      ? destino.blocos.map((bloco, k) => ficha(bloco, x + 6 + (k % porLinha) * 31, fy + Math.floor(k / porLinha) * 23)).join('')
      : `<text class="rfn-vazia" x="${x + largura / 2}" y="${fy + 14}" text-anchor="middle">sem ficha</text>`;
    return `<g class="rfn-placa${aberta ? ' rfn-placa--aberta' : ''}" data-nome="${esc(destino.value)}"><rect x="${x}" y="${y}" width="${largura.toFixed(1)}" height="${altura.toFixed(1)}" rx="6"/>`
      + `<text class="rfn-nome" x="${x + largura / 2}" y="${y + 17}" text-anchor="middle">${esc(curtoDe.get(destino.value))}</text>${miolo}${fichas}</g>`;
  }).join('');
  const yFim = TOPO + linhas * (altura + VAO);
  const soltos = bancada.soltos.map(solto => solto.sigla).join(' ');
  const H = yFim + 14;
  const rotulo = 'Galeria dos modelos de ASR: ' + bancada.destinos.map(destino => curtoDe.get(destino.value) + ' — '
    + (destino.blocos.length ? destino.blocos.map(bloco => 'ficha ' + bloco.sigla + (bloco.ok === true ? ' (certo)' : bloco.ok === false ? ' (errado)' : '')).join(', ') : 'sem ficha')).join('; ')
    + (soltos ? '. Por colocar: ' + soltos : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="rfn-galeria" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${esc(rotulo)}"><style>${ESTILO}</style>`
    + `<g data-cena="${RFN_CENA}"><text class="rfn-cab" x="${MARGEM}" y="16">GALERIA DOS MODELOS DE ASR</text>`
    + `<text class="rfn-nota" x="${W - MARGEM}" y="16" text-anchor="end">${esc(soltos ? 'por colocar: ' + soltos : 'todas as fichas postas')}</text>`
    + `${placas}<text class="rfn-nota" x="${MARGEM}" y="${(yFim + 6).toFixed(0)}">${corrigido ? 'Placa com ficha: aberta, com o esquema do modelo.' : 'As placas se abrem depois de conferir.'}</text></g></svg>`;
}

export const RFN_BENCH_LABEL = 'Galeria dos modelos de ASR · RF 1.1 e 1.2';
