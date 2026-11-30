import React from 'react';
import NexoRotatingRevision from './NexoRotatingRevision';
import NexoModePicker from './NexoModePicker';
import { TI52_OBJECTIVES, ti52ChangedMembers, ti52WorkedModel } from '@/lib/nexo/ti52-worked-examples';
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

function Comparison({ before, after, summary, model = false }) {
  return <div className="ti52-comparison" {...(model ? {} : { role: 'status', 'aria-label': 'Efeito nesta bancada' })}>
    <dl>
      {[['Antes', before], ['Depois', after]].map(([label, state]) => <div key={label}>
        <dt>{label} <span>{state.caption}</span></dt>
        <dd><strong>{state.value}</strong><span>{state.evidence}</span></dd>
      </div>)}
    </dl>
    {summary && <p>{summary}</p>}
  </div>;
}

function WorkedModel({ mechanic, output }) {
  const [demonstrated, setDemonstrated] = React.useState(false);
  const example = ti52WorkedModel(mechanic, output);
  return <details open className="ti52-model" data-ti52-model>
    <summary>Exemplo resolvido</summary>
    <div>
      <h5>{example.title}</h5>
      <p>{example.scenario}</p>
      <p>{example.action}</p>
      <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={() => setDemonstrated(next => !next)}>
        {demonstrated ? 'Repor configuração do modelo' : example.control}
      </button>
      <p className="ti52-model-signal" role="status">{demonstrated ? 'Modelo após a mudança · ' + example.after.value : 'Modelo antes da mudança · ' + example.before.value}</p>
      <Comparison before={example.before} after={example.after} summary={example.why} model />
    </div>
  </details>;
}

function useJudgment() {
  const [attempts, setAttempts] = React.useState({});
  const [visible, setVisible] = React.useState(false);
  return {
    visible,
    clear: () => setVisible(false),
    record: (key, correct) => {
      setAttempts(previous => ({
        ...previous,
        [key]: { first: previous[key]?.first ?? correct, times: (previous[key]?.times ?? 0) + 1 },
      }));
      setVisible(true);
    },
    history: key => attempts[key],
  };
}

function Attempt({ history, correct, evidence }) {
  if (!history) return null;
  return <p className="ti52-readout">
    <strong>{correct ? 'A previsão bateu.' : 'A previsão foi diferente.'}</strong> {evidence}{' '}
    <small>{history.times > 1 ? 'Nova tentativa. ' : ''}
      Primeira tentativa neste cenário · {history.first ? 'correta' : 'a rever'}. Registro desta sessão.</small>
  </p>;
}

