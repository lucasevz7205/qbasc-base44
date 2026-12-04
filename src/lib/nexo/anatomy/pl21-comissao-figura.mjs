// Figura da prática do PL 2.1 · sala de reunião de uma Comissão, vista de cima.
// Objetos do assunto: painel de presença na Casa, mesa da Presidência com o Relator, bancada em
// ferradura com uma cadeira por membro, calendário de sessões com o prazo da Comissão e a parte do
// Relator, avulso com o carimbo do regime e as fichas de vista, avocação e recurso.
// Função pura: recebe o estado de estadoDaSala (o mesmo que corrige) e devolve o SVG. Cada peça
// mostra o que o aluno ajustou; a marca de certo ou errado só aparece quando o estado traz `ok`.
// Desenho plano e largo (16:10): tem de ser lido no tamanho condensado, ao lado dos comandos.

export const PL21_FIGURA = Object.freeze({ largura: 480, altura: 300 });

const n1 = valor => Math.round(valor * 10) / 10;
const classe = (base, ok) => base + (ok === true ? ' is-ok' : ok === false ? ' is-erro' : '');
const texto = valor => (valor === null || valor === undefined ? '–' : String(valor));

// Na legenda do calendário, o selo toma o lugar da amostra de cor depois de corrigir.
// Selo de correção: círculo com ✓ ou ✕ (não depende só da cor).
function marca(x, y, ok) {
  if (ok === null || ok === undefined) return '';
  const traco = ok ? 'M-4 0.5 L-1 3.5 L4.5 -3.5' : 'M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5';
  return `<g class="${classe('pl21-f-marca', ok)}" transform="translate(${x} ${y})"><circle r="8.5"/><path d="${traco}"/></g>`;
}

const grupo = (id, instrumento, conteudo) => (instrumento
  ? `<g class="${classe('pl21-f-peca', instrumento.ok)}" data-instrumento="${id}" data-valor="${texto(instrumento.valor)}"${instrumento.ok === null ? '' : ` data-ok="${instrumento.ok}"`}>${conteudo}</g>`
  : '');

// Cadeiras da bancada: três arcos da ferradura, aberta para a mesa. Ocupa-se do arco de dentro
// para o de fora.
export function cadeirasDa(membros) {
  const arcos = [{ rx: 48, ry: 100 }, { rx: 74, ry: 136 }, { rx: 100, ry: 172 }];
  const pesos = [226, 309, 393];
  const soma = pesos.reduce((a, b) => a + b, 0);
  const terceiro = Math.round(membros * pesos[0] / soma);
  const fora = Math.round(membros * pesos[2] / soma);
  const quantos = [terceiro, membros - terceiro - fora, fora];
  const raio = Math.max(3.6, Math.min(7.5, 150 / membros + 2.6));
  const cadeiras = [];
  arcos.forEach((arco, a) => {
    for (let i = 0; i < quantos[a]; i += 1) {
      const angulo = (12 + (156 * (i + 0.5)) / quantos[a]) * Math.PI / 180;
      cadeiras.push({ x: n1(116 + arco.rx * Math.cos(angulo)), y: n1(90 + arco.ry * Math.sin(angulo)), r: n1(raio) });
    }
  });
  return cadeiras;
}

function painelDaCasa(estado) {
  const peca = estado.instrumentos.abertura;
  if (!peca) return '';
  const fracao = peca.valor === null ? 0 : Math.min(1, peca.valor / estado.membros);
  return grupo('abertura', peca, `
    <rect class="pl21-f-painel" x="8" y="8" width="216" height="38" rx="5"/>
    <text class="pl21-f-rotulo" x="16" y="30">NA CASA</text>
    <text class="pl21-f-numero" x="${peca.ok === null ? 216 : 196}" y="32" text-anchor="end">${texto(peca.valor)}/${estado.membros}</text>
    <rect class="pl21-f-trilho" x="16" y="37" width="200" height="4" rx="2"/>
    <rect class="pl21-f-nivel" x="16" y="37" width="${n1(200 * fracao)}" height="4" rx="2"/>
    ${marca(210, 24, peca.ok)}`);
}

function bancada(estado) {
  const peca = estado.instrumentos.deliberacao;
  const ocupadas = peca?.valor ?? 0;
  const cadeiras = cadeirasDa(estado.membros).map((cadeira, i) => `<circle class="pl21-f-cadeira${i < ocupadas ? ' is-ocupada' : ''}" cx="${cadeira.x}" cy="${cadeira.y}" r="${cadeira.r}"/>`).join('');
  const mesa = `<g class="pl21-f-mesa"><circle cx="104" cy="56" r="6"/><circle class="pl21-f-relator" cx="130" cy="56" r="6"/><rect x="76" y="62" width="80" height="14" rx="3"/></g>`;
  if (!peca) return mesa + `<g>${cadeiras}</g>`;
  return mesa + grupo('deliberacao', peca, `${cadeiras}
    <text class="pl21-f-rotulo" x="116" y="${peca.ok === null ? 292 : 292}" text-anchor="middle">NO RECINTO ${texto(peca.valor)}/${estado.membros}</text>
    ${marca(214, 286, peca.ok)}`);
}

