// Rascunho e último diagnóstico do Laboratório Feynman, guardados só neste navegador,
// por conta e por recorte (assunto, nó e público). Não vai para o servidor.
const prefix = 'qbasc-feynman:v1:';
const MAX_ENTRIES = 150;
const MAX_TEXT = 5000;

export function createFeynmanStore(getStorage = () => globalThis.localStorage) {
  const key = account => prefix + JSON.stringify([account]);
  const load = account => {
    try {
      const raw = JSON.parse(getStorage().getItem(key(account)));
      return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    } catch { return {}; }
  };
  function read(account, scope) {
    if (!account || !scope) return null;
    const entry = load(account)[scope];
    if (!entry || typeof entry.text !== 'string') return null;
    return { text: entry.text.slice(0, MAX_TEXT), fb: entry.fb && typeof entry.fb === 'object' ? entry.fb : null };
  }
  function write(account, scope, attempt) {
    if (!account || !scope) return;
    try {
      const all = load(account);
      const text = typeof attempt?.text === 'string' ? attempt.text.slice(0, MAX_TEXT) : '';
      if (!text.trim() && !attempt?.fb) delete all[scope];
      else all[scope] = { text, fb: attempt?.fb || null, at: Date.now() };
      const keep = Object.entries(all).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).slice(0, MAX_ENTRIES);
      getStorage().setItem(key(account), JSON.stringify(Object.fromEntries(keep)));
    } catch { /* armazenamento indisponível: segue sem lembrar */ }
  }
  return { read, write };
}

export const feynmanStore = createFeynmanStore();
