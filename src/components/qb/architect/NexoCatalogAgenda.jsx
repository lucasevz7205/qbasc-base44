import React from 'react';
import { Icon } from '@/components/qb/core/Icon';

function Row({ icon, title, items, onChoose }) {
  if (!items.length) return null;
  return <div className="nexo-agenda__row">
    <span className="qb-overline nexo-agenda__title"><Icon name={icon} size={14} />{title}</span>
    <ul className="nexo-agenda__list">
      {items.map(item => <li key={item.taskId}>
        <button type="button" className="qb-chip" onClick={() => onChoose(item.taskId)}>
          <span className="qb-picker__code">{item.topic}</span>{item.label}
        </button>
      </li>)}
    </ul>
  </div>;
}

export default function NexoCatalogAgenda({ agenda, onChoose }) {
  if (!agenda.ready.length && !agenda.focus.length) return null;
  return <section className="nexo-agenda" aria-label="Prioridades do Laboratório Visual">
    <Row icon="calendar-clock" title={'D+7 prontos para aferição (' + agenda.ready.length + ')'} items={agenda.ready} onChoose={onChoose} />
    <Row icon="target" title="Bancadas do seu foco 80% (Pareto)" items={agenda.focus} onChoose={onChoose} />
  </section>;
}