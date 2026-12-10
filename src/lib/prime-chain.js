// Palavras prime em cadeia: do nó aberto até o núcleo do assunto, cada ligação
// do caminho destacado leva a prime do nó de baixo (o filho da ligação).
// A prime do nó aberto continua com a órbita; aqui entram só os ascendentes que
// ainda têm pai (a raiz não tem ligação acima dela). Rótulos não entram.
export function primeChain(nodes, selectedId, concepts) {
  const byId = new Map((nodes || []).map(n => [n.id, n]));
  const out = [];
  const seen = new Set([selectedId]);
  let cur = byId.get(byId.get(selectedId)?.parent);
  while (cur && !seen.has(cur.id) && cur.parent && byId.has(cur.parent)) {
    seen.add(cur.id);
    const prime = String(concepts?.[cur.id]?.prime || '').trim();
    if (prime) out.push({ nodeId: cur.id, parentId: cur.parent, prime });
    cur = byId.get(cur.parent);
  }
  return out;
}
