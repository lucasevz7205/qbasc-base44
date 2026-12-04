// Emblemas do CP 9 e do CP 10: um objeto real do assunto para cada destino, etapa ou saída da prática.
// Regra de verossimilhança: a figura mostra objetos do assunto (a urna, a coroa, o livro, o castelo…),
// não peças abstratas. Cada emblema é um pequeno objeto isométrico num soco, no fundo da bancada,
// alinhado ao destino que representa. O desenho não recebe gabarito: só o estado da correção
// (ok = verde, errado = vermelho, sem correção = neutro), o mesmo das outras peças da bancada.
// Função pura: mesmo estado → mesmo SVG.

import { cylinder, depthOf, groupSvg, lineSvg, ring, segment, slabOf, solidSvg } from './iso-kit.mjs';

export const LARGURA_EMBLEMA = 28; // x de -14 a 14
export const PROFUNDIDADE_EMBLEMA = 14; // y de -7 a 7
export const ALTURA_EMBLEMA = 24;
const SOCO = 1.2;

// ---------- vocabulário: cada emblema desenha-se em coordenadas locais (centro do soco, z = 0) ----------
// `f` traz laje, coluna, linha, aro e a cor de destaque A. z já parte do topo do soco.
const pessoa = (f, x, y) => f.coluna(x, y, SOCO, 5, 1.9) + f.coluna(x, y, SOCO + 5, 2.8, 1.4, f.A);

