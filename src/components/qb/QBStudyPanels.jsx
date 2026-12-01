import { useState } from 'react';
import { ArchitectLayer } from '@/components/qb/architect/ArchitectLayer';
import { NavegadorPlannerLayer } from '@/components/qb/navegador/NavegadorPlanner';
import { useQBStudy } from '@/lib/QBStudyContext';
import { useRealStudy } from '@/lib/qb-real-data';

export function QBStudyPanels() {
  const { activeView, ui, setUi, session, go } = useQBStudy();
  const { QB_DATA, isAdmin } = useRealStudy();
  const [navChatOpen, setNavChatOpen] = useState(false);
  if (activeView === 'welcome') return null;

  const currentQId = activeView === 'questions' && session.questionIds ? [...new Set(session.questionIds)][session.idx] : undefined;
  const q = (currentQId && session.customQuestions?.[currentQId]) || QB_DATA.questions.find(x => x.id === currentQId);
  const layerUi =
    q && !ui.ctx
      ? { ...ui, ctx: { subjectId: q.subjectId, topicId: q.topicId, nodeId: q.node, origin: 'questão ' + q.code } }
      : ui;

  return <>
    <ArchitectLayer studioPage={activeView === 'tutor'} ui={layerUi} setUi={setUi} navCompanion={navChatOpen && isAdmin} />
    <NavegadorPlannerLayer open={navChatOpen} setOpen={setNavChatOpen}
      onOpenPrioridades={() => go('performance', 'navegador')} />
  </>;
}
