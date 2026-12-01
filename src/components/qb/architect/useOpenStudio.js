import { useCallback } from 'react';
import { useRealStudy } from '@/lib/qb-real-data';
import { studioResume } from '@/lib/studio-resume';

const RESUMABLE_TOOLS = ['socratico', 'feynman', 'cornell', 'visual-lab', 'study-clock'];

// Abre o estúdio no ponto em que foi deixado (aba e tópico), guardado só neste navegador.
export function useOpenStudio(ui, setUi) {
  const { QB_EDITAL, accountId } = useRealStudy();
  return useCallback(() => {
    const saved = studioResume.read(accountId);
    const tool = RESUMABLE_TOOLS.includes(saved.tool) ? saved.tool : 'socratico';
    const ctxUsed = ui.ctx?.topicId || ui.ctx?.subjectId;
    const subject = QB_EDITAL.subjects.find(s => s.id === saved.subjectId);
    const topic = subject?.topics.find(t => t.id === saved.topicId);
    const patch = { studio: { open: true, mode: 'modal', tool } };
    if (!ctxUsed && topic) patch.ctx = { subjectId: subject.id, topicId: topic.id, nodeId: saved.nodeId || undefined };
    setUi(patch);
  }, [accountId, QB_EDITAL, ui.ctx, setUi]);
}