const DESENHOS = {
  // Povo: pessoas em duas fileiras.
  povo: f => [[-9, -3], [-3, -3], [3, -3], [9, -3], [-6, 3], [0, 3], [6, 3]].map(([x, y]) => pessoa(f, x, y)).join(''),
  // Assembleia: pessoas em roda em torno de uma urna.
  assembleia: f => [[-10, 0], [-6, -4], [0, -5], [6, -4], [10, 0], [6, 4], [-6, 4]].map(([x, y]) => pessoa(f, x, y)).join('')
    + f.laje(-2, -2, 4, 4, SOCO, 4, 'lo') + f.laje(-1.4, -1.4, 2.8, 2.8, SOCO + 4, 0.8, f.A),
  // Palácio: degraus, colunata e frontão.
  palacio: f => f.laje(-13, -5, 26, 10, SOCO, 1.4, 'lo')
    + [0, 1, 2, 3, 4, 5].map(i => f.coluna(-10.5 + i * 4.2, 2.5, SOCO + 1.4, 10, 1)).join('')
    + f.laje(-12, -4.5, 24, 9, SOCO + 11.4, 1.6) + f.laje(-9, -3.5, 18, 7, SOCO + 13, 1.4, f.A) + f.laje(-5, -2.5, 10, 5, SOCO + 14.4, 1.2, f.A),
  // Mapa: território com fronteira tracejada, marcos e bandeira.
  mapa: f => f.laje(-13, -6, 26, 12, SOCO, 1, 'lo')
    + f.linha([-11, -4, SOCO + 1], [11, -4, SOCO + 1], f.A, { dashed: true }) + f.linha([11, -4, SOCO + 1], [11, 4, SOCO + 1], f.A, { dashed: true })
    + f.linha([11, 4, SOCO + 1], [-11, 4, SOCO + 1], f.A, { dashed: true }) + f.linha([-11, 4, SOCO + 1], [-11, -4, SOCO + 1], f.A, { dashed: true })
    + [[-8, -2], [-8, 3], [3, 3]].map(([x, y]) => f.coluna(x, y, SOCO + 1, 2.4, 0.8)).join('')
    + f.coluna(8, -1, SOCO + 1, 16, 0.4) + f.laje(8.3, -1.3, 5, 0.6, SOCO + 12, 4.4, f.A),
  // Congresso Nacional: cúpula, tigela e as duas torres.
  congresso: f => f.laje(-13, -5, 26, 10, SOCO, 1.2, 'lo') + f.laje(-11, -3, 22, 6, SOCO + 1.2, 2)
    + [6, 5, 3.6, 2.2].map((r, i) => f.coluna(-7, 0, SOCO + 3.2 + i * 1.6, 1.6, r, i === 3 ? f.A : 'mid')).join('')
    + [[2.2, 0], [3.6, 1.6], [5, 3.2], [6, 4.8]].map(([r, dz], i) => f.coluna(7, 0, SOCO + 3.2 + dz, 1.6, r, i === 0 ? f.A : 'mid')).join('')
    + f.laje(-1.8, -2, 1.8, 3, SOCO + 3.2, 14, f.A) + f.laje(0.2, -2, 1.8, 3, SOCO + 3.2, 14, f.A),
  // Urna: caixa com fenda e a cédula entrando.
  urna: f => f.laje(-6, -5, 12, 10, SOCO, 10) + f.laje(-4.5, -3.5, 9, 7, SOCO + 10, 1, 'lo')
    + f.linha([-2.5, 0, SOCO + 11.1], [2.5, 0, SOCO + 11.1], f.A) + f.laje(-1.4, -0.3, 2.8, 0.6, SOCO + 10.6, 5, f.A),
  // Bandeira: mastro e pano.
  bandeira: f => f.coluna(-6, 0, SOCO, 21, 0.5) + f.coluna(-6, 0, SOCO + 21, 1.2, 0.9, f.A) + f.laje(-5.7, -0.3, 12, 0.6, SOCO + 12, 8, f.A),
  // Livro grande em pé, com a faixa do título e as linhas do texto.
  livro: f => f.laje(-7, -2.5, 14, 5, SOCO, 19) + f.laje(-5, 2.4, 10, 0.6, SOCO + 13, 4, f.A)
    + [0, 1, 2].map(i => f.linha([-5, 2.6, SOCO + 9 - i * 2.4], [5, 2.6, SOCO + 9 - i * 2.4], 'lo')).join('')
    + f.laje(-7.4, -2.9, 1.2, 5.8, SOCO, 19, 'lo'),
  // Balança da justiça: coluna, travessão e dois pratos.
  balanca: f => f.coluna(0, 0, SOCO, 14, 1) + f.linha([-10, 0, SOCO + 14], [10, 0, SOCO + 14], f.A) + f.coluna(0, 0, SOCO + 14, 1.2, 1.6, f.A)
    + [-10, 10].map(x => f.linha([x, 0, SOCO + 14], [x, 0, SOCO + 10], 'mid') + f.coluna(x, 0, SOCO + 8.6, 1.4, 4.6, f.A)).join(''),
  // Espada: lâmina, guarda e punho.
  espada: f => f.laje(-0.9, -0.4, 1.8, 0.8, SOCO + 5, 17, f.A) + f.laje(-4.4, -0.9, 8.8, 1.8, SOCO + 4, 1.4) + f.coluna(0, 0, SOCO, 4, 0.9),
  // Coroa: aro e cinco pontas.
  coroa: f => f.coluna(0, 0, SOCO, 5.5, 6) + [-5, -2.5, 0, 2.5, 5].map(x => f.laje(x - 0.8, -0.8, 1.6, 1.6, SOCO + 5.5, x === 0 ? 6.5 : 4.5, f.A)).join('')
    + f.linha([-6, 5.9, SOCO + 3], [6, 5.9, SOCO + 3], 'lo'),
  // Cruz de pé sobre o soco.
  cruz: f => f.laje(-3, -3, 6, 6, SOCO, 2.4, 'lo') + f.laje(-1.2, -1, 2.4, 2, SOCO + 2.4, 18, f.A) + f.laje(-5.4, -1, 10.8, 2, SOCO + 13, 2.4, f.A),
  // Pergaminho do pacto: tábua com as duas varas e linhas de texto.
  pergaminho: f => f.laje(-6, -0.8, 12, 1.6, SOCO + 1.4, 17, 'hi') + f.laje(-7, -1.3, 14, 2.6, SOCO + 0.2, 1.6) + f.laje(-7, -1.3, 14, 2.6, SOCO + 17.8, 1.6)
    + [0, 1, 2, 3, 4].map(i => f.linha([-4.5, 0.9, SOCO + 15 - i * 2.4], [i === 4 ? 0 : 4.5, 0.9, SOCO + 15 - i * 2.4], 'lo')).join('') + f.laje(2, 0.8, 3, 0.6, SOCO + 3, 3, f.A),
  // Diploma recusado: o pergaminho riscado.
  diploma: f => DESENHOS.pergaminho({ ...f, A: f.A }) + f.linha([-5, 1.1, SOCO + 15], [5, 1.1, SOCO + 3], f.A) + f.linha([5, 1.1, SOCO + 15], [-5, 1.1, SOCO + 3], f.A),
  // Escudo: a proteção dos direitos naturais contra o governo.
  escudo: f => f.laje(-6, -1, 12, 2, SOCO + 1, 15, 'hi') + f.laje(-4, -1.2, 8, 2.4, SOCO + 4, 8, f.A) + f.laje(-3, -1, 6, 2, SOCO, 2, 'mid') + f.laje(-1, -1.3, 2, 2.6, SOCO + 16, 1.6, f.A),
  // Separação dos poderes: três colunas sob um mesmo travessão.
  tres_colunas: f => [-8, 0, 8].map(x => f.coluna(x, 0, SOCO, 14, 1.8)).join('') + f.laje(-12, -2.4, 24, 4.8, SOCO + 14, 1.6, f.A),
  // Fábrica: pavilhão com chaminé.
  fabrica: f => f.laje(-12, -5, 17, 10, SOCO, 8) + f.laje(-12, -5, 5, 10, SOCO + 8, 2, 'lo') + f.laje(-6, -5, 5, 10, SOCO + 8, 1, 'lo')
    + f.coluna(8, 0, SOCO, 20, 1.6, f.A) + f.coluna(8, 0, SOCO + 20, 1.2, 2, 'lo'),
  // Ruína: colunas quebradas e um bloco caído.
  ruina: f => [[-9, 14], [-3, 8], [3, 4]].map(([x, h]) => f.coluna(x, 0, SOCO, h, 1.5, h === 4 ? f.A : 'mid')).join('')
    + f.laje(5, -3, 8, 6, SOCO, 2.4, f.A) + f.laje(-12, -3, 3, 6, SOCO + 14, 1, 'lo'),
  // Castelo: muralha com ameias e torre.
  castelo: f => f.laje(-9, -4.5, 18, 9, SOCO, 10)
    + [0, 1, 2, 3, 4].map(i => f.laje(-9 + i * 4, -4.5, 2, 9, SOCO + 10, 2)).join('') + f.laje(-13, -5, 6, 10, SOCO, 17, f.A)
    + [0, 1].map(i => f.laje(-13 + i * 4, -5, 2, 10, SOCO + 17, 2, f.A)).join('') + f.laje(-1.5, 4.6, 3, 0.5, SOCO, 6, 'lo'),
  // Lanças do exército permanente.
  lancas: f => [-9, -3, 3, 9].map(x => f.coluna(x, 0, SOCO, 16, 0.5) + f.laje(x - 0.9, -0.4, 1.8, 0.8, SOCO + 16, 3.4, f.A) + f.coluna(x, 0, SOCO, 3, 1.6, 'lo')).join(''),
  // Igreja: nave, torre e cruz.
  igreja: f => f.laje(-12, -4, 15, 8, SOCO, 8) + f.laje(3, -3.5, 7, 7, SOCO, 14) + f.laje(4.6, -0.5, 0.8, 1, SOCO + 14, 5, f.A) + f.laje(3.3, -0.5, 3.4, 1, SOCO + 17, 0.8, f.A)
    + f.laje(-11, -4.1, 13, 0.5, SOCO + 8, 1.4, 'lo'),
  // Ampulheta: o tempo que não extingue.
  ampulheta: f => f.coluna(0, 0, SOCO, 1.6, 6.5) + f.coluna(0, 0, SOCO + 1.6, 4.4, 4.4, 'hi') + f.coluna(0, 0, SOCO + 6, 3, 1.1, 'lo') + f.coluna(0, 0, SOCO + 9, 4.4, 4.4, 'hi')
    + f.coluna(0, 0, SOCO + 13.4, 1.6, 6.5) + f.coluna(0, 0, SOCO + 1.6, 2, 4, f.A),
  // Cadeado: corpo e arco.
  cadeado: f => f.laje(-6, -3.5, 12, 7, SOCO, 9) + f.laje(-4, -1, 1.8, 2, SOCO + 9, 5, f.A) + f.laje(2.2, -1, 1.8, 2, SOCO + 9, 5, f.A) + f.laje(-4, -1, 8, 2, SOCO + 14, 1.8, f.A)
    + f.linha([0, 3.6, SOCO + 3], [0, 3.6, SOCO + 6.5], 'lo'),
  // Bloco inteiro: peça única, sem emendas.
  bloco: f => f.laje(-7, -5, 14, 10, SOCO, 13) + f.laje(-7.2, -5.2, 14.4, 10.4, SOCO + 5.5, 2, f.A),
  // Selo: disco de legitimidade num pedestal.
  selo: f => f.coluna(0, 0, SOCO, 10, 1.2) + f.coluna(0, 0, SOCO + 10, 2, 6.5) + f.coluna(0, 0, SOCO + 12, 1, 4.6, f.A) + f.laje(-2, -1.2, 1.4, 2.4, SOCO + 8.4, 2, f.A) + f.laje(0.6, -1.2, 1.4, 2.4, SOCO + 8.4, 2, f.A),
  // Cetro da soberania: haste, aro e orbe sobre uma almofada.
  cetro: f => f.laje(-5, -4, 10, 8, SOCO, 2, 'lo') + f.coluna(0, 0, SOCO + 2, 17, 0.9) + f.coluna(0, 0, SOCO + 16, 1.2, 2.2, 'hi') + f.coluna(0, 0, SOCO + 17.2, 2.8, 2.2, f.A),
  // Banca do mercado: balcão, toldo e mercadorias.
  banca: f => f.laje(-11, -3, 22, 6, SOCO, 6) + [0, 1, 2, 3].map(i => f.laje(-8 + i * 4.6, -1, 2.6, 2, SOCO + 6, 2.6, 'hi')).join('')
    + [[-11, -3], [10.2, -3], [-11, 2.2], [10.2, 2.2]].map(([x, y]) => f.coluna(x + 0.4, y + 0.4, SOCO, 14, 0.4)).join('') + f.laje(-12.5, -4.5, 25, 9, SOCO + 14, 1.4, f.A),
  // Casa do Estado de bem-estar: paredes e telhado em degraus.
  casa: f => f.laje(-10, -5, 20, 10, SOCO, 9) + f.laje(-11, -5.5, 22, 11, SOCO + 9, 1.6, f.A) + f.laje(-8, -4, 16, 8, SOCO + 10.6, 1.6, f.A) + f.laje(-5, -3, 10, 6, SOCO + 12.2, 1.6, f.A)
    + f.laje(-1.8, 5, 3.6, 0.5, SOCO, 5.5, 'lo'),
  // Válvula do Estado regulador: tubo com volante.
  valvula: f => f.coluna(0, 0, SOCO, 11, 2.4) + f.coluna(0, 0, SOCO + 11, 1.2, 3.4, 'lo') + f.aro(0, 0, 5.2, SOCO + 12.2, f.A)
    + f.linha([-5.2, 0, SOCO + 12.2], [5.2, 0, SOCO + 12.2], f.A) + f.linha([0, -5.2, SOCO + 12.2], [0, 5.2, SOCO + 12.2], f.A),
  // Guindaste do Estado interventor: torre, lança, cabo e carga.
  guindaste: f => f.laje(-1, -1, 2, 2, SOCO, 20) + f.laje(-12, -0.8, 22, 1.6, SOCO + 20, 1.4, f.A) + f.laje(6, -1.2, 4, 2.4, SOCO + 16, 4, 'lo')
    + f.linha([-9, 0, SOCO + 20], [-9, 0, SOCO + 10], 'mid') + f.laje(-11, -1.5, 4, 3, SOCO + 7, 3, 'hi'),
  // Torre torta: três blocos desalinhados, o desequilíbrio da crise.
  pilha_torta: f => f.laje(-6, -4, 12, 8, SOCO, 4) + f.laje(-4, -3, 12, 8, SOCO + 4, 4) + f.laje(-1, -2, 12, 8, SOCO + 8, 4, f.A) + f.linha([-6, 4.1, SOCO + 1], [-3, 4.1, SOCO + 3.5], 'lo'),
  // Tanque do regime militar.
  tanque: f => f.laje(-10, -4.5, 20, 9, SOCO, 3.5, 'lo') + f.laje(-8, -3.5, 16, 7, SOCO + 3.5, 3) + f.coluna(-1, 0, SOCO + 6.5, 2.8, 3.4, f.A) + f.laje(2, -0.5, 12, 1, SOCO + 7.5, 1, 'hi'),
  // Palanque do comício: plataforma, púlpito, microfone e faixa.
  palanque: f => f.laje(-12, -5, 24, 10, SOCO, 3) + f.laje(-2.4, -1.4, 4.8, 2.8, SOCO + 3, 6, 'lo') + f.coluna(0, 0, SOCO + 9, 3, 0.4, f.A) + f.coluna(0, 0, SOCO + 12, 1, 1, f.A)
    + [-11, 11].map(x => f.coluna(x, -4, SOCO + 3, 11, 0.4)).join('') + f.laje(-11, -4.3, 22, 0.6, SOCO + 9, 5, f.A),
  // Ponte do apoio mútuo: dois pilares unidos por um tabuleiro.
  ponte: f => f.laje(-12, -3, 4, 6, SOCO, 9) + f.laje(8, -3, 4, 6, SOCO, 9) + f.laje(-12.5, -2.2, 25, 4.4, SOCO + 9, 1.8, f.A) + f.linha([-9, 2.3, SOCO + 10.8], [-9, 2.3, SOCO + 14], 'mid') + f.linha([9, 2.3, SOCO + 10.8], [9, 2.3, SOCO + 14], 'mid'),
  // Mesa de reunião: tampo redondo e cadeiras.
  mesa: f => f.coluna(0, 0, SOCO, 5, 1.4) + f.coluna(0, 0, SOCO + 5, 1.4, 6.4, f.A)
    + [[-9, 0], [-5.5, -4.8], [5.5, -4.8], [9, 0], [5.5, 4.8], [-5.5, 4.8]].map(([x, y]) => f.coluna(x, y, SOCO, 4, 1.6, 'lo')).join(''),
  // ---------- LG 3.7 · seleção de inferência: o texto, o leitor e os instrumentos de validação ----------
  // Folha do texto em pé no suporte, com as linhas e um trecho grifado.
  folha: f => folhaBase(f, 19) + f.laje(-5, 0.5, 6.5, 0.5, SOCO + 9.6, 2, f.A),
  // Leitor: a pessoa e o balão do que ela pensa.
  leitor: f => f.coluna(-6, 0, SOCO, 9, 2.8) + f.coluna(-6, 0, SOCO + 9, 4.2, 2.1, 'hi')
    + f.coluna(-1.6, 0, SOCO + 13.4, 1, 0.7, f.A) + f.coluna(0.4, 0, SOCO + 15, 1.2, 1, f.A) + f.laje(2, -1.2, 11, 2.4, SOCO + 16.4, 6.4, f.A),
  // Âncora: argola, haste, travessa e os dois braços presos ao soco.
  ancora: f => f.laje(-8.5, -0.9, 17, 1.8, SOCO + 1.4, 2.2, f.A) + f.laje(-8.5, -0.9, 2.2, 1.8, SOCO + 3.6, 4.4, f.A) + f.laje(6.3, -0.9, 2.2, 1.8, SOCO + 3.6, 4.4, f.A)
    + f.coluna(0, 0, SOCO + 3.6, 13, 0.9) + f.laje(-4, -0.6, 8, 1.2, SOCO + 14, 1.3) + f.coluna(0, 0, SOCO + 16.6, 1.6, 2.1, f.A),
  // Medidores de força: uma, duas ou três marcas cheias.
  medidor1: f => medidor(f, 1),
  medidor2: f => medidor(f, 2),
  medidor3: f => medidor(f, 3),
  // Escada dos horizontes de compreensão: cinco degraus, um deles em destaque.
  degrau1: f => escada(f, 1),
  degrau2: f => escada(f, 2),
  degrau3: f => escada(f, 3),
  degrau4: f => escada(f, 4),
  degrau5: f => escada(f, 5),
  // Folha com uma tira acrescentada à margem: a conclusão diz mais que o texto.
  folha_mais: f => folhaBase(f, 19) + f.laje(7.2, -0.5, 5.4, 1, SOCO + 5, 9, f.A),
  // Folha cortada: o tracejado marca a parte do texto que ficou de fora.
  folha_menos: f => folhaBase(f, 9) + f.laje(-7, -0.5, 14, 1, SOCO + 10.2, 0.9, f.A)
    + f.linha([-7, 0, SOCO + 11.1], [-7, 0, SOCO + 20.2], f.A, { dashed: true }) + f.linha([-7, 0, SOCO + 20.2], [7, 0, SOCO + 20.2], f.A, { dashed: true }) + f.linha([7, 0, SOCO + 20.2], [7, 0, SOCO + 11.1], f.A, { dashed: true }),
  // Folha riscada: a conclusão bate de frente com o texto.
  folha_riscada: f => folhaBase(f, 19) + f.linha([-5.6, 0.6, SOCO + 18.6], [5.6, 0.6, SOCO + 3], f.A) + f.linha([5.6, 0.6, SOCO + 18.6], [-5.6, 0.6, SOCO + 3], f.A),
};

