// Bancadas isométricas do TI 1.4 (r2 a r5), no kit Anatomy, com objetos do OneDrive no Windows:
// pastas, arquivos, nuvem, lixeira, histórico de versões e barra de espaço.
// Cada função recebe o mesmo estado que a correção usa e acende exatamente as peças
// que o modelo diz estarem ativas. Marca de ativo: a classe `ti14-lampada--on` (verde-patina).
// Funções puras: mesmo estado, mesmo SVG.

import {
  cylinder, figureSvg, lineOnTop, lineSvg, rise, slabOf, solidSvg,
} from './iso-kit.mjs';
import { efeitoDaAcao } from '../ti14-practices.js';
import {
  BASE_TOPO, OFF, ON, arquivo, base, novaPilha, nuvem, pasta, projecao, vaga, visto,
} from './onedrive-parts.mjs';

const SLOTS = [-40, 0, 40];

function figura(svg, width, height, label) {
  return figureSvg({ width, height, label, body: svg });
}

// r2 · Arquivos sob demanda. Uma pasta do OneDrive: o arquivo mantido no dispositivo fica levantado,
// com visto; o que está só online fica baixo, com a marca de nuvem. A antena acende com rede.
export function ti14FilesBench({ arquivos = [], rede = false }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height);
  const corpo = [base(p)];
  const folder = pasta(0, 0, BASE_TOPO, p, { largura: 124, profundidade: 36 });
  corpo.push(folder.svg);
  const fila = novaPilha(p);
  arquivos.slice(0, SLOTS.length).forEach((item, i) => {
    const sempre = item.estado === 'sempre';
    const cx = SLOTS[i];
    const card = arquivo(cx, 0, folder.topo, p, { alto: sempre, aceso: sempre });
    const marca = sempre ? visto(cx + 6, -9, card.topo, p) : nuvem(cx + 6, -9, card.topo, p);
    fila.add([cx, 0, folder.topo], card.svg + marca);
  });
  // Roteador: caixa baixa e antena. A antena acende quando há rede.
  fila.add([-60, 36, BASE_TOPO], solidSvg(slabOf({ x: -70, y: 30, w: 22, d: 12, r: 2 }, BASE_TOPO, 4, p, 8, 0.3), { tone: 'mid', crease: 'faint' })
    + solidSvg(cylinder(-64, 36, 1.8, BASE_TOPO + 4, 12, p, 16, 0.2), {
      tone: rede ? 'hi' : 'lo', crease: 'faint', lit: rede, className: rede ? ON : OFF,
    }));
  corpo.push(fila.svg());
  return figura(corpo.join(''), width, height, `Bancada de arquivos: ${arquivos.length} arquivo(s), rede ${rede ? 'disponível' : 'indisponível'}`);
}

// r3 · Sincronização. Duas pastas: a do computador (frente) e a da nuvem (fundo). Cada arquivo
// aparece onde o efeito da ação o deixa (liberar: só nuvem; excluir: nenhum; nada: os dois).
// Onde ele sumiu, fica o contorno tracejado da vaga.
const SLOTS_SYNC = [-28, 6, 40];
export function ti14SyncBench({ arquivos = [] }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height);
  const corpo = [base(p)];
  const lista = arquivos.slice(0, SLOTS_SYNC.length);
  const pastas = [{ nome: 'nuvem', cy: -26 }, { nome: 'local', cy: 26 }];

  // Emblemas: nuvem ao fundo, notebook na frente.
  corpo.push(nuvem(-60, -20, BASE_TOPO, p, { escala: 1.6, tom: 'hi' }));
  corpo.push(solidSvg(slabOf({ x: -70, y: 18, w: 12, d: 16, r: 1.5 }, BASE_TOPO, 2.4, p, 8, 0.2), { tone: 'mid', crease: 'faint' })
    + solidSvg(slabOf({ x: -70, y: 17, w: 12, d: 1.6, r: 0.4 }, BASE_TOPO, 12, p, 4, 0.1), { tone: 'hi', crease: 'faint' }));

  for (const lugar of pastas) {
    const folder = pasta(6, lugar.cy, BASE_TOPO, p, { largura: 104, profundidade: 34 });
    corpo.push(folder.svg);
    const fila = novaPilha(p);
    lista.forEach((item, i) => {
      const efeito = efeitoDaAcao(item.acao);
      const presente = lugar.nome === 'local' ? efeito.local : efeito.nuvem;
      const cx = SLOTS_SYNC[i];
      if (presente) {
        fila.add([cx, lugar.cy, folder.topo], arquivo(cx, lugar.cy, folder.topo, p, { alto: true, aceso: true }).svg);
      } else {
        fila.add([cx, lugar.cy, folder.topo], vaga(cx, lugar.cy, folder.topo, p));
      }
    });
    corpo.push(fila.svg());
  }
  return figura(corpo.join(''), width, height, `Bancada de sincronização: ${arquivos.length} arquivo(s)`);
}

