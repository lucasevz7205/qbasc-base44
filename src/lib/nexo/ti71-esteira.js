// NEXO do TI 7.1 (Dados: conceitos, atributos, métricas, transformação de dados): esteira do painel de manifestações.
// Conteúdo conferido página a página na Etapa 16 (Legislativo Facilitado, Câmara 2026, capítulo 7), enviada por ele
// em 10/12/2026. Caso, tabelas e números vêm da própria apostila (pp. 3, 5, 7, 8, 9, 10 e 14); nada aqui é inventado.
// Seis decisões cobrem 7.1.1 a 7.1.6; duas variações cobrem ETL × ELT e dados abertos (7.1.7).
// A figura sai com classes (cores do DS no CSS). Função pura: sem interface e sem efeitos colaterais.
import ti71Chaves from '../../data/mapa-chaves/ti-7-1.json' with { type: 'json' };

const topicId = 'ti-7-1';
const subjectId = 'ti';

const escapar = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- primitivas da figura (só classes) ----------
function tx(x, y, texto, cls = 't71-tx') { return '<text x="' + x + '" y="' + y + '" class="' + cls + '">' + escapar(texto) + '</text>'; }
function rc(x, y, w, h, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" class="' + cls + '"/>'; }
function ln(x1, y1, x2, y2, cls) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"/>'; }
function dot(x, y, r = 4, cls = 't71-dot') { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + cls + '"/>'; }

// Estações da esteira: [x, y, largura, altura]
const ST = {
  fluxo: [12, 8, 616, 58],
  exportacao: [12, 76, 148, 150], tabela: [170, 76, 148, 150], limpeza: [328, 76, 148, 150], medidas: [486, 76, 142, 150],
  transformacao: [12, 236, 306, 150], painel: [328, 236, 148, 150], publicacao: [486, 236, 142, 150],
};
// Número de cada estação na figura e na lista de estações.
const ORDEM = ['exportacao', 'tabela', 'limpeza', 'medidas', 'transformacao', 'painel', 'fluxo', 'publicacao'];

function frame(k, titulo) {
  const [x, y, w, h] = ST[k];
  return rc(x, y, w, h, 't71-card') + tx(x + 30, y + 19, titulo, 't71-head');
}
function chip(x, y, w, texto) {
  return rc(x, y, w, 14, texto === '?' ? 't71-chip is-empty' : 't71-chip') + tx(x + w / 2, y + 10.5, texto, 't71-chip-tx');
}

// 1. Exportação: dado, informação e conhecimento (Etapa 16, p. 3)
const DEGRAUS = ['2026-10-14; formulário; agenda', '40% vieram pelo formulário', 'destacar a agenda no portal'];
const DIK = {
  dik: ['dado', 'informação', 'conhecimento'], troca: ['informação', 'conhecimento', 'conhecimento'],
  info: ['dado', 'informação', 'informação'], dikw: ['dado', 'informação', 'sabedoria'],
};
function gExportacao(m) {
  const [x, y, w] = ST.exportacao;
  let s = frame('exportacao', 'Exportação');
  const tags = DIK[m.dik] ?? ['?', '?', '?'];
  DEGRAUS.forEach((t, i) => {
    const ry = y + 28 + i * 36;
    s += rc(x + 8, ry, w - 16, 32, 't71-row') + tx(x + 12, ry + 12, t, 't71-note') + chip(x + 12, ry + 15, 70, tags[i]);
  });
  return s;
}

// 2. Tabela: tipos de variável (Etapa 16, p. 5)
const COLUNAS = ['protocolo', 'canal', 'assunto', 'satisfação', 'dias_resposta'];
const TIPOS = {
  tipos: ['NOM', 'NOM', 'NOM', 'ORD', 'DISC'], numero: ['QUANT', 'NOM', 'NOM', 'ORD', 'QUANT'],
  continua: ['NOM', 'NOM', 'NOM', 'ORD', 'CONT'], satnom: ['NOM', 'NOM', 'NOM', 'NOM', 'DISC'],
};
const CONSEQ = {
  tipos: ['contas só com dias_resposta', 'satisfação lida em ordem'],
  numero: ['oferece “média do protocolo”', 'código tratado como medida'],
  continua: ['dias_resposta como medição', 'contagem lida como medida'],
  satnom: ['satisfação sem ordem', 'perde “pelo menos satisfeito”'],
};
function gTabela(m) {
  const [x, y, w] = ST.tabela;
  let s = frame('tabela', 'Tabela');
  const chips = TIPOS[m.tipos] ?? ['?', '?', '?', '?', '?'];
  COLUNAS.forEach((nome, i) => {
    const ry = y + 28 + i * 20;
    s += rc(x + 8, ry, w - 16, 17, 't71-row') + tx(x + 12, ry + 12, nome, 't71-sm') + chip(x + w - 54, ry + 1.5, 42, chips[i]);
  });
  const c = CONSEQ[m.tipos] ?? ['aguardando etiquetas', ''];
  return s + tx(x + 10, y + 134, c[0], 't71-note') + tx(x + 10, y + 145, c[1], 't71-note');
}

// 3. Limpeza: qualidade e tratamento (Etapa 16, pp. 6, 8 e 9)
const LIMPEZA = {
  unic: { dup: 'remove', branco: 'naoinf' }, media: { dup: 'remove', branco: 'media' },
  agreg: { dup: 'agrega', branco: 'naoinf' }, consist: { dup: 'fica', branco: 'fica' },
};
function gLimpeza(m) {
  const [x, y, w] = ST.limpeza;
  let s = frame('limpeza', 'Limpeza');
  const L = LIMPEZA[m.limpeza] ?? null;
  const linhas = [['1001', ''], ['1002', ''], ['1003', ''], ['1003', 'repetido'], ['satisfação', 'em branco']];
  linhas.forEach(([a, b], i) => {
    const ry = y + 28 + i * 19;
    const sai = i === 3 && L && L.dup === 'remove';
    let nota = b;
    if (i === 3 && L?.dup === 'agrega') nota = 'somado ao 1003';
    if (i === 3 && L?.dup === 'fica') nota = 'repetido, ficou';
    if (i === 4 && L?.branco === 'naoinf') nota = '→ “não informada”';
    if (i === 4 && L?.branco === 'media') nota = '→ média (?)';
    if (i === 4 && L?.branco === 'fica') nota = 'em branco, ficou';
    s += '<g' + (sai ? ' class="t71-ghost"' : '') + '>' + rc(x + 8, ry, w - 16, 16, i >= 3 ? 't71-empty' : 't71-row') +
      tx(x + 12, ry + 11.5, a, 't71-note') + tx(x + 62, ry + 11.5, nota, 't71-note') + '</g>';
  });
  const rodape = {
    unic: ['unicidade e completude', 'duplicata removida'], media: ['ausente imputado pela média', 'em categoria ordinal'],
    agreg: ['agregação no lugar da', 'remoção de duplicatas'], consist: ['rotulado consistência e validade', 'nada tratado'],
  }[m.limpeza] ?? ['aguardando o diagnóstico', ''];
  return s + tx(x + 10, y + 134, rodape[0], 't71-note') + tx(x + 10, y + 145, rodape[1], 't71-note');
}

// 4. Medidas: posição e dispersão de 4, 6, 6, 12 dias (Etapa 16, p. 7)
const LEITURA_MEDIDAS = {
  ok: ['média 7 · mediana 6 · moda 6', 'variância 9 dias² · DP 3 dias'],
  unid: ['média 7 · mediana 6 · moda 6', 'variância 9 dias (?) · DP 3 dias'],
  minmax: ['média 7', 'dispersão: 4 e 12 (?)'],
  mediana: ['média 7 · mediana 7 (?)', 'o 12 “pesa igual” nas duas'],
};
function gMedidas(m) {
  const [x, y, w] = ST.medidas;
  let s = frame('medidas', 'Medidas');
  const a = x + 12, b = x + w - 12, ay = y + 70;
  const px = v => a + (b - a) * v / 14;
  s += ln(a, ay, b, ay, 't71-axis') + tx(a, ay + 14, '0', 't71-mid') + tx(b, ay + 14, '14', 't71-mid');
  s += dot(px(4), ay - 6) + dot(px(6), ay - 6) + dot(px(6), ay - 16) + dot(px(12), ay - 6);
  if (m.medidas) {
    const med = m.medidas === 'mediana' ? 7 : 6;
    s += ln(px(7), ay - 30, px(7), ay + 4, 't71-link') + tx(px(7), ay - 34, 'média', 't71-mid');
    if (m.medidas !== 'minmax') s += ln(px(med), ay + 2, px(med), ay + 24, 't71-arrow') + tx(px(med), ay + 34, 'mediana', 't71-mid');
  }
  const l = LEITURA_MEDIDAS[m.medidas] ?? ['dias: 4, 6, 6, 12', 'aguardando o resumo'];
  return s + tx(x + 8, y + 126, l[0], 't71-note') + tx(x + 8, y + 140, l[1], 't71-note');
}

// 5. Transformação: escala e formato (Etapa 16, pp. 9, 10 e 14)
const ESCALA = { 'minmax-desp': 'minmax', 'z-desp': 'z', 'minmax-piv': 'minmax', 'disc-agreg': 'disc' };
const FORMATO = { 'minmax-desp': 'longo', 'z-desp': 'longo', 'minmax-piv': 'largo', 'disc-agreg': 'agregado' };
function gTransformacao(m) {
  const [x, y] = ST.transformacao;
  let s = frame('transformacao', 'Transformação');
  // escala, à esquerda
  const a = x + 14, b = x + 136, ay = y + 66;
  if (m.escala === 'disc') {
    const fw = (b - a) / 3;
    for (let i = 0; i < 3; i++) s += rc(a + i * fw, ay - 12, fw - 4, 24, 't71-band');
    s += tx(x + 10, y + 110, 'discretização: faixas', 't71-sm') + tx(x + 10, y + 124, 'a escala 0 a 1 sumiu', 't71-note');
  } else {
    s += ln(a, ay, b, ay, 't71-axis');
    if (m.escala === 'minmax') {
      s += ln(a, ay - 6, a, ay + 6, 't71-axis') + ln(b, ay - 6, b, ay + 6, 't71-axis');
      s += tx(a, ay + 18, '0', 't71-mid') + tx(b, ay + 18, '1', 't71-mid') + dot((a + b) / 2, ay) + tx((a + b) / 2, ay - 10, '0,5', 't71-mid');
      s += tx(x + 10, y + 110, 'mín–máx', 't71-sm') + tx(x + 10, y + 124, '(30 − 10) ÷ (50 − 10) = 0,5', 't71-note');
    } else if (m.escala === 'z') {
      const c = (a + b) / 2;
      s += ln(c, ay - 6, c, ay + 6, 't71-axis') + tx(c, ay + 18, '0', 't71-mid') + tx(a, ay + 18, '−', 't71-mid') + tx(b, ay + 18, '+', 't71-mid');
      s += tx(x + 10, y + 110, 'escore z', 't71-sm') + tx(x + 10, y + 124, 'média 0, desvio-padrão 1', 't71-note');
    } else {
      s += tx(x + 10, y + 110, 'mín 10 · máx 50 · valor 30', 't71-note');
    }
  }
  s += ln(x + 150, y + 30, x + 150, y + 140, 't71-axis');
  // formato, à direita
  const fx = x + 158, fy = y + 30;
  const linha = (i, cols, cls = 't71-note') => cols.map((c, j) => tx(fx + j * 46, fy + 12 + i * 15, c, cls)).join('');
  if (m.formato === 'longo') {
    s += linha(0, ['setor', 'mês', 'valor'], 't71-sm');
    [['Atendim.', 'jan', '120'], ['Atendim.', 'fev', '150'], ['Visitação', 'jan', '80'], ['Visitação', 'fev', '60']].forEach((r, i) => { s += linha(i + 1, r); });
    s += tx(fx, fy + 98, 'despivotar: formato longo', 't71-note');
  } else if (m.formato === 'agregado') {
    s += linha(0, ['setor', 'total'], 't71-sm') + linha(1, ['Atendim.', '270']) + linha(2, ['Visitação', '140']);
    s += tx(fx, fy + 98, 'agregação: menos registros', 't71-note');
  } else {
    s += linha(0, ['setor', 'jan', 'fev'], 't71-sm') + linha(1, ['Atendim.', '120', '150']) + linha(2, ['Visitação', '80', '60']);
    s += tx(fx, fy + 98, m.formato === 'largo' ? 'pivotar: segue largo' : 'formato largo, como veio', 't71-note');
  }
  return s;
}

// 6. Painel: métrica, indicador e KPI (Etapa 16, p. 8)
const TAGS = {
  hier: ['métrica', 'indicador · KPI'], sinon: ['indicador', 'indicador · KPI'],
  kpitudo: ['KPI', 'KPI'], inverte: ['indicador', 'métrica'],
};
const STAR = { hier: [false, true], sinon: [false, true], kpitudo: [true, true], inverte: [false, false] };
function starPts(cx, cy, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    p.push((Math.round((cx + rr * Math.cos(a)) * 10) / 10) + ',' + (Math.round((cy + rr * Math.sin(a)) * 10) / 10));
  }
  return p.join(' ');
}
function gPainel(m) {
  const [x, y, w] = ST.painel;
  let s = frame('painel', 'Painel');
  const tiles = [['número de acessos', 'ao portal'], ['variação mensal de', 'acessos × meta']];
  const tags = TAGS[m.painel] ?? ['?', '?'];
  const star = STAR[m.painel] ?? [false, false];
  tiles.forEach(([l1, l2], i) => {
    const ty = y + 28 + i * 58;
    s += rc(x + 8, ty, w - 16, 34, 't71-row') + tx(x + 12, ty + 14, l1, 't71-sm') + tx(x + 12, ty + 27, l2, 't71-sm');
    s += chip(x + 8, ty + 37, w - 16, tags[i]);
    if (star[i]) s += '<polygon points="' + starPts(x + w - 20, ty + 10, 6) + '" class="t71-star"/>';
  });
  return s;
}

