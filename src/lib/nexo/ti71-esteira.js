// NEXO do TI 7.1 (Fundamentos de dados): esteira do painel de manifestações.
// Origem: pedido de NEXO ao Fable da API (10/12/2026). O HTML colado chegou cortado, então a prática foi
// montada no padrão do NEXO do RF 4.1, com o conteúdo conferido no material: Legislativo Facilitado,
// R05 Revisão Final de TI e Dados, Bloco 10 (páginas do PDF), e itens do banco da Etapa 16 · 7.1.6 (junções).
// Caso, nomes e números do painel são modelo (fictícios). A figura sai com classes (cores do DS no CSS).
// Função pura: sem interface e sem efeitos colaterais.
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
const ST = { tabela: [12, 92, 148, 200], escala: [170, 92, 148, 200], juncao: [328, 92, 148, 200], painel: [486, 92, 142, 200], fluxo: [12, 10, 616, 66] };
const BADGES = [[1, 'tabela'], [2, 'escala'], [3, 'juncao'], [4, 'painel'], [5, 'fluxo']];

function frame(k, titulo) {
  const [x, y, w, h] = ST[k];
  return rc(x, y, w, h, 't71-card') + tx(x + 30, y + 19, titulo, 't71-head');
}

const CHIPS = {
  tipos: ['NOM', 'NOM', 'ORD', 'DISC'],
  numero: ['QUANT', 'NOM', 'ORD', 'QUANT'],
  continua: ['NOM', 'NOM', 'ORD', 'CONT'],
  satnom: ['NOM', 'NOM', 'NOM', 'DISC'],
};
const CONSEQ = {
  tipos: ['conta só com dias_resposta', 'satisfação em ordem'],
  numero: ['oferece “média do protocolo”', 'código tratado como medida'],
  continua: ['dias_resposta como medida', 'contagem lida como medição'],
  satnom: ['satisfação sem ordem', 'perde “pelo menos satisfeito”'],
};
function gTabela(m) {
  const [x, y, w] = ST.tabela;
  let s = frame('tabela', 'Tabela');
  const nomes = ['protocolo', 'canal', 'satisfação', 'dias_resposta'];
  const chips = CHIPS[m.types] ?? ['?', '?', '?', '?'];
  nomes.forEach((nome, i) => {
    const ry = y + 34 + i * 30;
    s += rc(x + 8, ry, w - 16, 24, 't71-row') + tx(x + 14, ry + 16, nome, 't71-sm');
    s += rc(x + w - 58, ry + 4, 44, 16, chips[i] === '?' ? 't71-chip is-empty' : 't71-chip') + tx(x + w - 36, ry + 15, chips[i], 't71-chip-tx');
  });
  const c = CONSEQ[m.types] ?? ['aguardando etiquetas', ''];
  s += tx(x + 10, y + 174, c[0], 't71-note') + tx(x + 10, y + 188, c[1], 't71-note');
  return s;
}

function gEscala(m) {
  const [x, y, w] = ST.escala;
  let s = frame('escala', 'Escala');
  const a = x + 18, b = x + w - 18, ay = y + 84;
  if (m.scale === 'disc') {
    const fw = (b - a) / 3;
    ['até 10', '11 a 20', '21 ou +'].forEach((t, i) => { s += rc(a + i * fw, ay - 14, fw - 4, 28, 't71-band') + tx(a + i * fw + (fw - 4) / 2, ay + 4, t, 't71-chip-tx'); });
    s += tx(x + 10, y + 140, 'discretização: faixas', 't71-sm') + tx(x + 10, y + 156, 'a escala 0–1 sumiu', 't71-note');
    return s;
  }
  s += ln(a, ay, b, ay, 't71-axis');
  if (m.scale === 'minmax') {
    s += ln(a, ay - 6, a, ay + 6, 't71-axis') + ln(b, ay - 6, b, ay + 6, 't71-axis');
    s += tx(a, ay + 20, '0', 't71-mid') + tx(b, ay + 20, '1', 't71-mid') + dot((a + b) / 2, ay) + tx((a + b) / 2, ay - 10, '0,5', 't71-mid');
    s += tx(x + 10, y + 140, 'mín–máx', 't71-sm') + tx(x + 10, y + 156, '(30 − 10) ÷ (50 − 10)', 't71-note') + tx(x + 10, y + 170, 'sempre entre 0 e 1', 't71-note');
  } else if (m.scale === 'z') {
    const c = (a + b) / 2;
    s += ln(c, ay - 6, c, ay + 6, 't71-axis') + tx(c, ay + 20, '0', 't71-mid') + tx(a, ay + 20, '−', 't71-mid') + tx(b, ay + 20, '+', 't71-mid');
    s += dot(c + (b - c) * 0.6, ay) + tx(c + (b - c) * 0.6, ay - 10, 'z', 't71-mid');
    s += tx(x + 10, y + 140, 'escore z', 't71-sm') + tx(x + 10, y + 156, '(x − média) ÷ desvio-padrão', 't71-note') + tx(x + 10, y + 170, 'centra em 0; não fixa 0 e 1', 't71-note');
  } else {
    s += tx(x + 10, y + 140, 'aguardando a escala', 't71-note');
  }
  return s;
}