// Folha em pé (altura h acima do suporte) com linhas de texto na face da frente.
function folhaBase(f, h) {
  const linhas = Math.max(2, Math.floor((h - 3) / 2.6));
  return f.laje(-8.5, -2.2, 17, 4.4, SOCO, 1.2, 'lo') + f.laje(-7, -0.5, 14, 1, SOCO + 1.2, h, 'hi')
    + Array.from({ length: linhas }, (_, i) => f.linha([-5, 0.6, SOCO + h - 1 - i * 2.6], [i === linhas - 1 ? 1 : 5, 0.6, SOCO + h - 1 - i * 2.6], 'lo')).join('');
}
// Medidor de coluna com três marcas; as `n` de baixo ficam cheias.
function medidor(f, n) {
  return f.laje(-6, -3.4, 12, 6.8, SOCO, 1.6, 'lo') + f.laje(-5.4, -1.4, 1.2, 2.8, SOCO + 1.6, 18.6)
    + [0, 1, 2].map(i => f.laje(-3.2, -2.2, 7.6, 4.4, SOCO + 1.6 + i * 6.2, 5.2, i < n ? f.A : 'lo')).join('');
}
// Escada de cinco degraus ao longo de x; o degrau `n` é o destaque.
function escada(f, n) {
  return [0, 1, 2, 3, 4].map(i => f.laje(-13 + i * 5.2, -4.5, 5.2, 9, SOCO, 3.4 * (i + 1), i === n - 1 ? f.A : 'mid')).join('');
}

