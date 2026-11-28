import { comparacao, instrucao, materialDoNo, rotas } from './roteiro.js';

const area = document.querySelector('#visual');
let selecionado = comparacao;

function criar(tag, atributos, ...conteudo) {
  const elemento = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) elemento.setAttribute(nome, valor);
  elemento.append(...conteudo.flat());
  return elemento;
}

function escolher(id, foco) {
  selecionado = id;
  desenhar();
  document.getElementById(foco)?.focus({ preventScroll: true });
}

function botao(id, destino, rotulos, ativo = selecionado === destino) {
  const controle = criar('button', { type: 'button', id, 'aria-pressed': ativo }, rotulos);
  controle.addEventListener('click', () => escolher(destino, id));
  return controle;
}

function detalheMaterial(id, tipo, texto, rotulo, explicacao, fonte) {
  const detalhe = criar('details', {},
    criar('summary', {}, tipo + ' · ' + id),
    criar('p', {}, texto),
    criar('details', {}, criar('summary', {}, rotulo), criar('p', {}, explicacao)));
  if (fonte) detalhe.append(criar('p', { class: 'muted' }, fonte));
  return detalhe;
}

function acervo(no) {
  return criar('section', { class: 'da-acervo', 'aria-label': 'Materiais existentes do kit' },
    criar('h3', {}, 'Materiais existentes do kit'),
    no.itens.map(item => detalheMaterial(item.id, 'Item C/E', item.enunciado,
      'Ver gabarito', item.gabarito + ' · ' + item.comentario, item.ref)),
    no.cartoes.map(cartao => detalheMaterial(cartao.id, 'Card', cartao.pergunta,
      'Ver resposta', cartao.resposta.join('\n'), cartao.fonte)));
}

function desenhar() {
  const no = materialDoNo(selecionado);
  const rota = rotas.find(entrada => entrada.id === selecionado || entrada.casos.includes(selecionado));
  const menu = criar('nav', { class: 'da-rotas', 'aria-label': 'Fundamentos da contratação direta' },
    rotas.map(entrada => botao('rota-' + entrada.id, entrada.id,
      [criar('small', {}, 'Art. ' + entrada.artigo), criar('span', {}, entrada.pergunta)],
      rota === entrada)));
  const casos = rota?.casos.map(id => botao('caso-' + id, id, [materialDoNo(id).titulo])) ?? [];
  const caminho = criar('section', { class: 'card', 'aria-label': 'Caminho da decisão' },
    criar('h2', {}, 'Enquadramento'),
    botao('comparar', comparacao, ['Comparar dispensa e inexigibilidade']),
    menu);
  if (casos.length) caminho.append(criar('nav', { class: 'da-casos', 'aria-label': 'Hipóteses do artigo' }, casos));
  if (rota && selecionado !== instrucao) {
    const avancar = botao('instruir', instrucao, ['Conferir a instrução comum →']);
    avancar.className = 'da-seta';
    avancar.addEventListener('click', () => document.getElementById('rota-' + instrucao)?.focus());
    caminho.append(avancar);
  }
  const painel = criar('aside', { class: 'card', 'aria-label': 'Explicação e fontes' },
    criar('h2', {}, no.titulo),
    criar('p', { class: 'muted' }, no.dispositivo),
    criar('p', {}, no.explicacao),
    criar('ul', { class: 'da-fontes' }, no.fontes.map(([nome, href]) =>
      criar('li', {}, criar('a', { href, target: '_blank', rel: 'noopener' }, nome)))),
    acervo(no));
  area.replaceChildren(criar('div', { class: 'workspace da-visual' }, caminho, painel));
}

desenhar();
