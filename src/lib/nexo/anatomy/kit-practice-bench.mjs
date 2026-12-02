// Bancada isométrica comum das práticas por Tópico (CP 9, CP 10, TI 1.1).
// Recebe o modelo da bancada (modeloDaBancada, do motor de correção) e desenha um
// objeto físico para cada mecânica:
//   bandejas (classificar) · balança (comparar) · postes e fios (associar)
//   trilho (ordenar) · painel de botões e lâmpadas (simular)
// Um bloco só acende quando a correção o marca como certo; uma lâmpada da simulação
// só acende quando a saída do modelo está acesa. Função pura: mesmo modelo → mesmo SVG.

import {
  cylinder, depthOf, faceTextSvg, figureSvg, fitProjection, lineOnTop, lineSvg, segment,
  sideMatrix, slabOf, solidSvg, topMatrix,
} from './iso-kit.mjs';
import { cenaDe } from './kit-cenas.mjs';

const H_BASE = 5;
const curto = (texto, max = 16) => (texto.length > max ? texto.slice(0, max - 1) + '…' : texto);

// Tom da aresta conforme a correção: verde (certo), vermelho (errado) ou neutro.
const tomDe = ok => (ok === true ? 'green' : ok === false ? 'red' : 'hi');
const classeDe = (base, ok) => base + (ok === true ? ' kit-bench--ok' : ok === false ? ' kit-bench--erro' : '');

