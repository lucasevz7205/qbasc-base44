// Enquadramento justo das figuras do Laboratório Visual: a largura é a da figura e a altura sai
// dos pontos extremos do desenho. Assim a figura enche a caixa onde aparece, sem margem morta,
// e a letra fica do maior tamanho que a largura permite.
import { iso } from './iso-kit.mjs';

/**
 * @param {number[][]} pontos  pontos [x, y, z] que envolvem todo o desenho
 * @param {number} width  largura da figura
 * @param {{ margem?: number, azimuth: number, elevation: number }} camera
 * @returns {{ p: object, height: number }} projeção e altura da figura
 */
export function enquadrarJusto(pontos, width, { margem = 6, azimuth, elevation }) {
  const planos = pontos.map(ponto => iso(ponto, { origin: [0, 0], scale: 1, azimuth, elevation }));
  const xs = planos.map(([x]) => x);
  const ys = planos.map(([, y]) => y);
  const scale = (width - margem * 2) / (Math.max(...xs) - Math.min(...xs));
  return {
    p: { origin: [margem - Math.min(...xs) * scale, margem - Math.min(...ys) * scale], scale, azimuth, elevation },
    height: Math.ceil((Math.max(...ys) - Math.min(...ys)) * scale + margem * 2),
  };
}