export const EMBLEMAS = Object.freeze(Object.keys(DESENHOS));

// Tom do destaque conforme a correção: verde (certo), vermelho (errado) ou neutro.
const tomDe = ok => (ok === true ? 'green' : ok === false ? 'red' : 'lit');
const classeDe = ok => (ok === true ? ' kit-bench--ok' : ok === false ? ' kit-bench--erro' : '');

/**
 * Desenha um emblema.
 * @param {object} p  projeção
 * @param {{ nome: string, x: number, y: number, z?: number, escala?: number, ok?: boolean|null }} emblema
 */
export function emblemaSvg(p, { nome, x: ox, y: oy, z: oz = 0, escala: s = 1, ok = null }) {
  const desenhar = DESENHOS[nome] ?? DESENHOS.pergaminho;
  const A = tomDe(ok);
  const laje = (x, y, w, d, z, h, tom = 'hi') => solidSvg(
    slabOf({ x: ox + x * s, y: oy + y * s, w: w * s, d: d * s, r: Math.min(0.4 * s, w * s * 0.4, d * s * 0.4) }, oz + z * s, h * s, p, 4, 0.1),
    { tone: tom, crease: 'faint', className: 'kit-emblema' + (tom === A ? classeDe(ok) : '') },
  );
  const coluna = (x, y, z, h, r, tom = 'hi') => solidSvg(
    cylinder(ox + x * s, oy + y * s, r * s, oz + z * s, h * s, p, 16, 0.1),
    { tone: tom, crease: 'faint', className: 'kit-emblema' + (tom === A ? classeDe(ok) : '') },
  );
  const linha = (a, b, tom = 'mid', extra = {}) => lineSvg(segment([ox + a[0] * s, oy + a[1] * s, oz + a[2] * s], [ox + b[0] * s, oy + b[1] * s, oz + b[2] * s], p), { tone: tom, ...extra });
  const aro = (x, y, r, z, tom = 'mid') => lineSvg(ring(ox + x * s, oy + y * s, r * s, oz + z * s, p), { tone: tom });
  const soco = laje(-14, -7, 28, 14, 0, SOCO, 'lo');
  return groupSvg(soco + desenhar({ laje, coluna, linha, aro, A }), { class: 'kit-emblema-grupo', 'data-emblema': nome });
}

