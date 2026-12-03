// Trilho do RF 1 (pipeline de transcrição no tempo): uma fileira de estações na frente da mesa da
// estação de transcrição, uma por etapa, cada uma com o objeto real da etapa (microfone, pinos de
// amostra, arquivo, quadros, espectrograma, filtros Mel, chip do codificador, tokens, fones do
// revisor, livro do registro…) e a plaquinha com a posição.
//
// O desenho não recebe gabarito. Recebe só a sequência que está na mesa (a do exemplo ou a que o
// aluno montou) e o estado de cada estação: 'neutro', 'aceso' (passo do exemplo), 'ok' ou 'erro'
// (depois de verificar, pela mesma correção que gera o placar). Função pura.

import { cylinder, depthOf, faceTextSvg, groupSvg, lineSvg, ring, segment, slabOf, solidSvg, topMatrix } from './iso-kit.mjs';

export const TRILHO = Object.freeze({ x0: -86, x1: 108, y: 18, z: 5 });
const SOCO = 1;

const TOM_DA_LINHA = { neutro: 'mid', aceso: 'hi', ok: 'green', erro: 'red' };

// ---------- vocabulário: cada objeto em coordenadas locais (x de -10 a 10, y de -6 a 6) ----------
// `f` traz laje, coluna, linha, aro, texto e A (o tom de destaque, que muda com o estado).
const barras = (f, alturas, { x0 = -9.5, passo = 2.1, tom = () => 'mid' } = {}) => alturas.map((h, i) =>
  f.laje(x0 + i * passo, -0.8, 1.3, 1.6, SOCO, h, tom(i, h))).join('');

const tela = (f, { linhas = [], tomLinhas = 'hi', moldura = 'mid' } = {}) => {
  let svg = f.laje(-3, -3, 6, 4, SOCO, 1, 'mid') + f.laje(-1, -1.6, 2, 1.2, SOCO + 1, 2.4, moldura);
  svg += f.laje(-9, -1.4, 18, 1.4, SOCO + 3.4, 11, 'mid');
  linhas.forEach(([x1, tom], i) => { svg += f.linha([-7, 0.05, SOCO + 12 - i * 2.6], [x1, 0.05, SOCO + 12 - i * 2.6], tom ?? tomLinhas); });
  return svg;
};

const tecla = (f, glifo) => f.laje(-7, -5, 14, 10, SOCO, 3.4, 'mid') + f.laje(-6, -4, 12, 8, SOCO + 3.4, 0.8, f.A)
  + f.texto([0, 1.6], SOCO + 4.25, glifo, 6.4);

