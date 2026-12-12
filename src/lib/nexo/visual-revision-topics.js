import { MONDAY_KITS } from './monday-kits.js';
import { MASSA_TOPIC_IDS } from './massa/index.js';

export const LP2_TOPIC = 'lp-2';
export const DC82_TOPIC = 'dc-8-2';
export const DIRECT_PROCUREMENT_TOPIC = 'da-10-1';

const contextual = Object.freeze({ visualLabEntry: true, requiresMap: false });
const mapped = Object.freeze({ visualLabEntry: true, requiresMap: true });
const legacyLp2 = Object.freeze({ visualLabEntry: false, requiresMap: false });

// External shortcuts are an explicit rollout, not the full Studio catalog.
// A shortcut never replaces the account check or the renderer's source checks.
const shortcuts = new Map([
  ['pl-3-1', contextual],
  ['rf-1-2', contextual],
  ['rf-1-3', contextual],
  [DIRECT_PROCUREMENT_TOPIC, contextual],
  ['ti-1-4', contextual],
  ['ti-1-1', contextual],
  ['ti-1-3', contextual],
  ['rf-1', contextual],
  ['rf-1-5', contextual],
  ['rf-1-6', contextual],
  ['rf-1-7', contextual],
  ['rf-4-1', contextual],
  ['ti-7-1', contextual],
  ['cp-9', contextual],
  ['cp-10', contextual],
  ['lg-3-4', contextual],
  ['lg-3-5', contextual],
  ['lg-3-6', contextual],
  ['lg-3-7', contextual],
  ['lg-3-8', contextual],
  ['lg-6-2', contextual],
  ['pl-2-1', contextual],
  ['ti-5-2', contextual],
  [DC82_TOPIC, contextual],
  [LP2_TOPIC, legacyLp2],
  ['da-8-3', mapped],
  ['ti-6', mapped],
  ['lg-2', mapped],
  // Produção em massa (dez. 2026): todo kit ligado em massa/index.js ganha atalho sem mapa.
  ...MONDAY_KITS.map(kit => [kit.topicId, contextual]),
  ...[...MASSA_TOPIC_IDS].map(topicId => [topicId, contextual]),
]);

const withoutMap = [...shortcuts].filter(([, entry]) => !entry.requiresMap).map(([topicId]) => topicId);
// Kept as a derived export for the Nov. 29 catalog invariant.
export const NOV29_VISUAL_TOPICS = new Set([...shortcuts]
  .filter(([, entry]) => entry.requiresMap).map(([topicId]) => topicId));

export function nexoShortcutFor(topicId, hasMap) {
  const entry = shortcuts.get(topicId);
  return entry && (!entry.requiresMap || hasMap) ? entry : null;
}

export function availableNexoShortcutTopics(allowed, mindMaps) {
  if (!allowed) return [];
  return [...withoutMap, ...(mindMaps || [])
    .map(map => map.topicId)
    .filter(topicId => shortcuts.get(topicId)?.requiresMap)];
}
