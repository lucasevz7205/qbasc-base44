import React from 'react';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import { BRANCO } from '../../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';
import { gradeCtcPath, groupCtcFrames, shuffleAsrPieces } from '@/lib/nexo/rf-asr-topics';

const toggle = (values, id) => values.includes(id) ? values.filter(value => value !== id) : [...values, id];
const symbolName = symbol => symbol === BRANCO ? 'branco' : symbol;

function AssociationBoard({ board, onConfirm }) {

  return <NexoAssociationPuzzle puzzle={board.puzzle} mode="train"
    onReveal={onConfirm}
    shufflePieces={puzzle => shuffleAsrPieces(puzzle.pieces)} />;
}

function CtcBoard({ board, onConfirm }) {
  const [joined, setJoined] = React.useState([]);
  const [removed, setRemoved] = React.useState([]);
  const [stage, setStage] = React.useState('merge');
  const { path } = board;
  const groups = groupCtcFrames(path, joined);
  const result = stage === 'confirmed' && gradeCtcPath(path, joined, removed);
  return <>
    <ol className="nexo-revision-symbols" aria-label="Caminho CTC por quadro">
      {path.map((symbol, index) => <li key={index} aria-label={`Quadro ${index + 1}: ${symbolName(symbol)}`}>
        <small>{index + 1}</small> {symbol}
      </li>)}
    </ol>
    {stage === 'merge' ? <>
      <p>Marque as junções entre quadros. A numeração segue a ordem da gravação.</p>
      <div className="nexo-pilot-actions" role="group" aria-label="Junções entre quadros">
        {path.slice(1).map((_, i) => <button key={i} type="button" className="qb-btn qb-btn--secondary"
          aria-label={`Unir quadros ${i + 1} e ${i + 2}`} aria-pressed={joined.includes(i + 1)}
          onClick={() => setJoined(toggle(joined, i + 1))}>{i + 1} ↔ {i + 2}</button>)}
      </div>
      <button type="button" className="qb-btn qb-btn--primary" onClick={() => setStage('remove')}>Passar para a retirada</button>
    </> : <>
      <p>Marque os grupos a retirar.</p>
      <div className="nexo-pilot-actions" role="group" aria-label="Grupos após as junções">
        {groups.map(({ start, labels }) => <button key={start} type="button" className="qb-btn qb-btn--secondary"
          aria-label={`Retirar grupo que começa no quadro ${start + 1}: ${labels.map(symbolName).join(', ')}`}
          aria-pressed={removed.includes(start)} disabled={Boolean(result)}
          onClick={() => setRemoved(toggle(removed, start))}>{labels.join(' · ')}</button>)}
      </div>
      <div className="nexo-pilot-actions">
        {!result && <>
          <button type="button" className="qb-btn qb-btn--secondary" onClick={() => { setRemoved([]); setStage('merge'); }}>Editar junções</button>
          <button type="button" className="qb-btn qb-btn--primary" onClick={() => {
            setStage('confirmed');
            onConfirm(true);
          }}>Conferir montagem</button>
        </>}
        {result && <button type="button" className="qb-btn qb-btn--secondary" onClick={() => {
          setJoined([]);
          setRemoved([]);
          setStage('merge');
          onConfirm(false);
        }}>Recomeçar</button>}
      </div>
    </>}
    {result && <div className="nexo-training-result" role="status">
      <strong>{result.correct ? 'Montagem correta.' : 'Revise as junções e retiradas.'}</strong>
      <p>Seu texto montado — {result.assembled || 'vazio'}</p>
      {!result.correct && <p>Após a fusão — {result.fundidos.join(' · ')}. Texto esperado — {result.texto}.</p>}
      <p>{board.feedback}</p>
    </div>}
  </>;
}

export default function NexoRfAsrPractice({ board, revealed, onReveal }) {
  const [mode, setMode] = React.useState('train');
  const exploring = mode === 'explore';
  const revealBeforeGuide = React.useRef(false);
  const showGuide = () => {
    if (exploring) return;
    revealBeforeGuide.current = revealed;
    onReveal(false);
    setMode('explore');
  };
  const showPractice = () => {
    if (!exploring) return;
    onReveal(revealBeforeGuide.current);
    setMode('train');
  };
  return <section className="nexo-training" aria-label="Montagem do Tópico" data-nexo-rf-topic={board.id}>
    <h4>Montagem do Tópico</h4>
    <div className="qb-seg" role="group" aria-label="Modo de aprendizagem">
      <button type="button" className="qb-seg__opt" aria-pressed={!exploring}
        onClick={showPractice}>Treino de avaliação</button>
      <button type="button" className="qb-seg__opt" aria-pressed={exploring}
        onClick={showGuide}>Exploração livre</button>
    </div>
    {exploring && <section aria-label="Guia do tópico RF 1.2">
      <h5>Ramos usados no treino</h5>
      <ul>{board.sources.map(source => <li key={source.id}>{source.title}</li>)}</ul>
      <p>{board.path
        ? 'No treino, trabalhe com a sequência de quadros: faça as junções e apenas depois marque os grupos a retirar.'
        : 'No treino, selecione uma peça, encaixe-a no quadro e use as evidências para decidir o desfecho.'}</p>
      <p>O guia não mostra a solução. A correção e os cartões ficam no treino.</p>
    </section>}
    <div hidden={exploring}>
      {board.path && <p>{board.prompt}</p>}
      {board.path ? <CtcBoard board={board} onConfirm={onReveal} /> : <AssociationBoard board={board} onConfirm={onReveal} />}
      {revealed && <>
        {!board.path && <p>{board.feedback}</p>}
        <details>
          <summary>Fontes no mapa</summary>
          <ul>{board.sources.map(source => <li key={source.id}>{source.title} — {source.reference}</li>)}</ul>
        </details>
        <details>
          <summary>Cartões de revisão dos Ramos</summary>
          <dl>{board.cards.map(card => <React.Fragment key={card.id}>
            <dt>{card.pergunta}</dt>
            <dd>{card.resposta.join(' · ')} <small>({card.fonte})</small></dd>
          </React.Fragment>)}</dl>
        </details>
      </>}
    </div>
  </section>;
}