// 7. Ordem da esteira: ETL × ELT (Etapa 16, p. 10)
const NOME_FLUXO = { elt: 'você chamou de: ELT', volume: 'você chamou de: ELT, pelo volume', etl: 'você chamou de: ETL' };
function gFluxo(m) {
  const [x, y] = ST.fluxo;
  let s = rc(x, y, 616, 58, 't71-card') + tx(x + 30, y + 19, 'Ordem da esteira', 't71-head');
  const elt = m.fluxo === 'elt';
  const etapas = elt ? ['Extrair', 'Carregar', 'Transformar'] : ['Extrair', 'Transformar', 'Carregar'];
  const sub = elt ? ['das fontes', 'dados brutos no destino', 'dentro do destino'] : ['das fontes', 'na área intermediária', 'no destino'];
  if (elt) s += rc(x + 228, y + 24, 380, 32, 't71-dest') + tx(x + 586, y + 20, 'destino', 't71-note');
  etapas.forEach((t, i) => {
    const bx = x + 40 + i * 196;
    s += rc(bx, y + 27, 150, 26, 't71-row') + tx(bx + 8, y + 39, t, 't71-sm') + tx(bx + 8, y + 50, sub[i], 't71-note');
    if (i < 2) s += ln(bx + 152, y + 40, bx + 194, y + 40, 't71-arrow');
  });
  return s + tx(x + 170, y + 19, elt ? (NOME_FLUXO[m.v1] ?? 'que nome tem agora?') : 'ETL', 't71-note');
}