// ---------- que objeto cada destino, etapa ou saída recebe ----------
// A chave é o `value` do destino, o `id` da etapa ou o `id` da saída da prática. Nenhuma chave
// carrega o gabarito: o objeto diz de que assunto se trata, não onde cada ficha vai.
const ESTADO = {
  // CP 9 · formação do Estado moderno
  espacial: 'mapa', soberanias: 'castelo', separacao: 'povo', categorias: 'palacio',
  guerra: 'lancas', tratados: 'pergaminho', marco: 'bandeira',
  // Maquiavel e Bodin
  maquiavel: 'espada', bodin: 'livro',
  // Hobbes e Bossuet
  hobbes: 'coroa', bossuet: 'cruz', natureza: 'lancas', contrato: 'pergaminho', soberano: 'coroa', legitimidade: 'selo',
  // contratualismo liberal
  locke: 'escudo', montesquieu: 'tres_colunas', rousseau: 'assembleia',
  // Marx e a tradição marxista
  superestrutura: 'palacio', ditadura: 'bandeira', extincao: 'ruina',
  gramsci: 'castelo', althusser: 'lancas', poulantzas: 'valvula', offe: 'pilha_torta', derivacionistas: 'fabrica',
  // Weber
  tradicional: 'castelo', carismatica: 'palanque', legal: 'livro',
  // modelos de Estado
  bemestar: 'casa', crise: 'pilha_torta', regulador: 'valvula', centralizador: 'coroa', liberal: 'banca', interventor: 'guindaste',
  // elementos constitutivos
  territorio: 'mapa', povo: 'povo', governo: 'palacio', soberania: 'cetro',
  // estatalidade e titularidade
  populacao: 'assembleia', nacao: 'bandeira',
  imprescritibilidade: 'ampulheta', indelegabilidade: 'cadeado', indivisibilidade: 'bloco', irrepresentabilidade: 'assembleia',
  // origem do Estado e pacto
  forca: 'espada', pacto: 'pergaminho',
  // guerra, tributação e absolutismo
  vassalagem: 'castelo', exercito: 'lancas', igreja: 'igreja', tilly: 'lancas', elias: 'mesa', anderson: 'castelo',
  // nação e cidadania social
  civis: 'balanca', politicos: 'urna', sociais: 'casa', social: 'casa', democracia: 'urna', brasil: 'livro',
};

