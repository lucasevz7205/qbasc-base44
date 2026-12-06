import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { HorasPorDia } from '@/components/qb/planning/HorasPorDia';

const dataBR = iso => String(iso || '').split('-').reverse().join('/');

export function CartaoProposta({ grupo, onDesfazer, busy }) {
  const { validas, descartadas, estado } = grupo;
  return (
    <div style={{ border: '1px solid var(--divider)', borderRadius: 12, padding: 12, display: 'grid', gap: 8, background: 'var(--surface-2, transparent)' }}>
      <strong style={{ font: '600 13px/1.3 var(--font-body)' }}>
        {validas.length ? (estado === 'confirmada' ? 'Revisões agendadas' : 'Revisões propostas') : 'Nenhuma proposta válida'}
      </strong>
      {validas.map(p => (
        <div key={p.id} style={{ font: '400 13px/1.4 var(--font-body)' }}>
          <div><strong>{dataBR(p.data)}</strong> · {p.minutos} min · {p.materia}</div>
          <div style={{ color: 'var(--text-secondary)' }}>{p.titulo}</div>
          <div style={{ color: 'var(--text-muted)' }}>{p.motivo}</div>
        </div>
      ))}
      {descartadas.length > 0 && <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
        Descartadas pelas regras: {descartadas.map(d => d.motivo).join('; ')}.
      </div>}
      {estado === 'confirmada' && <Button size="sm" variant="secondary" icon="undo-2" disabled={busy} onClick={onDesfazer}>Desfazer</Button>}
      {estado === 'ignorada' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Ignorada.</span>}
      {estado === 'desfeita' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Desfeita: as tarefas foram arquivadas.</span>}
    </div>
  );
}

export function CartaoAtrasadas({ grupo, busy, onConfirmar, onCancelar, onDesfazer }) {
  const { itens, estado, automaticasIgnoradas } = grupo;
  return (
    <div style={{ border: '1px solid var(--divider)', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
      <strong style={{ font: '600 13px/1.3 var(--font-body)' }}>{itens.length ? 'Metas atrasadas (' + itens.length + ')' : 'Nenhuma meta atrasada'}</strong>
      {itens.map(t => <div key={t.id} style={{ font: '400 13px/1.4 var(--font-body)' }}>
        <strong>{dataBR(t.data)}</strong> · {t.titulo}{t.materia ? ' · ' + t.materia : ''}{t.minutos ? ' · ' + t.minutos + ' min' : ''}</div>)}
      {automaticasIgnoradas > 0 && <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>{automaticasIgnoradas} revisões automáticas atrasadas ficam como estão.</div>}
      {estado === 'pendente' && itens.length > 0 && <>
        <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>Confirmar marca estas metas como concluídas. Nada é apagado e dá para desfazer.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="sm" icon="check" disabled={busy} onClick={onConfirmar}>Já cumpri: marcar como concluídas</Button>
          <Button size="sm" variant="secondary" disabled={busy} onClick={onCancelar}>Cancelar</Button>
        </div></>}
      {estado === 'confirmada' && <Button size="sm" variant="secondary" icon="undo-2" disabled={busy} onClick={onDesfazer}>Desfazer</Button>}
      {estado === 'cancelada' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Cancelado. Nada foi alterado.</span>}
      {estado === 'desfeita' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Desfeito: as metas voltaram a ficar como estavam.</span>}
    </div>
  );
}

export function CartaoHoras({ grupo, busy, onSalvar, onCancelar }) {
  const [hours, setHours] = React.useState(grupo.hours);
  if (grupo.estado !== 'pendente') return <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>{grupo.estado === 'salva' ? 'Horas salvas no planejamento.' : 'Horas não alteradas.'}</span>;
  return (
    <div style={{ border: '1px solid var(--divider)', borderRadius: 12, padding: 12, display: 'grid', gap: 10 }}>
      <HorasPorDia hours={hours} onChange={setHours} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button size="sm" icon="check" disabled={busy || !hours.some(h => h > 0)} onClick={() => onSalvar(hours)}>Salvar horas</Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={onCancelar}>Cancelar</Button>
      </div>
    </div>
  );
}

export function CartaoPlanoPrioridades({ plano, busy, onConfirmar, onCancelar, onDesfazer, onPedirHoras }) {
  const { propostas = [], pendencias = [], vinculadas = [], estado, temHoras } = plano;
  return (
    <div style={{ border: '1px solid var(--divider)', borderRadius: 12, padding: 12, display: 'grid', gap: 8 }}>
      <strong style={{ font: '600 13px/1.3 var(--font-body)' }}>
        {propostas.length ? (estado === 'confirmada' ? `Plano adicionado (${propostas.length} metas)` : `Prévia do plano (${propostas.length} metas)`) : 'Nenhuma nova meta coube no período'}
      </strong>
      {propostas.map(p => (
        <div key={p.id} style={{ font: '400 13px/1.4 var(--font-body)' }}>
          <div><strong>{dataBR(p.data)}</strong> · {p.minutos} min · {p.rotulo}</div>
          <div style={{ color: 'var(--text-secondary)' }}>{p.materia} — {p.titulo}</div>
        </div>
      ))}
      {vinculadas.length > 0 && <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
        {vinculadas.length} {vinculadas.length === 1 ? 'etapa já agendada foi reaproveitada' : 'etapas já agendadas foram reaproveitadas'}.
      </div>}
      {pendencias.length > 0 && <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>
        {pendencias.map(p => `${p.titulo} (${p.etapa}): ${p.motivo}`).join(' · ')}
      </div>}
      {!temHoras && estado === 'pendente' && (
        <Button size="sm" variant="secondary" icon="clock" disabled={busy} onClick={onPedirHoras}>Definir minhas horas de estudo</Button>
      )}
      {estado === 'pendente' && propostas.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="sm" icon="check" disabled={busy} onClick={onConfirmar}>Confirmar no Planejamento</Button>
          <Button size="sm" variant="secondary" disabled={busy} onClick={onCancelar}>Cancelar</Button>
        </div>
      )}
      {estado === 'confirmada' && <Button size="sm" variant="secondary" icon="undo-2" disabled={busy} onClick={onDesfazer}>Desfazer</Button>}
      {estado === 'cancelada' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Prévia fechada sem alterações.</span>}
      {estado === 'desfeita' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Desfeito: as metas criadas foram arquivadas.</span>}
    </div>
  );
}