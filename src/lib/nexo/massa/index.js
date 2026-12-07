// Kits do NEXO da produção em massa (dez. 2026). Para ligar um Tópico novo: importar o arquivo de
// dados (src/data/nexo-massa/<topicId>.json) e o mapa e os cartões do kit de estudo, e somar uma linha
// em MASSA_KITS. O resto do app (registro, revisões, atalho, componente, verossimilhança) lê esta lista.
// Conferência de um arquivo antes de ligar: node scripts/check-nexo-massa.mjs <topicId>.
import { montarKitMassa } from './kit-massa.js';

// Onda 1 (07/12/2026): Tópicos com reteste marcado na grade v4.
import defLg41 from '../../../data/nexo-massa/lg-4-1.json' with { type: 'json' };
import mapaLg41 from '../../../data/kits/lg/lg-4-1/mapa.json' with { type: 'json' };
import cartoesLg41 from '../../../data/kits/lg/lg-4-1/cartoes.json' with { type: 'json' };
import defLg42 from '../../../data/nexo-massa/lg-4-2.json' with { type: 'json' };
import mapaLg42 from '../../../data/kits/lg/lg-4-2/mapa.json' with { type: 'json' };
import cartoesLg42 from '../../../data/kits/lg/lg-4-2/cartoes.json' with { type: 'json' };
import defLg11 from '../../../data/nexo-massa/lg-11.json' with { type: 'json' };
import mapaLg11 from '../../../data/kits/lg/lg-11/mapa.json' with { type: 'json' };
import cartoesLg11 from '../../../data/kits/lg/lg-11/cartoes.json' with { type: 'json' };
import defLg53 from '../../../data/nexo-massa/lg-5-3.json' with { type: 'json' };
import mapaLg53 from '../../../data/kits/lg/lg-5-3/mapa.json' with { type: 'json' };
import cartoesLg53 from '../../../data/kits/lg/lg-5-3/cartoes.json' with { type: 'json' };
import defLg33 from '../../../data/nexo-massa/lg-3-3.json' with { type: 'json' };
import mapaLg33 from '../../../data/kits/lg/lg-3-3/mapa.json' with { type: 'json' };
import cartoesLg33 from '../../../data/kits/lg/lg-3-3/cartoes.json' with { type: 'json' };
import defCp5 from '../../../data/nexo-massa/cp-5.json' with { type: 'json' };
import mapaCp5 from '../../../data/kits/cp/cp-5/mapa.json' with { type: 'json' };
import cartoesCp5 from '../../../data/kits/cp/cp-5/cartoes.json' with { type: 'json' };
import defCp1 from '../../../data/nexo-massa/cp-1.json' with { type: 'json' };
import mapaCp1 from '../../../data/kits/cp/cp-1/mapa.json' with { type: 'json' };
import cartoesCp1 from '../../../data/kits/cp/cp-1/cartoes.json' with { type: 'json' };

export const MASSA_KITS = Object.freeze([
  montarKitMassa(defLg41, mapaLg41, cartoesLg41),
  montarKitMassa(defLg42, mapaLg42, cartoesLg42),
  montarKitMassa(defLg11, mapaLg11, cartoesLg11),
  montarKitMassa(defLg53, mapaLg53, cartoesLg53),
  montarKitMassa(defLg33, mapaLg33, cartoesLg33),
  montarKitMassa(defCp5, mapaCp5, cartoesCp5),
  montarKitMassa(defCp1, mapaCp1, cartoesCp1),
]);

export const MASSA_TOPIC_IDS = new Set(MASSA_KITS.map(kit => kit.topicId));
export const massaKitDe = topicId => MASSA_KITS.find(kit => kit.topicId === topicId) ?? null;
export const massaActivities = () => MASSA_KITS.flatMap(kit => kit.activities());
export const MASSA_VALIDATORS = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.recommend])));
export const MASSA_FIDELITY = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.fidelity])));
