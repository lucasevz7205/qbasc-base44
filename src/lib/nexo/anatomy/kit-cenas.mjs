// Cenas temáticas das bancadas por Tópico (TI 1.1, CP 9, CP 10, RF 1.5 a 1.7).
// Regra de verossimilhança: a figura mostra os objetos reais do assunto. A mecânica de cada prática
// (bandejas, balança, postes, trilho, painel) fica na frente; a cena fica ao fundo da bancada.
// Cada cena devolve `fundo` (profundidade extra da base), `altura` (para enquadrar), `altos(largura)`
// (pontos [x, altura] das peças altas, para o enquadramento justo) e `svg(p, ctx)`.
// A cena não recebe gabarito. Função pura: mesmo contexto → mesmo SVG.

import { FAIXA_N } from './rf-faixas.mjs';
import {
  cylinder, faceTextSvg, groupSvg, lineSvg, planOutline, segment, sideMatrix, slabOf, solidSvg, topMatrix,
} from './iso-kit.mjs';

const Z0 = 5; // topo da base (H_BASE da bancada)
const curto = (texto, max) => (texto.length > max ? texto.slice(0, max - 1) + '…' : texto);


// Painel fino colado a uma face voltada ao observador (+y), sem rotular o gabarito.
function painel(p, { x, y, w, z, h, tom = 'mid', d = 0.7, className }) {
  return solidSvg(slabOf({ x, y, w, d, r: 0.3 }, z, h, p, 4, 0.1), { tone: tom, crease: 'faint', className });
}

// Janela do Word: título, guias, faixa de opções com grupos, régua e página com texto.
// A janela reage ao estado dos controles da prática (guia aberta, modo de exibição, painel de
// navegação, movimento de página) e a página mostra o objeto do assunto (arquivo, foto, vídeo,
// título, estrutura de tópicos, caixa de diálogo). Tudo sai do estado escolhido, nunca do gabarito.
const GUIAS = ['Arquivo', 'Início', 'Inserir', 'Layout', 'Revisão', 'Exibir'];
const GUIA_DO_ESTADO = Object.freeze({ inserir: 'Inserir', exibir: 'Exibir', backstage: 'Arquivo' });
// Controles cujo estado vira um objeto desenhado na página.
const COM_OBJETO = Object.freeze(['tecla', 'formato', 'guias', 'video', 'nivel', 'efeito']);
const LARGURA_DO_OBJETO = 40;

const LETRA = 0.64; // largura de uma letra da fonte do kit, em corpos

// Objeto do documento que o estado faz aparecer no canto da página; `{ x, y, z }` é o canto
// inferior esquerdo da área. Sem objeto (ex.: nenhuma tecla), a área fica marcada por um contorno.
function objetoDoDocumento(p, v, { x, y, z }) {
  const caixa = (dx, dz, w, h, tom, d = 0.6, className) => painel(p, { x: x + dx, y, w, z: z + dz, h, tom, d, className });
  const texto = (dx, dz, conteudo, size = 3, tone = 'mid', d = 0.6) => faceTextSvg(sideMatrix([x + dx, y + d + 0.2], z + dz, p, 'left'), conteudo, { size, tone });
  const L = LARGURA_DO_OBJETO;
  let svg = '';
  if (v.tecla === 'f12') {
    svg += caixa(0, 0, L, 23, 'mid', 1) + caixa(0, 19, L, 4, 'lo', 1.5);
    svg += texto(2, 19.9, 'Salvar como', 3, 'hi', 1.5);
    svg += caixa(3, 10, L - 6, 5.4, 'hi', 1.5) + texto(4.4, 11.2, 'Documento1', 3, 'mid', 1.5);
    svg += caixa(L - 16, 2, 13, 5, 'lo', 1.5) + texto(L - 14.6, 3.2, 'Salvar', 2.8, 'hi', 1.5);
  } else if (v.formato) {
    // Arquivo com a extensão do formato; AutoRecuperação deixa cópias de versão atrás dele.
    if (v.autorecuperacao === 'ligada') svg += caixa(11, 4, 22, 20, 'lo', 0.4) + caixa(7, 3, 22, 20, 'lo', 0.7);
    svg += caixa(0, 1, 22, 22, 'mid', 1) + texto(3.4, 9.4, v.formato === 'rtf' ? '.rtf' : '.txt', 5.6, 'hi', 1);
  } else if (v.guias) {
    // Foto sendo movida; as guias dinâmicas aparecem como linhas tracejadas alinhadas ao texto.
    svg += caixa(12, 5, 18, 14, 'mid', 1) + caixa(14, 7, 14, 10, 'lo', 1.4);
    if (v.guias === 'ligadas') {
      for (const gx of [12, 30]) svg += lineSvg(segment([x + gx, y + 1.6, z - 1], [x + gx, y + 1.6, z + 22], p), { tone: 'mid', dashed: true });
    }
  } else if (v.video) {
    if (v.video === 'incorporado') {
      svg += caixa(2, 3, L - 4, 19, 'lo', 1) + caixa(15.5, 9, 9, 9, 'hi', 1.5) + texto(5, 4.4, 'Vídeo no texto', 2.8, 'hi', 1);
    } else {
      svg += texto(0, 11, 'https://…', 3.2, 'mid', 0.2);
      svg += lineSvg(segment([x, y + 0.5, z + 10], [x + 24, y + 0.5, z + 10], p), { tone: 'mid' });
    }
  } else if (v.nivel) {
    const aberto = v.nivel === 'expandido';
    svg += texto(0, 19, (aberto ? '– ' : '+ ') + 'Capítulo 2', 3.4, 'hi', 0.2);
    if (aberto) ['2.1 Escopo', '2.2 Prazos', '2.3 Anexos'].forEach((titulo, i) => { svg += texto(4, 12.4 - i * 5.8, titulo, 3, 'mid', 0.2); });
  } else if (v.efeito) {
    if (v.efeito === 'aplicado') svg += caixa(0, 8, L, 11, 'lo', 1) + texto(4, 10.6, 'Título', 6.4, 'hi', 1);
    else svg += texto(0, 11, 'Título', 5.2, 'mid', 0.2);
  }
  return svg;
}