const DESENHOS = {
  // Microfone de mesa: base, haste, cápsula com grade.
  microfone: f => f.coluna(0, 0, SOCO, 1.4, 5, 'mid') + f.coluna(0, 0, SOCO + 1.4, 7, 0.7, 'mid')
    + f.coluna(0, 0, SOCO + 8.4, 5, 2.6, f.A) + f.coluna(0, 0, SOCO + 13.4, 1.2, 2.8, 'mid')
    + [0, 1].map(g => f.linha([-2.6, 0, SOCO + 10 + g * 1.8], [2.6, 0, SOCO + 10 + g * 1.8], 'lo')).join(''),
  // Amostragem: pinos de medida ao longo da onda, com a cabeça na amplitude medida.
  amostras: f => f.laje(-10, -1.5, 20, 3, SOCO, 0.6, 'lo') + [...Array(8).keys()].map(i => {
    const x = -8.75 + i * 2.5;
    const h = 3 + 4.6 * (1 + Math.sin(i * 0.8 + 0.3));
    return f.coluna(x, 0, SOCO + 0.6, h, 0.32, 'mid') + f.coluna(x, 0, SOCO + 0.6 + h, 0.8, 0.85, f.A);
  }).join(''),
  // Quantização: os mesmos pinos presos às linhas de nível de uma régua ao fundo.
  niveis: f => f.laje(-10, -4.6, 20, 1, SOCO, 13.4, 'lo')
    + [3.5, 7, 10.5].map(z => f.linha([-10, -3.55, SOCO + z], [10, -3.55, SOCO + z], 'mid')).join('')
    + [...Array(8).keys()].map(i => {
      const bruto = 3 + 4.6 * (1 + Math.sin(i * 0.8 + 0.3));
      const h = Math.min(10.5, Math.max(3.5, Math.round(bruto / 3.5) * 3.5));
      return f.laje(-9.35 + i * 2.5, -0.6, 1.2, 1.2, SOCO, h, f.A);
    }).join(''),
  // Arquivo de áudio em pé: folha com a dobra no canto e as linhas do cabeçalho.
  arquivo: f => f.laje(-6, -1.2, 12, 2.4, SOCO, 15, 'hi') + f.laje(2.4, -1.25, 3.6, 2.5, SOCO + 11.4, 3.6, 'lo')
    + [4, 6.4, 8.8].map(z => f.linha([-4.2, 1.25, SOCO + z], [3.6, 1.25, SOCO + z], 'lo')).join('')
    + f.laje(-4.4, 1.2, 5, 0.4, SOCO + 11, 2, f.A),
  // Quadros: a onda e três janelas sobrepostas que avançam em passos menores que a largura.
  quadros: f => barras(f, [2, 4.6, 6.8, 3.2, 7.6, 5.4, 2.6, 6.2, 4, 2.4])
    + [0, 1, 2].map(i => {
      const a = -10 + i * 4;
      const b = a + 10;
      const z = SOCO + 9.5 + i * 1.6;
      return f.linha([a, -2, SOCO], [a, -2, z], f.L) + f.linha([a, -2, z], [b, -2, z], f.L) + f.linha([b, -2, z], [b, -2, SOCO], f.L);
    }).join('')
    // Pés das janelas na mesa: a última janela, a que está sendo cortada agora, em destaque.
    + [0, 1, 2].map(i => f.laje(-10.5 + i * 4, -2.5, 1, 1, SOCO, 0.8, i === 2 ? f.A : 'mid')).join(''),
  // Espectrograma: grade tempo × frequência; as faixas fortes (formantes) ficam mais altas.
  espectrograma: f => f.laje(-10, -6, 20, 12, SOCO, 0.8, 'lo') + [...Array(6).keys()].flatMap(i => [...Array(4).keys()].map(j => {
    const forte = (j === 1 && i !== 3) || (j === 3 && i % 2 === 0);
    return f.laje(-9.2 + i * 3.1, -5.2 + j * 2.7, 2.6, 2.2, SOCO + 0.8, forte ? 2.4 : 0.6 + 0.3 * ((i + j) % 2), forte ? f.A : 'lo');
  })).join(''),
  // Banco de filtros Mel: triângulos cada vez mais largos sobre a placa de frequências.
  mel: f => f.laje(-10, -5, 20, 10, SOCO, 1, 'lo') + [[-9, 2], [-7, 2.6], [-4.4, 3.4], [-1, 4.4], [3.4, 5.6]].map(([x, w]) =>
    f.linha([x, 0, SOCO + 1], [x + w / 2, 0, SOCO + 9], f.L) + f.linha([x + w / 2, 0, SOCO + 9], [x + w, 0, SOCO + 1], f.L)).join('')
    + f.laje(-10, 4.2, 20, 0.8, SOCO + 1, 1.2, f.A),
  // Pacotes de áudio num cabo, um atrás do outro.
  pacotes: f => f.laje(-10, -0.4, 20, 0.8, SOCO, 0.8, 'lo') + [-9, -4, 1, 6].map((x, i) =>
    f.laje(x, -1.6, 3.2, 3.2, SOCO + 0.8, 3.2, i === 3 ? f.A : 'mid')).join(''),
  // Detecção de voz: a fala fica, o silêncio do meio é cortado rente à mesa.
  vad: f => barras(f, [5, 8, 6.4, 3.6, 0.3, 0.3, 0.3, 4.4, 7.2, 5.6], { tom: (i, h) => (h < 1 ? 'lo' : f.A) })
    + f.laje(-1.2, -3, 0.5, 6, SOCO, 8, 'mid') + f.laje(4.8, -3, 0.5, 6, SOCO, 8, 'mid'),
  // Livro de consulta aberto: glossário com nomes e siglas da Casa.
  glossario: f => f.laje(-9, -5, 18, 10, SOCO, 1.4, 'mid') + f.laje(-8.4, -4.4, 8, 8.8, SOCO + 1.4, 0.6, 'hi')
    + f.laje(0.4, -4.4, 8, 8.8, SOCO + 1.4, 0.6, 'hi') + f.laje(3.6, 3.6, 1.2, 1.4, SOCO + 2, 0.4, f.A)
    + [0, 1, 2, 3].map(i => f.linha([-7.4, -3 + i * 2, SOCO + 2.05], [-1.4, -3 + i * 2, SOCO + 2.05], i < 2 ? f.L : 'lo')).join(''),
  // Chip do codificador: corpo, plaqueta de topo e pinos dos dois lados.
  codificador: f => [-5, -2, 1, 4].map(x => f.laje(x, -6, 1, 1.4, SOCO, 1.2, 'lo') + f.laje(x, 4.6, 1, 1.4, SOCO, 1.2, 'lo')).join('')
    + f.laje(-7, -4.8, 14, 9.6, SOCO + 0.6, 3, 'mid') + f.laje(-4, -2.6, 8, 5.2, SOCO + 3.6, 0.5, f.A),
  // Tokens: pedaços de palavra de larguras diferentes; o último, recém-escrito, em destaque.
  tokens: f => [[-10, 3.4], [-6, 4.6], [-0.8, 2.6], [2.4, 4], [7, 3]].map(([x, w], i, todos) =>
    f.laje(x, -1.6, w, 3.2, SOCO, i === todos.length - 1 ? 6 : 4, i === todos.length - 1 ? f.A : 'hi')).join(''),
  // Tela com o texto devolvido inteiro.
  legenda: f => tela(f, { linhas: [[7, f.L], [5, f.L], [6.4, f.L]], moldura: f.A }),
  // Hipótese parcial: linhas apagadas e o cursor piscando no fim.
  parcial: f => tela(f, { linhas: [[4, 'lo'], [1, 'lo']] }) + f.laje(1.6, -0.2, 1.2, 0.5, SOCO + 7.6, 2.4, f.A),
  // Corte de segmento: uma lâmina atravessa a onda na pausa.
  corte: f => barras(f, [4.6, 7, 5.2, 6, 0.3, 0.3, 0.3, 3.8, 6.6, 4.4]) + f.laje(-0.2, -4, 0.8, 8, SOCO, 13, f.A),
  // Resultado final: a tela com o texto e o carimbo de fixo.
  final: f => tela(f, { linhas: [[7, 'hi'], [5.4, 'hi']] }) + f.coluna(6.4, 1.8, SOCO, 1, 2.2, f.A),
  // Segmentação: a fala em três trechos, com as divisas nas trocas de voz.
  segmentos: f => barras(f, [5, 6.4, 4.4, 2.6, 7.4, 8, 6, 3.4, 4.8, 5.6])
    + [-3.2, 5.2].map(x => f.laje(x, -3.4, 0.5, 6.8, SOCO, 10, f.A)).join(''),
  // Embeddings: um vetor de tamanho fixo por trecho, como pilhas de quatro blocos.
  vetores: f => [-6, 0, 6].map((x, k) => [0, 1, 2, 3].map(n =>
    f.laje(x - 1.6, -1.6, 3.2, 3.2, SOCO + n * 3.3, 3, n === 3 ? f.A : (n + k) % 2 ? 'hi' : 'mid')).join('')).join(''),
  // Agrupamento: dois aros na mesa, cada um com os vetores parecidos dentro.
  grupos: f => f.aro(-5, 0, 4.6, SOCO, f.L) + f.aro(5, 0, 4.6, SOCO, f.L)
    + [[-6.6, -1.4], [-3.6, -1.8], [-5, 1.8], [3.4, -1.2], [6.6, -1.6], [5, 2]].map(([x, y]) => f.coluna(x, y, SOCO, 3.2, 1.1, 'hi')).join('')
    // Etiqueta de cada grupo (o centro do aro), em destaque.
    + [-5, 5].map(x => f.coluna(x, -0.1, SOCO, 1.2, 0.8, f.A)).join(''),
  // Pós-processamento: régua do tempo com os marcadores das fronteiras ajustadas.
  regua: f => f.laje(-10, -2, 20, 4, SOCO, 1, 'mid') + [...Array(9).keys()].map(i =>
    f.linha([-8 + i * 2, 2.05, SOCO + 1], [-8 + i * 2, 2.05, SOCO + (i % 4 === 0 ? 0.2 : 0.55)], 'lo')).join('')
    + [-3, 4.4].map(x => f.laje(x - 0.4, -2.6, 0.8, 5.2, SOCO + 1, 7, f.A)).join(''),
  // Turnos rotulados: faixa do tempo com os blocos A, B e A.
  rotulos: f => f.laje(-10, -3, 20, 6, SOCO, 0.6, 'lo') + [[-9.6, 6, 'A', 'mid'], [-3.2, 5.4, 'B', f.A], [2.6, 7, 'A', 'mid']].map(([x, w, letra, tom]) =>
    f.laje(x, -2.4, w, 4.8, SOCO + 0.6, 1.4, tom) + f.texto([x + w / 2, 1.1], SOCO + 2.05, letra, 3.4)).join(''),
  // Crachá do orador: cartão em pé com presilha, foto e o visto de conferência.
  cracha: f => f.laje(-5, -0.8, 10, 1.6, SOCO, 12, 'hi') + f.laje(-1.5, -0.9, 3, 1.8, SOCO + 12, 2, f.A)
    + f.laje(-3.6, 0.8, 3, 0.3, SOCO + 5.6, 3.6, 'lo') + [0, 1].map(i => f.linha([0.6, 0.85, SOCO + 8.4 - i * 1.8], [3.8, 0.85, SOCO + 8.4 - i * 1.8], 'lo')).join('')
    + f.linha([-3.4, 0.85, SOCO + 3.4], [-2, 0.85, SOCO + 2], f.L) + f.linha([-2, 0.85, SOCO + 2], [1.6, 0.85, SOCO + 4.6], f.L),
  // Teclas de formatação do editor: sinais, maiúsculas e forma escrita.
  pontuacao: f => tecla(f, ', .'),
  maiusculas: f => tecla(f, 'Aa'),
  itn: f => tecla(f, '5º'),
  // Fones do revisor: duas conchas e o arco por cima.
  fone: f => f.coluna(-6, 0, SOCO, 3.4, 2.6, 'mid') + f.coluna(6, 0, SOCO, 3.4, 2.6, 'mid')
    + f.coluna(-6, 0, SOCO + 3.4, 0.6, 1.8, f.A) + f.coluna(6, 0, SOCO + 3.4, 0.6, 1.8, f.A)
    + [...Array(9).keys()].map(k => {
      const t = Math.PI * (k / 8);
      return f.laje(-6 * Math.cos(t) - 0.6, -0.6, 1.2, 1.2, SOCO + 3.4 + 7.5 * Math.sin(t), 1.2, 'mid');
    }).join(''),
  // Escore de confiança: tela com um trecho marcado para o revisor.
  confianca: f => tela(f, { linhas: [[7, 'mid'], [6, 'mid'], [5, 'mid']] }) + f.laje(-7.4, -0.05, 12, 0.3, SOCO + 8.6, 1.8, f.A),
  // Edição limpa: folha deitada com uma palavra riscada e a borracha.
  edicao: f => f.laje(-8, -5, 16, 10, SOCO, 0.6, 'hi') + [-3, -0.6, 1.8, 4.2].map(y => f.linha([-6.4, y, SOCO + 0.65], [y === -0.6 ? -1 : 5, y, SOCO + 0.65], 'lo')).join('')
    + f.linha([-6.4, -0.6, SOCO + 0.7], [-1, -0.6, SOCO + 0.7], f.L) + f.laje(1.4, -2.8, 6, 3, SOCO + 0.6, 2.4, f.A),
  // Registro: volume encadernado, com o selo de publicado.
  registro: f => f.laje(-8, -5.5, 16, 11, SOCO, 4, 'mid') + f.laje(-7.6, -5.1, 15.2, 10.2, SOCO + 4, 0.5, 'hi')
    + f.laje(-8.4, -5.5, 1.4, 11, SOCO, 4.6, 'lo') + f.coluna(1.6, 0, SOCO + 4.5, 0.8, 2.6, f.A)
    + f.laje(4.6, 5.4, 1.2, 0.4, SOCO - 0.6, 4.4, 'mid'),
};

