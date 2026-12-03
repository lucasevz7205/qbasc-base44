// Bancada isométrica do RF 1.7. Desenha o estado físico de cada prática a partir do mesmo modelo
// (cenaDe) que a correção usa. `modo: 'exemplo'` lê o exemplo resolvido; `'treino'`, as decisões.
import { RF17 as KIT } from '../rf17-practices.js';
import { cenaDe } from '../rf-practices-core.js';
import { benchRf } from './rf-bench-parts.mjs';
import { objetosRf } from './rf-faixas.mjs';
import { legendaRf17 } from './rf17-legenda.mjs';

export function rf17Bench(practice, { modo = 'treino', ajustes = {}, ativas, ordem, label } = {}) {
  if (!KIT.practices.includes(practice)) throw new Error('prática fora do RF 1.7: ' + practice?.nodeId);
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  const cena = cenaDe(bloco, practice.mecanica, { ajustes, ativas });
  return benchRf(cena, { label: label ?? 'Bancada RF 1.7: ' + practice.title, legenda: legendaRf17(practice, { modo, ajustes, ativas, ordem }), objetos: objetosRf('rf17', practice, { modo, ajustes, ativas, ordem }) });
}
