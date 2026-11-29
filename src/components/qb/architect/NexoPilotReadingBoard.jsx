import React from 'react';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoModePicker from './NexoModePicker';

export default function NexoPilotReadingBoard({ source, onPredictionMode, onReveal, learningMode }) {
  const [localMode, setMode] = React.useState(onReveal ? 'train' : 'explore');
  const mode = learningMode ?? localMode;
  const switchMode = next => {
    if (next === mode) return;
    setMode(next);
    onPredictionMode(next === 'train');
    onReveal?.(next === 'explore');
  };
  return <div className="nexo-training">
    {!learningMode && <NexoModePicker value={mode} onChange={switchMode} />}
    {source.passage && <blockquote aria-label="Parágrafo fictício para leitura">{source.passage}</blockquote>}
    <section className="nexo-instrument">
      <NexoAssociationPuzzle shuffle mode={mode} onReveal={onReveal}
        puzzle={{ layout: 'matrix', ...source, reviewTogether: true }} />
    </section>
  </div>;
}
