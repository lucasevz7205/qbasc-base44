import NexoTopicOrientation from './NexoTopicOrientation';
import NexoRotatingRevision from './NexoRotatingRevision';
import NexoLg2Visual from './NexoLg2Visual';
import NexoDc82Procedure from './NexoDc82Procedure';
import NexoTi6Bench from './NexoTi6Bench';
import NexoTi52Visual from './NexoTi52Visual';
import NexoTi14Practice from './NexoTi14Practice';
import NexoLg34Practice from './NexoLg34Practice';
import NexoRf1Practice from './NexoRf1Practice';
import NexoRf15Practice from './NexoRf15Practice';
import NexoRf16Practice from './NexoRf16Practice';
import NexoRf17Practice from './NexoRf17Practice';
import NexoRf41Bench from './NexoRf41Bench';
import NexoTi71Esteira from './NexoTi71Esteira';
import NexoCp9Practice from './NexoCp9Practice';
import NexoLg37Practice from './NexoLg37Practice';
import NexoCp10Practice from './NexoCp10Practice';
import NexoTi11Practice from './NexoTi11Practice';
import NexoLg35Practice from './NexoLg35Practice';
import NexoLg36Practice from './NexoLg36Practice';
import NexoDaPoderesPractice from './NexoDaPoderesPractice';
import NexoSegundaTiDcPractice from './NexoSegundaTiDcPractice';
import NexoLg38Practice from './NexoLg38Practice';
import NexoLg62Practice from './NexoLg62Practice';
import NexoMassaPractice from './NexoMassaPractice';
import { MASSA_TOPIC_IDS } from '@/lib/nexo/massa/index.js';
import NexoPl21Practice from './NexoPl21Practice';
import NexoTi13Practice from './NexoTi13Practice';
import NexoRfNomesPractice from './NexoRfNomesPractice';
import React from 'react';
import StudyTopicPicker from '@/components/qb/study/StudyTopicPicker';
import { SelectField } from '@/components/qb/data/SelectField';
import { buildNexoActivityCatalog, DIRECT_PROCUREMENT } from '@/lib/nexo/activity-catalog';
import { mechanismDetail } from '@/lib/cebraspe-v1-taxonomy';
import { buildAnswerRecord } from '@/lib/study-store';
import { studioResume } from '@/lib/studio-resume';
import { PILOT_TASKS } from '@/lib/nexo/pilot-recommendation';
import { ALL_PILOT_ACTIVITIES, PILOT_VERSION, dueDay, readPilotAttempts, submitPilotAttempt } from '@/lib/nexo/controlled-pilot';
import { REVISION_TASKS, revisionTaskId } from '@/lib/nexo/revision-activities';
import NexoRevisionPractice, { RevisionSource } from './NexoRevisionPractice';
import { LP2_TOPIC } from '@/lib/nexo/lp-2-revision';
import NexoLp2Practice from './NexoLp2Practice';
import NexoDirectProcurement from './NexoDirectProcurement';
import NexoPl31TopicPractice from './NexoPl31TopicPractice';
import NexoTopicAssembly from './NexoTopicAssembly';
import NexoModePicker from './NexoModePicker';
import NexoBattery from './NexoBattery';
import { BATTERY_ACTIVITIES, BATTERY_TASKS, recommendBattery } from '@/lib/nexo/batteries';
import { DIRECT_PROCUREMENT_TOPIC } from '@/lib/nexo/visual-revision-topics';
import { annotateNexoCatalog, nexoAgenda, nexoTaskStatus, transferItems } from '@/lib/nexo/catalog-status';
import NexoCatalogAgenda from './NexoCatalogAgenda';
import NexoPostBenchActions from './NexoPostBenchActions';

// As baterias entram depois das tarefas existentes; nenhum id anterior muda.
const TASKS = [...PILOT_TASKS, ...REVISION_TASKS, ...BATTERY_TASKS];
const ACTIVITIES = [...ALL_PILOT_ACTIVITIES, ...BATTERY_ACTIVITIES];
const LP2_TASKS=REVISION_TASKS.filter(task=>task.id.startsWith('revisao:'+LP2_TOPIC+':'));

