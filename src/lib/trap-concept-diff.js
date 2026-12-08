// Compara o enunciado do item com a correção mínima registrada e devolve
// onde o conceito foi alterado. Só lê os textos; não grava nada nos itens.

const WORD = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;

const normWord = word => word.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Divide em palavras e no texto entre elas, preservando tudo para reconstruir a frase. */
export function tokenize(text) {
  const source = String(text || '');
  const tokens = [];
  let last = 0;
  for (const match of source.matchAll(WORD)) {
    if (match.index > last) tokens.push({ text: source.slice(last, match.index), word: false });
    tokens.push({ text: match[0], word: true, norm: normWord(match[0]) });
    last = match.index + match[0].length;
  }
  if (last < source.length) tokens.push({ text: source.slice(last), word: false });
  return tokens;
}

function lcsMatches(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const inA = new Uint8Array(n), inB = new Uint8Array(m);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { inA[i] = 1; inB[j] = 1; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return { length: dp[0][0], inA, inB };
}

/** A correção mínima pode vir no campo próprio ou dentro da descrição composta do registro GAN. */
export function correctionText(trap) {
  const own = typeof trap?.correction === 'string' ? trap.correction.trim() : '';
  if (own) return own;
  const description = typeof trap?.description === 'string' ? trap.description.trim() : '';
  const inside = description.match(/corre[çc][ãa]o m[íi]nima:\s*(.+?)(?:\s·\s(?:Tese avaliada|Parecer do Discriminador)|$)/i);
  return (inside ? inside[1] : description).trim();
}

function segments(tokens, changedWords) {
  // Junta palavras alteradas vizinhas (e a pontuação entre elas) num só trecho marcado.
  const words = tokens.map((t, index) => ({ t, index })).filter(x => x.t.word);
  const marked = new Set();
  words.forEach((w, k) => { if (changedWords[k]) marked.add(w.index); });
  for (let k = 0; k < words.length - 1; k++) {
    if (changedWords[k] && changedWords[k + 1]) {
      for (let x = words[k].index + 1; x < words[k + 1].index; x++) marked.add(x);
    }
  }
  const parts = [];
  for (let x = 0; x < tokens.length; x++) {
    const changed = marked.has(x);
    const prev = parts.at(-1);
    if (prev && prev.changed === changed) prev.text += tokens[x].text;
    else parts.push({ text: tokens[x].text, changed });
  }
  return parts;
}

function phrases(parts) {
  return parts.filter(p => p.changed).map(p => p.text.trim()).filter(Boolean);
}

function keepLastWords(text, keep) {
  const toks = tokenize(text);
  const wordIdx = toks.map((t, k) => (t.word ? k : -1)).filter(k => k >= 0);
  if (wordIdx.length <= keep) return { text, cut: false };
  return { text: toks.slice(wordIdx[wordIdx.length - keep]).map(t => t.text).join(''), cut: true };
}

function keepFirstWords(text, keep) {
  const toks = tokenize(text);
  const wordIdx = toks.map((t, k) => (t.word ? k : -1)).filter(k => k >= 0);
  if (wordIdx.length <= keep) return { text, cut: false };
  return { text: toks.slice(0, wordIdx[keep - 1] + 1).map(t => t.text).join(''), cut: true };
}

/** Recorta o trecho do item em volta das alterações, para não repetir o enunciado inteiro. */
export function excerpt(parts, context = 8) {
  const firstChanged = parts.findIndex(p => p.changed);
  if (firstChanged < 0) return { parts, cutStart: false, cutEnd: false };
  const lastChanged = parts.length - 1 - [...parts].reverse().findIndex(p => p.changed);
  const out = parts.slice(firstChanged, lastChanged + 1).map(p => ({ ...p }));
  let cutStart = false, cutEnd = false;
  if (firstChanged > 0) {
    const r = keepLastWords(parts.slice(0, firstChanged).map(p => p.text).join(''), context);
    cutStart = r.cut;
    out.unshift({ text: r.text, changed: false });
  }
  if (lastChanged < parts.length - 1) {
    const r = keepFirstWords(parts.slice(lastChanged + 1).map(p => p.text).join(''), context);
    cutEnd = r.cut;
    out.push({ text: r.text, changed: false });
  }
  return { parts: out, cutStart, cutEnd };
}

const QUOTE_OPEN = `['"“‘«]`;
const QUOTE_CLOSE = `['"”’»]`;
const SWAP = new RegExp(`(?:trocar|substituir|troca de|troque|substitua)\\s+(?:o termo |a express[ãa]o |a palavra |o trecho )?${QUOTE_OPEN}([^'"“”‘’«»]{1,160})${QUOTE_CLOSE}\\s+(?:por|pela|pelo)\\s+${QUOTE_OPEN}([^'"“”‘’«»]{1,160})${QUOTE_CLOSE}`, 'giu');

/** Tira o rótulo que alguns registros põem antes da frase ("Menor alteração que o tornaria Errado (F3): ..."). */
export function stripCorrectionLabel(text) {
  return String(text || '').trim().replace(/^(?:menor altera[çc][ãa]o|altera[çc][ãa]o m[íi]nima|corre[çc][ãa]o m[íi]nima|vers[ãa]o correta|reda[çc][ãa]o correta|forma correta|item corrigido)[^:]{0,80}:\s*/i, '')
    // Rótulos de mecanismo como "(F3)" ou "(F3: Troca de conceito)" não fazem parte da frase.
    .replace(/\s*\((?:F|V)\d{1,2}\b[^)]*\)/g, '').trim();
}

