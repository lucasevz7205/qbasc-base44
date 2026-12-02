// Bancadas isométricas do TI 1.4 (r2 a r5), no kit Anatomy.
// Cada função recebe o mesmo estado que a correção usa e acende exatamente as peças
// que o modelo diz estarem ativas. Marca de acesso: a classe `ti14-lampada--on`
// (verde-patina), a mesma da bancada de compartilhamento.
// Funções puras: mesmo estado, mesmo SVG.

import {
  cylinder, figureSvg, fitProjection, slabOf, solidSvg,
} from './iso-kit.mjs';
import { efeitoDaAcao } from '../ti14-practices.js';

const ON = 'ti14-lampada ti14-lampada--on';
const OFF = 'ti14-lampada';
const SLOTS = [-40, 0, 40];

function projecao(width, height, extent) {
  const corners = [];
  for (const x of [-extent[0], extent[0]]) {
    for (const y of [-extent[1], extent[1]]) corners.push([x, y, 0], [x, y, extent[2]]);
  }
  return fitProjection(corners, width, height, { pad: 22, headroom: 14 });
}

function base(p) {
  return solidSvg(slabOf({ x: -76, y: -50, w: 152, d: 100, r: 6 }, 0, 6, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
}

function figura(svg, width, height, label) {
  return figureSvg({ width, height, label, body: svg });
}

// r2 · Arquivos sob demanda. Cada gaveta é um arquivo; acesa = mantido no dispositivo.
// Lâmpada da rede: acesa quando há rede. Quantidade acesa = arquivos "sempre" + (rede ? 1 : 0).
export function ti14FilesBench({ arquivos = [], rede = false }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height, [80, 50, 14]);
  const corpo = [base(p)];
  arquivos.slice(0, SLOTS.length).forEach((arquivo, i) => {
    const sempre = arquivo.estado === 'sempre';
    corpo.push(solidSvg(slabOf({ x: SLOTS[i] - 11, y: -14, w: 22, d: 28, r: 2 }, 6, sempre ? 9 : 3, p, 8, 0.4), {
      tone: sempre ? 'hi' : 'lo', crease: 'faint', lit: sempre, className: sempre ? ON : OFF,
    }));
  });
  corpo.push(solidSvg(cylinder(-62, 30, 4, 6, 3, p, 24, 0.3), { tone: rede ? 'hi' : 'lo', crease: 'faint', lit: rede, className: rede ? ON : OFF }));
  return figura(corpo.join(''), width, height, `Bancada de arquivos: ${arquivos.length} arquivo(s), rede ${rede ? 'disponível' : 'indisponível'}`);
}

// r3 · Sincronização. Dois trilhos: o computador e a nuvem. Cada arquivo aparece no trilho
// onde o efeito da ação o deixa (liberar: só nuvem; excluir: nenhum; nada: os dois).
export function ti14SyncBench({ arquivos = [] }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height, [80, 50, 14]);
  const corpo = [base(p)];
  const trilhos = [{ nome: 'local', y: -28 }, { nome: 'nuvem', y: 28 }];
  for (const trilho of trilhos) {
    corpo.push(solidSvg(slabOf({ x: -70, y: trilho.y - 6, w: 140, d: 12, r: 3 }, 6, 2, p, 8, 0.2), { tone: 'mid', crease: 'faint' }));
  }
  arquivos.slice(0, SLOTS.length).forEach((arquivo, i) => {
    const efeito = efeitoDaAcao(arquivo.acao);
    for (const trilho of trilhos) {
      const presente = trilho.nome === 'local' ? efeito.local : efeito.nuvem;
      if (!presente) continue;
      corpo.push(solidSvg(slabOf({ x: SLOTS[i] - 9, y: trilho.y - 8, w: 18, d: 16, r: 2 }, 8, 8, p, 8, 0.4), {
        tone: 'hi', crease: 'faint', lit: true, className: ON,
      }));
    }
  });
  return figura(corpo.join(''), width, height, `Bancada de sincronização: ${arquivos.length} arquivo(s)`);
}

// r4 · Recursos. Três interruptores (histórico, lixeira, limites). Acende o recurso escolhido
// em cada caso. `escolhas` é {caso: recurso} ou {exemplo: recurso}.
const RECURSOS = ['historico', 'lixeira', 'limites'];
export function ti14ResourcesBench({ escolhas = {} }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height, [80, 50, 14]);
  const escolhidos = new Set(Object.values(escolhas).filter(valor => RECURSOS.includes(valor)));
  const corpo = [base(p)];
  RECURSOS.forEach((recurso, i) => {
    const on = escolhidos.has(recurso);
    corpo.push(solidSvg(cylinder(SLOTS[i] * 1.2 - 0, -4, 12, 6, on ? 10 : 5, p, 32, 0.5), {
      tone: on ? 'hi' : 'lo', crease: 'faint', lit: on, className: on ? ON : OFF,
    }));
  });
  return figura(corpo.join(''), width, height, `Bancada de recursos: ${escolhidos.size} recurso(s) escolhido(s)`);
}

// r5 · Ordem de coautoria. Quatro blocos em trilho, na ordem das posições.
// Acesos: as primeiras `ativas` posições.
export function ti14OrderBench({ ordem = [], ativas = ordem.length }, { width = 520, height = 320 } = {}) {
  const p = projecao(width, height, [80, 50, 14]);
  const corpo = [base(p)];
  const passo = 120 / Math.max(ordem.length - 1, 1);
  ordem.forEach((_, i) => {
    const x = -60 + i * passo;
    const on = i < ativas;
    corpo.push(solidSvg(slabOf({ x: x - 9, y: -12, w: 18, d: 24, r: 2 }, 6, on ? 9 : 4, p, 8, 0.4), {
      tone: on ? 'hi' : 'lo', crease: 'faint', lit: on, className: on ? ON : OFF,
    }));
  });
  return figura(corpo.join(''), width, height, `Bancada de ordem: ${Math.min(ativas, ordem.length)} de ${ordem.length} etapa(s) ativa(s)`);
}
