import React from 'react';
import NexoModePicker from './NexoModePicker';
import { routeRf13 } from '@/lib/nexo/rf13-visual-companion';
import './nexo-rf13-console.css';

const point = (x, y, z = 0) => [190 + x * 1.18 - y * .39, 105 + x * .29 + y * .48 - z];
const poly = (points) => points.map(coords => point(...coords).join(',')).join(' ');
const wire = (points) => points.map((coords, i) => (i ? 'L' : 'M') + point(...coords).join(' ')).join(' ');
const ring = (x, y, z, radius) => poly(Array.from({ length: 28 }, (_, i) => {
  const radians = i * Math.PI / 14;
  return [x + radius * Math.cos(radians), y + radius * Math.sin(radians), z];
}));

function Solid({ x, y, z = 0, w, d, h, tone = 'steel' }) {
  const t = z + h;
  return <g className={'rf13-solid rf13-solid--' + tone}>
    <polygon className="rf13-left" points={poly([[x,y,z],[x,y+d,z],[x,y+d,t],[x,y,t]])} />
    <polygon className="rf13-front" points={poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,t],[x,y+d,t]])} />
    <polygon className="rf13-right" points={poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,t],[x+w,y,t]])} />
    <polygon className="rf13-top" points={poly([[x,y,t],[x+w,y,t],[x+w,y+d,t],[x,y+d,t]])} />
  </g>;
}

function Fastener({ x, y, z = 12 }) {
  return <g>
    <polygon points={ring(x, y, z, 2.4)} className="rf13-screw" />
    <path d={wire([[x - 1.2,y,z + .3],[x + 1.2,y,z + .3]])} className="rf13-etch" />
  </g>;
}

const wave = [0,1,-2,5,-7,6,-4,1,0,-2,0,1,6,-8,10,-7,3,0,0,-1,1,0,-5,8,-6,2,0,1,0];
function Meter() {
  return <g>
    <Solid x={-109} y={-68} z={12} w={218} d={39} h={12} tone="panel" />
    <polygon className="rf13-glass" points={poly([[-101,-62,24.2],[101,-62,24.2],[101,-35,24.2],[-101,-35,24.2]])} />
    {[0, 1, 2, 3, 4].map(i => <path key={i} className="rf13-grid" d={wire([[-97 + i * 47,-59,24.4],[-97 + i * 47,-38,24.4]])} />)}
    <path className="rf13-grid" d={wire([[-98,-48,24.4],[98,-48,24.4]])} />
    <path className="rf13-wave" d={wire(wave.map((v, i) => [-95 + i * 6.7, -48 + v * .42, 24.8]))} />
    <Fastener x={-105} y={-33} z={24.5} /><Fastener x={105} y={-33} z={24.5} />
  </g>;
}

function RouteChannel({ x, index, value, match }) {
  const startY = -12, stopY = 62, z = 18, faderY = value === null ? 25 : value === 0 ? 5 : 49;
  const portX = x - 22;
  const [plugX, plugY] = point(portX, faderY, z + 4);
  const [labelX, labelY] = point(x + 23, 66, z + 1);
  const path = wire([[portX,faderY,z + 1],[x - 26,faderY,z + 1],[x - 26,-19,z + 1],[x - 7,-23,z + 1]]);
  return <g data-rf13-channel={index} data-rf13-position={value ?? 'neutral'}>
    <Solid x={x - 40} y={-22} z={12} w={80} d={101} h={6} />
    <polygon className="rf13-glass" points={poly([[x-4,startY,z+.2],[x+4,startY,z+.2],[x+4,stopY,z+.2],[x-4,stopY,z+.2]])} />
    <path className="rf13-rail" d={wire([[x,startY+4,z+.4],[x,stopY-4,z+.4]])} />
    {Array.from({ length: 11 }, (_, i) => <path key={i} className="rf13-etch" d={wire([[x+8,-9+i*6.6,z+.3],[x+(i%5===0?19:14),-9+i*6.6,z+.3]])} />)}
    {[5,49,-19].map((y, i) => <g key={y}>
      <polygon points={ring(i === 2 ? x - 7 : portX, i === 2 ? -23 : y, z + 1, 4.7)} className="rf13-port" />
      <polygon points={ring(i === 2 ? x - 7 : portX, i === 2 ? -23 : y, z + 1.3, 2.2)} className="rf13-port-bore" />
    </g>)}
    {value !== null && <><path d={path} className="rf13-wire-sheath" /><path key={path} d={path} pathLength={1} className="rf13-wire" />
      <circle cx={plugX} cy={plugY} r="4" className="rf13-plug" /></>}
    <Solid x={x-10} y={faderY-6} z={z+.8} w={20} d={12} h={4} tone={value === null ? 'panel' : 'fader'} />
    {[-2,0,2].map(n => <path key={n} className="rf13-etch" d={wire([[x-6,faderY+n,z+5],[x+6,faderY+n,z+5]])} />)}
    <polygon className="rf13-lamp" data-reading={match === true ? 'pass' : match === false ? 'review' : undefined}
      points={ring(x+23, 51, z+1, 5.5)} />
    <text x={labelX} y={labelY} textAnchor="middle" className="rf13-name">{index + 1}</text>
    <Fastener x={x - 35} y={72} z={z + .5} /><Fastener x={x + 35} y={72} z={z + .5} />
  </g>;
}

function Console({ selection, result }) {

  return <figure className="nexo-rf13-console__figure">
    <svg viewBox="0 0 388 218" aria-hidden="true" focusable="false">
      <ellipse cx="196" cy="166" rx="168" ry="28" className="rf13-shadow" />
      <Solid x={82} y={72} z={-11} w={25} d={15} h={8} tone="base" />
      <Solid x={-102} y={77} z={-11} w={25} d={15} h={8} tone="base" />
      <Solid x={-121} y={-78} z={-5} w={242} d={179} h={17} tone="base" />
      <polygon className="rf13-inset" points={poly([[-117,-73,12.1],[117,-73,12.1],[117,96,12.1],[-117,96,12.1]])} />
      <Meter />
      <RouteChannel x={-55} index={0} value={selection[0]} match={result?.matches[0]} />
      <RouteChannel x={55} index={1} value={selection[1]} match={result?.matches[1]} />
      {[-112,112].flatMap(x => [-69,92].map(y => <Fastener key={x + ':' + y} x={x} y={y} />))}
      {[-8,0,8].map(x => <path key={x} className="rf13-etch" d={wire([[x,92,12.5],[x,97,12.5]])} />)}
    </svg>
    <figcaption>Bancada didática de roteamento. A onda é ilustrativa; as duas alavancas acompanham suas escolhas.</figcaption>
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
    <Console selection={selection} result={result} />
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