// 8. Publicação: dados abertos (Etapa 16, pp. 4 e 11)
const PUB = {
  csv: ['CSV', 'sim', 'sim', 'sim'], pdf: ['PDF digitalizado', 'não', 'sim', 'sim'],
  cadastro: ['CSV', 'sim', 'não', 'sim'], licenca: ['CSV', 'sim', 'sim', 'não'],
};
function gPublicacao(m) {
  const [x, y, w] = ST.publicacao;
  let s = frame('publicacao', 'Publicação');
  const p = PUB[m.pub];
  if (!p) return s + tx(x + 10, y + 40, 'variação 2:', 't71-note') + tx(x + 10, y + 52, 'publicar como dado aberto', 't71-note');
  s += chip(x + 10, y + 30, w - 20, p[0]);
  [['processável por máquina', p[1]], ['sem cadastro para uso', p[2]], ['licença aberta', p[3]]].forEach(([r, v], i) => {
    const ry = y + 54 + i * 24;
    s += rc(x + 8, ry, w - 16, 20, v === 'sim' ? 't71-row' : 't71-empty') + tx(x + 12, ry + 13, r + ': ' + v, 't71-note');
  });
  return s;
}

function badge(n, k, on) {
  const [x, y] = ST[k];
  return '<g class="t71-badge' + (on ? ' is-on' : '') + '"><circle cx="' + (x + 16) + '" cy="' + (y + 15) + '" r="8.5"/><text x="' + (x + 16) + '" y="' + (y + 15) + '">' + n + '</text></g>';
}
function ring(k) {
  const [x, y, w, h] = ST[k];
  return '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="' + (w + 6) + '" height="' + (h + 6) + '" rx="6" class="t71-ring"/>';
}

const DESENHO = {
  exportacao: gExportacao, tabela: gTabela, limpeza: gLimpeza, medidas: gMedidas,
  transformacao: gTransformacao, painel: gPainel, fluxo: gFluxo, publicacao: gPublicacao,
};

export function scene(m, chg = {}) {
  const g = k => '<g class="t71-part' + (chg[k] ? ' is-pop' : '') + '" data-part="' + k + '">' + DESENHO[k](m) + '</g>';
  let s = ln(8, 396, 632, 396, 't71-belt');
  for (let i = 0; i < 13; i++) s += dot(20 + i * 50, 402, 5, 't71-roller');
  for (const k of ORDEM) s += g(k);
  if (m.active) s += ring(m.active);
  ORDEM.forEach((k, i) => { s += badge(i + 1, k, k === m.active); });
  return s;
}

// SVG completo, com título e descrição gerados do mesmo estado da figura.
export function figureSvg(m, chg = {}, idBase = 'ti71') {
  const descricao = partsText(m).map(p => p.n + '. ' + p.name + ': ' + p.state).join('. ') + '.';
  return '<svg viewBox="0 0 640 412" class="t71-svg" data-cena="' + TI71_CENA + '" role="img" aria-labelledby="' + idBase + '-t ' + idBase + '-d">' +
    '<title id="' + idBase + '-t">Esteira do painel de manifestações, com oito estações numeradas</title>' +
    '<desc id="' + idBase + '-d">' + escapar(descricao) + '</desc>' + scene(m, chg) + '</svg>';
}

// ---------- etapas ----------
export const DECISIONS = Object.freeze([1, 2, 3, 4, 5, 6]);
export const READING = 7;
export const VARIATIONS = Object.freeze([8, 9]);
export const LAST_STEP = 9;
const ESTACAO_DA_ETAPA = { 1: 'exportacao', 2: 'tabela', 3: 'limpeza', 4: 'medidas', 5: 'transformacao', 6: 'painel', 8: 'fluxo', 9: 'publicacao' };

export function initialState() {
  return {
    step: 1, max: 1, d1: null, d2: null, d3: null, d4: null, d5: null, d6: null, v1: null, v2: null,
    hints: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 8: 0, 9: 0 },
  };
}

export function activePart(s) { return ESTACAO_DA_ETAPA[s.step] ?? null; }

export function model(s) {
  return {
    dik: s.d1, tipos: s.d2, limpeza: s.d3, medidas: s.d4, escala: ESCALA[s.d5] ?? null, formato: FORMATO[s.d5] ?? null,
    painel: s.d6, fluxo: s.step === 8 ? 'elt' : 'etl', v1: s.v1, pub: s.step === 9 ? s.v2 : null, active: activePart(s),
  };
}

// Assinatura de cada estação: a que muda de estado ganha a animação de entrada.
export function sigs(m) {
  return {
    exportacao: String(m.dik), tabela: String(m.tipos), limpeza: String(m.limpeza), medidas: String(m.medidas),
    transformacao: [m.escala, m.formato].join(), painel: String(m.painel), fluxo: [m.fluxo, m.v1].join(), publicacao: String(m.pub),
  };
}

export function changedParts(previous, current) {
  if (!previous) return {};
  return Object.fromEntries(Object.keys(current).filter(k => previous[k] !== current[k]).map(k => [k, true]));
}

