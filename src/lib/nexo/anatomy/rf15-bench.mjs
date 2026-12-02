// Bancada isométrica do RF 1.5. Desenha o estado físico de cada prática a partir do mesmo modelo
// (cenaDe) que a correção usa. `modo: 'exemplo'` lê o exemplo resolvido; `'treino'`, as decisões.
import { RF15 as KIT } from '../rf15-practices.js';
import { cenaDe } from '../rf-practices-core.js';
import { benchRf } from './rf-bench-parts.mjs';
import { legendaRf15 } from './rf15-legenda.mjs';

export function rf15Bench(practice, { modo = 'treino', ajustes = {}, ativas, label } = {}) {
  if (!KIT.practices.includes(practice)) throw new Error('prática fora do RF 1.5: ' + practice?.nodeId);
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  const cena = cenaDe(bloco, practice.mecanica, { ajustes, ativas });
  return benchRf(cena, { label: label ?? 'Bancada RF 1.5: ' + practice.title, legenda: legendaRf15(practice, { modo, ajustes, ativas }) });
}
