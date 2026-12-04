import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { useQBStudy } from '@/lib/QBStudyContext';
import { useRealStudy } from '@/lib/qb-real-data';

/** Abre o Laboratório Feynman já no assunto do cartão do Navegador. */
export function NavBotaoFeynman({ topicId }) {
  const { openArchitect } = useQBStudy();
  const { QB_EDITAL } = useRealStudy();
  const subject = QB_EDITAL.subjects.find(s => s.topics.some(t => t.id === topicId));
  if (!subject) return null;
  return (
    <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" style={{ justifySelf: 'start' }}
      onClick={() => openArchitect({ subjectId: subject.id, topicId, origin: 'Navegador' }, 'feynman')}>
      <Icon name="message-circle" size={14} />Abrir no Laboratório Feynman
    </button>
  );
}
export default NavBotaoFeynman;
