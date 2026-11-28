import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { canOpenAccountPilot } from '@/lib/account-pilot-access';

const AccountPilot = React.lazy(() => import('./AccountPilot'));
import { Icon } from '@/components/qb/core/Icon';
import { Tabs } from '@/components/qb/navigation/Tabs';
import { SocraticChat } from '@/components/qb/architect/SocraticChat';
import { FeynmanLab } from '@/components/qb/architect/FeynmanLab';
import { CornellNotebook } from '@/components/qb/architect/CornellNotebook';
import StudyClock from '@/components/qb/study/StudyClock';
import { useStudyActivity } from '@/lib/StudyClockContext';
import { useAuth } from '@/lib/AuthContext';
import { tutorHistory } from '@/lib/tutor-history';

const TOOLS = [
  { id: 'socratico', label: 'Tutor Socrático', icon: 'message-circle' },
  { id: 'feynman', label: 'Laboratório Feynman', icon: 'lightbulb' },
  { id: 'cornell', label: 'Caderno Cornell', icon: 'notebook-pen' },
  { id: 'study-clock', label: 'Sessão de estudo', icon: 'timer' },
];

const COMPACT_TOOLS = [
  { ...TOOLS[0], label: 'Perguntar' },
  { ...TOOLS[1], label: 'Feynman' },
  { ...TOOLS[2], label: 'Cornell' },
  { ...TOOLS[3], label: 'Sessão' },
];

export function useAccountPilotAccess(enabled) {
  const { user } = useAuth();
  const access = useQuery({
    queryKey: ['account-pilot-access', user?.id],
    queryFn: () => canOpenAccountPilot(),
    enabled: enabled && user?.role === 'admin',
    retry: false,
    staleTime: 60_000,
  });
  return enabled && user?.role === 'admin' && access.data === true;
}