// `cena` (opcional): objetos reais do assunto ao fundo da bancada (ver kit-cenas.mjs).
function moldura(larguraBase, profundidade, alturaMax, width, height, cena = null) {
  const largura = Math.max(larguraBase, cena?.larguraMin ?? 0);
  const meiaL = largura / 2;
  const meiaP = profundidade / 2;
  const fundo = cena?.fundo ?? 0;
  const alto = Math.max(alturaMax, cena?.altura ?? 0);
  const pontos = [];
  for (const x of [-meiaL, meiaL]) for (const y of [-meiaP - fundo, meiaP]) pontos.push([x, y, 0], [x, y, alto]);
  const p = fitProjection(pontos, width, height, { pad: 18, headroom: 10 });
  const placa = solidSvg(slabOf({ x: -meiaL, y: -meiaP - fundo, w: largura, d: profundidade + fundo, r: 6 }, 0, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
  const base = placa + (cena ? cena.svg(p, { largura, meiaP, indicadores: cena.indicadores ?? [] }) : '');
  return { p, base };
}

const porProfundidade = pecas => pecas.sort((a, b) => a.depth - b.depth).map(peca => peca.svg).join('');

// Letra da ficha: a mesma que a lista de opções mostra. `frente`: na face voltada ao observador
// (blocos empilhados, cujo topo fica coberto); senão, no topo da peça.
const comClasse = texto => texto.replace('class="iso-face-text"', 'class="iso-face-text kit-bench-sigla"');
const siglaNoTopo = (sigla, x, y, z, p, tamanho) => (sigla
  ? comClasse(faceTextSvg(topMatrix([x, y + tamanho * 0.36], z + 0.05, p), sigla, { size: tamanho, tone: 'hi', anchor: 'middle' })) : '');
const siglaNaFrente = (sigla, x, y, z, p, tamanho) => (sigla
  ? comClasse(faceTextSvg(sideMatrix([x, y + 0.08], z, p, 'left'), sigla, { size: tamanho, tone: 'hi', anchor: 'middle' })) : '');

function bloco(cx, cy, z, p, { ok, w = 18, d = 10, h = 4, className = 'kit-bench-bloco', sigla = null, frente = false } = {}) {
  const corpoLetra = Math.min(3.2, h - 0.6);
  const letra = frente
    ? siglaNaFrente(sigla, cx, cy + d / 2, z + (h - corpoLetra * 0.72) / 2, p, corpoLetra)
    : siglaNoTopo(sigla, cx, cy, z + h, p, Math.min(d - 3, 6));
  return {
    depth: depthOf([cx, cy, z], p),
    svg: solidSvg(slabOf({ x: cx - w / 2, y: cy - d / 2, w, d, r: 1.5 }, z, h, p, 6, 0.3), {
      tone: tomDe(ok), crease: 'faint', lit: ok === true, className: classeDe(className, ok),
    }) + letra,
  };
}

function rotulo(texto, x, y, p, tamanho = 3.4, tom = 'mid') {
  return faceTextSvg(topMatrix([x, y], H_BASE + 0.05, p), curto(texto, tom === 'hi' ? 22 : 16), { size: tamanho, tone: tom, anchor: 'middle' });
}

// Fichas colocadas num destino: lado a lado, em grade, para a letra de cada uma ficar à vista.
// Só passam a uma segunda camada quando a grade enche.
function grade(blocos, cx, cy, z, p, { colunas, linhas, w, d, passoX, passoY }) {
  const porCamada = colunas * linhas;
  return blocos.map((b, k) => {
    const camada = Math.floor(k / porCamada);
    const col = (k % porCamada) % colunas;
    const lin = Math.floor((k % porCamada) / colunas);
    const x = cx + (col - (colunas - 1) / 2) * passoX;
    const usadas = Math.min(linhas, Math.ceil(Math.min(blocos.length - camada * porCamada, porCamada) / colunas));
    const y = cy + (lin - (usadas - 1) / 2) * passoY;
    return { camada, ...bloco(x, y, z + camada * 4.6, p, { ok: b.ok, w, d, h: 4, sigla: b.sigla }) };
  }).sort((a, b) => a.camada - b.camada || a.depth - b.depth).map(peca => peca.svg).join('');
}

// ---------- classificar ----------
function bandejas(bancada, width, height, cena) {
  const n = bancada.destinos.length;
  const passo = 44;
  const largura = Math.max(n * passo + 16, 120);
  const { p, base } = moldura(largura, 96, 40, width, height, cena);
  const pecas = [];
  const textos = [];
  bancada.destinos.forEach((destino, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    const bandeja = solidSvg(slabOf({ x: cx - 19, y: -30, w: 38, d: 30, r: 3 }, H_BASE, 3, p, 8, 0.4), { tone: 'mid', crease: 'faint', className: 'kit-bench-bandeja' });
    // A bandeja e sua pilha formam uma peça: a pilha é sempre desenhada por cima.
    const pilha = grade(destino.blocos, cx, -15, H_BASE + 3, p, { colunas: 2, linhas: 3, w: 15, d: 8, passoX: 17, passoY: 9.4 });
    pecas.push({ depth: depthOf([cx, -12, H_BASE], p), svg: bandeja + pilha });
    textos.push(rotulo(destino.label, cx, 6 + (i % 2) * 7, p, n > 3 ? 3.4 : 4, 'hi'));
  });
  soltosNaFrente(bancada.soltos, largura, p, pecas);
  return { p, corpo: [base, ...textos, porProfundidade(pecas)] };
}

function soltosNaFrente(soltos, largura, p, pecas) {
  const n = soltos.length;
  if (!n) return;
  const passo = Math.min(22, (largura - 20) / n);
  soltos.forEach((solto, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    pecas.push(bloco(cx, 32, H_BASE, p, { ok: null, w: Math.min(16, passo - 3), d: 8, h: 3, className: 'kit-bench-solto', sigla: solto.sigla }));
  });
}

// ---------- comparar ----------
function balanca(bancada, width, height, cena) {
  const { p, base } = moldura(150, 96, 60, width, height, cena);
  const [esq, dir] = bancada.destinos;
  const inclinacao = Math.max(-8, Math.min(8, (dir.blocos.length - esq.blocos.length) * 3));
  const zPrato = { [esq.value]: 26 + inclinacao, [dir.value]: 26 - inclinacao };
  const xPrato = { [esq.value]: -42, [dir.value]: 42 };
  const pecas = [];
  pecas.push({ depth: depthOf([0, -10, 0], p), svg: solidSvg(cylinder(0, -10, 4, H_BASE, 36, p, 24, 0.3), { tone: 'hi', crease: 'faint', className: 'kit-bench-coluna' }) });
  const linhas = [lineSvg(segment([-42, -10, zPrato[esq.value] + 14], [42, -10, zPrato[dir.value] + 14], p), { tone: 'hi' })];
  const textos = [];
  for (const lado of [esq, dir]) {
    const x = xPrato[lado.value];
    const z = zPrato[lado.value];
    linhas.push(lineSvg(segment([x, -10, z + 2], [x, -10, z + 14], p), { tone: 'mid' }));
    const prato = solidSvg(cylinder(x, -10, 18, z, 2, p, 40, 0.3), { tone: 'mid', crease: 'faint', className: 'kit-bench-prato' });
    const pilha = grade(lado.blocos, x, -10, z + 2, p, { colunas: 2, linhas: 2, w: 13, d: 8, passoX: 14.6, passoY: 9.6 });
    pecas.push({ depth: depthOf([x, -10, z], p), svg: prato + pilha });
    textos.push(rotulo(lado.label, x, 22, p, 4.4, 'hi'));
  }
  soltosNaFrente(bancada.soltos, 150, p, pecas);
  return { p, corpo: [base, ...textos, porProfundidade(pecas), ...linhas] };
}

// ---------- associar ----------
function pares(bancada, width, height, cena) {
  const destinos = bancada.destinos;
  const n = destinos.length;
  const passo = 30;
  const largura = Math.max(n * passo + 20, 120);
  const { p, base } = moldura(largura, 104, 24, width, height, cena);
  const xDe = i => -((n - 1) * passo) / 2 + i * passo;
  const itens = [...bancada.soltos.map(s => ({ ...s, alvo: null, ok: null })),
    ...destinos.flatMap(dst => dst.blocos.map(b => ({ ...b, alvo: dst.value })))];
  // Os postes de itens mantêm a ordem do modelo, não a do momento da ligação.
  itens.sort((a, b) => a.id.localeCompare(b.id));
  const pecas = [];
  const fios = [];
  const textos = [];
  destinos.forEach((dst, i) => {
    pecas.push({ depth: depthOf([xDe(i), 26, H_BASE], p), svg: solidSvg(cylinder(xDe(i), 26, 5, H_BASE, 10, p, 24, 0.3), { tone: 'mid', crease: 'faint', className: 'kit-bench-alvo' }) });
    textos.push(rotulo(dst.label, xDe(i), 36 + (i % 2) * 8, p, 3.4, 'hi'));
  });
  const mItens = itens.length;
  itens.forEach((item, i) => {
    const x = -((mItens - 1) * passo) / 2 + i * passo;
    pecas.push({
      depth: depthOf([x, -26, H_BASE], p),
      svg: solidSvg(cylinder(x, -26, 5, H_BASE, 10, p, 24, 0.3), {
        tone: tomDe(item.ok), crease: 'faint', lit: item.ok === true, className: classeDe('kit-bench-item', item.ok),
      }) + siglaNoTopo(item.sigla, x, -26, H_BASE + 10, p, 5),
    });
    if (item.alvo) {
      const j = destinos.findIndex(dst => dst.value === item.alvo);
      fios.push(lineSvg(lineOnTop([x, -26], [xDe(j), 26], H_BASE + 10, p), { tone: tomDe(item.ok) }));
    }
  });
  return { p, corpo: [base, ...textos, porProfundidade(pecas), ...fios] };
}

// ---------- ordenar ----------
function trilho(bancada, width, height, cena) {
  const n = bancada.posicoes.length;
  const passo = 32;
  const largura = Math.max(n * passo + 20, 120);
  const { p, base } = moldura(largura, 70, 20, width, height, cena);
  const pecas = [];
  const trilhoSvg = solidSvg(slabOf({ x: -largura / 2 + 8, y: -6, w: largura - 16, d: 12, r: 3 }, H_BASE, 2, p, 8, 0.3), { tone: 'mid', crease: 'faint', className: 'kit-bench-trilho' });
  const textos = [];
  bancada.posicoes.forEach((pos, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    pecas.push(bloco(cx, 0, H_BASE + 2, p, { ok: pos.ok, w: 24, d: 14, h: 6, sigla: pos.sigla }));
    textos.push(rotulo(String(pos.posicao), cx, 18, p, 4));
  });
  return { p, corpo: [base, trilhoSvg, ...textos, porProfundidade(pecas)] };
}

// ---------- simular ----------
function painel(bancada, width, height, cena) {
  const nc = bancada.controles.length;
  const ns = bancada.saidas.length;
  const passoC = 34;
  const passoS = 30;
  const largura = Math.max(nc * passoC, ns * passoS, 100) + 24;
  const { p, base } = moldura(largura, 100, 20, width, height, cena);
  const pecas = [];
  const ponteiros = [];
  const textos = [];
  bancada.controles.forEach((ctl, i) => {
    const cx = -((nc - 1) * passoC) / 2 + i * passoC;
    const cy = -18;
    pecas.push({
      depth: depthOf([cx, cy, H_BASE], p),
      svg: solidSvg(cylinder(cx, cy, 10, H_BASE, 6, p, 32, 0.5), { tone: tomDe(ctl.ok), crease: 'faint', className: classeDe('kit-bench-botao', ctl.ok) }),
    });
    if (ctl.indice >= 0) {
      const passoAng = ctl.total > 1 ? 120 / (ctl.total - 1) : 0;
      const ang = ((-60 + ctl.indice * passoAng) - 90) * Math.PI / 180;
      ponteiros.push(lineSvg(lineOnTop([cx, cy], [cx + Math.cos(ang) * 8, cy + Math.sin(ang) * 8], H_BASE + 6.2, p), { tone: 'hi' }));
    }
    textos.push(rotulo(ctl.label, cx, -4 + (i % 2) * 6, p, 3));
  });
  bancada.saidas.forEach((saida, i) => {
    const cx = -((ns - 1) * passoS) / 2 + i * passoS;
    pecas.push({
      depth: depthOf([cx, 22, H_BASE], p),
      svg: solidSvg(cylinder(cx, 22, 5, H_BASE, 3, p, 24, 0.3), {
        tone: saida.acesa ? 'hi' : 'lo', crease: 'faint', lit: saida.acesa,
        className: saida.acesa ? 'kit-bench-lampada kit-bench-lampada--on' : 'kit-bench-lampada',
      }),
    });
    textos.push(rotulo(saida.label, cx, 32 + (i % 2) * 7, p, 2.8));
  });
  return { p, corpo: [base, ...textos, porProfundidade(pecas), ...ponteiros] };
}

// Indicadores que a cena do assunto mostra: o mesmo estado que a correção usa.
// `aceso`: saída ligada (simular) ou decisão certa depois de corrigir. `ok === false`: decisão errada.
export function indicadoresDe(bancada) {
  if (bancada.tipo === 'painel') return bancada.saidas.map(saida => ({ label: saida.label, aceso: saida.acesa, ok: null }));
  if (bancada.tipo === 'trilho') return bancada.posicoes.map(pos => ({ label: pos.posicao + '. ' + pos.label, aceso: pos.ok === true, ok: pos.ok }));
  const blocos = [...bancada.destinos.flatMap(dst => dst.blocos), ...bancada.soltos.map(solto => ({ ...solto, ok: null }))];
  return blocos.sort((a, b) => a.id.localeCompare(b.id)).map(bloco => ({ label: bloco.label, aceso: bloco.ok === true, ok: bloco.ok }));
}

// Tons da correção na bancada (o kit Anatomy acende arestas em branco; aqui certo = verde, errado = carmesim).
export const KIT_BENCH_CSS = '.kit-bench .kit-bench--ok>.iso-edge{stroke:var(--anatomy-green)}'
  + '.kit-bench .kit-bench--erro>.iso-edge{stroke:var(--anatomy-red)}'
  + '.kit-bench .kit-bench--ok>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 22%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-bench--erro>.iso-top{fill:color-mix(in srgb,var(--anatomy-red) 22%,var(--anatomy-top))}'
  + '.kit-bench .kit-bench-lampada--on>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 35%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-cena--on>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 45%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-cena--on>.iso-edge{stroke:var(--anatomy-green)}'
  + '.kit-bench .kit-cena--erro>.iso-edge{stroke:var(--anatomy-red)}'
  + '.kit-bench .kit-bench-sigla{font-weight:700;paint-order:stroke;stroke:var(--anatomy-paper);stroke-width:.9px;stroke-linejoin:round}';

const DESENHOS = { bandejas, balanca, pares, trilho, painel };

/**
 * @param {object} bancada  saída de modeloDaBancada
 * @param {{ width?: number, height?: number, label?: string, standalone?: boolean }} [opcoes]
 * @returns {string} SVG completo
 */
export function kitPracticeBench(bancada, { width = 520, height = 320, label, standalone = false, tema = null } = {}) {
  const desenhar = DESENHOS[bancada?.tipo];
  if (!desenhar) throw new Error('bancada desconhecida: ' + bancada?.tipo);
  const cena = cenaDe(tema);
  const { corpo } = desenhar(bancada, width, height, cena && { ...cena, indicadores: indicadoresDe(bancada) });
  const estilo = standalone ? '<style>' + KIT_BENCH_CSS + '</style>' : '';
  return figureSvg({ width, height, label: label ?? descreverBancada(bancada), body: estilo + corpo.join(''), standalone, className: 'kit-bench' });
}

// Descrição textual da bancada, usada como rótulo acessível.
export function descreverBancada(bancada) {
  if (bancada.tipo === 'trilho') return 'Trilho com ' + bancada.posicoes.length + ' etapas: ' + bancada.posicoes.map(pos => pos.posicao + '. ' + pos.label).join('; ');
  if (bancada.tipo === 'painel') {
    const acesas = bancada.saidas.filter(s => s.acesa).map(s => s.label);
    return 'Painel com ' + bancada.controles.length + ' controles; lâmpadas acesas: ' + (acesas.length ? acesas.join(', ') : 'nenhuma');
  }
  const nome = { bandejas: 'Bandejas', balanca: 'Balança', pares: 'Postes ligados' }[bancada.tipo];
  return nome + ': ' + bancada.destinos.map(dst => dst.label + ' (' + dst.blocos.length + ')').join(', ') + (bancada.soltos.length ? '; ' + bancada.soltos.length + ' sem lugar' : '');
}

// Elementos acesos esperados para um modelo, para conferência de testes.
export function acesosEsperados(bancada) {
  if (bancada.tipo === 'painel') return bancada.saidas.filter(s => s.acesa).length;
  if (bancada.tipo === 'trilho') return bancada.posicoes.filter(pos => pos.ok === true).length;
  return bancada.destinos.reduce((total, dst) => total + dst.blocos.filter(b => b.ok === true).length, 0);
}
