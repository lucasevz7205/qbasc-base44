import React from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { Badge } from '@/components/qb/core/Badge';
import { FeynmanNodePicker } from '@/components/qb/architect/FeynmanNodePicker';
import StudyTopicPicker from '@/components/qb/study/StudyTopicPicker';
import { useRealStudy } from '@/lib/qb-real-data';
import { FEYNMAN_AUDIENCES, FEYNMAN_SCOPE_LIMITS as scopeLimits, FEYNMAN_SOURCE_LIMITS as sourceLimits, feynmanMapGroups } from '@/lib/feynman-scope';
import { evaluateFeynmanExplanation, listFeynmanDue } from '@/lib/server-fns';
import { feynmanStore } from '@/lib/feynman-store';

function FeedbackItem({ ok, children }) {
  return (
    <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start', font: '400 14px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
      <Icon name={ok ? 'circle-check' : 'triangle-alert'} size={16} color={ok ? 'var(--state-correct)' : 'var(--state-attention)'} style={{ marginTop: 2 }} />
      <span>{children}</span>
    </li>
  );
}

export default function FeynmanLab({ subjects, subjectName, subjectId, topicId, topicLabel, nodeId, onTopicChange, onNodeChange, onScopeChange, personal = false, style }) {
  const { QB_DATA, accountId } = useRealStudy();
  const evaluateFn = useServerFn(evaluateFeynmanExplanation);
  const dueFn = React.useRef(useServerFn(listFeynmanDue));
  const [due, setDue] = React.useState([]);
  const mounted = React.useRef(true);
  React.useEffect(() => () => { mounted.current = false; }, []);
  const loadDue = React.useCallback(() => {
    dueFn.current().then(res => { if (mounted.current) setDue(Array.isArray(res?.due) ? res.due : []); }).catch(() => { if (mounted.current) setDue([]); });
  }, []);
  React.useEffect(() => { loadDue(); }, [loadDue]);
  const groups = React.useMemo(() => feynmanMapGroups(QB_DATA.mindMaps, topicId), [QB_DATA.mindMaps, topicId]);
  const node = groups.flatMap(group => group.nodes).find(option => option.id === nodeId);
  const focus = node?.label || topicLabel;
  const parent = node?.path.at(-2);
  const [audience, setAudience] = React.useState('exam');
  const profile = FEYNMAN_AUDIENCES[audience];
  const scopeKey = JSON.stringify([topicId, node?.id, audience]);
  const [attempts, setAttempts] = React.useState({});
  const [busyKey, setBusyKey] = React.useState(null);
  const lock = React.useRef(false);
  // Texto e último diagnóstico ficam neste navegador, por assunto, nó e público.
  const stored = React.useMemo(() => feynmanStore.read(accountId, scopeKey), [accountId, scopeKey]);
  const { text = '', fb, error } = attempts[scopeKey] || stored || {};
  const busy = busyKey === scopeKey;
  const updateAttempt = changes => setAttempts(current => {
    const merged = { ...(current[scopeKey] || stored), ...changes };
    feynmanStore.write(accountId, scopeKey, merged);
    return { ...current, [scopeKey]: merged };
  });

  const sourceLabels = node ? (QB_DATA.concepts[node.id]?.sources || []).map(source => String(source.label).slice(0, sourceLimits.label)).slice(0, sourceLimits.count) : [];

  const evaluate = async () => {
    const clean = text.trim();
    if (!topicId || clean.length < 20 || lock.current) return;
    lock.current = true;
    setBusyKey(scopeKey);
    updateAttempt({ error: null });
    try {
      const res = await evaluateFn({
        data: {
          topicLabel: topicLabel.slice(0, scopeLimits.topic),
          subjectLabel: subjectName?.slice(0, scopeLimits.subject),
          ...(subjectId && { subjectId: subjectId.slice(0, 60) }),
          topicId: topicId.slice(0, 160),
          ...(node && { node: {
            id: node.id.slice(0, 250),
            label: node.label.slice(0, scopeLimits.node),
            path: node.path.slice(-scopeLimits.path).map(label => label.slice(0, scopeLimits.node)),
            summary: QB_DATA.concepts[node.id]?.summary?.slice(0, scopeLimits.summary),
          } }),
          ...(node && sourceLabels.length && { sources: sourceLabels }),
          audience, explanation: clean,
        },
      });
      updateAttempt({ fb: { ...res, evaluatedText: clean } });
      loadDue();
    } catch (err) {
      updateAttempt({ error: err?.message || 'Não foi possível avaliar sua explicação agora.' });
    } finally {
      lock.current = false;
      setBusyKey(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16, ...style }}>
      {due.length > 0 && (
        <section className="qb-panel qb-panel--sunken" style={{ padding: 12, display: 'grid', gap: 8 }} aria-label="Para reexplicar hoje">
          <span className="qb-overline" style={{ color: 'var(--qb-gold)' }}>Para reexplicar hoje, de memória e sem consulta</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {due.map(item => {
              const map = QB_DATA.mindMaps.find(m => m.topicId === item.topicId && m.nodes.some(n => n.id === item.nodeId));
              const label = item.nodeId ? map?.nodes.find(n => n.id === item.nodeId)?.label : null;
              const topic = subjects.flatMap(s => s.topics).find(t => t.id === item.topicId);
              const name = label || (topic ? topic.num + (topic.title ? ' · ' + topic.title : '') : item.topicId);
              return (
                <button type="button" className="qb-chip" key={item.scopeKey} title={'Última tentativa em ' + item.lastDay + ' · ' + item.attempts + (item.attempts === 1 ? ' tentativa' : ' tentativas')}
                  onClick={() => { if (FEYNMAN_AUDIENCES[item.audience]) setAudience(item.audience); onScopeChange?.({ subjectId: item.subjectId || undefined, topicId: item.topicId, nodeId: item.nodeId || undefined }); }}>
                  <Icon name="rotate-ccw" size={14} />{name}
                </button>
              );
            })}
          </div>
        </section>
      )}
      <div className="qb-feynman-scope">
        <StudyTopicPicker label="Matéria e assunto" subjects={subjects} value={topicId}
          onSelect={onTopicChange} style={{ display: 'grid' }} />
        {groups.length > 0 ? (
          <FeynmanNodePicker key={topicId} groups={groups} node={node} onChange={onNodeChange} />
        ) : topicId && <p style={{ font: 'var(--type-caption)', color: 'var(--text-muted)' }}>Este assunto ainda não tem mapa mental. A avaliação pode cobrir o assunto inteiro.</p>}
      </div>
      {topicId && <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
        <span className="qb-overline">Para quem você vai explicar?</span>
        <div className="qb-seg" role="group" aria-label="Público da explicação" style={{ flexWrap: 'wrap' }}>
          {Object.entries(FEYNMAN_AUDIENCES).map(([id, option]) => (
            <button type="button" className="qb-seg__opt" key={id} aria-pressed={audience === id} onClick={() => setAudience(id)}>{option.label}</button>
          ))}
        </div>
      </div>}
      {!topicId ? <p>Selecione uma matéria e um assunto para começar.</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 16 }}>
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="qb-overline" style={{ color: 'var(--qb-gold)' }}>1 · Explique com suas palavras</span>
            <p style={{ font: '400 14px/1.5 var(--font-body)', color: 'var(--text-secondary)', margin: 0 }}>
              Explique <strong style={{ color: 'var(--text-primary)' }}>{focus}</strong> para {profile.listener}.
            </p>
            <ol style={{ margin: 0, paddingInlineStart: 20, font: '400 14px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
              <li>{profile.guide}</li>
              <li>{parent ? <>Mostre como ela se relaciona com <strong>{parent}</strong>.</> : 'Explique como funciona ou faça um contraste com um conceito que se confunde com ela.'}</li>
              <li>Dê um exemplo concreto e mostre como ele ilustra a ideia.</li>
            </ol>
            <textarea
              className="qb-textarea"
              style={{ minHeight: 200 }}
              value={text}
              onChange={e => updateAttempt({ text: e.target.value, error: null })}
              readOnly={busy}
              placeholder={profile.guide}
              aria-label="Sua explicação"
              maxLength={5000}
            />
            <small style={{ color: 'var(--text-muted)' }}>Seu texto fica salvo só neste navegador, por assunto e nó.{personal ? ' Ao avaliar, a Base44 recebe sua explicação e o recorte selecionado.' : ''}</small>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button icon="astrolabe" loading={busy} disabled={text.trim().length < 20 || busyKey !== null || fb?.evaluatedText === text.trim()} onClick={evaluate}>
                Avaliar com IA
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => updateAttempt({ text: '', fb: null, error: null })}>
                Recomeçar
              </Button>
            </div>
          </section>
          <section className="qb-panel qb-panel--sunken" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }} aria-live="polite">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span className="qb-overline" style={{ color: 'var(--qb-gold)' }}>2 · Diagnóstico da autoexplicação (IA)</span>
              {fb && typeof fb.clarityScore === 'number' && (fb.evaluatedText === undefined || fb.evaluatedText === text.trim()) && (
                <span title="Estimativa do modelo para orientar a reescrita. Não é nota de prova.">
                  <Badge tone={fb.clarityScore >= 80 ? 'correct' : fb.clarityScore >= 60 ? 'gold' : 'attention'}>
                    Estimativa de clareza (IA): {Math.round(fb.clarityScore)}/100
                  </Badge>
                </span>
              )}
            </div>
            {error && (
              <div role="alert" style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--state-incorrect)', font: '400 13px/1.4 var(--font-body)' }}>
                <Icon name="circle-x" size={16} />
                <span>{error}</span>
              </div>
            )}
            {!fb && !error ? (
              <p style={{ font: '400 14px/1.5 var(--font-body)', color: 'var(--text-muted)' }}>
                {busy ? 'Avaliando este recorte…' : busyKey ? 'Aguarde a avaliação do outro recorte.' : <>Escreva pelo menos 20 caracteres e clique em <strong>Avaliar com IA</strong>. O Arquiteto avaliará clareza, precisão conceitual e o exemplo no recorte selecionado.</>}
              </p>
            ) : fb ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {fb.evaluatedText !== undefined && fb.evaluatedText !== text.trim() && (
                  <p role="status" style={{ margin: 0, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-muted)' }}>
                    Este diagnóstico é da versão anterior do seu texto. Clique em <strong>Avaliar com IA</strong> para avaliar a nova.
                  </p>
                )}
                {fb.quota && <small style={{ color: 'var(--text-muted)' }}>Tentativa {fb.attemptNo} deste recorte · avaliações hoje: {fb.quota.used}/{fb.quota.limit}{fb.recorded === false ? ' · não foi possível registrar esta tentativa' : ''}</small>}
                {Array.isArray(fb.gaps) && fb.gaps.length > 0 && (
                  <div style={{ paddingTop: 8, borderTop: '1px solid var(--divider)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="qb-overline" style={{ color: 'var(--state-attention)' }}>Pontos técnicos para reforçar</span>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
                      {fb.gaps.map((g, idx) => (
                        <li key={idx}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {fb.nextStep && (
                  <p style={{ font: '400 13px/1.5 var(--font-body)', color: 'var(--qb-gold)', marginTop: 2 }}>
                    <strong>Próximo passo:</strong> {fb.nextStep}
                  </p>
                )}
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <FeedbackItem ok={fb.isAdequateLength}>
                    <strong>{fb.words} palavras:</strong> {fb.lengthFeedback}
                  </FeedbackItem>
                  <FeedbackItem ok={!fb.jargonDetected?.length}>
                    {fb.jargonDetected?.length
                      ? `Jargão detectado (${fb.jargonDetected.join(', ')}): ${fb.jargonFeedback}`
                      : fb.jargonFeedback || 'Linguagem acessível e sem jargão excessivo.'}
                  </FeedbackItem>
                  <FeedbackItem ok={fb.sentenceClarityOk}>{fb.sentenceFeedback}</FeedbackItem>
                  <FeedbackItem ok={fb.hasConcreteExample}>{fb.exampleFeedback}</FeedbackItem>
                </ul>
                {fb.modelAnswer ? (
                  <section style={{ borderTop: '1px solid var(--divider)', paddingTop: 12 }}>
                    <h3 className="qb-overline" style={{ color: 'var(--qb-gold)' }}>Resposta-modelo · {profile.label}</h3>
                    <p style={{ whiteSpace: 'pre-line', font: '400 14px/1.5 var(--font-body)', color: 'var(--text-primary)' }}>{fb.modelAnswer}</p>
                    <small style={{ color: 'var(--text-muted)' }}>Gerada por IA sem conferência com o texto das fontes. Confirme no material antes de memorizar.</small>
                  </section>
                ) : fb.modelAnswerLocked ? (
                  <p style={{ margin: 0, borderTop: '1px solid var(--divider)', paddingTop: 12, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
                    <strong>Resposta-modelo bloqueada.</strong> Ela aparece na 2ª avaliação deste recorte. Reescreva a explicação de memória a partir dos pontos acima e avalie de novo.
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
export { FeynmanLab };