export function partsText(m) {
  const exportacao = {
    dik: 'a linha exportada é dado; os 40% pelo formulário são informação; destacar a agenda no portal é conhecimento',
    troca: 'a linha exportada chamada de informação, e os 40% chamados de conhecimento: os degraus trocados',
    info: 'a linha é dado; os 40% e a decisão de destacar a agenda ficaram os dois como informação',
    dikw: 'a linha é dado e os 40% são informação; a decisão de destacar a agenda foi chamada de sabedoria',
  }[m.dik] ?? 'três degraus ainda sem nome';
  const tabela = {
    tipos: 'protocolo, canal e assunto nominais, satisfação ordinal, dias_resposta quantitativa discreta; o painel só faz contas com dias_resposta',
    numero: 'protocolo e dias_resposta etiquetados como quantitativos; o painel passa a oferecer a média do protocolo',
    continua: 'qualitativas etiquetadas certo; dias_resposta etiquetada como medida contínua',
    satnom: 'satisfação etiquetada sem ordem; o painel não consegue dizer quantas respostas foram “pelo menos satisfeito”',
  }[m.tipos] ?? 'colunas sem etiqueta de tipo';
  const limpeza = {
    unic: 'protocolo 1003 repetido removido (unicidade); satisfação em branco marcada como “não informada” (completude)',
    media: 'duplicata removida; satisfação em branco preenchida com uma “média” de categorias',
    agreg: 'as duas linhas do 1003 agregadas numa só; satisfação em branco marcada como “não informada”',
    consist: 'problemas rotulados como consistência e validade; a duplicata e o branco continuam na base',
  }[m.limpeza] ?? 'protocolo 1003 repetido e uma satisfação em branco, ainda sem tratamento';
  const medidas = {
    ok: 'dias 4, 6, 6, 12: média 7, mediana 6, moda 6; variância 9 dias², desvio-padrão 3 dias; o 12 puxou a média',
    unid: 'média 7 e mediana 6; variância lida em dias, sem o quadrado',
    minmax: 'média 7; mínimo 4 e máximo 12 apresentados como medidas de dispersão',
    mediana: 'média e mediana as duas em 7, como se o 12 afetasse as duas igualmente',
  }[m.medidas] ?? 'dias de resposta 4, 6, 6 e 12, ainda sem resumo';
  const escala = {
    minmax: 'mín–máx: com mínimo 10 e máximo 50, o 30 vira 0,5',
    z: 'escore z: valores centrados em 0, sem limite fixo em 0 e 1',
    disc: 'discretização: os valores viram faixas, e a escala de 0 a 1 some',
  }[m.escala] ?? 'escala ainda não escolhida';
  const formato = {
    longo: 'tabela despivotada: setor, mês e valor, uma linha por setor e mês',
    largo: 'tabela segue larga, com uma coluna por mês',
    agregado: 'tabela agregada: um total por setor, com menos registros',
  }[m.formato] ?? 'tabela larga, com uma coluna por mês';
  const painel = {
    hier: 'número de acessos chamado de métrica; variação mensal em relação à meta chamada de indicador, eleito KPI',
    sinon: 'os dois números chamados de indicador; o eleito vira KPI',
    kpitudo: 'os dois números marcados como KPI',
    inverte: 'número de acessos chamado de indicador e variação em relação à meta chamada de métrica',
  }[m.painel] ?? 'números ainda sem nome';
  const fluxo = m.fluxo === 'elt'
    ? 'extrai, carrega os dados brutos e só então transforma, dentro do destino' + (NOME_FLUXO[m.v1] ? '; ' + NOME_FLUXO[m.v1] : '')
    : 'extrai, transforma numa área intermediária e só então carrega (ETL)';
  const pub = {
    csv: 'CSV processável por máquina, sem cadastro e com licença aberta',
    pdf: 'PDF digitalizado: não é processável por máquina',
    cadastro: 'CSV, mas só depois de cadastro obrigatório',
    licenca: 'CSV com licença que proíbe o reúso',
  }[m.pub] ?? 'ainda não publicada';
  const nomes = {
    exportacao: ['Exportação de manifestações', exportacao], tabela: ['Tabela', tabela], limpeza: ['Limpeza', limpeza],
    medidas: ['Medidas-resumo', medidas], transformacao: ['Transformação', escala + '; ' + formato], painel: ['Painel do topo', painel],
    fluxo: ['Ordem da esteira', fluxo], publicacao: ['Publicação como dado aberto', pub],
  };
  return ORDEM.map((key, i) => ({ n: i + 1, key, name: nomes[key][0], state: nomes[key][1] }));
}

// ---------- conteúdo ----------
export const VERDICTS = Object.freeze({
  ok: { mark: '●', label: 'Sustenta' },
  part: { mark: '◐', label: 'Sustenta em parte' },
  no: { mark: '○', label: 'Não sustenta' },
  cond: { mark: '◆', label: 'Caminho possível, com condições' },
});
const FONTE = 'Etapa 16 (Legislativo Facilitado, Câmara 2026)';
const R1 = FONTE + ', p. 3; questões 1 e 2, p. 4 (gabarito: Errado e Errado)';
const R2 = FONTE + ', p. 5 (tabela de manifestações e tipos de variável) e p. 11 (pegadinhas)';
const R3 = FONTE + ', p. 6 (dimensões de qualidade), p. 7 (média), pp. 8 e 9 (ausentes, duplicatas, agregação)';
const R4 = FONTE + ', p. 7 (exemplo resolvido 4, 6, 6, 12) e p. 11 (pegadinhas); questão 12, item 156 da Câmara 2026, p. 8 (gabarito: Errado)';
const R5 = FONTE + ', pp. 9 e 10; item 16, p. 14 (gabarito: Certo); questões 18 e 19, itens 149 e 152 da Câmara 2026, p. 10 (gabarito: Certo e Certo)';
const R6 = FONTE + ', pp. 7 e 8';
const RV1 = FONTE + ', pp. 10 e 11';
const RV2 = FONTE + ', p. 4 (formatos) e p. 11 (Lei nº 14.129/2021, art. 4º, IV, e portal da Câmara)';

