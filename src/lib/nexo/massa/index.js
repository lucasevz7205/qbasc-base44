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

// Onda 2 (08/12/2026): Tópicos que já tinham kit de estudo.
import defDc3 from '../../../data/nexo-massa/dc-3.json' with { type: 'json' };
import mapaDc3 from '../../../data/kits/dc/dc-3/mapa.json' with { type: 'json' };
import cartoesDc3 from '../../../data/kits/dc/dc-3/cartoes.json' with { type: 'json' };
import defLg10 from '../../../data/nexo-massa/lg-10.json' with { type: 'json' };
import mapaLg10 from '../../../data/kits/lg/lg-10/mapa.json' with { type: 'json' };
import cartoesLg10 from '../../../data/kits/lg/lg-10/cartoes.json' with { type: 'json' };
import defCp2 from '../../../data/nexo-massa/cp-2.json' with { type: 'json' };
import mapaCp2 from '../../../data/kits/cp/cp-2/mapa.json' with { type: 'json' };
import cartoesCp2 from '../../../data/kits/cp/cp-2/cartoes.json' with { type: 'json' };
import defLg12 from '../../../data/nexo-massa/lg-12.json' with { type: 'json' };
import mapaLg12 from '../../../data/kits/lg/lg-12/mapa.json' with { type: 'json' };
import cartoesLg12 from '../../../data/kits/lg/lg-12/cartoes.json' with { type: 'json' };
import defLg71 from '../../../data/nexo-massa/lg-7-1.json' with { type: 'json' };
import mapaLg71 from '../../../data/kits/lg/lg-7-1/mapa.json' with { type: 'json' };
import cartoesLg71 from '../../../data/kits/lg/lg-7-1/cartoes.json' with { type: 'json' };
import defLi1 from '../../../data/nexo-massa/li-1.json' with { type: 'json' };
import mapaLi1 from '../../../data/kits/li/li-1/mapa.json' with { type: 'json' };
import cartoesLi1 from '../../../data/kits/li/li-1/cartoes.json' with { type: 'json' };
import defCp6 from '../../../data/nexo-massa/cp-6.json' with { type: 'json' };
import mapaCp6 from '../../../data/kits/cp/cp-6/mapa.json' with { type: 'json' };
import cartoesCp6 from '../../../data/kits/cp/cp-6/cartoes.json' with { type: 'json' };
import defLg8 from '../../../data/nexo-massa/lg-8.json' with { type: 'json' };
import mapaLg8 from '../../../data/kits/lg/lg-8/mapa.json' with { type: 'json' };
import cartoesLg8 from '../../../data/kits/lg/lg-8/cartoes.json' with { type: 'json' };
import defLg73 from '../../../data/nexo-massa/lg-7-3.json' with { type: 'json' };
import mapaLg73 from '../../../data/kits/lg/lg-7-3/mapa.json' with { type: 'json' };
import cartoesLg73 from '../../../data/kits/lg/lg-7-3/cartoes.json' with { type: 'json' };
import defLg9 from '../../../data/nexo-massa/lg-9.json' with { type: 'json' };
import mapaLg9 from '../../../data/kits/lg/lg-9/mapa.json' with { type: 'json' };
import cartoesLg9 from '../../../data/kits/lg/lg-9/cartoes.json' with { type: 'json' };

// Onda 2, parte 2 (08/12/2026), em rodízio pela agenda da reta final.
import defDa11 from '../../../data/nexo-massa/da-1-1.json' with { type: 'json' };
import mapaDa11 from '../../../data/kits/da/da-1-1/mapa.json' with { type: 'json' };
import cartoesDa11 from '../../../data/kits/da/da-1-1/cartoes.json' with { type: 'json' };
import defDc4 from '../../../data/nexo-massa/dc-4.json' with { type: 'json' };
import mapaDc4 from '../../../data/kits/dc/dc-4/mapa.json' with { type: 'json' };
import cartoesDc4 from '../../../data/kits/dc/dc-4/cartoes.json' with { type: 'json' };
import defLg61 from '../../../data/nexo-massa/lg-6-1.json' with { type: 'json' };
import mapaLg61 from '../../../data/kits/lg/lg-6-1/mapa.json' with { type: 'json' };
import cartoesLg61 from '../../../data/kits/lg/lg-6-1/cartoes.json' with { type: 'json' };
import defRf11 from '../../../data/nexo-massa/rf-1-1.json' with { type: 'json' };
import mapaRf11 from '../../../data/kits/rf/rf-1-1/mapa.json' with { type: 'json' };
import cartoesRf11 from '../../../data/kits/rf/rf-1-1/cartoes.json' with { type: 'json' };
import defCp11 from '../../../data/nexo-massa/cp-11.json' with { type: 'json' };
import mapaCp11 from '../../../data/kits/cp/cp-11/mapa.json' with { type: 'json' };
import cartoesCp11 from '../../../data/kits/cp/cp-11/cartoes.json' with { type: 'json' };
import defLg72 from '../../../data/nexo-massa/lg-7-2.json' with { type: 'json' };
import mapaLg72 from '../../../data/kits/lg/lg-7-2/mapa.json' with { type: 'json' };
import cartoesLg72 from '../../../data/kits/lg/lg-7-2/cartoes.json' with { type: 'json' };

