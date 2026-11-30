import React from 'react';
import NexoRotatingRevision from './NexoRotatingRevision';
import {
  TI52_ACTIVITIES, PARCELS, PROBE, LABELS, ROUTE_NAMES, labeledPrediction, unlabeledGroups, routeSignals, evaluateRoutes,
} from '@/lib/nexo/ti52-workbench';
import './nexo-ti52-workbench.css';

function Rail({ children, label }) {
  return <svg className="nexo-ti52-rail" viewBox="0 0 340 175" role="img" aria-label={label}>
    <rect x="9" y="11" width="322" height="143" rx="12" className="ti52-metal" />
    <path d="M9 145h322l-9 16H18z" className="ti52-depth" />
    <rect x="24" y="23" width="292" height="115" rx="8" className="ti52-window" />
    <path d="M31 27h278M32 133h275" className="ti52-shine" />
    {[17, 323].flatMap(x => [19, 147].map(y => <g key={x + ':' + y}>
      <circle cx={x} cy={y} r="3.5" className="ti52-depth" /><path d={'M' + (x - 2) + ' ' + y + 'h4'} className="ti52-shine" />
    </g>))}
    {Array.from({ length: 25 }, (_, i) => <path key={i} d={'M' + (38 + i * 11) + ' 143v' + (i % 4 ? 3 : 6)} className="ti52-shine" />)}
    {children}
  </svg>;
}

function Chip({ x, y, id, tone, probe = false }) {
  return <g className={'ti52-chip ' + (tone || '')}>
    <rect x={x - 10} y={y - 8} width="22" height="21" rx="4" className="ti52-depth" />
    <rect x={x - 11} y={y - 11} width="22" height="21" rx="4" className="ti52-chip-face" />
    <path d={'M' + (x - 7) + ' ' + (y - 7) + 'h14'} className="ti52-shine" />
    <text x={x} y={y + 4} textAnchor="middle">{id}</text>
    {probe && <path d={'M' + (x - 10) + ' ' + (y + 15) + 'h20'} className="ti52-pointer" />}
  </g>;
}

function LiftButton({ active, onClick, disabled, children }) {
  return <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" aria-pressed={active}
    disabled={disabled} onClick={onClick}>{children}</button>;
}