// r4 · Recursos. Três objetos do OneDrive: histórico de versões (pilha de folhas), lixeira e
// barra de espaço. Acende o recurso escolhido em cada caso (uma peça por recurso).
const RECURSOS = ['historico', 'lixeira', 'limites'];
export function ti14ResourcesBench({ escolhas = {} }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height);
  const escolhidos = new Set(Object.values(escolhas).filter(valor => RECURSOS.includes(valor)));
  const corpo = [base(p)];
  const fila = novaPilha(p);

  // Histórico de versões: três folhas empilhadas; a de cima acende.
  {
    const cx = -48;
    const on = escolhidos.has('historico');
    let svg = '';
    for (let i = 0; i < 3; i += 1) {
      const topo = i === 2;
      const z = BASE_TOPO + i * 3;
      svg += solidSvg(slabOf({ x: cx - 11 + i * 1.5, y: -14, w: 22, d: 28, r: 2 }, z, 2.4, p, 8, 0.3), {
        tone: topo && on ? 'hi' : (topo ? 'mid' : 'lo'),
        crease: 'faint',
        lit: topo && on,
        className: topo ? (on ? ON : OFF) : undefined,
      });
    }
    const zTopo = BASE_TOPO + 6 + 2.4;
    for (let i = 0; i < 3; i += 1) {
      svg += lineSvg(lineOnTop([cx - 7 + 3, -6 + i * 5], [cx + 5 + 3, -6 + i * 5], zTopo, p), { tone: 'mid' });
    }
    fila.add([cx, 0, BASE_TOPO], svg);
  }

  // Lixeira: balde, tampa e alça.
  {
    const cx = 0;
    const on = escolhidos.has('lixeira');
    let svg = solidSvg(cylinder(cx, 0, 10, BASE_TOPO, 14, p, 32, 0.4), {
      tone: on ? 'hi' : 'lo', crease: 'faint', lit: on, className: on ? ON : OFF,
    });
    for (const grau of [20, 45, 70]) {
      const rad = (grau * Math.PI) / 180;
      svg += lineSvg(rise([cx + Math.cos(rad) * 9.2, Math.sin(rad) * 9.2], BASE_TOPO + 2, BASE_TOPO + 12, p), { tone: 'mid' });
    }
    svg += solidSvg(cylinder(cx, 0, 11.6, BASE_TOPO + 14, 2.2, p, 32, 0.3), { tone: 'mid', crease: 'faint' });
    svg += solidSvg(cylinder(cx, 0, 2.4, BASE_TOPO + 16.2, 1.4, p, 16, 0.2), { tone: 'mid', crease: 'faint' });
    fila.add([cx, 0, BASE_TOPO], svg);
  }

  // Limites: barra de espaço usado, com a parte ocupada preenchida.
  {
    const cx = 48;
    const on = escolhidos.has('limites');
    let svg = solidSvg(slabOf({ x: cx - 13, y: -22, w: 26, d: 44, r: 3 }, BASE_TOPO, 4, p, 8, 0.3), { tone: 'mid', crease: 'faint' });
    svg += solidSvg(slabOf({ x: cx - 10, y: -19, w: 20, d: 28, r: 2 }, BASE_TOPO + 4, 3, p, 8, 0.3), {
      tone: on ? 'hi' : 'lo', crease: 'faint', lit: on, className: on ? ON : OFF,
    });
    for (const y of [12, 16, 20]) {
      svg += lineSvg(lineOnTop([cx - 10, y], [cx + 10, y], BASE_TOPO + 4, p), { tone: 'lo' });
    }
    fila.add([cx, 0, BASE_TOPO], svg);
  }

  corpo.push(fila.svg());
  return figura(corpo.join(''), width, height, `Bancada de recursos: ${escolhidos.size} recurso(s) escolhido(s)`);
}

// r5 · Ordem de coautoria. Arquivos em fila, na ordem das posições, ligados por setas.
// Acesos: as primeiras `ativas` posições.
export function ti14OrderBench({ ordem = [], ativas = ordem.length }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height);
  const corpo = [base(p)];
  const lista = ordem.slice(0, 5);
  const passo = 120 / Math.max(lista.length - 1, 1);
  corpo.push(solidSvg(slabOf({ x: -70, y: -5, w: 140, d: 10, r: 2 }, BASE_TOPO, 1.5, p, 8, 0.2), { tone: 'mid', crease: 'faint' }));
  const zCarta = BASE_TOPO + 1.5;
  lista.forEach((_, i) => {
    if (i === lista.length - 1) return;
    const x = -60 + i * passo;
    corpo.push(lineSvg(lineOnTop([x + 12, 0], [x + passo - 12, 0], zCarta, p), { tone: 'mid' }));
    corpo.push(lineSvg(lineOnTop([x + passo - 15, -2.5], [x + passo - 12, 0], zCarta, p), { tone: 'mid' }));
    corpo.push(lineSvg(lineOnTop([x + passo - 15, 2.5], [x + passo - 12, 0], zCarta, p), { tone: 'mid' }));
  });
  const fila = novaPilha(p);
  lista.forEach((_, i) => {
    const x = -60 + i * passo;
    const on = i < ativas;
    fila.add([x, 0, zCarta], arquivo(x, 0, zCarta, p, { alto: on, aceso: on }).svg);
  });
  corpo.push(fila.svg());
  return figura(corpo.join(''), width, height, `Bancada de ordem: ${Math.min(ativas, ordem.length)} de ${ordem.length} etapa(s) ativa(s)`);
}
