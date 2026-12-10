// Palavras prime em evidência no mapa: cada ligação leva a prime do nó de baixo
// (o filho da ligação). Entram os ascendentes do nó aberto, até o núcleo, e
// todo ramo já aberto nesta sessão de estudo. A prime do próprio nó aberto
// continua com a órbita, e a raiz não tem ligação acima dela. Rótulos não entram.
export function primeChain(nodes, selectedId, concepts, openedIds = []) {
  const byId = new Map((nodes || []).map(n => [n.id, n]));
  const out = [];
  const seen = new Set([selectedId]);
  const add = (n) => {
    if (!n || seen.has(n.id) || !n.parent || !byId.has(n.parent)) return false;
    seen.add(n.id);
    const prime = String(concepts?.[n.id]?.prime || '').trim();
    if (prime) out.push({ nodeId: n.id, parentId: n.parent, prime });
    return true;
  };
  let cur = byId.get(byId.get(selectedId)?.parent);
  while (add(cur)) cur = byId.get(cur.parent);
  for (const id of openedIds || []) add(byId.get(id));
  return out;
}

// Ramos abertos na sessão de estudo, por mapa, guardados só enquanto a aba do navegador durar.
const OPENED_KEY = 'qb-primes-abertas';

export function readOpened(mapId, storage = globalThis.sessionStorage) {
  try {
    const all = JSON.parse(storage?.getItem(OPENED_KEY) || '{}');
    return Array.isArray(all[mapId]) ? all[mapId].filter(id => typeof id === 'string') : [];
  } catch { return []; }
}

export function rememberOpened(mapId, nodeId, storage = globalThis.sessionStorage) {
  const list = readOpened(mapId, storage);
  if (!mapId || !nodeId || list.includes(nodeId)) return list;
  const next = [...list, nodeId];
  try {
    const all = JSON.parse(storage?.getItem(OPENED_KEY) || '{}');
    storage?.setItem(OPENED_KEY, JSON.stringify({ ...all, [mapId]: next }));
  } catch { /* sem armazenamento: vale só a memória da tela */ }
  return next;
}