const word = {
  fundo: 22,
  larguraMin: 164,
  altura: 66,
  altos: largura => { const W = Math.max(largura - 14, 150); return [[-W / 2, 62], [W / 2, 62]]; },
  svg(p, { largura, meiaP, indicadores = [], estado = {} }) {
    const v = estado;
    const W = Math.max(largura - 14, 150);
    const x0 = -W / 2;
    const y = -meiaP - 12; // face de trás da janela
    const yf = y + 3; // face voltada ao observador
    const leitura = v.modo === 'leitura';
    const web = v.modo === 'web';
    let svg = solidSvg(slabOf({ x: x0, y, w: W, d: 3, r: 1.5 }, Z0, 62, p, 6, 0.4), { tone: 'mid', crease: 'faint', className: 'kit-cena kit-cena-word' });
    // Barra de título com os três botões da janela.
    svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 56, h: 4.5, tom: 'lo' });
    for (let i = 0; i < 3; i += 1) svg += painel(p, { x: x0 + W - 15 + i * 4.4, y: yf + 0.7, w: 2.8, z: Z0 + 57.2, h: 2.2, tom: 'hi', d: 0.4 });
    svg += faceTextSvg(sideMatrix([x0 + 4, yf + 1.1], Z0 + 57.2, p, 'left'), leitura ? 'Documento1 – Modo de Leitura' : 'Documento1 – Word', { size: 2.8, tone: 'mid' });
    if (leitura) {
      // Modo de Leitura: as ferramentas de edição saem da tela; sobra uma barra mínima.
      svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 50.6, h: 4.6, tom: 'lo', d: 0.7 });
      svg += faceTextSvg(sideMatrix([x0 + 4, yf + 1.1], Z0 + 51.8, p, 'left'), 'Ferramentas   Exibir', { size: 2.6, tone: 'mid' });
    } else {
      // Guias (Arquivo, Início, Inserir…): a ativa é a que o estado abriu; sem estado, a Início.
      const aberta = GUIA_DO_ESTADO[v.guia] ?? GUIA_DO_ESTADO[v.local] ?? 'Início';
      const passoGuia = (W - 8) / GUIAS.length;
      GUIAS.forEach((guia, i) => {
        const ativa = guia === aberta;
        svg += painel(p, { x: x0 + 4 + i * passoGuia, y: yf, w: passoGuia - 1.2, z: Z0 + 50.6, h: 4.6, tom: ativa ? 'hi' : 'lo', d: ativa ? 1 : 0.7 });
        svg += faceTextSvg(sideMatrix([x0 + 4 + i * passoGuia + (passoGuia - 1.2) / 2, yf + (ativa ? 1.4 : 1.1)], Z0 + 51.8, p, 'left'), guia, { size: 2.6, tone: ativa ? 'hi' : 'mid', anchor: 'middle' });
      });
      // Faixa de opções: quatro grupos de comandos separados por filetes.
      svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 42.6, h: 7.6, tom: 'mid', d: 1 });
      const grupo = (W - 8) / 4;
      for (let g = 0; g < 4; g += 1) {
        for (let c = 0; c < 3; c += 1) svg += painel(p, { x: x0 + 4 + g * grupo + c * 6.4, y: yf + 1, w: 4.6, z: Z0 + 45.2, h: 3.8, tom: 'lo', d: 0.4 });
        if (g) svg += lineSvg(segment([x0 + 3.2 + g * grupo, yf + 1.1, Z0 + 43.4], [x0 + 3.2 + g * grupo, yf + 1.1, Z0 + 49.6], p), { tone: 'faint' });
      }
      // Régua com marcas a cada 5 unidades e as duas margens; o Layout da Web não tem régua.
      if (!web) {
        svg += painel(p, { x: x0 + 2, y: yf, w: W - 4, z: Z0 + 39, h: 3, tom: 'lo', d: 0.5 });
        for (let t = 0; t <= (W - 8) / 5; t += 1) {
          const maior = t % 2 === 0;
          svg += lineSvg(segment([x0 + 4 + t * 5, yf + 0.6, Z0 + 39.6], [x0 + 4 + t * 5, yf + 0.6, Z0 + (maior ? 41.4 : 40.6)], p), { tone: 'mid' });
        }
        for (const mx of [x0 + 12, x0 + W - 12]) svg += painel(p, { x: mx - 1, y: yf + 0.5, w: 2, z: Z0 + 39.2, h: 2.6, tom: 'hi', d: 0.4 });
      }
    }
    // Página: folha clara com título e linhas de texto. Em Modo de Leitura a página sobe até as guias.
    const topo = Z0 + (leitura ? 54 : 37.6);
    const alturaDaPagina = topo - (Z0 + 2);
    let esq = web ? x0 + 2 : -(W - 20) / 2;
    let larg = web ? W - 4 : W - 20;
    if (v.painel === 'aberto') {
      // Painel de Navegação: lista de títulos à esquerda da página.
      svg += painel(p, { x: esq, y: yf, w: 26, z: Z0 + 2, h: alturaDaPagina, tom: 'lo', d: 1 });
      svg += faceTextSvg(sideMatrix([esq + 3, yf + 1.5], topo - 5.6, p, 'left'), 'Navegação', { size: 2.4, tone: 'hi' });
      [[0, 21], [3, 18], [3, 15], [0, 21]].forEach(([recuo, fim], i) => { svg += lineSvg(segment([esq + 3 + recuo, yf + 1.1, topo - 10.5 - i * 4.4], [esq + 3 + fim, yf + 1.1, topo - 10.5 - i * 4.4], p), { tone: 'mid' }); });
      esq += 28;
      larg -= 28;
    }
    if (v.movimento === 'lado') {
      // Lado a Lado: a próxima página aparece ao lado, em sequência horizontal.
      larg -= 14;
      svg += painel(p, { x: esq + larg + 1.5, y: yf, w: 12.5, z: Z0 + 2, h: alturaDaPagina, tom: 'mid', d: 1.2 });
      for (let i = 0; i < 4; i += 1) svg += lineSvg(segment([esq + larg + 3.5, yf + 1.5, topo - 6 - i * 5.6], [esq + larg + 12, yf + 1.5, topo - 6 - i * 5.6], p), { tone: 'lo' });
    }
    svg += painel(p, { x: esq, y: yf, w: larg, z: Z0 + 2, h: alturaDaPagina, tom: 'hi', d: 1.2 });
    const yt = yf + 1.3;
    const temObjeto = COM_OBJETO.some(id => id in v);
    const fimTitulo = esq + larg - (temObjeto ? LARGURA_DO_OBJETO + 6 : 30);
    svg += lineSvg(segment([esq + 8, yt, topo - 3.6], [fimTitulo, yt, topo - 3.6], p), { tone: 'hi' });
    svg += lineSvg(segment([esq + 8, yt, topo - 4.4], [fimTitulo, yt, topo - 4.4], p), { tone: 'hi' });
    // Lista de verificação do documento: uma linha por saída ou decisão do modelo da prática.
    // A caixa acende só quando o modelo diz que acende (simular) ou que a decisão está certa.
    // Sem indicadores (figura sem estado), a página mostra linhas de texto comuns.
    if (!indicadores.length) {
      [27, 21.4, 15.8, 10.2].forEach((z, i) => {
        svg += lineSvg(segment([esq + 8, yt, Z0 + z], [esq + larg - 8 - (i === 3 ? 22 : 0), yt, Z0 + z], p), { tone: 'mid' });
      });
      return svg;
    }
    // O objeto do assunto ocupa o canto direito da página; o texto da lista usa o resto da largura.
    let reserva = 0;
    if (temObjeto) {
      reserva = LARGURA_DO_OBJETO + 6;
      const origem = { x: esq + larg - LARGURA_DO_OBJETO - 4, y: yf + 1.2, z: Z0 + 5 };
      const objeto = objetoDoDocumento(p, v, origem);
      svg += objeto;
      if (!objeto) {
        const [ox, oy, oz] = [origem.x, origem.y, origem.z];
        const cantos = [[ox, oz], [ox + LARGURA_DO_OBJETO, oz], [ox + LARGURA_DO_OBJETO, oz + 22], [ox, oz + 22]];
        cantos.forEach(([cx, cz], i) => { const [nx, nz] = cantos[(i + 1) % 4]; svg += lineSvg(segment([cx, oy, cz], [nx, oy, nz], p), { tone: 'mid', dashed: true }); });
      }
    }
    // O corpo da letra é o maior com que a linha mais longa cabe na página, até 3,6.
    const linhas = indicadores.slice(0, 5);
    const maior = Math.max(...linhas.map(item => item.label.length), 20);
    const largTexto = larg - 16 - reserva;
    const corpo = Math.max(2.6, Math.min(3.6, largTexto / (maior * LETRA)));
    const cabem = Math.floor(largTexto / (corpo * LETRA));
    linhas.forEach((item, i) => {
      const z = topo - 11.2 - i * 5.6;
      const classe = item.aceso ? 'kit-cena-caixa kit-cena--on' : item.ok === false ? 'kit-cena-caixa kit-cena--erro' : 'kit-cena-caixa';
      svg += painel(p, { x: esq + 4, y: yf + 1.2, w: 3.6, z: z - 0.5, h: 3.6, tom: item.aceso ? 'hi' : 'lo', d: 0.6, className: classe });
      svg += faceTextSvg(sideMatrix([esq + 10.4, yf + 1.5], z + 0.2, p, 'left'), curto(item.label, cabem), { size: Number(corpo.toFixed(2)), tone: item.aceso ? 'hi' : 'mid' });
    });
    return svg;
  },
};


