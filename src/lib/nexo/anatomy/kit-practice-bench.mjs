// Bancada isométrica comum das práticas por Tópico (CP 9, CP 10, TI 1.1).
// Recebe o modelo da bancada (modeloDaBancada, do motor de correção) e desenha um
// objeto físico para cada mecânica:
//   bandejas (classificar) · balança (comparar) · postes e fios (associar)
//   trilho (ordenar) · painel de botões e lâmpadas (simular)
// Um bloco só acende quando a correção o marca como certo; uma lâmpada da simulação
// só acende quando a saída do modelo está acesa. Função pura: mesmo modelo → mesmo SVG.
//
// Leitura: a figura é enquadrada justa no desenho (largura fixa, altura que sai do próprio
// desenho) e todo nome fica numa plaquinha de pé, voltada para o observador. De pé a letra
// não é achatada pela perspectiva, como seria deitada no tampo.

import {
  cylinder, depthOf, faceTextSvg, figureSvg, lineSvg, segment,
  sideMatrix, slabOf, solidSvg, topMatrix,
} from './iso-kit.mjs';
import { enquadrarJusto } from './enquadrar.mjs';
import { cenaDe } from './kit-cenas.mjs';
import { cenaDeEmblemas, emblemasDaBancada } from './kit-emblemas.mjs';

const H_BASE = 5;
// Câmera quase de frente: o eixo dos nomes fica perto da horizontal.
const AZIMUTE = 66;
const ELEVACAO = 30;
const RAD = Math.PI / 180;
// Quanto de tampo uma peça de pé esconde atrás de si, por unidade de altura.
const SOMBRA = Math.cos(ELEVACAO * RAD) / (Math.sin(ELEVACAO * RAD) * Math.sin(AZIMUTE * RAD));
const MARGEM = 6;
const curto = (texto, max = 16) => (texto.length > max ? texto.slice(0, Math.max(1, max - 1)) + '…' : texto);

// Tom da aresta conforme a correção: verde (certo), vermelho (errado) ou neutro.
const tomDe = ok => (ok === true ? 'green' : ok === false ? 'red' : 'hi');
const classeDe = (base, ok) => base + (ok === true ? ' kit-bench--ok' : ok === false ? ' kit-bench--erro' : '');

