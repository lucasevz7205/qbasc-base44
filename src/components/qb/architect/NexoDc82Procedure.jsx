import React from 'react';
import { DC82_SOURCE } from '../../../lib/nexo/dc82-procedures.js';
import './nexo-dc82-procedure.css';

function sourceLink(reference) {
  const article = Number(reference.match(/\d+/)?.[0]);
  const page = [[55, 36], [62, 37], [71, 38], [88, 39], [90, 40], [101, 41], [103, 42]]
    .find(([last]) => article <= last)?.[1];
  return page ? DC82_SOURCE + '#page=' + page : DC82_SOURCE;
}

function Procedure({ steps, initial }) {
  const [index, setIndex] = React.useState(0);
  const [facts, setFacts] = React.useState(initial);
  const station = React.useRef(null);
  const heading = React.useId();
  const step = steps[index];
  const outcome = step.resolve(facts);
  const navigate = (next, focusStation = false) => {
    setIndex(next);
    if (focusStation) station.current?.focus({ preventScroll: true });
  };
  const set = (id, value) => setFacts(previous => ({ ...previous, [id]: value }));

  return <section className="nexo-dc82" aria-label="Percurso regimental">
    <div className="nexo-dc82-track">
      <h4>Etapas do percurso</h4>
      <ol aria-label="Etapas do percurso">
        {steps.map((entry, i) => <li key={entry.id}>
          <button type="button" data-tone={entry.resolve(facts).tone} aria-current={index === i ? 'step' : undefined} onClick={() => navigate(i)}>
            <span className="nexo-dc82-index" aria-hidden="true">{i + 1}</span>
            <span>{entry.label}</span>
          </button>
        </li>)}
      </ol>
    </div>
    <section className="nexo-dc82-station" aria-labelledby={heading}>
      <header>
        <span className="nexo-dc82-kicker">Etapa {index + 1} de {steps.length}</span>
        <h4 id={heading} ref={station} tabIndex={-1}>{step.label}</h4>
      </header>
      {step.controls.length > 0 && <fieldset>
        <legend>Condições do cenário</legend>
        {step.controls.map(control => <label key={control.id} className={'nexo-dc82-' + control.kind}>
          {control.kind === 'toggle' ? <>
            <input type="checkbox" checked={facts[control.id]} onChange={event => set(control.id, event.target.checked)} />
            <span>{control.label}</span>
          </> : control.kind === 'number' ? <>
            <span>{control.label}</span>
            <input type="range" min="0" max={control.max} value={facts[control.id]}
              aria-label={control.label} aria-valuetext={facts[control.id] + ' ' + control.unit}
              onChange={event => set(control.id, Number(event.target.value))} />
            <output>{facts[control.id]} {control.unit}</output>
            {control.limit && <small>Limite do art. 89: {control.limit} {control.unit}</small>}
          </> : <>
            <span>{control.label}</span>
            <select value={facts[control.id]} onChange={event => set(control.id, event.target.value)}>
              {control.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </>}
        </label>)}
      </fieldset>}
      <div className="nexo-dc82-effect" role="status" data-tone={outcome.tone}>
        <span className="nexo-dc82-kicker">Efeito no percurso</span>
        <strong>{outcome.label}</strong>
        <p>{outcome.detail}</p>
      </div>
      <p className="nexo-dc82-source"><strong>{step.article}</strong> · <a href={sourceLink(step.article)} target="_blank" rel="noreferrer">RCCN consolidado</a></p>
      <div className="nexo-dc82-navigation">
        <button type="button" className="qb-btn qb-btn--secondary" disabled={index === 0} onClick={() => navigate(index - 1, true)}>
          Etapa anterior
        </button>
        <button type="button" className="qb-btn qb-btn--primary" disabled={index === steps.length - 1} onClick={() => navigate(index + 1, true)}>
          Próxima etapa
        </button>
      </div>
    </section>
  </section>;
}

function Archive({ entries, initialEntry, instruction }) {
  const [selected, setSelected] = React.useState(initialEntry);
  const entry = entries.find(item => item.id === selected);
  const heading = React.useId();
  return <section className="nexo-dc82 nexo-dc82-archive" aria-labelledby={heading}>
    <div className="nexo-dc82-track">
      <h4 id={heading}>Vigência dos dispositivos</h4>
      <p>{instruction}</p>
      <ul aria-label="Dispositivos do recorte">
        {entries.map(item => <li key={item.id}>
          <button type="button" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
            <span>Art. {item.id}</span><small>{item.status}</small>
          </button>
        </li>)}
      </ul>
    </div>
    <div className="nexo-dc82-station">
      <div className="nexo-dc82-effect" role="status" data-tone={entry.status.startsWith('Revogad') ? 'blocked' : 'active'}>
        <span className="nexo-dc82-kicker">{entry.area} · Art. {entry.id}</span>
        <strong>{entry.status}</strong>
        <p>{entry.detail}</p>
      </div>
      <p className="nexo-dc82-source"><a href={sourceLink(entry.id)} target="_blank" rel="noreferrer">RCCN consolidado</a></p>
    </div>
  </section>;
}

export default function NexoDc82Procedure({ procedure }) {
  return procedure.archive
    ? <Archive entries={procedure.archive} initialEntry={procedure.initialEntry} instruction={procedure.instruction} />
    : <Procedure steps={procedure.steps} initial={procedure.initial} />;
}
