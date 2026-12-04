// Figura das práticas do LG 3.8: a folha com o parágrafo em análise, um período por linha, e uma
// etiqueta de função que sai da margem direita de cada período (como marcador de página).
// Desenha o modelo que a correção usa: modeloDaBancada (motor) → folha. Função pura.
// Vista de frente, sem isometria: o objeto do assunto é texto, e de frente a letra continua
// legível no tamanho condensado da prática. A etiqueta só fica verde (✓) ou carmesim (✕) depois
// de conferir; antes, mostra apenas a decisão do aluno.
import { destinosDo, modeloDaBancada } from '../kit-practice-engine.js';

export const LG38_CENA = 'paragrafo';
const W = 548;
const FOLHA = { x: 6, y: 6, w: 430 };
const TEXTO_X = 76;
const COLUNAS = 46;
const CORPO = 15;
const ENTRELINHA = 19;
const ABA = { x: FOLHA.x + FOLHA.w - 14, w: 120, h: 30 };

const esc = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Quebra sem cortar palavra; a última linha permitida recebe reticências se sobrar texto.
export function quebrarLinhas(texto, colunas = COLUNAS, max = 3) {
  const linhas = [];
  let atual = '';
  for (const palavra of String(texto).split(' ')) {
    if (atual && (atual + ' ' + palavra).length > colunas) { linhas.push(atual); atual = palavra; } else atual = atual ? atual + ' ' + palavra : palavra;
  }
  if (atual) linhas.push(atual);
  if (linhas.length <= max) return linhas;
  return [...linhas.slice(0, max - 1), linhas[max - 1].slice(0, colunas - 1).trimEnd() + '…'];
}

const ESTILO = `
.lg38-folha{font-family:ui-sans-serif,system-ui,"Segoe UI",Roboto,sans-serif}
.lg38-papel{fill:var(--qb-navy-raised,#12304f);stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1.2}
.lg38-dobra{fill:var(--qb-navy-deep,#0a1e34);stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1.2}
.lg38-margem{stroke:var(--qb-crimson,#a92e3a);stroke-width:1;opacity:.7}
.lg38-pauta{stroke:var(--qb-steel-blue,#3b5d80);stroke-width:.8;opacity:.55}
.lg38-furo{fill:#0b0b0b;stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1}
.lg38-cab{fill:var(--qb-gold,#d0b386);font-size:11px;letter-spacing:.12em;font-weight:600}
.lg38-rodape{fill:var(--qb-ivory-muted,#b9ad97);font-size:10px}
.lg38-periodo{fill:var(--qb-ivory,#f1e8d5);font-size:${CORPO}px}
.lg38-sigla rect{fill:none;stroke:var(--qb-gold,#d0b386);stroke-width:1.2}
.lg38-sigla text{fill:var(--qb-gold,#d0b386);font-size:13px;font-weight:700}
.lg38-aba path{fill:#0b0b0b;stroke:var(--qb-steel-blue,#3b5d80);stroke-width:1.2;stroke-dasharray:4 3}
.lg38-aba text{fill:var(--qb-ivory-muted,#b9ad97);font-size:13px;font-weight:600}
.lg38-aba--posta path{fill:var(--qb-navy-raised,#12304f);stroke:var(--qb-gold,#d0b386);stroke-dasharray:none}
.lg38-aba--posta text{fill:var(--qb-gold,#d0b386)}
.lg38-aba.kit-bench--ok path{fill:var(--qb-patina,#7cc4a4);stroke:var(--qb-patina,#7cc4a4)}
.lg38-aba.kit-bench--ok text{fill:var(--qb-navy-deep,#0a1e34)}
.lg38-aba.kit-bench--erro path{fill:var(--qb-crimson,#a92e3a);stroke:var(--qb-ivory,#f1e8d5)}
.lg38-aba.kit-bench--erro text{fill:var(--qb-ivory,#f1e8d5)}
.lg38-elo{stroke:var(--qb-gold,#d0b386);stroke-width:1.2;fill:none}
`;

// Linhas da folha a partir do modelo da bancada: { id, sigla, texto, etiqueta, ok, posta }.
function linhasDa(modelo, bancada) {
  if (bancada.tipo === 'trilho') {
    return bancada.posicoes.map(pos => ({
      id: pos.id, sigla: pos.sigla, texto: pos.label, etiqueta: pos.posicao + 'ª posição', ok: pos.ok, posta: true,
    }));
  }
  const curtoDe = new Map(destinosDo(modelo).map(destino => [destino.value, destino.curto ?? destino.label]));
  const decisao = new Map();
  for (const destino of bancada.destinos) for (const bloco of destino.blocos) decisao.set(bloco.id, { etiqueta: curtoDe.get(destino.value), ok: bloco.ok, sigla: bloco.sigla });
  const soltos = new Map(bancada.soltos.map(solto => [solto.id, solto.sigla]));
  return modelo.itens.map(item => {
    const posto = decisao.get(item.id);
    return { id: item.id, sigla: posto?.sigla ?? soltos.get(item.id), texto: item.label, etiqueta: posto?.etiqueta ?? 'sem etiqueta', ok: posto?.ok ?? null, posta: Boolean(posto) };
  });
}

