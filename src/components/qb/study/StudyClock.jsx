import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Badge } from '@/components/qb/core/Badge';
import { Icon } from '@/components/qb/core/Icon';
import { IconButton } from '@/components/qb/core/IconButton';
import { useStudyClock } from '@/lib/StudyClockContext';
import { STUDY_ACTIVITIES, formatStudyTime, studyClockTimes } from '@/lib/study-clock';
import { BLOCK_PRESETS, MAX_BLOCK_MINUTES, MIN_BLOCK_MINUTES, SIGNAL_LABELS, blockProgress, blockStats, suggestRest } from '@/lib/study-block';
import { notificationPermission, prepareBlockAlert } from '@/lib/study-block-alert';

function useClockDisplay() {
  const { state, send, onOpen, prefs, setPrefs } = useStudyClock();
  const [, update] = React.useReducer(value => value + 1, 0);
  const resting = !!state.block?.restUntil;
  React.useEffect(() => {
    if (state.since === null && !resting) return;
    const id = setInterval(update, 250);
    return () => clearInterval(id);
  }, [state.since, resting]);
  const times = studyClockTimes(state, typeof performance === 'undefined' ? 0 : performance.now());
  const total = Object.values(times).reduce((sum, time) => sum + time, 0);
  const block = state.block;
  const progress = blockProgress(block, total);
  const events = block ? state.events.slice(block.eventStart) : [];
  const started = state.status === 'active' || state.status === 'paused';
  const rest = progress && started && !resting
    ? suggestRest({ studiedMs: progress.studiedMs, events, startT: block.startT, blockDone: progress.done })
    : null;
  const restLeft = resting ? Math.max(0, block.restUntil - Date.now()) : 0;
  const mode = !progress ? 'none'
    : resting ? 'resting'
    : !started ? 'ready'
    : progress.done ? 'done'
    : rest?.stopNow && rest.signals.length > (block.dismissed || 0) ? 'early'
    : 'counting';
  return { state, send, times, total, onOpen, prefs, setPrefs, block, progress, events, rest, restLeft, mode, started };
}

export function StudyClockControls() {
  const { state, send, total, onOpen, progress, restLeft, mode, started } = useClockDisplay();
  const paused = state.status === 'paused';
  const shown = mode === 'resting' ? restLeft : progress && started ? progress.remainingMs : total;
  const alert = mode === 'done' || mode === 'early';
  const label = mode === 'resting' ? 'Descanso: falta ' : progress && started ? 'Bloco: falta ' : 'Tempo de estudo ';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <button type="button" className="qb-chip" aria-label={'Abrir resumo da sessão de estudo. ' + label + formatStudyTime(shown) + (alert ? '. Pausa sugerida' : '')} onClick={onOpen}>
        <Icon name={mode === 'resting' ? 'coffee' : 'timer'} size={16} color={alert ? 'var(--state-attention)' : 'var(--qb-gold)'} />
        <span role="timer" style={{ fontFamily: 'var(--font-mono)' }}>{formatStudyTime(shown)}</span>
        {alert && <span style={{ font: '500 12px/1 var(--font-body)', color: 'var(--state-attention)' }}>Pausa sugerida</span>}
      </button>
      {started && <IconButton icon={paused ? 'play' : 'pause'} label={paused ? 'Retomar cronômetro' : 'Pausar cronômetro'} onClick={() => send({ type: 'toggle' })} />}
    </div>
  );
}