function TransferItem({ item, attempt, source, topicId, revision, onSubmit, onBack }) {
  const heading = React.useRef(null);
  const [marked, setMarked] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const lock = React.useRef(false);
  React.useEffect(() => heading.current?.focus(), []);
  const evaluation = attempt && buildAnswerRecord({
    question: { id: item.id, gabarito: item.gabarito, cap: topicId },
    marked: attempt.marked,
    now: new Date(attempt.at),
  }).record.hist[0];
  const submit = async event => {
    event.preventDefault();
    if (!marked || lock.current || attempt) return;
    lock.current = true;
    setSaving(true);
    setError('');
    try {
      await onSubmit(marked);
    } catch (failure) {
      setError(failure.message || 'Não foi possível registrar a tentativa local.');
    } finally {
      setSaving(false);
      lock.current = false;
    }
  };
  const parts = /^([\s\S]*?)(\u201c[\s\S]*?\u201d)\s*Julgue o item\.\s*([\s\S]+)$/.exec(item.enunciado);
  const alt = !parts && /^([\s\S]*?)\s*Julgue o item\.\s*([\s\S]+)$/.exec(item.enunciado);
  const form = <form onSubmit={submit} className="nexo-instrument nexo-transfer-form">
      {revision?.board && <><p className="nexo-transfer-instruction">{item.contexto}</p><p className="nexo-transfer-instruction">{item.comando}</p></>}
      {parts?<>
        <p className="nexo-transfer-instruction">{parts[1].trim()}</p>
        <blockquote className="nexo-transfer-text">{parts[2]}</blockquote>
        <p className="nexo-transfer-claim">{parts[3]}</p>
      </>:alt?<>
        <blockquote className="nexo-transfer-text">{alt[1]}</blockquote>
        <p className="nexo-transfer-claim">{alt[2]}</p>
      </>:<p className="nexo-transfer-claim">{item.enunciado}</p>}
      <fieldset disabled={Boolean(attempt)||saving}>
        <legend>Julgue o item</legend>
        {[['C','Certo'],['E','Errado']].map(([value,label])=><label key={value} className="nexo-choice">
          <input type="radio" name="julgamento" value={value}
            checked={(attempt?.marked || marked)===value} onChange={()=>setMarked(value)} /><span>{label}</span>
        </label>)}
      </fieldset>
      {!attempt&&<div className="nexo-transfer-actions">
        <button type="submit" className="qb-btn qb-btn--primary" disabled={!marked||saving}>Confirmar julgamento</button>
        {!marked&&<span className="nexo-transfer-hint">Escolha Certo ou Errado.</span>}
      </div>}
      {error&&<p role="alert">{error}</p>}
      {evaluation&&<div role="status" className="nexo-training-result">
        <strong>{evaluation.ok?'Você acertou.':'Você errou.'} Gabarito {item.gabarito==='C'?'Certo':'Errado'}.</strong>
        <p>{item.comentario}</p>
        {item.trechoDecisivo&&<p><strong>Trecho decisivo</strong> {item.trechoDecisivo}</p>}
        {item.correcaoMinima&&<p><strong>Correção mínima</strong> {item.correcaoMinima}</p>}
        <p>{item.mecanismo} · {mechanismDetail(item.mecanismo)?.n}</p>
        {!revision&&<p><strong>Fonte do conceito</strong> {source}</p>}
      </div>}
    </form>;
  return <section className="nexo-exp nexo-pilot" aria-label="Item de transferência">
    <h2 tabIndex={-1} ref={heading}>Item de transferência</h2>
    {revision ? <div className="nexo-exp-workbench">{form}
      <RevisionSource revision={revision} reference={source} visible={Boolean(evaluation)} />
    </div> : form}
    <div><button type="button" className="qb-btn qb-btn--secondary" onClick={onBack}>Voltar ao piloto</button></div>
  </section>;
}

