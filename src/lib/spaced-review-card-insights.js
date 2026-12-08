import { moveReviewDay, reviewDay } from './spaced-review.js';

// Desempenho dos flashcards da Revisão Espaçada. Só leitura: usa o histórico salvo em cartoes_aval
// (itens com revisaoEspacada === true) e nunca altera agenda, níveis ou repescagem.
// "Cartão-dia" = um cartão avaliado num dia. A 1ª avaliação do dia mede a lembrança;
// as avaliações seguintes no mesmo dia são a repescagem, contada à parte.

const NOTAS = ['errei', 'dificil', 'bom', 'facil'];
const list = value => Array.isArray(value) ? value : [];
const nota = value => String(value ?? '').trim().toLowerCase();
const blankSubject = () => ({ n: 0, lembrou: 0, errei: 0, entraram: 0, recuperados: 0, pendentes: 0 });

export function spacedReviewCardInsights({ reviews, cards, today, days = 7 }) {
  const subjectOf = new Map(list(cards).map(card => [card.id, card.subjectId || '']));
  const start = moveReviewDay(today, 1 - days);
  const counts = Object.fromEntries(NOTAS.map(v => [v, 0]));
  const daily = new Map(Array.from({ length: days }, (_, i) => {
    const date = moveReviewDay(start, i);
    return [date, { date, correct: 0, wrong: 0, blank: 0, n: 0 }];
  }));
  const first = { n: 0, lembrou: 0 };
  const repescagem = { entraram: 0, recuperados: 0, pendentes: 0, tentativas: 0 };
  const hoje = { entraram: 0, recuperados: 0, pendentes: 0 };
  const bySubject = new Map();
  let distinct = 0;

  for (const [key, review] of Object.entries(reviews || {})) {
    const id = review?.k ?? review?.id ?? key;
    const rows = list(review?.hist)
      .filter(item => item?.revisaoEspacada === true && NOTAS.includes(nota(item.v)))
      .map((item, order) => ({ v: nota(item.v), date: reviewDay(item.em), t: Date.parse(item.em) || 0, order }))
      .filter(row => row.date && row.date >= start && row.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date) || a.t - b.t || a.order - b.order);
    if (!rows.length) continue;
    distinct++;
    const perDay = new Map();
    for (const row of rows) {
      counts[row.v]++;
      perDay.set(row.date, [...(perDay.get(row.date) || []), row]);
    }
    const subjectId = subjectOf.get(id) || '';
    const subject = bySubject.get(subjectId) || blankSubject();
    for (const [date, dayRows] of perDay) {
      const [head, ...rest] = dayRows;
      const lembrou = head.v !== 'errei';
      first.n++;
      first.lembrou += lembrou ? 1 : 0;
      subject.n++;
      subject.lembrou += lembrou ? 1 : 0;
      const point = daily.get(date);
      if (point) { point.n++; point[lembrou ? 'correct' : 'wrong']++; }
      if (lembrou) continue;
      subject.errei++;
      subject.entraram++;
      repescagem.entraram++;
      repescagem.tentativas += rest.length;
      const recuperou = rest.length > 0 && dayRows.at(-1).v !== 'errei';
      repescagem[recuperou ? 'recuperados' : 'pendentes']++;
      subject[recuperou ? 'recuperados' : 'pendentes']++;
      if (date === today) {
        hoje.entraram++;
        hoje[recuperou ? 'recuperados' : 'pendentes']++;
      }
    }
    bySubject.set(subjectId, subject);
  }

  return {
    ...counts,
    attempts: NOTAS.reduce((sum, v) => sum + counts[v], 0),
    distinct,
    first: { ...first, taxa: first.n ? first.lembrou / first.n : null },
    repescagem,
    hoje,
    daily: [...daily.values()],
    bySubject,
    from: start,
    to: today,
  };
}
