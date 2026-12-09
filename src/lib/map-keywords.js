// Palavra prime e rótulos orbitantes do mapa mental.
// Os trechos vêm de arquivos curados por assunto (src/data/mapa-chaves) e são
// sempre trechos literais da síntese do nó. Aqui eles são conferidos de novo
// contra a síntese que o app mostra: o que não estiver no texto é descartado,
// para que um mapa alterado nunca exiba uma chave que não está na síntese.
import CP_10 from '../data/mapa-chaves/cp-10.json' with { type: 'json' };
import DA_10_1 from '../data/mapa-chaves/da-10-1.json' with { type: 'json' };
import DA_8_3 from '../data/mapa-chaves/da-8-3.json' with { type: 'json' };
import LG_4 from '../data/mapa-chaves/lg-4.json' with { type: 'json' };
import LG_4_1 from '../data/mapa-chaves/lg-4-1.json' with { type: 'json' };
import LG_4_2 from '../data/mapa-chaves/lg-4-2.json' with { type: 'json' };
import LG_5 from '../data/mapa-chaves/lg-5.json' with { type: 'json' };
import LG_5_1 from '../data/mapa-chaves/lg-5-1.json' with { type: 'json' };
import LG_5_2 from '../data/mapa-chaves/lg-5-2.json' with { type: 'json' };
import LG_5_3 from '../data/mapa-chaves/lg-5-3.json' with { type: 'json' };
import LG_6_1 from '../data/mapa-chaves/lg-6-1.json' with { type: 'json' };
import LG_7_1 from '../data/mapa-chaves/lg-7-1.json' with { type: 'json' };
import LG_7_2 from '../data/mapa-chaves/lg-7-2.json' with { type: 'json' };
import LG_7_3 from '../data/mapa-chaves/lg-7-3.json' with { type: 'json' };
import LG_8 from '../data/mapa-chaves/lg-8.json' with { type: 'json' };
import LG_6_2 from '../data/mapa-chaves/lg-6-2.json' with { type: 'json' };
import LG_9 from '../data/mapa-chaves/lg-9.json' with { type: 'json' };
import LG_10 from '../data/mapa-chaves/lg-10.json' with { type: 'json' };
import LG_11 from '../data/mapa-chaves/lg-11.json' with { type: 'json' };
import LG_12 from '../data/mapa-chaves/lg-12.json' with { type: 'json' };
import LG_13 from '../data/mapa-chaves/lg-13.json' with { type: 'json' };
import CP_6 from '../data/mapa-chaves/cp-6.json' with { type: 'json' };
import CP_5 from '../data/mapa-chaves/cp-5.json' with { type: 'json' };
import LG_3_3 from '../data/mapa-chaves/lg-3-3.json' with { type: 'json' };
import LG_3_8 from '../data/mapa-chaves/lg-3-8.json' with { type: 'json' };
import CP_1 from '../data/mapa-chaves/cp-1.json' with { type: 'json' };
import LG_3_4 from '../data/mapa-chaves/lg-3-4.json' with { type: 'json' };
import RF_1_3 from '../data/mapa-chaves/rf-1-3.json' with { type: 'json' };
import DA_8_1 from '../data/mapa-chaves/da-8-1.json' with { type: 'json' };
import RF_1_4 from '../data/mapa-chaves/rf-1-4.json' with { type: 'json' };
import CP_3 from '../data/mapa-chaves/cp-3.json' with { type: 'json' };
import PL_2_1 from '../data/mapa-chaves/pl-2-1.json' with { type: 'json' };
import CP_4 from '../data/mapa-chaves/cp-4.json' with { type: 'json' };
import CP_9 from '../data/mapa-chaves/cp-9.json' with { type: 'json' };
import DA_8_2 from '../data/mapa-chaves/da-8-2.json' with { type: 'json' };
import LG_3_6 from '../data/mapa-chaves/lg-3-6.json' with { type: 'json' };
import RF_1_5 from '../data/mapa-chaves/rf-1-5.json' with { type: 'json' };
import RF_1_6 from '../data/mapa-chaves/rf-1-6.json' with { type: 'json' };
import TI_5_2 from '../data/mapa-chaves/ti-5-2.json' with { type: 'json' };
import TI_5_3 from '../data/mapa-chaves/ti-5-3.json' with { type: 'json' };

