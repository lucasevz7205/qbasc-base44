import React from 'react';
import { pl31SequencePuzzle } from '@/lib/nexo/pl31-topic-practices';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoModePicker from './NexoModePicker';

export default function NexoPl31TopicPractice({ topic }) {
  const [scenario, setScenario] = React.useState(topic.initial);
  const [mode, setMode] = React.useState('train');
  const controlPrefix = React.useId();
  const puzzle = pl31SequencePuzzle(topic, scenario);
  return <div className="nexo-instrument">
    <NexoModePicker value={mode} onChange={setMode} />
    <p>{topic.prompt}</p>
    <div className="nexo-controls">
      {topic.controls.map(({ id, label, labels, options }) => <div key={id} className="nexo-control">
        <label htmlFor={controlPrefix + id}>{labels?.[scenario.tipo] ?? label}</label>
        <select id={controlPrefix + id} className="qb-input" value={scenario[id]}
          onChange={event => setScenario({ ...scenario, [id]: event.target.value })}>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      </div>)}
    </div>
    <NexoAssociationPuzzle key={JSON.stringify(scenario)} puzzle={puzzle} mode={mode} shuffle />
    <p><a href={topic.kit.fonteOficial + '#page=' + topic.lessons[0].pagina}
      target="_blank" rel="noopener noreferrer">{topic.reference}</a></p>
  </div>;
}
