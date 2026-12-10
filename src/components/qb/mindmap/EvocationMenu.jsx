import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';

export const EVOCATION_OFF = { enabled: false, hideLabels: false, hideSummary: false, showWriter: false, hidePrime: false };
export const EVOCATION_ALL = { enabled: true, hideLabels: true, hideSummary: true, showWriter: true, hidePrime: true };

const anyOption = c => Boolean(c.hideLabels || c.hideSummary || c.showWriter || c.hidePrime);

const OPTIONS = [
  { key: 'hidePrime', label: 'Ocultar ideia-chave', icon: 'astrolabe' },
  { key: 'hideLabels', label: 'Ocultar rótulos no mapa', icon: 'eye-off' },
  { key: 'hideSummary', label: 'Ocultar resumo', icon: 'file-text' },
  { key: 'showWriter', label: 'Campo de escrita', icon: 'square-pen' },
];

export function readEvocationConfig() {
  try {
    const raw = localStorage.getItem('qb-evocacao-opts');
    if (raw) {
      const parsed = JSON.parse(raw);
      const hideLabels = Boolean(parsed?.hideLabels);
      const hideSummary = Boolean(parsed?.hideSummary);
      const showWriter = Boolean(parsed?.showWriter);
      const hidePrime = Boolean(parsed?.hidePrime);
      const enabled = Boolean(parsed?.enabled) && anyOption({ hideLabels, hideSummary, showWriter, hidePrime });
      return { enabled, hideLabels, hideSummary, showWriter, hidePrime };
    }
    if (localStorage.getItem('qb-evocacao') === '1') return EVOCATION_ALL;
  } catch { /* sem armazenamento local */ }
  return EVOCATION_OFF;
}

export function saveEvocationConfig(config) {
  try {
    localStorage.setItem('qb-evocacao-opts', JSON.stringify(config));
    localStorage.setItem('qb-evocacao', config.enabled ? '1' : '0');
  } catch { /* ignore */ }
}

export function EvocationMenu({ config, onChange, compact = false }) {
  const [open, setOpen] = React.useState(false);
  const wrapRef = React.useRef(null);
  const active = config.enabled && anyOption(config);

  React.useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleOption = (key) => {
    const next = config.enabled
      ? { ...config, [key]: !config[key] }
      : { ...EVOCATION_OFF, enabled: true, [key]: true };
    onChange(anyOption(next) ? { ...next, enabled: true } : EVOCATION_OFF);
  };

  const label = active ? 'Evocação ligada' : 'Evocar';

  return (
    <div ref={wrapRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <Button
        size="sm"
        variant={active ? undefined : 'secondary'}
        icon="lightbulb"
        iconRight={open ? 'chevron-up' : 'chevron-down'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={active ? 'Menu de evocação (ligada)' : 'Menu de evocação'}
        title="Opções do modo evocação"
        onClick={() => setOpen(v => !v)}
      >
        {compact ? <span className="qb-map-full-header__action-text">{label}</span> : label}
      </Button>
      {open && (
        <div role="menu" aria-label="Opções de evocação" className="qb-menu" style={{ right: 0, top: 'calc(100% + 6px)', minWidth: 250 }}>
          {OPTIONS.map(({ key, label: itemLabel, icon }) => {
            const checked = Boolean(config.enabled && config[key]);
            return (
              <button
                key={key}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                className="qb-menu__item"
                style={{ minHeight: 42, justifyContent: 'space-between' }}
                onClick={() => toggleOption(key)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Icon name={icon} size={16} color={checked ? 'var(--qb-gold-bright)' : 'var(--text-muted)'} />
                  <span>{itemLabel}</span>
                </span>
                <Icon
                  name={checked ? 'circle-check' : 'circle'}
                  size={16}
                  color={checked ? 'var(--qb-gold-bright)' : 'var(--text-muted)'}
                />
              </button>
            );
          })}
          <hr className="qb-rule" style={{ margin: '4px 6px' }} />
          <button
            type="button"
            role="menuitem"
            className="qb-menu__item"
            style={{ minHeight: 40, color: active ? 'var(--text-muted)' : 'var(--qb-gold-bright)' }}
            onClick={() => { onChange(active ? EVOCATION_OFF : EVOCATION_ALL); setOpen(false); }}
          >
            <Icon name={active ? 'x' : 'lightbulb'} size={16} />
            <span>{active ? 'Desligar evocação' : 'Ligar tudo'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
export default EvocationMenu;