import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { Badge } from '../core/Badge.jsx';
import { META_ACERTO_NIVEL, MIN_AMOSTRA_NIVEL, NIVEIS, NOME_NIVEL, situacaoNivel } from '@/lib/difficulty-performance';

/** Significado fixo da cor nos dois níveis do Desempenho (resumo e linhas). Cor sempre com ícone e texto. */
export const SITUACAO = {
  meta: { tone: 'correct', icon: 'circle-check', label: 'Na meta' },
  abaixo: { tone: 'attention', icon: 'triangle-alert', label: 'Abaixo da meta' },
  base: { tone: 'incorrect', icon: 'circle-x', label: 'Revisão de base' },
  amostra: { tone: 'no-evidence', icon: 'circle-dashed', label: 'Amostra pequena' },
};

/** Respostas válidas mínimas na linha (matéria ou assunto) para não marcar amostra pequena (regra das tabelas no Método). */
export const MIN_AMOSTRA_LINHA = 20;

export const pct = x => x === null || x === undefined ? '' : Math.round(x * 100) + '%';
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
export const contagem = (c, w, valid) => c + ' C · ' + w + ' E · ' + plural(valid, 'válida', 'válidas');

/** Selo único de situação (variante pelo estado). Amostra pequena não vira selo: é estado em texto claro. */
export function StatusBadge({ situacao }) {
  const s = SITUACAO[situacao];
  if (!s) return null;
  const label = <span className="qb-lvl-label">{s.label}</span>;
  if (situacao === 'amostra') return <span className="qb-lvl-state"><Icon name={s.icon} size={14} strokeWidth={2} aria-hidden="true" />{label}</span>;
  return <Badge tone={s.tone} icon={s.icon}>{label}</Badge>;
}

const dica = s => {
  const st = situacaoNivel(s);
  return NOME_NIVEL[s.level] + ' · ' + pct(s.accuracy) + ' (' + contagem(s.correct, s.wrong, s.valid) + (s.blank ? ' · ' + s.blank + ' em branco' : '') + ') · meta ' + pct(s.meta) + ' · ' + SITUACAO[st].label.toLowerCase();
};

/** Três mini-indicadores (fácil, médio, difícil) de uma linha. Sem dados no nível: espaço vazio. */
export function LevelMarks({ stats }) {
  return (
    <span className="qb-lvl-marks">
      {NIVEIS.map(level => {
        const s = stats?.levels?.[level];
        const st = situacaoNivel(s);
        if (st === 'vazio') return <span key={level} className="qb-lvl qb-lvl--vazio"><span className="qb-perf-sr">{NOME_NIVEL[level]}: sem respostas válidas.</span></span>;
        const S = SITUACAO[st];
        return (
          <span key={level} className={'qb-lvl qb-lvl--' + st} title={dica(s)}>
            <span className="qb-lvl__k" aria-hidden="true">{NOME_NIVEL[level][0]}</span>
            <Icon name={S.icon} size={12} strokeWidth={2} />
            <span className="qb-lvl__v" aria-hidden="true">{pct(s.accuracy)}</span>
            <span className="qb-perf-sr">{NOME_NIVEL[level]} {pct(s.accuracy)}, {S.label.toLowerCase()}.</span>
          </span>
        );
      })}
    </span>
  );
}