// Peças compartilhadas pelas cenas de Ciência Política.
const laje = (p, { x, y, w, d, z, h, tom = 'mid', className }) => solidSvg(slabOf({ x, y, w, d, r: 0.6 }, z, h, p, 4, 0.2), { tone: tom, crease: 'faint', className });
const coluna = (p, x, y, z, h, r = 1.3, tom = 'hi') => solidSvg(cylinder(x, y, r, z, h, p, 14, 0.15), { tone: tom, crease: 'faint' });
// Pessoa: corpo e cabeça. O povo é um dos elementos do Estado.
const pessoa = (p, x, y, tom = 'mid') => coluna(p, x, y, Z0, 5, 1.7, tom) + coluna(p, x, y, Z0 + 5, 2.6, 1.3, 'hi');

// Elementos do Estado, como objetos: povo (pessoas), poder (palácio com colunas e frontão) e território (mapa com fronteira e bandeira).
const estado = {
  fundo: 24,
  larguraMin: 164,
  altura: 36,
  altos: () => [[-26, 24], [26, 24], [80.4, 23.6]],
  svg(p, { meiaP }) {
    const y = -meiaP - 10;
    let svg = '';
    // Povo: duas fileiras de pessoas à esquerda.
    for (const [x, yy] of [[-66, y - 4], [-60, y - 4], [-54, y - 4], [-63, y + 3], [-57, y + 3], [-51, y + 3]]) svg += pessoa(p, x, yy);
    // Poder soberano: palácio com degraus, colunata e frontão.
    svg += laje(p, { x: -26, y: y - 9, w: 52, d: 22, z: Z0, h: 1.6, tom: 'lo' });
    svg += laje(p, { x: -23, y: y - 6, w: 46, d: 16, z: Z0 + 1.6, h: 1.6, tom: 'mid' });
    for (let i = 0; i < 7; i += 1) svg += coluna(p, -19.5 + i * 6.5, y + 4, Z0 + 3.2, 14);
    svg += laje(p, { x: -24, y: y - 6, w: 48, d: 14, z: Z0 + 17.2, h: 2, tom: 'mid' });
    svg += laje(p, { x: -19, y: y - 4, w: 38, d: 10, z: Z0 + 19.2, h: 1.6, tom: 'hi' });
    svg += laje(p, { x: -12, y: y - 2, w: 24, d: 6, z: Z0 + 20.8, h: 1.6, tom: 'hi' });
    svg += laje(p, { x: -5, y: y - 1, w: 10, d: 4, z: Z0 + 22.4, h: 1.4, tom: 'hi' });
    // Território: mapa com fronteira tracejada, marcos e bandeira.
    svg += laje(p, { x: 40, y: y - 10, w: 40, d: 26, z: Z0, h: 1.2, tom: 'lo' });
    svg += lineSvg(planOutline({ x: 43, y: y - 7, w: 34, d: 20, r: 3 }, Z0 + 1.2, p), { tone: 'hi', dashed: true });
    for (const [mx, my] of [[46, y - 4], [74, y + 8], [46, y + 8]]) svg += coluna(p, mx, my, Z0 + 1.2, 2.4, 0.9, 'mid');
    svg += coluna(p, 70, y - 3, Z0 + 1.2, 22, 0.45, 'mid');
    svg += laje(p, { x: 70.4, y: y - 3.3, w: 10, d: 0.6, z: Z0 + 16.4, h: 6, tom: 'hi' });
    return svg;
  },
};

