// Kits do NEXO da produção em massa (dez. 2026). Para ligar um Tópico novo: importar o arquivo de
// dados (src/data/nexo-massa/<topicId>.json) e o mapa e os cartões do kit de estudo, e somar uma linha
// em MASSA_KITS. O resto do app (registro, revisões, atalho, componente, verossimilhança) lê esta lista.
// Conferência de um arquivo antes de ligar: node scripts/check-nexo-massa.mjs <topicId>.
import { montarKitMassa } from './kit-massa.js';

export const MASSA_KITS = Object.freeze([
]);

export const MASSA_TOPIC_IDS = new Set(MASSA_KITS.map(kit => kit.topicId));
export const massaKitDe = topicId => MASSA_KITS.find(kit => kit.topicId === topicId) ?? null;
export const massaActivities = () => MASSA_KITS.flatMap(kit => kit.activities());
export const MASSA_VALIDATORS = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.recommend])));
export const MASSA_FIDELITY = Object.freeze(Object.fromEntries(MASSA_KITS.map(kit => [kit.topicId, kit.fidelity])));