function aba(linha, yMeio) {
  const { x, w, h } = ABA;
  const y = yMeio - h / 2;
  const classe = 'lg38-aba' + (linha.posta ? ' lg38-aba--posta' : '') + (linha.ok === true ? ' kit-bench--ok' : linha.ok === false ? ' kit-bench--erro' : '');
  const marca = linha.ok === true ? '✓ ' : linha.ok === false ? '✕ ' : '';
  // A etiqueta nasce dentro da folha e termina em ponta arredondada fora dela.
  const forma = `M${x} ${y}H${x + w - 12}Q${x + w} ${y} ${x + w} ${y + h / 2}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${x}Z`;
  const elo = linha.posta ? `<path class="lg38-elo" d="M${x - 22} ${yMeio}H${x}"/><circle class="lg38-elo" cx="${x - 22}" cy="${yMeio}" r="2.2"/>` : '';
  return `${elo}<g class="${classe}"${linha.ok === true ? ' data-lit=""' : ''} data-linha="${esc(linha.id)}"><path d="${forma}"/><text x="${x + w / 2 - 2}" y="${yMeio + 4.5}" text-anchor="middle">${esc(marca + linha.etiqueta)}</text></g>`;
}

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo
 * @param {object|string[]} resposta  decisões do aluno (ou ordem, em ordenar)
 * @param {{ corrigido?: boolean, standalone?: boolean }} [opcoes]
 */
export function lg38Bench(modelo, resposta, { corrigido = false } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  const linhas = linhasDa(modelo, bancada);
  let y = FOLHA.y + 34;
  const corpo = linhas.map((linha, i) => {
    const texto = quebrarLinhas(linha.texto);
    const altura = Math.max(40, texto.length * ENTRELINHA + 16);
    const yMeio = y + altura / 2;
    const y0 = yMeio - ((texto.length - 1) * ENTRELINHA) / 2 + CORPO * 0.34;
    const svg = `<g class="lg38-linha">`
      + `<g class="lg38-sigla"><rect x="46" y="${yMeio - 11}" width="22" height="22" rx="4"/><text x="57" y="${yMeio + 4.5}" text-anchor="middle">${esc(linha.sigla ?? i + 1)}</text></g>`
      + `<text class="lg38-periodo">${texto.map((t, n) => `<tspan x="${TEXTO_X}" y="${(y0 + n * ENTRELINHA).toFixed(1)}">${esc(t)}</tspan>`).join('')}</text>`
      + aba(linha, yMeio)
      + `<path class="lg38-pauta" d="M${FOLHA.x} ${y + altura}H${FOLHA.x + FOLHA.w}"/></g>`;
    y += altura;
    return svg;
  }).join('');
  const hFolha = y + 20 - FOLHA.y;
  const H = FOLHA.y + hFolha + 6;
  const fx = FOLHA.x + FOLHA.w;
  const papel = `<path class="lg38-papel" d="M${FOLHA.x + 6} ${FOLHA.y}H${fx - 18}L${fx} ${FOLHA.y + 18}V${FOLHA.y + hFolha - 6}Q${fx} ${FOLHA.y + hFolha} ${fx - 6} ${FOLHA.y + hFolha}H${FOLHA.x + 6}Q${FOLHA.x} ${FOLHA.y + hFolha} ${FOLHA.x} ${FOLHA.y + hFolha - 6}V${FOLHA.y + 6}Q${FOLHA.x} ${FOLHA.y} ${FOLHA.x + 6} ${FOLHA.y}Z"/>`
    + `<path class="lg38-dobra" d="M${fx - 18} ${FOLHA.y}V${FOLHA.y + 18}H${fx}Z"/>`
    + `<path class="lg38-margem" d="M38 ${FOLHA.y}V${FOLHA.y + hFolha}"/>`
    + [0.2, 0.5, 0.8].map(f => `<circle class="lg38-furo" cx="22" cy="${(FOLHA.y + hFolha * f).toFixed(1)}" r="4.5"/>`).join('')
    + `<text class="lg38-cab" x="46" y="${FOLHA.y + 22}">${bancada.tipo === 'trilho' ? 'ORDEM NA FOLHA' : 'PARÁGRAFO EM ANÁLISE'}</text>`
    + `<path class="lg38-pauta" d="M${FOLHA.x} ${FOLHA.y + 34}H${fx}"/>`
    + `<text class="lg38-rodape" x="${fx - 12}" y="${FOLHA.y + hFolha - 6}" text-anchor="end">fl. 1 · ${linhas.length} ${bancada.tipo === 'trilho' ? 'linhas' : 'períodos'}</text>`;
  const rotulo = 'Folha do parágrafo: ' + linhas.map((linha, i) => (linha.sigla ?? i + 1) + ' ' + linha.etiqueta + (linha.ok === true ? ' (certo)' : linha.ok === false ? ' (errado)' : '')).join('; ');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="lg38-folha" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(rotulo)}"><style>${ESTILO}</style><g data-cena="${LG38_CENA}">${papel}${corpo}</g></svg>`;
}

export const LG38_BENCH_LABEL = 'Folha do parágrafo · LG 3.8';
