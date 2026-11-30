import React from 'react';
import { getTi6Topic, inspectTi6 } from '../../../lib/nexo/ti6-bench.js';
import NexoModePicker from './NexoModePicker';
import NexoRotatingRevision from './NexoRotatingRevision';
import './nexo-ti6-bench.css';

const stations = [
  { id: 'release', y: 59, label: 'Liberado' },
  { id: 'review', y: 107, label: 'Em análise' },
  { id: 'protect', y: 155, label: 'Protegido' },
];
const boltPositions = [
  [28, 37], [314, 37], [380, 37], [28, 177], [314, 177], [380, 177],
  [42, 90], [122, 90], [42, 143], [122, 143], [154, 53], [232, 53], [154, 156], [232, 156],
];
function InspectionDesk({ result }) {
  const port = stations.find(station => station.id === result?.destination);
  const redactions = result?.covered.length ?? 0;
  return <figure className="ti6-figure" data-result={port?.id ?? 'waiting'}>
    <header><span>01 / EXAME DE DOCUMENTO</span><strong>Bancada de inspeção</strong></header>
    <svg viewBox="0 0 410 224" aria-hidden="true" focusable="false">
      <path d="M28 187h371l-27 25H18Z" fill="#040912" opacity=".63" />
      {[38, 120, 278, 356].map(x => <g key={x}>
        <path d={`M${x} 177h25v20l-7 6h-18Z`} fill="#25384c" stroke="#08111d" />
        <path d={`M${x-1} 199h20l6-4v6l-6 5h-20Z`} fill="#101b2b" stroke="#08111d" />
      </g>)}
      <path d="M17 29 42 11h366l-21 18Z" fill="#5e7891" stroke="#0d1b2b" />
      <path d="m387 29 21-18v164l-21 20" fill="#263a51" stroke="#101d2b" />
      <path d="m387 31 16-13v148l-16 14" fill="none" stroke="#405b76" />
      <rect x="17" y="29" width="370" height="164" rx="5" fill="#17283d" stroke="#82a2bb" />
      <path d="M29 16h358m-371 172h371" stroke="#91aabe" opacity=".46" />
      <rect x="33" y="79" width="99" height="72" rx="5" fill="#0c1725" stroke="#5d7892" />
      <path d="M40 97h85v39H40Z" fill="#22394f" stroke="#486782" />
      <path d="M41 134h83m-83-35h83" stroke="#161f2d" strokeWidth="4" />
      <text x="45" y="72">ENTRADA</text>
      <text x="149" y="44">LEITOR</text>
      <text x="276" y="37">SAÍDAS</text>
      <rect x="142" y="48" width="103" height="118" rx="8" fill="#37536b" stroke="#7193ad" />
      <path d="M150 51h86l3 9h-92Z" fill="#526f88" />
      <rect x="152" y="61" width="83" height="92" rx="4" fill="#091520" stroke="#8ea9bd" />
      <rect x="162" y="69" width="64" height="77" rx="2" fill="#122b3d" stroke="#29465a" />
      {[78, 91, 103, 115, 127, 137].map(y =>
        <path key={y} d={`M165 ${y}h57`} stroke="#47708a" opacity=".45" />)}
      {[45, 53, 61, 69, 77, 85, 93, 101, 109, 117].map((x, index) =>
        <path key={x} d={`M${x} 155v${index % 3 ? 3 : 6}`} stroke="#6c8ba6" opacity=".68" />)}
      <path d="M124 114h36m67 0h24l16-55h5m-45 55h23l17-7h5m-45 7h24l16 41h5" fill="none" stroke="#081421" strokeWidth="9" />
      {stations.map(station => <g key={station.id} data-port={station.id}>
        <path d={`M227 114h23l17 ${station.y-114}h4`} fill="none" stroke="#557994" strokeWidth="2" />
        {port === station && <path className="ti6-energized" d={`M227 114h23l17 ${station.y-114}h4`} fill="none" strokeWidth="3" />}
        <rect x="272" y={station.y-15} width="105" height="34" rx="4" fill="#324d64" stroke="#6a879e" />
        <path d={`M277 ${station.y+12}h95`} stroke="#172a3d" strokeWidth="4" />
        <circle cx="280" cy={station.y} r="5.8" fill="#152432" stroke="#819cb0" />
        <circle cx="280" cy={station.y} r="2.8" fill={port === station ? 'var(--ti6-signal)' : '#3c5c75'} />
        <text className="ti6-label" x="289" y={station.y+5}>{station.label}</text>
        <path d={`M362 ${station.y+5}h9m-7 4h5`} stroke="#afc4d2" strokeWidth="1.2" />
      </g>)}
      <path d="M47 114h115" stroke="#79a5c5" opacity=".45" />
      {boltPositions.map(([x,y]) => <g key={x+':'+y}>
        <circle cx={x} cy={y} r="2.8" fill="#2a4156" stroke="#8da6b9" />
        <path d={`M${x-1} ${y+1}l2-2`} stroke="#afbfcb" strokeWidth=".7" />
      </g>)}
      <g className="ti6-envelope" data-loaded={Boolean(result)}>
        <path d="M51 108h18l6-6h35v31H51Z" fill="#2a596b" stroke="#4a8599" />
        <path d="M54 102h50v27H54Z" fill="#dce8ec" stroke="#7d99ab" />
        {[30, 40, 24].map((width, index) =>
          <path key={width} className={index < redactions ? 'ti6-masked' : 'ti6-doc-line'}
            d={`M59 ${109 + index * 6}h${width}`} />)}
      </g>
      {result && <path className="ti6-energized" d="M153 121h76" strokeWidth="2" />}
      {[171, 186, 201, 216].map((x, i) => <g key={x}>
        <circle cx={x} cy="174" r="3" fill={result && i===1 ? 'var(--ti6-signal)' : '#54718b'} stroke="#122235" />
        <path d={`M${x-4} 181h8`} stroke="#7590a6" />
      </g>)}
    </svg>
    <figcaption><span>01 Entrada · 02 Leitor · 03 Saída</span><strong>{result?.flag ?? 'Aguardando inspeção'}</strong></figcaption>
  </figure>;
}

