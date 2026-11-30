import React from 'react';
import { Icon } from '@/components/qb/core/Icon';

export default function NexoTopicOrientation({ orientation, guidance }) {
  const titleId = React.useId();
  const levels = [
    { label: 'Núcleo', text: orientation?.nucleus || 'Tema central do mapa' },
    { label: 'Tópico', text: orientation?.topic || 'Filho direto do Núcleo', focus: true },
    { label: 'Ramo', text: 'Desenvolve o Tópico' },
    { label: 'Sub-ramo', text: 'Detalha um Ramo, quando existe' },
  ];
  return <details className="nexo-orientation">
    <summary>
      <Icon name="network" size={18} />
      <span>Como o mapa vira treino</span>
      <Icon name="chevron-down" size={16} className="nexo-orientation__chevron" />
    </summary>
    <figure aria-labelledby={titleId} className="nexo-orientation__figure">
      <figcaption id={titleId}>
        {orientation ? 'Núcleo e Tópico no mapa deste exercício' : 'Guia geral da hierarquia'}
      </figcaption>
      <ol className="nexo-orientation__levels" role="list">
        {levels.map(({ label, text, focus }, index) => (
          <li key={label} data-topic={focus || undefined}>
            <strong>{label}</strong>
            <span>{text}</span>
            {index < levels.length - 1 && <Icon className="nexo-orientation__arrow" name="arrow-right" size={16} />}
          </li>
        ))}
      </ol>
      <p>{guidance ?? 'Na montagem, os Ramos e Sub-ramos fornecem as peças que ajudam a entender o Tópico. Você decide como encaixá-las no exercício; este guia não mostra os encaixes corretos.'}</p>
    </figure>
  </details>;
}
