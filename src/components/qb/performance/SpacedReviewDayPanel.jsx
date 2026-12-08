import React from 'react';
import { Panel } from '@/components/qb/core/Panel';
import { EmptyState } from '@/components/qb/data/EmptyState';
import { PerformanceMetricCard } from '@/components/qb/performance/PerformanceMetricCard';
import { QB_METRICS } from '@/lib/qb-data';

const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';

/**
 * Análise de um único dia da Revisão Espaçada (aba Desempenho › Revisão Espaçada).
 * Recebe spacedReviewPerformance e spacedReviewCardInsights calculados com days = 1.
 * Só exibe: não mexe na fila nem na repescagem.
 */
export function SpacedReviewDayPanel({ date, today, questions, cards, subjects = [] }) {
  const nomeMateria = id => subjects.find(s => s.id === id)?.name || 'Matéria não identificada';
  const titulo = 'Análise do dia · ' + (date === today ? 'hoje, ' : '') + QB_METRICS.fmtDate(date);
  const validas = questions.correct + questions.wrong;
  const { first, repescagem } = cards;
  const ids = new Set([...questions.bySubject.keys(), ...cards.bySubject.keys()]);
  const linhas = [...ids].map(id => ({ id, q: questions.bySubject.get(id), c: cards.bySubject.get(id) }))
    .sort((a, b) => ((b.c?.n || 0) + (b.q ? b.q.correct + b.q.wrong + b.q.blank : 0)) - ((a.c?.n || 0) + (a.q ? a.q.correct + a.q.wrong + a.q.blank : 0)));
  return (
    <Panel style={{ display: 'grid', gap: 16 }}>
      <h2 className="qb-overline">{titulo}</h2>
      {!questions.attempts && !cards.attempts ? <EmptyState compact title="Nenhuma revisão espaçada neste dia"
        description="Só contam questões e flashcards feitos na fila automática da Revisão Espaçada." /> : <>
        <div className="qb-performance-v4-grid">
          <PerformanceMetricCard label="Flashcards · acerto na 1ª avaliação" icon="target" tone="correct" value={pct(first.lembrou, first.n)}
            state={first.n ? 'ok' : 'empty'} stateText="Nenhum flashcard no dia"
            detail={first.lembrou + ' de ' + first.n + ' cartões'} warning={first.n && first.n < 10 ? 'Amostra pequena' : null}
            formula="Difícil, Bom ou Fácil ÷ 1ª avaliação do dia" />
          <PerformanceMetricCard label="Flashcards · julgamentos" icon="layers" value={cards.attempts}
            state={cards.attempts ? 'ok' : 'empty'} stateText="Nenhum flashcard no dia" formula="Todas as notas do dia, repescagem incluída"
            breakdown={[{ label: 'errei', value: cards.errei, tone: 'incorrect' }, { label: 'difícil', value: cards.dificil }, { label: 'bom', value: cards.bom }, { label: 'fácil', value: cards.facil, tone: 'correct' }]} />
          <PerformanceMetricCard label="Repescagem do dia" icon="rotate-ccw" value={repescagem.recuperados} unit={'de ' + repescagem.entraram + ' recuperados'}
            state={repescagem.entraram ? 'ok' : 'empty'} stateText="Nenhum Errei no dia"
            breakdown={[{ label: 'recuperados', value: repescagem.recuperados, tone: 'correct' }, { label: 'sem recuperar', value: repescagem.pendentes, tone: 'incorrect' }, { label: 'tentativas', value: repescagem.tentativas }]}
            method="Entra na repescagem o cartão cuja 1ª nota do dia é Errei. É recuperado quando a última nota do mesmo dia é Difícil, Bom ou Fácil." />
          <PerformanceMetricCard label="Questões · acerto" icon="circle-check" tone="correct" value={pct(questions.correct, validas)}
            state={questions.attempts ? 'ok' : 'empty'} stateText="Nenhuma questão no dia"
            detail={questions.correct + ' de ' + validas + ' válidas · ' + questions.distinct + ' questões'}
            breakdown={[{ label: 'acertos', value: questions.correct, tone: 'correct' }, { label: 'erros', value: questions.wrong, tone: 'incorrect' }, { label: 'em branco', value: questions.blank }]} />
        </div>
        <div style={{ overflowX: 'auto' }}><table className="qb-table">
          <thead><tr><th scope="col">Matéria</th><th scope="col" className="num">Cartões</th><th scope="col" className="num">Acerto 1ª</th><th scope="col" className="num">Errei</th><th scope="col" className="num">Repescagem</th><th scope="col" className="num">Questões</th><th scope="col" className="num">Acerto questões</th></tr></thead>
          <tbody>{linhas.map(({ id, q, c }) => {
            const qn = q ? q.correct + q.wrong : 0;
            return <tr key={id || 'sem'}>
              <th scope="row">{nomeMateria(id)}</th>
              <td className="num">{c?.n || '—'}</td>
              <td className="num">{c?.n ? pct(c.lembrou, c.n) : '—'}</td>
              <td className="num">{c?.n ? c.errei : '—'}</td>
              <td className="num">{c?.entraram ? c.recuperados + ' de ' + c.entraram : '—'}</td>
              <td className="num">{q ? qn + q.blank : '—'}</td>
              <td className="num">{qn ? pct(q.correct, qn) : '—'}</td>
            </tr>;
          })}</tbody>
        </table></div>
      </>}
    </Panel>
  );
}