// `nos` e `apoio`: os nós do mapa do TI 7.1 que sustentam a etapa e os trechos que precisam constar
// deles (conferidos pelo validador antes de a prática ser recomendada).
export const STEPS = Object.freeze({
  1: {
    key: 'd1', title: 'Dado, informação ou conhecimento', nos: ['0.0.0', '0.0.1', '0.0.2'],
    apoio: ['registro bruto', 'dado organizado e contextualizado', 'orienta uma decisão'],
    prompt: 'Uma servidora da Coordenação de Atendimento recebe a exportação do sistema de manifestações: milhares de linhas com data, canal (telefone, formulário, e-mail), assunto e prazo de resposta. Ela agrupa as linhas e descobre que 40% das manifestações de outubro vieram pelo formulário e trataram de “agenda de audiências”. Então conclui que vale publicar a agenda em destaque no portal. Como se chama cada degrau?',
    hints: ['Pergunte a cada degrau o que ele responde: o quê e quanto, ou o que fazer?',
      'O que separa a linha isolada dos 40% é organização e contexto; o que separa os 40% da decisão é interpretação (Etapa 16, p. 3).'],
    opts: [
      { id: 'dik', t: 'Linha é dado; os 40% são informação; destacar a agenda é conhecimento', w: 'Cada degrau acrescenta contexto e sentido ao anterior.', v: 'ok',
        bench: 'os três degraus recebem dado, informação e conhecimento, nessa ordem.',
        fb: 'É a escada do material, com o mesmo exemplo. Cada linha isolada é dado, registro bruto. Os 40% pelo formulário são informação: dado organizado, com contexto e significado. A conclusão de destacar a agenda é conhecimento: informação interpretada à luz da experiência, que orienta uma decisão (Etapa 16, p. 3).', refs: R1 },
      { id: 'troca', t: 'Linha é informação; os 40% e a decisão são conhecimento', w: 'A linha já traz data, canal e assunto, então já informa algo.', v: 'no',
        bench: 'os degraus sobem um lugar: o registro bruto passa a ser chamado de informação.',
        fb: 'É a troca que a banca faz: “informação é o registro bruto” está errado (Etapa 16, p. 3). Uma linha com data, canal e assunto é um fato isolado; só vira informação quando as linhas são organizadas e ganham contexto, como no percentual de outubro. A questão 1 da p. 4 (FUB 2025), que inverte dado e informação, tem gabarito Errado.', refs: R1 },
      { id: 'info', t: 'Linha é dado; os 40% e a decisão de destacar a agenda são informação', w: 'Tudo o que sai do agrupamento é informação.', v: 'part',
        bench: 'os dois primeiros degraus encaixam, mas a decisão fica no mesmo degrau do percentual.',
        fb: 'Dado e informação estão certos. Falta o terceiro degrau: quando a servidora interpreta os 40% e decide destacar a agenda, aplica conhecimento, a informação interpretada que orienta uma decisão. A informação responde o quê e quanto; o conhecimento responde como, por quê e o que fazer (Etapa 16, pp. 3 e 4).', refs: R1 },
      { id: 'dikw', t: 'Linha é dado; os 40% são informação; destacar a agenda é sabedoria', w: 'A decisão está no topo da pirâmide DIKW.', v: 'part',
        bench: 'os dois primeiros degraus encaixam; a decisão ganha o nome do degrau acima.',
        fb: 'A pirâmide DIKW existe e põe a sabedoria (wisdom) no topo (Etapa 16, p. 3). Mas, no exemplo do material, a conclusão de destacar a agenda é conhecimento: informação interpretada à luz da experiência, que orienta uma decisão.', refs: R1 },
    ],
  },
  2: {
    key: 'd2', title: 'Que tipo de coluna é cada uma', nos: ['0.2.2.0', '0.2.2.1', '0.2.2.2'],
    apoio: ['nominal (sem ordem)', 'ordinal (com ordem)', 'discreta (contagem)', 'Protocolo, CEP e matrícula'],
    prompt: 'A amostra da planilha tem cinco colunas: protocolo (1001 a 1004), canal (formulário, telefone, e-mail), assunto (agenda, proposição, visitação), satisfação (insatisfeito, satisfeito, muito satisfeito) e dias_resposta (3, 5, 12, 4). Antes de qualquer conta, a esteira etiqueta cada coluna. Qual etiquetagem sustenta o painel?',
    hints: ['Pergunte a cada coluna: faz sentido somar ou tirar média dela?',
      'Protocolo é número, mas identifica ou mede? E dias_resposta: você conta ou mede? (Etapa 16, p. 5)'],
    opts: [
      { id: 'tipos', t: 'Protocolo, canal e assunto nominais; satisfação ordinal; dias_resposta discreta', w: 'Protocolo é código; canal e assunto não têm ordem; satisfação tem ordem; dias_resposta é contagem.', v: 'ok',
        bench: 'as cinco etiquetas encaixam; o painel só oferece contas com dias_resposta e lê a satisfação em ordem.',
        fb: 'É a tabela do material. Canal e assunto são qualitativas nominais, categorias sem ordem; satisfação é qualitativa ordinal, insatisfeito < satisfeito < muito satisfeito; dias_resposta é quantitativa discreta, valores contáveis, em geral inteiros. O protocolo é número, mas não é quantitativo: é código, ou seja, variável nominal (Etapa 16, p. 5; pegadinha da p. 11).', refs: R2 },
      { id: 'numero', t: 'Protocolo e dias_resposta quantitativos; o resto qualitativo', w: 'O que vem escrito em número é quantitativo.', v: 'no',
        bench: 'o protocolo ganha etiqueta de número e o painel passa a oferecer a “média do protocolo”.',
        fb: 'O raciocínio usa a forma do dado como critério. “O número de protocolo é um número, mas não é quantitativo: não faz sentido somá-lo nem tirar sua média. É um código, ou seja, uma variável nominal” (Etapa 16, p. 5). A banca cobra o mesmo com CEP e matrícula (pp. 5 e 11).', refs: R2 },
      { id: 'continua', t: 'Protocolo, canal e assunto nominais; satisfação ordinal; dias_resposta contínua', w: 'Tempo é medida, então dias_resposta é contínua.', v: 'part',
        bench: 'as qualitativas encaixam, mas dias_resposta recebe a etiqueta de medição contínua.',
        fb: 'As qualitativas estão certas. O deslize é em dias_resposta: no material, ela é o exemplo de quantitativa discreta, valores contáveis, em geral inteiros. Contínua é qualquer valor num intervalo, resultado de medição, como a duração de discurso em minutos e segundos (Etapa 16, p. 5).', refs: R2 },
      { id: 'satnom', t: 'Protocolo, canal, assunto e satisfação nominais; dias_resposta discreta', w: 'Satisfação são palavras, então é nominal como canal e assunto.', v: 'no',
        bench: 'a satisfação perde a ordem: o painel não consegue mais dizer quantas respostas foram “pelo menos satisfeito”.',
        fb: 'Ser palavra não decide o tipo; o que decide é haver ordem. Satisfação tem ordem natural, insatisfeito < satisfeito < muito satisfeito, então é qualitativa ordinal. Canal e assunto não têm ordem, por isso são nominais (Etapa 16, p. 5).', refs: R2 },
    ],
  },
  3: {
    key: 'd3', title: 'Qualidade e limpeza', nos: ['0.3.0', '0.3.2', '0.3.4', '0.7.0.1', '0.7.0.2', '0.7.2.0'],
    apoio: ['está tudo preenchido', 'concordam entre si e entre sistemas', 'há duplicatas', 'Dado em branco', 'Elimina', 'Resume vários registros num só'],
    prompt: 'Na conferência da exportação aparecem dois problemas, os dois citados no material: o protocolo 1003 foi importado duas vezes, e há uma satisfação em branco. Qual diagnóstico e qual tratamento sustentam o painel?',
    hints: ['Para cada problema, faça a pergunta de cada dimensão: há duplicatas? está tudo preenchido? os dados concordam entre si? (Etapa 16, p. 6)',
      'Para o branco, o material dá três caminhos: excluir o registro, imputar um valor ou marcar como ausente. Satisfação é categoria ou número? (pp. 5 e 8)'],
    opts: [
      { id: 'unic', t: 'Unicidade e completude: remover a duplicata e marcar a satisfação como “não informada”', w: 'Cada problema tem sua dimensão e sua operação.', v: 'ok',
        bench: 'a segunda linha do 1003 sai; a satisfação em branco passa a “não informada”.',
        fb: 'Os dois exemplos estão no material. “O mesmo protocolo importado duas vezes” é problema de unicidade, e a operação é a remoção de duplicatas, que elimina registros repetidos (“Protocolo 1003 importado duas vezes”). Campo em branco é problema de completude, e uma das saídas do tratamento de ausentes é marcar como ausente: “Satisfação em branco → não informada” (Etapa 16, pp. 6 e 8).', refs: R3 },
      { id: 'media', t: 'Unicidade e completude: remover a duplicata e preencher a satisfação com a média das satisfações', w: 'Imputar a média é um jeito aceito de tratar ausentes.', v: 'part',
        bench: 'a duplicata sai, mas o branco recebe uma “média” de categorias.',
        fb: 'O diagnóstico e a duplicata estão certos, e imputar um valor (média, mediana, moda) é mesmo um dos caminhos do tratamento de ausentes (Etapa 16, p. 8). O problema é a coluna: média é a soma dos valores dividida pela quantidade (p. 7), e satisfação é qualitativa ordinal, feita de categorias (p. 5). O exemplo do material marca o branco como “não informada”.', refs: R3 },
      { id: 'agreg', t: 'Unicidade e completude: agregar as duas linhas do 1003 e marcar a satisfação como “não informada”', w: 'Agregar junta as duas linhas repetidas numa só.', v: 'part',
        bench: 'as duas linhas do 1003 viram uma, somadas; o branco vira “não informada”.',
        fb: 'O diagnóstico e o branco estão certos. A operação da duplicata, não: agregação resume vários registros num só para resumir, como a soma de manifestações por mês (Etapa 16, p. 9). Para registros repetidos, a operação é a remoção de duplicatas (p. 8).', refs: R3 },
      { id: 'consist', t: 'Consistência e validade: o 1003 repetido é discrepância e o branco é valor fora das regras', w: 'Duas linhas iguais são uma discrepância dentro do conjunto.', v: 'no',
        bench: 'os problemas recebem rótulos, mas a duplicata e o branco continuam na base.',
        fb: 'As duas dimensões foram trocadas. Consistência pergunta se os dados concordam entre si e entre sistemas (“PT” num sistema e “Partido dos Trabalhadores” em outro); validade, se o valor obedece ao formato e às regras (“31/02/2026”, satisfação “talvez”). Duplicata é unicidade; campo em branco é completude (Etapa 16, p. 6).', refs: R3 },
    ],
  },
  4: {
    key: 'd4', title: 'Medidas-resumo', nos: ['0.4.0', '0.4.1', '0.5.1.0', '0.5.3.0'],
    apoio: ['sensível a valores extremos', 'resistente a valores extremos', 'unidade ao quadrado', 'Mínimo e máximo não são dispersão'],
    prompt: 'O painel vai resumir os dias de resposta de quatro pedidos de informação: 4, 6, 6 e 12 (o exemplo resolvido do material). Que resumo sustenta o painel?',
    hints: ['Ordene a lista e ache o centro; depois some e divida por 4. Qual das duas o 12 puxou?',
      'Variância é média dos quadrados dos desvios. Em que unidade ela fica? E mínimo e máximo, sozinhos, medem o quê? (Etapa 16, pp. 7 e 11)'],
    opts: [
      { id: 'ok', t: 'Média 7, mediana 6 e moda 6; variância 9 dias² e desvio-padrão 3 dias', w: 'O 12 puxou a média para cima da mediana; a variância fica no quadrado da unidade.', v: 'ok',
        bench: 'a média marca 7 e a mediana 6; a dispersão sai em 9 dias² e 3 dias.',
        fb: 'É o passo a passo do material: 4 + 6 + 6 + 12 = 28, e 28 ÷ 4 = 7; lista ordenada com quantidade par, (6 + 6) ÷ 2 = 6; moda 6; desvios −3, −1, −1, +5, quadrados somando 36, e 36 ÷ 4 = 9 dias²; desvio-padrão √9 = 3 dias. O 12 puxou a média para cima da mediana: cauda à direita (Etapa 16, p. 7).', refs: R4 },
      { id: 'unid', t: 'Média 7 e mediana 6; variância 9 dias e desvio-padrão 3 dias', w: 'Variância e desvio-padrão ficam na mesma unidade dos dados.', v: 'part',
        bench: 'as medidas de posição encaixam, mas a variância aparece em dias.',
        fb: 'Os números estão certos; a unidade da variância, não. O desvio-padrão tem a mesma unidade dos dados, ao contrário da variância, que fica na unidade ao quadrado: 9 dias² (Etapa 16, p. 7; pegadinha da p. 11).', refs: R4 },
      { id: 'minmax', t: 'Média 7; a dispersão está no mínimo 4 e no máximo 12', w: 'Os extremos mostram até onde os dados vão.', v: 'no',
        bench: 'o painel mostra 4 e 12 no lugar de uma medida de dispersão.',
        fb: 'Mínimo e máximo não são medidas de dispersão; a amplitude é: 12 − 4 = 8 (Etapa 16, pp. 7 e 11). A Cebraspe cobrou exatamente isso na Câmara em 2026 (item 156, questão 12 da p. 8), com gabarito Errado.', refs: R4 },
      { id: 'mediana', t: 'Média 7 e mediana 7; o 12 afeta as duas da mesma forma', w: 'Um valor alto puxa qualquer medida de centro.', v: 'no',
        bench: 'a mediana aparece em 7, junto da média.',
        fb: 'A mediana é o valor central da lista ordenada e é resistente a valores extremos; a média é sensível a eles. Aqui a mediana é 6 e a média, 7. “A inclusão de um valor muito alto altera a mediana tanto quanto a média” está errado (Etapa 16, pp. 7 e 11).', refs: R4 },
    ],
  },
  5: {
    key: 'd5', title: 'Escala e formato', nos: ['0.7.1.0', '0.7.1.1', '0.7.2.0', '0.7.2.2', '0.7.3.0', '0.7.3.1'],
    apoio: ['(x − mín)', 'Centra na média e divide pelo desvio-padrão', 'Resume vários registros num só', 'faixas ou categorias', 'valores de uma coluna em colunas', 'Transforma colunas em linhas'],
    prompt: 'Dois pedidos chegam à estação de transformação. Primeiro: levar uma variável a uma escala de 0 a 1; com mínimo 10 e máximo 50, quanto vale o 30? Segundo: uma tabela por setor veio com uma coluna por mês (Atendimento: jan 120, fev 150; Visitação: jan 80, fev 60), e a ferramenta de BI pede o formato longo. Qual montagem atende aos dois?',
    hints: ['Separe os pedidos: um mexe na escala dos valores, o outro no formato da tabela.',
      'Qual fórmula entrega sempre um valor entre 0 e 1? E qual operação transforma colunas em linhas? (Etapa 16, pp. 9 e 10)'],
    opts: [
      { id: 'minmax-desp', t: 'Mín–máx e despivotar', w: '(x − mín) ÷ (máx − mín) leva a [0, 1]; despivotar transforma as colunas jan e fev em linhas.', v: 'ok',
        bench: 'o 30 vira 0,5, e a tabela passa a ter setor, mês e valor, com quatro linhas.',
        fb: 'Cada pedido com sua operação. Mín–máx: (30 − 10) ÷ (50 − 10) = 20 ÷ 40 = 0,5, o item 16 da p. 14, gabarito Certo. Despivotar transforma colunas em linhas; o passo a passo do material leva Atendimento e Visitação de jan e fev para setor, mês e valor, e a tabela longa é a mais adequada para tabela dinâmica e BI (Etapa 16, pp. 9 e 10). Atenção: a Cebraspe já chamou de normalização (sentido de banco de dados) transformar colunas de múltiplas ocorrências numa linha por ocorrência (item 152, Certo; p. 9).', refs: R5 },
      { id: 'z-desp', t: 'Escore z e despivotar', w: 'Padronizar também é normalizar, e despivotar resolve o formato.', v: 'part',
        bench: 'a tabela fica longa, mas a escala fica centrada em 0, sem os limites 0 e 1.',
        fb: 'O formato está certo. A escala, não: o escore z centra na média e divide pelo desvio-padrão, z = (x − média) ÷ desvio-padrão, e dá média 0 e desvio-padrão 1, sem prender os valores entre 0 e 1. Muitos textos também o chamam de normalização, mas o intervalo [0, 1] é o da mín–máx (Etapa 16, p. 9).', refs: R5 },
      { id: 'minmax-piv', t: 'Mín–máx e pivotar', w: 'Pivotar reorganiza a tabela para a ferramenta de BI.', v: 'part',
        bench: 'o 30 vira 0,5, mas a tabela segue com uma coluna por mês.',
        fb: 'A escala está certa. Pivotar é a operação inversa: transforma valores de uma coluna em colunas, como linhas mês-canal em uma coluna por canal. Para levar colunas a linhas, o formato longo, a operação é despivotar (Etapa 16, pp. 9 e 10).', refs: R5 },
      { id: 'disc-agreg', t: 'Discretização e agregação', w: 'Faixas simplificam a escala, e somar por setor simplifica a tabela.', v: 'no',
        bench: 'os valores viram faixas e a tabela vira um total por setor, com menos registros.',
        fb: 'São duas operações vizinhas. Discretização converte valores contínuos em faixas ou categorias, como idade em faixas etárias (item 149, Certo; p. 10); não leva a uma escala de 0 a 1. Agregação resume vários registros num só e reduz o número de registros (pp. 9 e 11); não muda o formato de largo para longo.', refs: R5 },
    ],
  },
  6: {
    key: 'd6', title: 'Métrica, indicador ou KPI', nos: ['0.6.0.0', '0.6.0.1', '0.6.0.2'],
    apoio: ['Número de acessos ao portal', 'Métrica associada a um objetivo', 'indicador escolhido como crítico'],
    prompt: 'No topo do painel ficam dois números, os do exemplo do material: o número de acessos ao portal e a variação mensal de acessos em relação à meta. A Diretoria escolheu o segundo como a principal medida do objetivo de transparência. Como se chama cada um?',
    hints: ['O que separa um número qualquer de um número com objetivo e referência?',
      'Releia a divergência métrica × indicador × KPI da Etapa 16, p. 8: qual é a leitura mais difundida?'],
    opts: [
      { id: 'hier', t: 'Número de acessos é métrica; variação em relação à meta é indicador, e o eleito é KPI', w: 'Métrica é medida; indicador é métrica com objetivo e referência; KPI é o indicador eleito.', v: 'ok',
        bench: 'o primeiro bloco recebe “métrica”; o segundo, “indicador”, com a estrela de KPI.',
        fb: 'É a leitura mais difundida, com o exemplo do próprio material: “Número de acessos ao portal” é métrica; “variação mensal de acessos em relação à meta” é indicador; se a Diretoria a escolher como principal medida do objetivo de transparência, vira KPI. Todo KPI é indicador, nem todo indicador é KPI (Etapa 16, p. 8).', refs: R6 },
      { id: 'sinon', t: 'Os dois são indicadores, e o eleito é KPI', w: 'Métrica e indicador são a mesma coisa; o que muda é a escolha da Diretoria.', v: 'part',
        bench: 'os dois blocos recebem “indicador”; a estrela de KPI fica no eleito.',
        fb: 'Há base para isso: outros autores usam “métrica” e “indicador” como sinônimos. Mas, para a prova, o material manda guardar a hierarquia: o número de acessos, sem objetivo nem referência, é métrica (Etapa 16, p. 8). A parte do KPI está certa.', refs: R6 },
      { id: 'kpitudo', t: 'Os dois são KPIs', w: 'Os dois números estão no painel da Diretoria.', v: 'no',
        bench: 'os dois blocos ganham a estrela de KPI, e a escolha da Diretoria deixa de aparecer.',
        fb: 'Estar no painel não faz de um número um KPI. KPI é o indicador escolhido como crítico para o objetivo estratégico; o número de acessos nem chega a ser indicador. Todo KPI é indicador, nem todo indicador é KPI (Etapa 16, p. 8).', refs: R6 },
      { id: 'inverte', t: 'Número de acessos é indicador; variação em relação à meta é métrica', w: 'O número de acessos indica o uso do portal; a variação é só uma conta derivada.', v: 'no',
        bench: 'as etiquetas trocam de lugar.',
        fb: 'A hierarquia ficou de cabeça para baixo. O que faz de uma métrica um indicador é estar associada a um objetivo e a uma referência, meta ou série histórica. A variação em relação à meta tem essa referência; o número de acessos, não (Etapa 16, p. 8).', refs: R6 },
    ],
  },
  8: {
    key: 'v1', title: 'A esteira muda de ordem', nos: ['0.7.4', '0.7.4.0', '0.7.4.1'],
    apoio: ['na ordem e no local da transformação', 'não no volume de dados', 'carrega os dados brutos primeiro'],
    prompt: 'A equipe refaz a esteira: em vez de transformar numa área intermediária e só depois carregar, agora carrega os dados brutos no destino e faz as transformações lá dentro. O que mudou?',
    hints: ['Olhe onde a transformação ficou na faixa de cima da esteira: antes ou depois de carregar?',
      'A banca costuma trocar ordem por volume. O que o material diz ser a diferença? (Etapa 16, pp. 10 e 11)'],
    opts: [
      { id: 'elt', t: 'Virou ELT', w: 'Carrega primeiro e transforma no destino: mudaram a ordem e o local da transformação.', v: 'ok',
        bench: 'a transformação passa para dentro do destino, depois da carga.',
        fb: 'No ETL, os dados são extraídos, transformados numa área intermediária e só então carregados no destino; no ELT, os dados brutos são carregados primeiro, e a transformação acontece dentro do destino. A diferença está na ordem e no local da transformação (Etapa 16, p. 10).', refs: RV1 },
      { id: 'volume', t: 'Virou ELT porque o volume cresceu', w: 'Carregar antes de transformar é o que se faz quando há dados demais.', v: 'no',
        bench: 'a transformação passa para dentro do destino, mas o nome vem com o motivo errado.',
        fb: 'O nome está certo, o critério não. O material marca isso como pegadinha: “ETL × ELT: a diferença é a ordem e o local da transformação, não o volume de dados” (Etapa 16, p. 11).', refs: RV1 },
      { id: 'etl', t: 'Continua ETL', w: 'As três etapas são as mesmas: extrair, transformar e carregar.', v: 'no',
        bench: 'a esteira mostra a transformação depois da carga, mas segue com o nome antigo.',
        fb: 'As etapas são as mesmas três, e por isso a banca gosta da troca. O que define o ETL é transformar antes de carregar; quando os dados brutos são carregados primeiro e transformados no destino, é ELT (Etapa 16, p. 10).', refs: RV1 },
    ],
  },
  9: {
    key: 'v2', title: 'Publicar como dado aberto', nos: ['0.1.0.0', '0.1.2'],
    apoio: ['valores separados por delimitador', 'Não têm modelo predefinido'],
    prompt: 'Agora a tabela tratada vai ser publicada como dado aberto, nos termos da Lei nº 14.129/2021, art. 4º, IV. Qual entrega atende?',
    hints: ['A lei fala em formato aberto, processável por máquina, e em licença que permita a livre utilização.',
      'Um PDF digitalizado é estruturado ou não estruturado? E os requisitos práticos aceitam cadastro obrigatório? (Etapa 16, pp. 4 e 11)'],
    opts: [
      { id: 'csv', t: 'Arquivo CSV, sem cadastro obrigatório, com licença que permite o reúso', w: 'Formato aberto e legível por máquina, acesso livre e licença aberta.', v: 'ok',
        bench: 'os três requisitos aparecem cumpridos.',
        fb: 'A lei define dados abertos como dados acessíveis ao público, em meio digital, estruturados em formato aberto, processáveis por máquina e sob licença aberta que permita sua livre utilização (art. 4º, IV). Os requisitos práticos do material: formato aberto e legível por máquina (CSV, JSON, XML), acesso livre, sem cadastro obrigatório, e licença que permita o reúso (Etapa 16, p. 11). O portal da Câmara oferece arquivos em CSV, XLSX, ODS, JSON e XML e uma API em JSON e XML.', refs: RV2 },
      { id: 'pdf', t: 'PDF digitalizado da tabela, com acesso livre e licença aberta', w: 'Todo mundo consegue abrir e ler um PDF.', v: 'no',
        bench: 'o requisito de ser processável por máquina falha.',
        fb: 'O material exclui expressamente esse caso: formato aberto e legível por máquina, “e não um PDF digitalizado” (Etapa 16, p. 11). PDF digitalizado é dado não estruturado, sem modelo predefinido (p. 4).', refs: RV2 },
      { id: 'cadastro', t: 'Arquivo CSV, liberado depois de cadastro obrigatório', w: 'O formato é aberto; o cadastro só controla quem baixa.', v: 'part',
        bench: 'formato e licença atendem, mas o acesso exige cadastro.',
        fb: 'O formato está certo: CSV é estruturado e legível por máquina (Etapa 16, pp. 4 e 11). Mas entre os requisitos práticos está o acesso livre, sem cadastro obrigatório para uso (p. 11).', refs: RV2 },
      { id: 'licenca', t: 'Arquivo CSV, sem cadastro, com licença que proíbe o reúso', w: 'Publicar já basta; a licença protege a Câmara.', v: 'part',
        bench: 'formato e acesso atendem, mas a licença falha.',
        fb: 'Formato e acesso estão certos. A lei exige licença aberta que permita a livre utilização (art. 4º, IV), e o material lista entre os requisitos a licença que permita o reúso (Etapa 16, p. 11).', refs: RV2 },
    ],
  },
});

