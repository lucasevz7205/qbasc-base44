import React from 'react';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoModePicker from './NexoModePicker';
import { NexoAssociationMark } from './NexoAssociationFeedback';
import { shuffleLp2Pieces } from '@/lib/nexo/lp-2-revision';
import { lp2AttemptReview } from '@/lib/nexo/lp-2-feedback';

export default function NexoLp2Practice({ revision, reference }) {
  const [result, setResult] = React.useState(null);
  const [mode, setMode] = React.useState('train');
  const { association } = revision;
  const review = lp2AttemptReview(association, result);
  return <div className="nexo-exp-workbench">
    <div className="nexo-exp-main">
      <NexoModePicker value={mode} onChange={setMode} />
      <NexoAssociationPuzzle puzzle={association} mode={mode} shufflePieces={shuffleLp2Pieces} onReviewChange={setResult} />
    </div>
    <aside className="nexo-exp-context" aria-label="Fonte do experimento">
      <h3>{mode === 'train' && result ? 'Explicação da sua tentativa' : 'Explicação do material'}</h3>
      {mode === 'explore' ? <>
        <p>{revision.lesson.explicacao}</p>
        <p><strong>Fonte registrada</strong> {reference}</p>
      </> : !result ? <p>Disponível após a correção.</p> : <>
        <ul className="nexo-association-review" aria-label="Análise dos seus encaixes">
          {review.map((entry,index) => <li key={entry.id} className="nexo-association-review-item">
            <details open={!entry.correct || (result.status === 'correct' && index === 0)}>
              <summary><NexoAssociationMark correct={entry.correct} /> {entry.placement}</summary>
              <p><strong>Trecho encaixado:</strong> {entry.text}</p>
              {!entry.correct && <>
                <p><strong>Classificação do trecho:</strong> {entry.classification}</p>
                {entry.same.length > 0 && <p><strong>O que você acertou:</strong> {entry.same.join(' e ')}.</p>}
              </>}
              {entry.criteria ? entry.criteria.map(({ label, classification, quote, why }) =>
                <p key={label}><strong>{label}: {classification}.</strong> <q>{quote}</q> {why}</p>)
                : <p>{entry.explanation}</p>}
            </details>
          </li>)}
        </ul>
        <p><strong>Fonte registrada</strong> {reference}</p>
      </>}
    </aside>
  </div>;
}
