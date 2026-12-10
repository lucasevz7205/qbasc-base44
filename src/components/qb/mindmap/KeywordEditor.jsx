import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';

/**
 * Barra que aparece sob o resumo: fixa o trecho selecionado como rótulo
 * ou mostra a palavra destacada que foi tocada, com o aprofundamento da chave
 * (quando houver) e o botão de tirar do mapa.
 */
export function SummaryPinBar({ editor, selection, picked, depth = '', onDone }) {
  const canEdit = Boolean(editor && !editor.locked);
  if (picked) {
    if (!depth && !canEdit) return null;
    const remove = canEdit && (
      <Button size="sm" variant="secondary" icon="x" disabled={editor.saving}
        onClick={() => { editor.onUnpin(picked); onDone(); }}>Tirar do mapa</Button>
    );
    if (!depth) {
      return (
        <div className="qb-keyedit__bar" role="group" aria-label="Rótulo do mapa">
          <span className="qb-keyedit__quote">“{picked}”</span>
          {remove}
        </div>
      );
    }
    return (
      <div className="qb-keyedit__bar qb-keyedit__bar--deep" role="group" aria-label={`Rótulo do mapa: ${picked}`}>
        <span className="qb-keyedit__quote">“{picked}”</span>
        <span className="qb-keyedit__depth-label">Aprofundamento</span>
        <p className="qb-keyedit__depth">{depth}</p>
        {remove}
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
