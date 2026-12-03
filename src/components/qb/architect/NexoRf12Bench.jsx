import React from 'react';
import { gradeRf12 } from '@/lib/nexo/rf12-anatomy';
import { rf12ExemploFigura, rf12Figura, rf12FitaCtc } from '@/lib/nexo/anatomy/rf-modelos-figura.mjs';
import './nexo-rf-modelos.css';

// A figura é um SVG gerado pelo mesmo modelo que corrige; a legenda de texto repete o estado.
function Figura({ svg, legenda }) {
  return <figure className="rfm-bancada">
    <div dangerouslySetInnerHTML={{ __html: svg }} />
    {legenda && <figcaption aria-live="polite">{legenda}</figcaption>}
  </figure>;
}

export function Rf12Example({ panel }) {
  return <details className="nexo-revision-example" open>
    <summary>Exemplo resolvido</summary>
    <Figura svg={rf12ExemploFigura(panel)} legenda={panel.example[0]} />
    <p>{panel.example[1]}</p>
  </details>;
}

// `groups` é o texto dos grupos («MM | ∅ | M»); `removed`, os índices dos grupos retirados.
export function Rf12CtcDisplay({ input, groups, removed = [], output }) {
  const grupos = groups ? groups.split(' | ').map(grupo => grupo.length) : null;
  return <Figura svg={rf12FitaCtc({ quadros: input, grupos, retirados: removed, saida: output,
    label: 'Fita CTC: ' + input.join(' ') + (groups ? '. Grupos: ' + groups : '') + (output === null ? '' : '. Texto: ' + (output || 'vazio')) })}
    legenda={output !== null ? 'Texto montado: ' + (output || 'vazio') : groups ? 'Grupos montados: ' + groups : 'Um símbolo por quadro; falta unir.'} />;
}

export default function NexoRf12Bench({ panel, onReveal }) {
  const [choices, setChoices] = React.useState([]);
  const [submitted, setSubmitted] = React.useState(false);
  const check = gradeRf12(panel, choices);
  const postas = panel.controls.filter((_, i) => choices[i] !== undefined).length;
  return <>
    <p>{panel.task}</p>
    <Figura svg={rf12Figura(panel, choices, { corrigido: submitted })}
      legenda={`${postas} de ${panel.controls.length} peças na bancada. Cada escolha troca o objeto da estação.`} />
    <div className="rfm-controles">{panel.controls.map(([label, options], index) =>
      <label key={label}>{index + 1}. {label}
        <select value={choices[index] ?? ''} disabled={submitted}
          onChange={event => {
            const next = [...choices];
            next[index] = event.target.value === '' ? undefined : Number(event.target.value);
            setChoices(next); setSubmitted(false); onReveal(false);
          }}>
          <option value="">Sem peça</option>
          {options.map((option, i) => <option key={option} value={i}>{option}</option>)}
        </select>
      </label>)}</div>
    {!submitted &&
      <button type="button" className="qb-btn qb-btn--primary" disabled={!check}
        onClick={() => { setSubmitted(true); onReveal(true); }}>Conferir configuração</button>}
    {submitted && check && <section className="nexo-training-result" role="status">
      <strong>{check.score} de {check.marks.length} ajustes corretos</strong>
      <ul>{panel.controls.map(([label, options, expected], i) =>
        <li key={label}>{check.marks[i] ? '✓ Correto' : '✕ Ajustar'}: {label}{!check.marks[i] && ' → ' + options[expected]}</li>)}</ul>
      <p><strong>Efeito esperado:</strong> {panel.result.join(' · ')}.</p>
      <p>{panel.reason}</p>
      <button type="button" className="qb-btn qb-btn--secondary" onClick={() => {
        setChoices([]); setSubmitted(false); onReveal(false);
      }}>Tentar de novo</button>
    </section>}
  </>;
}