function LabeledBench({ kitchen }) {
  const [output, setOutput] = React.useState('class');
  const [marked, setMarked] = React.useState(true);
  const [probeX, setProbeX] = React.useState(4);
  const [prediction, setPrediction] = React.useState(null);
  const [run, setRun] = React.useState(false);
  const rows = marked ? PARCELS : PARCELS.filter(row => row.id !== 'C');
  const result = labeledPrediction(rows, { ...PROBE, x: probeX }, output);
  const pos = value => 45 + value * 25;
  const reset = () => { setRun(false); setPrediction(null); };
  const switchOutput = value => { setOutput(value); reset(); };
  const settings = output === 'class' ? LABELS : null;

  return <>
    <p>{kitchen ? 'As fichas são ingredientes. Cada exemplo traz uma categoria ou uma medida conhecida.' : 'Cada peça de treino traz uma categoria ou um valor conhecido. Faça uma previsão para a peça P e depois passe-a pelo leitor.'}</p>
    <div className="ti52-controls" role="group" aria-label="Tipo de saída">
      <LiftButton active={output === 'class'} onClick={() => switchOutput('class')}>Categoria</LiftButton>
      <LiftButton active={output === 'number'} onClick={() => switchOutput('number')}>Valor numérico</LiftButton>
    </div>
    <Rail label={PARCELS.map(row => row.id + ': ' + (row.id === 'C' && !marked ? 'sem alvo' :
      (output === 'class' ? LABELS[row.label] : row.value + ' unidades'))).join('; ') + '. Peça P na posição ' + probeX}>
      <path d="M41 73h255M41 75h255" className="ti52-shine" />
      {PARCELS.map(row => <g key={row.id}>
        <Chip x={pos(row.x)} y={57} id={row.id} tone={row.id === 'C' && !marked ? '' : output === 'class' ? row.label : 'blue'} />
        <text x={pos(row.x)} y="37" textAnchor="middle">{row.id === 'C' && !marked ? '—' : output === 'class' ? (row.label === 'blue' ? 'Az' : 'Âm') : row.value}</text>
      </g>)}
      <Chip x={pos(probeX)} y={100} id="P" tone={run && output === 'class' ? result?.output : ''} probe />
      {run && result?.evidence.map(id => <path key={id} d={'M' + pos(PARCELS.find(row => row.id === id).x) + ' 76 L' + pos(probeX) + ' 86'}
        className="ti52-pointer ti52-link" />)}
    </Rail>
    <div className="ti52-controls">
      <span>Posição da peça P</span>
      <input type="range" aria-label="Posição da peça P" min="2" max="8" step="1" value={probeX}
        onChange={event => { setProbeX(Number(event.target.value)); reset(); }} />
      <output>{probeX}</output>
      <LiftButton active={!marked} onClick={() => { setMarked(value => !value); reset(); }}>
        {marked ? 'Retirar alvo da peça C' : 'Repor alvo da peça C'}
      </LiftButton>
    </div>
    {output === 'class' ? <div className="ti52-controls" role="group" aria-label="Bandeja prevista">
      {Object.entries(settings).map(([id, label]) => <LiftButton key={id} active={prediction === id}
        onClick={() => { setPrediction(id); setRun(false); }}>{label}</LiftButton>)}
    </div> : <label className="ti52-number">Minha previsão (unidades)
      <input type="number" min="0" inputMode="numeric" value={prediction ?? ''} onChange={event => {
        setPrediction(event.target.value === '' ? null : Number(event.target.value)); setRun(false);
      }} />
    </label>}
    <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" disabled={prediction === null} onClick={() => setRun(true)}>Passar P pelo leitor</button>
    {run && result && <p className="ti52-readout" role="status">
      <strong>{prediction === result.output ? 'A previsão bateu.' : 'A previsão foi diferente.'}</strong>{' '}
      {output === 'class'
        ? 'O leitor enviou P para: ' + LABELS[result.output] + '. Copiou o alvo do exemplo mais próximo (' + result.evidence[0] + ').'
        : 'O leitor estimou ' + result.output + ' unidades a partir dos valores conhecidos em ' + result.evidence.join(' e ') + '.'}
      {' '}Sem alvo, C fica fora do ajuste. O treinamento com alvos conhecidos pode produzir uma classe ou um número.
    </p>}
  </>;
}