function LabeledBench({ kitchen, exploring }) {
  const [config, setConfig] = React.useState({ output: 'class', marked: true, probeX: 4 });
  const [previous, setPrevious] = React.useState(config);
  const [prediction, setPrediction] = React.useState(null);
  const [selectedEvidence, setSelectedEvidence] = React.useState([]);
  const judgment = useJudgment();
  const { output, marked, probeX } = config;
  const predict = state => labeledPrediction(state.marked ? PARCELS : PARCELS.filter(row => row.id !== 'C'),
    { ...PROBE, x: state.probeX }, state.output);
  const result = predict(config);
  const before = predict(previous);
  const shown = exploring || judgment.visible;
  const key = JSON.stringify(config);
  const correct = prediction === result.output && result.evidence.every(id => selectedEvidence.includes(id));
  const clearAnswer = () => { setPrediction(null); setSelectedEvidence([]); judgment.clear(); };
  const update = values => { setPrevious(config); setConfig({ ...config, ...values }); clearAnswer(); };
  const format = (value, kind) => kind === 'class' ? LABELS[value] : value + ' unidades';
  const compareSide = (value, state) => ({
    caption: (state.marked ? 'C com alvo' : 'C sem alvo') + ' · P em ' + state.probeX,
    value: format(value.output, state.output),
    evidence: 'Exemplos usados: ' + value.evidence.join(' e '),
  });
  const sameOutput = format(result.output, output) === format(before.output, previous.output);
  const sameEvidence = result.evidence.join(',') === before.evidence.join(',');
  const explanation = (sameOutput ? 'A saída ficou igual. ' : 'A saída mudou. ') +
    (sameEvidence ? 'Os exemplos usados continuam os mesmos.' : 'A evidência mudou com os alvos disponíveis e a posição de P.');
  const pos = value => 45 + value * 25;

  return <>
    <WorkedModel key={output} mechanic="labeled" output={output} />
    <p>{kitchen ? 'As fichas representam ingredientes com uma medida ou categoria conhecida.' : 'As peças de treino trazem uma categoria ou um valor conhecido.'}</p>
    <div className="ti52-controls" role="group" aria-label="Tipo de saída">
      <LiftButton active={output === 'class'} onClick={() => update({ output: 'class' })}>Categoria</LiftButton>
      <LiftButton active={output === 'number'} onClick={() => update({ output: 'number' })}>Valor numérico</LiftButton>
    </div>
    <div className="ti52-controls">
      <label>Posição da peça P <input type="range" min="2" max="8" step="1" value={probeX}
        onChange={event => update({ probeX: Number(event.target.value) })} /></label>
      <output>{probeX}</output>
      <LiftButton active={!marked} onClick={() => update({ marked: !marked })}>
        {marked ? 'Retirar alvo da peça C' : 'Repor alvo da peça C'}
      </LiftButton>
    </div>
    <p className="ti52-data">Peças conhecidas · {PARCELS.map(row => row.id + ' em ' + row.x + ' (' +
      (row.id === 'C' && !marked ? 'sem alvo' : output === 'class' ? LABELS[row.label] : row.value + ' unidades') + ')').join(' · ')}</p>
    {!exploring && <div className="ti52-response">
      <p><strong>Seu objetivo</strong> Preveja a saída para P e indique {output === 'class' ? 'qual exemplo ensina essa classe.' : 'quais dois exemplos sustentam o cálculo.'}</p>
      {output === 'class' ? <div className="ti52-controls" role="group" aria-label="Bandeja prevista">
        {Object.entries(LABELS).map(([id, label]) => <LiftButton key={id} active={prediction === id}
          onClick={() => { setPrediction(id); judgment.clear(); }}>{label}</LiftButton>)}
      </div> : <label className="ti52-number">Minha previsão (unidades)
        <input type="number" min="0" inputMode="numeric" value={prediction ?? ''} onChange={event => {
          setPrediction(event.target.value === '' ? null : Number(event.target.value)); judgment.clear();
        }} />
      </label>}
      <div className="ti52-controls" role="group" aria-label="Exemplos que sustentam a previsão">
        {PARCELS.map(row => <LiftButton key={row.id} active={selectedEvidence.includes(row.id)} onClick={() => {
          setSelectedEvidence(old => old.includes(row.id) ? old.filter(id => id !== row.id)
            : output === 'class' ? [row.id] : [...old.slice(-1), row.id]);
          judgment.clear();
        }}>{row.id}</LiftButton>)}
      </div>
      <button type="button" className="qb-btn qb-btn--primary qb-btn--sm"
        disabled={judgment.visible || prediction === null || selectedEvidence.length !== result.evidence.length}
        onClick={() => judgment.record(key, correct)}>Passar P pelo leitor</button>
    </div>}
    {shown && <Comparison before={compareSide(before, previous)} after={compareSide(result, config)} summary={explanation} />}
    {!exploring && judgment.visible && <Attempt history={judgment.history(key)} correct={correct}
      evidence={(output === 'class' ? 'P tem a classe do vizinho rotulado mais próximo.' : 'A estimativa usa os valores conhecidos dos vizinhos que a sustentam.') + ' Confira acima a saída e os exemplos usados.'} />}
    <Rail label={PARCELS.map(row => row.id + ': ' + (row.id === 'C' && !marked ? 'sem alvo' :
      (output === 'class' ? LABELS[row.label] : row.value + ' unidades'))).join('; ') + '. Peça P na posição ' + probeX}>
      <path d="M41 73h255M41 75h255" className="ti52-shine" />
      {PARCELS.map(row => <g key={row.id}>
        <Chip x={pos(row.x)} y={57} id={row.id} tone={row.id === 'C' && !marked ? '' : output === 'class' ? row.label : 'blue'} />
        <text x={pos(row.x)} y="37" textAnchor="middle">{row.id === 'C' && !marked ? '—' : output === 'class' ? (row.label === 'blue' ? 'Az' : 'Âm') : row.value}</text>
      </g>)}
      <Chip x={pos(probeX)} y={100} id="P" tone={shown && output === 'class' ? result.output : ''} probe />
      {shown && result.evidence.map(id => <path key={id} d={'M' + pos(PARCELS.find(row => row.id === id).x) + ' 76 L' + pos(probeX) + ' 86'}
        className="ti52-pointer ti52-link" />)}
    </Rail>
  </>;
}