function gJuncao(m) {
  const [x, y, w] = ST.juncao;
  let s = frame('juncao', 'Junção');
  const lx = x + 10, rx = x + w - 62, cw = 52, top = y + 32;
  const esq = [['M1', 'A1'], ['M2', 'A2'], ['M3', 'A1'], ['M4', 'A9']];
  const dir = ['A1', 'A2', 'A3'];
  s += tx(lx, top - 2, 'manifest.', 't71-note') + tx(rx, top - 2, 'assuntos', 't71-note');
  esq.forEach(([id, cod], i) => {
    const ry = top + 4 + i * 20;
    const sai = m.join === 'inner' && cod === 'A9';
    s += '<g' + (sai ? ' class="t71-ghost"' : '') + '>' + rc(lx, ry, cw, 16, 't71-row') + tx(lx + 4, ry + 12, id + ' ' + cod, 't71-note') + '</g>';
    const alvo = dir.indexOf(cod);
    if (m.join && alvo >= 0) s += ln(lx + cw, ry + 8, rx, top + 4 + alvo * 20 + 8, 't71-link');
  });
  dir.forEach((cod, i) => { const ry = top + 4 + i * 20; s += rc(rx, ry, cw, 16, 't71-row') + tx(rx + 4, ry + 12, cod, 't71-note'); });
  const ry0 = y + 126;
  if (m.join === 'left') {
    s += tx(x + 10, ry0, 'externa à esquerda', 't71-sm');
    s += tx(x + 10, ry0 + 16, '4 linhas; M4 fica', 't71-note');
    s += rc(x + 10, ry0 + 24, 52, 16, 't71-row') + tx(x + 14, ry0 + 36, 'M4 A9', 't71-note') + rc(x + 66, ry0 + 24, 70, 16, 't71-empty') + tx(x + 70, ry0 + 36, 'assunto vazio', 't71-note');
  } else if (m.join === 'inner') {
    s += tx(x + 10, ry0, 'interna', 't71-sm') + tx(x + 10, ry0 + 16, '3 linhas; M4 saiu', 't71-note') + tx(x + 10, ry0 + 30, 'do painel', 't71-note');
  } else {
    s += tx(x + 10, ry0, 'aguardando a junção', 't71-note');
  }
  return s;
}

const TAGS = {
  hier: ['métrica', 'indicador · KPI'], sinon: ['indicador', 'indicador · KPI'],
  kpitudo: ['KPI', 'KPI'], inverte: ['indicador', 'métrica'],
};
const STAR = { hier: [false, true], sinon: [false, true], kpitudo: [true, true], inverte: [false, false] };
function gPainel(m) {
  const [x, y, w] = ST.painel;
  let s = frame('painel', 'Painel');
  const tiles = [['nº de manifestações', 'no mês'], ['% respondidas em', 'até 20 dias × meta']];
  const tags = TAGS[m.panel] ?? ['?', '?'];
  const star = STAR[m.panel] ?? [false, false];
  tiles.forEach(([l1, l2], i) => {
    const ty = y + 32 + i * 76;
    s += rc(x + 8, ty, w - 16, 44, 't71-row') + tx(x + 14, ty + 18, l1, 't71-sm') + tx(x + 14, ty + 33, l2, 't71-sm');
    s += rc(x + 8, ty + 48, w - 16, 18, tags[i] === '?' ? 't71-chip is-empty' : 't71-chip') + tx(x + w / 2, ty + 61, tags[i], 't71-chip-tx');
    if (star[i]) s += '<polygon points="' + starPts(x + w - 20, ty + 12, 7) + '" class="t71-star"/>';
  });
  return s;
}
function starPts(cx, cy, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    p.push((Math.round((cx + rr * Math.cos(a)) * 10) / 10) + ',' + (Math.round((cy + rr * Math.sin(a)) * 10) / 10));
  }
  return p.join(' ');
}