const groupTones = ['blue', 'amber', 'green', 'purple', ''];
function GroupBench({ projection, kitchen }) {
  const [axes, setAxes] = React.useState(['x', 'y']);
  const [reach, setReach] = React.useState(2);
  const [ran, setRan] = React.useState(false);
  const [marked, setMarked] = React.useState(null);
  const groups = unlabeledGroups(PARCELS, axes, reach);
  const outliers = groups.filter(group => group.length === 1).flat();
  const groupFor = id => groups.findIndex(group => group.includes(id));
  const reset = () => { setRan(false); setMarked(null); };
  const posX = row => 46 + row.x * 24;
  const posY = row => axes.includes('y') ? 124 - row.y * 10 : 80;

  return <>
    <p>{kitchen ? 'As fichas são ingredientes sem categoria fornecida. Experimente agrupá-las pela semelhança.' :
      'As peças trazem medidas, mas nenhuma etiqueta de classe. Antes de agrupar, aponte a peça que você espera ver isolada (ou indique nenhuma).'}</p>
    <Rail label={PARCELS.map(row => row.id + ': largura ' + row.x + (axes.includes('y') ? ', altura ' + row.y : '')).join('; ') +
      (ran ? '. Grupos: ' + groups.map(group => group.join(' + ')).join('; ') : '. Grupos ainda não exibidos.')}>
      <path d="M33 113H304M33 93H304M33 73H304M33 53H304" className="ti52-grid" />
      {ran && groups.flatMap(group => group.slice(1).map((id, i) => {
        const a = PARCELS.find(row => row.id === group[i]);
        const b = PARCELS.find(row => row.id === id);
        return <path key={id} d={'M' + posX(a) + ' ' + posY(a) + 'L' + posX(b) + ' ' + posY(b)}
          className="ti52-pointer ti52-link" />;
      }))}
      {PARCELS.map(row => <Chip key={row.id} x={posX(row)} y={posY(row)} id={row.id}
        tone={ran ? groupTones[groupFor(row.id)] : ''} probe={marked === row.id} />)}
    </Rail>
    <div className="ti52-controls">
      <LiftButton active={axes.includes('y')} onClick={() => { setAxes(axes.includes('y') ? ['x'] : ['x', 'y']); reset(); }}>
        {axes.includes('y') ? 'Olhar só a largura' : 'Repor altura'}
      </LiftButton>
      <label>Distância para ligar peças
        <input type="range" min="2" max="5" step="1" value={reach}
          onChange={event => { setReach(Number(event.target.value)); reset(); }} />
      </label>
      <output>{reach}</output>
    </div>
    <div className="ti52-controls" role="group" aria-label="Peça que deve ficar isolada">
      {[...PARCELS.map(row => row.id), 'Nenhuma'].map(id => <LiftButton key={id} active={marked === id} onClick={() => {
        setMarked(id); setRan(false);
      }}>{id}</LiftButton>)}
    </div>
    <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" disabled={!marked} onClick={() => setRan(true)}>Agrupar pelas medidas</button>
    {ran && <p className="ti52-readout" role="status">
      <strong>{(marked === 'Nenhuma' ? !outliers.length : outliers.includes(marked)) ? 'A previsão bateu.' : 'A previsão foi diferente.'}</strong>{' '}
      Grupos: {groups.map(group => group.join(' + ')).join(' · ')}. {outliers.length ? 'Peças isoladas: ' + outliers.join(', ') + '.' : 'Nenhuma peça isolada.'}
      {' '}A estrutura veio da semelhança entre as peças, não de uma resposta conhecida.
      {projection && ' Ao retirar a altura, você observa uma projeção simples de duas medidas para uma; a distância e os grupos podem mudar. Um ponto isolado é candidato a anomalia, não prova de erro. No pré-treino de linguagem, os próprios textos fornecem regularidades; prever tokens do próprio texto é autossupervisão, sem etiquetas humanas, não agrupamento.'}
    </p>}
  </>;
}

