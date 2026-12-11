import { useMapGeneration } from '@/lib/map-generation';
import { MapImport } from '@/components/qb/mindmap/MapImport';
import React from 'react';
import { useServerFn } from '@tanstack/react-start';
import { MindMapCanvas } from '@/components/qb/mindmap/MindMapCanvas';
import { ConceptPanel } from '@/components/qb/mindmap/ConceptPanel';
import { GanPackageDialog } from '@/components/qb/mindmap/GanPackageDialog';
import { GanReviewDialog } from '@/components/qb/mindmap/GanReviewDialog';
import { NodeFlashcardReviewDialog } from '@/components/qb/mindmap/NodeFlashcardReviewDialog';
import { StudyTopicPicker } from '@/components/qb/study/StudyTopicPicker';
import { TrainingRadial } from '@/components/qb/navigation/TrainingRadial';
import { EmptyState } from '@/components/qb/data/EmptyState';
import { Panel } from '@/components/qb/core/Panel';
import { Badge } from '@/components/qb/core/Badge';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';
import { subjectIconName } from '@/lib/subject-icons';
import { useRealStudy } from '@/lib/qb-real-data';
import { StudyClockControls } from '@/components/qb/study/StudyClock';
import { useStudyActivity } from '@/lib/StudyClockContext';
import { conceptReviewItems } from '@/lib/concept-review';
import { mapNodePerformance } from '@/lib/mind-map-performance';
import { buildNodeAssessment } from '@/lib/mind-map-quota';
import { generateMindMapFlashcards, generateMindMapGanQuestions, evaluateMapEvocation, explainMapKeyword } from '@/lib/server-fns';
import { explainCacheKey, readExplain, writeExplain } from '@/lib/keyword-explain-cache';
import { EvocationCard, EMPTY_EVOCATION, evocationUnlocked } from '@/components/qb/mindmap/EvocationCard';
import { primeChain, readOpened, rememberOpened } from '@/lib/prime-chain';
import { evocationItems, suggestEvocation, configToEvoke } from '@/lib/evocation-items';
import { TrainedSuggestion } from '@/components/qb/mindmap/TrainedSuggestion';
import { EvocationMenu, EVOCATION_OFF, readEvocationConfig, saveEvocationConfig } from '@/components/qb/mindmap/EvocationMenu';
import { keywordHint } from '@/lib/map-keywords';
import { effectiveKeywords, effectivePrime, pinKeyword, unpinKeyword, checkPin, checkPrime, setPrime, isDefaultChoice } from '@/lib/keyword-choice-logic';
import { useKeywordChoices } from '@/lib/use-keyword-choices';
import { approvePersonalMapGan } from '@/lib/study-accounts';
import { buildNodeFlashcardRecord, canPersistFlashcardCandidate } from '@/lib/node-flashcards';
import { approveGanReview, runGanRound } from '@/lib/gan-review';
import { GAN_NODE_LIMIT, centralGanRound, buildGanSource, buildGanQuestionRecord } from '@/lib/gan-queue';
import { computeGanKeyMix } from '@/lib/mindmap-gan';
import { splitDifficultyMix } from '@/lib/question-difficulty';
import { QUESTION_FILTERS, pickQuestionRound } from '@/lib/study-session-rules';