const NOME_FLUXO = { elt: 'você chamou de: ELT', volume: 'você chamou de: ELT, pelo volume', etl: 'você chamou de: ETL' };
function gFluxo(m) {
  const [x, y] = ST.fluxo;
  let s = rc(x, y, 616, 66, 't71-card') + tx(x + 30, y + 19, 'Ordem da esteira', 't71-head');
  const etapas = m.flow === 'elt' ? ['Extrair', 'Carregar', 'Transformar'] : ['Extrair', 'Transformar', 'Carregar'];
  const sub = m.flow === 'elt' ? ['das fontes', 'dados brutos no destino', 'dentro do destino'] : ['das fontes', 'na área intermediária', 'no destino'];
  if (m.flow === 'elt') s += rc(x + 228, y + 26, 380, 36, 't71-dest') + tx(x + 586, y + 22, 'destino', 't71-note');
  etapas.forEach((t, i) => {
    const bx = x + 40 + i * 196;
    s += rc(bx, y + 30, 150, 28, 't71-row') + tx(bx + 8, y + 43, t, 't71-sm') + tx(bx + 8, y + 54, sub[i], 't71-note');
    if (i < 2) s += ln(bx + 152, y + 44, bx + 194, y + 44, 't71-arrow');
  });
  s += tx(x + 170, y + 19, m.vari ? (NOME_FLUXO[m.v] ?? 'que nome tem agora?') : 'ETL', 't71-note');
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

export function scene(m, chg = {}) {
  const g = (k, inner) => '<g class="t71-part' + (chg[k] ? ' is-pop' : '') + '" data-part="' + k + '">' + inner + '</g>';
  let s = ln(8, 304, 632, 304, 't71-belt');
  for (let i = 0; i < 13; i++) s += dot(20 + i * 50, 310, 5, 't71-roller');
  s += g('fluxo', gFluxo(m)) + g('tabela', gTabela(m)) + g('escala', gEscala(m)) + g('juncao', gJuncao(m)) + g('painel', gPainel(m));
  if (m.active) s += ring(m.active);
  for (const [n, k] of BADGES) s += badge(n, k, k === m.active);
  return s;
}

// SVG completo, com título e descrição gerados do mesmo estado da figura.
export function figureSvg(m, chg = {}, idBase = 'ti71') {
  const descricao = partsText(m).map(p => p.n + '. ' + p.name + ': ' + p.state).join('. ') + '.';
  return '<svg viewBox="0 0 640 320" class="t71-svg" data-cena="' + TI71_CENA + '" role="img" aria-labelledby="' + idBase + '-t ' + idBase + '-d">' +
    '<title id="' + idBase + '-t">Esteira do painel de manifestações, com cinco estações numeradas</title>' +
    '<desc id="' + idBase + '-d">' + escapar(descricao) + '</desc>' + scene(m, chg) + '</svg>';
}

// ---------- estado único: decisões -> modelo -> figura e indicador ----------
export function initialState() {
  return { step: 1, max: 1, d1: null, d2: null, d3: null, v: null, hints: { 1: 0, 2: 0, 3: 0, 5: 0 } };
}

export function activePart(s) {
  if (s.step === 1) return 'tabela';
  if (s.step === 2) return (s.d2 === 'minmax-left' || s.d2 === 'minmax-inner') ? 'juncao' : 'escala';
  if (s.step === 3) return 'painel';
  if (s.step === 5) return 'fluxo';
  return null;
}

const ESCALA = { 'minmax-left': 'minmax', 'minmax-inner': 'minmax', 'z-left': 'z', 'disc-inner': 'disc' };
const JUNCAO = { 'minmax-left': 'left', 'z-left': 'left', 'minmax-inner': 'inner', 'disc-inner': 'inner' };

export function model(s) {
  const vari = s.step === 5;
  return {
    vari, v: s.v, types: s.d1, scale: ESCALA[s.d2] ?? null, join: JUNCAO[s.d2] ?? null, panel: s.d3,
    flow: vari ? 'elt' : 'etl', active: activePart(s),
  };
}

// Assinatura de cada estação: a que muda de estado ganha a animação de entrada.
export function sigs(m) {
  return { tabela: String(m.types), escala: String(m.scale), juncao: String(m.join), painel: String(m.panel), fluxo: [m.flow, m.v].join() };
}

export function changedParts(previous, current) {
  if (!previous) return {};
  return Object.fromEntries(Object.keys(current).filter(k => previous[k] !== current[k]).map(k => [k, true]));
}

export function partsText(m) {
  const tabela = {
    tipos: 'protocolo e canal nominais, satisfação ordinal, dias_resposta quantitativa discreta; o painel só faz contas com dias_resposta',
    numero: 'protocolo e dias_resposta etiquetados como quantitativos; o painel passa a oferecer a média do protocolo',
    continua: 'qualitativas etiquetadas certo; dias_resposta etiquetada como medida contínua',
    satnom: 'satisfação etiquetada sem ordem; o painel não consegue dizer quantas respostas foram “pelo menos satisfeito”',
  }[m.types] ?? 'colunas sem etiqueta de tipo';
  const escala = {
    minmax: 'mín–máx: os tempos vão para o intervalo de 0 a 1; com mínimo 10 e máximo 50, 30 dias vira 0,5',
    z: 'escore z: os tempos ficam centrados em 0, sem limite fixo em 0 e 1',
    disc: 'discretização: os tempos viram faixas, e a comparação na escala de 0 a 1 some',
  }[m.scale] ?? 'aguardando a escala';
  const juncao = {
    left: 'junção externa à esquerda: as 4 manifestações ficam; a que não tem assunto cadastrado fica com o nome do assunto vazio',
    inner: 'junção interna: só 3 manifestações ficam; a que não tem assunto cadastrado sai do painel',
  }[m.join] ?? 'tabelas lado a lado, ainda sem ligação';
  const painel = {
    hier: 'contagem chamada de métrica; percentual no prazo com meta chamado de indicador, eleito KPI',
    sinon: 'os dois números chamados de indicador; o eleito vira KPI',
    kpitudo: 'os dois números marcados como KPI',
    inverte: 'contagem chamada de indicador e percentual com meta chamado de métrica',
  }[m.panel] ?? 'números ainda sem nome';
  const fluxo = m.vari
    ? 'extrai, carrega os dados brutos e só então transforma, dentro do destino' + (NOME_FLUXO[m.v] ? '; ' + NOME_FLUXO[m.v] : '')
    : 'extrai, transforma numa área intermediária e só então carrega (ETL)';
  return [
    { n: 1, key: 'tabela', name: 'Tabela de manifestações', state: tabela }, { n: 2, key: 'escala', name: 'Estação de escala', state: escala },
    { n: 3, key: 'juncao', name: 'Estação de junção', state: juncao }, { n: 4, key: 'painel', name: 'Painel do topo', state: painel },
    { n: 5, key: 'fluxo', name: 'Ordem da esteira', state: fluxo },
  ];
}

// ---------- conteúdo ----------
export const VERDICTS = Object.freeze({
  ok: { mark: '●', label: 'Sustenta' },
  part: { mark: '◐', label: 'Sustenta em parte' },
  no: { mark: '○', label: 'Não sustenta' },
  cond: { mark: '◆', label: 'Caminho possível, com condições' },
});
const R1 = 'Legislativo Facilitado, R05 Revisão Final de TI e Dados, Bloco 10, pp. 139, 141, 144 e 151 (página do PDF)';
const R2 = 'Legislativo Facilitado, R05, Bloco 10, pp. 140, 142, 143 e 151 (página do PDF) · Junções: Etapa 16 · 7.1.6 (trechos dos itens do banco; página não conferida)';
const R3 = 'Legislativo Facilitado, R05, Bloco 10, p. 142 (página do PDF)';
const RV = 'Legislativo Facilitado, R05, Bloco 10, pp. 140 e 144 (página do PDF)';

// `nos` e `apoio`: os nós do mapa do TI 7.1 que sustentam a decisão e os trechos que precisam constar
// deles (conferidos pelo validador antes de a prática ser recomendada).
export const STEPS = Object.freeze({
  1: {
    key: 'd1', title: 'Que tipo de coluna é cada uma', nos: ['0.2.2.0.0', '0.2.2.0.1', '0.2.2.1.0', '0.2.2.2'],
    apoio: ['Categorias sem ordem entre si', 'Categorias com ordem natural', 'resultado de contagem', 'Protocolo, CEP e matrícula'],
    prompt: 'A tabela chega à esteira com quatro colunas: protocolo (número da manifestação), canal (formulário, telefone, presencial), satisfação (insatisfeito, satisfeito, muito satisfeito) e dias_resposta (quantos dias levou a resposta). Antes de qualquer conta, a esteira etiqueta cada coluna. Qual etiquetagem sustenta o painel?',
    hints: ['Pergunte a cada coluna: faz sentido somar ou tirar média dela?',
      'Protocolo é número, mas identifica ou mede? E dias_resposta: você conta ou mede? (R05, pp. 141 e 144)'],
    opts: [
      { id: 'tipos', t: 'Protocolo e canal nominais; satisfação ordinal; dias_resposta discreta', w: 'Protocolo é um código; canal não tem ordem; satisfação tem ordem natural; dias_resposta é contagem.', v: 'ok',
        bench: 'as quatro etiquetas encaixam; o painel só oferece contas com dias_resposta e lê a satisfação em ordem.',
        fb: 'Você olhou para o que cada coluna faz, não para a aparência dela. Código numérico, como protocolo, CEP ou matrícula, é variável qualitativa nominal: identifica, não mede (R05, pp. 144 e 151). Canal é nominal, categorias sem ordem; satisfação é ordinal, categorias com ordem natural (p. 141). E dias_resposta é quantitativa discreta: valores contáveis, em geral inteiros (p. 141).', refs: R1 },
      { id: 'numero', t: 'Protocolo e dias_resposta quantitativos; canal nominal; satisfação ordinal', w: 'O que vem escrito em número é quantitativo; o resto é categoria.', v: 'no',
        bench: 'o protocolo ganha etiqueta de número e o painel passa a oferecer a “média do protocolo”, uma conta sem sentido.',
        fb: 'O raciocínio usa a forma do dado como critério. Protocolo é escrito com algarismos, mas funciona como código: identifica a manifestação, não mede nada. Por isso é qualitativa nominal, e somá-lo ou tirar média dele não faz sentido (R05, p. 144: “Código numérico (protocolo, CEP, matrícula) é variável qualitativa nominal”; p. 151). Dias_resposta, sim, é quantitativa.', refs: R1 },
      { id: 'continua', t: 'Protocolo e canal nominais; satisfação ordinal; dias_resposta contínua', w: 'Tempo é medida, então dias_resposta é contínua.', v: 'part',
        bench: 'as qualitativas encaixam, mas dias_resposta recebe a etiqueta de medida contínua.',
        fb: 'As três qualitativas estão certas. O deslize é em dias_resposta: no material, ela é quantitativa discreta, porque é contagem de dias, com valores contáveis, em geral inteiros (R05, p. 141). Contínua é o resultado de uma medição, como a duração de um discurso em minutos e segundos (p. 141; p. 151, gabarito 531).', refs: R1 },
      { id: 'satnom', t: 'Protocolo, canal e satisfação nominais; dias_resposta discreta', w: 'Satisfação são palavras, não números, então é nominal como o canal.', v: 'no',
        bench: 'a satisfação perde a ordem: o painel não consegue mais dizer quantas respostas foram “pelo menos satisfeito”.',
        fb: 'Ser palavra não decide o tipo; o que decide é haver ordem. Insatisfeito, satisfeito e muito satisfeito seguem uma sequência natural, então satisfação é qualitativa ordinal. Canal não tem ordem entre formulário, telefone e presencial, por isso é nominal (R05, p. 141).', refs: R1 },
    ],
  },
  2: {
    key: 'd2', title: 'Escala e junção', nos: ['0.7.1.0', '0.7.1.1', '0.7.2.2', '0.7.3.2.0', '0.7.3.2.1'],
    apoio: ['(x − mín)', 'Centra na média e divide pelo desvio-padrão', 'faixas ou categorias', 'com correspondência nas duas tabelas', 'campos da direita ficam vazios'],
    prompt: 'Dois pedidos chegam à esteira. Primeiro: pôr os tempos de resposta numa escala de 0 a 1 para comparar unidades. Segundo: mostrar cada manifestação com o nome do assunto, puxado da tabela de assuntos pelo código, sem perder a manifestação cujo código ainda não está cadastrado (M4, código A9). Qual montagem atende aos dois?',
    hints: ['Separe os dois pedidos: um mexe na escala dos valores, o outro no formato da tabela.',
      'Qual fórmula entrega sempre um valor entre 0 e 1? (R05, p. 142)',
      'Qual junção mantém todas as linhas da tabela da esquerda, mesmo sem par na da direita? (Etapa 16 · 7.1.6)'],
    opts: [
      { id: 'minmax-left', t: 'Mín–máx e junção externa à esquerda', w: '(x − mín) ÷ (máx − mín) leva os tempos ao intervalo de 0 a 1; a junção à esquerda mantém todas as manifestações.', v: 'ok',
        bench: 'a escala vai de 0 a 1 (30 dias vira 0,5) e as quatro manifestações seguem; a M4 fica com o nome do assunto vazio.',
        fb: 'Você casou cada pedido com a operação certa. A normalização mín–máx leva os valores a [0, 1] por (x − mín) ÷ (máx − mín): com mínimo 10 e máximo 50, 30 dias vira (30 − 10) ÷ (50 − 10) = 0,5 (R05, pp. 142 e 151). E na junção externa à esquerda ficam todos os registros da tabela da esquerda; sem correspondência, os campos da direita ficam vazios (Etapa 16 · 7.1.6).', refs: R2 },
      { id: 'z-left', t: 'Escore z e junção externa à esquerda', w: 'Padronizar pela média e pelo desvio-padrão também é normalizar, e a junção à esquerda mantém todas.', v: 'part',
        bench: 'a junção mantém as quatro manifestações, mas a escala fica centrada em 0, sem os limites 0 e 1 pedidos.',
        fb: 'A junção está certa. A escala, não: o escore z centra na média e divide pelo desvio-padrão, z = (x − média) ÷ desvio-padrão, e deixa os dados com média 0 e desvio-padrão 1, sem prender os valores entre 0 e 1 (R05, p. 142). Há quem chame as duas coisas de normalização, mas o intervalo [0, 1] é o da mín–máx.', refs: R2 },
      { id: 'minmax-inner', t: 'Mín–máx e junção interna', w: 'A escala de 0 a 1 pela mín–máx; a junção interna liga cada manifestação ao assunto.', v: 'part',
        bench: 'a escala vai de 0 a 1, mas a M4, sem assunto cadastrado, some do painel.',
        fb: 'A escala está certa: mín–máx leva a [0, 1] (R05, p. 142). A junção é que contraria o pedido: numa junção interna só ficam os registros com correspondência nas duas tabelas, então a manifestação de código ainda não cadastrado sai do resultado (Etapa 16 · 7.1.6).', refs: R2 },
      { id: 'disc-inner', t: 'Discretização e junção interna', w: 'Agrupar os tempos em faixas resolve a comparação; a junção interna liga os assuntos.', v: 'no',
        bench: 'os tempos viram três faixas e a escala de 0 a 1 some; a M4 sai do painel.',
        fb: 'São duas trocas de operações vizinhas. Discretização converte valores contínuos em faixas ou categorias, como idades em faixas etárias (R05, pp. 140 e 143); não põe valores numa escala de 0 a 1, que é a normalização mín–máx (p. 142). E a junção interna deixa só os registros com correspondência nas duas tabelas, o que derruba a M4 (Etapa 16 · 7.1.6).', refs: R2 },
    ],
  },
  3: {
    key: 'd3', title: 'Métrica, indicador ou KPI', nos: ['0.6.0.0', '0.6.0.1', '0.6.0.2'],
    apoio: ['Número de acessos ao portal', 'Métrica associada a um objetivo', 'indicador escolhido como crítico'],
    prompt: 'No topo do painel ficam dois números: o número de manifestações no mês e o percentual respondido em até 20 dias, comparado à meta da Ouvidoria. A Diretoria escolheu o segundo como a principal medida do objetivo de atender no prazo. Como se chama cada um?',
    hints: ['O que separa um número qualquer de um número com objetivo e referência?',
      'Compare “número de acessos ao portal” com “variação mensal de acessos em relação à meta” (R05, p. 142).'],
    opts: [
      { id: 'hier', t: 'Contagem é métrica; percentual com meta é indicador, e o eleito é KPI', w: 'Métrica é medida; indicador é métrica ligada a objetivo e referência; KPI é o indicador eleito como essencial.', v: 'ok',
        bench: 'o primeiro bloco recebe “métrica”; o segundo, “indicador”, com a estrela de KPI.',
        fb: 'Você seguiu a leitura mais difundida: toda métrica é uma medida; indicador é a métrica associada a um objetivo e a uma referência, meta ou série histórica; KPI é o indicador eleito como essencial. Todo KPI é indicador, nem todo indicador é KPI. É o mesmo desenho do exemplo do material: número de acessos ao portal é métrica; variação mensal em relação à meta é indicador; escolhida como principal medida, vira KPI (R05, p. 142).', refs: R3 },
      { id: 'sinon', t: 'Os dois são indicadores, e o eleito é KPI', w: 'Métrica e indicador são a mesma coisa; o que muda é a escolha da Diretoria.', v: 'part',
        bench: 'os dois blocos recebem “indicador”; a estrela de KPI fica no eleito.',
        fb: 'Há base para isso: alguns autores usam “métrica” e “indicador” como sinônimos (R05, p. 142). Mas a leitura mais difundida, a que a banca costuma cobrar, separa os dois: a contagem sem objetivo nem referência é métrica; o percentual comparado à meta é indicador. A parte do KPI está certa.', refs: R3 },
      { id: 'kpitudo', t: 'Os dois são KPIs', w: 'Os dois números estão no painel da Diretoria, então ambos são indicadores-chave.', v: 'no',
        bench: 'os dois blocos ganham a estrela de KPI, e a escolha da Diretoria deixa de aparecer.',
        fb: 'Estar no painel não faz de um número um KPI. KPI é o indicador eleito como essencial para um objetivo; a contagem do mês nem chega a ser indicador, porque não tem objetivo nem referência. Todo KPI é indicador, nem todo indicador é KPI (R05, p. 142).', refs: R3 },
      { id: 'inverte', t: 'Contagem é indicador; percentual com meta é métrica', w: 'A contagem indica o volume de trabalho; o percentual é só uma medida derivada.', v: 'no',
        bench: 'as etiquetas trocam de lugar: a contagem vira “indicador” e o percentual com meta vira “métrica”.',
        fb: 'A hierarquia ficou de cabeça para baixo. O que transforma uma métrica em indicador é o vínculo com um objetivo e uma referência, meta ou série histórica. O percentual comparado à meta tem esse vínculo; a contagem do mês, não (R05, p. 142).', refs: R3 },
    ],
  },
  5: {
    key: 'v', title: 'A esteira muda de ordem', nos: ['0.7.4', '0.7.4.0', '0.7.4.1'],
    apoio: ['na ordem e no local da transformação', 'não no volume de dados', 'carrega os dados brutos primeiro'],
    prompt: 'A equipe refaz a esteira: em vez de transformar numa área intermediária e só depois carregar, agora carrega os dados brutos no repositório e faz as transformações lá dentro. O que mudou?',
    hints: ['Olhe onde a estação de transformação ficou na peça 5: antes ou depois de carregar?',
      'A banca costuma trocar ordem por volume. O que o material diz ser a diferença? (R05, pp. 140 e 144)'],
    opts: [
      { id: 'elt', t: 'Virou ELT', w: 'Carrega primeiro e transforma no destino: mudaram a ordem e o local da transformação.', v: 'ok',
        bench: 'a estação de transformação passa para dentro do destino, depois da carga.',
        fb: 'No ETL, os dados são extraídos, transformados antes e carregados no destino; no ELT, são extraídos, carregados e transformados depois, no próprio destino. A diferença é a ordem e o local da transformação, não o volume (R05, pp. 140 e 144).', refs: RV },
      { id: 'volume', t: 'Virou ELT porque o volume cresceu', w: 'Carregar antes de transformar é o que se faz quando há dados demais; é o volume que define o ELT.', v: 'no',
        bench: 'a estação de transformação passa para dentro do destino, mas o nome vem com o motivo errado.',
        fb: 'O nome está certo, o critério não. O material marca isso como pegadinha: “ETL × ELT: a diferença é a ordem e o local da transformação, não o volume de dados” (R05, p. 144). Uma esteira pequena que carrega antes e transforma no destino também é ELT.', refs: RV },
      { id: 'etl', t: 'Continua ETL', w: 'As três etapas são as mesmas: extrair, transformar e carregar.', v: 'no',
        bench: 'a esteira mostra a transformação depois da carga, mas segue com o nome antigo.',
        fb: 'As etapas são as mesmas três, e é por isso que a banca gosta da troca. O que define ETL é transformar antes de carregar; quando os dados brutos são carregados primeiro e transformados no destino, é ELT (R05, p. 140).', refs: RV },
    ],
  },
});

export const STEP_NAMES = Object.freeze(['1 · Tipos', '2 · Escala e junção', '3 · Painel', 'Leitura', 'Variação']);

export function optionOf(step, id) { return STEPS[step]?.opts.find(o => o.id === id) ?? null; }

// Ligações entre decisões: o que a decisão anterior traz para a atual.
export function carry(s, n) {
  const a = [];
  if (n === 2 && s.d1 === 'numero') a.push('Da decisão 1: com o protocolo etiquetado como número, a esteira aceitaria levar um código para a escala de 0 a 1, o que não tem sentido.');
  if (n === 2 && s.d1 === 'continua') a.push('Da decisão 1: dias_resposta ficou etiquetada como contínua. A escala funciona do mesmo jeito, mas a etiqueta segue errada no painel.');
  if (n === 3 && (s.d2 === 'minmax-inner' || s.d2 === 'disc-inner')) a.push('Da decisão 2: a junção interna tirou do painel a manifestação sem assunto cadastrado. Os números do topo contam menos do que chegou.');
  return a.join(' ');
}

export function extra(s, n, id) {
  const a = [];
  if (n === 2 && id === 'minmax-left' && s.d1 === 'numero') a.push('No seu caminho, porém, o protocolo continua etiquetado como número (peça 1): o painel ainda ofereceria a média do protocolo.');
  if (n === 3 && id === 'hier' && (s.d2 === 'minmax-inner' || s.d2 === 'disc-inner')) a.push('Os nomes estão certos, mas o indicador conta só as manifestações que sobraram da junção interna da decisão 2.');
  return a.join(' ');
}

export function synthesis(s) {
  const all = s.d1 === 'tipos' && s.d2 === 'minmax-left' && s.d3 === 'hier';
  return {
    all,
    text: all
      ? 'As três estações contam a mesma história: cada coluna recebe o tipo pelo que faz, a escala e a junção atendem ao pedido sem perder linha, e só o número com objetivo e meta vira indicador.'
      : 'Há estações fora do lugar. Use as etapas acima para voltar a uma decisão e ver a esteira mudar; as decisões se afetam entre si.',
  };
}

// ---------- transições (cada uma devolve um estado novo) ----------
export function goTo(s, n) {
  const step = Math.min(5, Math.max(1, n));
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

export const TI71 = Object.freeze({
  topicId, subjectId, rotulo: 'TI 7.1', chaves: ti71Chaves,
  centro: 'Fundamentos de dados: tipos, transformação e indicadores',
  titulo: 'Esteira do painel de manifestações',
  subtitulo: 'NEXO · TI 7.1 · Fundamentos de dados · Revisão. Três decisões; cada uma muda a esteira.',
  caso: 'A Ouvidoria (modelo, fictícia) monta um painel mensal das manifestações que recebe. A tabela tem uma linha por manifestação, com protocolo, canal, código do assunto, satisfação e dias_resposta. Uma segunda tabela traz o nome de cada assunto pelo código. Nomes, códigos e números do caso são modelo.',
  base: 'Base: Legislativo Facilitado, R05 Revisão Final de TI e Dados, Bloco 10, pp. 139–151 (páginas do PDF) · junções: trechos dos itens da Etapa 16 · 7.1.6 no banco (página não conferida). Caso, tabelas e números são fictícios; a esteira é uma analogia didática.',
  practice: Object.freeze({
    nodeId: TI71_NODE_ID, title: 'Esteira do painel de manifestações', mecanica: 'simular', nos: ['0.2.2', '0.7.1', '0.7.3.2', '0.6.0'],
    resumo: 'Cada coluna recebe o tipo pelo que faz; a escala e a junção atendem ao pedido sem perder linha; só o número com objetivo e meta vira indicador.',
  }),
});

function textoDoNo(no) { return [no.t, no.prime ?? '', ...(no.chaves ?? [])].join(' '); }

// A prática só é recomendada se o mapa salvo do TI 7.1 sustenta cada decisão:
// os nós existem e trazem os trechos citados pela decisão.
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
    if (nos.some(no => !no)) return { status: 'review', reason: 'Nó da decisão ' + n + ' ausente no mapa do TI 7.1.' };
    const texto = nos.map(textoDoNo).join(' ');
    const faltam = step.apoio.filter(trecho => !texto.includes(trecho));
    if (faltam.length) return { status: 'review', reason: 'Decisão ' + n + ' cita o que o mapa não traz: ' + faltam.join(', ') + '.' };
  }
  const nos = practice.nos.map(id => chaves.nos[id]).filter(Boolean);
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: 'R05 Bloco 10 p. 139-151 · ' + practice.title,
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
      lesson: { titulo: practice.title, referencia: 'R05 Bloco 10 p. 139-151 · ' + practice.title, explicacao: practice.resumo },
      anatomyPractice: practice,
    },
    items: [],
  }];
}
