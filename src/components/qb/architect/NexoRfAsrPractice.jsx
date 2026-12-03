import React from 'react';
import NexoRf12Bench, { Rf12CtcDisplay, Rf12Example } from './NexoRf12Bench';
import { RF12_BENCH } from '@/lib/nexo/rf12-anatomy';
import { BRANCO } from '../../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';
import { gradeCtcPath, groupCtcFrames } from '@/lib/nexo/rf-asr-topics';

const toggle = (values, id) => values.includes(id) ? values.filter(value => value !== id) : [...values, id];
const symbolName = symbol => symbol === BRANCO ? 'branco' : symbol;

function CtcBoard({ board, onConfirm }) {
  const [joined, setJoined] = React.useState([]);
  const [removed, setRemoved] = React.useState([]);
  const [stage, setStage] = React.useState('merge');
  const [sample, setSample] = React.useState(0);
  const path = sample === 0 ? board.path : ['L', 'L', BRANCO, 'L', 'U', 'U', BRANCO];
  const groups = groupCtcFrames(path, joined);
  const result = stage === 'confirmed' && gradeCtcPath(path, joined, removed);
  return <>
    <Rf12CtcDisplay input={path}
      groups={groups.map(group => group.labels.join('')).join(' | ')}
      removed={groups.flatMap((group, i) => removed.includes(group.start) ? [i] : [])}
      output={stage === 'merge' ? null : groups.filter(group => !removed.includes(group.start)).map(group => group.labels[0]).join('')} />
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
          setSample(previous => 1 - previous);
          setJoined([]);
          setRemoved([]);
          setStage('merge');
          onConfirm(false);
        }}>Treinar outro caminho</button>}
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
  const panel = RF12_BENCH[board.id];
  const [labStep, setLabStep] = React.useState(0);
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
    <h4>Bancada de reconhecimento de fala</h4>
    <p><strong>O que este treino avalia:</strong> {panel.skill}</p>
    <Rf12Example panel={panel} />
    <div className="qb-seg" role="group" aria-label="Modo de aprendizagem">
      <button type="button" className="qb-seg__opt" aria-pressed={!exploring}
        onClick={showPractice}>Treino de avaliação</button>
      <button type="button" className="qb-seg__opt" aria-pressed={exploring}
        onClick={showGuide}>Exploração livre</button>
    </div>
    {exploring && <section aria-label="Guia do tópico RF 1.2">
      <h5>Ramos usados no treino</h5>
      <ul>{board.sources.map(source => <li key={source.id}>{source.title}</li>)}</ul>
      {board.path ? <>
        <Rf12CtcDisplay input={['A', 'A', BRANCO, 'A']}
          groups={labStep >= 1 ? 'A | ' + BRANCO + ' | A' : ''}
          removed={[1]} output={labStep === 2 ? 'AA' : null} />
        <div className="nexo-pilot-actions" role="group" aria-label="Demonstrar CTC">
          {['Quadros', 'Fundir adjacentes', 'Retirar brancos'].map((label, i) =>
            <button key={label} type="button" className="qb-btn qb-btn--secondary"
              aria-pressed={labStep === i} onClick={() => setLabStep(i)}>{label}</button>)}
        </div>
      </> : <p>Use o exemplo da bancada para observar o resultado de referência antes de resolver o caso inédito.</p>}
    </section>}
    <div hidden={exploring}>
      {board.path && <p>{panel.task}</p>}
      {board.path ? <CtcBoard board={board} onConfirm={onReveal} /> : <NexoRf12Bench panel={panel} onReveal={onReveal} />}
      {revealed && <>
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