export default function MindMapView({
  topicId: topicIdProp,
  studyTopicId,
  onTopic,
  recents = [],
  mapCounts = {},
  pendingReviews = [],
  selected,
  setSelected,
  returnTo,
  onReturn,
  sessionReturn,
  go,
  radialOpen: radialOpenProp,
  setRadialOpen: setRadialOpenProp,
}) {
  const { QB_DATA: D, QB_EDITAL: E, save, importMap, isAdmin, cacheGanQuestions, saveNodeFlashcard, architectAccess, accountId } = useRealStudy();
  const evaluateEvocationFn = useServerFn(evaluateMapEvocation);
  const explainKeyFn = useServerFn(explainMapKeyword);
  const [evoConfig, setEvoConfig] = React.useState(EVOCATION_OFF);
  const [revealedSummaries, setRevealedSummaries] = React.useState({});
  const [showOrbit, setShowOrbit] = React.useState(true);
  const [evo, setEvo] = React.useState({});
  const [activeKey, setActiveKey] = React.useState(null);
  // Chave tocada (no resumo ou no mapa), guardada com o nó: trocar de nó a fecha.
  const [pickedKeyAt, setPickedKeyAt] = React.useState(null);
  React.useEffect(() => {
    setEvoConfig(readEvocationConfig());
    try {
      setShowOrbit(localStorage.getItem('qb-rotulos') !== '0');
    } catch { /* sem armazenamento local */ }
  }, []);
  const updateEvoConfig = (next) => {
    saveEvocationConfig(next);
    setEvoConfig(next);
    if (next.enabled && next.hideSummary) setRevealedSummaries({});
  };
  const toggleOrbit = () => setShowOrbit(v => {
    try { localStorage.setItem('qb-rotulos', v ? '0' : '1'); } catch { /* ignore */ }
    return !v;
  });
  const generateGanFn = useServerFn(generateMindMapGanQuestions);
  const approvePersonalGanFn = useServerFn(approvePersonalMapGan);
  const generateFlashcardsFn = useServerFn(generateMindMapFlashcards);
  const [flashcardReviewOpen, setFlashcardReviewOpen] = React.useState(false);
  const flashcardFocus = React.useRef(null);
  const [ganPackageNode, setGanPackageNode] = React.useState(null);
  const [ganReviewOpen, setGanReviewOpen] = React.useState(false);
  const ganReviewFocus = React.useRef(null);
  const ganReviewButton = React.useRef(null);
  const { flashcardsLoading, setFlashcardsLoading, flashcardReviews, setFlashcardReviews, ganLoading, setGanLoading, ganError, setGanError, ganReviews, setGanReviews, ganTask, setNotice } = useMapGeneration();
  const [mapMaximized, setMapMaximized] = React.useState(false);
  const [questionFilter, setQuestionFilter] = React.useState('all');
  const [showPanelInMax, setShowPanelInMax] = React.useState(true);

  const allSubjects = D.studySubjects?.length ? D.studySubjects : E.subjects || [];
  const foundMapByNode =
    selected && selected !== '__no_map__'
      ? D.mindMaps.find(m => m.id === selected || m.nodes.some(n => n.id === selected))
      : null;

  const topicId = topicIdProp || studyTopicId || foundMapByNode?.topicId;

  const subj =
    allSubjects.find(s => s.topics.some(t => t.id === topicId)) ||
    D.studySubjects?.find(s => s.topics.some(t => t.id === topicId));
  const topic = subj && subj.topics.find(t => t.id === topicId);

  const [localRadialOpen, setLocalRadialOpen] = React.useState(!topicId);
  const isRadialOpen = radialOpenProp !== undefined ? radialOpenProp : localRadialOpen;
  const setRadialOpen = setRadialOpenProp || setLocalRadialOpen;

  const [radialSel, setRadialSel] = React.useState({ subjectId: null, topicId: null });
  React.useEffect(() => {
    if (isRadialOpen || !topicId) setRadialSel({ subjectId: null, topicId: null });
  }, [isRadialOpen, topicId]);

  // Lookup map strictly for the chosen topicId (v3: never silently fall back to another topic's map)
  const chosen = (foundMapByNode?.topicId===topicId && foundMapByNode) || D.mindMaps.find(m => m.topicId === topicId) || null;
  const performance = React.useMemo(() => chosen ? mapNodePerformance({
    nodes: chosen.nodes,
    rootId: chosen.id,
    topicId: chosen.topicId,
    questions: D.questions,
    flashcards: D.flashcards,
    reviews: D.reviews,
  }) : new Map(), [chosen, D.questions, D.flashcards, D.reviews]);
  const nodes = React.useMemo(() => (chosen?.nodes || []).map(item => {
    const stats = performance.get(item.id);
    return { ...item, mastery: stats?.status, performance: stats };
  }), [chosen, performance]);

  const targetNodeId =
    !selected || selected === chosen?.id
      ? chosen?.id
      : nodes.some(n => n.id === selected)
        ? selected
        : foundMapByNode && foundMapByNode.id !== chosen?.id
          ? chosen?.id
          : selected;

  const node = chosen ? nodes.find(n => n.id === targetNodeId) || null : null;
  const keywordChoices = useKeywordChoices(chosen?.topicId);
  const review = React.useMemo(
    () => (chosen && node ? conceptReviewItems(chosen, node.id, D.questionBank, D.flashcards) : { questionIds: [], cardIds: [], includesChildren: false }),
    [chosen, node, D.questionBank, D.flashcards],
  );
  const filterCounts = React.useMemo(
    () => Object.fromEntries(QUESTION_FILTERS.map(({ id }) =>
      [id, pickQuestionRound(D.questionBank, { questionIds: review.questionIds, filter: id }, { unique: true }).length])),
    [D.questionBank, review.questionIds],
  );
  useStudyActivity('maps', !isRadialOpen && node ? chosen.id : null);

  React.useEffect(() => {
    setGanError('');
    setFlashcardReviewOpen(false);
  }, [node?.id, isRadialOpen]);
  const flashcardReview = flashcardReviews[node?.id];
  const hasPendingFlashcards = Boolean(flashcardReview?.some(item => item.status !== 'saved' && item.status !== 'discarded'));

  const mapId = chosen?.id;
  // Ramos abertos nesta sessão de estudo: a prime deles fica em evidência no mapa.
  const [openedNodes, setOpenedNodes] = React.useState({});
  React.useEffect(() => {
    if (!mapId || !node?.id) return;
    const list = rememberOpened(mapId, node.id);
    setOpenedNodes(all => (all[mapId]?.length === list.length ? all : { ...all, [mapId]: list }));
  }, [mapId, node?.id]);
  const openedHere = openedNodes[mapId] || (mapId ? readOpened(mapId) : []);
  const ganReview = ganReviews[mapId];
  const ganReviewPending = Boolean(ganReview?.entries.some(entry => entry.status === 'pending'));
  const openGanReview = React.useCallback(event => {
    ganReviewFocus.current = event.currentTarget;
    setGanReviewOpen(true);
  }, []);
  const newGanReview = (entries, anchor, requested) => {
    if (!entries.length) return;
    setGanReviews(current => ({ ...current, [mapId]: {
      id: entries[0].item.id, anchor, entries, requested, manual: true,
    } }));

  };
  React.useEffect(() => {
    setGanReviewOpen(false);
    setGanPackageNode(null);

  }, [mapId, isRadialOpen]);

  const generateNode = async (target, count, extraContext, dificuldades, keyMix) => {
    const data = isAdmin
      ? buildGanSource({ chosen, nodes, concepts: D.concepts, node: target, count, subjectName: subj?.name, dificuldades, keyMix })
      : { topicId: chosen.topicId, targetNodeId: target.id, count, ...(dificuldades ? { dificuldades } : {}), ...(keyMix ? { keyMix } : {}) };
    if (isAdmin && extraContext) data.sourceContext = [data.sourceContext, extraContext].filter(Boolean).join('\n\n').slice(0, 7500);
    const result = await generateGanFn({ data });
    if (result?.registros?.length) await cacheGanQuestions(result.registros);
    return result;
  };

  const handleSelectTopic = nextTopicId => {
    const nextSubj = allSubjects.find(s => s.topics.some(t => t.id === nextTopicId));
    if (nextSubj) {
      setRadialSel({ subjectId: nextSubj.id, topicId: null });
    }
    setRadialOpen(false);
    if (onTopic) {
      onTopic(nextTopicId);
    } else {
      const m = D.mindMaps.find(x => x.topicId === nextTopicId);
      setSelected(m ? m.id : '__no_map__');
    }
  };

  const openRadialSelector = () => {
    setRadialSel({ subjectId: null, topicId: null });
    setRadialOpen(true);
  };

  const picker = (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 8, flex: '1 1 420px', maxWidth: 640, flexWrap: 'wrap' }}>
      <StudyTopicPicker
        label="Assunto do mapa"
        subjects={allSubjects}
        value={topicId}
        counts={mapCounts}
        recents={recents}
        pendingReviews={pendingReviews}
        onSelect={s => handleSelectTopic(s.topicId)}
        style={{ flex: '1 1 320px' }}
      />
      <Button
        variant={isRadialOpen ? 'primary' : 'secondary'}
        disabled={isRadialOpen && !chosen}
        icon="locate-fixed"
        onClick={() => (isRadialOpen ? setRadialOpen(false) : openRadialSelector())}
        title="Selecionar matéria e assunto pelo Menu Radial"
        style={{ minHeight: 52 }}
      >
        {isRadialOpen && chosen ? 'Ver mapa atual' : 'Menu radial'}
      </Button>
    </div>
  );

  const back = returnTo && !sessionReturn && (
    <Button variant="secondary" icon="corner-up-left" onClick={onReturn}>
      Voltar para {returnTo.label}
    </Button>
  );

  const subjectIcon = subj?.icon || chosen?.subjectIcon || subjectIconName(subj?.id || chosen?.subjectId);

  const head = (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, flex: '1 1 280px' }}>
        <span className="qb-overline">{subj ? subj.name + ' · Mapa mental' : 'Estudo'}</span>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10, font: 'var(--type-h1)', fontFamily: 'var(--font-serif)', fontWeight: 600 }}>
          {subjectIcon && <Icon name={subjectIcon} size={24} color="var(--qb-gold)" />}
          <span>{chosen ? chosen.title : topic ? `${subj.short} ${topic.num}${topic.title ? ' · ' + topic.title : ''}` : 'Mapa mental'}</span>
        </h1>
      </div>
      <MapImport topics={allSubjects.flatMap(s=>s.topics.map(t=>({id:t.id,label:s.name+' · '+t.title})))} maps={D.mindMaps.map(m=>({...m,active:m.id===chosen?.id}))} initial={topicId} onSave={importMap} onOpen={(tid,id)=>{handleSelectTopic(tid);setSelected(id)}}/>
      {D.mindMaps.filter(m=>m.topicId===topicId).length>1 && <label>Mapa <select value={chosen?.id} onChange={e=>{setSelected(e.target.value);setRadialOpen(false)}}>{D.mindMaps.filter(m=>m.topicId===topicId).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>}
      {picker}
    </div>
  );

  const topicMeta = (s, t) => {
    if (!t) {
      const totalMaps = s.topics.reduce((acc, item) => acc + (mapCounts[item.id] || 0), 0);
      return {
        meta: totalMaps ? `${totalMaps} ${totalMaps > 1 ? 'mapas' : 'mapa'}` : `${s.topics.length} assuntos`,
        sub: `${s.topics.length} assuntos · ${totalMaps} com mapa mental`,
      };
    }
    const mCount = mapCounts[t.id] || 0;
    return {
      meta: mCount ? `${mCount} ${mCount > 1 ? 'mapas' : 'mapa'}` : 'Sem mapa',
      sub: mCount ? `${mCount} mapa mental disponível` : 'Sem mapa mental na base',
      badge: mCount || undefined,
      off: !mCount,
    };
  };

  if (isRadialOpen) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {head}
        <Panel variant="ornate" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <span className="qb-overline" style={{ color: 'var(--qb-gold)' }}>Seleção anterior · Menu Radial</span>
              <h2 style={{ font: 'var(--type-h2)', fontFamily: 'var(--font-serif)', fontWeight: 600 }}>Escolha a matéria e entre no assunto</h2>
            </div>
            {chosen && (
              <Button variant="secondary" size="sm" icon="network" onClick={() => setRadialOpen(false)}>
                Abrir mapa de {subj?.short} {topic?.num}
              </Button>
            )}
          </div>
          <TrainingRadial
            subjects={allSubjects}
            value={radialSel}
            onChange={setRadialSel}
            onSelectTopic={({ topicId: pickedTopicId }) => handleSelectTopic(pickedTopicId)}
            topicMeta={topicMeta}
          />
        </Panel>
      </div>
    );
  }

  if (!chosen || !node) {
    const firstTopicWithMap = D.mindMaps[0]?.topicId;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {head}
        <Panel style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <EmptyState
            tone="unavailable"
            icon="link"
            title={!chosen ? 'Nenhum mapa vinculado a este assunto' : 'Nó não encontrado neste mapa'}
            description={
              !chosen
                ? 'Este assunto ainda não possui mapa mental na base. Nenhum outro mapa foi aberto no lugar.'
                : `O identificador “${selected}” não existe no mapa ${chosen.id}.`
            }
          />
          <code style={{ font: '400 12px/1.6 var(--font-mono)', color: 'var(--text-muted)' }}>
            topicId: {String(topicId)}{selected ? ' · nodeId: ' + selected : ''}
          </code>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {back}
            <Button icon="locate-fixed" onClick={openRadialSelector}>
              Escolher assunto no Menu Radial
            </Button>
            {chosen && (
              <Button variant="secondary" icon="network" onClick={() => setSelected(null)}>
                Abrir a raiz do mapa
              </Button>
            )}
            {!chosen && firstTopicWithMap && (
              <Button variant="secondary" icon="network" onClick={() => handleSelectTopic(firstTopicWithMap)}>
                Abrir assunto com mapa disponível
              </Button>
            )}
          </div>
        </Panel>
      </div>
    );
  }

  const expanded = [chosen.id];
  const c = D.concepts[node.id] || { summary: 'Nenhuma descrição registrada para este nó.' };
  const path = [];
  let p = nodes.find(n => n.id === node.parent);
  while (p) {
    path.unshift(p.label);
    p = nodes.find(n => n.id === p.parent);
  }
  const concept = { nodeId: node.id, label: node.label, topicId: chosen.topicId, cardIds: review.cardIds };
  const reviewQuestions = () => go('questions', { topicId: chosen.topicId, questionIds: review.questionIds, filter: questionFilter, concept });
  const reviewCards = () => go('flashcards', { topicId: chosen.topicId, cardIds: review.cardIds, concept });

  // A marcação da IA fica intacta; a ideia-chave e a lista final somam as escolhas do estudante.
  const aiPrime = c.prime || '';
  const keyChoice = keywordChoices.choiceFor(node.id, node.label);
  const prime = effectivePrime(aiPrime, keyChoice, c.summary) || null;
  const aiKeywords = c.keywords || [];
  const keywords = effectiveKeywords(aiKeywords, keyChoice, c.summary, prime || '');
  const pinKey = text => keywordChoices.save(node.id, node.label, pinKeyword(keyChoice, text, aiKeywords));
  const unpinKey = text => keywordChoices.save(node.id, node.label, unpinKeyword(keyChoice, text, aiKeywords));
  const choosePrime = text => keywordChoices.save(node.id, node.label, setPrime(keyChoice, text, aiPrime));
  const resetPrime = () => keywordChoices.save(node.id, node.label, setPrime(keyChoice, '', aiPrime));
  const resetKeys = () => keywordChoices.save(node.id, node.label, { added: [], removed: [], prime: '' });
  const evoState = evo[node.id] || EMPTY_EVOCATION;
  // Itens a evocar: as chaves e, com "Ocultar ideia-chave", a prime na frente.
  const evoItems = evocationItems(prime, keywords, evoConfig);
  const hideOrbitLabels = evoConfig.enabled && evoConfig.hideLabels && keywords.length > 0;
  const showEvoWriter = evoConfig.enabled && evoConfig.showWriter && evoItems.length > 0;
  const evoOpen = showEvoWriter && evocationUnlocked(evoState, evoItems);
  const summaryLocked = evoConfig.enabled && evoConfig.hideSummary && !evoOpen && !revealedSummaries[node.id];
  const recalledSet = new Set(evoState.recalled);
  // A prime fica oculta até ser lembrada ou até a síntese abrir.
  const primeHidden = Boolean(prime && evoConfig.enabled && evoConfig.hidePrime && !recalledSet.has(prime) && !evoOpen);
  const shownPrime = primeHidden ? '· · ·' : prime;
  // Nó já treinado em itens ou cartões: sugestão de evocar, sem esconder nem abreviar as chaves sozinho.
  const offerEvocation = suggestEvocation(node, { prime, keywords, config: evoConfig });
  const keyStates = Object.fromEntries(keywords.map(k => [k,
    hideOrbitLabels
      ? (recalledSet.has(k) ? 'recalled' : evoOpen ? 'missed' : 'hidden')
      : (showEvoWriter && recalledSet.has(k) ? 'recalled' : undefined)]));
  const orbitKeys = keywords.map(k => {
    const state = keyStates[k] || 'idle';
    const display = state === 'hidden' ? (evoState.hints[k] ? keywordHint(k, c.summary, 1) : '· · ·') : k;
    return { text: k, display, state };
  });
  const nodeLinks = (chosen.links || []).filter(l => l.from === node.id || l.to === node.id);
  const keyDepth = c.keyDepth || {};
  // Rótulo tocado: o Arquiteto explica o trecho no contexto do nó, só com o material do nó.
  // A explicação fica guardada no aparelho (por conta, nó, rótulo e síntese) para não gerar de novo.
  const explainKeyOf = term => explainCacheKey({ accountId, nodeId: node.id, keyword: term, summary: c.summary });
  const keyExplainer = architectAccess && D.concepts[node.id]?.summary ? {
    cached: term => readExplain(explainKeyOf(term)),
    load: async term => {
      const res = await explainKeyFn({ data: {
        subjectLabel: subj?.name, topicId: chosen.topicId, topicLabel: chosen.title,
        node: { id: node.id, label: node.label, path: [...path, node.label], summary: c.summary,
          example: c.example ? String(c.example).slice(0, 4000) : undefined, trap: c.trap ? String(c.trap).slice(0, 4000) : undefined },
        prime: prime || undefined, keyword: term, depth: keyDepth[term] ? String(keyDepth[term]).slice(0, 4000) : undefined,
      } });
      writeExplain(explainKeyOf(term), res);
      return res;
    },
  } : null;
  const pickedKey = pickedKeyAt?.nodeId === node.id ? pickedKeyAt.term : null;
  const setPickedKey = term => setPickedKeyAt(term ? { nodeId: node.id, term } : null);
  // Rótulo tocado no mapa abre no painel o mesmo quadro do resumo (aprofundamento e explicação do Arquiteto).
  const pickFromOrbit = !hideOrbitLabels && !summaryLocked && (keywordChoices.signedIn || keyExplainer || keywords.some(k => keyDepth[k]))
    ? term => setPickedKey(pickedKey === term ? null : term)
    : undefined;
  const orbitFocus = showOrbit && (prime || keywords.length)
    ? { nodeId: node.id, prime: shownPrime, keys: orbitKeys, activeKey, onKeyHover: setActiveKey, links: nodeLinks,
        onRemoveKey: hideOrbitLabels || !keywordChoices.signedIn ? undefined : unpinKey,
        onKeyPick: pickFromOrbit, pickedKey, keyDepth }
    : undefined;
  // Primes em evidência: ascendentes do nó aberto até o núcleo e ramos já abertos na sessão (sem rótulos).
  // Cada ligação usa a ideia-chave que vale no nó (a escolhida ou a da IA); a mesma ideia-chave aparece uma vez só.
  const primeOfNode = n => effectivePrime(D.concepts[n.id]?.prime, keywordChoices.choiceFor(n.id, n.label), D.concepts[n.id]?.summary);
  const chainPrimes = showOrbit ? primeChain(nodes, node.id, D.concepts, openedHere, { primeOf: primeOfNode, focusPrime: prime || '' }) : [];
  const setEvoState = next => setEvo(all => ({ ...all, [node.id]: next }));
  const evaluateEvocation = architectAccess
    ? (answer, attemptNo) => evaluateEvocationFn({ data: {
        subjectLabel: subj?.name, topicId: chosen.topicId, topicLabel: chosen.title,
        node: { id: node.id, label: node.label, path: [...path, node.label], summary: c.summary },
        prime: primeHidden ? undefined : prime || undefined, keywords: evoItems, answer, attemptNo,
      } })
    : undefined;
  const mapToggles = (prime || keywords.length > 0) && <>
    <EvocationMenu config={evoConfig} onChange={updateEvoConfig} compact={mapMaximized} />
    <Button size="sm" variant="secondary" icon="sparkles" aria-pressed={showOrbit}
      aria-label={showOrbit ? 'Ocultar rótulos no mapa' : 'Mostrar rótulos no mapa'} title={showOrbit ? 'Ocultar rótulos no mapa' : 'Mostrar rótulos no mapa'}
      onClick={toggleOrbit}>
      {mapMaximized ? <span className="qb-map-full-header__action-text">{showOrbit ? 'Ocultar rótulos' : 'Rótulos'}</span> : (showOrbit ? 'Ocultar rótulos' : 'Rótulos')}
    </Button>
  </>;
  const qn = review.questionIds.length;
  const assessmentSample = () => {
    const byId = (list, ids) => list.filter(item => ids.has(item.id));
    const questionPool = byId(D.questionBank, new Set(review.questionIds)).map(q => ({
      id: q.id, node: q.node,
      priority: !q.response ? 1 : (Number(q.response.erros) || 0) > (Number(q.response.acertos) || 0) ? 0 : 2,
    }));
    const cardPool = byId(D.flashcards, new Set(review.cardIds)).map(card => {
      const last = String(D.reviews?.[card.id]?.ult || '').toLowerCase();
      return { id: card.id, node: card.node, priority: !D.reviews?.[card.id] ? 1 : ['errei', 'novamente', 'n'].includes(last) ? 0 : 2 };
    });
    return buildNodeAssessment(chosen.nodes, node.id, { questions: questionPool, flashcards: cardPool });
  };
  const assessQuestions = () => {
    const { questionIds } = assessmentSample();
    if (questionIds.length) go('questions', { topicId: chosen.topicId, questionIds, filter: 'all', concept });
  };
  const assessCards = () => {
    const { cardIds } = assessmentSample();
    if (cardIds.length) go('flashcards', { topicId: chosen.topicId, cardIds, concept });
  };

  const setReviewEntry = (entry, update) => {
    setGanReviews(current => {
      const review = current[mapId];
      if (review?.id !== ganReview.id) return current;
      return { ...current, [mapId]: { ...review, entries: review.entries.map(candidate =>
        candidate.item.id === entry.item.id && candidate.status === 'pending' ? { ...candidate, ...update } : candidate,
      ) } };
    });
  };

  const approveGanEntry = async (entry, draft) => {
    if (entry.status !== 'pending') return;
    let saved;
    if (isAdmin) {
      const item = approveGanReview(entry.item, draft, D.questionBank);
      const record = buildGanQuestionRecord(item, { chosen, node: entry.node });
      saved = await save('questoes', record.id, record);
    } else {
      saved = await approvePersonalGanFn({ data: {
        topicId: chosen.topicId, targetNodeId: entry.node.id, reviewId: entry.reviewId, questionId: entry.item.id, draft,
      } });
      if (saved) await cacheGanQuestions([saved]);
    }
    if (!saved) throw new Error('Não foi possível confirmar a gravação da questão.');
    setReviewEntry(entry, { record: saved, status: 'saved' });
  };

  const trainGanReview = () => {
    const saved = ganReview.entries.filter(entry => entry.status === 'saved' && entry.record);
    if (!saved.length) return;
    const scores = saved.map(({ item }) => item.ganScore).filter(Number.isFinite);
    const questions = saved.map(({ item, node: origin, record }) => ({
      id: record.id, code: record.code, year: record.ano, tags: record.tags,
      key: record.gabarito, statement: record.enunciado, explanation: record.comentario, basis: record.ref,
      trap: record.trap, origin: record.origem, topicId: chosen.topicId, subjectId: subj?.id, subject: subj?.name,
      chapter: chosen.title, node: record.mapaNoId || origin.id, statusConfronto: record.statusConfronto,
      ganScore: item.ganScore, gabaritoGerador: item.gabaritoGerador, gabaritoDiscriminador: item.gabaritoDiscriminador,
      raw: record,
    }));
    setGanReviewOpen(false);
    go('questions', { ganBatch: {
      questions, blocked: [], originNodeId: ganReview.anchor.id, originNodeLabel: ganReview.anchor.label,
      topicId: chosen.topicId, mapTitle: chosen.title,
      summary: {
        aprovadasManual: questions.filter(q => q.statusConfronto === 'aprovada_manual').length,
        aprovadasDireto: questions.filter(q => q.statusConfronto === 'aprovada_gan').length,
        refinadasGan: questions.filter(q => q.statusConfronto === 'refinada_gan').length,
        mediaScoreGan: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
      },
    } });
  };

  const updateFlashcard = (cardId, update) => {
    setFlashcardReviews(current => ({
      ...current,
      [node.id]: (current[node.id] || []).map(item => item.id === cardId ? { ...item, ...update } : item),
    }));
  };

  const persistFlashcard = (cardId, front, back, candidate = {}) => {
    const existingCards = D.flashcards
      .filter(card => card.topicId === chosen.topicId && card.id !== cardId)
      .map(card => ({ id: card.id, front: card.front, back: card.back }));
    const gate = canPersistFlashcardCandidate(
      { ...candidate, id: cardId, front, back, topicId: chosen.topicId, mapaNoId: node.id, approvedByUser: true },
      { topicId: chosen.topicId, subjectName: subj?.name, topicTitle: chosen.title, targetNodeId: node.id, mapa: chosen, existingCards, requireNodeLink: true },
    );
    if (!gate.allowed) {
      throw new Error(gate.reason || 'Este flashcard não passou na validação pedagógica.');
    }
    const cleanFront = gate.validation.normalizedFront;
    const data = { cardId, topicId: chosen.topicId, targetNodeId: node.id, front: cleanFront, back: back.trim() };
    if (!isAdmin) return saveNodeFlashcard(data);
    const record = buildNodeFlashcardRecord({
      ...data,
      nodeLabel: node.label,
      subjectName: subj?.name,
      topicTitle: chosen.title,
      basis: candidate.basis || candidate.normativeRef || '',
      cardType: candidate.cardType || gate.validation.cardType,
      vigencia: candidate.vigencia || '',
      evidence: candidate.validation?.evidence || null,
    });
    return save('revisao', record.id, record);
  };

  const approveFlashcard = async (cardId, front, back, candidate) => {
    await persistFlashcard(cardId, front, back, candidate);
    updateFlashcard(cardId, { front, back, approvedByUser: true, status: 'saved', saveError: undefined, blockedReason: undefined });
  };

  const handleGenerateFlashcards = async event => {
    if (ganTask.current) return;
    flashcardFocus.current = event.currentTarget;
    if (hasPendingFlashcards) {
      setFlashcardReviewOpen(true);
      return;
    }
    const targetNodeSnapshot = { id: node.id, label: node.label };
    const task = { discard: false };
    ganTask.current = task;
    setFlashcardsLoading(true);
    setNotice('Gerando e validando flashcards de ' + targetNodeSnapshot.label + '. Você pode sair do mapa; nada será gravado sem aprovação.');
    setGanError('');
    try {
      const existingCards = D.flashcards
        .filter(card => card.topicId === chosen.topicId)
        .slice(0, 200)
        .map(card => ({ id: card.id, front: card.front, back: card.back }));
      const data = isAdmin
        ? { ...buildGanSource({ chosen, nodes, concepts: D.concepts, node, subjectName: subj?.name }), existingCards }
        : { topicId: chosen.topicId, targetNodeId: node.id, count: 4 };
      const result = await generateFlashcardsFn({ data });
      if (task.discard) return;
      if (!result?.cards?.length) {
        setNotice(result?.pipeline?.message || ('O nó ' + targetNodeSnapshot.label + ' não retornou flashcards sustentados pela fonte.'));
        return;
      }
      const candidates = result.cards.map(card => ({
        ...card,
        status: 'pending',
        approvedByUser: false,
      }));
      setFlashcardReviews(current => ({ ...current, [targetNodeSnapshot.id]: candidates }));
      const approvedCount = result.summary?.approved ?? candidates.filter(c => c.validation?.status === 'approved').length;
      const reviewCount = result.summary?.needs_review ?? candidates.filter(c => c.validation?.status === 'needs_review').length;
      const rejectedCount = result.summary?.rejected ?? candidates.filter(c => c.validation?.status === 'rejected').length;
      setNotice(
        `${candidates.length} candidatos prontos para revisão em ${targetNodeSnapshot.label} `
        + `(${approvedCount} triados, ${reviewCount} para revisar, ${rejectedCount} bloqueados). Nenhum cartão foi gravado automaticamente.`,
      );
      setFlashcardReviewOpen(true);
    } catch (err) {
      if (!task.discard) setNotice(err?.message || 'Não foi possível gerar flashcards.');
    } finally {
      ganTask.current = null;
      setFlashcardsLoading(false);
    }
  };

  const openGanPackage = event => {
    if (ganTask.current) return;
    if (ganReviewPending) {
      openGanReview(event);
      return;
    }
    ganReviewFocus.current = event.currentTarget;
    setGanPackageNode(node);
  };

  const handleGenerateGan = async (batches, difficulty = '321') => {
    if (ganTask.current) return;
    setGanPackageNode(null);
    const task = { discard: false };
    ganTask.current = task;
    setGanLoading(true);
    setNotice('Gerando questões de ' + chosen.title + '. Você pode sair do mapa.');
    setGanError('');

    try {
      let additionalContext = '';
      if (isAdmin) {
        const tLabel = topic
          ? (subj?.short || subj?.name || '') + ' ' + topic.num + (topic.title ? ' · ' + topic.title : '')
          : chosen.title;
        let cornell = '';
        try {
          const saved = JSON.parse(localStorage.getItem('qb-cornell::' + tLabel) || 'null');
          if (saved) cornell = [saved.cues, saved.notes, saved.summary].filter(Boolean).join('\n');
        } catch { /* storage unavailable */ }
        const relatedCards = D.flashcards
          .filter(f => f.node === node.id || f.topicId === chosen.topicId)
          .slice(0, 6)
          .map(f => `P: ${f.front} | R: ${f.back}`)
          .join('\n');
        additionalContext = [
          cornell && 'Anotações Cornell do tópico:\n' + cornell,
          relatedCards && 'Referências de revisão do tópico:\n' + relatedCards,
        ].filter(Boolean).join('\n\n');
      }
      const requested = batches.reduce((sum, batch) => sum + batch.count, 0);
      const rawParts = batches.flatMap(({ target, count }) => Array.from({ length: Math.ceil(count / GAN_NODE_LIMIT) }, (_, i) => ({ target, count: Math.min(GAN_NODE_LIMIT, count - GAN_NODE_LIMIT * i) })));
      // Regra 3-2-1 (ou nível único) planejada no pacote inteiro e repartida entre os lotes de até 3.
      const mixes = splitDifficultyMix(difficulty, rawParts.map(part => part.count));
      // Equilíbrio C/E dinâmico: compensa eventual excesso de itens C já existentes no assunto e alterna nos lotes ímpares.
      const topicQs = (D.questionBank || []).filter(q => q.topicId === chosen.topicId);
      let balanceC = topicQs.filter(q => q.key === 'C').length;
      let balanceE = topicQs.filter(q => q.key === 'E').length;
      const parts = rawParts.map((part, index) => {
        const keyMix = computeGanKeyMix(part.count, balanceC >= balanceE);
        balanceC += keyMix.C;
        balanceE += keyMix.E;
        return { ...part, mix: mixes[index], keyMix };
      });
      const result = await runGanRound(
        parts,
        (target, count, mix, keyMix) => generateNode(target, count, additionalContext, mix, keyMix),
        () => task.discard,
        { targetSaved: !isAdmin },
      );
      if (!result || task.discard) return;
      const { entries, failure, saveFailures } = result;
      newGanReview(entries, node, isAdmin ? requested : undefined);
      const ready = entries.filter(entry => entry.status === 'saved').length;
      const pending = entries.length - ready;
      const summary = isAdmin
        ? entries.length + ' de ' + requested + ' propostas geradas'
        : ready + ' de ' + requested + ' questões prontas para treino';
      const incomplete = (isAdmin ? entries.length : ready) < requested;
      const belowMinimum = isAdmin ? incomplete : ready < Math.ceil(requested * 0.9);
      const detail = incomplete && failure ? '. ' + failure : '';
      const training = isAdmin ? ' · ' + ready + ' para treino' : '';
      setNotice(summary + ' · ' + pending + ' para revisão' + training + ' · ' + chosen.title + detail);
      if (belowMinimum) setGanError(summary + ' após as tentativas de reposição' + detail + '.');
      if (saveFailures) setGanError(previous => [previous, 'Parte das gravações automáticas falhou. Confira as questões na revisão.'].filter(Boolean).join(' '));
    } catch (err) {
      if (!task.discard) setNotice(err?.message || 'Não foi possível concluir o confronto GAN para este nó.');
    } finally {
      ganTask.current = null;
      setGanLoading(false);
    }
  };

  const ganActionLabel = ganReviewPending ? 'Revisar questões GAN' : 'Gerar questões com O Arquiteto';
  const ganActions = <>
    <Button size="sm" icon="list-checks" disabled={ganLoading || flashcardsLoading} ref={ganReviewButton}
      aria-haspopup="dialog" aria-label={ganActionLabel} onClick={openGanPackage}>
      {mapMaximized ? <span className="qb-map-full-header__action-text">{ganReviewPending ? 'Revisar questões' : 'Gerar questões'}</span> : ganActionLabel}
    </Button>
    {(!isAdmin || !ganReviewPending) && ganReview?.entries.some(entry => entry.status === 'saved') && (
      <Button size="sm" variant="secondary" icon="target" aria-label="Treinar pacote"
        disabled={ganLoading || flashcardsLoading} onClick={trainGanReview}>
        {mapMaximized ? <span className="qb-map-full-header__action-text">Treinar pacote</span> : 'Treinar pacote'}
      </Button>
    )}
  </>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {head}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Badge tone="neutral" icon="info">Domínio baseado nas suas respostas</Badge>
        <span style={{ font: '400 12px/1.4 var(--font-mono)', color: 'var(--text-muted)' }}>
          {chosen.id} · nó {node.id}
        </span>
        <span style={{ flex: 1 }} />
        {!mapMaximized && <>
          {mapToggles}
          <StudyClockControls />
          {ganActions}
        </>}
        {qn > 0 ? (
          <Button
            size="sm"
            variant="secondary"
            icon="target"
            onClick={reviewQuestions}
          >
            {qn} {qn > 1 ? 'questões vinculadas' : 'questão vinculada'}
          </Button>
        ) : (
          <span style={{ font: '400 13px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
            Nenhuma questão vinculada a este nó
          </span>
        )}
      </div>
      {mapMaximized && (
        <div
          aria-hidden="true"
          onClick={() => setMapMaximized(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 69, background: 'rgba(8, 10, 15, 0.82)', backdropFilter: 'blur(6px)' }}
        />
      )}
      <div
        className={mapMaximized ? 'qb-map-full' : undefined}
        style={mapMaximized ? undefined : { display: 'flex', flexDirection: 'column', gap: 0 }}
      >
        {mapMaximized && (
          <div className="qb-map-full-header">
            <div className="qb-map-full-header__context">
              <Badge tone="gold" icon={subjectIcon}>{subj ? subj.short : 'Mapa'} {topic?.num || ''}</Badge>
              <div className="qb-map-full-header__caption">
                <strong title={chosen.title}>{chosen.title}</strong>
                {node.id !== chosen.id && <small title={node.label}>{node.label}</small>}
              </div>
            </div>
            <div className="qb-map-full-header__picker">
              <StudyTopicPicker
                compact
                label="Trocar assunto"
                subjects={allSubjects}
                value={topicId}
                counts={mapCounts}
                recents={recents}
                pendingReviews={pendingReviews}
                onSelect={s => handleSelectTopic(s.topicId)}
              />
            </div>
            <div className="qb-map-full-header__actions">
              {mapToggles}
              <StudyClockControls />
              {ganActions}
              {sessionReturn && (
                <Button size="sm" variant="secondary" icon="corner-up-left" aria-label={sessionReturn.label}
                  title={sessionReturn.label} onClick={sessionReturn.onReturn}>
                  <span className="qb-map-full-header__action-text">{sessionReturn.label}</span>
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                icon="layout-panel-top"
                aria-label={showPanelInMax ? 'Ocultar painel lateral' : 'Mostrar painel do conceito'}
                title={showPanelInMax ? 'Ocultar painel lateral' : 'Mostrar painel do conceito'}
                onClick={() => setShowPanelInMax(v => !v)}
              >
                <span className="qb-map-full-header__action-text">{showPanelInMax ? 'Ocultar painel' : 'Mostrar painel'}</span>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon="x"
                aria-label="Reduzir tela (Esc)"
                title="Reduzir tela (Esc)"
                onClick={() => setMapMaximized(false)}
              >
                <span className="qb-map-full-header__action-text">Reduzir tela</span>
              </Button>
            </div>
          </div>
        )}
        {ganError && <p role="alert" className="qb-gan-review__problems">{ganError}</p>}
        <div
          className={mapMaximized ? 'qb-map-full__body' : 'qb-desktop-map'}
          data-show-panel={mapMaximized ? showPanelInMax : undefined}
          style={mapMaximized ? undefined : { display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'stretch', flex: 1, minHeight: 0 }}
        >
          <MindMapCanvas
            nodes={nodes}
            rootIcon={subjectIcon}
            selectedId={node.id}
            onSelect={setSelected}
            defaultExpanded={expanded}
            height={mapMaximized ? '100%' : 'var(--qb-map-height, 620px)'}
            maximized={mapMaximized}
            onToggleMaximize={setMapMaximized}
            focus={orbitFocus}
            primeChain={chainPrimes}
            style={{ flex: '1 1 520px', minWidth: 0, height: mapMaximized ? '100%' : 'var(--qb-map-height, 620px)' }}
          />
          {(!mapMaximized || showPanelInMax) && (
            <ConceptPanel
              nodeId={node.id}
              title={node.label}
              titleIcon={node.id === chosen.id ? subjectIcon : undefined}
              path={path}
              performance={node.performance}
              summary={c.summary}
              prime={shownPrime}
              keywords={keywords}
              keyDepth={keyDepth}
              keyExplainer={keyExplainer}
              pickedKey={pickedKey}
              onPickedKeyChange={setPickedKey}
              keywordEditor={c.summary && keywordChoices.signedIn ? {
                ai: aiKeywords,
                current: keywords,
                removed: keyChoice.removed,
                locked: hideOrbitLabels,
                canReset: !isDefaultChoice(keyChoice),
                saving: keywordChoices.saving,
                error: keywordChoices.error,
                check: raw => checkPin(raw, { summary: c.summary, prime: prime || '', current: keywords }),
                onPin: pinKey,
                onUnpin: unpinKey,
                onReset: resetKeys,
                aiPrime,
                prime: prime || '',
                ownPrime: Boolean(keyChoice.prime && prime === keyChoice.prime),
                primeLocked: primeHidden,
                checkPrime: raw => checkPrime(raw, { summary: c.summary, prime: prime || '' }),
                onSetPrime: choosePrime,
                onResetPrime: resetPrime,
              } : null}
              keyStates={keyStates}
              activeKey={activeKey}
              onKeyHover={setActiveKey}
              summaryLocked={summaryLocked}
              onRevealSummary={() => setRevealedSummaries(all => ({ ...all, [node.id]: true }))}
              evocation={showEvoWriter ? (
                <EvocationCard key={`evocar:${node.id}`} keywords={evoItems} summary={c.summary} state={evoState}
                  primeIsItem={evoItems[0] === prime && Boolean(prime) && evoConfig.hidePrime}
                  onChange={setEvoState} onEvaluate={evaluateEvocation} />
              ) : offerEvocation ? (
                <TrainedSuggestion key={`sugestao:${node.id}`} onEvoke={() => updateEvoConfig(configToEvoke(evoConfig, keywords))} />
              ) : null}
              example={c.example}
              trap={c.trap}
              connections={c.connections || []}
              sources={c.sources || []}
              onNavigate={setSelected}
              questionCount={review.questionIds.length}
              flashcardCount={review.cardIds.length}
              reviewIncludesChildren={review.includesChildren}
              onReviewQuestions={reviewQuestions}
              questionFilter={questionFilter}
              onQuestionFilterChange={setQuestionFilter}
              questionFilterCounts={filterCounts}
              onReviewCards={reviewCards}
              assessmentQuota={node.performance?.quota}
              onAssessQuestions={assessQuestions}
              onAssessCards={assessCards}
              onGenerateGan={openGanPackage}
              onGenerateFlashcards={handleGenerateFlashcards}
              hasPendingFlashcards={hasPendingFlashcards}
              flashcardsLoading={flashcardsLoading}
              ganLoading={ganLoading}
              onOpenGanReview={ganReviewPending && ganReview.anchor.id === node.id ? openGanReview : undefined}
              returnTo={sessionReturn ? undefined : returnTo?.label}
              onReturn={onReturn}
              style={mapMaximized ? { height: '100%' } : { flex: '1 1 340px', maxWidth: 'var(--qb-map-sidebar, 420px)', height: 'var(--qb-map-height, 620px)' }}
            />
          )}
        </div>
        {flashcardReview && <NodeFlashcardReviewDialog key={flashcardReview[0].id} cards={flashcardReview}
          nodeLabel={node.label} topicId={chosen.topicId} subjectName={subj?.name || ''} topicTitle={chosen.title}
          targetNodeId={node.id} open={flashcardReviewOpen} onOpenChange={setFlashcardReviewOpen}
          returnFocus={flashcardFocus} onApprove={approveFlashcard} onDiscard={id => updateFlashcard(id, { status: 'discarded' })}
          onStudy={cardIds => { setFlashcardReviewOpen(false); go('flashcards', { topicId: chosen.topicId, cardIds }); }} />}
        {ganPackageNode && <GanPackageDialog key={ganPackageNode.id} nodes={nodes} initialNode={ganPackageNode}
          open onOpenChange={open => { if (!open) setGanPackageNode(null); }} onGenerate={handleGenerateGan}
          onDistribute={ganPackageNode.id === chosen.id ? difficulty => handleGenerateGan(centralGanRound(nodes, chosen.id, D.questionBank || []), difficulty) : undefined} />}
        {ganReview && <GanReviewDialog key={ganReview.id} review={ganReview} open={ganReviewOpen} onOpenChange={setGanReviewOpen}
          returnFocus={ganReviewFocus} fallbackFocus={ganReviewButton} questionBank={D.questionBank} onApprove={approveGanEntry}
          onDiscard={entry => setReviewEntry(entry, { status: 'discarded' })} onTrain={trainGanReview} />}
      </div>
    </div>
  );
}
export { MindMapView, MindMapView as MindMapScreen };