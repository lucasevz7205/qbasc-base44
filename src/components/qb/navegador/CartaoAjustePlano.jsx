import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { Badge } from '@/components/qb/core/Badge';

const dataBR = iso => String(iso || '').split('-').reverse().join('/');

export function CartaoAjustePlano({ ajuste, busy, onConfirmar, onCancelar, onDesfazer }) {
  const { adicionar = [], remover = [], restaurar = [], descartadas = [], estado } = ajuste || {};
  const temMudancas = adicionar.length > 0 || remover.length > 0 || restaurar.length > 0;
  const titulo = !temMudancas
    ? 'Nenhum ajuste válido para aplicar'
    : estado === 'confirmada'
      ? `Planejamento ajustado (${[
          remover.length && `${remover.length} ${remover.length === 1 ? 'removida' : 'removidas'}`,
          restaurar.length && `${restaurar.length} ${restaurar.length === 1 ? 'restaurada' : 'restauradas'}`,
          adicionar.length && `${adicionar.length} ${adicionar.length === 1 ? 'adicionada' : 'adicionadas'}`,
        ].filter(Boolean).join(' · ')})`
      : `Prévia do ajuste (${[
          remover.length && `−${remover.length}`,
          restaurar.length && `↺${restaurar.length}`,
          adicionar.length && `+${adicionar.length}`,
        ].filter(Boolean).join(' · ')})`;

  return (
    <div style={{ border: '1px solid var(--border-accent)', borderRadius: 12, padding: 12, display: 'grid', gap: 10, background: 'var(--surface-sunken)' }}>
      <strong style={{ font: '600 13px/1.3 var(--font-body)', color: 'var(--text-primary)' }}>{titulo}</strong>

      {remover.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <span className="qb-overline" style={{ color: 'var(--state-incorrect)' }}>
            Apagar metas ({remover.length})
          </span>
          {remover.map(r => (
            <div key={r.id} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(238,138,124,.35)', background: 'var(--state-incorrect-bg)', font: '400 13px/1.4 var(--font-body)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Icon name="trash-2" size={13} color="var(--state-incorrect)" />
                <strong>{dataBR(r.data)}</strong>
                {r.minutos > 0 && <span>· {r.minutos} min</span>}
                {r.materia && <span>· {r.materia}</span>}
              </div>
              <div style={{ color: 'var(--text-primary)', textDecoration: estado === 'confirmada' ? 'line-through' : 'none' }}>{r.titulo}</div>
              {r.motivo && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.motivo}</div>}
            </div>
          ))}
        </div>
      )}

      {restaurar.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <span className="qb-overline" style={{ color: 'var(--qb-gold)' }}>
            Restaurar metas apagadas ({restaurar.length})
          </span>
          {restaurar.map(r => (
            <div key={r.id} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(208,179,134,.45)', background: 'var(--surface)', font: '400 13px/1.4 var(--font-body)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Icon name="rotate-ccw" size={13} color="var(--qb-gold)" />
                <strong>{r.dataOriginal && r.dataOriginal !== r.data ? `${dataBR(r.dataOriginal)} → ${dataBR(r.data)}` : dataBR(r.data)}</strong>
                {r.minutos > 0 && <span>· {r.minutos} min</span>}
                {r.materia && <span>· {r.materia}</span>}
              </div>
              <div style={{ color: 'var(--text-primary)' }}>{r.titulo}</div>
              {r.motivo && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.motivo}</div>}
            </div>
          ))}
        </div>
      )}

      {adicionar.length > 0 && (
        <div style={{ display: 'grid', gap: 6 }}>
          <span className="qb-overline" style={{ color: 'var(--state-correct)' }}>
            Acrescentar metas ({adicionar.length})
          </span>
          {adicionar.map(a => (
            <div key={a.id} style={{ padding: '6px 8px', borderRadius: 8, border: '1px solid var(--divider)', background: 'var(--surface)', font: '400 13px/1.4 var(--font-body)', display: 'grid', gap: 3 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong>{dataBR(a.data)}</strong>
                <span>· {a.minutos} min</span>
                <Badge tone="gold" icon={a.icone}>{a.rotuloPratica}</Badge>
              </div>
              <div style={{ color: 'var(--text-primary)' }}>{a.materia && a.materia !== a.titulo ? `${a.materia} — ${a.titulo}` : a.titulo}</div>
              {a.subtopico && <div style={{ fontSize: 12, color: 'var(--qb-gold)' }}>Foco micro: {a.subtopico}</div>}
              {a.motivo && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.motivo}</div>}
              {a.excedeHoras && (
                <div style={{ fontSize: 11, color: 'var(--state-attention)' }}>Ultrapassa as horas configuradas para este dia.</div>
              )}
            </div>
          ))}
        </div>
      )}

      {descartadas.length > 0 && (
        <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
          Ignoradas na validação: {descartadas.map(d => d.motivo).join('; ')}.
        </div>
      )}

      {estado === 'pendente' && temMudancas && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="sm" icon="check" disabled={busy} onClick={onConfirmar}>Confirmar ajuste</Button>
          <Button size="sm" variant="secondary" disabled={busy} onClick={onCancelar}>Cancelar</Button>
        </div>
      )}
      {estado === 'confirmada' && (
        <Button size="sm" variant="secondary" icon="undo-2" disabled={busy} onClick={onDesfazer}>Desfazer ajuste</Button>
      )}
      {estado === 'cancelada' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Ajuste cancelado. Nada foi alterado.</span>}
      {estado === 'desfeita' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Ajuste desfeito: o planejamento voltou ao estado anterior.</span>}
    </div>
  );
}
export default CartaoAjustePlano;