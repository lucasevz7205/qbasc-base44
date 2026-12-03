// Bancada isométrica do RF 1.6. Desenha o estado físico de cada prática a partir do mesmo modelo
// (cenaDe) que a correção usa. `modo: 'exemplo'` lê o exemplo resolvido; `'treino'`, as decisões.
import { RF16 as KIT } from '../rf16-practices.js';
import { cenaDe } from '../rf-practices-core.js';
import { benchRf } from './rf-bench-parts.mjs';
import { objetosRf } from './rf-faixas.mjs';
import { legendaRf16 } from './rf16-legenda.mjs';

export function rf16Bench(practice, { modo = 'treino', ajustes = {}, ativas, ordem, label } = {}) {
  if (!KIT.practices.includes(practice)) throw new Error('prática fora do RF 1.6: ' + practice?.nodeId);
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  const cena = cenaDe(bloco, practice.mecanica, { ajustes, ativas });
  return benchRf(cena, { label: label ?? 'Bancada RF 1.6: ' + practice.title, legenda: legendaRf16(practice, { modo, ajustes, ativas, ordem }), objetos: objetosRf('rf16', practice, { modo, ajustes, ativas, ordem }) });
}
