import React from 'react';
import { Panel } from '@/components/qb/core/Panel';
import { EmptyState } from '@/components/qb/data/EmptyState';
import { PerformanceMetricCard } from '@/components/qb/performance/PerformanceMetricCard';
import { PerformanceTrendChart } from '@/components/qb/performance/PerformanceTrendChart';
import { QB_METRICS } from '@/lib/qb-data';

const MIN_AMOSTRA = 20;
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';

/**
 * Desempenho dos flashcards da Revisão Espaçada (aba Desempenho › Revisão Espaçada).
 * Recebe o resultado de spacedReviewCardInsights. Só exibe: não mexe na fila nem na repescagem.
 */
export function SpacedReviewCardsPanel({ data, subjects = [] }) {
  const nomeMateria = id => subjects.find(s => s.id === id)?.name || 'Matéria não identificada';
  const { first, repescagem, hoje } = data;
  const series = data.daily.map(d => ({ ...d, label: QB_METRICS.fmtDate(d.date) }));
  const materias = [...data.bySubject].sort((a, b) => (a[1].n ? a[1].lembrou / a[1].n : 2) - (b[1].n ? b[1].lembrou / b[1].n : 2) || b[1].n - a[1].n);
  return (
    <Panel style={{ display: 'grid', gap: 16 }}>
      <h2 className="qb-overline">Flashcards da Revisão Espaçada · últimos 7 dias</h2>
      {!data.attempts ? <EmptyState compact title="Nenhum flashcard registrado nesta fila"
        description="Só contam as avaliações feitas na fila automática da Revisão Espaçada." /> : <>
        <div className="qb-performance-v4-grid">
          <PerformanceMetricCard label="Acerto na 1ª avaliação" icon="target" tone="correct" value={pct(first.lembrou, first.n)}
            detail={first.lembrou + ' de ' + first.n + ' cartões avaliados no dia'}
            warning={first.n < MIN_AMOSTRA ? 'Amostra pequena' : null}
            formula="Difícil, Bom ou Fácil ÷ 1ª avaliação do dia"
            method="Conta só a primeira nota de cada cartão em cada dia. As notas seguintes no mesmo dia são repescagem e ficam de fora desta taxa." />
          <PerformanceMetricCard label="Repescagem" icon="rotate-ccw" value={repescagem.recuperados} unit={'de ' + repescagem.entraram + ' recuperados'}
            state={repescagem.entraram ? 'ok' : 'empty'} stateText="Nenhum Errei na fila"
            breakdown={[{ label: 'recuperados', value: repescagem.recuperados, tone: 'correct' }, { label: 'sem recuperar', value: repescagem.pendentes, tone: 'incorrect' }, { label: 'tentativas', value: repescagem.tentativas }]}
            method="Um cartão entra na repescagem quando a 1ª nota do dia é Errei. É recuperado quando a última nota do mesmo dia é Difícil, Bom ou Fácil." />
          <PerformanceMetricCard label="Cartões distintos" icon="layers" value={data.distinct} formula="Cartões avaliados na fila no período" />
          <PerformanceMetricCard label="Avaliações" icon="repeat" value={data.attempts} formula="Todas as notas, repescagem incluída"
            breakdown={[{ label: 'errei', value: data.errei, tone: 'incorrect' }, { label: 'difícil', value: data.dificil }, { label: 'bom', value: data.bom }, { label: 'fácil', value: data.facil, tone: 'correct' }]} />
        </div>
        <div className="qb-performance-v4-panes">
          <PerformanceTrendChart style={{ flex: '3 1 480px' }} title="Evolução do acerto nos cartões" currentLabel="1ª avaliação do dia"
            subtitle={QB_METRICS.fmtDate(data.from) + ' a ' + QB_METRICS.fmtDate(data.to) + ' · inclui hoje'} data={series} height={220} />
          <Panel style={{ flex: '2 1 300px', display: 'grid', gap: 10, minWidth: 0 }}>
            <h2 className="nv-title nv-title--sm" style={{ margin: 0 }}>Repescagem de hoje</h2>
            {!hoje.entraram ? <EmptyState compact title="Nenhum cartão na repescagem hoje" /> : <>
              <dl className="qb-study-time-totals">
                <div><dt>Entraram</dt><dd>{hoje.entraram}</dd></div>
                <div><dt>Recuperados</dt><dd style={{ color: 'var(--state-correct)' }}>{hoje.recuperados}</dd></div>
                <div><dt>Sem recuperar</dt><dd style={{ color: hoje.pendentes ? 'var(--state-incorrect)' : undefined }}>{hoje.pendentes}</dd></div>
              </dl>
              <p className="qb-study-time-caption">{hoje.pendentes ? 'Os cartões sem recuperar ainda estão com Errei como última nota de hoje.' : 'Todos os cartões errados hoje já foram recuperados.'}</p>
            </>}
          </Panel>
        </div>
        <div style={{ overflowX: 'auto' }}><table className="qb-table">
          <thead><tr><th scope="col">Matéria</th><th scope="col" className="num">Cartões no dia</th><th scope="col" className="num">Acerto 1ª</th><th scope="col" className="num">Errei</th><th scope="col" className="num">Repescagem</th></tr></thead>
          <tbody>{materias.map(([id, s]) => <tr key={id || 'sem'}>
            <th scope="row">{nomeMateria(id)}</th>
            <td className="num">{s.n}</td>
            <td className="num">{pct(s.lembrou, s.n)}{s.n < 5 ? ' · amostra pequena' : ''}</td>
            <td className="num">{s.errei}</td>
            <td className="num">{s.entraram ? s.recuperados + ' de ' + s.entraram : '—'}</td>
          </tr>)}</tbody>
        </table></div>
      </>}
    </Panel>
  );
}
