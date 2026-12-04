// Bancada das práticas do TI 1.3 (PowerPoint): um monitor sobre a mesa (kit Anatomy), visto quase
// de frente, com a janela do PowerPoint na tela. Tudo o que a janela mostra sai da mesma resposta
// que a correção usa (modeloDaBancada, do motor): miniaturas, número cortado do slide oculto,
// espaços reservados, tema, Backstage, caixa Salvar como, monitores do público e do orador,
// fita de slides, modos da guia Exibir e a logomarca do Slide Mestre.
// As fichas (letras) pousam no lugar real da janela que o destino representa. Antes de conferir a
// figura é neutra; depois, cada ficha ou parte ganha visto verde ou xis carmesim.
// Funções puras: mesmo modelo e mesma resposta, mesmo SVG.

import { cylinder, figureSvg, fitProjection, sideMatrix, slabOf, solidSvg } from './iso-kit.mjs';
import { modeloDaBancada } from '../kit-practice-engine.js';

export const TI13_CENA = 'powerpoint';
const W = 144;
const H = 90;
const CH = 1.34; // largura média de um caractere por unidade de corpo 2,7

const esc = texto => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = valor => Math.round(valor * 100) / 100;
const R = (x, y, w, h, cls, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" class="${cls}"/>`;
const T = (x, y, texto, { cls = '', size = 2.7, anchor = 'start' } = {}) => `<text x="${n(x)}" y="${n(y)}" class="${('pp-t ' + cls).trim()}" font-size="${size}" text-anchor="${anchor}">${esc(texto)}</text>`;
const P = (dd, cls) => `<path d="${dd}" class="${cls}"/>`;
const C = (cx, cy, r, cls) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" class="${cls}"/>`;
const G = (cls, dentro, extra = '') => `<g class="${cls}"${extra}>${dentro}</g>`;
const larg = (texto, size = 2.7) => String(texto).length * CH * (size / 2.7);

// ---------- Monitor (peças sólidas do kit Anatomy) ----------

function monitor(width, height) {
  const moldura = 2.4;
  const zTela = 11;
  const meia = W / 2 + moldura;
  const topo = zTela + H + moldura * 2;
  const cantos = [];
  for (const x of [-meia - 5, meia + 5]) for (const y of [-11, 13]) cantos.push([x, y, 0]);
  for (const x of [-meia, meia]) for (const y of [-4, 0]) cantos.push([x, y, topo]);
  const p = fitProjection(cantos, width, height, { pad: 6, azimuth: 82, elevation: 14 });
  const solido = (plano, z, altura, tom, bisel = 0.3) => solidSvg(slabOf(plano, z, altura, p, 8, bisel), { tone: tom, crease: 'faint' });
  const pecas = solido({ x: -meia - 5, y: -11, w: meia * 2 + 10, d: 24, r: 3 }, 0, 2, 'lo', 0.5)
    + solido({ x: -22, y: -9, w: 44, d: 14, r: 3 }, 2, 1.4, 'mid')
    + solidSvg(cylinder(0, -3.4, 3.2, 3.4, zTela - 3.4 + 5, p, 24, 0.2), { tone: 'mid', crease: 'faint' })
    + solido({ x: -meia, y: -4, w: meia * 2, d: 4, r: 1.2 }, zTela, H + moldura * 2, 'hi', 0.4);
  const matriz = sideMatrix([-W / 2, 0.02], zTela + moldura + H, p, 'left');
  return { pecas, tela: conteudo => `<g class="pp" data-cena="${TI13_CENA}" transform="${matriz}">${R(0, 0, W, H, 'pp-fundo', 0.8)}${conteudo}</g>` };
}

// ---------- Peças da janela ----------

const GUIAS = [
  ['arquivo', 'Arquivo'], ['inicio', 'Página Inicial'], ['inserir', 'Inserir'], ['design', 'Design'], ['transicoes', 'Transições'],
  ['animacoes', 'Animações'], ['apresentacao', 'Apresentação de Slides'], ['revisao', 'Revisão'], ['exibir', 'Exibir'],
];

// Barra de título (com a Barra de Ferramentas de Acesso Rápido) e a linha de guias.
function cromo({ abertas = [], titulo = 'Apresentação1 - PowerPoint', tituloX = W / 2, semTitulo = false } = {}, zonas) {
  let s = R(0, 0, W, 6, 'pp-titulo', 0.8) + R(0, 3, W, 3, 'pp-titulo');
  // Acesso Rápido: Salvar, Desfazer, Refazer, Iniciar do Começo e a seta de personalizar.
  s += P('M2 1.6h3.2l.8.8v2.4H2ZM2.9 1.6v1.2h1.9V1.6M2.9 4.8V3.6h2.2v1.2', 'pp-glifo')
    + P('M8.4 3.9a1.5 1.5 0 1 1 2.6 1M8.4 3.9V2.4M8.4 3.9h1.5', 'pp-glifo')
    + P('M15.6 3.9a1.5 1.5 0 1 0-2.6 1M15.6 3.9V2.4M15.6 3.9h-1.5', 'pp-glifo')
    + P('M17.6 1.7h3.8v2.6h-3.8ZM19 2.3v1.4l1.2-.7Z', 'pp-glifo')
    + P('M22.9 2.7l.8.9.8-.9', 'pp-glifo');
  zonas.qat = { x: 1, y: 0.5, w: 24.6, h: 5, fx: 26.4, fy: 0.5 };
  if (!semTitulo) s += T(tituloX, 4, titulo, { cls: 'pp-claro', size: 2.6, anchor: 'middle' });
  s += P(`M${W - 5.4} 1.8l2.4 2.4m0-2.4l-2.4 2.4`, 'pp-glifo') + P(`M${W - 11} 3h2.4`, 'pp-glifo');
  s += R(0, 6, W, 6, 'pp-guias');
  let x = 0.8;
  for (const [id, nome] of GUIAS) {
    const w = larg(nome, 2.6) + 2.6;
    const aberta = abertas.includes(id);
    if (id === 'arquivo') s += R(x, 6.6, w, 5.4, 'pp-arquivo', 0.5);
    s += T(x + w / 2, 10.2, nome, { cls: id === 'arquivo' ? 'pp-claro pp-forte' : aberta ? 'pp-neutro pp-claro pp-forte' : 'pp-suave', size: 2.6, anchor: 'middle' });
    if (aberta) s += P(`M${n(x + 1)} 11.6h${n(w - 2)}`, 'pp-sublinha');
    zonas['guia:' + id] = { x, y: 6, w, h: 6, fx: x + w / 2 - 2.6, fy: 12.4 };
    x += w + 0.5;
  }
  return s;
}

const cmd = (id, nome) => ({ id, nome });
const FAIXAS = {
  inicio: [
    { nome: 'Área de Transferência', cols: [[cmd('colar', 'Colar'), cmd('pincel', 'Pincel de Formatação')]] },
    { nome: 'Slides', cols: [[cmd('novo', 'Novo Slide'), cmd('layout', 'Layout'), cmd('redefinir', 'Redefinir')], [cmd('secao', 'Seção')]] },
    { nome: 'Fonte', cols: [[cmd('negrito', 'N'), cmd('italico', 'I'), cmd('sublinhado', 'S')]] },
    { nome: 'Parágrafo', cols: [[cmd('esquerda', 'Esquerda'), cmd('centralizar', 'Centralizar'), cmd('direita', 'Direita')]] },
    { nome: 'Desenho', cols: [[cmd('formas', 'Formas'), cmd('organizar', 'Organizar')]] },
  ],
  design: [
    { nome: 'Temas', cols: [[cmd('temas', 'Temas')]], amostras: 'tema' },
    { nome: 'Variantes', cols: [[cmd('variantes', 'Variantes')]], amostras: 'variante' },
    { nome: 'Personalizar', cols: [[cmd('tamanho', 'Tamanho do Slide'), cmd('fundo', 'Formatar Tela de Fundo')]] },
    { nome: 'Designer', cols: [] },
  ],
  exibir: [
    { nome: 'Modos de Exibição', cols: [[cmd('normal', 'Normal'), cmd('topicos', 'Estrutura de Tópicos'), cmd('classificacao', 'Classificação de Slides')], [cmd('anotacoes', 'Anotações'), cmd('leitura', 'Exibição de Leitura')]] },
    { nome: 'Modos de Exibição Mestres', cols: [[cmd('mestre', 'Slide Mestre'), cmd('folheto', 'Folheto Mestre'), cmd('notasmestras', 'Anotações Mestras')]] },
  ],
};

// Faixa de Opções da guia aberta: grupos com seus comandos. `acesos` vem do estado do modelo;
// `folga` abre lugar para a ficha ao lado dos comandos que são destino.
function faixa(guia, { acesos = [], folga = [] } = {}, zonas) {
  let s = R(0, 12, W, 19, 'pp-faixa') + P(`M0 31h${W}`, 'pp-divisoria');
  zonas.faixa = { x: 0, y: 12, w: W, h: 19, fx: W - 7, fy: 24.6 };
  let x = 2;
  for (const grupo of FAIXAS[guia] ?? []) {
    const x0 = x;
    for (const col of grupo.cols) {
      const curta = col.every(item => item.nome.length === 1);
      const w = Math.max(...col.map(item => (curta ? 5 : larg(item.nome) + 5) + (folga.includes(item.id) ? 5.8 : 0)));
      col.forEach((item, i) => {
        const y = 13.2 + i * 4.4;
        const on = acesos.includes(item.id);
        const texto = curta ? T(x + 2.5, y + 3.2, item.nome, { cls: 'pp-forte', anchor: 'middle' })
          : R(x + 0.6, y + 0.8, 2.6, 2.6, 'pp-icone', 0.5) + T(x + 4.2, y + 3.2, item.nome);
        s += G('pp-cmd' + (on ? ' pp-on' : ''), (on ? R(x, y, w, 4.2, 'pp-realce', 0.8) : '') + texto);
        zonas['cmd:' + item.id] = { x, y, w, h: 4.2, fx: x + w - 5.5, fy: y - 0.4 };
      });
      x += w + 0.6;
    }
    if (grupo.amostras) {
      for (let i = 0; i < 3; i += 1) s += R(x0 + 0.8 + i * 5.4, 18.2, 4.8, 3.2, 'pp-amostra pp-amostra--' + grupo.amostras + (i ? ' pp-amostra--outra' : ''), 0.4);
      x = Math.max(x, x0 + 17.4);
    }
    x = Math.max(x, x0 + larg(grupo.nome, 2.3) + 2);
    s += T((x0 + x) / 2, 29.6, grupo.nome, { cls: 'pp-suave', size: 2.3, anchor: 'middle' });
    zonas['grupo:' + grupo.nome] = { x: x0, y: 12.6, w: x - x0, h: 17.8 };
    s += P(`M${n(x + 0.5)} 13.4v16.4`, 'pp-divisoria');
    x += 1.6;
  }
  return s;
}

// Barra de Status: número do slide e total à esquerda; Anotações, modos de exibição e zoom à direita.
function barraDeStatus(atual, total, zonas, { rotulo = false } = {}) {
  zonas.status = { x: 0, y: 84, w: W, h: 6, fx: 30, fy: 84.4 };
  return R(0, 84, W, 6, 'pp-status')
    + T(2, 88, `Slide ${atual} de ${total}`, { cls: 'pp-claro', size: 2.6 })
    + (rotulo ? '' : T(88, 88, 'Anotações', { cls: 'pp-claro', size: 2.6 }))
    + P('M104 85.6h3v2.6h-3ZM109.4 85.6h1.2v1.1h-1.2ZM111 85.6h1.2v1.1H111ZM109.4 87.1h1.2v1.1h-1.2ZM111 87.1h1.2v1.1H111ZM114.6 85.6h3v2.6h-3ZM115.2 86.3h1.8M119.8 85.6h3.2v2.2h-3.2ZM121.4 87.8v.6', 'pp-glifo')
    + P('M127 87h13', 'pp-glifo') + C(134, 87, 0.8, 'pp-ponto');
}

// Um slide desenhado (papel) em qualquer tamanho; `faixaTema` e `logo` vêm do estado.
function slide(x, y, w, { tema = 'sem', logo = false, conteudo = 'linhas', cls = 'pp-papel' } = {}) {
  const h = w * 9 / 16;
  const k = w / 71;
  let s = R(x, y, w, h, cls, 0.4);
  if (tema !== 'sem') s += R(x, y, w * 0.085, h, 'pp-tema pp-tema--' + tema, 0.4);
  if (conteudo === 'linhas') {
    s += P(`M${n(x + 9 * k)} ${n(y + 9 * k)}h${n(34 * k)}`, 'pp-tinta pp-tinta--forte')
      + P(`M${n(x + 9 * k)} ${n(y + 18 * k)}h${n(48 * k)}M${n(x + 9 * k)} ${n(y + 24 * k)}h${n(40 * k)}M${n(x + 9 * k)} ${n(y + 30 * k)}h${n(44 * k)}`, 'pp-tinta');
  }
  if (logo) s += C(x + w - 5.4 * k, y + 5.4 * k, Math.max(0.9, 3 * k), 'pp-logo');
  return s;
}

// Painel de Slides: miniaturas numeradas. Slide oculto: número cortado e miniatura esmaecida.
function painelDeSlides({ total = 4, atual = 1, ocultos = [], tema = 'sem', logos = [] }, zonas) {
  let s = R(0, 31, 24, 45, 'pp-painel') + P('M24 31v45', 'pp-divisoria');
  zonas.painel = { x: 0, y: 31, w: 24, h: 45, fx: 26, fy: 44 };
  for (let i = 1; i <= total; i += 1) {
    const y = 33 + (i - 1) * 10.8;
    const oculto = ocultos.includes(i);
    s += T(4.4, y + 5.8, String(i), { cls: 'pp-neutro pp-claro', size: 2.8, anchor: 'end' });
    if (oculto) s += P(`M2 ${n(y + 6.4)}L5.2 ${n(y + 3.2)}`, 'pp-corte');
    s += G(oculto ? 'pp-oculto' : '', slide(6, y, 16, { tema, logo: logos.includes(i) }));
    if (i === atual) s += R(5.5, y - 0.5, 17, 10, 'pp-atual', 0.6);
  }
  return s;
}

// Espaços reservados do slide em edição: fora do lugar, no padrão ou no layout Slide de Título.
function espacosReservados(x, y, modo) {
  const caixa = (cx, cy, w, h, texto, giro = 0) => `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${giro})">${R(0, 0, w, h, 'pp-reservado', 0.4)}${T(w / 2, h / 2 + 1, texto, { cls: 'pp-escuro', size: 2.8, anchor: 'middle' })}</g>`;
  if (modo === 'nenhum') return caixa(x + 13, y + 7, 36, 7, 'Título', -7) + caixa(x + 30, y + 17, 34, 17, 'Conteúdo', 4);
  if (modo === 'layout') return caixa(x + 9, y + 10, 53, 10, 'Título') + caixa(x + 15, y + 23, 41, 6.4, 'Subtítulo');
  return caixa(x + 5, y + 4, 61, 8, 'Título') + caixa(x + 5, y + 14, 61, 22, 'Conteúdo');
}

const etiqueta = (x, y, texto, anchor = 'start') => T(x, y, texto, { cls: 'pp-etiqueta', size: 2.6, anchor });

// ---------- Vistas ----------

// Modo Normal: acesso rápido, guias, faixa, miniaturas, slide, anotações e barra de status.
function vistaNormal(fig, e, zonas) {
  const atual = fig.atual ?? 2;
  const folga = Object.values(fig.zonas ?? {}).filter(z => z.startsWith('cmd:')).map(z => z.slice(4));
  const rot = Boolean(fig.rotulos);
  let s = cromo({ abertas: [fig.guia], semTitulo: rot }, zonas)
    + faixa(fig.guia, { acesos: e.comandoAceso ? [e.comandoAceso] : [], folga }, zonas)
    + painelDeSlides({ atual, ocultos: e.ocultos ?? [], tema: e.tema ?? 'sem' }, zonas);
  s += R(24, 31, W - 24, 45, 'pp-mesa');
  const sx = 48.5;
  const sy = 33.5;
  s += slide(sx, sy, 71, { tema: e.tema ?? 'sem', conteudo: e.espacos ? 'vazio' : 'linhas' });
  if (e.espacos) s += espacosReservados(sx, sy, e.espacos);
  s += R(24, 76, W - 24, 8, 'pp-notas') + P(`M24 76h${W - 24}`, 'pp-divisoria');
  if (!rot) s += T(27, 81, 'Clique para adicionar anotações', { cls: 'pp-suave', size: 2.6 });
  zonas.notas = { x: 24, y: 76, w: W - 24, h: 8, fx: 60, fy: 77.2 };
  s += barraDeStatus(atual, 4, zonas, { rotulo: rot });
  if (rot) {
    s += etiqueta(34, 4.1, 'Barra de Ferramentas de Acesso Rápido') + etiqueta(W - 9, 28, 'Faixa de Opções', 'end')
      + etiqueta(26, 41.4, 'Painel de Slides') + etiqueta(27, 81, 'Painel de Anotações') + etiqueta(88, 88, 'Barra de Status', 'end');
    zonas.faixa.fx = W - 7.5; zonas.faixa.fy = 24.2;
    zonas.status.fx = 90;
  }
  if (fig.extra === 'comparar') {
    // A guia Revisão não está aberta: o comando Comparar aparece pendurado nela.
    const g = zonas['guia:revisao'];
    const pre = larg('Revisão ›', 2.5) + 1.6;
    const w = pre + larg('Comparar') + 11;
    const x = W - w - 1;
    s += P(`M${n(g.x + 1)} 11.6h${n(g.w - 2)}`, 'pp-fio') + R(x, 32.6, w, 5.4, 'pp-suspenso', 0.8)
      + T(x + 1.4, 36.3, 'Revisão ›', { cls: 'pp-suave', size: 2.5 }) + R(x + pre + 0.8, 34, 2.6, 2.6, 'pp-icone', 0.5) + T(x + pre + 4.4, 36.4, 'Comparar');
    zonas['cmd:comparar'] = { x, y: 32.6, w, h: 5.4, fx: x + w - 5.6, fy: 32.7 };
  }
  return s;
}

// Guia Arquivo (Backstage): coluna de comandos; à direita, o arquivo ou a caixa Salvar como.
const MENU_ARQUIVO = [['info', 'Informações'], ['novo', 'Novo'], ['abrir', 'Abrir'], ['salvar', 'Salvar'], ['salvarcomo', 'Salvar Como'],
  ['imprimir', 'Imprimir'], ['compartilhar', 'Compartilhar'], ['exportar', 'Exportar'], ['fechar', 'Fechar']];
function vistaBackstage(fig, e, zonas) {
  const salvando = e.salvarComo !== undefined;
  let s = R(0, 0, W, H, 'pp-mesa', 0.8) + R(0, 0, 34, H, 'pp-backstage', 0.8)
    + C(5, 5.4, 2.4, 'pp-volta') + P('M6 5.4H4M4.9 4.3 3.8 5.4l1.1 1.1', 'pp-glifo');
  MENU_ARQUIVO.forEach(([id, nome], i) => {
    const y = 11 + i * 8.4;
    const on = salvando && id === 'salvarcomo';
    if (on) s += R(0, y, 34, 7, 'pp-menu-aberto');
    s += T(4, y + 4.7, nome, { cls: 'pp-claro' + (on ? ' pp-forte' : ''), size: 3 });
    zonas[id] = { x: 0, y, w: 34, h: 7, fx: 36, fy: y + 0.8 };
  });
  if (salvando) {
    const ext = e.salvarComo;
    const tipo = ext === 'potx' ? 'Modelo do PowerPoint (*.potx)' : ext === 'pptx' ? 'Apresentação do PowerPoint (*.pptx)' : '';
    s += R(44, 10, 94, 66, 'pp-caixa', 1.2) + R(44, 10, 94, 7, 'pp-caixa-barra', 1.2) + T(47, 14.8, 'Salvar como', { cls: 'pp-neutro pp-claro pp-forte' })
      + T(47, 26, 'Nome do arquivo', { cls: 'pp-suave', size: 2.6 }) + R(47, 27.6, 88, 6, 'pp-campo', 0.6) + T(49, 31.8, 'Institucional', { size: 2.9 })
      + T(47, 41, 'Tipo', { cls: 'pp-suave', size: 2.6 }) + R(47, 42.6, 88, 6, 'pp-campo', 0.6) + T(49, 46.8, tipo, { size: 2.9 }) + P('M130.6 45l1.2 1.3 1.2-1.3', 'pp-glifo pp-neutro-traco');
    if (ext) {
      s += G('pp-on', R(47, 55, 88, 15, 'pp-realce', 1) + P('M51 57.6h6l2.4 2.4v7.6H51Z', 'pp-papel') + P('M57 57.6V60h2.4', 'pp-tinta')
        + R(49.6, 62, 6.4, 4.2, ext === 'potx' ? 'pp-selo pp-selo--modelo' : 'pp-selo', 0.6) + T(52.8, 65.3, 'P', { cls: 'pp-claro pp-forte', size: 3, anchor: 'middle' })
        + T(63, 62, 'Institucional.' + ext, { cls: 'pp-forte', size: 3.2 })
        + T(63, 66.8, ext === 'potx' ? 'modelo do PowerPoint' : 'apresentação do PowerPoint', { cls: 'pp-suave', size: 2.6 }));
    }
    zonas.caixa = { x: 44, y: 10, w: 94, h: 66 };
  } else {
    s += T(78, 16, 'Apresentação1', { cls: 'pp-forte', size: 3.4 }) + slide(78, 20, 58)
      + T(78, 59, 'Arquivo aberto', { cls: 'pp-suave', size: 2.6 });
  }
  return s;
}

// Guias Inserir e Design lado a lado, cada uma com a bandeja das tarefas. Os nomes dos grupos só
// aparecem depois de conferir, para a figura não entregar a resposta.
const GRUPOS_DUAS = { inserir: ['Ilustrações', 'Links', 'Texto', 'Mídia'], design: ['Temas', 'Variantes', 'Personalizar', 'Designer'] };
function vistaDuasGuias(fig, e, zonas, { corrigido }) {
  let s = cromo({ abertas: ['inserir', 'design'] }, zonas) + R(0, 12, W, 72, 'pp-mesa');
  [['inserir', 2, 'Guia Inserir'], ['design', 74, 'Guia Design']].forEach(([id, x, nome]) => {
    const g = zonas['guia:' + id];
    s += P(`M${n(g.x + g.w / 2)} 12V15.4H${n(x + 34)}V17`, 'pp-fio')
      + R(x, 17, 68, 27, 'pp-faixa pp-borda', 1) + T(x + 3, 21.4, nome, { cls: 'pp-neutro pp-claro pp-forte', size: 2.9 });
    GRUPOS_DUAS[id].forEach((grupo, i) => {
      const gx = x + 2 + (i % 2) * 32.4;
      const gy = 23.6 + Math.floor(i / 2) * 9.6;
      s += R(gx, gy, 31.2, 8.4, 'pp-grupo', 0.8) + R(gx + 1.4, gy + 2.6, 3.2, 3.2, 'pp-icone', 0.5)
        + (corrigido ? T(gx + 6.4, gy + 5.3, grupo, { size: 2.8 }) : P(`M${n(gx + 6.4)} ${n(gy + 4.3)}h17`, 'pp-tinta pp-tinta--apagada'));
    });
    s += R(x, 46.5, 68, 8.6, 'pp-bandeja', 1) + T(x + 3, 52, 'tarefas', { cls: 'pp-suave', size: 2.4 });
    zonas['bandeja:' + id] = { x, y: 46.5, w: 68, h: 8.6, fx: x + 15, fy: 48.1 };
  });
  for (let i = 0; i < 4; i += 1) s += T(15 + i * 31, 72, String(i + 1), { cls: 'pp-suave', size: 2.6, anchor: 'end' }) + slide(16.5 + i * 31, 60.5, 24);
  return s + barraDeStatus(1, 4, zonas);
}

// Faixa recolhida (Ctrl+F1): sobra espaço para ver o vão entre miniaturas e os objetos do slide.
function vistaPalco(fig, e, zonas) {
  let s = cromo({ abertas: [] }, zonas) + R(0, 12, 40, 72, 'pp-painel') + P('M40 12v72', 'pp-divisoria') + R(40, 12, W - 40, 72, 'pp-mesa');
  const ys = [14, 28.5, 50, 64.5];
  ys.forEach((y, i) => {
    s += T(6.6, y + 7.6, String(i + 1), { cls: 'pp-neutro pp-claro', size: 2.8, anchor: 'end' }) + slide(8.5, y, 22);
    if (i === 1) s += R(8, y - 0.5, 23, 13.4, 'pp-atual', 0.6);
  });
  // O vão entre as miniaturas 2 e 3: é ali que um slide dá lugar ao outro.
  s += P('M3 45.5h34', 'pp-vao') + P('M1.2 43.4l1.6 2.1-1.6 2.1', 'pp-glifo pp-neutro-traco');
  zonas.entre = { x: 2, y: 41.4, w: 37, h: 8, fx: 4.6, fy: 42.9 };
  const sx = 56;
  const sy = 15;
  s += slide(sx, sy, 78, { conteudo: 'vazio' })
    + R(sx + 6, sy + 4, 46, 7, 'pp-reservado', 0.4) + T(sx + 9, sy + 8.8, 'Título', { cls: 'pp-escuro', size: 3 })
    + R(sx + 6, sy + 14, 26, 17, 'pp-objeto', 0.6) + P(`M${sx + 8} ${sy + 29}l6-8 5 5 3-3 6 6Z`, 'pp-tinta') + C(sx + 26, sy + 18.6, 1.6, 'pp-tinta')
    + P(`M${sx + 37} ${sy + 17}h32M${sx + 37} ${sy + 22}h27M${sx + 37} ${sy + 27}h30`, 'pp-tinta');
  zonas.objetos = { x: sx, y: sy, w: 78, h: 43.9, fx: sx + 6, fy: sy + 35.4 };
  if (fig.rotulos) {
    s += P('M38 45.5h5v20.4', 'pp-fio') + etiqueta(44, 67, 'entre um slide e outro') + P(`M${sx + 39} ${sy + 43.9}v6.4`, 'pp-fio') + etiqueta(sx + 39, 68.4 + 4, 'objetos dentro do slide', 'middle');
  }
  return s + barraDeStatus(2, 4, zonas);
}

// Visão do orador: slide atual, próximo slide, anotações e cronômetro.
function visaoDoOrador(x, y, w) {
  const k = w / 62;
  return slide(x + 2 * k, y + 7 * k, 34 * k)
    + T(x + 2 * k, y + 5 * k, '0:05:12', { cls: 'pp-neutro pp-claro pp-forte', size: Math.max(2.6, 3 * k) })
    + T(x + 39 * k, y + 5 * k, 'Próximo slide', { cls: 'pp-suave', size: Math.max(2.3, 2.5 * k) }) + slide(x + 39 * k, y + 7 * k, 21 * k)
    + T(x + 39 * k, y + 23.6 * k, 'Anotações', { cls: 'pp-suave', size: Math.max(2.3, 2.5 * k) })
    + P(`M${n(x + 39 * k)} ${n(y + 26.4 * k)}h${n(20 * k)}M${n(x + 39 * k)} ${n(y + 29.2 * k)}h${n(16 * k)}`, 'pp-tinta pp-tinta--clara');
}
const pessoa = (x, y) => C(x, y, 1.5, 'pp-pessoa') + P(`M${n(x - 2.4)} ${n(y + 5.2)}a2.4 2.6 0 0 1 4.8 0Z`, 'pp-pessoa');

// Dois monitores: o do público (projetor) e o do orador (notebook).
function vistaApresentador(fig, e, zonas) {
  const ligado = Boolean(e.orador);
  let s = cromo({ abertas: ['apresentacao'] }, zonas) + R(0, 12, W, 9, 'pp-faixa') + P(`M0 21h${W}`, 'pp-divisoria')
    + G('pp-cmd' + (ligado ? ' pp-on' : ''), R(3, 14.6, 3.6, 3.6, ligado ? 'pp-caixinha pp-caixinha--on' : 'pp-caixinha', 0.5)
      + (ligado ? P('M3.8 16.5l1 1 1.5-1.9', 'pp-visto') : '') + T(8.4, 17.6, 'Usar Modo de Exibição do Apresentador'))
    + T(W - 3, 17.6, 'Monitores', { cls: 'pp-suave', size: 2.4, anchor: 'end' })
    + R(0, 21, W, 63, 'pp-mesa');
  s += T(36, 27, 'Projetor · público', { cls: 'pp-neutro pp-claro pp-forte', anchor: 'middle' }) + R(3, 29, 66, 39.2, 'pp-monitor', 1) + slide(4.2, 30.2, 63.6);
  for (let i = 0; i < 6; i += 1) s += pessoa(11 + i * 10, 73);
  s += T(108, 27, 'Notebook · orador', { cls: 'pp-neutro pp-claro pp-forte', anchor: 'middle' }) + R(75, 29, 66, 39.2, 'pp-monitor', 1);
  if (ligado) s += G('pp-on', R(75, 29, 66, 39.2, 'pp-realce', 1) + visaoDoOrador(77, 30, 62));
  else s += P('M100 48.6h16', 'pp-tinta pp-tinta--apagada') + T(108, 54, 'sem a visão do orador', { cls: 'pp-suave', size: 2.6, anchor: 'middle' });
  s += pessoa(108, 73);
  return s + barraDeStatus(1, 4, zonas);
}

// Fita com os slides 1 a 10: onde a apresentação começa, a versão para outro público e o teste do orador.
function vistaFita(fig, e, zonas) {
  const atual = fig.atual ?? 7;
  const escolhidos = [1, 3, 7, 9, 10];
  const xDe = i => 4 + (i - 1) * 13.7;
  let s = cromo({ abertas: ['apresentacao'] }, zonas) + R(0, 12, W, 72, 'pp-mesa');
  const comeco = e.inicio === 'f5' ? 1 : e.inicio === 'shiftf5' ? atual : null;
  for (let i = 1; i <= 10; i += 1) {
    const x = xDe(i);
    const oculto = e.versao === 'ocultar' && i === atual;
    s += G(oculto ? 'pp-oculto' : '', slide(x, 24, 12.4)) + T(x + 6.2, 35.4, String(i), { cls: 'pp-neutro pp-claro', size: 2.8, anchor: 'middle' });
    if (oculto) s += P(`M${n(x + 4.4)} 36L${n(x + 8)} 32.8`, 'pp-corte');
    if (i === atual) s += R(x - 0.5, 23.5, 13.4, 8, 'pp-atual', 0.6) + T(x + 6.2, 39.4, 'slide atual', { cls: 'pp-suave', size: 2.4, anchor: 'middle' });
    if (i === comeco) s += G('pp-on', P(`M${n(x + 4.4)} 15.4v5.2l4.4-2.6Z`, 'pp-inicio') + T(x + 10, 19, 'começa aqui', { size: 2.6 }));
  }
  zonas.fita = { x: 2, y: 13.6, w: W - 4, h: 27, bx: W - 5, by: 16.6 };
  // Versão para a diretoria.
  s += T(4, 47.4, 'Sessão da diretoria', { cls: 'pp-neutro pp-claro pp-forte' });
  if (e.versao === 'personalizada') {
    escolhidos.forEach((numero, j) => { s += slide(4 + j * 13.7, 50, 12.4) + T(10.2 + j * 13.7, 61.4, String(numero), { cls: 'pp-neutro pp-claro', size: 2.8, anchor: 'middle' }); });
    s += T(4, 66.4, 'só os slides escolhidos; os dez seguem no arquivo', { cls: 'pp-suave', size: 2.5 });
  } else if (e.versao === 'ocultar') {
    s += T(4, 55, 'slide 7 oculto: não é mostrado na apresentação', { cls: 'pp-suave', size: 2.5 });
  } else s += R(4, 50, 66.6, 8, 'pp-vazio', 0.8);
  zonas.versao = { x: 2, y: 43.6, w: 74, h: 24.6, bx: 73, by: 46.4 };
  // Teste da visão do orador com um único monitor.
  s += T(84, 47.4, 'Teste com um monitor', { cls: 'pp-neutro pp-claro pp-forte' }) + R(84, 50, 56, 31, 'pp-monitor', 1);
  if (e.ensaio === 'altf5') s += G('pp-on', R(84, 50, 56, 31, 'pp-realce', 1) + visaoDoOrador(85.4, 50.4, 53));
  else if (e.ensaio === 'ctrlf5') {
    s += C(112, 62.4, 6, 'pp-tinta pp-tinta--clara') + P('M106 62.4h12M112 56.4c-3.4 3-3.4 9 0 12M112 56.4c3.4 3 3.4 9 0 12', 'pp-tinta pp-tinta--clara')
      + T(112, 75.4, 'Apresentar Online', { cls: 'pp-suave', size: 2.6, anchor: 'middle' });
  }
  zonas.ensaio = { x: 84, y: 50, w: 56, h: 31, bx: 137, by: 47 };
  return s + barraDeStatus(atual, 20, zonas);
}

// Guia Exibir: o corpo da janela muda com o modo; a logomarca vem do Slide Mestre ou de um slide só.
function vistaExibir(fig, e, zonas) {
  const modo = e.modo ?? 'normal';
  const logoEm = i => e.logo === 'mestre' || (e.logo === 'slide1' && i === 1);
  // No treino, o quadro da reprodução ocupa o canto: o slide encolhe para não ficar atrás dele.
  const comQuadro = e.reproducao !== undefined;
  let s = cromo({ abertas: ['exibir'] }, zonas) + faixa('exibir', { acesos: [modo, ...(e.logo === 'mestre' ? ['mestre'] : [])] }, zonas)
    + R(0, 31, W, 53, 'pp-mesa');
  if (modo === 'classificacao') {
    for (let i = 1; i <= 10; i += 1) {
      const x = 5 + ((i - 1) % 5) * 18.4;
      const y = 34 + Math.floor((i - 1) / 5) * 14.6;
      s += slide(x, y, 15.4, { logo: logoEm(i) }) + T(x + 7.7, y + 11.9, String(i), { cls: 'pp-neutro pp-claro', size: 2.6, anchor: 'middle' });
    }
    s += T(5, 66.4, 'todos os slides em miniatura', { cls: 'pp-suave', size: 2.5 });
  } else if (modo === 'anotacoes') {
    s += R(53, 33, 36, 49, 'pp-papel', 0.4) + R(57, 36, 28, 15.75, 'pp-reservado', 0.3)
      + P('M59 40h14M59 44h20M59 47h17', 'pp-tinta') + P('M57 57h28M57 61h24M57 65h27M57 69h20', 'pp-tinta')
      + T(94, 43, 'slide', { cls: 'pp-suave', size: 2.5 }) + T(94, 63, 'anotações do orador', { cls: 'pp-suave', size: 2.5 }) + P('M86 42.2h6.6M86 62.2h6.6', 'pp-fio');
  } else {
    if (modo === 'topicos') {
      s += R(0, 31, 44, 53, 'pp-painel') + P('M44 31v53', 'pp-divisoria');
      [['1', 'Abertura'], ['2', 'Resultados'], ['3', 'Metas'], ['4', 'Encerramento']].forEach(([num, tit], i) => {
        const y = 37 + i * 11.4;
        s += T(4, y, num, { cls: 'pp-suave', size: 2.6 }) + R(7, y - 2.4, 2.6, 2.6, 'pp-papel', 0.3) + T(11.4, y, tit, { cls: 'pp-neutro pp-claro pp-forte' })
          + P(`M13 ${n(y + 3.2)}h20M13 ${n(y + 6)}h15`, 'pp-tinta pp-tinta--clara');
      });
      s += comQuadro ? slide(50, 36, 46, { logo: logoEm(1) }) : slide(60, 36, 66, { logo: logoEm(1) });
    } else {
      s += painelDeSlides({ atual: 1, logos: [1, 2, 3, 4].filter(logoEm) }, zonas) + (comQuadro ? slide(50, 36, 46, { logo: logoEm(1) }) : slide(48.5, 33.5, 71, { logo: logoEm(1) }))
        + R(24, 76, W - 24, 8, 'pp-notas') + T(27, 81, 'Clique para adicionar anotações', { cls: 'pp-suave', size: 2.6 });
    }
  }
  zonas.logo = { x: 0, y: 31, w: 92, h: 38, bx: 88, by: 67 };
  zonas.ordem = { ...zonas['grupo:Modos de Exibição'], bx: zonas['grupo:Modos de Exibição'].x + zonas['grupo:Modos de Exibição'].w - 3, by: 27.6 };
  if (comQuadro) {
    // Como os efeitos são reproduzidos: dentro da janela do PowerPoint ou em tela cheia.
    const x = 100;
    const y = 60;
    s += R(x - 1.6, y - 6.4, 44, 29.4, 'pp-mesa') + T(x, y - 2, 'Reprodução dos efeitos', { cls: 'pp-neutro pp-claro pp-forte', size: 2.6 }) + R(x, y, 40, 22.5, 'pp-monitor', 0.8);
    if (e.reproducao === 'leitura') {
      s += G('pp-on', R(x, y, 40, 22.5, 'pp-realce', 0.8) + R(x + 1.2, y + 1.2, 37.6, 3, 'pp-titulo', 0.3) + P(`M${x + 36} ${y + 2}l1.4 1.4m0-1.4l-1.4 1.4`, 'pp-glifo')
        + slide(x + 5.6, y + 5, 28.8) + R(x + 1.2, y + 19.4, 37.6, 1.9, 'pp-status'));
    } else if (e.reproducao === 'apresentacao') s += slide(x + 0.6, y + 0.4, 38.8);
    zonas.reproducao = { x, y, w: 40, h: 22.5, bx: x + 37.4, by: y - 2.8 };
  }
  return s + barraDeStatus(1, modo === 'classificacao' ? 10 : 4, zonas);
}

// Microsoft 365: corretor ortográfico no slide, coautores no mesmo arquivo, nuvem e ritmo das novidades.
function vistaM365(fig, e, zonas) {
  const treino = e.calendario !== undefined;
  let s = cromo({ abertas: ['inicio'], tituloX: treino ? 52 : W / 2 }, zonas) + faixa('inicio', {}, zonas) + painelDeSlides({ atual: 1 }, zonas) + R(24, 31, W - 24, 53, 'pp-mesa');
  const sx = treino ? 28 : 48.5;
  const sy = 34;
  s += slide(sx, sy, 71, { conteudo: 'vazio' }) + R(sx + 5, sy + 5, 61, 9, 'pp-reservado', 0.4);
  if (!treino) {
    s += T(sx + 8, sy + 11, e.palavraErrada ? 'Relatório anuall' : 'Relatório anual', { cls: 'pp-escuro', size: 3.6 });
    if (e.palavraErrada) {
      let onda = `M${sx + 26.4} ${sy + 12.6}`;
      for (let i = 0; i < 6; i += 1) onda += 'q.8-1 1.6 0t1.6 0';
      s += G('pp-on', P(onda, 'pp-corretor'));
    }
    s += P(`M${sx + 8} ${sy + 21}h44M${sx + 8} ${sy + 26}h38M${sx + 8} ${sy + 31}h41`, 'pp-tinta');
    return s + barraDeStatus(1, 4, zonas);
  }
  s += T(sx + 8, sy + 11, 'Relatório anual', { cls: 'pp-escuro', size: 3.6 }) + P(`M${sx + 8} ${sy + 21}h44M${sx + 8} ${sy + 26}h38M${sx + 8} ${sy + 31}h41`, 'pp-tinta');
  // Base da suíte: nuvem ou só o computador local, ao lado do nome do arquivo.
  if (e.base === 'nuvem') s += G('pp-on', P('M80.6 4.9a1.5 1.5 0 0 1-.2-3 2.1 2.1 0 0 1 4-.3 1.7 1.7 0 0 1-.4 3.3Z', 'pp-nuvem') + T(86.6, 4.2, 'na nuvem', { cls: 'pp-claro', size: 2.5 }));
  else if (e.base === 'local') s += P('M80 1.4h5v3h-5ZM81.6 5.4h1.8', 'pp-glifo') + T(86.6, 4.2, 'só neste PC', { cls: 'pp-claro', size: 2.5 });
  zonas.base = { x: 78, y: 0.6, w: 26, h: 5, bx: 106.4, by: 3 };
  // Equipe: três pessoas no mesmo arquivo ou três cópias trocadas por e-mail.
  if (e.coautoria === 'coautoria') {
    s += G('pp-on', [0, 1, 2].map(i => C(122 + i * 4.6, 3, 1.9, 'pp-avatar pp-avatar--' + i)).join('')
      + [[sx + 30, sy + 8, 0], [sx + 40, sy + 21, 1], [sx + 20, sy + 31, 2]].map(([x, y, i]) => P(`M${x} ${y - 2.4}v3.6`, 'pp-cursor pp-cursor--' + i) + R(x, y - 4.6, 4.6, 2.2, 'pp-avatar pp-avatar--' + i, 0.3)).join(''));
  } else if (e.coautoria === 'copias') {
    [0, 1, 2].forEach(i => {
      const x = sx + 4 + i * 23;
      s += P(`M${x} 77.4h7v5.2h-7ZM${x} 77.4l3.5 2.8 3.5-2.8`, 'pp-glifo pp-neutro-traco') + T(x + 8.4, 81.2, `cópia ${i + 1}.pptx`, { cls: 'pp-suave', size: 2.4 });
    });
  }
  zonas.equipe = { x: sx, y: sy, w: 71, h: 40, bx: sx + 67.4, by: sy + 3.6 };
  // Ritmo das novidades: um quadro de três anos, mês a mês.
  const qx = 104;
  s += R(qx, 33, 38, 43, 'pp-faixa pp-borda', 1) + T(qx + 2.4, 38, 'Novidades', { cls: 'pp-neutro pp-claro pp-forte' });
  [0, 1, 2].forEach(ano => {
    const y = 43.4 + ano * 10.4;
    s += T(qx + 2.4, y + 3.4, 'ano ' + (ano + 1), { cls: 'pp-suave', size: 2.4 });
    for (let m = 0; m < 12; m += 1) {
      const on = e.calendario === 'mensal' || (e.calendario === 'trienal' && ano === 2 && m === 11);
      s += R(qx + 2.4 + m * 2.8, y + 4.6, 2.2, 3.2, on ? 'pp-mes pp-mes--on' : 'pp-mes', 0.3);
    }
  });
  zonas.ritmo = { x: qx, y: 33, w: 38, h: 43, bx: qx + 34.6, by: 36.8 };
  return s + barraDeStatus(1, 4, zonas);
}

const VISTAS = {
  normal: vistaNormal, backstage: vistaBackstage, duasGuias: vistaDuasGuias, palco: vistaPalco,
  apresentador: vistaApresentador, fita: vistaFita, exibir: vistaExibir, m365: vistaM365,
};

// ---------- Fichas e marcas de correção ----------

// Ficha com a letra da lista. Depois de conferir: visto (verde) ou xis (carmesim), além da cor.
function ficha(x, y, bloco) {
  const estado = bloco.ok === true ? ' pp-ficha--ok' : bloco.ok === false ? ' pp-ficha--erro' : '';
  const marca = bloco.ok === true ? P(`M${n(x + 3.3)} ${n(y + 1.5)}l.7.7 1.1-1.4`, 'pp-ficha-marca')
    : bloco.ok === false ? P(`M${n(x + 3.5)} ${n(y + 0.8)}l1.2 1.2m0-1.2l-1.2 1.2`, 'pp-ficha-marca') : '';
  return G('pp-ficha' + estado, R(x, y, 5.2, 5.2, 'pp-ficha-caixa', 1) + T(x + (bloco.ok == null ? 2.6 : 2.1), y + 3.9, bloco.sigla ?? '?', { cls: 'pp-ficha-letra', size: 3.4, anchor: 'middle' }) + marca,
    ` data-ficha="${esc(bloco.id)}"`);
}

function selo(x, y, ok) {
  return G('pp-selo-correcao ' + (ok ? 'pp-selo-correcao--ok' : 'pp-selo-correcao--erro'), C(x, y, 2.6, 'pp-selo-fundo')
    + P(ok ? `M${n(x - 1.3)} ${n(y + 0.1)}l.9 1 1.7-2.1` : `M${n(x - 1)} ${n(y - 1)}l2 2m0-2l-2 2`, 'pp-selo-traco'));
}

/**
 * @param {object} modelo  practice.treino ou practice.exemplo.modelo (com `figura`)
 * @param {object} resposta  decisões do aluno
 * @param {{ corrigido?: boolean, width?: number, height?: number, standalone?: boolean }} [opcoes]
 */
export function ti13Bench(modelo, resposta, { corrigido = false, width = 560, height = 392, standalone = false } = {}) {
  const bancada = modeloDaBancada(modelo, resposta, { corrigido });
  const fig = modelo.figura ?? { vista: 'normal', guia: 'inicio' };
  const estado = fig.estado ? fig.estado(resposta ?? {}) : {};
  const zonas = {};
  const marcar = corrigido && !fig.semMarcas;
  let ui = (VISTAS[fig.vista] ?? vistaNormal)(fig, estado, zonas, { corrigido });

  // Fichas no lugar da janela que cada destino representa.
  for (const destino of bancada.destinos ?? []) {
    const zona = zonas[fig.zonas?.[destino.value]];
    if (!zona) continue;
    if (destino.blocos.length) ui += R(zona.x + 0.3, zona.y + 0.3, zona.w - 0.6, zona.h - 0.6, 'pp-destino', 0.8);
    destino.blocos.forEach((bloco, i) => { ui += ficha(zona.fx + i * 5.7, zona.fy, { ...bloco, ok: marcar ? bloco.ok : null }); });
  }
  // Simulação: depois de conferir, cada parte que um controle comanda recebe o visto ou o xis.
  if (marcar) {
    for (const controle of bancada.controles ?? []) {
      const zona = zonas[fig.partes?.[controle.id] ?? controle.id];
      if (zona?.bx != null && controle.ok != null) ui += selo(zona.bx, zona.by, controle.ok);
    }
  }
  const { pecas, tela } = monitor(width, height);
  const decididas = (bancada.destinos ?? []).reduce((soma, destino) => soma + destino.blocos.length, 0);
  const rotulo = `Monitor com a janela do PowerPoint: ${bancada.destinos ? decididas + ' ficha(s) colocada(s)' : (bancada.saidas ?? []).filter(saida => saida.acesa).length + ' efeito(s) visível(is)'}`
    + (marcar ? `, ${bancada.correcao.correct} de ${bancada.correcao.total} decisões corretas` : '');
  return figureSvg({ width, height, label: rotulo, body: pecas + tela(ui), standalone, className: 'pp-fig' });
}

export const TI13_BENCH_LABEL = 'Bancada TI 1.3';
