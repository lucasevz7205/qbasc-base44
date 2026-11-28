import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import './nexo-association-feedback.css';

export function NexoAssociationMark({ correct }) {
  return <span className="nexo-puzzle-status nexo-association-mark" data-verdict={correct ? 'correct' : 'incorrect'}>
    <Icon name={correct ? 'circle-check' : 'circle-x'} size={18} aria-hidden="true" />
    {correct ? 'Certo' : 'Errado'}
  </span>;
}

export default function NexoAssociationFeedback({ puzzle, result }) {
  const slots = new Map(puzzle.slots.map(slot => [slot.id, slot]));
  const pieces = new Map(puzzle.pieces.map(piece => [piece.id, piece.label]));
  const checks = new Map(result.checks.map(check => [check.slotId, check]));
  const allCorrect = result.correctCount === result.total;

  return <section className="nexo-association-feedback" aria-label="Resultado dos encaixes">
    <div className="nexo-association-score" role="status" data-verdict={allCorrect ? 'correct' : 'incorrect'}>
      <Icon name={allCorrect ? 'circle-check' : 'circle-x'} size={26} aria-hidden="true" />
      <strong aria-label={result.correctCount + ' de ' + result.total}>{result.correctCount}/{result.total}</strong>
      <span>associações corretas</span>
    </div>
    <ul className="nexo-association-review" aria-label="Correção dos encaixes">
      {result.checks.map(check => {
        const slot = slots.get(check.slotId);
        const reviewFirst = (slot.dependsOn ?? []).filter(id => !checks.get(id)?.correct)
          .map(id => slots.get(id)?.label).filter(Boolean);
        const columnIndex = puzzle.slots.indexOf(slot) % (puzzle.columns?.length || 1);
        const heading = puzzle.columns ? puzzle.columns[columnIndex] + ' · ' + slot.label : slot.label;
        return <li key={check.slotId} className="nexo-association-review-item" data-verdict={check.correct ? 'correct' : 'incorrect'}>
          <div className="nexo-association-review-head">
            <NexoAssociationMark correct={check.correct} />
            <strong>{heading}</strong>
          </div>
          {!check.correct && <>
            {check.pieceId !== check.expected && <p><b>Seu encaixe:</b> {pieces.get(check.pieceId)}</p>}
            <p><b>Encaixe esperado:</b> {pieces.get(check.expected)}</p>
            {reviewFirst.length > 0 && <p><b>Revise antes:</b> {reviewFirst.join('; ')}. A conclusão depende dessas peças.</p>}
          </>}
          <p>{check.explanation}</p>
        </li>;
      })}
    </ul>
  </section>;
}
