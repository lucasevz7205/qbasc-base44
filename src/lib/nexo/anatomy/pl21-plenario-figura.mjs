// Figura da prática do PL 2.1 · o Plenário da Câmara, visto de cima (RICD, arts. 95 a 200).
// Objetos do assunto: painel eletrônico de presença, Mesa e hemiciclo, tribuna com o cronômetro do
// orador, réguas de sessões (interstício, adiamento, parecer às emendas, redação final), avulso com
// o carimbo do regime e a folha do requerimento de urgência com as assinaturas (ou a Ordem do Dia).
// Função pura: recebe o estado de estadoDoPlenario (o mesmo que corrige) e devolve o SVG. Cada peça
// mostra o que o aluno ajustou; a marca de certo ou errado só aparece quando o estado traz `ok`.
// Desenho plano e largo (16:10), para ser lido no tamanho condensado, ao lado dos comandos.
// Usa as classes pl21-f-* de nexo-pl21-practice.css, a folha da prática do PL 2.1.

export const PL21P_FIGURA = Object.freeze({ largura: 480, altura: 300 });

const n1 = valor => Math.round(valor * 10) / 10;
const classe = (base, ok) => base + (ok === true ? ' is-ok' : ok === false ? ' is-erro' : '');
const texto = valor => (valor === null || valor === undefined ? '–' : String(valor));

// Selo de correção: círculo com ✓ ou ✕ (não depende só da cor).
function marca(x, y, ok) {
  if (ok === null || ok === undefined) return '';
  const traco = ok ? 'M-4 0.5 L-1 3.5 L4.5 -3.5' : 'M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5';
  return `<g class="${classe('pl21-f-marca', ok)}" transform="translate(${x} ${y})"><circle r="8.5"/><path d="${traco}"/></g>`;
}

const grupo = (id, peca, conteudo) => `<g class="${classe('pl21-f-peca', peca.ok)}" data-instrumento="${id}" data-valor="${texto(peca.valor)}"${peca.ok === null ? '' : ` data-ok="${peca.ok}"`}>${conteudo}</g>`;

// Hemiciclo: quatro arcos de assentos voltados para a Mesa. Cada assento vale uma fração igual da
// composição (513 ÷ 57 = 9 Deputados); ocupa-se do arco de dentro para o de fora.
const ARCOS = [{ r: 40, n: 9 }, { r: 58, n: 13 }, { r: 76, n: 16 }, { r: 94, n: 19 }];
export function assentosDoPlenario() {
  return ARCOS.flatMap(arco => Array.from({ length: arco.n }, (_, i) => {
    const angulo = (12 + (156 * (i + 0.5)) / arco.n) * Math.PI / 180;
    return { x: n1(116 + arco.r * Math.cos(angulo)), y: n1(62 + arco.r * Math.sin(angulo)) };
  }));
}
const TOTAL_ASSENTOS = ARCOS.reduce((soma, arco) => soma + arco.n, 0);
export const assentosOcupados = (presentes, deputados) => (presentes ? Math.max(1, Math.min(TOTAL_ASSENTOS, Math.round(presentes * TOTAL_ASSENTOS / deputados))) : 0);

function plenario(estado) {
  const peca = estado.instrumentos.quorum;
  const ocupados = assentosOcupados(peca?.valor ?? 0, estado.deputados);
  const assentos = assentosDoPlenario().map((assento, i) => `<circle class="pl21-f-cadeira${i < ocupados ? ' is-ocupada' : ''}" cx="${assento.x}" cy="${assento.y}" r="4.6"/>`).join('');
  const mesa = '<g class="pl21-f-mesa"><rect x="92" y="52" width="48" height="11" rx="3"/></g>';
  if (!peca) {
    return `<rect class="pl21-f-painel" x="8" y="8" width="216" height="38" rx="5"/>
      <text class="pl21-f-rotulo" x="16" y="32">PLENÁRIO</text><text class="pl21-f-numero" x="216" y="33" text-anchor="end">${estado.deputados}</text>${mesa}<g>${assentos}</g>`;
  }
  const fracao = peca.valor === null ? 0 : Math.min(1, peca.valor / estado.deputados);
  return grupo('quorum', peca, `
    <rect class="pl21-f-painel" x="8" y="8" width="216" height="38" rx="5"/>
    <text class="pl21-f-rotulo" x="16" y="30">PRESENTES</text>
    <text class="pl21-f-numero" x="${peca.ok === null ? 216 : 196}" y="32" text-anchor="end">${texto(peca.valor)}/${estado.deputados}</text>
    <rect class="pl21-f-trilho" x="16" y="37" width="200" height="4" rx="2"/>
    <rect class="pl21-f-nivel" x="16" y="37" width="${n1(200 * fracao)}" height="4" rx="2"/>
    ${marca(210, 24, peca.ok)}${mesa}<g data-assentos="${ocupados}">${assentos}</g>`);
}

