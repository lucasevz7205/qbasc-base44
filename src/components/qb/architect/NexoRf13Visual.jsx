import React from 'react';
import NexoModePicker from './NexoModePicker';
import { routeRf13 } from '@/lib/nexo/rf13-visual-companion';
import { rf13Figura } from '@/lib/nexo/anatomy/rf-modelos-figura.mjs';
import './nexo-rf13-console.css';
import './nexo-rf-modelos.css';

// Figura: a gravação de origem e uma estação por conexão, com o objeto que cada escolha liga
// (vetores do som, folha de transcrição, módulo ASR ou LLM, fones de conferência, tela do registro).
// Sai do mesmo exercício e do mesmo resultado de routeRf13 que a correção em texto usa.
function Console({ activity, selection, result }) {
  const ligadas = selection.filter(value => value !== null).length;
  return <figure className="rfm-bancada">
    <div dangerouslySetInnerHTML={{ __html: rf13Figura(activity, selection, result) }} />
    <figcaption aria-live="polite">{ligadas} de {activity.controls.length} conexões ligadas. Cada escolha troca o objeto da estação.</figcaption>
  </figure>;
}

function Result({ activity, result }) {
  if (!result) return null;
  return <div className="nexo-rf13-console__result" role="status">
    <p><strong>{result.score === activity.controls.length ? 'Configuração correta.' : 'A configuração precisa de ajuste.'}</strong> {result.score} de {activity.controls.length} conexões corretas.</p>
    <ol>{result.routes.map((route, index) => <li key={activity.controls[index].label}>
      <strong>{result.matches[index] ? '✓ Correta' : '✕ Revise'} · {activity.controls[index].label}</strong>
      <p>{route.effect} {route.why}</p>
      {!result.matches[index] && <p><strong>Como ajustar:</strong> {activity.controls[index].options[activity.correct[index]].label}. {activity.controls[index].options[activity.correct[index]].why}</p>}
    </li>)}</ol>
  </div>;
}

const emptySelection = () => [null, null];

function WorkedExample({ example, objective }) {
  const result = routeRf13(example, example.correct);
  return <details open className="nexo-rf13-console__example">
    <summary>Exemplo resolvido</summary>
    <p><strong>Você vai treinar:</strong> {objective}</p>
    <p>{example.prompt}</p>
    <ol>{result.routes.map((route, index) => <li key={example.controls[index].label}>
      <strong>{example.controls[index].label}: {route.label}</strong>
      <p><strong>Efeito:</strong> {route.effect} <strong>Por quê:</strong> {route.why}</p>
    </li>)}</ol>
    <p>O exemplo não conta como tentativa.</p>
  </details>;
}

function Workbench({ activity, mode, onReveal }) {
  const exploring = mode === 'explore';
  const [selection, setSelection] = React.useState(() => exploring ? [...activity.correct] : emptySelection());
  const [submitted, setSubmitted] = React.useState(false);
  const simulated = routeRf13(activity, selection);
  const result = (exploring || submitted) ? simulated : null;
  const change = (index, value) => {
    setSubmitted(false);
    setSelection(previous => previous.map((current, i) => i === index ? value : current));
    if (!exploring) onReveal(false);
  };
  return <div className="nexo-rf13-console__bench">
    <h5>{exploring ? 'Bancada de exploração' : 'Configure a bancada'}</h5>
    <p>{activity.prompt}</p>
    <Console activity={activity} selection={selection} result={result} />
    <div className="nexo-rf13-console__controls">
      {activity.controls.map(({ label, options }, index) => <label key={label}>
        <span>{index + 1}. {label}</span>
        <select value={selection[index] ?? ''} aria-label={label} disabled={submitted}
          onChange={event => change(index, event.target.value === '' ? null : Number(event.target.value))}>
          <option value="">Sem conexão</option>
          {options.map(({ label: optionLabel }, i) => <option key={optionLabel} value={i}>{optionLabel}</option>)}
        </select>
      </label>)}
    </div>
    {!exploring && <div className="nexo-rf13-console__actions">
      {!submitted ? <button type="button" className="qb-btn qb-btn--primary" disabled={!simulated} onClick={() => {
        if (!simulated) return;
        setSubmitted(true);
        onReveal(true);
      }}>Conferir conexões</button> :
        <button type="button" className="qb-btn qb-btn--secondary" onClick={() => {
          setSelection(emptySelection());
          setSubmitted(false);
          onReveal(false);
        }}>Refazer treino</button>}
    </div>}
    <Result activity={activity} result={result} />
  </div>;
}

function Rf13Topic({ visual, onReveal }) {
  const [mode, setMode] = React.useState('train');
  const [revealed, setRevealed] = React.useState(false);
  const exploring = mode === 'explore';
  return <section className="nexo-training nexo-rf13-console" aria-label="Bancada de áudio RF 1.3" data-nexo-rf13-visual={visual.id}>
    <h4>Bancada de áudio</h4>
    <NexoModePicker value={mode} onChange={next => { setMode(next); onReveal?.(next === 'train' && revealed); }} />
    <WorkedExample example={visual.example} objective={visual.objective} />
    {exploring && <p>Mude as conexões do exemplo. A leitura explica o que a alteração faz.</p>}
    <div hidden={!exploring}>
      <Workbench activity={visual.example} mode="explore" />
    </div>
    <div hidden={exploring}>
      <Workbench activity={visual.practice} mode="train" onReveal={value => { setRevealed(value); onReveal?.(value); }} />
      {revealed && <details><summary>Referências no mapa</summary>
        <ul>{visual.sources.map(node => <li key={node.id}>{node.t} · {node.x.src}</li>)}</ul>
      </details>}
    </div>
  </section>;
}

export default function NexoRf13Visual({ visual, onReveal }) {
  return <Rf13Topic key={visual.id} visual={visual} onReveal={onReveal} />;
}