// Base da bancada, de yTras (onde começa a cena, ao fundo) a yFrente. `alturaMax`: peça mais alta
// da mecânica. `cena` (opcional): objetos reais do assunto ao fundo (ver kit-cenas.mjs).
// O enquadramento é justo: a largura é a da figura e a altura sai dos pontos extremos do desenho.
function moldura({ largura: larguraBase, yTras, yFrente, alturaMax, width, cena = null, xs = [] }) {
  const largura = Math.max(larguraBase, cena?.larguraMin ?? 0);
  const meiaL = largura / 2;
  const fundo = cena?.fundo ?? 0;
  const pontos = [];
  for (const x of [-meiaL, meiaL]) {
    for (const y of [yTras - fundo, yFrente]) pontos.push([x, y, 0]);
    for (const y of [yTras, yFrente]) pontos.push([x, y, H_BASE + alturaMax]);
  }
  // Peças altas da cena: só elas contam para a altura, não a largura inteira do fundo.
  for (const [x, z] of cena?.altos?.(largura, xs) ?? (cena ? [[-meiaL, cena.altura], [meiaL, cena.altura]] : [])) {
    pontos.push([x, yTras - fundo, H_BASE + z], [x, yTras, H_BASE + z]);
  }
  const { p, height } = enquadrarJusto(pontos, width, { margem: MARGEM, azimuth: AZIMUTE, elevation: ELEVACAO });
  const placaBase = solidSvg(slabOf({ x: -meiaL, y: yTras - fundo, w: largura, d: yFrente - yTras + fundo, r: 6 }, 0, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
  const base = placaBase + (cena ? cena.svg(p, { largura, meiaP: -yTras, indicadores: cena.indicadores ?? [], estado: cena.estado ?? {}, xs }) : '');
  return { p, base, height, largura };
}

const larguraCom = (larguraBase, cena) => Math.max(larguraBase, cena?.larguraMin ?? 0);
const porProfundidade = pecas => pecas.sort((a, b) => a.depth - b.depth).map(peca => peca.svg).join('');

// Letra da ficha: a mesma que a lista de opções mostra. `frente`: na face voltada ao observador
// (blocos empilhados, cujo topo fica coberto); senão, no topo da peça.
const comClasse = texto => texto.replace('class="iso-face-text"', 'class="iso-face-text kit-bench-sigla"');
const siglaNoTopo = (sigla, x, y, z, p, tamanho) => (sigla
  ? comClasse(faceTextSvg(topMatrix([x, y + tamanho * 0.36], z + 0.05, p), sigla, { size: tamanho, tone: 'hi', anchor: 'middle' })) : '');
const siglaNaFrente = (sigla, x, y, z, p, tamanho) => (sigla
  ? comClasse(faceTextSvg(sideMatrix([x, y + 0.08], z, p, 'left'), sigla, { size: tamanho, tone: 'hi', anchor: 'middle' })) : '');

function bloco(cx, cy, z, p, { ok, w = 18, d = 10, h = 4, className = 'kit-bench-bloco', sigla = null, frente = false } = {}) {
  const corpoLetra = Math.min(3.2, h - 0.6);
  const letra = frente
    ? siglaNaFrente(sigla, cx, cy + d / 2, z + (h - corpoLetra * 0.72) / 2, p, corpoLetra)
    : siglaNoTopo(sigla, cx, cy, z + h, p, Math.min(d - 2.4, 7));
  return {
    depth: depthOf([cx, cy, z], p),
    svg: solidSvg(slabOf({ x: cx - w / 2, y: cy - d / 2, w, d, r: 1.5 }, z, h, p, 6, 0.3), {
      tone: tomDe(ok), crease: 'faint', lit: ok === true, className: classeDe(className, ok),
    }) + letra,
  };
}

// ---------- plaquinhas de nome ----------
const LARGURA_DA_LETRA = 0.64; // fonte monoespaçada, com o espaçamento do kit
const CORPO_MINIMO = 3.4;
const ENTRELINHA = 1.22;
const ESPESSURA_DA_PLACA = 1.6;

// Parte o nome em `linhas` linhas sem cortar palavra, deixando a linha mais longa o mais curta possível.
// Um travessão entre duas palavras («Presidente–governadores») também é ponto de quebra; o hífen
// de palavra composta não é.
const juntar = partes => partes.reduce((linha, parte) => linha + (linha === '' || /\S{4}–$/.test(linha) ? '' : ' ') + parte, '');
function quebrar(texto, linhas) {
  const palavras = texto.split(' ').flatMap(palavra => palavra.split(/(?<=\S{4}–)(?=\S{4})/));
  const total = Math.min(linhas, palavras.length);
  if (total <= 1) return [texto];
  let melhor = null;
  const tentar = (inicio, restantes, feitas) => {
    if (restantes === 1) {
      const candidato = [...feitas, juntar(palavras.slice(inicio))];
      const maior = Math.max(...candidato.map(linha => linha.length));
      if (!melhor || maior < melhor.maior) melhor = { maior, linhas: candidato };
      return;
    }
    for (let fim = inicio + 1; fim <= palavras.length - (restantes - 1); fim += 1) {
      tentar(fim, restantes - 1, [...feitas, juntar(palavras.slice(inicio, fim))]);
    }
  };
  tentar(0, total, []);
  return melhor.linhas;
}
const maiorLinha = linhas => Math.max(...linhas.map(linha => linha.length));

// Uma fileira de plaquinhas usa um só corpo de letra e uma só altura: o maior corpo com que
// todos os nomes cabem na `faixa`, em até `linhasMax` linhas. Só corta um nome se nem o corpo
// mínimo couber.
function medirPlacas(nomes, faixa, { corpoMax = 6.8, linhasMax = 3 } = {}) {
  const util = faixa - 4;
  const melhorCorpo = nome => Math.max(...Array.from({ length: linhasMax }, (_, i) => util / (maiorLinha(quebrar(nome, i + 1)) * LARGURA_DA_LETRA)));
  const corpo = Math.max(CORPO_MINIMO, Math.min(corpoMax, ...nomes.map(melhorCorpo)));
  const cabem = Math.floor(util / (corpo * LARGURA_DA_LETRA) + 1e-6);
  const textos = nomes.map(nome => {
    for (let n = 1; n <= linhasMax; n += 1) {
      const linhas = quebrar(nome, n);
      if (maiorLinha(linhas) <= cabem) return linhas;
    }
    return quebrar(nome, linhasMax).map(linha => curto(linha, cabem));
  });
  const linhas = Math.max(...textos.map(texto => texto.length));
  return { corpo: Number(corpo.toFixed(2)), textos, faixa, altura: Number((linhas * corpo * ENTRELINHA + 2.6).toFixed(2)) };
}

// Fileiras de plaquinhas para destinos lado a lado, a cada `passo`, numa base de meia largura
// `meiaL`. Se numa só fileira a letra ficar pequena, as plaquinhas alternam em duas fileiras e
// cada uma ganha até o dobro da largura. Nenhuma plaquinha sai da base: as das pontas encostam
// na borda, e a largura comum é a maior com que as vizinhas da mesma fileira não se tocam.
function planejarPlacas(nomes, passo, meiaL, opcoes = {}) {
  const n = nomes.length;
  const larguraMax = opcoes.larguraMax ?? 84;
  const limite = meiaL - 3;
  const centros = nomes.map((_, i) => -((n - 1) * passo) / 2 + i * passo);
  const xsCom = faixa => centros.map(c => Math.max(-limite + faixa / 2, Math.min(limite - faixa / 2, c)));
  const pronto = (plano, fileiras) => ({ ...plano, fileiras, xs: xsCom(plano.faixa) });
  const uma = medirPlacas(nomes, Math.min(passo - 3, larguraMax), opcoes);
  if (n < 3 || uma.corpo >= (opcoes.corpoBom ?? 5)) return pronto(uma, 1);
  const cabe = faixa => {
    const xs = xsCom(faixa);
    return xs.every((x, i) => i + 2 >= n || xs[i + 2] - x >= faixa + 2);
  };
  let faixa = Math.min(passo * 2 - 4, larguraMax);
  while (faixa > passo - 3 && !cabe(faixa)) faixa -= 1;
  const duas = medirPlacas(nomes, faixa, opcoes);
  return duas.corpo > uma.corpo * 1.12 ? pronto(duas, 2) : pronto(uma, 1);
}

// Posições (y) das fileiras de plaquinhas: a de trás fica logo à frente da mecânica, sem cobrir
// o que estiver acima de `zLivre`; a da frente não cobre a de trás.
function fileirasDe(plano, yMecanica, zLivre) {
  const y1 = yMecanica + SOMBRA * Math.max(plano.altura - zLivre, 0) + 2;
  const ys = plano.fileiras === 2 ? [y1, y1 + SOMBRA * (plano.altura - 1) + 1.5] : [y1];
  return { ys, yDe: i => ys[i % ys.length], ultima: ys[ys.length - 1] };
}

function placa(linhas, cx, y, p, { corpo, altura, faixa }) {
  const corpoSvg = solidSvg(slabOf({ x: cx - faixa / 2, y: y - ESPESSURA_DA_PLACA, w: faixa, d: ESPESSURA_DA_PLACA, r: 0.5 }, H_BASE, altura, p, 4, 0.2), {
    tone: 'mid', crease: 'faint', className: 'kit-bench-placa',
  });
  const passoLinha = corpo * ENTRELINHA;
  const topo = H_BASE + altura - (altura - linhas.length * passoLinha) / 2;
  const texto = linhas.map((linha, i) => faceTextSvg(
    sideMatrix([cx, y + 0.08], topo - (i + 1) * passoLinha + corpo * 0.34, p, 'left'), linha, { size: corpo, tone: 'hi', anchor: 'middle' },
  ).replace('class="iso-face-text"', 'class="iso-face-text kit-bench-nome"')).join('');
  return { depth: depthOf([cx, y, H_BASE], p), svg: corpoSvg + texto };
}

// Fichas colocadas num destino: lado a lado, em grade, para a letra de cada uma ficar à vista.
// Só passam a uma segunda camada quando a grade enche.
function grade(blocos, cx, cy, z, p, { colunas, linhas, w, d, passoX, passoY }) {
  const porCamada = colunas * linhas;
  return blocos.map((b, k) => {
    const camada = Math.floor(k / porCamada);
    const col = (k % porCamada) % colunas;
    const lin = Math.floor((k % porCamada) / colunas);
    const x = cx + (col - (colunas - 1) / 2) * passoX;
    const usadas = Math.min(linhas, Math.ceil(Math.min(blocos.length - camada * porCamada, porCamada) / colunas));
    const y = cy + (lin - (usadas - 1) / 2) * passoY;
    return { camada, ...bloco(x, y, z + camada * 4.6, p, { ok: b.ok, w, d, h: 4, sigla: b.sigla }) };
  }).sort((a, b) => a.camada - b.camada || a.depth - b.depth).map(peca => peca.svg).join('');
}

// Fichas ainda sem lugar: uma fileira na frente da bancada.
function soltosNaFrente(soltos, largura, y, p, pecas) {
  const n = soltos.length;
  if (!n) return;
  const passo = Math.min(22, (largura - 20) / n);
  soltos.forEach((solto, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    pecas.push(bloco(cx, y, H_BASE, p, { ok: null, w: Math.min(17, passo - 3), d: 9, h: 3, className: 'kit-bench-solto', sigla: solto.sigla }));
  });
}

// ---------- classificar ----------
function bandejas(bancada, width, cena) {
  const n = bancada.destinos.length;
  const largura = larguraCom(Math.max(n * 44 + 16, 120), cena);
  const passo = Math.min((largura - 16) / n, 66);
  const plano = planejarPlacas(bancada.destinos.map(destino => destino.label), passo, largura / 2);
  const filas = fileirasDe(plano, -4, 3);
  const ySoltos = filas.ultima + 11;
  const xsDestinos = bancada.destinos.map((_, i) => -((n - 1) * passo) / 2 + i * passo);
  const { p, base, height } = moldura({ largura, yTras: -40, yFrente: ySoltos + 9, alturaMax: Math.max(14, plano.altura), width, cena, xs: xsDestinos });
  const pecas = [];
  bancada.destinos.forEach((destino, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    const bandeja = solidSvg(slabOf({ x: cx - 19, y: -34, w: 38, d: 30, r: 3 }, H_BASE, 3, p, 8, 0.4), { tone: 'mid', crease: 'faint', className: 'kit-bench-bandeja' });
    // A bandeja e sua pilha formam uma peça: a pilha é sempre desenhada por cima.
    const pilha = grade(destino.blocos, cx, -19, H_BASE + 3, p, { colunas: 2, linhas: 3, w: 15, d: 8, passoX: 17, passoY: 9.4 });
    pecas.push({ depth: depthOf([cx, -16, H_BASE], p), svg: bandeja + pilha });
    pecas.push(placa(plano.textos[i], plano.xs[i], filas.yDe(i), p, plano));
  });
  soltosNaFrente(bancada.soltos, largura, ySoltos, p, pecas);
  return { height, corpo: [base, porProfundidade(pecas)] };
}

// ---------- comparar ----------
function balanca(bancada, width, cena) {
  const largura = larguraCom(150, cena);
  const [esq, dir] = bancada.destinos;
  const plano = medirPlacas([esq.label, dir.label], 76, { corpoMax: 7.6 });
  const yPlaca = 12;
  const ySoltos = yPlaca + 11;
  const { p, base, height } = moldura({ largura, yTras: -32, yFrente: ySoltos + 9, alturaMax: 52, width, cena, xs: [-42, 42] });
  const inclinacao = Math.max(-8, Math.min(8, (dir.blocos.length - esq.blocos.length) * 3));
  const zPrato = { [esq.value]: 26 + inclinacao, [dir.value]: 26 - inclinacao };
  const xPrato = { [esq.value]: -42, [dir.value]: 42 };
  const pecas = [];
  pecas.push({ depth: depthOf([0, -10, 0], p), svg: solidSvg(cylinder(0, -10, 4, H_BASE, 36, p, 24, 0.3), { tone: 'hi', crease: 'faint', className: 'kit-bench-coluna' }) });
  const linhas = [lineSvg(segment([-42, -10, zPrato[esq.value] + 14], [42, -10, zPrato[dir.value] + 14], p), { tone: 'hi' })];
  [esq, dir].forEach((lado, i) => {
    const x = xPrato[lado.value];
    const z = zPrato[lado.value];
    linhas.push(lineSvg(segment([x, -10, z + 2], [x, -10, z + 14], p), { tone: 'mid' }));
    const prato = solidSvg(cylinder(x, -10, 18, z, 2, p, 40, 0.3), { tone: 'mid', crease: 'faint', className: 'kit-bench-prato' });
    const pilha = grade(lado.blocos, x, -10, z + 2, p, { colunas: 2, linhas: 2, w: 13, d: 8, passoX: 14.6, passoY: 9.6 });
    // O prato fica no ar, acima da plaquinha: é desenhado depois dela.
    pecas.push({ depth: depthOf([x, yPlaca + 1, z], p), svg: prato + pilha });
    pecas.push(placa(plano.textos[i], x, yPlaca, p, plano));
  });
  soltosNaFrente(bancada.soltos, largura, ySoltos, p, pecas);
  return { height, corpo: [base, porProfundidade(pecas), ...linhas] };
}

// ---------- associar ----------
function pares(bancada, width, cena) {
  const destinos = bancada.destinos;
  const n = destinos.length;
  const largura = larguraCom(Math.max(n * 40 + 20, 120), cena);
  const passo = Math.min((largura - 20) / n, 60);
  const plano = planejarPlacas(destinos.map(dst => dst.label), passo, largura / 2);
  // As plaquinhas ficam longe o bastante para o topo dos postes de itens continuar à vista.
  const filas = fileirasDe(plano, -21, 3);
  const recuo = Math.max(0, 8 - filas.ys[0]);
  const yDe = i => filas.yDe(i) + recuo;
  const { p, base, height } = moldura({ largura, yTras: -36, yFrente: filas.ultima + recuo + 5, alturaMax: Math.max(12, plano.altura + 2), width, cena, xs: plano.xs });
  const xDe = i => plano.xs[i];
  const itens = [...bancada.soltos.map(s => ({ ...s, alvo: null, ok: null })),
    ...destinos.flatMap(dst => dst.blocos.map(b => ({ ...b, alvo: dst.value })))];
  // Os postes de itens mantêm a ordem do modelo, não a do momento da ligação.
  itens.sort((a, b) => a.id.localeCompare(b.id));
  const pecas = [];
  const fios = [];
  // Destino: a plaquinha com o nome, com um borne em cima, onde o fio chega.
  destinos.forEach((dst, i) => {
    const peca = placa(plano.textos[i], xDe(i), yDe(i), p, plano);
    const borne = solidSvg(cylinder(xDe(i), yDe(i) - ESPESSURA_DA_PLACA / 2, 1.5, H_BASE + plano.altura, 1.4, p, 14, 0.2), { tone: 'hi', crease: 'faint', className: 'kit-bench-alvo' });
    pecas.push({ depth: peca.depth, svg: peca.svg + borne });
  });
  const mItens = itens.length;
  itens.forEach((item, i) => {
    const x = -((mItens - 1) * passo) / 2 + i * passo;
    pecas.push({
      depth: depthOf([x, -26, H_BASE], p),
      svg: solidSvg(cylinder(x, -26, 5.5, H_BASE, 10, p, 24, 0.3), {
        tone: tomDe(item.ok), crease: 'faint', lit: item.ok === true, className: classeDe('kit-bench-item', item.ok),
      }) + siglaNoTopo(item.sigla, x, -26, H_BASE + 10, p, 6.4),
    });
    if (item.alvo) {
      const j = destinos.findIndex(dst => dst.value === item.alvo);
      fios.push(lineSvg(segment([x, -22, H_BASE + 10], [xDe(j), yDe(j) - ESPESSURA_DA_PLACA / 2, H_BASE + plano.altura + 1.4], p), { tone: tomDe(item.ok) }));
    }
  });
  return { height, corpo: [base, porProfundidade(pecas), ...fios] };
}

// ---------- ordenar ----------
function trilho(bancada, width, cena) {
  const n = bancada.posicoes.length;
  const largura = larguraCom(Math.max(n * 32 + 20, 120), cena);
  const passo = Math.min((largura - 20) / n, 44);
  const { p, base, height } = moldura({ largura, yTras: -16, yFrente: 26, alturaMax: 10, width, cena, xs: bancada.posicoes.map((_, i) => -((n - 1) * passo) / 2 + i * passo) });
  const pecas = [];
  const comprimento = n * passo + 4;
  const trilhoSvg = solidSvg(slabOf({ x: -comprimento / 2, y: -7, w: comprimento, d: 14, r: 3 }, H_BASE, 2, p, 8, 0.3), { tone: 'mid', crease: 'faint', className: 'kit-bench-trilho' });
  const numeros = [];
  bancada.posicoes.forEach((pos, i) => {
    const cx = -((n - 1) * passo) / 2 + i * passo;
    pecas.push(bloco(cx, 0, H_BASE + 2, p, { ok: pos.ok, w: passo - 6, d: 14, h: 6, sigla: pos.sigla }));
    // Número da posição, deitado no tampo: um algarismo grande lê bem mesmo em perspectiva.
    numeros.push(faceTextSvg(topMatrix([cx, 20], H_BASE + 0.05, p), String(pos.posicao), { size: 9, tone: 'hi', anchor: 'middle' }));
  });
  return { height, corpo: [base, trilhoSvg, ...numeros, porProfundidade(pecas)] };
}

// ---------- simular ----------
function painel(bancada, width, cena) {
  const nc = bancada.controles.length;
  const ns = bancada.saidas.length;
  const largura = larguraCom(Math.max(nc, ns) * 40 + 24, cena);
  const passoC = Math.min((largura - 24) / nc, 84);
  const passoS = Math.min((largura - 24) / ns, 84);
  const opcoes = { corpoMax: 5.6, corpoBom: 4.2 };
  const planoC = planejarPlacas(bancada.controles.map(ctl => ctl.label), passoC, largura / 2, opcoes);
  const planoS = planejarPlacas(bancada.saidas.map(saida => saida.label), passoS, largura / 2, opcoes);
  // De trás para a frente: botões, plaquinhas dos botões e plaquinhas das saídas. A lâmpada de
  // cada saída fica em cima da sua plaquinha: nome e estado no mesmo objeto, sempre à vista.
  const H_LAMPADA = 2.8;
  const yBotao = -24;
  const filasC = fileirasDe(planoC, yBotao + 10, 2);
  const filasS = fileirasDe({ ...planoS, altura: planoS.altura + H_LAMPADA }, filasC.ultima, 1);
  const { p, base, height } = moldura({ largura, yTras: -38, yFrente: filasS.ultima + 5, alturaMax: Math.max(planoC.altura, planoS.altura + H_LAMPADA), width, cena, xs: planoS.xs });
  const pecas = [];
  bancada.controles.forEach((ctl, i) => {
    const cx = -((nc - 1) * passoC) / 2 + i * passoC;
    let svg = solidSvg(cylinder(cx, yBotao, 10, H_BASE, 6, p, 32, 0.5), { tone: tomDe(ctl.ok), crease: 'faint', className: classeDe('kit-bench-botao', ctl.ok) });
    if (ctl.indice >= 0) {
      const passoAng = ctl.total > 1 ? 120 / (ctl.total - 1) : 0;
      const ang = ((-60 + ctl.indice * passoAng) - 90) * Math.PI / 180;
      svg += lineSvg(segment([cx, yBotao, H_BASE + 6.2], [cx + Math.cos(ang) * 8, yBotao + Math.sin(ang) * 8, H_BASE + 6.2], p), { tone: 'hi' });
    }
    pecas.push({ depth: depthOf([cx, yBotao, H_BASE], p), svg });
    pecas.push(placa(planoC.textos[i], planoC.xs[i], filasC.yDe(i), p, planoC));
  });
  bancada.saidas.forEach((saida, i) => {
    const x = planoS.xs[i];
    const y = filasS.yDe(i);
    const peca = placa(planoS.textos[i], x, y, p, planoS);
    const lampada = solidSvg(slabOf({ x: x - 7, y: y - ESPESSURA_DA_PLACA - 0.8, w: 14, d: ESPESSURA_DA_PLACA + 1.6, r: 1.2 }, H_BASE + planoS.altura, H_LAMPADA, p, 6, 0.3), {
      tone: saida.acesa ? 'hi' : 'lo', crease: 'faint', lit: saida.acesa,
      className: saida.acesa ? 'kit-bench-lampada kit-bench-lampada--on' : 'kit-bench-lampada',
    });
    pecas.push({ depth: peca.depth, svg: peca.svg + lampada });
  });
  return { height, corpo: [base, porProfundidade(pecas)] };
}

// Estado atual dos controles (id → valor), para a cena mostrar o efeito de cada escolha no documento.
export function estadoDe(bancada) {
  return bancada.tipo === 'painel' ? Object.fromEntries(bancada.controles.map(controle => [controle.id, controle.valor])) : {};
}

// Indicadores que a cena do assunto mostra: o mesmo estado que a correção usa.
// `aceso`: saída ligada (simular) ou decisão certa depois de corrigir. `ok === false`: decisão errada.
export function indicadoresDe(bancada) {
  if (bancada.tipo === 'painel') return bancada.saidas.map(saida => ({ label: saida.label, aceso: saida.acesa, ok: null }));
  if (bancada.tipo === 'trilho') return bancada.posicoes.map(pos => ({ label: pos.posicao + '. ' + pos.label, aceso: pos.ok === true, ok: pos.ok }));
  const blocos = [...bancada.destinos.flatMap(dst => dst.blocos), ...bancada.soltos.map(solto => ({ ...solto, ok: null }))];
  return blocos.sort((a, b) => a.id.localeCompare(b.id)).map(bloco => ({ label: bloco.label, aceso: bloco.ok === true, ok: bloco.ok }));
}

// Tons da correção na bancada (o kit Anatomy acende arestas em branco; aqui certo = verde, errado = carmesim).
export const KIT_BENCH_CSS = '.kit-bench .kit-bench--ok>.iso-edge{stroke:var(--anatomy-green)}'
  + '.kit-bench .kit-bench--erro>.iso-edge{stroke:var(--anatomy-red)}'
  + '.kit-bench .kit-bench--ok>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 22%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-bench--erro>.iso-top{fill:color-mix(in srgb,var(--anatomy-red) 22%,var(--anatomy-top))}'
  + '.kit-bench .kit-bench-lampada--on>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 35%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-cena--on>.iso-top{fill:color-mix(in srgb,var(--anatomy-green) 45%,var(--anatomy-lit-top))}'
  + '.kit-bench .kit-cena--on>.iso-edge{stroke:var(--anatomy-green)}'
  + '.kit-bench .kit-cena--erro>.iso-edge{stroke:var(--anatomy-red)}'
  + '.kit-bench .kit-bench-sigla{font-weight:700;paint-order:stroke;stroke:var(--anatomy-paper);stroke-width:.9px;stroke-linejoin:round}'
  + '.kit-bench .kit-bench-nome{font-weight:600;letter-spacing:.02em}';

const DESENHOS = { bandejas, balanca, pares, trilho, painel };

/**
 * A altura da figura sai do próprio desenho (enquadramento justo); só a largura é escolhida.
 * @param {object} bancada  saída de modeloDaBancada
 * @param {{ width?: number, label?: string, standalone?: boolean, tema?: string }} [opcoes]
 * @returns {string} SVG completo
 */
export function kitPracticeBench(bancada, { width = 520, label, standalone = false, tema = null } = {}) {
  const desenhar = DESENHOS[bancada?.tipo];
  if (!desenhar) throw new Error('bancada desconhecida: ' + bancada?.tipo);
  // CP 9 e CP 10: o fundo é um mostruário de objetos do assunto, um por destino, etapa ou saída.
  const emblemas = emblemasDaBancada(bancada, tema);
  const cena = emblemas ? cenaDeEmblemas(emblemas, tema) : cenaDe(tema);
  const { corpo, height } = desenhar(bancada, width, cena && { ...cena, indicadores: indicadoresDe(bancada), estado: estadoDe(bancada) });
  const estilo = standalone ? '<style>' + KIT_BENCH_CSS + '</style>' : '';
  return figureSvg({ width, height, label: label ?? descreverBancada(bancada), body: estilo + corpo.join(''), standalone, className: 'kit-bench' });
}

// Descrição textual da bancada, usada como rótulo acessível.
export function descreverBancada(bancada) {
  if (bancada.tipo === 'trilho') return 'Trilho com ' + bancada.posicoes.length + ' etapas: ' + bancada.posicoes.map(pos => pos.posicao + '. ' + pos.label).join('; ');
  if (bancada.tipo === 'painel') {
    const acesas = bancada.saidas.filter(s => s.acesa).map(s => s.label);
    return 'Painel com ' + bancada.controles.length + ' controles; lâmpadas acesas: ' + (acesas.length ? acesas.join(', ') : 'nenhuma');
  }
  const nome = { bandejas: 'Bandejas', balanca: 'Balança', pares: 'Postes ligados' }[bancada.tipo];
  return nome + ': ' + bancada.destinos.map(dst => dst.label + ' (' + dst.blocos.length + ')').join(', ') + (bancada.soltos.length ? '; ' + bancada.soltos.length + ' sem lugar' : '');
}

// Elementos acesos esperados para um modelo, para conferência de testes.
export function acesosEsperados(bancada) {
  if (bancada.tipo === 'painel') return bancada.saidas.filter(s => s.acesa).length;
  if (bancada.tipo === 'trilho') return bancada.posicoes.filter(pos => pos.ok === true).length;
  return bancada.destinos.reduce((total, dst) => total + dst.blocos.filter(b => b.ok === true).length, 0);
}