// Formação do Estado brasileiro: Congresso Nacional (duas torres, cúpula e tigela), urna e mastro com bandeira.
const brasil = {
  fundo: 24,
  larguraMin: 164,
  altura: 40,
  altos: () => [[-66, 30], [-4, 34.4], [8.6, 34.4]],
  svg(p, { meiaP }) {
    const y = -meiaP - 10;
    let svg = '';
    // Esplanada e plataforma do Congresso.
    svg += laje(p, { x: -50, y: y - 10, w: 100, d: 26, z: Z0, h: 1.2, tom: 'lo' });
    svg += laje(p, { x: -36, y: y - 5, w: 72, d: 14, z: Z0 + 1.2, h: 3, tom: 'mid' });
    // Cúpula (Senado): discos que se estreitam. Tigela (Câmara): discos que se alargam.
    [12, 10, 7.6, 4.8].forEach((r, i) => {
      svg += solidSvg(cylinder(-16, y + 2, r, Z0 + 4.2 + i * 2.4, 2.4, p, 28, 0.2), { tone: i === 3 ? 'hi' : 'mid', crease: 'faint' });
    });
    [[4.8, 0], [7.6, 2.4], [10, 4.8], [12, 7.2]].forEach(([r, dz], i) => {
      svg += solidSvg(cylinder(18, y + 2, r, Z0 + 4.2 + dz, 2.4, p, 28, 0.2), { tone: i === 0 ? 'hi' : 'mid', crease: 'faint' });
    });
    // Torres gêmeas entre as duas cúpulas.
    svg += laje(p, { x: -4, y: y - 2, w: 5.6, d: 6, z: Z0 + 4.2, h: 30, tom: 'hi' });
    svg += laje(p, { x: 3, y: y - 2, w: 5.6, d: 6, z: Z0 + 4.2, h: 30, tom: 'hi' });
    for (let j = 0; j < 6; j += 1) svg += lineSvg(segment([-4, y + 4.1, Z0 + 8 + j * 4.4], [1.6, y + 4.1, Z0 + 8 + j * 4.4], p), { tone: 'lo' });
    // Urna eleitoral à direita (Primeira República: voto e fraude).
    svg += laje(p, { x: 58, y: y - 4, w: 11, d: 11, z: Z0, h: 11, tom: 'mid' });
    svg += laje(p, { x: 60.5, y: y - 1.6, w: 6, d: 6, z: Z0 + 11, h: 1, tom: 'lo' });
    svg += lineSvg(segment([62, y + 7.1, Z0 + 6], [66, y + 7.1, Z0 + 6], p), { tone: 'lo' });
    // Mastro com bandeira à esquerda.
    svg += coluna(p, -66, y + 2, Z0, 30, 0.5, 'mid');
    svg += laje(p, { x: -65.7, y: y + 1.7, w: 12, d: 0.6, z: Z0 + 21, h: 8, tom: 'hi' });
    return svg;
  },
};