const projectionRows = [{ id: 'A', x: 1, y: 2 }, { id: 'B', x: 3, y: 8 }, { id: 'C', x: 7, y: 8 }];

function ProjectionDecision() {
  const [pair, setPair] = React.useState(null);
  const [measure, setMeasure] = React.useState(null);
  const judgment = useJudgment();
  const before = unlabeledGroups(projectionRows, ['x', 'y'], 2);
  const after = unlabeledGroups(projectionRows, ['x'], 2);
  const pairAfter = after.some(group => group.includes('A') && group.includes('B'));
  const correct = pair === pairAfter && measure === 'largura';
  const describe = (caption, groups, evidence) => ({ caption, value: groups.map(group => group.join(' + ')).join(' · '), evidence });
  return <div className="ti52-response">
    <p><strong>Seu objetivo</strong> Preveja o que acontece com A e B ao tirar a altura. A distância máxima para ligar peças é 2, incluindo o próprio limite.</p>
    <p className="ti52-data">Largura e altura · A (1, 2) · B (3, 8) · C (7, 8)</p>
    <div className="ti52-controls" role="group" aria-label="Previsão para A e B">
      <LiftButton active={pair === true} onClick={() => { setPair(true); judgment.clear(); }}>A e B se ligam</LiftButton>
      <LiftButton active={pair === false} onClick={() => { setPair(false); judgment.clear(); }}>A e B seguem separados</LiftButton>
    </div>
    <div className="ti52-controls" role="group" aria-label="Medida que explica a decisão">
      <LiftButton active={measure === 'largura'} onClick={() => { setMeasure('largura'); judgment.clear(); }}>Larguras de A e B diferem por 2</LiftButton>
      <LiftButton active={measure === 'altura'} onClick={() => { setMeasure('altura'); judgment.clear(); }}>Alturas de A e B diferem por 6</LiftButton>
    </div>
    <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" disabled={judgment.visible || pair === null || !measure}
      onClick={() => judgment.record('projection', correct)}>Conferir previsão de A e B</button>
    {judgment.visible && <>
      <Comparison before={describe('Largura e altura', before, 'A diferença em altura mantém A e B separados.')}
        after={describe('Só largura', after, 'A e B distam 2. C fica a 4 de B.')}
        summary="A e B passam a formar um grupo. C continua isolada." />
      <Attempt history={judgment.history('projection')} correct={correct}
        evidence="Ao usar só a largura, a diferença entre A e B chega exatamente ao limite inclusivo de 2. A diferença de altura explica a separação anterior." />
    </>}
  </div>;
}