function RestrictionClocks({ clock }) {
  const meter = (label, max) => <div>
    <label>{label} <strong>{clock.years} / {max} anos</strong>
      <progress max={max} value={Math.min(clock.years, max)} aria-valuetext={clock.years + ' de ' + max + ' anos'} />
    </label>
  </div>;
  return <div className="ti6-clocks" aria-label="Dois prazos medidos separadamente">
    {meter('Documento secreto', clock.classificationLimit)}
    {meter('Prontuário · limite máximo', clock.privateLimit)}
  </div>;
}

function InspectionResult({ result, scenario, checked, onRetry, focusRef }) {
  return <section className="ti6-result" aria-label={checked ? 'Correção da configuração' : 'Resultado da inspeção'} tabIndex={-1} ref={focusRef}>
    <div role={checked ? undefined : 'status'}>
      {checked && <p className="ti6-verdict">{result.fulfills ? 'Objetivo atingido' : 'Objetivo não atingido'}</p>}
      <h5>{result.title}</h5>
      <p>{result.explanation}</p>
    </div>
    {result.clock && <RestrictionClocks clock={result.clock} />}
    <div className="ti6-fields" aria-label="Leitura dos campos">
      <div><strong>Em foco no leitor</strong><ul>{result.visible.length ? result.visible.map(field => <li key={field}>{field}</li>) : <li>Nenhum campo</li>}</ul></div>
      <div><strong>Protegido ou pendente</strong><ul>{result.covered.length ? result.covered.map(field => <li key={field}>{field}</li>) : <li>Nenhum campo</li>}</ul></div>
    </div>
    <p className="ti6-sources">Fonte: {scenario.sources.map(([title, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{title}</a>)}</p>
    {checked && !result.fulfills && <button type="button" className="qb-btn qb-btn--secondary" onClick={onRetry}>Ajustar e testar novamente</button>}
  </section>;
}

function Ti6Experiment({ topic, rotationKey }) {
  const key = 'qbasc:nexo:ti6:last-tested:' + rotationKey;
  const [position, setPosition] = React.useState(0);
  const [mode, setMode] = React.useState('explore');
  const [dial, setDial] = React.useState(0);
  const [checked, setChecked] = React.useState(false);
  const title = React.useRef(null);
  const setting = React.useRef(null);
  const correction = React.useRef(null);
  const moved = React.useRef(false);
  const scenario = topic.cases[position];
  const selected = scenario.options[dial - 1];
  const result = mode === 'explore' || checked ? inspectTi6(scenario, selected?.id) : null;
  React.useEffect(() => {
    try {
      const saved = globalThis.sessionStorage.getItem(key);
      const previous = Number(saved);
      if (saved !== null && Number.isInteger(previous) && previous >= 0 && previous < topic.cases.length) {
        setPosition((previous + 1) % topic.cases.length);
      }
    } catch { /* Default when session storage is unavailable. */ }
  }, [key, topic.cases.length]);
  React.useEffect(() => {
    if (checked) correction.current?.focus();
  }, [checked]);

  React.useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [position]);

  const reset = () => { setDial(0); setChecked(false); };
  const turnDial = next => { setDial(next); setChecked(false); };
  const nextCase = () => {
    moved.current = true;
    setPosition(index => (index + 1) % topic.cases.length);
    reset();
  };
  const onRetry = () => {
    setChecked(false);
    globalThis.requestAnimationFrame(() => setting.current?.focus());
  };

  const submit = event => {
    event.preventDefault();
    if (!selected || mode !== 'train') return;
    if (inspectTi6(scenario, selected.id)?.fulfills) {
      try { globalThis.sessionStorage.setItem(key, String(position)); } catch { /* Rotation is nonessential. */ }
    }
    setChecked(true);
  };

  return <section className="ti6-lab" aria-label={'Bancada digital · ' + topic.title}>
    <header className="ti6-header">
      <div><p>TI 6 / ÉTICA E RESPONSABILIDADE DIGITAL</p><h4 tabIndex={-1} ref={title}>{scenario.title}</h4></div>
      <button type="button" className="qb-btn qb-btn--secondary" onClick={nextCase}>Outro cenário</button>
    </header>
    <p>{scenario.brief}</p>
    <NexoModePicker value={mode} onChange={next => { if (next !== mode) { reset(); setMode(next); } }} />
    <div className="ti6-experiment">
      <form className="ti6-control" onSubmit={submit}>
        <p><strong>{mode === 'train' ? 'Seu objetivo:' : 'Como usar:'}</strong> {mode === 'train' ? scenario.target : 'Mude a configuração e veja o que muda no arquivo e na saída.'}</p>
        <fieldset className="ti6-dial">
          <legend>{scenario.control}</legend>
          <div>
            <button type="button" className="qb-btn qb-btn--secondary" aria-label="Posição anterior"
              disabled={dial === 0} onClick={() => turnDial(dial - 1)}>−</button>
            <input type="range" min="0" max={scenario.options.length} step="1" ref={setting} value={dial}
              aria-label={scenario.control} aria-valuetext={selected?.setting ?? 'Em repouso'}
              onChange={event => turnDial(Number(event.target.value))} />
            <button type="button" className="qb-btn qb-btn--secondary" aria-label="Próxima posição"
              disabled={dial === scenario.options.length} onClick={() => turnDial(dial + 1)}>+</button>
          </div>
          <output aria-hidden="true"><strong>{dial} / {scenario.options.length}</strong> {selected?.setting ?? 'Em repouso. Mova o seletor para começar.'}</output>
        </fieldset>
        {mode === 'train' && !checked && <button type="submit" className="qb-btn qb-btn--primary" disabled={!selected}>Testar configuração</button>}
      </form>
      <InspectionDesk result={result} />
      {result ? <InspectionResult result={result} scenario={scenario} checked={checked} focusRef={correction} onRetry={onRetry} />
        : <p className="ti6-idle">{mode === 'train' ? 'A saída e a explicação só aparecem depois de testar.' : 'O arquivo está na entrada. Escolha uma configuração para acionar o leitor.'}</p>}
    </div>
  </section>;
}

export default function NexoTi6Bench({ nodeId, revision, reference, rotationKey }) {
  const [classic, setClassic] = React.useState(false);
  const topic = getTi6Topic(nodeId);
  const classicView = <NexoRotatingRevision revision={revision} reference={reference} rotationKey={rotationKey} />;
  if (!topic) return classicView;
  return <>
    {classic ? classicView : <Ti6Experiment topic={topic} rotationKey={rotationKey} />}
    <div className="ti6-switch"><button type="button" className="qb-btn qb-btn--secondary" onClick={() => setClassic(value => !value)}>
      {classic ? 'Voltar à bancada digital' : 'Ver treino anterior'}
    </button></div>
  </>;
}