/** Detalhe por nível, mostrado ao expandir a matéria ou o assunto. */
export function LevelDetail({ stats, total }) {
  const rows = NIVEIS.map(l => stats?.levels?.[l]).filter(s => s && s.n);
  const withLevel = rows.reduce((a, s) => ({ correct: a.correct + s.correct, wrong: a.wrong + s.wrong, blank: a.blank + s.blank }), { correct: 0, wrong: 0, blank: 0 });
  const rest = total ? { correct: total.correct - withLevel.correct, wrong: total.wrong - withLevel.wrong, blank: (total.blank || 0) - withLevel.blank } : null;
  const hasRest = rest && (rest.correct > 0 || rest.wrong > 0 || rest.blank > 0);
  if (!rows.length && !hasRest) return null;
  return (
    <div className="qb-lvl-detail">
      <table className="qb-table qb-lvl-table">
        <caption className="qb-perf-sr">Acerto por nível de dificuldade</caption>
        <thead><tr><th scope="col">Nível</th><th scope="col" className="qb-num qb-lvl-opt">Acerto</th><th scope="col" className="qb-num">Acertos</th><th scope="col" className="qb-num">Erros</th><th scope="col" className="qb-num qb-lvl-opt">Em branco</th><th scope="col" className="qb-num">Válidas</th><th scope="col" className="qb-num qb-lvl-opt">Meta</th><th scope="col">Situação</th></tr></thead>
        <tbody>
          {rows.map(s => (
            <tr key={s.level} className={situacaoNivel(s) === 'amostra' ? 'is-amostra' : undefined}>
              <th scope="row">{NOME_NIVEL[s.level]}</th>
              <td className="qb-num qb-lvl-opt">{pct(s.accuracy)}</td><td className="qb-num">{s.correct}</td><td className="qb-num">{s.wrong}</td>
              <td className="qb-num qb-lvl-opt">{s.blank || ''}</td><td className="qb-num">{s.valid}</td><td className="qb-num qb-lvl-opt">{pct(s.meta)}</td>
              <td><StatusBadge situacao={situacaoNivel(s)} /></td>
            </tr>
          ))}
          {hasRest && (
            <tr className="qb-lvl-table__rest">
              <th scope="row">Sem nível</th>
              <td className="qb-num qb-lvl-opt">{rest.correct + rest.wrong ? pct(rest.correct / (rest.correct + rest.wrong)) : ''}</td><td className="qb-num">{rest.correct}</td><td className="qb-num">{rest.wrong}</td>
              <td className="qb-num qb-lvl-opt">{rest.blank || ''}</td><td className="qb-num">{rest.correct + rest.wrong}</td><td className="qb-lvl-opt"></td><td><span className="qb-lvl-label">Fora do índice</span></td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function SummaryCard({ label, value, legend, situacao, title }) {
  return (
    <div className="qb-lvl-card" title={title}>
      <span className="qb-lvl-card__label">{label}</span>
      <span className="qb-lvl-card__value">{value}</span>
      <span className="qb-lvl-card__legend">{legend}</span>
      {situacao && situacao !== 'vazio' ? <StatusBadge situacao={situacao} /> : null}
    </div>
  );
}

/** Resumo enxuto do topo: índice de erro ponderado e os três níveis contra a meta. */
export function DifficultySummary({ resultado }) {
  if (!resultado?.total) {
    return <p className="qb-lvl-note">Sem respostas de itens com nível no recorte.{resultado?.semNivel?.n ? ' ' + plural(resultado.semNivel.n, 'resposta de item sem nível ficou fora.', 'respostas de itens sem nível ficaram fora.') : ''}</p>;
  }
  const L = resultado.levels;
  return (
    <div className="qb-lvl-summary">
      <div className="qb-lvl-cards">
        <SummaryCard label="Erro ponderado" value={resultado.indice === null ? '' : pct(resultado.indice)} legend="Quanto menor, melhor · pesos 3 · 2 · 1"
          title="Soma dos erros com peso (fácil 3, médio 2, difícil 1) dividida pelas respostas válidas com os mesmos pesos. Errar uma fácil pesa mais. Em branco fica fora." />
        {NIVEIS.map(l => (
          <SummaryCard key={l} label={NOME_NIVEL[l]} value={L[l].valid ? pct(L[l].accuracy) : ''}
            legend={L[l].valid ? L[l].correct + ' de ' + plural(L[l].valid, 'válida', 'válidas') + ' · meta ' + pct(META_ACERTO_NIVEL[l]) : 'Sem respostas · meta ' + pct(META_ACERTO_NIVEL[l])}
            situacao={situacaoNivel(L[l])} />
        ))}
      </div>
      <p className="qb-lvl-note">
        Verde: na meta. Âmbar: abaixo da meta. Vermelho: fácil abaixo da meta (revisão de base). Cinza: menos de {MIN_AMOSTRA_NIVEL} válidas no nível. Linha em texto claro: menos de {MIN_AMOSTRA_LINHA} válidas no total (amostra pequena).
        {' '}Todas as tentativas do recorte; as indicações por assunto estão no Navegador.
        {resultado.semNivel.n > 0 && ' ' + plural(resultado.semNivel.n, 'resposta de item sem nível ficou fora.', 'respostas de itens sem nível ficaram fora.')}
      </p>
    </div>
  );
}
