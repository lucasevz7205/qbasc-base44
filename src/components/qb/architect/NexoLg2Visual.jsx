import React from 'react';
import { LG2_TEXT_EXPERIMENTS, lg2Passage, reviewLg2Passage } from '../../../lib/nexo/lg2-text-experiments.js';
import NexoRotatingRevision from './NexoRotatingRevision';
import './nexo-lg2-text.css';

const versions = { original: 'Texto original', revised: 'Texto reescrito' };
const verdicts = { correct: 'Evidência correta', extra: 'Marcação a rever', missing: 'Evidência que faltou' };

function PassageReview({ result, version }) {
  return <section className="nexo-lg2-review" aria-label={'Correção · ' + versions[version]}>
    <h5>{versions[version]} · {result.correct ? 'marcação correta' : 'reveja as marcas'}</h5>
    <p>{result.sentido}</p>
    <ul>
      {result.parts.filter(part => part.expected || part.selected).map(part =>
        <li key={part.index} data-state={part.state}>
          <strong>{verdicts[part.state]}</strong>
          <q>{part.text}</q>
          <p>{part.reason}</p>
        </li>)}
    </ul>
  </section>;
}

function TextExperiment({ experiment, onNext, titleRef }) {
  const [version, setVersion] = React.useState('original');
  const [applied, setApplied] = React.useState(false);
  const [marks, setMarks] = React.useState({ original: [], revised: [] });
  const [checked, setChecked] = React.useState(false);
  const prompt = React.useRef(null);
  const feedback = React.useRef(null);
  const experimentTitle = React.useId();
  const changedLabel = React.useId();
  const parts = lg2Passage(experiment, version);
  const active = marks[version];
  const results = checked ? Object.fromEntries(Object.keys(versions).map(key =>
    [key, reviewLg2Passage(experiment, key, marks[key])])) : null;

  React.useEffect(() => {
    if (!checked) return;
    feedback.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView({ block: 'start' });
  }, [checked]);

  const switchVersion = next => {
    setVersion(next);
    prompt.current?.focus();
  };
  const applyEdit = () => {
    setApplied(true);
    switchVersion('revised');
  };
  const toggleMark = index => {
    if (checked) return;
    setMarks(current => ({
      ...current,
      [version]: current[version].includes(index)
        ? current[version].filter(mark => mark !== index) : [...current[version], index],
    }));
  };

  return <section className="nexo-lg2-experiment" aria-labelledby={experimentTitle}>
    <header className="nexo-lg2-header">
      <div>
        <span className="nexo-lg2-branch">Ramo · {experiment.source.title}</span>
        <h4 id={experimentTitle} ref={titleRef} tabIndex={-1}>{experiment.title}</h4>
      </div>
      <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={onNext}>Outro trecho</button>
    </header>
    <div className="nexo-lg2-work">
      <div className="nexo-lg2-reading">
        <h5 ref={prompt} tabIndex={-1}>{versions[version]}</h5>
        <p className="nexo-lg2-question">{experiment[version].pergunta}</p>
        <div className="nexo-lg2-passage" role="group" aria-label={'Marcar evidências · ' + versions[version]}>
          <span id={changedLabel} className="nexo-lg2-sr">Trecho reescrito</span>
          {parts.map(part => <React.Fragment key={part.index}>
            {part.index > 0 && ' '}
            <button type="button" className="nexo-lg2-fragment" aria-pressed={active.includes(part.index)}
              aria-disabled={checked || undefined}
              aria-describedby={version === 'revised' && part.changed ? changedLabel : undefined}
              data-changed={version === 'revised' && part.changed || undefined}
              data-state={results?.[version].parts[part.index].state}
              onClick={() => toggleMark(part.index)}>{part.text}</button>
          </React.Fragment>)}
        </div>
        <p className="nexo-lg2-marks" role="status">{active.length === 1 ? '1 trecho marcado' : active.length + ' trechos marcados'}</p>
        {version === 'revised' && <p className="nexo-lg2-legend">O sublinhado contínuo indica o que foi reescrito.</p>}
      </div>
      <div className="nexo-lg2-actions">
        {!applied ? <>
          <p>Marque a evidência no original. Depois, aplique a mudança e procure a evidência da nova leitura.</p>
          <button type="button" className="qb-btn qb-btn--primary" disabled={!marks.original.length}
            onClick={applyEdit}>{experiment.edit}</button>
        </> : <>
          <p className="nexo-lg2-edit">Alteração aplicada · {experiment.edit}</p>
          <div className="nexo-lg2-versions" role="group" aria-label="Versão do texto">
            {Object.entries(versions).map(([key, label]) => <button key={key} type="button"
              className="qb-btn qb-btn--secondary" aria-pressed={version === key}
              onClick={() => switchVersion(key)}>{label}</button>)}
          </div>
          {checked ? <button type="button" className="qb-btn qb-btn--secondary" onClick={() => {
            setChecked(false);
            prompt.current?.focus();
          }}>Rever marcações</button> : <button type="button" className="qb-btn qb-btn--primary"
            disabled={!marks.original.length || !marks.revised.length}
            onClick={() => setChecked(true)}>Conferir leituras</button>}
        </>}
      </div>
    </div>
    {results && <section aria-label="Correção das leituras" className="nexo-lg2-results" ref={feedback} tabIndex={-1}>
      <h4>Correção das leituras</h4>
      <div className="nexo-lg2-comparison">
        <PassageReview result={results.original} version="original" />
        <PassageReview result={results.revised} version="revised" />
      </div>
      <p className="nexo-lg2-reference"><strong>Fonte no mapa</strong> · {experiment.source.reference}</p>
    </section>}
  </section>;
}

export function Lg2TextPractice({ topic }) {
  const [index, setIndex] = React.useState(0);
  const title = React.useRef(null);
  const moved = React.useRef(false);
  React.useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [index]);

  return <TextExperiment key={index} experiment={topic.cases[index]} titleRef={title}
    onNext={() => {
      moved.current = true;
      setIndex(current => (current + 1) % topic.cases.length);
    }} />;
}

export default function NexoLg2Visual({ nodeId, revision, reference, rotationKey }) {
  const [legacy, setLegacy] = React.useState(false);
  const topic = LG2_TEXT_EXPERIMENTS.find(entry => entry.id === nodeId);
  return <div className="nexo-lg2-visual">
    {topic && <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm"
      onClick={() => setLegacy(current => !current)}>
      {legacy ? 'Voltar ao experimento no texto' : 'Ver treino anterior'}
    </button>}
    {topic && !legacy ? <Lg2TextPractice topic={topic} />
      : <NexoRotatingRevision revision={revision} reference={reference} rotationKey={rotationKey} />}
  </div>;
}
