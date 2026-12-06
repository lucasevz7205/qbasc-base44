import React from 'react';
import { Icon } from '@/components/qb/core/Icon';

export default function NexoPostBenchActions({ targets, onOpen }) {
  if (!targets || (!targets.map && !targets.questions && !targets.flashcards)) return null;
  const mapLabel = targets.map?.scope === 'node' ? 'Ver Tópico no mapa' : 'Ver assunto no mapa';
  const qCount = targets.questions?.count;
  const qLabel = (targets.questions?.scope === 'node' ? 'Questões C/E deste Tópico' : 'Questões C/E do assunto')
    + (qCount ? ` (${qCount})` : '');
  const fCount = targets.flashcards?.count;
  const fLabel = (targets.flashcards?.scope === 'node' ? 'Flashcards deste Tópico' : 'Flashcards do assunto')
    + (fCount ? ` (${fCount})` : '');

  return <section className="nexo-post-bench" aria-label="Próximos passos pós-bancada">
    <span className="qb-overline nexo-post-bench__title">
      <Icon name="arrow-right" size={14} />Continuar neste assunto
    </span>
    <div className="nexo-pilot-actions">
      <button type="button" className="qb-btn qb-btn--secondary" disabled={!targets.map}
        onClick={() => onOpen?.('map', targets.map)}>
        <Icon name="network" size={16} />{mapLabel}
      </button>
      <button type="button" className="qb-btn qb-btn--secondary" disabled={!targets.questions}
        onClick={() => onOpen?.('questions', targets.questions)}>
        <Icon name="list-checks" size={16} />{qLabel}
      </button>
      <button type="button" className="qb-btn qb-btn--secondary" disabled={!targets.flashcards}
        onClick={() => onOpen?.('flashcards', targets.flashcards)}>
        <Icon name="layers" size={16} />{fLabel}
      </button>
    </div>
  </section>;
}