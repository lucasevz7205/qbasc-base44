import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { IconButton } from '@/components/qb/core/IconButton';
import { Badge } from '@/components/qb/core/Badge';
import { Button } from '@/components/qb/core/Button';
import { describePending } from '@/lib/mind-map-pending';
import { QuestionFilters } from '@/components/qb/questions/QuestionFilters';
import { segmentSummary } from '@/lib/map-keywords';
import { SummaryPinBar, KeywordEditorPanel } from '@/components/qb/mindmap/KeywordEditor';

const H = ({ children }) => (
  <h3 className="qb-overline" style={{ color: 'var(--qb-gold)' }}>
    {children}
  </h3>
);

// Síntese inteira, sem cortes: a palavra prime e as chaves só ganham destaque.
function HighlightedSummary({ summary, prime, keywords, keyStates, activeKey, onKeyHover, onKeyPick, canPick, keyDepth, canExplain }) {
  const parts = React.useMemo(() => segmentSummary(summary, prime, keywords), [summary, prime, keywords]);
  return parts.map((p, i) => {
    if (p.kind === 'prime') return <strong key={i} className="qb-prime-mark" title="Ideia-chave">{p.text}</strong>;
    if (p.kind === 'key') {
      const pickable = Boolean(onKeyPick && canPick?.(p.term));
      const deep = Boolean(keyDepth?.[p.term]);
      const hint = canExplain?.(p.term) ? 'Tocar para o Arquiteto explicar' : deep ? 'Tocar para ver o aprofundamento' : 'Tocar para ver o rótulo';
      return (
        <mark key={i} className="qb-key-mark" data-state={keyStates?.[p.term]} data-active={activeKey === p.term || undefined}
          data-pickable={pickable || undefined} title={pickable ? hint : undefined}
          onClick={pickable ? () => onKeyPick(p.term) : undefined}
          onPointerEnter={() => onKeyHover?.(p.term)} onPointerLeave={() => onKeyHover?.(null)}>{p.text}</mark>
      );
    }
    return <React.Fragment key={i}>{p.text}</React.Fragment>;
  });
}

