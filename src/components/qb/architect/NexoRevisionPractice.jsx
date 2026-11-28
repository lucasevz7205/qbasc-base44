import React from 'react';
import { BRANCO, reduzirCtc } from '../../../../kits-complemento/nexo-revisao-2026-11-28/modelo.js';

const MODES = [['explore', 'Exploração'], ['guided', 'Modo guiado'], ['free', 'Treino livre']];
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

export default function NexoRevisionPractice({ revision, mode, onMode, revealed, onReveal, onPracticeComplete, onNavigate }) {
  const { lesson, kit } = revision;
  const [index, setIndex] = React.useState(0);
  const [marked, setMarked] = React.useState(null);
  const practice = lesson.praticas[index];
  const reset = () => { setMarked(null); onReveal(false); };
  const choosePractice = value => { setIndex(value); reset(); };
  return <div className="nexo-training">
    <div className="qb-seg" role="group" aria-label="Modo de aprendizagem">
      {MODES.map(([value, label]) => <button key={value} type="button" className="qb-seg__opt"
        aria-pressed={mode === value} onClick={() => {
          if (mode === value) return;
          choosePractice(0);
          onMode(value);
        }}>{label}</button>)}
    </div>
    {mode === 'explore' ? <Exploration lesson={lesson} isFlow={kit.topico === 'pl-3-1'} onNavigate={onNavigate} /> : <>
      {mode === 'free' && lesson.praticas.length > 1 &&
        <div className="qb-seg" role="group" aria-label="Escolher prática">
          {lesson.praticas.map((_, i) => <button key={i} type="button" className="qb-seg__opt"
            aria-pressed={index === i} onClick={() => choosePractice(i)}>Prática {i + 1}</button>)}
        </div>}
      <h4>Prática {index + 1} de {lesson.praticas.length}</h4>
      <p>{practice.pergunta}</p>
      {practice.quadros && <Symbols values={practice.quadros} label="Caminho CTC da prática" />}
      <fieldset className="nexo-revision-options" disabled={revealed}>
        <legend>Alternativas</legend>
        {practice.opcoes.map((label, i) => <button key={label} type="button" className="qb-btn qb-btn--secondary"
          aria-pressed={marked === i} onClick={() => setMarked(i)}>{label}</button>)}
      </fieldset>
      <div className="nexo-pilot-actions">
        {!revealed && <button type="button" className="qb-btn qb-btn--primary" disabled={marked === null}
          onClick={() => { onReveal(true); onPracticeComplete(); }}>Conferir prática</button>}
        <button type="button" className="qb-btn qb-btn--secondary" onClick={reset}>Recomeçar</button>
        {mode === 'guided' && revealed && index + 1 < lesson.praticas.length &&
          <button type="button" className="qb-btn qb-btn--secondary"
            onClick={() => choosePractice(index + 1)}>Próxima prática</button>}
      </div>
      {revealed && <div className="nexo-training-result" role="status">
        <strong>{marked === practice.correta ? 'Resposta correta.' : 'Revise sua resposta.'}</strong>
        <p>{practice.explicacao}</p>
      </div>}
    </>}
  </div>;
}