const sign = value => value > 0 ? '+' + value : String(value);
function RewardBench({ robot, kitchen }) {
  const [route, setRoute] = React.useState(null);
  const [step, setStep] = React.useState(0);
  const [safer, setSafer] = React.useState(false);
  const [trials, setTrials] = React.useState({});
  const [verdict, setVerdict] = React.useState(null);
  const config = { robot, safer };
  const signals = routeSignals(route, config);
  const total = signals.slice(0, step).reduce((a, b) => a + b, 0);
  const { preferred } = evaluateRoutes(config);
  const names = kitchen ? { shortcut: 'Preparo rápido', ramp: 'Preparo cuidadoso' } : ROUTE_NAMES;
  const reset = () => { setRoute(null); setStep(0); setTrials({}); setVerdict(null); };
  const advance = () => {
    const next = step + 1;
    setStep(next);
    if (next === 2) setTrials(previous => ({ ...previous, [route]: total + signals[step] }));
  };
  const start = value => { setRoute(value); setStep(0); setVerdict(null); };
  const cy = route === 'shortcut' ? 59 : 104;
  return <>
    <p>{kitchen ? 'Na cozinha, a reação dos clientes só chega após servir. Faça dois preparos e volte à rota que deu mais retorno.' :
      'Envie o robô pelos dois caminhos e observe os pontos de cada etapa. Em seguida, programe a rota que ele deverá repetir, pensando no saldo final.'}</p>
    <Rail label={'Duas trajetórias. ' + (route ? names[route] + ', etapa ' + step + ', saldo ' + sign(total) : 'Robô na partida.')}>
      <path d="M53 83L93 59H287M53 83L93 104H287" className="ti52-track" />
      <path d="M53 83L93 59H287M53 83L93 104H287" className="ti52-track-center" />
      <rect x="290" y="39" width="16" height="86" rx="4" className="ti52-metal" />
      <Chip x={step === 0 ? 52 : step === 1 ? 142 : 267} y={step === 0 ? 82 : cy} id="R" tone="blue" />
      <text x="137" y="38" textAnchor="middle">{names.shortcut}</text>
      <text x="135" y="123" textAnchor="middle">{names.ramp}</text>
    </Rail>
    <div className="ti52-controls" role="group" aria-label="Caminhos para testar">
      {Object.entries(names).map(([id, label]) => <LiftButton key={id} active={route === id} onClick={() => start(id)}>{'Testar ' + label}</LiftButton>)}
      <LiftButton active={safer} onClick={() => { setSafer(!safer); reset(); }}>
        {safer ? 'Restaurar perda ao fim do primeiro caminho' : 'Trocar a perda final por bônus'}
      </LiftButton>
    </div>
    <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" onClick={advance} disabled={!route || step >= 2}>Avançar uma etapa</button>
    <p className="ti52-readout" role="status">{step > 0 ? 'Etapa ' + step + ': ' + sign(signals[step - 1]) + ' · Saldo ' + sign(total) : 'Partida · saldo 0'}
      {Object.keys(trials).length > 0 && ' · Testes completos: ' + Object.entries(trials).map(([id, points]) => names[id] + ' ' + sign(points)).join('; ')}
    </p>
    {Object.keys(trials).length === 2 && <div className="ti52-controls" role="group" aria-label="Programar a política">
      {Object.entries(names).map(([id, label]) => <LiftButton key={id} active={verdict === id} onClick={() => setVerdict(id)}>{'Programar ' + label}</LiftButton>)}
    </div>}
    {verdict && <p className="ti52-readout" role="status">
      <strong>{!preferred ? 'As duas têm o mesmo retorno.' : preferred === verdict ? 'Essa rota maximiza o saldo.' : 'A outra rota acumula mais pontos.'}</strong>{' '}
      Neste exemplo curto, a política leva em conta a soma ao longo da trajetória; o melhor primeiro passo isolado pode enganar. O sinal chega depois das ações, como recompensa ou perda, não como alvo conhecido.
      {robot && ' O mesmo princípio aparece quando um controlador recebe sinais do ambiente ou quando preferências viram recompensas para orientar o ajuste de um modelo.'}
    </p>}
  </>;
}

const MODES = { labeled: 'Alvos conhecidos', groups: 'Medidas sem etiquetas', reward: 'Recompensas da trajetória' };
const BENCHES = { labeled: LabeledBench, groups: GroupBench, reward: RewardBench };
function Workbench({ activity, reference }) {
  const [mode, setMode] = React.useState(activity.mode === 'compare' ? 'labeled' : activity.mode);
  const Experiment = BENCHES[mode];
  return <section className="nexo-ti52-workbench" aria-label="Bancada de aprendizado">
    <header><span>TI 5.2 · Laboratório</span><h4>{activity.title}</h4></header>
    {activity.mode === 'compare' && <>
      <p>Troque o sinal disponível e observe o que a bancada consegue aprender. Em cada modo, a informação chega de uma forma diferente.</p>
      <div className="ti52-controls" role="group" aria-label="Mudar o sinal de aprendizado">
        {Object.entries(MODES).map(([id, label]) => <LiftButton key={id} active={mode === id} onClick={() => setMode(id)}>{label}</LiftButton>)}
      </div>
    </>}
    <Experiment key={mode} projection={activity.projection} robot={activity.robot} kitchen={activity.kitchen} />
    {reference && <details className="ti52-source"><summary>Fonte do tópico</summary><p>{reference}</p></details>}
  </section>;
}

export default function NexoTi52Visual({ nodeId, revision, reference, rotationKey }) {
  const [legacy, setLegacy] = React.useState(false);
  const activity = Object.hasOwn(TI52_ACTIVITIES, nodeId) ? TI52_ACTIVITIES[nodeId] : null;
  return <div className="nexo-ti52-area">
    {activity && <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={() => setLegacy(current => !current)}>
      {legacy ? 'Voltar à bancada' : 'Ver treino anterior'}
    </button>}
    {activity && !legacy ? <Workbench activity={activity} reference={reference} /> :
      <NexoRotatingRevision revision={revision} reference={reference} rotationKey={rotationKey} />}
  </div>;
}