// Tribuna com microfone e cronômetro do orador: o setor cheio é o tempo de fala (volta de 10 min).
function tribuna(estado) {
  const peca = estado.instrumentos.fala;
  const movel = `<g class="pl21-f-tribuna"><path d="M42 206 V190"/><circle cx="42" cy="186" r="4.5"/><rect x="20" y="206" width="44" height="9" rx="2"/><path d="M26 215 H58 L54 286 H30 Z"/></g>`;
  const cx = 116; const cy = 238; const r = 38;
  let ticks = '';
  for (let i = 0; i < 10; i += 1) {
    const a = i * Math.PI / 5;
    ticks += `M${n1(cx + (r - 6) * Math.sin(a))} ${n1(cy - (r - 6) * Math.cos(a))} L${n1(cx + (r - 1.5) * Math.sin(a))} ${n1(cy - (r - 1.5) * Math.cos(a))} `;
  }
  const caixa = `<rect class="pl21-f-relogio-botao" x="${cx - 6}" y="${cy - r - 9}" width="12" height="8" rx="2"/><circle class="pl21-f-relogio" cx="${cx}" cy="${cy}" r="${r}"/><path class="pl21-f-relogio-ticks" d="${ticks.trim()}"/>`;
  if (!peca) return movel + caixa + `<circle class="pl21-f-relogio-eixo" cx="${cx}" cy="${cy}" r="3"/>`;
  const fracao = peca.valor === null ? 0 : Math.min(1, peca.valor / peca.max);
  const a = fracao * 2 * Math.PI;
  const raio = r - 8;
  const setor = fracao >= 1
    ? `<circle class="pl21-f-setor" cx="${cx}" cy="${cy}" r="${raio}"/>`
    : fracao > 0
      ? `<path class="pl21-f-setor" d="M${cx} ${cy} V${cy - raio} A${raio} ${raio} 0 ${fracao > 0.5 ? 1 : 0} 1 ${n1(cx + raio * Math.sin(a))} ${n1(cy - raio * Math.cos(a))} Z"/>`
      : '';
  return movel + grupo('fala', peca, `${caixa}${setor}<circle class="pl21-f-relogio-eixo" cx="${cx}" cy="${cy}" r="3"/>
    <text class="pl21-f-rotulo" x="192" y="214" text-anchor="middle">ORADOR</text>
    <text class="pl21-f-numero pl21-f-numero--ficha" x="192" y="248" text-anchor="middle">${texto(peca.valor)}</text>
    <text class="pl21-f-unidade" x="192" y="266" text-anchor="middle">min</text>
    ${marca(192, 282, peca.ok)}`);
}

// Réguas de sessões: uma linha por prazo do caso, vinte sessões cada, preenchidas até o valor.
const REGUAS = [['intersticio', 'Interstício'], ['adiamento', 'Adiamento'], ['parecerEmendas', 'Emendas'], ['redacao', 'Redação']];
function reguas(estado) {
  const linhas = REGUAS.filter(([id]) => estado.instrumentos[id]).map(([id, rotulo], linha) => {
    const peca = estado.instrumentos[id];
    const y = 32 + linha * 27;
    let tiques = '';
    for (let i = 0; i < 20; i += 1) tiques += `<rect class="pl21-f-tique${peca.valor !== null && i < peca.valor ? ' is-cheio' : ''}" x="${310 + i * 6}" y="${y}" width="4.8" height="17" rx="1"/>`;
    return grupo(id, peca, `
      <text class="pl21-f-rotulo pl21-f-rotulo--regua" x="236" y="${y + 13}">${rotulo}</text>${tiques}
      <text class="pl21-f-numero pl21-f-numero--regua" x="${peca.ok === null ? 470 : 452}" y="${y + 14}" text-anchor="end">${texto(peca.valor)}</text>
      ${marca(463, y + 8.5, peca.ok)}`);
  }).join('');
  return `<text class="pl21-f-rotulo" x="236" y="22">SESSÕES</text>${linhas}`;
}