const BRASIL = {
  // Império
  independencia: 'bandeira', unitario: 'livro', assembleias: 'palacio', maioridade: 'coroa', conselho: 'mesa',
  eleitos: 'urna', dissolve: 'coroa',
  // República Velha
  federal: 'mapa', quadrienal: 'ampulheta', visivel: 'urna', local: 'mesa', degola: 'diploma', apoio: 'ponte',
  // Crise de 1961-1964
  parlamentarismo: 'congresso', plebiscito: 'urna', comicio: 'palanque', solucao: 'congresso', reformas: 'palanque', desfecho: 'tanque',
  // Interpretações do poder estatal
  marxista: 'fabrica', patrimonialista: 'palacio', faoro: 'mesa', caio: 'banca', florestan: 'fabrica', vianna: 'castelo', schwartzman: 'mapa',
  // Disputas imperiais e origens constitucionais
  outorgada: 'coroa', promulgada: 'urna', ato: 'mapa', interpretacao: 'cadeado',
  // Era Vargas e administração pública
  original: 'livro', acrescimo: 'pergaminho', interventores: 'palacio', voto: 'urna', constituicao: 'livro', partidos: 'cadeado', eficiencia: 'valvula',
  // Partidos, autoritarismo e redemocratização
  ai2: 'cadeado', ai5: 'tanque', reforma: 'urna', anc: 'congresso', republica46: 'palanque', regime: 'tanque', redemocratizacao: 'urna',
};

