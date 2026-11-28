import React from 'react';
import { Icon } from '@/components/qb/core/Icon';

export default function SearchField({ value, onChange, placeholder = 'Buscar…', label = 'Buscar', showLabel = false, style }) {
  const id = React.useId();
  const input = React.useRef(null);
  return (
    <div className="qb-search-field" style={style}>
      <label htmlFor={id} className={showLabel ? 'qb-overline' : 'sr-only'}>{label}</label>
      <div className="qb-search-field__control">
      <span style={{ position: 'absolute', left: 14, color: 'var(--text-muted)', pointerEvents: 'none' }}><Icon name="search" size={18} /></span>
      <input ref={input} id={id} type="search" className="qb-input" value={value} onChange={e => onChange && onChange(e.target.value)} placeholder={placeholder} style={{ paddingLeft: 42, paddingRight: value ? 40 : 14 }} />
      {value && <button type="button" onClick={() => { onChange?.(''); input.current?.focus(); }} aria-label="Limpar busca" className="qb-iconbtn qb-iconbtn--sm" style={{ position: 'absolute', right: 4 }}><Icon name="x" size={16} /></button>}
      </div>
    </div>
  );
}
export { SearchField };