import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { IconButton } from '@/components/qb/core/IconButton';
import { Badge } from '@/components/qb/core/Badge';
import { Button } from '@/components/qb/core/Button';
import StatementBlocks from '@/components/qb/questions/StatementBlocks';
import { splitStatement } from '@/lib/statement-structure';
import { difficultyDetail } from '@/lib/question-difficulty';

const CONF = [
  ['baixa', 'Baixa'],
  ['media', 'Média'],
  ['alta', 'Alta'],
];

export default function QuestionCard({
  code,
  board = 'CEBRASPE',
  year,
  exam,
  tags = [],
  editorial,
  statement,
  context,
  answer = null,
  onAnswer,
  confidence = null,
  onConfidence,
  showConfidence = true,
  readOnly = false,
  answerDetails,
  answerKey = null,
  difficulty = null,
  correctionRef,
  feedback,
  conceptLink,
  bookmarked = false,
  onBookmark,
  onDelete,
  deleteDisabled = false,
  desktopSplit = false,
  style,
}) {
  const revealed = answerKey != null;
  const difficultyMeta = difficultyDetail(difficulty);
  const hasCommand = splitStatement(statement).some((b) => b.kind === 'comando');
  const choice = (k, label) => {
    let cls = 'qb-choice';
    let status = null;
    if (revealed) {
      if (k === answerKey) {
        cls += ' is-correct';
        status = answer === k ? 'Sua resposta · correta' : 'Gabarito';
      } else if (k === answer) {
        cls += ' is-incorrect';
        status = 'Sua resposta · incorreta';
      }
    }
    return (
      <button key={k} className={cls} aria-pressed={!revealed && answer === k} disabled={revealed || readOnly} onClick={() => onAnswer && onAnswer(k)}>
        <span className="qb-choice__key" style={revealed && k === answerKey ? { color: 'var(--state-correct)' } : revealed && k === answer ? { color: 'var(--state-incorrect)' } : null}>
          {k}
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>{label}</span>
          {status && (
            <span
              style={{
                font: '500 12px/1.2 var(--font-body)',
                color: k === answerKey ? 'var(--state-correct)' : 'var(--state-incorrect)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name={k === answerKey ? 'circle-check' : 'circle-x'} size={13} strokeWidth={2} />
              {status}
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <article className="qb-panel qb-desktop-question" data-split={desktopSplit && (revealed || !!answer)} style={{ padding: 'var(--qb-question-padding, clamp(20px,3vw,32px))', ...style }} aria-label={`Questão ${code || ''}`}>
      <div className="qb-desktop-question__body">
        <header style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {code && <span style={{ font: '500 13px/1 var(--font-mono)', color: 'var(--text-muted)' }}>{code}</span>}
          <Badge tone="gold" icon={null}>
            {[board, year].filter(Boolean).join(' · ')}
          </Badge>
          {editorial && <Badge tone="attention" icon={null}>Reformulada · não é item original</Badge>}
          {revealed && tags.map((t) => (
            <Badge key={t} tone="neutral" icon={null}>
              {t}
            </Badge>
          ))}
          <span style={{ flex: 1 }} />
          {onBookmark && <IconButton icon="bookmark" label={bookmarked ? 'Remover da revisão' : 'Marcar para revisão'} pressed={bookmarked} size="sm" onClick={onBookmark} />}
          {onDelete && <Button variant="ghost" size="sm" icon="trash-2" disabled={deleteDisabled} onClick={onDelete}>Excluir questão</Button>}
        </header>
        {exam && <span style={{ font: '400 13px/1.4 var(--font-body)', color: 'var(--text-muted)', marginTop: -10 }}>{exam}</span>}
        {context && (
          <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--surface-sunken)', font: '400 15px/1.6 var(--font-body)', color: 'var(--text-secondary)', maxWidth: 'var(--measure)' }}>
            {context}
          </div>
        )}
        <StatementBlocks text={statement} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!hasCommand && <span style={{ font: '500 13px/1.2 var(--font-body)', color: 'var(--text-muted)' }}>Julgue o item.</span>}
          <div role="group" aria-label="Resposta" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {choice('C', 'Certo')}
            {choice('E', 'Errado')}
          </div>
        </div>
      </div>
      <div className="qb-desktop-question__side">
        {answer && !revealed && answerDetails}
        {showConfidence && answer && !revealed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ font: '500 14px/1.2 var(--font-body)', color: 'var(--text-secondary)' }}>Sua confiança</span>
            <div className="qb-seg" role="group" aria-label="Confiança">
              {CONF.map(([v, l]) => (
                <button key={v} className="qb-seg__opt" aria-pressed={confidence === v} onClick={() => onConfidence && onConfidence(v)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}
        {revealed && (
          <div className="qb-desktop-question__feedback">
            <div ref={correctionRef} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', scrollMarginBlock: '12px 116px' }}>
              <strong>Gabarito: {answerKey === 'C' ? 'Certo' : 'Errado'}</strong>
              <Badge tone={answer === answerKey ? 'correct' : 'incorrect'}>{answer === answerKey ? 'Você acertou' : 'Você errou'}</Badge>
              {difficultyMeta && <Badge tone={difficultyMeta.tone} icon={null}>Dificuldade: {difficultyMeta.label}</Badge>}
              {confidence && <span style={{ font: '400 13px/1.2 var(--font-body)', color: 'var(--text-muted)' }}>Confiança: {CONF.find((c) => c[0] === confidence)[1].toLowerCase()}</span>}
            </div>
            {feedback}
            {conceptLink && (
              <button className="qb-linkbtn" style={{ alignSelf: 'flex-start' }} onClick={conceptLink.onClick}>
                <Icon name="network" size={16} />
                {conceptLink.label}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
export { QuestionCard };