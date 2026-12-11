import React from 'react';
import { Badge } from '@/components/qb/core/Badge';
import { Button } from '@/components/qb/core/Button';
import { CERTAINTY_REASONS, ERROR_ORIGINS } from '@/lib/question-feedback';

export function ErrorReflection({ saved, busy, error, anchor, onSave, initialDraft, onDraftChange, highConfidence = false }) {
  const fieldId = React.useId();
  const [draft, setDraft] = React.useState(() => initialDraft || { origin: '', text: '', certainty: '' });
  const { origin, text, certainty = '' } = draft;
  const updateDraft = patch => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onDraftChange?.(next);
  };
  const resultRef = React.useRef(null);
  const savedId = saved?.id;
  React.useEffect(() => {
    if (savedId) resultRef.current?.focus({ preventScroll: true });
  }, [savedId]);

  const label = originId => ERROR_ORIGINS[originId] || originId;
  return (
    <div ref={anchor} tabIndex={-1} aria-label="Justificativa do erro" style={{ scrollMarginBlock: '12px 116px' }}>
      {saved ? (
        <div ref={resultRef} tabIndex={-1} role="status" style={{ display: 'grid', gap: 8, overflowWrap: 'anywhere' }}>
          <div><Badge tone="correct" icon="check">Justificativa salva</Badge></div>
          <span><strong>Origem do erro</strong> · {label(saved.origem)}</span>
          {saved.porqueCerteza && <span><strong>Por que eu tinha certeza</strong> · {CERTAINTY_REASONS[saved.porqueCerteza] || saved.porqueCerteza}</span>}
          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{saved.texto}</p>
        </div>
      ) : (
        <fieldset disabled={busy} style={{ display: 'grid', gap: 10, margin: 0, padding: 0, border: 0, minWidth: 0 }}>
          <legend style={{ marginBottom: 8 }}>De onde veio o erro?</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Object.entries(ERROR_ORIGINS).map(([id, description]) => (
              <label key={id} className="qb-btn qb-btn--secondary qb-btn--sm"
                style={{ gap: 8, minHeight: 44, whiteSpace: 'normal', cursor: 'pointer',
                  borderColor: origin === id ? 'var(--qb-gold)' : undefined,
                  background: origin === id ? 'var(--surface-hover)' : undefined }}>
                <input type="radio" name={fieldId + '-origem'} value={id} checked={origin === id} onChange={() => updateDraft({ origin: id })}
                  style={{ accentColor: 'var(--qb-gold)' }} />
                {description}
              </label>
            ))}
          </div>
          {highConfidence && (
            <div role="group" aria-label="Por que você tinha certeza?" style={{ display: 'grid', gap: 8 }}>
              <span><strong>Você marcou confiança alta.</strong> Por que tinha certeza?</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {Object.entries(CERTAINTY_REASONS).map(([id, description]) => (
                  <label key={id} className="qb-btn qb-btn--secondary qb-btn--sm"
                    style={{ gap: 8, minHeight: 44, whiteSpace: 'normal', cursor: 'pointer',
                      borderColor: certainty === id ? 'var(--qb-gold)' : undefined,
                      background: certainty === id ? 'var(--surface-hover)' : undefined }}>
                    <input type="radio" name={fieldId + '-certeza'} value={id} checked={certainty === id} onChange={() => updateDraft({ certainty: id })}
                      style={{ accentColor: 'var(--qb-gold)' }} />
                    {description}
                  </label>
                ))}
              </div>
            </div>
          )}
          <label htmlFor={fieldId}>Por que você errou e qual é a regra correta?</label>
          <textarea id={fieldId} className="qb-input" rows={3} maxLength={2000} value={text} onChange={event => updateDraft({ text: event.target.value })}
            style={{ minHeight: 84, resize: 'vertical', scrollMarginBlock: '12px 116px' }} />
          {error && <p role="alert" style={{ margin: 0 }}>{error}</p>}
          <div>
            <Button icon="check" loading={busy} disabled={!origin || !text.trim() || (highConfidence && !certainty)} onClick={() => onSave({ origin, text, certainty, highConfidence })}>Salvar justificativa</Button>
          </div>
          <small style={{ color: 'var(--text-muted)' }}>Salve a justificativa para avançar.</small>
        </fieldset>
      )}
    </div>
  );
}
