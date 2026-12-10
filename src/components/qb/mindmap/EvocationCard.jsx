import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';
import { keywordHint, recalledKeywords } from '@/lib/map-keywords';

export const EMPTY_EVOCATION = { answer: '', attempts: 0, recalled: [], hints: {}, pistas: {}, feedback: null };

/** A síntese abre a partir da 2ª tentativa, ou quando todas as chaves já foram evocadas. */
export const evocationUnlocked = (state, keywords) =>
  state.attempts >= 2 || (keywords.length > 0 && keywords.every(k => state.recalled.includes(k)));

/** Pistas em ordem: pergunta do Arquiteto (se houver), iniciais e, por último, a frase com lacuna. */
const hintSteps = (keyword, summary, pista) => [pista, keywordHint(keyword, summary, 1), keywordHint(keyword, summary, 2)].filter(Boolean);

export function EvocationCard({ keywords, summary, state, onChange, onEvaluate, primeIsItem = false }) {
  const [answer, setAnswer] = React.useState(() => state.answer || '');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const missing = keywords.filter(k => !state.recalled.includes(k));
  const unlocked = evocationUnlocked(state, keywords);
  const current = missing[0];
  const steps = current ? hintSteps(current, summary, state.pistas[current]) : [];
  const shown = current ? Math.min(state.hints[current] || 0, steps.length) : 0;
  const canCheck = answer.trim().length >= 3 && !loading;

  const merge = (found, extra = {}) => onChange({
    ...state, answer, ...extra, attempts: state.attempts + 1,
    recalled: [...new Set([...state.recalled, ...found])],
  });

  const checkLocal = () => merge([...recalledKeywords(answer, keywords)]);

  const checkArchitect = async () => {
    setLoading(true); setError('');
    try {
      const fb = await onEvaluate(answer, state.attempts + 1);
      const found = fb.items.filter(i => i.lembrado).map(i => i.chave);
      const pistas = { ...state.pistas };
      for (const i of fb.items) if (!i.lembrado && i.pista) pistas[i.chave] = i.pista;
      merge([...recalledKeywords(answer, keywords), ...found], { feedback: fb, pistas });
    } catch (e) {
      setError(e?.message || 'O Arquiteto não respondeu agora. Use a conferência rápida ou tente de novo.');
    } finally { setLoading(false); }
  };

  return (
    <section className="qb-evoke" aria-label="Evocação">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <h3 className="qb-overline" style={{ color: 'var(--qb-gold)' }}>Evocar</h3>
        <span className="qb-evoke__progress" aria-live="polite">{state.recalled.filter(k => keywords.includes(k)).length} de {keywords.length} chaves evocadas</span>
      </div>
      <label className="qb-evoke__note" htmlFor="qb-evoke-answer">
        {primeIsItem
          ? 'Escreva com suas palavras a ideia-chave e o que este nó diz. Sinônimos contam.'
          : 'Partindo da ideia-chave, escreva com suas palavras o que este nó diz. Sinônimos contam.'}
      </label>
      <textarea
        id="qb-evoke-answer"
        value={answer}
        maxLength={3000}
        onChange={e => setAnswer(e.currentTarget.value)}
        onBlur={() => { if (answer !== state.answer) onChange({ ...state, answer }); }}
        onKeyDown={e => { if (e.key !== 'Escape') e.stopPropagation(); }}
        placeholder="O que você lembra?"
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {onEvaluate && (
          <Button size="sm" icon="astrolabe" loading={loading} disabled={!canCheck} onClick={checkArchitect}>
            Corrigir com O Arquiteto
          </Button>
        )}
        <Button size="sm" variant={onEvaluate ? 'secondary' : 'primary'} icon="check" disabled={!canCheck} onClick={checkLocal}>
          Conferir rápido
        </Button>
        {state.attempts > 0 && current && shown < steps.length && (
          <Button size="sm" variant="ghost" icon="lightbulb"
            onClick={() => onChange({ ...state, answer, hints: { ...state.hints, [current]: shown + 1 } })}>
            {shown ? 'Outra pista' : 'Pedir pista'}
          </Button>
        )}
      </div>
      {error && <p role="alert" className="qb-evoke__note" style={{ color: 'var(--state-incorrect)' }}>{error}</p>}
      {state.feedback && (
        <div className="qb-evoke__note" style={{ display: 'grid', gap: 6 }}>
          {state.feedback.acertos && <p><Icon name="circle-check" size={14} color="var(--state-correct)" /> {state.feedback.acertos}</p>}
          {state.feedback.imprecisao && <p><Icon name="triangle-alert" size={14} color="var(--state-incorrect)" /> {state.feedback.imprecisao}</p>}
          {missing.length > 0 && state.feedback.direcao && <p><Icon name="compass" size={14} color="var(--qb-gold)" /> {state.feedback.direcao}</p>}
        </div>
      )}
      {shown > 0 && current && (
        <p className="qb-evoke__hint" aria-live="polite"><strong>Pista:</strong> {steps[shown - 1]}</p>
      )}
      {state.attempts > 0 && !missing.length && (
        <p className="qb-evoke__note" style={{ color: 'var(--state-correct)' }}>Todas as chaves deste nó vieram. A síntese está aberta para conferir.</p>
      )}
      {state.attempts === 1 && missing.length > 0 && !unlocked && (
        <p className="qb-evoke__note">Reescreva buscando a relação que faltou. A síntese abre na próxima tentativa.</p>
      )}
    </section>
  );
}