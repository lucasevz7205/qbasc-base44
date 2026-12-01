import React from 'react';
import { gradeRf12 } from '@/lib/nexo/rf12-anatomy';
import './nexo-rf12-bench.css';

function Machine({ active, labels, positions = [] }) {
  const coordinates = [58, 191, 324];
  return <figure className="rf12-bench">
    <svg viewBox="0 0 462 144" aria-hidden="true">
      <path className="rf12-dark" d="M32 98 408 98 442 76 442 113 408 136 32 136Z"/>
      <path className="rf12-mid" d="M32 98 67 76 442 76 408 98Z"/>
      <path className="rf12-edge" d="M53 116H409L429 103M54 127H395"/>
      {[50, 165, 282, 395].map(x => <circle key={x} className="rf12-detail" cx={x} cy="109" r="2.2"/>)}
      {coordinates.slice(0, -1).map(x => <path key={x} className="rf12-edge" d={`M${x+70} 72h16v-15h21`}/>)}
      {coordinates.map((x, i) => <g key={x} transform={`translate(${x},24)`}>
        <path className="rf12-mid" d="M0 17 25 1H91L68 17Z"/>
        <path className="rf12-dark" d="M68 17 91 1V59L68 75Z"/>
        <path className="rf12-face" d="M0 17H68V75H0Z"/>
        <rect className="rf12-dark" x="9" y="27" width="50" height="22" rx="3"/>
        <path className={active[i] ? 'rf12-signal rf12-signal--active' : 'rf12-signal'}
          d={positions[i] === 1 ? "M14 41H23L27 39 31 34 38 42 44 33 48 40H54" : "M14 41H20L25 32 31 43 37 37 43 42H54"}/>
        {[5, 63].map(sx => [22, 70].map(sy => <circle key={sx + ':' + sy} className="rf12-detail" cx={sx} cy={sy} r="1.4"/>))}
        <circle className="rf12-dark" cx="24" cy="61" r="6"/>
        <path className="rf12-edge" d={positions[i] === 1 ? 'M24 61l4 2' : active[i] ? 'M24 61l3-4' : 'M24 61l-4 1'}/>
        {[38, 44, 50, 56].map(dx => <rect key={dx} className="rf12-detail" x={dx} y="59" width="2" height="5" rx="1"/>)}
        <path className="rf12-edge" d="M74 25l11-8m-11 15 11-8m-11 15 11-8m-11 15 11-8"/>
      </g>)}
    </svg>
    <figcaption aria-live="polite">{labels.map(([label, value]) =>
      <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</figcaption>
  </figure>;
}
export function Rf12Example({ panel }) {
  return <details className="nexo-revision-example" open>
    <summary>Exemplo resolvido</summary>
    <div className="rf12-worked-example">
      <p><strong>Situação:</strong> {panel.example.input}</p>
      <ol aria-label="Passo a passo do exemplo">
        {panel.example.steps.map(step => <li key={step}>{step}</li>)}
      </ol>
      <p><strong>Por que funciona:</strong> {panel.example.why}</p>
      <p className="rf12-example-note">Este exemplo não conta na avaliação. A prática abaixo usa outro caso.</p>
    </div>
  </details>;
}
export function Rf12CtcDisplay({ input, groups, output }) {
  return <Machine active={[true, Boolean(groups), output !== null]} labels={[
    ['Entrada', input.join(' · ')],
    ['Grupos montados', groups || 'Aguardando junções'],
    ['Texto montado', output === null ? 'Aguardando retirada' : output || 'Vazio'],
  ]}/>;
}

export default function NexoRf12Bench({ panel, onReveal }) {
  const [choices, setChoices] = React.useState([]);
  const [submitted, setSubmitted] = React.useState(false);
  const check = gradeRf12(panel, choices);
  return <>
    <p>{panel.task}</p>
    <Machine positions={choices} active={panel.controls.map((_, i) => choices[i] !== undefined)} labels={
      panel.controls.map(([label, options], i) => [label, choices[i] === undefined ? 'Não configurado' : options[choices[i]]])
    }/>
    <div className="rf12-controls">{panel.controls.map(([label, options], index) =>
      <label key={label}>{label}
        <select value={choices[index] ?? ''} disabled={submitted}
          onChange={event => {
            const next = [...choices];
            next[index] = event.target.value === '' ? undefined : Number(event.target.value);
            setChoices(next); setSubmitted(false); onReveal(false);
          }}>
          <option value="">Selecione na bancada</option>
          {options.map((option, i) => <option key={option} value={i}>{option}</option>)}
        </select>
      </label>)}</div>
    {!submitted &&
      <button type="button" className="qb-btn qb-btn--primary" disabled={!check}
        onClick={() => { setSubmitted(true); onReveal(true); }}>Conferir configuração</button>}
    {submitted && check && <section className="nexo-training-result" role="status">
      <strong>{check.score} de {check.marks.length} ajustes corretos</strong>
      <ul>{panel.controls.map(([label, options, expected], i) =>
        <li key={label}>{check.marks[i] ? 'Correto' : 'Ajustar'}: {label}{!check.marks[i] && ' → ' + options[expected]}</li>)}</ul>
      <p><strong>Efeito esperado:</strong> {panel.result.join(' · ')}.</p>
      <p>{panel.reason}</p>
      <button type="button" className="qb-btn qb-btn--secondary" onClick={() => {
        setChoices([]); setSubmitted(false); onReveal(false);
      }}>Tentar de novo</button>
    </section>}
  </>;
}