function BlockSetup({ prefs, setPrefs }) {
  const [custom, setCustom] = React.useState('');
  const [permission, setPermission] = React.useState(() => typeof window === 'undefined' ? 'unsupported' : notificationPermission());
  const choose = async minutes => {
    setPrefs({ minutes });
    if (minutes && prefs.alert) setPermission(await prepareBlockAlert());
  };
  const toggleAlert = async event => {
    const alert = event.target.checked;
    setPrefs({ alert });
    if (alert) setPermission(await prepareBlockAlert());
  };
  const isPreset = BLOCK_PRESETS.includes(prefs.minutes);
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 8 }}>
      <legend className="qb-overline" style={{ marginBottom: 8 }}>Duração do bloco</legend>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {BLOCK_PRESETS.map(minutes => (
          <button key={minutes} type="button" className="qb-chip" aria-pressed={prefs.minutes === minutes}
            style={prefs.minutes === minutes ? { borderColor: 'var(--qb-gold)', color: 'var(--qb-gold)' } : undefined}
            onClick={() => choose(minutes)}>{minutes} min</button>
        ))}
        <form style={{ display: 'flex', gap: 6, alignItems: 'center' }} onSubmit={event => { event.preventDefault(); if (Number(custom) > 0) choose(Number(custom)); }}>
          <label htmlFor="qb-bloco-outro" style={{ font: '400 13px/1 var(--font-body)', color: 'var(--text-secondary)' }}>Outro</label>
          <input id="qb-bloco-outro" className="qb-input" type="number" inputMode="numeric" min={MIN_BLOCK_MINUTES} max={MAX_BLOCK_MINUTES}
            placeholder={prefs.minutes && !isPreset ? String(prefs.minutes) : 'min'} value={custom}
            onChange={event => setCustom(event.target.value)} style={{ width: 84 }} />
          <Button size="sm" variant="secondary" type="submit" disabled={!(Number(custom) > 0)}>Usar</Button>
        </form>
        <button type="button" className="qb-chip" aria-pressed={!prefs.minutes} onClick={() => choose(null)}
          style={!prefs.minutes ? { borderColor: 'var(--qb-gold)', color: 'var(--qb-gold)' } : undefined}>Sem contagem</button>
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', font: '400 13px/1.4 var(--font-body)', color: 'var(--text-secondary)' }}>
        <input type="checkbox" checked={prefs.alert} onChange={toggleAlert} />
        Avisar no navegador com notificação e som no fim do bloco e do descanso
      </label>
      {prefs.alert && permission === 'denied' && (
        <span style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>O navegador bloqueou as notificações deste site. O som e o aviso na tela continuam.</span>
      )}
    </fieldset>
  );
}

function BlockStats({ events, block }) {
  const stats = blockStats(events, block.startT);
  if (!stats.questions && !stats.flashcards) return null;
  const parts = [];
  if (stats.questions) {
    parts.push(`${stats.questions} questões · ${stats.accuracy === null ? 'sem válidas' : Math.round(stats.accuracy * 100) + '% de acerto'}`);
    if (stats.medianMs) parts.push(formatStudyTime(stats.medianMs) + ' por questão');
    if (stats.indice !== null) parts.push('índice de erro ' + Math.round(stats.indice * 100) + '%');
  }
  if (stats.flashcards) parts.push(`${stats.flashcards} flashcards · ${stats.errei} “Errei”`);
  return <span style={{ font: '400 13px/1.4 var(--font-mono)', color: 'var(--text-secondary)' }}>Neste bloco: {parts.join(' · ')}</span>;
}

