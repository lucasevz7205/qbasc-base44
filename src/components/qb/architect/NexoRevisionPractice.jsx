import React from 'react';
import NexoRf13Visual from './NexoRf13Visual';
import NexoRfAsrPractice from './NexoRfAsrPractice';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoModePicker from './NexoModePicker';
import { BRANCO, reduzirCtc } from '../../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';

const STEPS = ['Quadros de entrada', 'Fundir repetidos adjacentes', 'Retirar brancos'];

export function RevisionSource({ revision, reference, visible }) {
  const { kit, lesson } = revision;
  return <aside className="nexo-exp-context" aria-label="Fonte do experimento">
    <h3>Explicação do material</h3>
    {visible ? <>
      <p>{lesson.explicacao}</p>
      <p><strong>Fonte registrada</strong> {reference}</p>
      {kit.fonteOficial && <a href={kit.fonteOficial + '#page=' + lesson.pagina}
        target="_blank" rel="noopener noreferrer">Consultar o Regimento no Senado</a>}
    </> : <p>Disponível após a correção.</p>}
  </aside>;
}

function Symbols({ values, label }) {
  return <ul className="nexo-revision-symbols" aria-label={label}>
    {values.map((value, index) => <li key={index} aria-label={value === BRANCO ? 'Branco' : undefined}>{value}</li>)}
  </ul>;
}

function CtcPreview({ examples }) {
  const [example, setExample] = React.useState(0);
  const [step, setStep] = React.useState(0);
  const path = examples[example];
  const { fundidos, texto } = reduzirCtc(path);
  return <div className="nexo-training">
    <div className="qb-seg" role="group" aria-label="Caminhos CTC">
      {examples.map((_, i) => <button key={i} type="button" className="qb-seg__opt"
        aria-pressed={example === i} onClick={() => { setExample(i); setStep(0); }}>Caminho {i + 1}</button>)}
    </div>
    <Symbols values={[path, fundidos, Array.from(texto)][step]} label={STEPS[step]} />
    <div className="qb-seg" role="group" aria-label="Etapas da redução CTC">
      {STEPS.map((title, i) => <button key={title} type="button" className="qb-seg__opt"
        aria-pressed={step === i} onClick={() => setStep(i)}>{title}</button>)}
    </div>
    {step === 2 && <p role="status">Texto produzido · {texto}</p>}
  </div>;
}

function Exploration({ lesson, isFlow, onNavigate }) {
  const [outcome, setOutcome] = React.useState(null);
  const Steps = isFlow ? 'ol' : 'ul';
  return <>
    {lesson.instrumento === 'ctc' ? <CtcPreview examples={lesson.exemplos} /> :
      <Steps className={'nexo-revision-steps' + (isFlow ? '' : ' nexo-revision-compare')}>
        {lesson.visual.map(([label, description]) => <li key={label}><strong>{label}</strong><p>{description}</p></li>)}
      </Steps>}
    <div className="nexo-pilot-actions">
      {lesson.saidas?.map(([id, title]) => <button key={id} type="button" className="qb-btn qb-btn--secondary"
        onClick={() => onNavigate(id)}>{title}</button>)}
      {lesson.desfechos?.map(([title, description]) => <button key={title} type="button"
        className="qb-btn qb-btn--secondary" aria-pressed={outcome === description}
        onClick={() => setOutcome(description)}>{title}</button>)}
    </div>
    {outcome && <p className="nexo-training-result" role="status">{outcome}</p>}
  </>;
}

function AssociationPractice({ lesson, mode, index, onChoose, revealed, onReveal, onNavigate }) {
  const board = lesson.boards[index];
  const exploring = mode === 'explore';
  return <>
    {lesson.boards.length > 1 && <div className="qb-seg" role="group" aria-label="Escolher quadro" style={{ flexWrap: 'wrap' }}>
      {lesson.boards.map(({ id, label }, i) => <button key={id} type="button" className="qb-seg__opt"
        aria-pressed={index === i} onClick={() => { if (index !== i) onChoose(i); }}>{label}</button>)}
    </div>}
    <div className="nexo-instrument" data-nexo-live-graph>
      <div className="nexo-instrument-head"><span>{board.label}</span></div>
      {exploring && <p className="nexo-explain">{board.instruction}</p>}
      <NexoAssociationPuzzle key={board.id} puzzle={board} shuffle mode={exploring ? 'explore' : 'train'}
        boardHeader={board.columns && <div className="nexo-matrix-columns" aria-hidden="true">
          {board.columns.map(column => <strong key={column}>{column}</strong>)}
        </div>}
        onFeedback={check => { if (!exploring && !check) onReveal(false); }}
        onReveal={onReveal} />
    </div>
    {exploring && lesson.saidas?.length > 0 && <div className="nexo-pilot-actions">
      {lesson.saidas.map(([id, title]) => <button key={id} type="button" className="qb-btn qb-btn--secondary"
        onClick={() => onNavigate(id)}>{title}</button>)}
    </div>}
    {mode === 'guided' && revealed && index + 1 < lesson.boards.length &&
      <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onChoose(index + 1)}>Próximo quadro</button>}
  </>;
}

export default function NexoRevisionPractice({ revision, mode, onMode, revealed, onReveal, onNavigate }) {
  const { lesson, kit } = revision;
  const [index, setIndex] = React.useState(0);
  const [guided, setGuided] = React.useState(false);
  const choosePractice = value => { setIndex(value); onReveal(false); };
  if (revision.rf13Visual) return <NexoRf13Visual visual={revision.rf13Visual} onReveal={onReveal} />;
  if (revision.board) return <NexoRfAsrPractice board={revision.board} revealed={revealed} onReveal={onReveal} />;
  if (!lesson.boards) return <div className="nexo-training">
    <NexoModePicker value="explore" onChange={() => { if (revision.practiceNodeId) onNavigate(revision.practiceNodeId); }} />
    <Exploration lesson={lesson} isFlow={kit.topico === 'pl-3-1'} onNavigate={onNavigate} />
  </div>;
  return <div className="nexo-training">
    <NexoModePicker value={mode === 'explore' ? 'explore' : 'train'} onChange={value => {
      onReveal(false);
      onMode(value);
    }} />
    {mode !== 'explore' && lesson.boards.length > 1 && <label className="nexo-check">
      <input type="checkbox" checked={guided} onChange={event => setGuided(event.target.checked)} />
      Mostrar próximo quadro depois de conferir
    </label>}
    <AssociationPractice lesson={lesson} mode={mode === 'explore' ? mode : guided ? 'guided' : 'free'}
      index={index} onChoose={choosePractice} revealed={revealed} onReveal={onReveal} onNavigate={onNavigate} />
  </div>;
}
