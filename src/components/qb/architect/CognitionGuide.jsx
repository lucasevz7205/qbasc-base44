import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useQBStudy } from '@/lib/QBStudyContext';
import { useAccountPilotAccess } from '@/lib/useAccountPilotAccess';
import { nexoShortcutFor } from '@/lib/nexo/visual-revision-topics';
import { Button } from '@/components/qb/core/Button';
import { advanceCognition, readCognition } from '@/lib/server-fns';
import { COGNITION_ACTION, COGNITION_STAGE } from '@/lib/cognition';

const fmt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

function AjudasDoRecorte({ topic }) {
  const { go, openArchitect } = useQBStudy();
  const resources = topic.resources || {};
  const alvo = { subjectId: topic.subjectId, topicId: topic.id };
  const shortcut = nexoShortcutFor(topic.id, Boolean(resources.maps?.length));
  const podeNexo = useAccountPilotAccess(Boolean(shortcut));
  const actions = [
    resources.maps?.length && ['Mapa mental', () => go('map', alvo)],
    resources.questions > 0 && ['Questões do subtópico', () => go('questions', alvo)],
    resources.cards > 0 && ['Flashcards', () => go('flashcards', alvo)],
    podeNexo && ['Prática NEXO', () => openArchitect({ ...alvo, origin: 'Aprendizagem por evidências',
      visualLabEntry: shortcut.visualLabEntry }, 'visual-lab')],
  ].filter(Boolean);
  if (!actions.length) return null;
  return <details>
    <summary>Apoios opcionais do subtópico</summary>
    <p>Podem ajudar na preparação. Nenhum deles substitui a avaliação sem consulta.</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
      {actions.map(([label,run]) => <button key={label} type="button" className="qb-chip" onClick={run}>{label}</button>)}
    </div>
  </details>;
}

export function CognitionGuide({ accountId, topic, openedFromNavigator }) {
  const topicId = topic.id;
  const read = useServerFn(readCognition);
  const advance = useServerFn(advanceCognition);
  const client = useQueryClient();
  const queryKey = ['qbasc-cognition-topic', accountId, topicId];
  const { data, isError, refetch } = useQuery({
    queryKey, queryFn: () => read({ data: { topicId } }), retry: false,
    staleTime: 0, enabled: Boolean(accountId && topicId),
  });
  const [open, setOpen] = React.useState(openedFromNavigator);
  const [answer, setAnswer] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const locking = React.useRef(false);

  const send = async (command, options = {}) => {
    if (locking.current || !data?.enabled) return;
    locking.current = true;
    setError('');
    setBusy(true);
    try {
      const result = await advance({ data: { topicId, cursor: data.cursor,
        requestId: crypto.randomUUID(), command, ...options } });
      client.setQueryData(queryKey, result);
      void client.invalidateQueries({ queryKey: ['qbasc-cognition-overview', accountId] });
      if (result.resumed) setError('A etapa mudou em outra aba. O histórico foi retomado; confira antes de reenviar.');
      else if (command === 'respond') setAnswer('');
    } catch {
      setError('Não foi possível concluir esta etapa. O texto foi mantido. Recarregue a etapa antes de tentar novamente.');
      void refetch();
    } finally {
      locking.current = false;
      setBusy(false);
    }
  };

  if (isError && openedFromNavigator) return <p role="alert">Não foi possível abrir a aprendizagem por evidências. <button type="button" onClick={() => refetch()}>Tentar de novo</button></p>;
  if (!data?.enabled) return null;
  return <section className="qb-panel" aria-label="Aprendizagem por evidências" style={{ padding: 12, display: 'grid', gap: 9 }}>
    <button className="qb-chip" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      Aprendizagem por evidências
    </button>
    {open && <>
      <strong>{COGNITION_STAGE[data.stage]}</strong>
      {!data.question && !!data.objectives?.length && <small>Recorte avaliado: {data.objectives.join(' · ')}</small>}
      <div role="status" aria-live="polite">
        {data.feedback && <p style={{ whiteSpace: 'pre-wrap' }}>{data.feedback.message}</p>}
        {data.feedback?.source && <details>
          <summary>Trecho conferido no acervo</summary>
          <div>{data.feedback.source.title}</div>
          <blockquote>{data.feedback.source.quote}</blockquote>
          <small>Trecho localizado; não implica verificação externa da fonte.</small>
        </details>}
      </div>
      {error && <p role="alert">{error}</p>}
      {data.question ? <form onSubmit={e => { e.preventDefault(); void send('respond', { answer: answer.trim() }); }}>
        <p style={{ whiteSpace: 'pre-wrap' }}>{data.question}</p>
        <label style={{ display: 'grid', gap: 5 }}>Sua resposta à etapa
          <textarea className="qb-input" rows={3} value={answer} onChange={e => setAnswer(e.target.value)} maxLength={3000} />
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <Button type="submit" size="sm" loading={busy} disabled={busy || answer.trim().length < 2}>Conferir resposta</Button>
          <Button type="button" size="sm" variant="secondary" disabled={busy || data.next === 'pista'} onClick={() => void send('hint')}>Pedir pista</Button>
        </div>
      </form> : data.waitUntil ? <p>Revisão sugerida a partir de {fmt.format(new Date(data.waitUntil))} (Brasília). Um subtópico em 45 minutos; faça o intervalo à parte.</p> :
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="button" size="sm" loading={busy} disabled={busy} onClick={() => void send('next')}>{COGNITION_ACTION[data.next]}</Button>
          {data.next === 'revisar' && <Button type="button" size="sm" variant="secondary" disabled={busy}
            onClick={() => void send('next', { feynman: true })}>Revisar com Feynman</Button>}
        </div>}
      {!data.question && <AjudasDoRecorte topic={topic} />}
      {busy && <small role="status">O Arquiteto está preparando a etapa…</small>}
    </>}
  </section>;
}