const groupTones = ['blue', 'amber', 'green', 'purple', ''];
function GroupBench({ projection, kitchen, exploring }) {
  const [config, setConfig] = React.useState({ axes: ['x', 'y'], reach: 2 });
  const [previous, setPrevious] = React.useState(config);
  const [marked, setMarked] = React.useState(null);
  const [predictedCount, setPredictedCount] = React.useState('');
  const judgment = useJudgment();
  const { axes, reach } = config;
  const obtainGroups = state => unlabeledGroups(PARCELS, state.axes, state.reach);
  const groups = obtainGroups(config);
  const before = obtainGroups(previous);
  const isolated = items => items.filter(group => group.length === 1).flat();
  const outliers = isolated(groups);
  const changed = ti52ChangedMembers(before, groups);
  const shown = exploring || judgment.visible;
  const key = JSON.stringify(config);
  const correct = (marked === 'Nenhuma' ? !outliers.length : outliers.includes(marked)) && Number(predictedCount) === groups.length;
  const groupFor = id => groups.findIndex(group => group.includes(id));
  const update = values => {
    setPrevious(config); setConfig({ ...config, ...values }); setMarked(null); setPredictedCount(''); judgment.clear();
  };
  const describe = (items, state) => ({
    caption: (state.axes.length > 1 ? 'Largura e altura' : 'Só largura') + ' · distância ' + state.reach,
    value: items.map(group => group.join(' + ')).join(' · '),
    evidence: isolated(items).length ? 'Isoladas: ' + isolated(items).join(', ') : 'Nenhuma peça isolada',
  });
  const posX = row => 46 + row.x * 24;
  const posY = row => axes.includes('y') ? 124 - row.y * 10 : 80;

  return <>
    <WorkedModel mechanic="groups" />
    {projection && <div hidden={exploring}><ProjectionDecision /></div>}
    <div hidden={projection && !exploring}>
    <p>{kitchen ? 'Imagine ingredientes com medidas conhecidas e sem classes fornecidas.' : 'As peças trazem medidas, mas nenhuma etiqueta de classe.'}</p>
    <div className="ti52-controls">
      <LiftButton active={axes.includes('y')} onClick={() => update({ axes: axes.includes('y') ? ['x'] : ['x', 'y'] })}>
        {axes.includes('y') ? 'Olhar só a largura' : 'Repor altura'}
      </LiftButton>
      <label>Distância para ligar peças <input type="range" min="2" max="5" step="1" value={reach}
        onChange={event => update({ reach: Number(event.target.value) })} /></label>
      <output>{reach}</output>
    </div>
    <p className="ti52-data">Medidas · {PARCELS.map(row => row.id + ' (' + row.x + (axes.length > 1 ? ', ' + row.y : '') + ')').join(' · ')}</p>
    {!exploring && <div className="ti52-response">
      <p><strong>Seu objetivo</strong> Preveja quantos grupos aparecem e qual peça fica isolada pelas medidas atuais.</p>
      <div className="ti52-controls" role="group" aria-label="Peça que deve ficar isolada">
        {[...PARCELS.map(row => row.id), 'Nenhuma'].map(id => <LiftButton key={id} active={marked === id}
          onClick={() => { setMarked(id); judgment.clear(); }}>{id}</LiftButton>)}
      </div>
      <label className="ti52-number">Quantidade prevista de grupos
        <input type="number" min="1" max={PARCELS.length} inputMode="numeric" value={predictedCount}
          onChange={event => { setPredictedCount(event.target.value); judgment.clear(); }} />
      </label>
      <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" disabled={judgment.visible || !marked || !predictedCount}
        onClick={() => judgment.record(key, correct)}>Agrupar pelas medidas</button>
    </div>}
    {shown && <Comparison before={describe(before, previous)} after={describe(groups, config)}
      summary={changed.length ? 'Mudaram de grupo: ' + changed.join(', ') + '. Compare as ligações entre as peças.'
        : 'Os grupos ficaram iguais. Esta alteração não mudou quais peças estão ligadas.'} />}
    {!exploring && judgment.visible && <Attempt history={judgment.history(key)} correct={correct}
      evidence={'O resultado tem ' + groups.length + (groups.length === 1 ? ' grupo. ' : ' grupos. ') +
        'Só as medidas selecionadas e a distância definem os vínculos; nenhuma classe é fornecida.'} />}
    <Rail label={PARCELS.map(row => row.id + ': largura ' + row.x + (axes.includes('y') ? ', altura ' + row.y : '')).join('; ') +
      (shown ? '. Grupos: ' + groups.map(group => group.join(' + ')).join('; ') : '. Grupos ainda não exibidos.')}>
      <path d="M33 113H304M33 93H304M33 73H304M33 53H304" className="ti52-grid" />
      {shown && groups.flatMap(group => group.slice(1).map((id, i) => {
        const a = PARCELS.find(row => row.id === group[i]);
        const b = PARCELS.find(row => row.id === id);
        return <path key={id} d={'M' + posX(a) + ' ' + posY(a) + 'L' + posX(b) + ' ' + posY(b)} className="ti52-pointer ti52-link" />;
      }))}
      {PARCELS.map(row => <Chip key={row.id} x={posX(row)} y={posY(row)} id={row.id}
        tone={shown ? groupTones[groupFor(row.id)] : ''} probe={marked === row.id || (shown && changed.includes(row.id))} />)}
    </Rail>
    </div>
    {projection && <p>Retirar a altura é uma projeção simples. No pré-treino de linguagem, prever tokens do próprio texto é autossupervisão, uma tarefa diferente de agrupar.</p>}
  </>;
}