// Reconhecimento de fala (RF 1.5 a 1.7): a estação de transcrição ocupa a figura inteira.
// Ao fundo, o monitor com a legenda do Tópico, quase da largura da mesa, para a letra ser a maior
// possível. Na frente, à esquerda, o microfone e a onda sonora, que não encobrem a tela.
export const ESTACAO = Object.freeze({ x0: -112, x1: 112, y0: -40, y1: 40, altura: 82 });
export const MONITOR = Object.freeze({ x: -106, y: -30, w: 212, z: Z0 + 4, h: 72 });
export const MICROFONE = Object.freeze({ x: -98, y: 22, altura: 31.2 });
// Faixas da mesa (rf-faixas.mjs): em cada uma, a fileira de trás é a voz (barras) e a da frente é o
// texto devolvido, deslocado à direita pelo atraso. Várias faixas ficam uma atrás da outra.
const FAIXA = Object.freeze({ x0: -78, passo: 4, y0: 14, passoY: 14, recuoTexto: 4, alturaMax: 6.4 });
const TOM_DO_TEXTO = { hi: 'hi', mid: 'mid', lo: 'lo', erro: 'mid' };
function faixasDaMesa(p, faixas) {
  let svg = '';
  const n = faixas.length;
  faixas.forEach((faixa, k) => {
    const y = FAIXA.y0 - FAIXA.passoY * (n - 1 - k);
    for (let i = 0; i < FAIXA_N; i += 1) {
      const x = FAIXA.x0 + i * FAIXA.passo;
      const amplitude = faixa.voz[i];
      svg += laje(p, { x, y, w: 3, d: 3, z: Z0, h: amplitude > 0 ? 0.8 + amplitude * FAIXA.alturaMax : 0.5, tom: amplitude >= 0.5 ? 'hi' : amplitude > 0.12 ? 'mid' : 'lo' });
    }
    for (let i = 0; i < FAIXA_N; i += 1) {
      const tom = faixa.texto[i];
      const x = FAIXA.x0 + i * FAIXA.passo;
      svg += laje(p, {
        x, y: y + FAIXA.recuoTexto, w: 3, d: 3, z: Z0, h: tom === 'erro' ? 3.6 : tom ? 1.6 : 0.5,
        tom: tom ? TOM_DO_TEXTO[tom] : 'lo', className: tom === 'erro' ? 'rf-faixa-erro' : undefined,
      });
    }
    // Cortes: o ponto em que o reconhecedor fechou o segmento, atravessando a faixa.
    for (const corte of faixa.cortes ?? []) svg += laje(p, { x: FAIXA.x0 + corte * FAIXA.passo + 1.2, y: y - 1.5, w: 0.7, d: 9, z: Z0, h: 12, tom: 'hi' });
    if (faixa.rotulo) svg += faceTextSvg(topMatrix([FAIXA.x0 - 5, y + 5.4], Z0 + 0.05, p), faixa.rotulo, { size: 6, tone: 'hi', anchor: 'middle' });
  });
  return svg;
}

