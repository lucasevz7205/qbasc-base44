import React from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/components/qb/core/Icon';

const SYNC = {
  ok: ['cloud', 'Sincronizado', 'var(--state-correct)'],
  syncing: ['refresh-cw', 'Sincronizando…', 'var(--qb-gold-bright)'],
  offline: ['cloud-off', 'Offline', 'var(--state-incorrect)'],
};

function Menu({ label, icon, children }) {
  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger className="qb-tool">
        <Icon name={icon} size={16} />
        {label}
        <Icon name="chevron-down" size={14} />
      </Dropdown.Trigger>
      <Dropdown.Content align="end" sideOffset={6} collisionPadding={12} aria-label={label} className="qb-menu qb-toolbar-menu">
        {children}
      </Dropdown.Content>
    </Dropdown.Root>
  );
}

function Choices({ label, value, onChange, items }) {
  return (
    <Dropdown.Group aria-label={label}>
      <Dropdown.Label className="qb-toolbar-menu__label">{label}</Dropdown.Label>
      <Dropdown.RadioGroup value={value} onValueChange={onChange} aria-label={label}>
        {items.map(([id, text]) => (
          <Dropdown.RadioItem key={id} value={id} className="qb-menu__item">
            <span className="qb-toolbar-menu__check"><Dropdown.ItemIndicator><Icon name="check" size={16} /></Dropdown.ItemIndicator></span>
            {text}
          </Dropdown.RadioItem>
        ))}
      </Dropdown.RadioGroup>
    </Dropdown.Group>
  );
}

export default function GlobalToolbar({
  sync = 'ok',
  onSync,
  background = 'dynamic',
  onBackground,
  theme = 'dark',
  onTheme,
  focusMode = false,
  onFocusMode,
  tools = [],
  onTool,
  onCollapse,
  onArchitect,
  showAdministration,
  style,
}) {
  const s = SYNC[sync] || SYNC.ok;
  return (
    <div role="group" aria-label="Controles globais" className="qb-global-controls" style={style}>
      <span role="status" className="qb-global-controls__status">
        <Icon name={s[0]} size={14} color={s[2]} className={sync === 'syncing' ? 'qb-spin' : undefined} />
        {s[1]}
      </span>
      {sync === 'offline' && onSync && (
        <button type="button" className="qb-tool" onClick={onSync}>
          <Icon name="refresh-cw" size={14} />
          Tentar novamente
        </button>
      )}
      {onArchitect && (
        <button type="button" className="qb-tool qb-tool--accent" onClick={onArchitect}>
          <Icon name="astrolabe" size={20} />
          O Arquiteto
        </button>
      )}
      {onFocusMode && (
        <button type="button" className="qb-tool" aria-pressed={focusMode} onClick={() => onFocusMode(!focusMode)} title="Reduz cenário e cabeçalho durante o estudo">
          <Icon name="focus" size={14} />
          Modo foco
        </button>
      )}
      {(onBackground || onTheme) && (
        <Menu label="Preferências" icon="settings">
          {onBackground && <Choices label="Fundo" value={background} onChange={onBackground} items={[['dynamic', 'Cena'], ['static', 'Estático']]} />}
          {onBackground && onTheme && <Dropdown.Separator className="qb-toolbar-menu__divider" />}
          {onTheme && <Choices label="Tema" value={theme} onChange={onTheme} items={[['dark', 'Escuro'], ['contrast', 'Alto contraste']]} />}
        </Menu>
      )}
      {tools.length > 0 && (
        <Menu label="Atalhos" icon="wrench">
          {tools.map(t => (
            <Dropdown.Item key={t.id} className="qb-menu__item" onSelect={() => onTool?.(t.id)}>
              {t.icon && <Icon name={t.icon} size={16} color="var(--qb-gold)" />}
              {t.label}
            </Dropdown.Item>
          ))}
        </Menu>
      )}
      {showAdministration && <Link to="/administracao" className="qb-tool"><Icon name="settings" size={14} />Administração</Link>}
      {onCollapse && (
        <button type="button" className="qb-tool" onClick={onCollapse}>
          <Icon name="chevrons-up" size={14} />
          Recolher controles
        </button>
      )}
    </div>
  );
}
export { GlobalToolbar };