// Nomes na ordem das etapas: o índice 0 é a etapa 1.
export const STEP_NAMES = Object.freeze([
  '1 · Dado e informação', '2 · Tipos', '3 · Limpeza', '4 · Medidas', '5 · Escala e formato', '6 · Painel',
  'Leitura', 'Variação · ELT', 'Variação · dados abertos',
]);

export function optionOf(step, id) { return STEPS[step]?.opts.find(o => o.id === id) ?? null; }

// Ligações entre decisões: o que a decisão anterior traz para a atual.
export function carry(s, n) {
  const a = [];
  if (n === 4 && s.d2 === 'numero') a.push('Da decisão 2: com o protocolo etiquetado como número, o painel ainda ofereceria a média do protocolo, uma conta sem sentido.');
  if (n === 4 && s.d3 === 'consist') a.push('Da decisão 3: a duplicata do 1003 e o branco continuam na base; o resumo conta um pedido duas vezes.');
  if (n === 4 && s.d3 === 'agreg') a.push('Da decisão 3: as duas linhas do 1003 foram somadas numa só, e não removidas.');
  if (n === 6 && s.d4 === 'minmax') a.push('Da decisão 4: o painel já mostra mínimo e máximo como se fossem dispersão.');
  return a.join(' ');
}

export function extra(s, n, id) {
  const a = [];
  if (n === 4 && id === 'ok' && s.d3 === 'consist') a.push('As contas estão certas para os quatro valores do exemplo, mas na sua esteira a duplicata ficou na base (peça 3).');
  if (n === 6 && id === 'hier' && s.d4 === 'minmax') a.push('Os nomes estão certos, mas a peça 4 ainda chama mínimo e máximo de dispersão.');
  return a.join(' ');
}