const sign = value => value > 0 ? '+' + value : String(value);
function RewardBench({ robot, kitchen, exploring }) {
  const [route, setRoute] = React.useState(null);
  const [step, setStep] = React.useState(0);
  const [safer, setSafer] = React.useState(false);
  const [previous, setPrevious] = React.useState(false);
  const [trials, setTrials] = React.useState({});
  const [verdict, setVerdict] = React.useState(null);
  const [forecast, setForecast] = React.useState('');
  const judgment = useJudgment();
  const config = { robot, safer };
  const signals = routeSignals(route, config);
  const tested = step === 2;
  const current = evaluateRoutes(config);
  const earlier = evaluateRoutes({ robot, safer: previous });
  const names = kitchen ? { shortcut: 'Preparo rápido', ramp: 'Preparo cuidadoso' } : ROUTE_NAMES;
  const clear = () => { setForecast(''); setVerdict(null); judgment.clear(); };
  const start = value => { setRoute(value); setStep(0); };
  const advance = () => {
    setStep(step + 1);
    if (step === 1) setTrials(old => ({ ...old, [route]: signals }));
  };
  const compareSide = (result, bonus) => ({
    caption: bonus ? 'Com bônus final' : 'Com perda final',
    value: result.preferred ? names[result.preferred] + ' tem maior saldo' : 'Mesmo saldo',
    evidence: names.shortcut + ' ' + sign(result.sums.shortcut) + ' · ' + names.ramp + ' ' + sign(result.sums.ramp),
  });
  const delta = earlier.preferred === current.preferred
    ? 'A rota indicada ficou igual. Compare os saldos; a decisão depende da diferença entre as duas.'
    : 'A rota indicada mudou. A recompensa final do primeiro caminho mudou; os pontos do outro caminho ficaram iguais.';
  const correct = verdict && (!current.preferred || verdict === current.preferred) && Number(forecast) === current.sums[verdict];
  const shown = exploring || judgment.visible;
  const cy = route === 'shortcut' ? 59 : 104;

  return <>
    <WorkedModel mechanic="reward" />
    <p>{kitchen ? 'Compare o retorno dos dois preparos.' : 'Compare a sequência de recompensas dos dois caminhos.'}</p>
    <div className="ti52-controls" role="group" aria-label="Caminhos para testar">
      {Object.entries(names).map(([id, label]) => <LiftButton key={id} active={route === id} onClick={() => start(id)}>{'Testar ' + label}</LiftButton>)}
      <LiftButton active={safer} onClick={() => {
        setPrevious(safer); setSafer(!safer); setRoute(null); setStep(0); setTrials({}); clear();
      }}>{safer ? 'Restaurar perda ao fim do primeiro caminho' : 'Trocar a perda final por bônus'}</LiftButton>
    </div>
    {exploring && <Comparison before={compareSide(earlier, previous)} after={compareSide(current, safer)} summary={delta} />}
    <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" onClick={advance} disabled={!route || tested}>Avançar uma etapa</button>
    <p role="status">{step ? 'Etapa ' + step + ': ' + sign(signals[step - 1]) : 'Na partida'}
      {Object.keys(trials).length > 0 && ' · Etapas concluídas: ' + Object.entries(trials).map(([id, points]) =>
        names[id] + ' (' + points.map(sign).join(', ') + ')').join('; ')}
    </p>
    {!exploring && <div className="ti52-response">
      <p><strong>Seu objetivo</strong> Percorra os dois caminhos. Preveja o maior saldo final e programe a rota que o produz.</p>
      {Object.keys(trials).length === 2 && <>
        <div className="ti52-controls" role="group" aria-label="Escolher a rota">
          {Object.entries(names).map(([id, label]) => <LiftButton key={id} active={verdict === id}
            onClick={() => { setVerdict(id); judgment.clear(); }}>{'Escolher ' + label}</LiftButton>)}
        </div>
        <label className="ti52-number">Saldo previsto da rota escolhida
          <input type="number" inputMode="numeric" value={forecast}
            onChange={event => { setForecast(event.target.value); judgment.clear(); }} />
        </label>
        <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" disabled={judgment.visible || !verdict || !forecast}
          onClick={() => judgment.record(String(safer), correct)}>Confirmar rota e saldo</button>
      </>}
    </div>}
    {shown && !exploring && <Comparison before={compareSide(earlier, previous)} after={compareSide(current, safer)} summary={delta} />}
    {!exploring && judgment.visible && <Attempt history={judgment.history(String(safer))} correct={correct}
      evidence="Compare acima o saldo acumulado. Uma recompensa inicial maior não basta para escolher a política." />}
    <Rail label={'Duas trajetórias. ' + (route ? names[route] + ', etapa ' + step : 'Robô na partida.')}>
      <path d="M53 83L93 59H287M53 83L93 104H287" className="ti52-track" />
      <path d="M53 83L93 59H287M53 83L93 104H287" className="ti52-track-center" />
      <rect x="290" y="39" width="16" height="86" rx="4" className="ti52-metal" />
      <Chip x={step === 0 ? 52 : step === 1 ? 142 : 267} y={step === 0 ? 82 : cy} id="R" tone="blue" />
      <text x="137" y="38" textAnchor="middle">{names.shortcut}</text>
      <text x="135" y="123" textAnchor="middle">{names.ramp}</text>
    </Rail>
    {robot && <p>O robô recebe o sinal depois da ação. Uma recompensa diferente pode mudar o comportamento que a política favorece.</p>}
  </>;
}