function avulso(estado) {
  return `<g class="pl21-f-avulso" data-regime="${estado.regime}">
    <path class="pl21-f-folha" d="M236 160 H312 L330 178 V292 H236 Z"/><path class="pl21-f-dobra" d="M312 160 V178 H330"/>
    <path class="pl21-f-linhas" d="M246 190 H320 M246 202 H320 M246 214 H300"/>
    <g transform="rotate(-8 283 252)"><rect class="pl21-f-carimbo" x="238" y="238" width="90" height="26" rx="3"/>
    <text class="pl21-f-carimbo-texto" x="283" y="256" text-anchor="middle">${estado.carimbo}</text></g></g>`;
}

// Folha do requerimento de urgência com as assinaturas; sem requerimento no caso, a Ordem do Dia.
function requerimento(estado) {
  const id = ['apoio', 'apoioNacional'].find(nome => estado.instrumentos[nome]);
  if (!id) {
    return `<g class="pl21-f-pauta"><rect class="pl21-f-ficha" x="338" y="160" width="134" height="132" rx="5"/>
      <text class="pl21-f-rotulo" x="405" y="184" text-anchor="middle">ORDEM DO DIA</text>
      <path class="pl21-f-pauta-linhas" d="M352 204 H458 M352 222 H458 M352 240 H458 M352 258 H430"/>
      <path class="pl21-f-icone" d="M352 270 H366 M352 276 H362"/></g>`;
  }
  const peca = estado.instrumentos[id];
  return grupo(id, peca, `
    <rect class="pl21-f-ficha" x="338" y="160" width="134" height="132" rx="5"/>
    <path class="pl21-f-icone" transform="translate(405 177)" d="M-9 6 C-5 -8 -2 8 2 -2 S7 6 10 -5 M-10 11 H11"/>
    <text class="pl21-f-rotulo pl21-f-rotulo--ficha" x="405" y="206" text-anchor="middle">REQUERIMENTO</text>
    <text class="pl21-f-unidade" x="405" y="219" text-anchor="middle">de urgência</text>
    <text class="pl21-f-numero pl21-f-numero--ficha" x="405" y="250" text-anchor="middle">${texto(peca.valor)}</text>
    <text class="pl21-f-unidade" x="405" y="265" text-anchor="middle">de ${estado.deputados} assinam</text>
    ${marca(405, 280, peca.ok)}`);
}

/**
 * @param {ReturnType<import('../pl21-plenario-practice.js').estadoDoPlenario>} estado
 * @param {{ titulo?: string }} [opcoes]
 */
export function pl21PlenarioFigura(estado, { titulo = 'Plenário da Câmara' } = {}) {
  const { largura, altura } = PL21P_FIGURA;
  return `<svg class="pl21-figura" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${titulo}" data-cena="plenario" data-deputados="${estado.deputados}">
    <rect class="pl21-f-fundo" x="1" y="1" width="${largura - 2}" height="${altura - 2}" rx="8"/>
    <path class="pl21-f-divisa" d="M230 8 V292"/>
    ${plenario(estado)}${tribuna(estado)}${reguas(estado)}${avulso(estado)}${requerimento(estado)}
  </svg>`;
}

// Descrição em texto do que a figura mostra, para leitor de tela e para a alternativa sem imagem.
export function descricaoDoPlenario(estado, rotulos) {
  return Object.entries(estado.instrumentos).map(([id, peca]) => `${rotulos[id]}: ${peca.valor === null ? 'não ajustado' : peca.valor}${peca.ok === true ? ' (certo)' : peca.ok === false ? ' (errado)' : ''}`).join('; ') + '.';
}