export function synthesis(s) {
  const all = s.d1 === 'dik' && s.d2 === 'tipos' && s.d3 === 'unic' && s.d4 === 'ok' && s.d5 === 'minmax-desp' && s.d6 === 'hier';
  return {
    all,
    text: all
      ? 'As seis estações contam a mesma história: cada degrau tem seu nome, cada coluna recebe o tipo pelo que faz, a base fica sem duplicata nem branco solto, o resumo separa posição de dispersão, cada pedido de transformação tem sua operação, e só o número com objetivo e meta vira indicador.'
      : 'Há estações fora do lugar. Use as etapas acima para voltar a uma decisão e ver a esteira mudar; as decisões se afetam entre si.',
  };
}

// ---------- transições (cada uma devolve um estado novo) ----------
export function goTo(s, n) {
  const step = Math.min(LAST_STEP, Math.max(1, n));
  return { ...s, step, max: Math.max(s.max, step) };
}
export function choose(s, id) {
  const S = STEPS[s.step];
  if (!S || !S.opts.some(o => o.id === id)) return s;
  return { ...s, [S.key]: id };
}
export function nextHint(s) {
  const S = STEPS[s.step];
  if (!S || s.hints[s.step] >= S.hints.length) return s;
  return { ...s, hints: { ...s.hints, [s.step]: s.hints[s.step] + 1 } };
}
export function canAdvance(s) {
  const S = STEPS[s.step];
  return Boolean(S && s[S.key]);
}