export const OBJETOS_DO_TRILHO = Object.freeze(Object.keys(DESENHOS));

const CLASSE = { neutro: '', aceso: ' rf-trilho--aceso', ok: ' rf-trilho--ok', erro: ' rf-trilho--erro' };

function objetoSvg(p, { objeto, x: ox, y: oy, z: oz, escala: s, estado }) {
  const desenhar = DESENHOS[objeto];
  if (!desenhar) throw new Error('objeto do trilho desconhecido: ' + objeto);
  const A = 'destaque';
  const L = TOM_DA_LINHA[estado];
  const tomReal = tom => (tom === A ? (estado === 'neutro' ? 'mid' : 'hi') : tom);
  const classe = tom => 'rf-trilho-peca' + (tom === A ? CLASSE[estado] : '');
  const laje = (x, y, w, d, z, h, tom = 'hi') => solidSvg(
    slabOf({ x: ox + x * s, y: oy + y * s, w: w * s, d: d * s, r: Math.min(0.4 * s, w * s * 0.4, d * s * 0.4) }, oz + z * s, h * s, p, 4, 0.1),
    { tone: tomReal(tom), crease: 'faint', lit: tom === A && estado === 'aceso', className: classe(tom) },
  );
  const coluna = (x, y, z, h, r, tom = 'hi') => solidSvg(
    cylinder(ox + x * s, oy + y * s, r * s, oz + z * s, h * s, p, 18, 0.1),
    { tone: tomReal(tom), crease: 'faint', lit: tom === A && estado === 'aceso', className: classe(tom) },
  );
  const ponto = ([x, y, z]) => [ox + x * s, oy + y * s, oz + z * s];
  const linha = (a, b, tom = 'mid') => lineSvg(segment(ponto(a), ponto(b), p), { tone: tom });
  const aro = (x, y, r, z, tom = 'mid') => lineSvg(ring(ox + x * s, oy + y * s, r * s, oz + z * s, p), { tone: tom });
  const texto = ([x, y], z, glifo, tamanho) => faceTextSvg(topMatrix([ox + x * s, oy + y * s], oz + z * s, p), glifo,
    { size: Number((tamanho * s).toFixed(2)), tone: 'hi', anchor: 'middle' });
  return groupSvg(desenhar({ laje, coluna, linha, aro, texto, A, L }), { class: 'rf-trilho-objeto', 'data-objeto': objeto, 'data-estado': estado });
}

