import { reviewDay } from './spaced-review.js';

export const STUDY_ACTIVITIES = {
  questions: 'Questões',
  flashcards: 'Flashcards',
  maps: 'Mapas mentais',
  tutor: 'Tutor',
  nexo: 'Laboratório NEXO',
};

const emptySession = {
  id: null, status: 'idle', startedAt: null, since: null, sinceAt: null,
  time: {}, daily: {}, counts: { questions: 0, flashcards: 0 }, maps: [], events: [],
};
export const initialStudyClock = { ...emptySession, activity: null, visible: true, block: null };

// Bloco com contagem regressiva: começa no tempo ativo atual da sessão.
function freshBlock(minutes, state) {
  if (!minutes) return null;
  return {
    minutes,
    startMs: studyTimeTotal(state.time),
    startT: { ...state.time },
    eventStart: state.events.length,
    restUntil: null,
    restMinutes: null,
    dismissed: 0,
  };
}

export function studyClockReducer(state, action) {
  const { type, now, at, sessionId } = action;
  if (type === 'record') {
    if (!['active', 'paused'].includes(state.status) || action.id !== state.id) return state;
    const event = { kind: action.kind, at, t: studyClockTimes(state, now)[action.kind] || 0 };
    if (action.result) event.result = action.result;
    if (action.level) event.level = action.level;
    if (action.grade) event.grade = action.grade;
    return { ...state, counts: { ...state.counts, [action.kind]: state.counts[action.kind] + 1 }, events: [...state.events, event] };
  }

  let next = state.since === null ? { ...state } : {
    ...state,
    since: null,
    sinceAt: null,
    time: studyClockTimes(state, now),
    daily: clockDailyTimes(state, now),
  };

  if (type === 'activity') {
    next.activity = action.activity;
    if (next.activity && next.status === 'idle') {
      next = { ...next, status: 'active', id: sessionId, startedAt: at };
    }
  }
  if (type === 'visibility') next.visible = action.visible;
  if (type === 'start') {
    next = { ...next, ...emptySession, status: 'active', id: sessionId, startedAt: at };
    next.block = freshBlock(state.block?.minutes, next);
  }
  if (type === 'toggle') {
    next.status = state.status === 'paused' ? 'active' : 'paused';
    // Retomar durante o descanso encerra o descanso e abre um bloco novo.
    if (state.status === 'paused' && state.block?.restUntil) next.block = freshBlock(state.block.minutes, next);
  }
  if (type === 'finish') {
    next.status = 'finished';
    if (next.block) next.block = { ...next.block, restUntil: null, restMinutes: null };
  }
  if (type === 'block') {
    // Trocar a duração no meio do bloco mantém o tempo já estudado nele.
    next.block = action.minutes && next.block && !next.block.restUntil
      ? { ...next.block, minutes: action.minutes }
      : freshBlock(action.minutes, next);
  }
  if (type === 'rest-start' && next.block && ['active', 'paused'].includes(next.status) && action.minutes > 0) {
    next.status = 'paused';
    next.block = { ...next.block, restUntil: at + action.minutes * 60000, restMinutes: action.minutes };
  }
  if (type === 'rest-end' && next.block?.restUntil) {
    if (next.status === 'paused') next.status = 'active';
    next.block = freshBlock(next.block.minutes, next);
  }
  // Continuar sem descanso: bloco concluído abre outro; aviso antecipado fica oculto até surgir sinal novo.
  if (type === 'dismiss' && next.block) {
    next.block = action.blockDone ? freshBlock(next.block.minutes, next) : { ...next.block, dismissed: action.signals || 0 };
  }

  if (next.status === 'active' && next.visible && next.activity) {
    next.since = now;
    next.sinceAt = at;
    if (next.activity.kind === 'maps' && !next.maps.includes(next.activity.key)) {
      next.maps = [...next.maps, next.activity.key];
    }
  }
  return next;
}

export function studyClockTimes(state, now) {
  if (state.since === null) return state.time;
  const kind = state.activity.kind;
  return { ...state.time, [kind]: (state.time[kind] || 0) + Math.max(0, now - state.since) };
}

function dayBoundary(start, end, date) {
  if (reviewDay(Math.ceil(end) - 1) === date) return end;
  let low = start + 1;
  let high = Math.ceil(end);
  while (low < high) {
    const midpoint = Math.floor((low + high) / 2);
    if (reviewDay(midpoint) === date) low = midpoint + 1;
    else high = midpoint;
  }
  return low;
}

function clockDailyTimes(state, now) {
  const elapsed = state.since === null ? 0 : Math.max(0, now - state.since);
  if (!elapsed) return state.daily;
  const daily = { ...state.daily };
  const end = state.sinceAt + elapsed;
  const kind = state.activity.kind;
  let start = state.sinceAt;
  while (start < end) {
    const date = reviewDay(start);
    const stop = dayBoundary(start, end, date);
    const times = daily[date] || {};
    daily[date] = { ...times, [kind]: (times[kind] || 0) + stop - start };
    start = stop;
  }
  return daily;
}

export function studyClockRecords(state, now) {
  if (!state.id) return [];
  return Object.entries(clockDailyTimes(state, now)).flatMap(([date, times]) => {
    const time = Object.fromEntries(Object.keys(STUDY_ACTIVITIES).map(kind => [kind, Math.floor(times[kind] || 0)]));
    return studyTimeTotal(time) > 0 ? [{ id: state.id + ':' + date, sessionId: state.id, date, startedAt: state.startedAt, time }] : [];
  });
}

export function studyTimeTotal(time) {
  return Object.values(time).reduce((sum, value) => sum + value, 0);
}

// Each update is cumulative for this session and day. Retrying it cannot add time twice.
export function mergeStudyClockRecord(before, next) {
  const time = Object.fromEntries(Object.keys(STUDY_ACTIVITIES).map(kind => [kind, Math.max(before.time[kind] || 0, next.time[kind] || 0)]));
  return { ...next, time };
}

export function mergeStudyClockRecords(...lists) {
  const records = new Map();
  for (const record of lists.flat()) {
    const prior = records.get(record.id);
    records.set(record.id, prior ? mergeStudyClockRecord(prior, record) : record);
  }
  return [...records.values()];
}

export function formatStudyTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const parts = [minutes % 60, seconds % 60];
  if (minutes >= 60) parts.unshift(Math.floor(minutes / 60));
  return parts.map(part => String(part).padStart(2, '0')).join(':');
}