const MODES = { labeled: 'Alvos conhecidos', groups: 'Medidas sem etiquetas', reward: 'Recompensas da trajetória' };
const BENCHES = { labeled: LabeledBench, groups: GroupBench, reward: RewardBench };
function Workbench({ activity, reference, nodeId }) {
  const [mode, setMode] = React.useState(activity.mode === 'compare' ? 'labeled' : activity.mode);
  const [learning, setLearning] = React.useState('train');
  const Experiment = BENCHES[mode];
  return <section className="nexo-ti52-workbench" aria-label="Bancada de aprendizado">
    <header><span>TI 5.2 · Laboratório</span><h4>{activity.title}</h4></header>
    <p><strong>O que você vai aprender</strong> {TI52_OBJECTIVES[nodeId]}</p>
    <NexoModePicker value={learning} onChange={setLearning} />
    <p className="ti52-mode-note">{learning === 'train' ? 'Faça uma previsão antes de conferir. Repetir ajuda a estudar e não muda a primeira tentativa desta sessão.'
      : 'Altere uma condição e veja o efeito imediatamente abaixo dos controles.'}</p>
    {activity.mode === 'compare' && <>
      <p>Troque o sinal disponível e observe o que a bancada consegue aprender. Em cada modo, a informação chega de uma forma diferente.</p>
      <div className="ti52-controls" role="group" aria-label="Mudar o sinal de aprendizado">
        {Object.entries(MODES).map(([id, label]) => <LiftButton key={id} active={mode === id} onClick={() => setMode(id)}>{label}</LiftButton>)}
      </div>
    </>}
    <Experiment key={mode} exploring={learning === 'explore'} projection={activity.projection} robot={activity.robot} kitchen={activity.kitchen} />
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
    {activity && !legacy ? <Workbench activity={activity} reference={reference} nodeId={nodeId} /> :
      <><WorkedModel mechanic="classic" /><NexoRotatingRevision revision={revision} reference={reference} rotationKey={rotationKey} /></>}
  </div>;
}
