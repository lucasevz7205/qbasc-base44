import { base44 } from "@/api/base44Client";
import { normalizeChoice, choiceSignature } from "./keyword-choice-logic.js";

/**
 * Escolhas de rótulos por conta, assunto e nó. Cada gravação atualiza o registro
 * atual e acrescenta uma versão; nada é apagado.
 */
export async function listKeywordChoices(ownerId, topicId) {
  if (!ownerId || !topicId) return {};
  const rows = await base44.entities.MapKeywordChoice.filter({ owner_id: String(ownerId), topic_id: String(topicId) }, "-updated_date", 500);
  const out = {};
  for (const row of rows) if (!out[row.node_key]) out[row.node_key] = row;
  return out;
}

export async function saveKeywordChoice({ ownerId, topicId, nodeKey, nodeLabel, choice, row }) {
  const next = normalizeChoice(choice);
  if (row && choiceSignature(row) === choiceSignature(next)) return row;
  const revision = Number(row?.revision || 0) + 1;
  const now = new Date().toISOString();
  const { prime, ...lists } = next;
  const base = { owner_id: String(ownerId), topic_id: String(topicId), node_key: String(nodeKey), node_label: String(nodeLabel || nodeKey), ...lists, revision };
  // Ideia-chave própria: só vai junto quando existe agora ou existia antes (vazio = volta à da IA).
  if (prime || row?.prime) base.prime = prime;
  const saved = row
    ? await base44.entities.MapKeywordChoice.update(row.id, { ...base, updated_at: now })
    : await base44.entities.MapKeywordChoice.create({ ...base, updated_at: now });
  try {
    await base44.entities.MapKeywordChoiceVersion.create({ ...base, saved_at: now });
  } catch (err) {
    console.warn("Versão da escolha de rótulos não foi guardada", err);
  }
  return saved;
}
