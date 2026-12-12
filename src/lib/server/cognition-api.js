import { cognitionDigest } from "../cognition.js";
import { cognitionLedger, publicCognition, runCognitionTurn } from "./cognition-flow.js";

const MAX_TOPIC_TURNS = 1000;
const MAX_DAILY_TURNS = 40;
const TODAY_BR = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });

function storeFor(context) {
  const owner = context.user?.id;
  if (typeof owner !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(owner)) throw new Error('Conta inválida.');
  const entity = context.getBase44().asServiceRole.entities.CognitionEvidence;
  return { owner, entity };
}

async function readTopic(store, topicId) {
  const rows = [];
  for (let skip = 0; skip < MAX_TOPIC_TURNS; skip += 200) {
    const batch = await store.entity.filter({ owner_id: store.owner, topic_id: topicId }, 'id', 200, skip);
    rows.push(...batch);
    if (batch.length < 200) return rows;
  }
  throw new Error('O histórico deste recorte atingiu o limite de consulta. Nada foi alterado.');
}

export function createCognitionHandlers({ enabled, loadCatalog, invoke, clock = () => new Date() }) {
  const requireSession = context => {
    if (!context.user?.id || !['user', 'admin'].includes(context.user.role)) throw new Error('Acesso restrito.');
  };
  async function readCognitionImpl({ data, context }) {
    requireSession(context);
    if (!enabled()) return { enabled: false };
    const catalog = await loadCatalog(context);
    if (!catalog.topics.has(data.topicId)) throw new Error('Este subtópico não pertence ao seu edital.');
    const current = cognitionLedger(await readTopic(storeFor(context), data.topicId));
    return publicCognition(current.state, current.cursor, clock().toISOString());
  }

  async function cognitionTurnImpl({ data, context }) {
    requireSession(context);
    if (!enabled()) throw new Error('A aprendizagem por evidências está desativada.');
    const catalog = await loadCatalog(context);
    const topic = catalog.topics.get(data.topicId);
    if (!topic) throw new Error('Este subtópico não pertence ao seu edital.');
    const store = storeFor(context);
    const current = cognitionLedger(await readTopic(store, topic.id));
    const started = clock();
    const now = started.toISOString();
    if (current.ids.has(data.requestId) || current.cursor !== data.cursor) {
      return { ...publicCognition(current.state, current.cursor, now), resumed: true };
    }
    const day = TODAY_BR.format(started);
    const today = await store.entity.filter({ owner_id: store.owner, day }, 'id', MAX_DAILY_TURNS);
    if (today.length >= MAX_DAILY_TURNS) throw new Error('Limite diário alcançado. Seu progresso foi preservado.');
    // Read and validate material server-side on every turn, including a resumed grading request.
    const next = await runCognitionTurn({ state: current.state, topic, passages: await catalog.sources(topic, current.state.objective?.source.id),
      request: data, history: current.history, now,
      invoke: (prompt, schema) => invoke(context, prompt, schema) });
    const check = cognitionLedger(await readTopic(store, topic.id));
    if (check.cursor !== data.cursor) return { ...publicCognition(check.state, check.cursor, now), resumed: true };
    await store.entity.create({ owner_id: store.owner, topic_id: topic.id, turn_id: data.requestId,
      previous_turn: current.cursor, day, recorded_at: clock().toISOString(),
      action: data.command, state_json: JSON.stringify(next) });
    const persisted = cognitionLedger(await readTopic(store, topic.id));
    if (!persisted.cursor || persisted.cursor === current.cursor) {
      throw new Error('Ainda não consegui confirmar a gravação. Reabra o recorte antes de responder novamente.');
    }
    return { ...publicCognition(persisted.state, persisted.cursor, now), resumed: persisted.cursor !== data.requestId };
  }

  async function listCognitionImpl({ context }) {
    requireSession(context);
    if (!enabled()) return { enabled: false, evidence: [] };
    const catalog = await loadCatalog(context);
    const store = storeFor(context);
    // Bound the overview without truncating the history of any topic selected from it.
    const recent = await store.entity.filter({ owner_id: store.owner }, '-recorded_at', 200);
    const ids = [...new Set(recent.map(row => row.topic_id))].filter(id => catalog.topics.has(id)).slice(0, 32);
    const now = clock().toISOString();
    const evidence = [];
    for (let i = 0; i < ids.length; i += 6) {
      evidence.push(...await Promise.all(ids.slice(i, i + 6).map(async topicId => {
        const ledger = cognitionLedger(await readTopic(store, topicId));
        return { topicId, ...cognitionDigest(ledger.state, now) };
      })));
    }
    return { enabled: true, evidence };
  }
  return { readCognitionImpl, cognitionTurnImpl, listCognitionImpl };
}
