import React from 'react';
import { Panel } from '@/components/qb/core/Panel';
import { EmptyState } from '@/components/qb/data/EmptyState';
import { PerformanceMetricCard } from '@/components/qb/performance/PerformanceMetricCard';
import { desempenhoPorNivel, META_ACERTO_NIVEL, NIVEIS, NOME_NIVEL, PESO_ERRO_NIVEL } from '@/lib/difficulty-performance';

const pct = x => x === null || x === undefined ? '—' : Math.round(x * 100) + '%';
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const PESOS = NIVEIS.map(l => NOME_NIVEL[l].toLowerCase() + ' ' + PESO_ERRO_NIVEL[l]).join(' · ');

function toneOf(s) {
  if (!s.valid) return 'neutral';
  if (!s.belowMeta) return 'correct';
  return s.smallSample ? 'neutral' : 'incorrect';
}

function LevelCard({ s }) {
  return <PerformanceMetricCard compact label={NOME_NIVEL[s.level]} icon={s.level === 1 ? 'signal-low' : s.level === 2 ? 'signal-medium' : 'signal-high'}
    tone={toneOf(s)} state={s.n ? 'ok' : 'empty'} stateText="Sem respostas neste nível"
    value={pct(s.accuracy)} detail={s.correct + ' de ' + s.valid + ' válidas · meta ' + pct(s.meta)}
    breakdown={[{ label: 'acertos', value: s.correct, tone: 'correct' }, { label: 'erros', value: s.wrong, tone: 'incorrect' }, ...(s.blank ? [{ label: 'em branco', value: s.blank }] : [])]}
    warning={s.valid && s.smallSample ? 'Amostra pequena' : s.belowMeta ? 'Abaixo da meta' : null} />;
}

function Cell({ s }) {
  if (!s.valid) return <td>—</td>;
  return <td>
    <span style={{ color: s.belowMeta && !s.smallSample ? 'var(--state-incorrect)' : undefined }}>{pct(s.accuracy)}</span>
    <span style={{ color: 'var(--text-muted)' }}> · {plural(s.wrong, 'erro', 'erros')} de {s.valid}</span>
  </td>;
}

/** Acerto e erro por nível de dificuldade do item, no recorte do Desempenho (todas as tentativas). */
export function DifficultyPerformancePanel({ responses, questions, subjects, scopeLabel }) {
  const byId = React.useMemo(() => new Map((questions || []).map(q => [q.id, q])), [questions]);
  const data = React.useMemo(() => desempenhoPorNivel(responses, byId), [responses, byId]);
  const names = new Map((subjects || []).map(s => [s.id, s.name]));
  const order = new Map((subjects || []).map((s, i) => [s.id, i]));
  const materias = [...data.porMateria].sort((a, b) => (order.get(a.subjectId) ?? 99) - (order.get(b.subjectId) ?? 99));
  const valid = NIVEIS.reduce((n, l) => n + data.levels[l].valid, 0);
  return (
    <Panel style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <div style={{ display: 'grid', gap: 4 }}>
        <h2 className="qb-overline" style={{ margin: 0 }}>Acerto por nível de dificuldade</h2>
        {scopeLabel && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{scopeLabel}</span>}
      </div>
      {!data.total ? <EmptyState compact title="Sem respostas com nível no recorte" description={data.semNivel.n ? plural(data.semNivel.n, 'resposta de item sem nível', 'respostas de itens sem nível') + ' ficaram fora.' : 'Resolva questões para ver o acerto por nível.'} /> : <>
        <div className="qb-performance-v4-grid">
          <PerformanceMetricCard compact label="Índice de erro ponderado" icon="scale" tone="gold" state={valid ? 'ok' : 'empty'} stateText="Sem respostas válidas"
            value={pct(data.indice)} formula={'Pesos do erro: ' + PESOS}
            method="Soma dos erros com peso (fácil 3, médio 2, difícil 1) dividida pelas respostas válidas com os mesmos pesos. Errar uma fácil indica falha de base e pesa mais. Quanto menor, melhor. Em branco fica fora." />
          {NIVEIS.map(l => <LevelCard key={l} s={data.levels[l]} />)}
        </div>
        {materias.length > 1 && <div style={{ overflowX: 'auto' }}><table className="qb-table">
          <thead><tr><th scope="col">Matéria</th>{NIVEIS.map(l => <th key={l} scope="col">{NOME_NIVEL[l]}</th>)}<th scope="col">Índice</th></tr></thead>
          <tbody>{materias.map(m => <tr key={m.subjectId}>
            <th scope="row">{names.get(m.subjectId) || 'Matéria não identificada'}</th>
            {NIVEIS.map(l => <Cell key={l} s={m.levels[l]} />)}
            <td>{pct(m.indice)}</td>
          </tr>)}</tbody>
        </table></div>}
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          Metas de acerto: fácil {pct(META_ACERTO_NIVEL[1])}, médio {pct(META_ACERTO_NIVEL[2])}, difícil {pct(META_ACERTO_NIVEL[3])}. Fácil errada pede revisão de base; difícil abaixo da meta pede tutor socrático, Laboratório Feynman ou NEXO, como revisão. As indicações por assunto estão no Navegador.
          {data.semNivel.n > 0 && ' ' + plural(data.semNivel.n, 'resposta de item sem nível ficou fora.', 'respostas de itens sem nível ficaram fora.')}
        </p>
      </>}
    </Panel>
  );
}

export default DifficultyPerformancePanel;