/** Marca no texto a primeira ocorrência de cada trecho (sem diferenciar acento ou caixa). */
export function markPhrases(text, phrasesToMark) {
  const tokens = tokenize(text);
  const words = tokens.map((t, index) => ({ t, index })).filter(x => x.t.word);
  const changed = new Array(words.length).fill(false);
  let found = 0;
  for (const phrase of phrasesToMark) {
    const target = tokenize(phrase).filter(t => t.word).map(t => t.norm);
    if (!target.length) continue;
    for (let k = 0; k + target.length <= words.length; k++) {
      if (target.every((w, o) => words[k + o].t.norm === w)) {
        for (let o = 0; o < target.length; o++) changed[k + o] = true;
        found++;
        break;
      }
    }
  }
  return found ? segments(tokens, changed) : null;
}

/** Lê instruções do tipo "Trocar 'X' por 'Y'". */
export function swapInstructions(text) {
  return [...String(text || '').matchAll(SWAP)].map(m => ({ from: m[1].trim(), to: m[2].trim() })).filter(s => s.from && s.to);
}

/**
 * Procura, no enunciado, a frase que a correção mínima reescreve e marca as diferenças.
 * Devolve null quando a correção não é uma edição pontual do item (reescrita ampla,
 * texto ausente ou idêntico), para a tela manter a apresentação atual.
 */
export function trapConceptDiff(statement, correction) {
  const swaps = swapInstructions(correction);
  if (swaps.length) {
    const item = markPhrases(String(statement || ''), swaps.map(s => s.from));
    return item ? { kind: 'swap', item, correction: null, removed: swaps.map(s => s.from), added: swaps.map(s => s.to) } : null;
  }
  const fix = stripCorrectionLabel(correction);
  const text = String(statement || '');
  if (!fix || !text.trim()) return null;
  const fixTokens = tokenize(fix);
  const fixWords = fixTokens.filter(t => t.word).map(t => t.norm);
  if (fixWords.length < 4 || fixWords.length > 400) return null;

  const candidates = [...new Set([...text.split(/\n+/), ...text.split(/(?<=[.;:!?])\s+/), text].map(s => s.trim()).filter(Boolean))];
  let best = null;
  for (const candidate of candidates) {
    const tokens = tokenize(candidate);
    const words = tokens.filter(t => t.word).map(t => t.norm);
    if (!words.length || words.length > 600) continue;
    const match = lcsMatches(words, fixWords);
    const score = (2 * match.length) / (words.length + fixWords.length);
    if (!best || score > best.score) best = { tokens, words, match, score };
  }
  if (!best) return null;

  const removedCount = best.words.length - best.match.length;
  const addedCount = fixWords.length - best.match.length;
  if (!removedCount && !addedCount) return null;
  // Edição pontual: a maior parte da correção repete o item, e o que muda é pouco.
  if (best.match.length < 3 || best.match.length / fixWords.length < 0.6 || addedCount + removedCount > Math.max(12, fixWords.length * 0.5)) return null;

  const itemParts = segments(best.tokens, Array.from(best.match.inA, v => !v));
  const fixParts = segments(fixTokens, Array.from(best.match.inB, v => !v));
  return {
    kind: 'sentence',
    item: itemParts,
    correction: fixParts,
    removed: phrases(itemParts),
    added: phrases(fixParts),
  };
}

/**
 * Trecho decisivo citado literalmente no item, quando não há correção pontual para comparar.
 */
export function decisiveExcerptInStatement(statement, candidates) {
  for (const value of candidates || []) {
    const phrase = typeof value === 'string' ? value.trim() : '';
    if (!phrase || tokenize(phrase).filter(t => t.word).length < 2) continue;
    const parts = markPhrases(String(statement || ''), [phrase]);
    if (parts) return parts;
  }
  return null;
}

/**
 * Destaca de 1 a 2 pedaços do campo `trecho_decisivo_item`, exigindo cópia literal
 * no enunciado e no máximo 20 palavras por pedaço.
 */
export function decisiveItemExcerptsInStatement(statement, excerpts) {
  const source = String(statement || '');
  if (!source) return null;
  const list = Array.isArray(excerpts) ? excerpts : (typeof excerpts === 'string' ? [excerpts] : []);
  const valid = [];
  for (const raw of list) {
    if (valid.length >= 2) break;
    const piece = typeof raw === 'string' ? raw.trim() : '';
    if (!piece || !source.includes(piece)) continue;
    const wc = tokenize(piece).filter(t => t.word).length;
    if (wc < 2 || wc > 20) continue;
    valid.push(piece);
  }
  if (!valid.length) return null;
  return markPhrases(source, valid);
}