// Guarda no aparelho a explicação do Arquiteto para cada rótulo, para não gerar de novo
// a cada toque. A chave leva conta, nó, rótulo e uma impressão da síntese: se a síntese
// mudar, a explicação antiga deixa de valer e o Arquiteto gera outra.

const PREFIX = 'qb-key-explain:v1:';
const MAX_ENTRIES = 300;

/** Impressão curta e estável de um texto (FNV-1a 32 bits, em base 36). */
export function textPrint(text) {
  let h = 0x811c9dc5;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

export function explainCacheKey({ accountId = '', nodeId, keyword, summary }) {
  return `${PREFIX}${accountId}:${nodeId}:${textPrint(keyword)}:${textPrint(summary)}`;
}

function store(storage) {
  if (storage) return storage;
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

export function readExplain(key, storage) {
  const s = store(storage);
  if (!s) return null;
  try {
    const raw = s.getItem(key);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v.explicacao === 'string' && v.explicacao.trim() ? v : null;
  } catch { return null; }
}

export function writeExplain(key, value, storage) {
  const s = store(storage);
  if (!s || !value?.explicacao) return;
  try {
    s.setItem(key, JSON.stringify({
      explicacao: value.explicacao,
      naProva: value.naProva || '',
      suficiente: value.suficiente !== false,
      at: Date.now(),
    }));
    pruneExplains(s);
  } catch { /* aparelho sem espaço: segue sem guardar */ }
}

/** Mantém só as explicações mais recentes, para não encher o armazenamento do aparelho. */
export function pruneExplains(s, max = MAX_ENTRIES) {
  const entries = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (!k || !k.startsWith(PREFIX)) continue;
    let at = 0;
    try { at = JSON.parse(s.getItem(k))?.at || 0; } catch { /* entrada quebrada sai primeiro */ }
    entries.push([k, at]);
  }
  if (entries.length <= max) return;
  entries.sort((a, b) => a[1] - b[1]);
  for (const [k] of entries.slice(0, entries.length - max)) s.removeItem(k);
}