const OVERLAYS = Object.fromEntries([CP_10, DA_10_1, DA_8_3, LG_4, LG_4_1, LG_4_2, LG_5, LG_5_1, LG_5_2, LG_5_3, LG_6_1, LG_7_1, LG_7_2, LG_7_3, LG_8, LG_6_2, LG_9, LG_10, LG_11, LG_12, LG_13, CP_6, CP_5, LG_3_3, LG_3_8, CP_1, LG_3_4, RF_1_3, DA_8_1, RF_1_4, CP_3, PL_2_1, CP_4, CP_9, DA_8_2, LG_3_6, RF_1_5, RF_1_6, TI_5_2, TI_5_3].map(o => [o.topico, o]));

const fold = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const labelKey = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();

export const hasMapKeywords = topicId => Boolean(OVERLAYS[topicId]);

/** Prime e chaves do nó, só com trechos presentes na síntese. */
export function mapKeywords(topicId, path, label, summary) {
  const entry = OVERLAYS[topicId]?.nos?.[path];
  const text = String(summary || '');
  if (!entry || !text) return null;
  if (entry.t && labelKey(entry.t) !== labelKey(label)) return null;
  const inText = s => typeof s === 'string' && s.trim() && text.includes(s);
  const prime = inText(entry.prime) ? entry.prime : '';
  const keywords = [...new Set((entry.chaves || []).filter(inText))].filter(k => k !== prime);
  if (!prime && !keywords.length) return null;
  return { prime, keywords };
}

/** Divide a síntese em partes: texto comum, a palavra prime e as chaves (1ª ocorrência de cada). */
export function segmentSummary(summary, prime, keywords = []) {
  const text = String(summary || '');
  const marks = [];
  const take = (term, kind) => {
    if (!term) return;
    let from = 0;
    while (from <= text.length) {
      const at = text.indexOf(term, from);
      if (at < 0) return;
      const end = at + term.length;
      if (!marks.some(m => at < m.end && end > m.start)) { marks.push({ start: at, end, kind, term }); return; }
      from = at + 1;
    }
  };
  take(prime, 'prime');
  [...keywords].sort((a, b) => b.length - a.length).forEach(k => take(k, 'key'));
  marks.sort((a, b) => a.start - b.start);
  const parts = [];
  let pos = 0;
  for (const m of marks) {
    if (m.start > pos) parts.push({ kind: 'text', text: text.slice(pos, m.start) });
    parts.push({ kind: m.kind, text: text.slice(m.start, m.end), term: m.term });
    pos = m.end;
  }
  if (pos < text.length) parts.push({ kind: 'text', text: text.slice(pos) });
  return parts;
}

const STOP = new Set('a o as os e de da do das dos em no na nos nas um uma uns umas para por pelo pela pelos pelas com sem que se ao aos à às ou é ser são foi como mais mas não sua seu suas seus este esta isso essa esse the'.split(' '));
const tokens = s => fold(s).split(/[^a-z0-9/]+/).filter(t => t && !STOP.has(t) && (t.length > 2 || /\d/.test(t)));
// Radical simples (5 letras): aproxima flexões (exercido/exercia, outorgou/outorga).
const stem = t => /\d/.test(t) ? t : t.slice(0, 5);

/**
 * Conferência local e imediata: a chave conta como evocada quando a maior parte
 * dos seus termos (pelo radical) aparece no que o estudante escreveu.
 * É só um primeiro sinal; o sentido e os sinônimos ficam com O Arquiteto.
 */
export function recalledKeywords(answer, keywords = []) {
  const said = new Set(tokens(answer).map(stem));
  const out = new Set();
  for (const k of keywords) {
    const ks = tokens(k).map(stem);
    if (!ks.length) continue;
    const hit = ks.filter(t => said.has(t)).length;
    if (hit / ks.length >= 0.6) out.add(k);
  }
  return out;
}

/** Dicas graduais: 1) iniciais e tamanho; 2) a frase da síntese com lacuna. */
export function keywordHint(keyword, summary, level) {
  if (level <= 1) {
    return keyword.split(/\s+/).map(w => /^[\p{L}]/u.test(w) ? w[0] + '_'.repeat(Math.max(1, w.length - 1)) : w).join(' ');
  }
  const text = String(summary || '');
  const at = text.indexOf(keyword);
  if (at < 0) return '';
  const start = Math.max(text.lastIndexOf('.', at) + 1, text.lastIndexOf('\n', at) + 1, 0);
  const endDot = text.indexOf('.', at + keyword.length);
  const end = endDot < 0 ? text.length : endDot + 1;
  return (text.slice(start, at) + '_____' + text.slice(at + keyword.length, end)).trim();
}
