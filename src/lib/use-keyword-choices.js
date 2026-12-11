import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { nodeKey, normalizeChoice } from '@/lib/keyword-choice-logic';
import { listKeywordChoices, saveKeywordChoice } from '@/lib/keyword-choice-storage';

/** Escolhas de rótulos e da ideia-chave do estudante para um assunto, guardadas na conta. */
export function useKeywordChoices(topicId) {
  const { user } = useAuth();
  const ownerId = user?.id;
  const [rows, setRows] = React.useState({});
  const [error, setError] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;

  React.useEffect(() => {
    let alive = true;
    setRows({});
    setError('');
    if (!ownerId || !topicId) return undefined;
    listKeywordChoices(ownerId, topicId)
      .then(found => { if (alive) setRows(found); })
      .catch(() => { if (alive) setError('Não consegui carregar seus rótulos agora. A sugestão da IA segue no mapa.'); });
    return () => { alive = false; };
  }, [ownerId, topicId]);

  const choiceFor = React.useCallback((nodeId, label) => normalizeChoice(rows[nodeKey(nodeId, label)]), [rows]);

  const save = React.useCallback(async (nodeId, nodeLabel, next) => {
    if (!ownerId || !topicId) { setError('Entre na sua conta para guardar seus rótulos.'); return; }
    const key = nodeKey(nodeId, nodeLabel);
    const before = rowsRef.current[key];
    const choice = normalizeChoice(next);
    setRows(all => ({ ...all, [key]: { ...(before || {}), ...choice } }));
    setSaving(true);
    setError('');
    try {
      const saved = await saveKeywordChoice({ ownerId, topicId, nodeKey: key, nodeLabel, choice, row: before });
      setRows(all => ({ ...all, [key]: saved }));
      if (normalizeChoice(saved).prime !== choice.prime) setError('Não consegui guardar a ideia-chave. Os rótulos ficaram salvos.');
    } catch {
      setRows(all => { const out = { ...all }; if (before) out[key] = before; else delete out[key]; return out; });
      setError('Não consegui guardar essa mudança. Tente de novo.');
    } finally {
      setSaving(false);
    }
  }, [ownerId, topicId]);

  return { choiceFor, save, error, saving, signedIn: Boolean(ownerId) };
}