function calendario(estado) {
  const comissao = estado.instrumentos.comissao;
  const relator = estado.instrumentos.relator;
  const prazo = comissao?.valor ?? 0;
  const parte = relator?.valor ?? 0;
  let celulas = '';
  for (let i = 1; i <= 40; i += 1) {
    const x = 236 + ((i - 1) % 10) * 24;
    const y = 30 + Math.floor((i - 1) / 10) * 24;
    const tipo = (i <= prazo ? ' no-prazo' : '') + (i <= parte ? ' do-relator' : '');
    celulas += `<rect class="pl21-f-sessao${tipo}" x="${x}" y="${y}" width="22" height="22" rx="3"/>`;
    if (i === prazo) celulas += `<text class="pl21-f-fim" x="${x + 11}" y="${y + 16}" text-anchor="middle">${i}</text>`;
  }
  const legenda = (id, peca, x, rotulo, amostra) => grupo(id, peca, `
    ${peca?.ok === null || peca?.ok === undefined ? `<rect class="pl21-f-amostra ${amostra}" x="${x}" y="133" width="12" height="12" rx="2"/>` : marca(x + 6, 139, peca.ok)}
    <text class="pl21-f-rotulo" x="${x + 17}" y="144">${rotulo} ${texto(peca?.valor)}</text>`);
  return `<text class="pl21-f-rotulo" x="236" y="22">SESSÕES</text><g data-calendario="${prazo}/${parte}">${celulas}</g>
    ${legenda('comissao', comissao, 236, 'Comissão', 'no-prazo')}${legenda('relator', relator, 358, 'Relator', 'do-relator')}`;
}

function avulso(estado) {
  return `<g class="pl21-f-avulso" data-regime="${estado.regime}">
    <path class="pl21-f-folha" d="M236 160 H312 L330 178 V292 H236 Z"/><path class="pl21-f-dobra" d="M312 160 V178 H330"/>
    <path class="pl21-f-linhas" d="M246 190 H320 M246 202 H320 M246 214 H300"/>
    <g transform="rotate(-8 283 252)"><rect class="pl21-f-carimbo" x="240" y="238" width="86" height="26" rx="3"/>
    <text class="pl21-f-carimbo-texto" x="283" y="256" text-anchor="middle">${estado.carimbo}</text></g></g>`;
}

const FICHAS = {
  vista: { rotulo: 'VISTA', icone: 'M-8 -9 H8 L-8 9 H8 Z' },
  avocacao: { rotulo: 'AVOCAÇÃO', icone: 'M8 6 A9 9 0 1 0 -1 9 M8 6 L9 -2 M8 6 L1 3' },
  recurso: { rotulo: 'RECURSO', icone: 'M0 9 V-8 M-6 -2 L0 -9 L6 -2 M-9 9 H9' },
};

function fichas(estado) {
  return ['vista', 'avocacao', 'recurso'].filter(id => estado.instrumentos[id]).map((id, i) => {
    const x = 338 + i * 70;
    const peca = estado.instrumentos[id];
    return grupo(id, peca, `
      <rect class="pl21-f-ficha" x="${x}" y="160" width="66" height="132" rx="5"/>
      <path class="pl21-f-icone" transform="translate(${x + 33} 182)" d="${FICHAS[id].icone}"/>
      <text class="pl21-f-rotulo pl21-f-rotulo--ficha" x="${x + 33}" y="212" text-anchor="middle">${FICHAS[id].rotulo}</text>
      <text class="pl21-f-numero pl21-f-numero--ficha" x="${x + 33}" y="250" text-anchor="middle">${texto(peca.valor)}</text>
      <text class="pl21-f-unidade" x="${x + 33}" y="268" text-anchor="middle">sessões</text>
      ${marca(x + 33, 282, peca.ok)}`);
  }).join('');
}

/**
 * @param {ReturnType<import('../pl21-comissoes-practice.js').estadoDaSala>} estado
 * @param {{ titulo?: string }} [opcoes]
 */
export function pl21ComissaoFigura(estado, { titulo = 'Sala da Comissão' } = {}) {
  const { largura, altura } = PL21_FIGURA;
  return `<svg class="pl21-figura" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${titulo}" data-cena="comissao" data-membros="${estado.membros}">
    <rect class="pl21-f-fundo" x="1" y="1" width="${largura - 2}" height="${altura - 2}" rx="8"/>
    <path class="pl21-f-divisa" d="M230 8 V292"/>
    ${painelDaCasa(estado)}${bancada(estado)}${calendario(estado)}${avulso(estado)}${fichas(estado)}
  </svg>`;
}

// Descrição em texto do que a figura mostra, para leitor de tela e para a alternativa sem imagem.
export function descricaoDaSala(estado, rotulos) {
  return Object.entries(estado.instrumentos).map(([id, peca]) => `${rotulos[id]}: ${peca.valor === null ? 'não ajustado' : peca.valor}${peca.ok === true ? ' (certo)' : peca.ok === false ? ' (errado)' : ''}`).join('; ') + '.';
}
