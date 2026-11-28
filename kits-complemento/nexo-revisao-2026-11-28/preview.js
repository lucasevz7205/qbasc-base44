import { BRANCO, reduzirCtc } from './modelo.js';
import { rccn } from './pl-3-1.js';
import { fala } from './rf-1-2.js';
import { ti } from './ti-5-2.js';

const kits = [rccn, fala, ti];
const modos = [
  ['explorar', 'Exploração'],
  ['guiado', 'Modo guiado'],
  ['livre', 'Treino livre'],
  ['d0', 'Item D0'],
  ['d7', 'Item D+7'],
];
const root = document.querySelector('#nexo');
const estado = { kit: rccn, noId: rccn.inicio[0], modo: 'explorar' };
limpar();

function elemento(tag, atributos = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(atributos)) no.setAttribute(chave, valor);
  no.append(...filhos.flat().filter(filho => filho !== null));
  return no;
}

function botao(id, texto, acao, atributos = {}) {
  const controle = elemento('button', { id, type: 'button', ...atributos }, texto);
  controle.addEventListener('click', acao);
  return controle;
}

function limpar() {
  Object.assign(estado, { caso: 0, marcado: null, corrigido: false, exemplo: 0, passo: 0, desfecho: null });
}

function reiniciar(foco) {
  Object.assign(estado, { marcado: null, corrigido: false, desfecho: null });
  render(foco);
}

function escolherNo(id, foco = 'no-titulo') {
  estado.noId = id;
  limpar();
  render(foco);
}

function seletor(id, rotulo, grupos, valor, onChange) {
  const select = elemento('select', { id });
  function opcoes(entradas) {
    return entradas.map(([codigo, titulo]) => elemento('option', { value: codigo }, titulo));
  }
  for (const grupo of grupos) {
    if (grupo.titulo) select.append(elemento('optgroup', { label: grupo.titulo }, opcoes(grupo.entradas)));
    else select.append(...opcoes(grupo.entradas));
  }
  select.value = valor;
  select.addEventListener('change', () => onChange(select.value));
  return elemento('div', { class: 'selector' }, elemento('label', { for: id }, rotulo), select);
}

function faixa(quadros, nome) {
  return elemento('ul', { class: 'tokens', 'aria-label': nome }, quadros.map(simbolo =>
    elemento('li', simbolo === BRANCO ? { class: 'blank', 'aria-label': 'Branco' } : {}, simbolo)));
}

function ctc(no) {
  const quadros = no.exemplos[estado.exemplo];
  const reducao = reduzirCtc(quadros);
  const controles = elemento('div', { class: 'controls' }, no.exemplos.map((_, i) =>
    botao('exemplo-' + i, 'Caminho ' + (i + 1), () => {
      estado.exemplo = i;
      estado.passo = 0;
      render('exemplo-' + i);
    }, { 'aria-pressed': i === estado.exemplo })));
  const passos = ['Quadros de entrada', 'Fundir repetidos adjacentes', 'Retirar brancos'];
  const navegacao = elemento('div', { class: 'controls' }, passos.map((passo, i) =>
    botao('passo-' + i, passo, () => { estado.passo = i; render('passo-' + i); },
      { 'aria-pressed': i === estado.passo })));
  const exibicao = [quadros, reducao.fundidos, Array.from(reducao.texto)][estado.passo];
  return [
    controles,
    faixa(exibicao, passos[estado.passo]),
    navegacao,
    estado.passo === 2 ? elemento('p', { role: 'status' }, 'Texto produzido · ' + reducao.texto) : null,
  ];
}

function exploracao(no, kit) {
  const desenho = no.instrumento === 'ctc' ? ctc(no) : [
    elemento(kit === rccn ? 'ol' : 'ul', { class: kit === rccn ? 'visual' : 'visual compare' },
      no.visual.map(([titulo, detalhe]) => elemento('li', {}, elemento('h3', {}, titulo), elemento('p', {}, detalhe)))),
  ];
  const destinos = (no.saidas ?? []).map(([id, legenda]) => botao('destino-' + id, legenda, () => escolherNo(id)));
  const desfechos = (no.desfechos ?? []).map(([legenda, descricao], i) =>
    botao('fim-' + i, legenda, () => { estado.desfecho = descricao; render('fim-' + i); },
      { 'aria-pressed': estado.desfecho === descricao }));
  if (destinos.length || desfechos.length) desenho.push(elemento('nav', { class: 'actions', 'aria-label': 'Próximos passos' }, destinos, desfechos));
  if (estado.desfecho) desenho.push(elemento('p', { class: 'feedback', role: 'status' }, estado.desfecho));
  return desenho;
}