// ---------- kit e ligação com a revisão do app ----------
export const TI71_CENA = 'esteira-dados';
export const TI71_NODE_ID = 'ti-7-1-esteira';
const REFERENCIA = 'Etapa 16 pp. 3-14 · ';

export const TI71 = Object.freeze({
  topicId, subjectId, rotulo: 'TI 7.1', chaves: ti71Chaves,
  centro: 'Dados: conceitos, atributos, métricas e transformação',
  titulo: 'Esteira do painel de manifestações',
  subtitulo: 'NEXO · TI 7.1 · Dados · Revisão. Seis decisões e duas variações; cada uma muda a esteira.',
  caso: 'Caso da Etapa 16 (pp. 3 e 5): a Coordenação de Atendimento recebe a exportação do sistema de manifestações, com data, canal, assunto e prazo de resposta. A amostra da apostila tem os protocolos 1001 a 1004, com canal, assunto, satisfação e dias_resposta. Os demais números (4, 6, 6, 12; mínimo 10 e máximo 50; Atendimento e Visitação em jan e fev; acessos ao portal) são os exemplos da própria apostila, nas páginas citadas em cada decisão.',
  base: 'Base: Etapa 16 (Legislativo Facilitado, Câmara 2026), capítulo 7, pp. 3–14, com as páginas em cada resposta. A esteira é uma analogia didática; os dados são os da apostila.',
  practice: Object.freeze({
    nodeId: TI71_NODE_ID, title: 'Esteira do painel de manifestações', mecanica: 'simular', nos: ['0.0', '0.2.2', '0.3', '0.4', '0.7', '0.6'],
    resumo: 'Cada degrau tem seu nome; cada coluna recebe o tipo pelo que faz; a base fica sem duplicata; o resumo separa posição de dispersão; cada transformação tem sua operação; só o número com objetivo e meta vira indicador.',
  }),
});

function textoDoNo(no) { return [no.t, no.prime ?? '', ...(no.chaves ?? []).map(c => typeof c === 'string' ? c : c.texto ?? '')].join(' '); }

// A prática só é recomendada se o mapa salvo do TI 7.1 sustenta cada etapa:
// os nós existem e trazem os trechos citados pela etapa.
export function recommendTi71Practice(activity, chaves = ti71Chaves) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== topicId || activity.subjectId !== subjectId) {
    return { status: 'review', reason: 'Prática visual não vinculada ao TI 7.1.' };
  }
  if (practice.nodeId !== activity.nodeId || chaves?.topico !== topicId) {
    return { status: 'review', reason: 'Confira o Tópico no mapa do TI 7.1.' };
  }
  for (const [n, step] of Object.entries(STEPS)) {
    const nos = step.nos.map(id => chaves.nos?.[id]);
    if (nos.some(no => !no)) return { status: 'review', reason: 'Nó da etapa ' + n + ' ausente no mapa do TI 7.1.' };
    const texto = nos.map(textoDoNo).join(' ');
    const faltam = step.apoio.filter(trecho => !texto.includes(trecho));
    if (faltam.length) return { status: 'review', reason: 'Etapa ' + n + ' cita o que o mapa não traz: ' + faltam.join(', ') + '.' };
  }
  const nos = practice.nos.map(id => chaves.nos[id]).filter(Boolean);
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: REFERENCIA + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do TI 7.1. O mapa salvo não foi alterado.',
    orientation: { nucleus: TI71.centro, topic: nos.map(no => no.t).join(' · ') },
  };
}

// Atividade no formato que o gate curado recebe (mesmo contrato das práticas RF 1.5 a 4.1).
export function ti71Activities() {
  const practice = TI71.practice;
  return [{
    subjectId, topicId, nodeId: practice.nodeId,
    modelId: 'revisao:' + topicId + ':' + practice.nodeId,
    label: practice.title,
    revision: {
      kit: { titulo: TI71.rotulo, materia: subjectId, topico: topicId },
      lesson: { titulo: practice.title, referencia: REFERENCIA + practice.title, explicacao: practice.resumo },
      anatomyPractice: practice,
    },
    items: [],
  }];
}
