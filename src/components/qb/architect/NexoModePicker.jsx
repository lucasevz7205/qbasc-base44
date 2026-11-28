import React from 'react';

const MODES = [['explore', 'Exploração livre'], ['train', 'Treino de avaliação']];

export default function NexoModePicker({ value, onChange }) {
  return <div className="qb-seg" role="group" aria-label="Modo de aprendizagem">
    {MODES.map(([mode, label]) => <button key={mode} type="button" className="qb-seg__opt"
      aria-pressed={value === mode} onClick={() => { if (mode !== value) onChange(mode); }}>{label}</button>)}
  </div>;
}