export default function ConceptPanel({
  nodeId,
  prime,
  keywords,
  keywordEditor = null,
  keyDepth = {},
  keyExplainer = null,
  pickedKey: pickedKeyProp,
  onPickedKeyChange,
  keyStates,
  activeKey,
  onKeyHover,
  summaryLocked = false,
  onRevealSummary,
  evocation,
  title,
  path = [],
  mastery,
  performance,
  summary,
  example,
  trap,
  connections = [],
  sources = [],
  onNavigate,
  onReviewQuestions,
  questionFilter,
  onQuestionFilterChange,
  questionFilterCounts,
  onReviewCards,
  questionCount = 0,
  flashcardCount = 0,
  reviewIncludesChildren = false,
  assessmentQuota,
  onAssessQuestions,
  onAssessCards,
  onGenerateGan,
  onGenerateFlashcards,
  hasPendingFlashcards = false,
  flashcardsLoading = false,
  ganLoading = false,
  ganError = '',
  onOpenGanReview,
  returnTo,
  onReturn,
  onClose,
  style,
}) {
  const tone = mastery && mastery.state;
  const [generationOpen, setGenerationOpen] = React.useState(false);
  const optionsId = React.useId();
  const reviewOptionsId = React.useId();
  const [reviewNode, setReviewNode] = React.useState(null);
  const reviewOpen = reviewNode === nodeId;
  const generating = ganLoading || flashcardsLoading;
  // Escolha de rótulos: trecho selecionado no resumo, palavra destacada tocada e painel de edição.
  const summaryRef = React.useRef(null);
  const [pinSelection, setPinSelection] = React.useState('');
  // A chave tocada pode vir de fora (rótulo clicado no mapa) ou ficar só aqui.
  const [pickedInner, setPickedInner] = React.useState(null);
  const controlled = pickedKeyProp !== undefined;
  const pickedKey = controlled ? pickedKeyProp : pickedInner;
  const pickedRef = React.useRef(pickedKey);
  pickedRef.current = pickedKey;
  const setPickedKey = React.useCallback(v => {
    const next = typeof v === 'function' ? v(pickedRef.current) : v;
    if (onPickedKeyChange) onPickedKeyChange(next);
    if (!controlled) setPickedInner(next);
  }, [onPickedKeyChange, controlled]);
  const [editorOpen, setEditorOpen] = React.useState(false);
  const pinBarRef = React.useRef(null);
  React.useEffect(() => { setPinSelection(''); setPickedInner(null); }, [nodeId, summary]);
  React.useEffect(() => {
    if (pickedKey) pinBarRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [pickedKey]);
  React.useEffect(() => {
    if (!keywordEditor || typeof document === 'undefined') return undefined;
    const onSel = () => {
      const sel = document.getSelection?.();
      const box = summaryRef.current;
      if (!sel || !box || !sel.anchorNode || !box.contains(sel.anchorNode)) return;
      const text = sel.toString();
      if (sel.isCollapsed || !text.trim()) { setPinSelection(''); return; }
      if (!box.contains(sel.focusNode)) return;
      setPickedKey(null);
      setPinSelection(text);
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, [Boolean(keywordEditor)]);
  const clearPin = () => {
    setPinSelection('');
    setPickedKey(null);
    try { document.getSelection?.()?.removeAllRanges(); } catch { /* ignore */ }
  };
  const canEditKeys = Boolean(keywordEditor && !keywordEditor.locked);
  // Chave escondida pela evocação não abre o aprofundamento: ele entregaria a resposta.
  const depthFor = term => (term && keyStates?.[term] !== 'hidden' ? keyDepth?.[term] || '' : '');
  // O Arquiteto explica o rótulo tocado; chave escondida pela evocação também não é explicada.
  const canExplain = term => Boolean(keyExplainer && term && keyStates?.[term] !== 'hidden');
  const canPick = term => canEditKeys || Boolean(depthFor(term)) || canExplain(term);
  const pickKey = term => { setPinSelection(''); setPickedKey(k => (k === term ? null : term)); };
  const shownPicked = pickedKey && keywords?.includes(pickedKey) && canPick(pickedKey) ? pickedKey : null;
  // Explicações do Arquiteto deste nó, por rótulo. Trocar de nó descarta as respostas que ainda chegam.
  const [explains, setExplains] = React.useState({});
  const explainGen = React.useRef(0);
  const inflight = React.useRef(new Set());
  React.useEffect(() => { explainGen.current += 1; inflight.current = new Set(); setExplains({}); }, [nodeId, summary]);
  const runExplain = React.useCallback(term => {
    if (!keyExplainer || inflight.current.has(term)) return;
    const gen = explainGen.current;
    inflight.current.add(term);
    setExplains(m => ({ ...m, [term]: { status: 'loading' } }));
    Promise.resolve()
      .then(() => keyExplainer.load(term))
      .then(data => { if (gen === explainGen.current) setExplains(m => ({ ...m, [term]: { status: 'done', data } })); })
      .catch(err => { if (gen === explainGen.current) setExplains(m => ({ ...m, [term]: { status: 'error', error: err?.message || '' } })); })
      .finally(() => { if (gen === explainGen.current) inflight.current.delete(term); });
  }, [keyExplainer]);
  React.useEffect(() => {
    const term = shownPicked;
    if (!term || !canExplain(term) || explains[term]) return;
    const hit = keyExplainer.cached?.(term);
    if (hit) { setExplains(m => ({ ...m, [term]: { status: 'done', data: hit } })); return; }
    runExplain(term);
  }, [shownPicked, keyExplainer, explains]);
  const explainFor = term => {
    if (!canExplain(term)) return null;
    const e = explains[term] || { status: 'loading' };
    return e.status === 'error' ? { ...e, onRetry: () => { setExplains(m => { const n = { ...m }; delete n[term]; return n; }); } } : e;
  };
  return (
    <aside className="qb-panel" aria-label={`Conceito: ${title}`} style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', ...style }}>
      {returnTo && (
        <button
          onClick={onReturn}
          className="qb-navlink"
          style={{
            height: 44,
            borderRadius: 0,
            justifyContent: 'flex-start',
            padding: '0 20px',
            borderBottom: '1px solid var(--divider)',
            background: 'rgba(242,199,110,.06)',
            color: 'var(--qb-gold-bright)',
            width: '100%',
          }}
        >
          <Icon name="corner-up-left" size={16} />
          Voltar à {returnTo}
        </button>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, padding: 24, overflowY: 'auto' }}>
        <header style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, font: '400 13px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
              {path.map((p, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Icon name="chevron-right" size={13} />}
                  <span>{p}</span>
                </React.Fragment>
              ))}
            </div>
            {onClose && <IconButton icon="x" label="Fechar painel" size="sm" onClick={onClose} />}
          </div>
          <h2 style={{ font: '600 26px/1.2 var(--font-heading)', color: 'var(--text-primary)' }}>{title}</h2>
          {mastery && (
            <div>
              <Badge tone={tone === 'progress' ? 'attention' : tone}>{mastery.text}</Badge>
            </div>
          )}
        </header>
        {prime && (
          <div className="qb-prime-card" role="note" aria-label={`Ideia-chave: ${prime}`}>
            <Icon name="astrolabe" size={18} color="var(--qb-gold-bright)" />
            <span className="qb-prime-card__label">Ideia-chave</span>
            <span className="qb-prime-card__text">{prime}</span>
          </div>
        )}
        {evocation}
        {summary && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <H>Resumo</H>
              {keywordEditor && !summaryLocked && (
                <Button size="sm" variant="secondary" icon="pencil" aria-expanded={editorOpen}
                  onClick={() => setEditorOpen(v => !v)}>
                  {editorOpen ? 'Fechar rótulos' : 'Editar rótulos'}
                </Button>
              )}
            </div>
            {keywordEditor && !summaryLocked && editorOpen && <KeywordEditorPanel key={nodeId} editor={keywordEditor} />}
            {summaryLocked ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
                <p style={{ font: '400 14px/1.55 var(--font-body)', color: 'var(--text-muted)' }}>
                  {evocation
                    ? 'A síntese fica guardada enquanto você evoca. Ela abre a partir da 2ª tentativa, com as chaves que você lembrou em verde.'
                    : 'A síntese está oculta pelo menu de evocação.'}
                </p>
                {!evocation && onRevealSummary && (
                  <Button size="sm" variant="secondary" icon="eye" onClick={onRevealSummary}>
                    Mostrar resumo
                  </Button>
                )}
              </div>
            ) : (
              <>
                <p ref={summaryRef} style={{ font: '400 16px/1.65 var(--font-body)', color: 'var(--text-secondary)', maxWidth: 'var(--measure)', whiteSpace: 'pre-wrap' }}>
                  {prime || keywords?.length
                    ? <HighlightedSummary summary={summary} prime={prime} keywords={keywords} keyStates={keyStates} activeKey={activeKey} onKeyHover={onKeyHover} onKeyPick={pickKey} canPick={canPick} keyDepth={keyDepth} canExplain={canExplain} />
                    : summary}
                </p>
                <div ref={pinBarRef}>
                  <SummaryPinBar editor={keywordEditor} selection={pinSelection} picked={shownPicked} depth={depthFor(shownPicked)} explain={explainFor(shownPicked)} onDone={clearPin} />
                </div>
              </>
            )}
          </section>
        )}
        {example && !summaryLocked && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <H>Exemplo</H>
            <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--surface-sunken)', font: '400 15px/1.6 var(--font-body)', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
              {example}
            </div>
          </section>
        )}
        {trap && !summaryLocked && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <H>Pegadinha</H>
            <p style={{ font: '400 15px/1.6 var(--font-body)', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{trap}</p>
          </section>
        )}
        {connections.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <H>Conexões</H>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {connections.map((c) => (
                <button key={c.id} className="qb-chip" onClick={() => onNavigate && onNavigate(c.id)}>
                  {c.relation && <span style={{ color: 'var(--text-muted)' }}>{c.relation}</span>}
                  {c.label}
                  <Icon name="arrow-right" size={14} />
                </button>
              ))}
            </div>
          </section>
        )}
        {(onReviewQuestions || onReviewCards || onGenerateGan || onGenerateFlashcards) && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <H>Revisão ativa</H>
            {(onGenerateGan || onGenerateFlashcards) && (
              <>
                <Button icon="astrolabe" iconRight={generationOpen ? 'chevron-up' : 'chevron-down'}
                  aria-expanded={generationOpen} aria-controls={optionsId} loading={generating}
                  onClick={() => setGenerationOpen(value => !value)} fullWidth>
                  {generating ? 'Gerando…' : 'Gerar'}
                </Button>
                <div id={optionsId} hidden={!generationOpen}>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {onGenerateGan && <Button variant="secondary" icon="list-checks" disabled={generating} onClick={onGenerateGan} fullWidth>Escolher quantidade de questões</Button>}
                    {onGenerateFlashcards && <Button variant="secondary" icon="layers" disabled={generating} onClick={onGenerateFlashcards}
                      aria-haspopup={hasPendingFlashcards ? 'dialog' : undefined} fullWidth>
                      {hasPendingFlashcards ? 'Revisar flashcards pendentes' : 'Gerar e gravar flashcards'}
                    </Button>}
                  </div>
                </div>
              </>
            )}
            {ganError && (
              <div role="alert" style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--state-incorrect-bg)', border: '1px solid rgba(238,138,124,.4)', font: '400 13px/1.45 var(--font-body)', color: 'var(--state-incorrect)' }}>
                {ganError}
              </div>
            )}
            {onOpenGanReview && (
              <Button variant="secondary" icon="list-checks" aria-haspopup="dialog" onClick={onOpenGanReview} fullWidth>
                Ver revisão GAN deste nó
              </Button>
            )}
            {(onReviewQuestions || onReviewCards) && (
              <>
                <Button variant="secondary" icon="layers" iconRight={reviewOpen ? 'chevron-up' : 'chevron-down'}
                  aria-expanded={reviewOpen} aria-controls={reviewOptionsId}
                  onClick={() => setReviewNode(reviewOpen ? null : nodeId)} fullWidth>
                  Revisar este conceito
                </Button>
                <div id={reviewOptionsId} hidden={!reviewOpen}>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {reviewIncludesChildren && <small style={{ color: 'var(--text-muted)' }}>Inclui itens vinculados aos sub-ramos.</small>}
                    <Button variant="secondary" icon="layers" disabled={!flashcardCount} onClick={onReviewCards} fullWidth>
                      Flashcards ({flashcardCount})
                    </Button>
                    {onQuestionFilterChange && questionCount > 0 && (
                      <>
                        <small style={{ color: 'var(--text-muted)' }}>Filtro da rodada de questões:</small>
                        <QuestionFilters value={questionFilter} onChange={onQuestionFilterChange} counts={questionFilterCounts} />
                      </>
                    )}
                    <Button variant="secondary" icon="list-checks" disabled={!questionCount || (questionFilterCounts && questionFilterCounts[questionFilter || 'all'] === 0)} onClick={onReviewQuestions} fullWidth>
                      Questões ({questionFilterCounts && questionFilter && questionFilter !== 'all' ? questionFilterCounts[questionFilter] : questionCount})
                    </Button>
                    {assessmentQuota > 1 && (onAssessQuestions || onAssessCards) && (
                      <>
                        <small style={{ color: 'var(--text-muted)' }}>Amostra de avaliação ({assessmentQuota} itens, 1 por parte antes de repetir):</small>
                        <Button variant="secondary" icon="list-checks" disabled={!questionCount} onClick={onAssessQuestions} fullWidth>
                          Avaliar com questões
                        </Button>
                        <Button variant="secondary" icon="layers" disabled={!flashcardCount} onClick={onAssessCards} fullWidth>
                          Avaliar com flashcards
                        </Button>
                      </>
                    )}
                    {!flashcardCount && !questionCount && <small style={{ color: 'var(--text-muted)' }}>Este conceito ainda não tem itens vinculados.</small>}
                  </div>
                </div>
              </>
            )}
          </section>
        )}
        {sources.length > 0 && (
          // Chave com prefixo: o cartão de evocação é irmão deste bloco e também muda com o nó. Chaves
          // iguais entre irmãos fazem o React deixar o cartão antigo na tela (campo travado, resposta presa).
          <details key={`fontes:${nodeId}`}>
            <summary className="qb-overline" style={{ color: 'var(--qb-gold)', cursor: 'pointer', padding: '6px 0' }}>
              Fontes ({sources.length})
            </summary>
            <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {sources.map((s, i) => {
                const label = typeof s === 'object' && s !== null ? s.label : s;
                return (
                  <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', font: '400 13px/1.45 var(--font-mono)', color: 'var(--text-muted)' }}>
                    <Icon name="file-text" size={14} style={{ marginTop: 2 }} />
                    {label}
                  </li>
                );
              })}
            </ul>
          </details>
        )}
        {performance && (
          <section aria-label="Aproveitamento do nó" style={{ display: 'grid', gap: 8 }}>
            <H>Aproveitamento{performance.includesChildren ? ' · inclui sub-ramos' : ''}</H>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {[
                ['Questões', performance.questions],
                ['Flashcards', performance.flashcards],
              ].map(([label, stats]) => (
                <div key={label} style={{ background: 'var(--surface-sunken)', padding: 10, borderRadius: 10, display: 'grid', gap: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                  {stats.rate === null ? <small>Sem evidência</small> : <>
                    <strong style={{ color: 'var(--state-' + (stats.status === 'progress' ? 'progress' : stats.status) + ')' }}>{Math.round(stats.rate)}%</strong>
                    <small>{stats.correct}/{stats.total} {label === 'Questões' ? 'respostas válidas' : 'avaliações'}</small>
                  </>}
                </div>
              ))}
            </div>
            {performance.remaining > 0 && (
              <small style={{ color: 'var(--text-secondary)', font: '500 12px/1.4 var(--font-mono)' }}>{describePending(performance)}</small>
            )}
            <small style={{ color: 'var(--text-muted)' }}>Questões em branco ficam fora do cálculo. Em flashcards, Bom e Fácil contam como acerto.</small>
          </section>
        )}
      </div>
    </aside>
  );
}
export { ConceptPanel };