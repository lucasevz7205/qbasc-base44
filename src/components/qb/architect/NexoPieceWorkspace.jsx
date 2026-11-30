import React from 'react';

export function NexoPieceTray({ children, label = 'Peças para encaixar' }) {
  const headingId = React.useId();
  return <aside className="nexo-piece-tray" aria-labelledby={headingId}>
    <h4 id={headingId}>{label}</h4>
    <div className="nexo-piece-tray__scroll" role="region" aria-labelledby={headingId} tabIndex={0}>
      {children}
    </div>
  </aside>;
}

export function NexoPieceWorkspace({ children, tray, choosing = Boolean(tray) }) {
  return <div className="nexo-piece-workspace" data-choosing-pieces={choosing}>
    {tray}
    <div className="nexo-piece-workspace__board">{children}</div>
  </div>;
}
