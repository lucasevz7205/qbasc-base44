import React from 'react';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';

export default function NexoPilotReadingBoard({ source, onPredictionMode, onReveal }) {
  const [mode, setMode] = React.useState(onReveal ? 'train' : 'explore');
  const switchMode = next => {
    if (next === mode) return;
    setMode(next);
    onPredictionMode(next === 'train');
    onReveal?.(next === 'explore');
  };
  return <div className="nexo-training">
    <div className="qb-seg" role="group" aria-label="Modo de aprendizagem">
      <button type="button" className="qb-seg__opt" aria-pressed={mode === 'explore'}
        onClick={() => switchMode('explore')}>Exploração livre</button>
      <button type="button" className="qb-seg__opt" aria-pressed={mode === 'train'}
        onClick={() => switchMode('train')}>Treino de encaixe</button>
    </div>
    {source.passage && <blockquote aria-label="Parágrafo fictício para leitura">{source.passage}</blockquote>}
    <section className="nexo-instrument">
      <NexoAssociationPuzzle shuffle key={mode} mode={mode} onReveal={onReveal}
        puzzle={{ layout: 'matrix', ...source, reviewTogether: true }} />
    </section>
  </div>;
}