// Onda 2, parte 3 (08/12/2026), em rodízio pela agenda da reta final.
import defRf3 from '../../../data/nexo-massa/rf-3.json' with { type: 'json' };
import mapaRf3 from '../../../data/kits/rf/rf-3/mapa.json' with { type: 'json' };
import cartoesRf3 from '../../../data/kits/rf/rf-3/cartoes.json' with { type: 'json' };
import defCp3 from '../../../data/nexo-massa/cp-3.json' with { type: 'json' };
import mapaCp3 from '../../../data/kits/cp/cp-3/mapa.json' with { type: 'json' };
import cartoesCp3 from '../../../data/kits/cp/cp-3/cartoes.json' with { type: 'json' };
import defLg51 from '../../../data/nexo-massa/lg-5-1.json' with { type: 'json' };
import mapaLg51 from '../../../data/kits/lg/lg-5-1/mapa.json' with { type: 'json' };
import cartoesLg51 from '../../../data/kits/lg/lg-5-1/cartoes.json' with { type: 'json' };
import defDa81 from '../../../data/nexo-massa/da-8-1.json' with { type: 'json' };
import mapaDa81 from '../../../data/kits/da/da-8-1/mapa.json' with { type: 'json' };
import cartoesDa81 from '../../../data/kits/da/da-8-1/cartoes.json' with { type: 'json' };
import defCp4 from '../../../data/nexo-massa/cp-4.json' with { type: 'json' };
import mapaCp4 from '../../../data/kits/cp/cp-4/mapa.json' with { type: 'json' };
import cartoesCp4 from '../../../data/kits/cp/cp-4/cartoes.json' with { type: 'json' };
import defLg52 from '../../../data/nexo-massa/lg-5-2.json' with { type: 'json' };
import mapaLg52 from '../../../data/kits/lg/lg-5-2/mapa.json' with { type: 'json' };
import cartoesLg52 from '../../../data/kits/lg/lg-5-2/cartoes.json' with { type: 'json' };

// Onda 2, parte 4: RF 1.4, DA 8.2, LG 3.1, DC 6, CP 7, CP 8.
import defRf14 from '../../../data/nexo-massa/rf-1-4.json' with { type: 'json' };
import mapaRf14 from '../../../data/kits/rf/rf-1-4/mapa.json' with { type: 'json' };
import cartoesRf14 from '../../../data/kits/rf/rf-1-4/cartoes.json' with { type: 'json' };
import defDa82 from '../../../data/nexo-massa/da-8-2.json' with { type: 'json' };
import mapaDa82 from '../../../data/kits/da/da-8-2/mapa.json' with { type: 'json' };
import cartoesDa82 from '../../../data/kits/da/da-8-2/cartoes.json' with { type: 'json' };
import defLg31 from '../../../data/nexo-massa/lg-3-1.json' with { type: 'json' };
import mapaLg31 from '../../../data/kits/lg/lg-3-1/mapa.json' with { type: 'json' };
import cartoesLg31 from '../../../data/kits/lg/lg-3-1/cartoes.json' with { type: 'json' };
import defDc6 from '../../../data/nexo-massa/dc-6.json' with { type: 'json' };
import mapaDc6 from '../../../data/kits/dc/dc-6/mapa.json' with { type: 'json' };
import cartoesDc6 from '../../../data/kits/dc/dc-6/cartoes.json' with { type: 'json' };
import defCp7 from '../../../data/nexo-massa/cp-7.json' with { type: 'json' };
import mapaCp7 from '../../../data/kits/cp/cp-7/mapa.json' with { type: 'json' };
import cartoesCp7 from '../../../data/kits/cp/cp-7/cartoes.json' with { type: 'json' };
import defCp8 from '../../../data/nexo-massa/cp-8.json' with { type: 'json' };
import mapaCp8 from '../../../data/kits/cp/cp-8/mapa.json' with { type: 'json' };
import cartoesCp8 from '../../../data/kits/cp/cp-8/cartoes.json' with { type: 'json' };