export default function ArchitectStudio({ open = true, mode = 'modal', onClose, onExpand, subjects = [], context = {}, onContextChange, tool: toolProp, onToolChange, clockOnly = false, personal = false, style }) {
  const dock = mode === 'dock';
  const modal = mode === 'modal';
  const panelId = React.useId();
  const headingRef = React.useRef(null);
  const { user } = useAuth();
  const accountId = user?.id;
  const [rememberedTopic, setRememberedTopic] = React.useState(null);
  React.useEffect(() => {
    if (open && accountId && !context.topicId && !context.subjectId) setRememberedTopic(tutorHistory.lastTopic(accountId));
  }, [open, accountId, context.topicId, context.subjectId]);

  React.useEffect(() => {
    if (open && mode !== 'inline') headingRef.current?.focus({ preventScroll: true });
  }, [open, mode]);

  const [toolState, setToolState] = React.useState(toolProp || 'socratico');
  const pilotAllowed = useAccountPilotAccess(open && !clockOnly);
  const baseTools = dock ? COMPACT_TOOLS : TOOLS;
  const available = pilotAllowed ? [...baseTools.slice(0, -1), { id: 'visual-lab', label: 'Laboratório Visual', icon: 'network' }, baseTools.at(-1)] : baseTools;
  const tools = personal ? available.filter(item => item.id !== 'cornell') : available;
  const requestedTool = toolProp || toolState;
  const tool = clockOnly ? 'study-clock' : tools.some(item => item.id === requestedTool) ? requestedTool : 'socratico';
  useStudyActivity('tutor', open && !['study-clock','visual-lab'].includes(tool) ? mode : null);
  const setTool = t => { setToolState(t); onToolChange && onToolChange(t); };
  React.useEffect(() => {
    if (!open || mode === 'inline') return;
    const k = e => { if (e.key === 'Escape' && !document.querySelector('[role=alertdialog]')) onClose && onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, mode, onClose]);
  if (!open) return null;
  const topicPreference = context.topicId || (!context.subjectId && (rememberedTopic || (!personal && 'da-10-6')));
  const subj = subjects.find(s => s.id === context.subjectId) ||
    subjects.find(s => s.topics.some(t => t.id === topicPreference)) || (!personal && subjects.find(s => s.id === 'da')) || subjects[0];
  const topic = subj?.topics.find(t => t.id === topicPreference) || subj?.topics[0];
  const tLabel = topic ? (subj.short || subj.name) + ' ' + topic.num + (topic.title ? ' · ' + topic.title : '') : 'o tópico';
  const changeTopic = ({ subjectId, topicId }) => {
    tutorHistory.rememberTopic(accountId, topicId);
    onContextChange?.({ ...context, subjectId, topicId, nodeId: topicId === topic?.id ? context.nodeId : undefined });
  };
  const panel = (
    <div data-qb-architect role={modal ? 'dialog' : 'region'} aria-modal={modal || undefined} aria-labelledby={panelId + '-heading'} className="qb-panel qb-studio"
      style={{ position: 'relative', width: '100%', height: '100%', minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', ...style }}>
      <header className="qb-studio__header">
        <div className="qb-studio__title-row">
          {!clockOnly && <Icon name="astrolabe" size={24} color="var(--qb-gold)" />}
          <h2 ref={headingRef} id={panelId + '-heading'} tabIndex={mode === 'inline' ? undefined : -1}>
            {clockOnly ? 'Sessão de estudo' : 'O Arquiteto'}
          </h2>
          {onClose && <button type="button" className="qb-btn qb-btn--secondary qb-studio__close" aria-keyshortcuts="Escape" onClick={onClose}><Icon name="x" size={16} />Fechar</button>}
        </div>
        {!clockOnly && tool !== 'visual-lab' && tool !== 'study-clock' &&
          <p className="qb-studio__context">{context.origin ? 'De ' + context.origin + ' · ' : ''}<strong>Assunto:</strong> {tLabel}</p>}
        {dock && onExpand && <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={onExpand}><Icon name="maximize" size={14} />Abrir estúdio completo</button>}
      </header>
      {!clockOnly && <div className="qb-studio__tools"><Tabs label="Ferramentas do Arquiteto" panelId={panelId} className="qb-tabs--studio" items={tools} value={tool} onChange={setTool} /></div>}
      <div className="qb-studio__content" id={clockOnly ? undefined : panelId} role={clockOnly ? undefined : 'tabpanel'} tabIndex={clockOnly ? undefined : 0} aria-labelledby={clockOnly ? undefined : panelId + '-' + tool}>
        {tool === 'socratico' && <SocraticChat accountId={accountId} subjects={subjects} subjectId={subj && subj.id} topicId={topic && topic.id} onContextChange={(s, t) => onContextChange && onContextChange({ ...context, subjectId: s, topicId: t })} origin={context.origin} compact={dock} personal={personal} style={{ flex: 1, minHeight: dock ? 320 : 460 }} />}
        {tool === 'feynman' && <FeynmanLab subjects={subjects} subjectName={subj?.name} topicId={topic?.id}
          topicLabel={topic?.title || tLabel} nodeId={context.nodeId} personal={personal} onTopicChange={changeTopic}
          onNodeChange={nodeId => onContextChange?.({ ...context, subjectId: subj?.id, topicId: topic?.id, nodeId })} />}
        {tool === 'cornell' && <CornellNotebook topicId={topic?.id || ''} topicLabel={tLabel} subjects={subjects}
          onTopicChange={changeTopic} />}
        {pilotAllowed && tool === 'visual-lab' && <React.Suspense fallback={<p role="status">Carregando o laboratório…</p>}>
          <AccountPilot accountId={accountId} subjects={subjects} context={{
            topicId: context.topicId ?? topic?.id, nodeId: context.nodeId, visualLabEntry: context.visualLabEntry,
          }} />
        </React.Suspense>}
        {tool === 'study-clock' && <StudyClock />}
      </div>
    </div>
  );
  if (mode === 'inline') return panel;
  return (
    <div className={modal ? 'qb-studio-frame' : undefined} style={dock
      ? { position: 'fixed', top: 8, right: 8, bottom: 8, zIndex: 70, width: 'min(440px, calc(100% - 16px))' }
      : { position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {modal && <div onClick={onClose} aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(8,10,15,.72)', backdropFilter: 'blur(6px)' }} />}
      {panel}
    </div>
  );
}
export { ArchitectStudio };