export default function NexoControlledPilot({ accountId, recommend, renderers, sources, directProcurementAvailable, context, subjects, syllabus, onOpenTarget, onOpenLp2, getPostBenchTargets, getLp2Targets, getLp2BoardNode, today }) {
  const key = 'qbasc:' + PILOT_VERSION + ':' + accountId;
  const saved = React.useMemo(()=>studioResume.read(accountId),[accountId]);
  const savedTask = TASKS.find(t=>t.id===saved.pilotTask);
  const lp2Only = context?.topicId === LP2_TOPIC;
  const catalog = React.useMemo(() => buildNexoActivityCatalog({
    syllabus, subjects, tasks: lp2Only ? LP2_TASKS : TASKS, activities: ACTIVITIES,
    directProcurementAvailable: !lp2Only && directProcurementAvailable,
  }), [syllabus, subjects, lp2Only, directProcurementAvailable]);
  const entryOptions = context?.visualLabEntry ? catalog.topicById.get(context.topicId)?.options : null;
  const entryTask = entryOptions?.find(option => option.value === context.initialTask)?.value ?? entryOptions?.[0]?.value;
  const initialTask = (lp2Only ? LP2_TASKS.find(task => task.id === revisionTaskId(LP2_TOPIC,getLp2BoardNode?.(context.nodeId)))
    ?? LP2_TASKS.find(task=>task===savedTask) ?? LP2_TASKS[0] : TASKS.find(task => task.id === entryTask) ?? savedTask) ?? TASKS[0];
  const [selected, setSelectedState] = React.useState(initialTask.id);
  const setSelected = id => { setSelectedState(id); studioResume.write(accountId,{pilotTask:id,pilotItem:null}); };
  const [attempts, setAttempts] = React.useState(null);
  const [storageError, setStorageError] = React.useState('');
  const statusByTask = React.useMemo(() => new Map(TASKS.flatMap(entry => {
    const status = nexoTaskStatus(ACTIVITIES.find(item => item.modelId === entry.modelId), attempts, today);
    return status ? [[entry.id, status]] : [];
  })), [attempts, today]);
  const annotated = React.useMemo(() => annotateNexoCatalog(catalog, statusByTask),
    [catalog, statusByTask]);
  const agenda = React.useMemo(() => nexoAgenda(annotated, statusByTask),
    [annotated, statusByTask]);
  const [activeItem, setActiveItemState] = React.useState(()=>{
    return !entryTask && ALL_PILOT_ACTIVITIES.find(e=>e.modelId===initialTask.modelId)?.items.find(i=>i.id===saved.pilotItem)||null;
  });
  const setActiveItem = item => { setActiveItemState(item); studioResume.write(accountId,{pilotItem:item?.id||null}); };
  const [prediction, setPrediction] = React.useState(false);
  const [directProcurementOpen, setDirectProcurementOpen] = React.useState(
    !lp2Only && directProcurementAvailable && (entryTask ?? saved.pilotTask) === DIRECT_PROCUREMENT);
  const showDirectProcurement = directProcurementAvailable && directProcurementOpen;
  const [revisionMode, setRevisionMode] = React.useState('explore');
  const [revisionRevealed, setRevisionRevealed] = React.useState(false);
  const [readingRevealed, setReadingRevealed] = React.useState(false);
  const [readingMode, setReadingMode] = React.useState('train');
  const [assemblyMode, setAssemblyMode] = React.useState(true);
  const heading = React.useRef(null);
  const currentActivity = showDirectProcurement ? DIRECT_PROCUREMENT : selected;
  const chosenTopic = catalog.topicByTask.get(currentActivity);
  const task = TASKS.find(entry=>entry.id===selected);
  const activity = ACTIVITIES.find(entry=>entry.modelId===task.modelId);
  const { modelId, topicId, nodeId, revision, battery } = activity ?? {};
  const decision = showDirectProcurement ? {} : battery ? recommendBattery(activity, subjects) : activity
    ? recommend(task, activity) : { reason: 'A atividade antiga não tem um vínculo publicado.' };
  const model = decision.model;
  const reference = task.reference && model ? `${decision.reference}. ${task.reference}.` : decision.reference;
  const reading = topicId === 'lg-3-2';
  const readingModes = reading && Boolean(task.topicTitle);
  const showAssembly = readingModes && readingMode === 'train' && assemblyMode;
  const practiceNavigation = id => selectActivity(revisionTaskId(topicId,id));
  const Renderer = renderers[modelId];
  const postBenchBinding = showDirectProcurement
    ? { subjectId: 'da', topicId: DIRECT_PROCUREMENT_TOPIC }
    : model && activity
      ? { subjectId: activity.subjectId, topicId, nodeId }
      : null;
  const postBenchTargets = postBenchBinding
    ? (getPostBenchTargets?.(postBenchBinding) ?? (revision?.association ? getLp2Targets?.(nodeId) : null))
    : null;
  const handleOpenTarget = onOpenTarget ?? onOpenLp2;
  const selectActivity = id => {
    setSelected(id);
    setPrediction(false);
    setRevisionRevealed(false);
    setReadingRevealed(false);
    setRevisionMode('explore');
    setReadingMode('train');
    setAssemblyMode(true);
  };

  const chooseActivity = next => {
    if (next === currentActivity || !catalog.topicByTask.has(next)) return;
    setDirectProcurementOpen(next === DIRECT_PROCUREMENT);
    if (next === DIRECT_PROCUREMENT) studioResume.write(accountId, { pilotTask: next, pilotItem: null });
    else selectActivity(next);
  };

  const chooseTopic = ({ topicId: next }) => {
    if (next === chosenTopic) return;
    const first = catalog.topicById.get(next)?.options[0]?.value;
    if (first) chooseActivity(first);
  };

  React.useEffect(() => {
    if (entryTask && entryTask !== saved.pilotTask) {
      studioResume.write(accountId, { pilotTask: entryTask, pilotItem: null });
    }
  }, [accountId, entryTask, saved.pilotTask]);

  React.useEffect(()=>{
    const sync = () => {
      try {
        setAttempts(readPilotAttempts(window.localStorage, key));
        setStorageError('');
      } catch {
        setStorageError('O armazenamento local do piloto está indisponível.');
      }
    };
    const onStorage = event => { if (event.key===key || event.key===null) sync(); };
    sync();
    window.addEventListener('storage',onStorage);
    return () => window.removeEventListener('storage', onStorage);
  },[key]);
  React.useEffect(()=>{
    if(!activeItem) heading.current?.focus();
  },[activeItem]);

  const submit = async marked => {
    const storage = window.localStorage;
    const locks = window.navigator.locks;
    if(!locks) throw new Error('Use um navegador com suporte a bloqueios de armazenamento local.');
    const next = await locks.request(key, () => {
      const current = readPilotAttempts(storage, key);
      const updated = submitPilotAttempt(current, activeItem.id, marked, new Date());
      if(updated!==current) storage.setItem(key, JSON.stringify(updated));
      return updated;
    });
    setAttempts(next);
  };

  if(activeItem&&model) return <TransferItem key={activeItem.id} item={activeItem}
    attempt={attempts?.[activeItem.id]} source={activeItem.fonte ?? reference} topicId={topicId} revision={revision}
    onSubmit={submit} onBack={()=>{setActiveItem(null);setPrediction(false);setRevisionRevealed(false);setReadingRevealed(false);}}/>;

  const rotatingRevision = Boolean(revision?.lesson?.boards?.length && (topicId === 'ti-5-2' || revision.rotateScenarios));
  const { first, followUp } = transferItems(activity) ?? {};
  const due = dueDay(attempts?.[first?.id]);
  return <section className="nexo-exp nexo-pilot" aria-label="Piloto curado do NEXO">
    <header className="nexo-pilot-heading">
      <h2 ref={heading} tabIndex={-1}>Piloto curado do NEXO</h2>
    </header>
    {!lp2Only && <NexoCatalogAgenda agenda={agenda} onChoose={chooseActivity} />}
    <div className="nexo-catalog-selectors" role="group" aria-label="Seleção de atividade visual">
      {!lp2Only && <StudyTopicPicker label="Matéria e assunto" subjects={annotated.subjects} value={chosenTopic}
        onSelect={chooseTopic} placeholder="Buscar por matéria, código, assunto ou atividade" />}
      <SelectField label={lp2Only ? 'Tópico de Português 2' : 'Tarefa de estudo'} value={currentActivity}
        onChange={chooseActivity} options={annotated.topicById.get(chosenTopic)?.options ?? []} />
    </div>
    <div aria-label="Área da atividade visual" role="region" className="nexo-pilot-workspace">
    {showDirectProcurement ? <NexoDirectProcurement /> : <>
    {model && <div aria-live="polite">
      <h3>{showAssembly ? task.topicTitle : model.title}</h3>
      {!showAssembly&&decision.reason&&<p>{decision.reason}</p>}
    </div>}
    {model && <NexoTopicOrientation key={'orientation:' + task.id} orientation={decision.orientation}
      guidance={revision?.dc82Procedure ? 'Os Ramos e Sub-ramos detalham as condições e os atos de cada Tópico.' : undefined} />}
    {model && readingModes && <>
      <NexoModePicker value={readingMode} onChange={next => {
        setReadingMode(next);
        setReadingRevealed(false);
      }} />
      {readingMode === 'train' && <div className="qb-seg" role="group" aria-label="Atividade de avaliação">
        <button type="button" className="qb-seg__opt" aria-pressed={showAssembly}
          onClick={() => { setAssemblyMode(true); setReadingRevealed(false); }}>Montagem do Tópico</button>
        <button type="button" className="qb-seg__opt" aria-pressed={!showAssembly}
          onClick={() => { setAssemblyMode(false); setReadingRevealed(false); }}>Encaixe de leitura</button>
      </div>}
    </>}
    {model && battery ? <NexoBattery key={modelId + ':' + accountId} battery={battery} accountId={accountId} />
    : model && task.practice ? <NexoPl31TopicPractice key={task.id} topic={task.practice} />
    : model&&showAssembly ? decision.assembly
      ? <NexoTopicAssembly key={task.id} assembly={decision.assembly} />
      : <p role="status">Montagem indisponível. Confira os vínculos das peças no mapa efetivo.</p>
    : model&&revision?.association ? <NexoLp2Practice key={modelId} revision={revision} reference={decision.reference} />
    : model && revision?.dc82Procedure ? <NexoDc82Procedure key={modelId} procedure={revision.dc82Procedure} />
    : model && revision?.anatomyPractice ? React.createElement(
      { 'rf-1': NexoRf1Practice, 'rf-1-5': NexoRf15Practice, 'rf-1-6': NexoRf16Practice, 'rf-1-7': NexoRf17Practice, 'rf-4-1': NexoRf41Bench, 'ti-7-1': NexoTi71Esteira, 'lg-3-4': NexoLg34Practice }[topicId] ?? NexoTi14Practice,
      { key: modelId, practice: revision.anatomyPractice, reference: decision.reference })
    : model && revision?.kitPractice ? React.createElement(
      { 'ti-5-1': NexoSegundaTiDcPractice, 'dc-2a': NexoSegundaTiDcPractice, 'da-5-1': NexoDaPoderesPractice, 'da-5-2': NexoDaPoderesPractice,
        'cp-9': NexoCp9Practice, 'cp-10': NexoCp10Practice, 'ti-1-1': NexoTi11Practice, 'lg-3-5': NexoLg35Practice, 'lg-3-6': NexoLg36Practice, 'lg-3-7': NexoLg37Practice, 'lg-3-8': NexoLg38Practice, 'lg-6-2': NexoLg62Practice, 'pl-2-1': NexoPl21Practice, 'ti-1-3': NexoTi13Practice, 'rf-1-2': NexoRfNomesPractice }[topicId]
        ?? (MASSA_TOPIC_IDS.has(topicId) ? NexoMassaPractice : undefined),
      { key: modelId, topicId, practice: revision.kitPractice, reference: decision.reference })
    : model && rotatingRevision && topicId === 'ti-6' ? <NexoTi6Bench key={modelId} nodeId={nodeId}
      revision={revision} reference={decision.reference} rotationKey={accountId + ':' + modelId} />
    : model && rotatingRevision && topicId === 'lg-2' ? <NexoLg2Visual key={modelId} nodeId={nodeId}
      revision={revision} reference={decision.reference} rotationKey={accountId + ':' + modelId} />
    : model && rotatingRevision && topicId === 'ti-5-2' ? <NexoTi52Visual key={modelId} nodeId={nodeId}
      revision={revision} reference={decision.reference} rotationKey={accountId + ':' + modelId} />
    : model && rotatingRevision ? <NexoRotatingRevision key={modelId} revision={revision}
      reference={decision.reference} rotationKey={accountId + ':' + modelId} />
    : model&&(revision||Renderer)?<div className="nexo-exp-workbench">
      <div className="nexo-exp-main">
        {revision ? <NexoRevisionPractice key={modelId} revision={revision} mode={revisionMode} onMode={setRevisionMode}
          revealed={revisionRevealed} onReveal={setRevisionRevealed} onNavigate={practiceNavigation} />
          : <Renderer key={modelId} nodeId={nodeId} source={sources[modelId]} sourceNode={model.source}
            learningMode={readingModes ? readingMode : undefined} onPredictionMode={setPrediction}
            onReveal={reading ? setReadingRevealed : undefined} />}
      </div>
      {revision ? <RevisionSource revision={revision} reference={decision.reference}
        visible={revision.board || revision.rf13Visual ? revisionRevealed : revisionMode === 'explore' || revisionRevealed} /> : <aside className="nexo-exp-context" aria-label="Fonte do experimento">
        {reading && readingMode === 'train' && !readingRevealed ? <p>Disponível após a correção.</p> : <>
          <strong>Fonte registrada</strong>
          <p>{reference}</p>
          {(reading||!prediction)&&<details key={selected}><summary>Evidência por etapa da tarefa</summary>
            <dl>{decision.evidence.map(row=><React.Fragment key={row.part}>
              <dt>{row.part}</dt><dd>{row.excerpt}</dd>
            </React.Fragment>)}</dl>
          </details>}
        </>}
      </aside>}
    </div>:<p role="status">Modelo e prática visual indisponíveis. {decision.reason}</p>}
    {storageError&&<p role="alert">{storageError}</p>}
    {first && <section className="nexo-instrument nexo-pilot-results" aria-label="Transferência">
      <h3>Transferência</h3>
      <p>Ao confirmar o julgamento, a tentativa fica registrada neste navegador.</p>
      {model && task.practice && <p>Itens do ramo {revision.lesson.titulo}.</p>}
      {!model && <p>Itens de transferência indisponíveis para esta fonte.</p>}
      <div className="nexo-pilot-actions">
        <button type="button" className="qb-btn qb-btn--primary" disabled={!model||!attempts||Boolean(storageError)}
          onClick={()=>setActiveItem(first)}>{attempts?.[first.id]?'Ver a tentativa inicial':'Julgar item inicial (D0)'}</button>
        <button type="button" className="qb-btn qb-btn--secondary" disabled={!model||!attempts||Boolean(storageError)}
          onClick={()=>setActiveItem(followUp)}>{attempts?.[followUp.id]?'Ver a tentativa D+7':'Julgar item D+7'}</button>
      </div>
      {model&&!attempts?.[followUp.id]&&(due
        ? <p>Data sugerida para o D+7 <time dateTime={due}>{due.split('-').reverse().join('/')}</time>. Você pode julgar o item quando quiser.</p>
        : <p>Para revisão espaçada, a sugestão é fazer o D+7 sete dias após o item inicial.</p>)}
    </section>}
    </>}
    <NexoPostBenchActions targets={postBenchTargets} onOpen={handleOpenTarget} />
    </div>
  </section>;
}