function praticaOuItem(no) {
  const { modo, caso, marcado, corrigido } = estado;
  const transferencia = modo === 'd0' || modo === 'd7';
  const atual = transferencia ? no[modo] : no.praticas[caso];
  const alternativas = transferencia ? ['Certo', 'Errado'] : atual.opcoes;
  const correta = transferencia ? (atual.gabarito === 'C' ? 0 : 1) : atual.correta;
  const titulo = transferencia ? (modo === 'd0' ? 'Item D0' : 'Item D+7') : 'Prática ' + (caso + 1) + ' de ' + no.praticas.length;
  const opcoes = alternativas.map((opcao, i) =>
    botao('alternativa-' + i, opcao, () => { estado.marcado = i; render('alternativa-' + i); },
      { 'aria-pressed': marcado === i, ...(corrigido ? { disabled: '' } : {}) }));
  const acoes = corrigido
    ? [botao('reiniciar', 'Reiniciar', () => reiniciar('alternativa-0'))]
    : [botao('conferir', 'Conferir resposta', () => {
      estado.corrigido = true;
      render('feedback');
    }, { class: 'primary', ...(marcado === null ? { disabled: '' } : {}) })];
  if (modo === 'guiado' && corrigido && caso + 1 < no.praticas.length) {
    acoes.push(botao('proxima', 'Próxima prática', () => { estado.caso += 1; reiniciar('caso-titulo'); }));
  }
  const selecionarCaso = modo === 'livre' && no.praticas.length > 1
    ? seletor('caso', 'Escolher prática', [{ entradas: no.praticas.map((_, i) => [i, 'Prática ' + (i + 1)]) }],
      String(caso), valor => { estado.caso = Number(valor); reiniciar('caso'); })
    : null;
  return [
    selecionarCaso,
    elemento('h3', { id: 'caso-titulo', tabindex: '-1' }, titulo),
    elemento('p', {}, transferencia ? atual.enunciado : atual.pergunta),
    atual.quadros ? faixa(atual.quadros, 'Caminho CTC da prática') : null,
    elemento('div', { class: 'options', role: 'group', 'aria-label': 'Alternativas' }, opcoes),
    elemento('div', { class: 'actions' }, acoes),
    corrigido ? elemento('div', { class: 'feedback', id: 'feedback', role: 'status', tabindex: '-1' },
      elemento('strong', {}, (marcado === correta ? 'Você acertou. ' : 'Revise sua resposta. ') + alternativas[correta]),
      elemento('p', {}, atual.explicacao)) : null,
  ];
}

function painel(no, kit) {
  const visivel = estado.modo === 'explorar' || estado.corrigido;
  return elemento('aside', { class: 'card', 'aria-label': 'Material e fonte' },
    elemento('h2', {}, 'Explicação do material'),
    visivel ? elemento('p', {}, no.explicacao) : elemento('p', { class: 'muted' }, 'Disponível após a correção.'),
    visivel ? elemento('p', {}, elemento('strong', {}, 'Fonte do nó'), elemento('br'), no.referencia) : null,
    visivel && kit.fonteOficial
      ? elemento('a', { href: kit.fonteOficial + '#page=' + no.pagina, target: '_blank', rel: 'noopener' }, 'Consultar o Regimento no Senado')
      : null);
}

function render(foco) {
  const { kit, noId, modo } = estado;
  const no = kit.nos.find(entrada => entrada.id === noId);
  const kitsSelect = seletor('kit', 'Kit', [{ entradas: kits.map(entrada => [entrada.topico, entrada.titulo]) }],
    kit.topico, topico => {
      estado.kit = kits.find(entrada => entrada.topico === topico);
      estado.modo = 'explorar';
      escolherNo(estado.kit.inicio[0], 'kit');
    });
  const grupos = kit.ramos.map(ramo => ({
    titulo: ramo.titulo,
    entradas: kit.nos.filter(entrada => ramo.nos.includes(entrada.id)).map(entrada => [entrada.id, entrada.titulo]),
  }));
  const nosSelect = seletor('no', 'Nó do mapa', grupos, noId, id => escolherNo(id, 'no'));
  const modoBotoes = elemento('div', { class: 'controls', role: 'group', 'aria-label': 'Modo de estudo' }, modos.map(([id, texto]) =>
    botao(id, texto, () => {
      if (modo === id) return;
      estado.modo = id;
      limpar();
      render(id);
    }, { 'aria-pressed': modo === id })));
  const conteudo = modo === 'explorar' ? exploracao(no, kit) : praticaOuItem(no);
  root.replaceChildren(
    elemento('header', {}, elemento('h1', {}, 'Kits visuais do NEXO'),
      elemento('p', { class: 'intro' }, kit.introducao), kitsSelect, nosSelect, modoBotoes),
    elemento('div', { class: 'workspace' },
      elemento('section', { class: 'card', 'aria-labelledby': 'no-titulo' },
        elemento('h2', { id: 'no-titulo', tabindex: '-1' }, no.titulo), conteudo),
      painel(no, kit)),
  );
  if (foco) document.getElementById(foco)?.focus({ preventScroll: foco !== 'no-titulo' });
}

render();
