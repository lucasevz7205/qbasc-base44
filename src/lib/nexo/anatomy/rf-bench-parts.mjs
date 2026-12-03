// Figura das práticas RF 1.5–1.7: uma estação de transcrição. Tudo o que aparece é objeto do
// assunto: microfone, onda sonora, monitor com a legenda (o texto da prática, que muda com as
// decisões) e, na frente, as luzes de estado da mesa. Recebe a CENA (estado calculado por cenaDe em
// rf-practices-core.js) e a legenda do Tópico. Não recebe gabarito. Função pura.
// A câmera olha o monitor quase de frente (azimute 68°), para a legenda ficar legível.

import { cylinder, figureSvg, slabOf, solidSvg } from './iso-kit.mjs';
import { enquadrarJusto } from './enquadrar.mjs';
import { CENAS, ESTACAO, MICROFONE, MONITOR } from './kit-cenas.mjs';

const Z_BASE = 0;
const H_BASE = 5; // igual ao Z0 das cenas (kit-cenas.mjs)
const Z_TAMPO = H_BASE;
const Y_LUZES = ESTACAO.y1 - 12;

// Luzes de estado: uma fileira na frente da mesa, acesa quando o modelo diz que a luz está on.
function lampadas(luzes, p) {
  const n = luzes.length;
  return luzes.map((luz, i) => {
    const x = n === 1 ? 0 : -60 + (120 * i) / (n - 1);
    return solidSvg(cylinder(x, Y_LUZES, 5, Z_TAMPO, 3.4, p, 24, 0.3), {
      tone: luz.on ? 'hi' : 'lo',
      crease: 'faint',
      lit: luz.on,
      className: luz.on ? 'rf-lampada rf-lampada--on' : 'rf-lampada',
    });
  }).join('');
}

// Ordenar: uma tecla por etapa na frente da mesa; acesas as primeiras `ativas`.
function etapas(cena, p) {
  const q = cena.quantidade;
  let svg = '';
  for (let i = 0; i < q; i++) {
    const cx = q === 1 ? 0 : -54 + (108 * i) / (q - 1);
    const acesa = i < cena.ativas;
    svg += solidSvg(slabOf({ x: cx - 9, y: Y_LUZES - 5, w: 18, d: 10, r: 2 }, Z_TAMPO, 3.4, p, 8, 0.3), {
      tone: acesa ? 'hi' : 'lo', crease: 'faint', lit: acesa, className: acesa ? 'rf-etapa rf-etapa--on' : 'rf-etapa',
    });
  }
  return svg;
}

/**
 * @param {object} cena  saída de cenaDe(bloco, mecanica, …)
 * A altura da figura sai do próprio desenho (enquadramento justo); só a largura é escolhida.
 * `objetos` traz as faixas de voz e texto e o livro de consulta (rf-faixas.mjs).
 * @param {{ width?: number, label?: string, legenda?: Array<{texto: string, tom: string}>, objetos?: object }} [opcoes]
 * @returns {string} SVG completo, com o rótulo de acessibilidade informado
 */
export function benchRf(cena, { width = 520, label = 'Bancada de prática', legenda = null, objetos = null } = {}) {
  const { x0, x1, y0, y1 } = ESTACAO;
  const pontos = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) pontos.push([x, y, Z_BASE]);
  // Peças altas: o monitor, ao fundo, e o microfone, na frente.
  const topo = MONITOR.z + MONITOR.h;
  pontos.push([MONITOR.x, MONITOR.y - 2, topo], [MONITOR.x + MONITOR.w, MONITOR.y - 2, topo], [MICROFONE.x - 4, MICROFONE.y, H_BASE + MICROFONE.altura]);
  const { p, height } = enquadrarJusto(pontos, width, { margem: 6, azimuth: 68, elevation: 32 });
  const mesa = solidSvg(slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 6 }, Z_BASE, H_BASE, p, 8, 0.6), { tone: 'hi', crease: 'faint' });
  const corpo = [mesa, CENAS.fala.svg(p, { legenda, objetos })];
  const luzes = cena.luzes ?? [];
  if (cena.mecanica === 'ordenar') corpo.push(etapas(cena, p));
  if (luzes.length) corpo.push(lampadas(luzes, p));
  return figureSvg({ width, height, label, body: corpo.join('') });
}

// Lâmpadas acesas em um SVG gerado, para conferência de testes.
export function lampadasAcesasNoSvg(svg) {
  return (svg.match(/data-lit=""/g) || []).length;
}
