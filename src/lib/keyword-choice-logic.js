/**
 * Rótulos e ideia-chave escolhidos pelo estudante. A marcação da IA nunca é alterada:
 * a escolha guarda só o que ele tirou (removed), o que fixou (added) e, se trocou,
 * a própria ideia-chave (prime; vazio = vale a da IA).
 */
export const MAX_KEYWORDS = 8;

const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();

const slug = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

/** Chave estável do nó: caminho no mapa ("0", "0.2.1") + título, independente da revisão. */
export function nodeKey(nodeId, label = '') {
  const seg = String(nodeId || '').split('::').pop();
  const path = /^0(\.\d+)*$/.test(seg) ? seg : '0';
  const name = slug(label);
  return name ? path + ':' + name : path;
}

export const emptyChoice = () => ({ added: [], removed: [], prime: '' });

export function normalizeChoice(choice) {
  const uniq = list => [...new Set((Array.isArray(list) ? list : []).map(clean).filter(Boolean))];
  return { added: uniq(choice?.added), removed: uniq(choice?.removed), prime: clean(choice?.prime) };
}

export const choiceSignature = choice => {
  const c = normalizeChoice(choice);
  return JSON.stringify([[...c.added].sort(), [...c.removed].sort(), c.prime]);
};

export const isDefaultChoice = choice => {
  const c = normalizeChoice(choice);
  return !c.added.length && !c.removed.length && !c.prime;
};

/** Ideia-chave que vale no nó: a escolhida pelo estudante (se ainda está na síntese) ou a da IA. */
export function effectivePrime(aiPrime = '', choice, summary = '') {
  const own = normalizeChoice(choice).prime;
  if (own && String(summary || '').includes(own)) return own;
  return clean(aiPrime);
}

/** Confere um trecho antes de virar a ideia-chave. Devolve { ok, text, reason }. */
export function checkPrime(raw, { summary = '', prime = '' } = {}) {
  const text = clean(raw).replace(/^[\s.,;:!?()"“”'-]+|[\s.,;:!?()"“”'-]+$/g, '');
  if (!text) return { ok: false, reason: 'Selecione um trecho da síntese.' };
  if (text.length > 80) return { ok: false, reason: 'Escolha um trecho mais curto (até 80 letras).' };
  if (!String(summary).includes(text)) return { ok: false, reason: 'A ideia-chave precisa ser um trecho exato da síntese.' };
  if (text === prime) return { ok: false, reason: 'Esse trecho já é a ideia-chave.' };
  return { ok: true, text };
}

/** Troca a ideia-chave; escolher de novo a da IA (ou vazio) volta à sugestão. */
export function setPrime(choice, text, aiPrime = '') {
  const c = normalizeChoice(choice);
  const t = clean(text);
  return { ...c, prime: !t || t === clean(aiPrime) ? '' : t };
}

/** Lista final: chaves da IA que ficaram + as fixadas pelo estudante, só trechos da síntese. */
export function effectiveKeywords(aiKeys = [], choice, summary = '', prime = '') {
  const text = String(summary || '');
  const c = normalizeChoice(choice);
  const removed = new Set(c.removed);
  const out = [];
  const push = k => {
    if (!k || k === prime || out.includes(k) || !text.includes(k)) return;
    if (out.length < MAX_KEYWORDS) out.push(k);
  };
  aiKeys.filter(k => !removed.has(k)).forEach(push);
  c.added.filter(k => !removed.has(k)).forEach(push);
  return out;
}

/** Confere um trecho escolhido antes de fixar. Devolve { ok, text, reason }. */
export function checkPin(raw, { summary = '', prime = '', current = [] } = {}) {
  const text = clean(raw).replace(/^[\s.,;:!?()"“”'-]+|[\s.,;:!?()"“”'-]+$/g, '');
  if (!text) return { ok: false, reason: 'Selecione um trecho da síntese.' };
  if (text.length > 80) return { ok: false, reason: 'Escolha um trecho mais curto (até 80 letras).' };
  if (!String(summary).includes(text)) return { ok: false, reason: 'O rótulo precisa ser um trecho exato da síntese.' };
  if (text === prime) return { ok: false, reason: 'Esse trecho já é a ideia-chave.' };
  if (current.includes(text)) return { ok: false, reason: 'Esse rótulo já está no mapa.' };
  if (current.length >= MAX_KEYWORDS) return { ok: false, reason: `O mapa mostra até ${MAX_KEYWORDS} rótulos. Tire um antes de fixar outro.` };
  return { ok: true, text };
}

/** Fixa um trecho: se era da IA e estava tirado, volta; senão entra como escolha própria. */
export function pinKeyword(choice, text, aiKeys = []) {
  const c = normalizeChoice(choice);
  const removed = c.removed.filter(k => k !== text);
  const added = aiKeys.includes(text) || c.added.includes(text) ? c.added : [...c.added, text];
  return { ...c, added, removed };
}

/** Tira um rótulo do mapa: o da IA vai para removed; o próprio sai de added. */
export function unpinKeyword(choice, text, aiKeys = []) {
  const c = normalizeChoice(choice);
  if (aiKeys.includes(text)) return { ...c, added: c.added.filter(k => k !== text), removed: [...new Set([...c.removed, text])] };
  return { ...c, added: c.added.filter(k => k !== text), removed: c.removed };
}