// Livro de consulta (glossário regimental, léxico de pronúncia): fica à direita; as linhas acesas
// mostram quantas entradas já foram usadas.
function livroDaMesa(p, { rotulo, linhas = 0 }) {
  let svg = laje(p, { x: 62, y: 2, w: 40, d: 24, z: Z0, h: 2.4, tom: 'mid' });
  svg += laje(p, { x: 64, y: 4, w: 17, d: 20, z: Z0 + 2.4, h: 0.8, tom: 'hi' });
  svg += laje(p, { x: 83, y: 4, w: 17, d: 20, z: Z0 + 2.4, h: 0.8, tom: 'hi' });
  for (let i = 0; i < 4; i += 1) svg += laje(p, { x: 66, y: 6 + i * 4.4, w: 13, d: 0.8, z: Z0 + 3.2, h: 0.3, tom: i < linhas ? 'hi' : 'lo' });
  svg += faceTextSvg(topMatrix([91.5, 14.6], Z0 + 3.25, p), rotulo, { size: 3.6, tone: 'mid', anchor: 'middle' });
  return svg;
}

const fala = {
  fundo: 0,
  larguraMin: ESTACAO.x1 - ESTACAO.x0,
  altura: ESTACAO.altura,
  // `linhasMax`: quantas linhas da legenda cabem na tela (o RF 1 lista até 7 etapas).
  // `objetos.semOnda`: a frente da mesa fica livre para outra peça (o trilho do RF 1).
  svg(p, { legenda = null, objetos = null, linhasMax = 6 } = {}) {
    const { x, y, w, z, h } = MONITOR;
    let svg = '';
    // Monitor: pé, moldura e tela.
    svg += laje(p, { x: x + w / 2 - 22, y: y - 5, w: 44, d: 12, z: Z0, h: 1.6, tom: 'mid' });
    svg += laje(p, { x: x + w / 2 - 4, y: y - 1.6, w: 8, d: 2.4, z: Z0 + 1.6, h: 3, tom: 'mid' });
    svg += laje(p, { x, y: y - 2, w, d: 2.6, z, h, tom: 'mid' });
    svg += painel(p, { x: x + 3, y: y + 0.6, w: w - 6, z: z + 3, h: h - 6, tom: 'lo', d: 0.8 });
    if (legenda?.length) {
      // Legenda do Tópico: o texto da prática, como o estado escolhido o transforma.
      // O corpo da letra cresce quando há poucas linhas ou linhas curtas: enche a tela sem cortar.
      const linhas = legenda.slice(0, linhasMax).map(linha => ({ ...linha, texto: curto(linha.texto, 60) }));
      const maior = Math.max(...linhas.map(linha => linha.texto.length), 24);
      const corpo = Math.min(8, (w - 16) / (maior * 0.64), (h - 10) / (linhas.length * 1.9));
      const passo = corpo * 1.9;
      linhas.forEach((linha, i) => {
        svg += faceTextSvg(sideMatrix([x + 7, y + 1.6], z + h - 5 - corpo - i * passo, p, 'left'), linha.texto, { size: Number(corpo.toFixed(2)), tone: linha.tom });
      });
    } else {
      [[56, 150], [46, 180], [36, 130], [26, 165]].forEach(([dz, comprimento], i) => {
        svg += lineSvg(segment([x + 10, y + 1.5, z + dz], [x + 10 + comprimento, y + 1.5, z + dz], p), { tone: i === 3 ? 'mid' : 'hi' });
      });
    }
    // Microfone de mesa: base, haste, cápsula e grade.
    const mx = MICROFONE.x;
    const my = MICROFONE.y;
    svg += coluna(p, mx, my, Z0, 2, 7, 'mid');
    svg += coluna(p, mx, my, Z0 + 2, 18, 0.9, 'mid');
    svg += coluna(p, mx, my, Z0 + 20, 9, 3.4, 'hi');
    svg += coluna(p, mx, my, Z0 + 29, 2.2, 3.7, 'mid');
    for (let g = 0; g < 3; g += 1) svg += lineSvg(segment([mx - 3.4, my, Z0 + 22 + g * 2.6], [mx + 3.4, my, Z0 + 22 + g * 2.6], p), { tone: 'lo' });
    if (objetos?.faixas?.length) svg += faixasDaMesa(p, objetos.faixas);
    else if (!objetos?.semOnda) {
      // Onda sonora: do microfone em direção ao monitor, mais alta no meio da frase.
      for (let i = 0; i < 12; i += 1) {
        const altura = 2.5 + 9 * Math.abs(Math.sin(i * 0.72)) * (0.55 + 0.45 * Math.sin(i * 0.31 + 0.4));
        svg += laje(p, { x: -84 + i * 4.6, y: 8, w: 3, d: 3, z: Z0, h: altura, tom: i % 5 === 2 ? 'hi' : 'mid' });
      }
    }
    if (objetos?.livro) svg += livroDaMesa(p, objetos.livro);
    return svg;
  },
};

// Cada cena sai num grupo marcado com data-cena, para os testes conferirem que a figura traz o objeto do assunto.
const marcar = (nome, cena) => Object.freeze({ ...cena, svg: (p, ctx) => groupSvg(cena.svg(p, ctx), { class: 'kit-cena', 'data-cena': nome }) });
export const CENAS = Object.freeze({
  word: marcar('word', word), estado: marcar('estado', estado), brasil: marcar('brasil', brasil), fala: marcar('fala', fala),
});
export const cenaDe = tema => (tema ? CENAS[tema] ?? null : null);
