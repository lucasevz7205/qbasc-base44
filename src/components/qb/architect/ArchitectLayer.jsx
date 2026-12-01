import { ArchitectLauncher } from '@/components/qb/architect/ArchitectLauncher';
import { ArchitectStudio } from '@/components/qb/architect/ArchitectStudio';
import { ToastStack } from '@/components/qb/feedback/ToastStack';
import { useRealStudy } from '@/lib/qb-real-data';
import { studioResume } from '@/lib/studio-resume';
import { useOpenStudio } from './useOpenStudio';

export function ArchitectLayer({ ui, setUi, studioPage, navCompanion }) {
  const { QB_EDITAL, isAdmin, architectAccess, accountId } = useRealStudy();
  const openStudio = useOpenStudio(ui, setUi);
  const E = QB_EDITAL;
  const ctx = ui.ctx || {};
  const mode = !architectAccess && ui.studio.mode !== 'modal' ? 'dock' : 'modal';
  return (
    <>
      {architectAccess && <ArchitectLauncher
        hidden={ui.studio.open || studioPage}
        onOpen={openStudio}
      />}
      {(architectAccess || ui.studio.tool === 'study-clock') && <ArchitectStudio
        open={ui.studio.open}
        navCompanion={navCompanion}
        hasNavShortcut={isAdmin}
        mode={mode}
        clockOnly={!architectAccess}
        personal={!isAdmin}
        tool={ui.studio.tool || 'socratico'}
        onToolChange={tool => { studioResume.write(accountId, { tool }); setUi({ studio: { open: true, mode, tool } }); }}
        onExpand={() => setUi({ studio: { open: true, mode: 'modal', tool: ui.studio.tool || 'socratico' } })}
        onClose={() => setUi({ studio: { open: false } })}
        subjects={E.subjects}
        context={ctx}
        onContextChange={c => { studioResume.write(accountId, { subjectId: c?.subjectId, topicId: c?.topicId, nodeId: c?.nodeId }); setUi({ ctx: c }); }}
      />}
      <ToastStack toasts={ui.toasts} onDismiss={id => setUi({ toasts: ui.toasts.filter(x => x.id !== id) })} />
    </>
  );
}