// RF 4.2: uma prática por ramo direto (r1–r7), com o cenário de vídeo de r5 ligado a c18 e c19.
import defRf42 from '../../../data/nexo-massa/rf-4-2.json' with { type: 'json' };
import mapaRf42 from '../../../data/kits/rf/rf-4-2/mapa.json' with { type: 'json' };
import cartoesRf42 from '../../../data/kits/rf/rf-4-2/cartoes.json' with { type: 'json' };

export const MASSA_KITS = Object.freeze([
  montarKitMassa(defLg41, mapaLg41, cartoesLg41),
  montarKitMassa(defLg42, mapaLg42, cartoesLg42),
  montarKitMassa(defLg11, mapaLg11, cartoesLg11),
  montarKitMassa(defLg53, mapaLg53, cartoesLg53),
  montarKitMassa(defLg33, mapaLg33, cartoesLg33),
  montarKitMassa(defCp5, mapaCp5, cartoesCp5),
  montarKitMassa(defCp1, mapaCp1, cartoesCp1),
  montarKitMassa(defDc3, mapaDc3, cartoesDc3),
  montarKitMassa(defLg10, mapaLg10, cartoesLg10),
  montarKitMassa(defCp2, mapaCp2, cartoesCp2),
  montarKitMassa(defLg12, mapaLg12, cartoesLg12),
  montarKitMassa(defLg71, mapaLg71, cartoesLg71),
  montarKitMassa(defLi1, mapaLi1, cartoesLi1),
  montarKitMassa(defCp6, mapaCp6, cartoesCp6),
  montarKitMassa(defLg8, mapaLg8, cartoesLg8),
  montarKitMassa(defLg73, mapaLg73, cartoesLg73),
  montarKitMassa(defLg9, mapaLg9, cartoesLg9),
  montarKitMassa(defDa11, mapaDa11, cartoesDa11),
  montarKitMassa(defDc4, mapaDc4, cartoesDc4),
  montarKitMassa(defLg61, mapaLg61, cartoesLg61),
  montarKitMassa(defRf11, mapaRf11, cartoesRf11),
  montarKitMassa(defCp11, mapaCp11, cartoesCp11),
  montarKitMassa(defLg72, mapaLg72, cartoesLg72),
  montarKitMassa(defRf3, mapaRf3, cartoesRf3),
  montarKitMassa(defCp3, mapaCp3, cartoesCp3),
  montarKitMassa(defLg51, mapaLg51, cartoesLg51),
  montarKitMassa(defDa81, mapaDa81, cartoesDa81),
  montarKitMassa(defCp4, mapaCp4, cartoesCp4),
  montarKitMassa(defLg52, mapaLg52, cartoesLg52),
  montarKitMassa(defRf14, mapaRf14, cartoesRf14),
  montarKitMassa(defDa82, mapaDa82, cartoesDa82),
  montarKitMassa(defLg31, mapaLg31, cartoesLg31),
  montarKitMassa(defDc6, mapaDc6, cartoesDc6),
  montarKitMassa(defCp7, mapaCp7, cartoesCp7),
  montarKitMassa(defCp8, mapaCp8, cartoesCp8),
  montarKitMassa(defRf42, mapaRf42, cartoesRf42),
]);

export const MASSA_TOPIC_IDS = new Set(MASSA_KITS.map(kit => kit.topicId));
export const massaKitDe = topicId => MASSA_KITS.find(kit => kit.topicId === topicId) ?? null;
export const massaActivities = () => MASSA_KITS.flatMap(kit => kit.activities());
export const MASSA_VALIDATORS = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.recommend])));
export const MASSA_FIDELITY = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.fidelity])));
