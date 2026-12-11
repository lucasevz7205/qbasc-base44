import React from 'react';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { HorasPorDia } from '@/components/qb/planning/HorasPorDia';

const dataBR = iso => String(iso || '').split('-').reverse().join('/');
const NOMES_PRIORIDADE = { recuperacao: 'Revisar e aferir', reforco: 'Praticar', diagnostico: 'Diagnosticar' };

export function BussolaDirecao({ diagnostico, busy, onIniciarPrioridade, onEnviar, onAbrirFlashcards }) {
  const prioPrincipal = diagnostico?.principal;
  return (
    <section aria-label="Direção imediata" style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 10, background: 'var(--surface-sunken)', display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span className="qb-overline" style={{ color: 'var(--text-accent)' }}>
          {prioPrincipal ? `${NOMES_PRIORIDADE[prioPrincipal.tipo] || 'Prioridade'} · ${prioPrincipal.materia}` : 'Bússola de estudo'}
        </span>
        {diagnostico?.causaGlobal && (
          <span style={{ font: '500 11px/1.2 var(--font-body)', color: 'var(--text-muted)' }}>
            Foco cognitivo: {diagnostico.causaGlobal.nome}
          </span>
        )}
      </div>
      {prioPrincipal ? (
        <>
          <div style={{ font: '600 14px/1.3 var(--font-heading)', color: 'var(--text-primary)' }}>{prioPrincipal.titulo}</div>
          <div style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-secondary)' }}>
            {prioPrincipal.motivo}
            {prioPrincipal.orientacao?.estudo?.titulo ? ` · ${prioPrincipal.orientacao.estudo.titulo}.` : ''}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <Button size="sm" icon={prioPrincipal.acao.tipo === 'questoes' ? 'target' : 'network'} onClick={() => onIniciarPrioridade(prioPrincipal)}>
              {prioPrincipal.acao.tipo === 'nexo' ? 'Abrir prática NEXO' : prioPrincipal.acao.tipo === 'mapa' ? 'Abrir mapa' : `Iniciar questões novas (${prioPrincipal.acao.questionIds.length})`}
            </Button>
            <Button size="sm" variant="secondary" icon="calendar-days" disabled={busy} onClick={() => onEnviar('Montar plano no tempo livre')}>
              Agendar no tempo livre
            </Button>
          </div>
        </>
      ) : (
        <div style={{ font: '400 13px/1.45 var(--font-body)', color: 'var(--text-secondary)' }}>
          Pergunte sobre qualquer método de estudo, estratégia CEBRASPE, dúvida do edital ou peça para organizar sua rotina.
        </div>
      )}
      {(diagnostico?.atrasadasCount > 0 || diagnostico?.cartoesAtrasados > 0 || diagnostico?.certezaErros > 0 || diagnostico?.mecanismoPrincipal || diagnostico?.microPrincipal) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4, borderTop: '1px solid var(--divider)' }}>
          {diagnostico.microPrincipal && (
            <button type="button" className="qb-chip" onClick={() => onEnviar(`Faça uma análise micro detalhada do ponto fraco "${diagnostico.microPrincipal.subtopico}" em ${diagnostico.microPrincipal.topico} e proponha um reforço cirúrgico.`)}>
              <Icon name="locate-fixed" size={13} />{diagnostico.microPrincipal.mascarado ? 'Oculto' : 'Micro'}: {diagnostico.microPrincipal.subtopico.slice(0, 34)} ({diagnostico.microPrincipal.erros} {diagnostico.microPrincipal.erros === 1 ? 'erro' : 'erros'})
            </button>
          )}
          {diagnostico.atrasadasCount > 0 && (
            <button type="button" className="qb-chip" onClick={() => onEnviar('Ver metas atrasadas')}>
              <Icon name="clock" size={13} />{diagnostico.atrasadasCount} {diagnostico.atrasadasCount === 1 ? 'meta atrasada' : 'metas atrasadas'}
            </button>
          )}
          {diagnostico.cartoesAtrasados > 0 && (
            <button type="button" className="qb-chip" onClick={onAbrirFlashcards}>
              <Icon name="layers" size={13} />{diagnostico.cartoesAtrasados} {diagnostico.cartoesAtrasados === 1 ? 'cartão atrasado' : 'cartões atrasados'}
            </button>
          )}
          {diagnostico.certezaErros > 0 && (
            <button type="button" className="qb-chip" onClick={() => onEnviar('Onde estou errando com alta certeza e como corrigir?')}>
              <Icon name="triangle-alert" size={13} />{diagnostico.certezaErros} {diagnostico.certezaErros === 1 ? 'erro com certeza' : 'erros com certeza'}
            </button>
          )}
          {diagnostico.mecanismoPrincipal && (
            <button type="button" className="qb-chip" onClick={() => onEnviar(`Analise meu Pareto 80/20 de dano líquido e a armadilha ${diagnostico.mecanismoPrincipal.codigo}`)}>
              <Icon name="shield-alert" size={13} />{diagnostico.mecanismoPrincipal.codigo} · {diagnostico.mecanismoPrincipal.nome} ({diagnostico.mecanismoPrincipal.erros})
            </button>
          )}
        </div>
      )}
    </section>
  );
}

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

const ICONE_ACAO = {
  iniciar_questoes: 'target',
  abrir_flashcards: 'layers',
  abrir_mapa: 'network',
  abrir_feynman: 'brain',
  abrir_cornell: 'notebook-pen',
  abrir_nexo: 'sparkles',
  abrir_tutor: 'message-circle',
  montar_plano: 'calendar-days',
  configurar_horas: 'clock',
  revisar_atrasadas: 'list-checks',
  navegar: 'compass',
};

export function CartaoAcoesAgente({ acoes, busy, onExecutar }) {
  if (!Array.isArray(acoes) || !acoes.length) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {acoes.map((a, idx) => (
        <Button
          key={`${a.tipo}-${a.topicId || ''}-${idx}`}
          size="sm"
          variant={idx === 0 ? 'primary' : 'secondary'}
          icon={ICONE_ACAO[a.tipo] || 'arrow-right'}
          disabled={busy}
          onClick={() => onExecutar(a)}
        >
          {a.rotulo}
        </Button>
      ))}
    </div>
  );
}