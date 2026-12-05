import React from 'react';
import { splitStatement } from '@/lib/statement-structure';

/**
 * Enunciado Cebraspe em blocos: texto-base (um <p> por parágrafo, em painel próprio),
 * comando e assertiva. Regra única para todo item (ver splitStatement).
 */
export default function StatementBlocks({ text, style }) {
  const blocks = splitStatement(text);
  const base = blocks.filter((b) => b.kind === 'texto');
  const rest = blocks.filter((b) => b.kind !== 'texto');
  const reading = { font: 'var(--type-reading)', color: 'var(--text-primary)', maxWidth: 'var(--measure)' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, ...style }}>
      {base.length > 0 && (
        <div
          role="group"
          aria-label={base.length > 1 ? `Texto-base, ${base.length} parágrafos` : 'Texto-base'}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.9em', padding: '14px 16px', borderRadius: 12, borderLeft: '3px solid var(--divider)', background: 'var(--surface-sunken)', ...reading }}
        >
          {base.map((b, i) => (
            <p key={i} style={{ margin: 0, font: 'inherit' }}>{b.text}</p>
          ))}
        </div>
      )}
      {rest.map((b, i) =>
        b.kind === 'comando' ? (
          <p key={i} style={{ margin: 0, font: '500 14px/1.5 var(--font-body)', color: 'var(--text-muted)', maxWidth: 'var(--measure)' }}>{b.text}</p>
        ) : (
          <p key={i} style={{ margin: 0, ...reading }}>{b.text}</p>
        )
      )}
    </div>
  );
}