function RestSuggestion({ rest, mode, block, send }) {
  const title = mode === 'early' ? 'O Navegador sugere parar agora' : `Bloco de ${block.minutes} min concluído`;
  return (
    <div role="status" style={{ display: 'grid', gap: 10, padding: 12, border: '1px solid var(--divider)', borderRadius: 12 }}>
      <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Badge tone="attention">{title}</Badge>
        <span style={{ font: '500 15px/1.4 var(--font-body)' }}>Descanso sugerido: {rest.minutes} min</span>
      </span>
      <span style={{ font: '400 13px/1.4 var(--font-body)', color: 'var(--text-secondary)' }}>
        {rest.base} min pelo tempo estudado{rest.signals.length ? ` + ${rest.minutes - rest.base} min por ${rest.signals.length === 1 ? 'um sinal de cansaço' : rest.signals.length + ' sinais de cansaço'}` : ''}.
      </span>
      {rest.signals.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 18, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
          {rest.signals.map(signal => <li key={signal}>{SIGNAL_LABELS[signal]}</li>)}
        </ul>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Button icon="coffee" onClick={() => send({ type: 'rest-start', minutes: rest.minutes })}>Começar descanso ({rest.minutes} min)</Button>
        <Button variant="secondary" onClick={() => send({ type: 'dismiss', blockDone: mode === 'done', signals: rest.signals.length })}>
          {mode === 'done' ? 'Seguir para outro bloco' : 'Continuar estudando'}
        </Button>
      </div>
    </div>
  );
}

export default function StudyClock() {
  const { state, send, times, total, prefs, setPrefs, block, progress, events, rest, restLeft, mode, started } = useClockDisplay();
  const paused = state.status === 'paused';
  const counts = { ...state.counts, maps: state.maps.length };
  const status = mode === 'resting' ? 'Descanso' :
    state.status === 'finished' ? 'Sessão encerrada' :
    paused ? 'Sessão pausada' :
    !started ? 'Sessão de estudo' :
    state.since === null ? 'Aguardando uma atividade de estudo' :
    'Em estudo · ' + STUDY_ACTIVITIES[state.activity.kind];
  const counting = progress && started && mode !== 'resting';
  const big = mode === 'resting' ? restLeft : counting ? progress.remainingMs : total;
  return (
    <section className="qb-panel qb-panel--sunken" aria-label="Cronômetro da sessão" style={{ padding: 16, display: 'grid', gap: 14 }}>
      <span className="qb-overline">{status}{counting ? ` · bloco de ${block.minutes} min` : ''}</span>
      <div style={{ display: 'grid', gap: 4 }}>
        <span role="timer" aria-label={mode === 'resting' ? 'Tempo restante de descanso' : counting ? 'Tempo restante do bloco' : 'Tempo total de estudo'} style={{ font: '500 44px/1 var(--font-mono)' }}>{formatStudyTime(big)}</span>
        {(counting || mode === 'resting') && (
          <span style={{ font: '400 13px/1.4 var(--font-mono)', color: 'var(--text-secondary)' }}>
            {mode === 'resting' ? `Descanso de ${block.restMinutes} min · ` : progress.done ? `Passou ${formatStudyTime(progress.studiedMs - progress.targetMs)} do bloco · ` : ''}
            Estudado na sessão: {formatStudyTime(total)}
          </span>
        )}
      </div>
      {mode === 'resting' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button icon="play" onClick={() => send({ type: 'rest-end' })}>{restLeft > 0 ? 'Voltar a estudar' : 'Começar o próximo bloco'}</Button>
          <Button variant="secondary" icon="square" onClick={() => send({ type: 'finish' })}>Encerrar</Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button icon={started && !paused ? 'pause' : 'play'} onClick={() => send({ type: started ? 'toggle' : 'start' })}>
            {started ? (paused ? 'Retomar' : 'Pausar') : (state.status === 'finished' ? 'Nova sessão' : 'Iniciar sessão')}
          </Button>
          {started && <Button variant="secondary" icon="square" onClick={() => send({ type: 'finish' })}>Encerrar</Button>}
        </div>
      )}
      {(mode === 'done' || mode === 'early') && rest && <RestSuggestion rest={rest} mode={mode} block={block} send={send} />}
      {counting && <BlockStats events={events} block={block} />}
      {mode !== 'resting' && <BlockSetup prefs={prefs} setPrefs={setPrefs} />}
      <dl style={{ display: 'grid', gap: 8, margin: 0 }}>
        {Object.entries(STUDY_ACTIVITIES).map(([key, label]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, paddingTop: 8, borderTop: '1px solid var(--divider)' }}>
            <dt>{label}</dt>
            <dd style={{ margin: 0, fontFamily: 'var(--font-mono)' }}>
              {formatStudyTime(times[key] || 0)}
              {counts[key] != null && ` · ${counts[key]} ${{ questions: 'respostas', flashcards: 'avaliações', maps: 'mapas abertos' }[key]}`}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