/**
 * Trilho completo: o trilho, um soco por estação, o objeto da etapa e a plaquinha da posição.
 * @param {object} p  projeção
 * @param {Array<{objeto: string, estado?: 'neutro'|'aceso'|'ok'|'erro'}>} estacoes  na ordem da mesa
 */
export function trilhoSvg(p, estacoes) {
  const { x0, x1, y, z } = TRILHO;
  const n = estacoes.length;
  const passo = (x1 - x0) / n;
  const escala = Math.min(1.6, (passo - 2) / 20);
  const meia = 6.6 * escala; // meia profundidade do soco
  const pecas = [];
  // Trilho: régua comprida sob as estações, com as setas do tempo entre elas.
  let base = solidSvg(slabOf({ x: x0 - 2, y: y - meia - 1.4, w: x1 - x0 + 4, d: meia * 2 + 9.4, r: 1.4 }, z, 0.8, p, 6, 0.2), { tone: 'mid', crease: 'faint' });
  const yPlaca = y + meia + 1;
  for (let i = 1; i < n; i += 1) {
    const xs = x0 + passo * i;
    base += lineSvg(segment([xs - 1.8, yPlaca + 1, z + 0.82], [xs + 0.8, yPlaca + 3, z + 0.82], p), { tone: 'mid' })
      + lineSvg(segment([xs + 0.8, yPlaca + 3, z + 0.82], [xs - 1.8, yPlaca + 5, z + 0.82], p), { tone: 'mid' });
  }
  pecas.push({ depth: -Infinity, svg: base });
  estacoes.forEach((estacao, i) => {
    const cx = x0 + passo * (i + 0.5);
    const estado = estacao.estado ?? 'neutro';
    const soco = solidSvg(slabOf({ x: cx - passo / 2 + 1.2, y: y - meia, w: passo - 2.4, d: meia * 2, r: 1 }, z + 0.8, 0.8, p, 6, 0.2), { tone: 'lo', crease: 'faint' });
    const placa = solidSvg(slabOf({ x: cx - 5, y: yPlaca, w: 10, d: 6, r: 0.8 }, z + 0.8, 0.6, p, 4, 0.1),
      { tone: 'mid', crease: 'faint', className: 'rf-trilho-placa' })
      + faceTextSvg(topMatrix([cx, yPlaca + 4.6], z + 1.42, p), String(i + 1), { size: 5.4, tone: 'hi', anchor: 'middle' });
    const objeto = objetoSvg(p, { objeto: estacao.objeto, x: cx, y, z: z + 1.6, escala, estado });
    pecas.push({ depth: depthOf([cx, y - 2, z], p), svg: soco + objeto + placa });
  });
  return groupSvg(pecas.sort((a, b) => a.depth - b.depth).map(peca => peca.svg).join(''), { class: 'rf-trilho', 'data-estacoes': n });
}

// Estados das estações num SVG gerado, para os testes.
export function estadosNoSvg(svg) {
  return [...svg.matchAll(/class="rf-trilho-objeto" data-objeto="([^"]+)" data-estado="([^"]+)"/g)].map(m => ({ objeto: m[1], estado: m[2] }));
}
