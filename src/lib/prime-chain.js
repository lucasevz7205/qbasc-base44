// Palavras prime em evidência no mapa: cada ligação leva a prime do nó de baixo
// (o filho da ligação). Entram os ascendentes do nó aberto, até o núcleo, e
// todo ramo já aberto nesta sessão de estudo. A prime do próprio nó aberto
// continua com a órbita, e a raiz não tem ligação acima dela. Rótulos não entram.
//
// A mesma ideia-chave aparece uma vez só: quando dois nós trazem a mesma prime
// (só mudando maiúscula, acento, pontuação ou o artigo do começo), vale a
// primeira na ordem nó aberto → ascendentes → ramos abertos, e as outras ficam
// fora da tela. Os dados da IA não mudam.
const LEADING_ARTICLE = /^(a|o|as|os|um|uma|uns|umas)\s+/;

export function primeKey(text) {
  return String(text ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(LEADING_ARTICLE, '');
}

/**
 * @param {Array} nodes nós do mapa ({ id, parent })
 * @param {string} selectedId nó aberto
 * @param {object} concepts conceitos por id (prime da IA)
 * @param {string[]} openedIds ramos abertos na sessão
 * @param {{ primeOf?: (node) => string, focusPrime?: string }} opts
 *   primeOf: ideia-chave que vale no nó (com a escolha do estudante); focusPrime: a do nó aberto.
 */
export function primeChain(nodes, selectedId, concepts, openedIds = [], opts = {}) {
  const byId = new Map((nodes || []).map(n => [n.id, n]));
  const primeOf = typeof opts.primeOf === 'function'
    ? n => opts.primeOf(n)
    : n => concepts?.[n.id]?.prime;
  const out = [];
  const seen = new Set([selectedId]);
  const shown = new Set();
  const focusKey = primeKey(opts.focusPrime ?? primeOf(byId.get(selectedId) || { id: selectedId }));
  if (focusKey) shown.add(focusKey);
  const add = (n) => {
    if (!n || seen.has(n.id) || !n.parent || !byId.has(n.parent)) return false;
    seen.add(n.id);
    const prime = String(primeOf(n) || '').trim();
    const key = primeKey(prime);
    if (prime && key && !shown.has(key)) {
      shown.add(key);
      out.push({ nodeId: n.id, parentId: n.parent, prime });
    }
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
