import React from 'react';
import { initialStudyClock, studyClockReducer, studyClockTimes, studyTimeTotal } from '@/lib/study-clock';
import { useStudyClockSync } from '@/lib/study-clock-sync';
import { blockProgress, clampBlockMinutes, suggestRest } from '@/lib/study-block';
import { fireBlockAlert } from '@/lib/study-block-alert';

const readPrefs = key => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(key) || 'null');
    return { minutes: clampBlockMinutes(raw?.minutes), alert: raw?.alert !== false };
  } catch { return { minutes: null, alert: true }; }
};

const StudyClockContext = React.createContext(null);
const ActivityRegistration = React.createContext(null);
const saveInterval = 15000;

export function StudyClockProvider({ children, onOpen, accountId }) {
  const stateRef = React.useRef(initialStudyClock);
  const [state, setState] = React.useState(initialStudyClock);
  const activities = React.useRef(new Map());
  const { checkpoint, sync, pending } = useStudyClockSync(accountId);
  const prefsKey = 'qbasc:bloco:v1:' + accountId;
  const [prefs, setPrefsState] = React.useState({ minutes: null, alert: true });
  const prefsRef = React.useRef(prefs);
  const alerted = React.useRef({ block: null, rest: null });

  const send = React.useCallback(action => {
    const previous = stateRef.current;
    const now = performance.now();
    const at = Date.now();
    const startsSession = action.type === 'start' || (previous.status === 'idle' && action.activity);
    const next = studyClockReducer(previous, { ...action, now, at, sessionId: startsSession ? crypto.randomUUID() : undefined });
    if (next === previous) return;
    stateRef.current = next;
    setState(next);
    if (action.type === 'record') return;
    checkpoint(action.type === 'start' ? previous : next, now);
    if (action.type === 'finish' || action.type === 'toggle' || action.type === 'visibility'
      || (action.type === 'activity' && !action.activity)) void sync();
  }, [checkpoint, sync]);

  const setPrefs = React.useCallback(change => {
    const nextPrefs = { ...prefsRef.current, ...change };
    if ('minutes' in change) nextPrefs.minutes = clampBlockMinutes(change.minutes);
    prefsRef.current = nextPrefs;
    setPrefsState(nextPrefs);
    try { window.localStorage.setItem(prefsKey, JSON.stringify(nextPrefs)); }
    catch { /* A escolha vale para esta aba mesmo sem armazenamento. */ }
    if ('minutes' in change) send({ type: 'block', minutes: nextPrefs.minutes });
  }, [prefsKey, send]);

  // Última duração escolhida neste aparelho.
  React.useEffect(() => {
    const saved = readPrefs(prefsKey);
    prefsRef.current = saved;
    setPrefsState(saved);
    if (saved.minutes && !stateRef.current.block) send({ type: 'block', minutes: saved.minutes });
  }, [prefsKey, send]);

  // Aviso no fim do bloco e no fim do descanso, mesmo com o cartão da sessão fechado.
  React.useEffect(() => {
    const check = () => {
      const current = stateRef.current;
      const block = current.block;
      if (!block || !prefsRef.current.alert) return;
      if (block.restUntil) {
        if (Date.now() >= block.restUntil && alerted.current.rest !== block.restUntil) {
          alerted.current.rest = block.restUntil;
          fireBlockAlert('Descanso terminou', 'Volte ao QBAsc quando estiver pronto para o próximo bloco.');
        }
        return;
      }
      if (current.status !== 'active') return;
      const total = studyTimeTotal(studyClockTimes(current, performance.now()));
      const progress = blockProgress(block, total);
      const key = current.id + ':' + block.startMs + ':' + block.minutes;
      if (progress?.done && alerted.current.block !== key) {
        alerted.current.block = key;
        const rest = suggestRest({ studiedMs: progress.studiedMs, events: current.events.slice(block.eventStart), startT: block.startT, blockDone: true });
        fireBlockAlert('Bloco de ' + block.minutes + ' min concluído', 'Descanso sugerido: ' + rest.minutes + ' min.');
      }
    };
    const interval = window.setInterval(check, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const register = React.useCallback(activity => {
    const token = Symbol(activity.kind);
    const refresh = () => {
      const entries = [...activities.current.values()];
      const active = entries.findLast(entry => entry.kind === 'tutor' || entry.kind === 'nexo') || entries.at(-1) || null;
      if (stateRef.current.activity !== active) send({ type: 'activity', activity: active });
    };
    activities.current.set(token, activity);
    refresh();
    return () => {
      activities.current.delete(token);
      refresh();
    };
  }, [send]);

  React.useEffect(() => {
    const updateVisibility = () => send({ type: 'visibility', visible: !document.hidden });
    const hide = () => send({ type: 'visibility', visible: false });
    const save = () => {
      checkpoint(stateRef.current, performance.now());
      void sync();
    };
    updateVisibility();
    const interval = window.setInterval(save, saveInterval);
    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', updateVisibility);
    window.addEventListener('online', save);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', updateVisibility);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', updateVisibility);
      window.removeEventListener('online', save);
    };
  }, [checkpoint, send, sync]);

  const value = React.useMemo(() => ({ state, send, onOpen, pending, sync, prefs, setPrefs }), [state, send, onOpen, pending, sync, prefs, setPrefs]);
  return (
    <ActivityRegistration.Provider value={register}>
      <StudyClockContext.Provider value={value}>{children}</StudyClockContext.Provider>
    </ActivityRegistration.Provider>
  );
}

export function useStudyClock() {
  return React.useContext(StudyClockContext);
}

export function useStudyActivity(kind, key) {
  const register = React.useContext(ActivityRegistration);
  React.useEffect(() => {
    if (key != null && register) return register({ kind, key });
  }, [register, kind, key]);
}

export function useStudyCompletion(kind) {
  const { state, send } = useStudyClock();
  const id = state.status === 'active' && state.visible ? state.id : null;
  // details: { result: 'correct' | 'wrong' | 'blank', level: 1 | 2 | 3 } nas questões; { grade } nos flashcards.
  return details => send({ type: 'record', kind, id, ...(details || {}) });
}