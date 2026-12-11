import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';

/** Explicação do Arquiteto para o rótulo tocado: carregando, pronta ou com erro. */
function ArchitectExplain({ explain }) {
  if (!explain) return null;
  const { status, data, error, onRetry } = explain;
  return (
    <div className="qb-keyedit__explain" aria-live="polite" aria-busy={status === 'loading' || undefined}>
      <span className="qb-keyedit__depth-label qb-keyedit__explain-label">
        <Icon name="astrolabe" size={14} />O Arquiteto explica
      </span>
      {status === 'loading' && <p className="qb-keyedit__explain-wait">O Arquiteto está explicando este rótulo…</p>}
      {status === 'error' && (
        <>
          <p className="qb-keyedit__why" role="status">{error || 'Não foi possível explicar agora.'}</p>
          {onRetry && <Button size="sm" variant="secondary" icon="rotate-ccw" onClick={onRetry}>Tentar de novo</Button>}
        </>
      )}
      {status === 'done' && data && (
        <>
          <p className="qb-keyedit__depth">{data.explicacao}</p>
          {data.naProva && (
            <p className="qb-keyedit__depth"><strong className="qb-keyedit__explain-tag">Na prova:</strong> {data.naProva}</p>
          )}
          {data.suficiente === false && (
            <p className="qb-keyedit__note">O material deste nó não vai além disso. Para aprofundar, use o tutor ou o Feynman como revisão.</p>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Barra que aparece sob o resumo: fixa o trecho selecionado como rótulo
 * ou mostra a palavra destacada que foi tocada, com o aprofundamento da chave
 * (quando houver) e a explicação do Arquiteto. Tirar do mapa fica só no painel
 * "Editar rótulos".
 */
export function SummaryPinBar({ editor, selection, picked, depth = '', explain = null, onDone }) {
  const canEdit = Boolean(editor && !editor.locked);
  if (picked) {
    if (!depth && !explain && !canEdit) return null;
    return (
      <div className="qb-keyedit__bar qb-keyedit__bar--deep" role="group" aria-label={`Rótulo do mapa: ${picked}`}>
        <span className="qb-keyedit__quote">“{picked}”</span>
        {depth && (
          <>
            <span className="qb-keyedit__depth-label">Aprofundamento</span>
            <p className="qb-keyedit__depth">{depth}</p>
          </>
        )}
        <ArchitectExplain explain={explain} />
        {!depth && !explain && (
          <p className="qb-keyedit__note">Para tirar ou trocar este rótulo, use “Editar rótulos”.</p>
        )}
      </div>
    );
  }
  if (!canEdit || !selection) return null;
  const check = editor.check(selection);
  return (
    <div className="qb-keyedit__bar" role="group" aria-label="Fixar rótulo">
      <span className="qb-keyedit__quote">“{check.text || selection.trim()}”</span>
      {check.ok
        ? <Button size="sm" variant="primary" icon="plus" disabled={editor.saving}
            onClick={() => { editor.onPin(check.text); onDone(); }}>Fixar como rótulo</Button>
        : <span className="qb-keyedit__why">{check.reason}</span>}
    </div>
  );
}

/** Painel "Editar rótulos": liga e desliga sugestões da IA, tira as próprias, volta à sugestão. */
export function KeywordEditorPanel({ editor }) {
  const [draft, setDraft] = React.useState('');
  const [msg, setMsg] = React.useState('');
  if (!editor) return null;
  const { ai, current, removed, locked, canReset, saving, error } = editor;
  const removedSet = new Set(removed);
  const own = current.filter(k => !ai.includes(k));
  const submit = e => {
    e.preventDefault();
    const check = editor.check(draft);
    if (!check.ok) { setMsg(check.reason); return; }
    editor.onPin(check.text);
    setDraft('');
    setMsg('');
  };
  if (locked) {
    return <p className="qb-keyedit__note">Os rótulos estão escondidos pela evocação. Desligue a evocação para editá-los.</p>;
  }
  return (
    <div className="qb-keyedit" aria-busy={saving || undefined}>
      {ai.length > 0 && (
        <div className="qb-keyedit__group">
          <span className="qb-keyedit__label">Sugestão da IA</span>
          <div className="qb-keyedit__chips">
            {ai.map(k => {
              const on = !removedSet.has(k);
              return (
                <button key={k} type="button" className="qb-keyedit__chip" data-on={on || undefined} aria-pressed={on}
                  disabled={saving || (!on && current.length >= 8)}
                  title={on ? 'Tocar para tirar do mapa' : 'Tocar para voltar ao mapa'}
                  onClick={() => (on ? editor.onUnpin(k) : editor.onPin(k))}>
                  <Icon name={on ? 'eye' : 'eye-off'} size={14} />{k}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="qb-keyedit__group">
        <span className="qb-keyedit__label">Seus rótulos</span>
        {own.length ? (
          <div className="qb-keyedit__chips">
            {own.map(k => (
              <span key={k} className="qb-keyedit__chip" data-on="true" data-own="true">
                {k}
                <button type="button" className="qb-keyedit__remove" aria-label={`Tirar “${k}” do mapa`} disabled={saving}
                  onClick={() => editor.onUnpin(k)}><Icon name="x" size={13} /></button>
              </span>
            ))}
          </div>
        ) : <p className="qb-keyedit__note">Selecione um trecho do resumo para fixá-lo como rótulo, ou digite abaixo.</p>}
      </div>
      <form className="qb-keyedit__add" onSubmit={submit}>
        <input value={draft} onChange={e => { setDraft(e.target.value); setMsg(''); }} placeholder="Trecho exato do resumo"
          aria-label="Trecho do resumo para fixar como rótulo" maxLength={80} />
        <Button size="sm" variant="secondary" icon="plus" type="submit" disabled={saving || !draft.trim()}>Fixar</Button>
      </form>
      {(msg || error) && <p className="qb-keyedit__why" role="status">{msg || error}</p>}
      {canReset && (
        <Button size="sm" variant="ghost" icon="rotate-ccw" disabled={saving} onClick={editor.onReset}>
          Voltar à sugestão da IA
        </Button>
      )}
    </div>
  );
}