// LG 3.7: a chave é o destino, o alvo ou a saída; a folha é o texto, a ponte é o saber partilhado,
// a balança compara a força do item com a do texto e o selo é a conclusão autorizada.
const INFERENCIA = {
  texto: 'folha', leitor: 'leitor', partilhado: 'ponte',
  necessaria: 'medidor3', provavel: 'medidor2', possivel: 'medidor1',
  falta: 'degrau1', minimo: 'degrau2', maximo: 'degrau3', problematico: 'degrau4', indevido: 'degrau5',
  ancora: 'ancora', ponte: 'ponte', forca: 'balanca', autorizada: 'selo',
  extrapolacao: 'folha_mais', reducao: 'folha_menos', contradicao: 'folha_riscada',
};

export const EMBLEMAS_POR_TEMA = Object.freeze({ estado: Object.freeze(ESTADO), brasil: Object.freeze(BRASIL), inferencia: Object.freeze(INFERENCIA) });

export const emblemaDe = (tema, chave) => EMBLEMAS_POR_TEMA[tema]?.[chave] ?? 'pergaminho';

const okDoDestino = destino => {
  if (!destino.blocos.length) return null;
  if (destino.blocos.some(bloco => bloco.ok === false)) return false;
  return destino.blocos.every(bloco => bloco.ok === true) ? true : null;
};

