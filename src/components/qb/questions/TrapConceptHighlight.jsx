import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { correctionText, decisiveExcerptInStatement, decisiveItemExcerptsInStatement, excerpt, trapConceptDiff, tokenize } from '@/lib/trap-concept-diff';

// Cores por papel: o que está errado (incorreto), o que é o certo (correto) e o trecho decisivo (dourado).
const TONES = {
  wrong: { color: 'var(--state-incorrect)', bg: 'var(--state-incorrect-bg)' },
  right: { color: 'var(--state-correct)', bg: 'var(--state-correct-bg)' },
  decisive: { color: 'var(--qb-gold)', bg: 'rgba(208,179,134,.16)' },
};

function Mark({ tone, children }) {
  const t = TONES[tone];
  return (
    <mark style={{ background: t.bg, color: 'var(--text-primary)', borderBottom: `2px solid ${t.color}`,
      borderRadius: 3, padding: '0 3px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', fontWeight: 600 }}>
      {children}
    </mark>
  );
}

function Passage({ label, parts, tone, cutStart, cutEnd }) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <span className="qb-overline" style={{ fontSize: 11 }}>{label}</span>
      <p style={{ margin: 0, font: '400 15px/1.65 var(--font-body)', color: 'var(--text-secondary)', overflowWrap: 'anywhere' }}>
        {cutStart && '… '}
        {parts.map((p, i) => p.changed ? <Mark key={i} tone={tone}>{p.text}</Mark> : <React.Fragment key={i}>{p.text}</React.Fragment>)}
        {cutEnd && ' …'}
      </p>
    </div>
  );
}

function Chip({ tone, struck, children }) {
  const t = TONES[tone];
  const Tag = struck ? 'del' : 'ins';
  return (
    <Tag style={{ textDecoration: struck ? 'line-through' : 'none', textDecorationThickness: 2, color: t.color, background: t.bg,
      border: `1px solid ${t.color}`, borderRadius: 999, padding: '3px 10px', font: '600 14px/1.35 var(--font-body)', overflowWrap: 'anywhere' }}>
      {children}
    </Tag>
  );
}

const sameText = (a, b) => tokenize(a).filter(t => t.word).map(t => t.norm).join(' ') === tokenize(b).filter(t => t.word).map(t => t.norm).join(' ');

/** Reescreve o recorte do item trocando cada trecho marcado pelo que a instrução propõe. */
function applySwaps(parts, removed, added) {
  return parts.map(p => {
    if (!p.changed) return p;
    const index = removed.findIndex(r => sameText(r, p.text));
    return index >= 0 ? { ...p, text: added[index] } : p;
  });
}

/**
 * Destaca, dentro do mecanismo de pegadinha, onde o conceito foi alterado.
 * Item Errado: marca no item o trecho trocado e, na correção, o trecho certo.
 * Item Certo: marca o trecho que, se trocado, tornaria o item errado.
 * Sem correção pontual: marca o trecho decisivo, quando ele está no próprio item.
 * Devolve null quando não há o que destacar com segurança.
 */
export function trapConceptHighlight({ statement, answerKey, trap }) {
  if (!trap || !statement) return null;
  const correction = correctionText(trap);
  const diff = correction ? trapConceptDiff(statement, correction) : null;
  if (diff) return { type: 'diff', diff, correction, isCorrectItem: answerKey === 'C' };
  const itemDecisive = decisiveItemExcerptsInStatement(statement, trap.itemExcerpts);
  if (itemDecisive) return { type: 'decisive', source: 'item', parts: itemDecisive, isCorrectItem: answerKey === 'C' };
  const decisive = decisiveExcerptInStatement(statement, [trap.evidence]);
  return decisive ? { type: 'decisive', source: 'evidence', parts: decisive, isCorrectItem: answerKey === 'C' } : null;
}

export function TrapConceptHighlight({ highlight }) {
  if (!highlight) return null;
  const box = { display: 'grid', gap: 10, padding: 12, borderRadius: 10, background: 'var(--surface-sunken)', border: '1px solid var(--divider)' };

  if (highlight.type === 'decisive') {
    const cut = excerpt(highlight.parts, 10);
    const fromItem = highlight.source === 'item';
    const tone = fromItem ? (highlight.isCorrectItem ? 'right' : 'wrong') : 'decisive';
    return (
      <div style={box} data-qb-trap-highlight="decisive">
        {fromItem && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, font: '600 13px/1.3 var(--font-body)', color: 'var(--text-primary)' }}>
            <Icon name="search" size={15} />
            {highlight.isCorrectItem ? 'Onde está o conceito certo' : 'Onde está o conceito alterado'}
          </span>
        )}
        <Passage label={fromItem ? 'Trecho decisivo no enunciado' : 'Trecho decisivo no item'} parts={cut.parts} tone={tone} cutStart={cut.cutStart} cutEnd={cut.cutEnd} />
      </div>
    );
  }

  const { diff, isCorrectItem } = highlight;
  const itemCut = excerpt(diff.item, 8);
  // No item Errado, o que está no texto é o erro; no item Certo, o que está no texto é o correto.
  const itemTone = isCorrectItem ? 'right' : 'wrong';
  const otherTone = isCorrectItem ? 'wrong' : 'right';
  const otherParts = diff.correction || applySwaps(itemCut.parts, diff.removed, diff.added);
  const otherCut = diff.correction ? { parts: otherParts, cutStart: false, cutEnd: false } : { ...itemCut, parts: otherParts };
  const pairs = Math.max(diff.removed.length, diff.added.length) <= 3 && diff.kind === 'swap'
    ? diff.removed.map((r, i) => [r, diff.added[i]])
    : [[diff.removed.join(' … '), diff.added.join(' … ')]];
  const summary = pairs.map(([a, b]) => `${a || '(nada)'} por ${b || '(nada)'}`).join('; ');

  return (
    <div style={box} data-qb-trap-highlight={isCorrectItem ? 'correct-item' : 'wrong-item'}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, font: '600 13px/1.3 var(--font-body)', color: 'var(--text-primary)' }}>
        <Icon name="search" size={15} />
        {isCorrectItem ? 'O que tornaria o item errado' : 'Onde está o conceito alterado'}
      </span>
      <div role="group" aria-label={(isCorrectItem ? 'Troca que tornaria o item errado: ' : 'O item trocou ') + summary}
        style={{ display: 'grid', gap: 6 }}>
        {pairs.map(([a, b], i) => (
          <div key={i} aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            {a ? <Chip tone={itemTone} struck={!isCorrectItem}>{a}</Chip> : <span style={{ color: 'var(--text-muted)' }}>(sem o trecho)</span>}
            <Icon name="arrow-right" size={16} />
            {b ? <Chip tone={otherTone} struck={isCorrectItem}>{b}</Chip> : <span style={{ color: 'var(--text-muted)' }}>(trecho retirado)</span>}
          </div>
        ))}
      </div>
      <Passage label={isCorrectItem ? 'No item (correto)' : 'No item'} parts={itemCut.parts} tone={itemTone} cutStart={itemCut.cutStart} cutEnd={itemCut.cutEnd} />
      <Passage label={isCorrectItem ? 'Versão que seria errada' : 'Correção'} parts={otherCut.parts} tone={otherTone} cutStart={otherCut.cutStart} cutEnd={otherCut.cutEnd} />
    </div>
  );
}