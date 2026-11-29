import React from 'react';
import NexoModePicker from './NexoModePicker';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoAssociationFeedback from './NexoAssociationFeedback';

function remember(key, index) {
  try { globalThis.sessionStorage.setItem(key, String(index)); } catch { /* Rotation still works in this view. */ }
}

export default function NexoRotatingRevision({ revision, reference, rotationKey }) {
  const { lesson } = revision;
  const boards = lesson.boards;
  const key = 'qbasc:nexo:last-scenario:' + rotationKey;
  const [mode, setMode] = React.useState('explore');
  const [index, setIndex] = React.useState(() => {
    try {
      const saved = globalThis.sessionStorage.getItem(key);
      const last = Number(saved);
      if (saved !== null && Number.isInteger(last) && last >= 0 && last < boards.length) return (last + 1) % boards.length;
    } catch { /* Default to the first scenario without storage. */ }
    return 0;
  });
  const [result, setResult] = React.useState(null);
  const board = boards[index];

  const selectMode = next => {
    setResult(null);
    setMode(next);
    if (next === 'train') remember(key, index);
  };

  const anotherScenario = () => {
    const next = (index + 1) % boards.length;
    setResult(null);
    setIndex(next);
    remember(key, next);
  };

  return <div className="nexo-exp-workbench">
    <div className="nexo-exp-main">
      <NexoModePicker value={mode} onChange={selectMode} />
      {mode === 'explore' ? <section className="nexo-instrument" aria-label="Guia de exploração">
        <div className="nexo-instrument-head"><span>Explore os conceitos</span></div>
        <p>{lesson.explicacao}</p>
        {lesson.visual?.length > 0 && <ul className="nexo-revision-steps nexo-revision-compare">
          {lesson.visual.map(([title, detail]) => <li key={title}><strong>{title}</strong><p>{detail}</p></li>)}
        </ul>}
        <p>O treino traz um caso diferente para aplicar essas relações.</p>
      </section> : <section className="nexo-instrument" aria-label="Treino associativo" data-nexo-live-graph>
        <div className="nexo-instrument-head"><span>{board.label}</span>
          {boards.length > 1 && <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={anotherScenario}>
            Outro cenário
          </button>}
        </div>
        <NexoAssociationPuzzle key={board.id} puzzle={board} mode="train" shuffle inlineReview={false} onReviewChange={setResult}
          boardHeader={board.columns && <div className="nexo-matrix-columns" aria-hidden="true">
            {board.columns.map(column => <strong key={column}>{column}</strong>)}
          </div>} />
      </section>}
    </div>
    <aside className="nexo-exp-context" aria-label="Explicação do material">
      <h3>{mode === 'train' && result ? 'Explicação da sua tentativa' : 'Explicação do material'}</h3>
      {mode === 'train' && !result ? <p>Disponível após a correção.</p> : <>
        {result && <NexoAssociationFeedback puzzle={board} result={result} />}
        <p><strong>Fonte registrada:</strong> {reference}</p>
        {lesson.fontes?.filter(source => /^https:\/\//.test(source.url)).map(source =>
          <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></p>)}
      </>}
    </aside>
  </div>;
}