/**
 * Emblemas de uma bancada, na ordem das peças que a mecânica desenha (destinos, posições ou saídas).
 * Devolve null quando o tema não tem emblemas.
 */
export function emblemasDaBancada(bancada, tema) {
  if (!EMBLEMAS_POR_TEMA[tema]) return null;
  if (bancada.tipo === 'painel') return bancada.saidas.map(saida => ({ nome: emblemaDe(tema, saida.id), ok: saida.acesa ? true : null }));
  if (bancada.tipo === 'trilho') return bancada.posicoes.map(pos => ({ nome: emblemaDe(tema, pos.id), ok: pos.ok ?? null }));
  return bancada.destinos.map(destino => ({ nome: emblemaDe(tema, destino.value), ok: okDoDestino(destino) }));
}

// Cena de emblemas: o mostruário no fundo da bancada, um objeto por peça da mecânica, alinhado a ela.
// `xs` são os centros (x) das peças que a mecânica desenhou; os emblemas ficam atrás delas.
export const FUNDO_DOS_EMBLEMAS = 28;
export function cenaDeEmblemas(emblemas, tema) {
  const passoMinimo = xs => (xs.length > 1 ? Math.min(...xs.slice(1).map((x, i) => x - xs[i])) : 60);
  const escalaDe = xs => Math.max(0.7, Math.min(1.7, (passoMinimo(xs) - 4) / LARGURA_EMBLEMA));
  return {
    fundo: FUNDO_DOS_EMBLEMAS,
    larguraMin: 164, // a base não fica mais estreita que a das cenas anteriores: os nomes das plaquinhas cabem inteiros
    altura: ALTURA_EMBLEMA * 1.7,
    emblemas,
    // Peças altas que o enquadramento conhece: o emblema mais alto, na escala em que será desenhado.
    altos: (largura, xs = []) => [[-largura / 2, 5 + ALTURA_EMBLEMA * escalaDe(xs)], [largura / 2, 5 + ALTURA_EMBLEMA * escalaDe(xs)]],
    svg(p, { meiaP, xs = [] }) {
      const s = escalaDe(xs);
      const y = -meiaP - FUNDO_DOS_EMBLEMAS / 2;
      const pecas = emblemas.map((emblema, i) => ({ depth: depthOf([xs[i] ?? 0, y, 0], p), svg: emblemaSvg(p, { ...emblema, x: xs[i] ?? 0, y, z: 5, escala: s }) }));
      return groupSvg(pecas.sort((a, b) => a.depth - b.depth).map(peca => peca.svg).join(''), { class: 'kit-cena', 'data-cena': tema });
    },
  };
}
