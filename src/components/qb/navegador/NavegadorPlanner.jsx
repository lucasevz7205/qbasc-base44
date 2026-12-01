import React from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArchitectLauncher } from '@/components/qb/architect/ArchitectLauncher';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { useRealStudy } from '@/lib/qb-real-data';
import { askNavegadorPlanner } from '@/lib/server-fns';
import { analiseErros, navegadorExport, navegadorTopicos } from '@/lib/navegador';
import {
  MAX_REVISOES_SEMANA, atrasadasParaConfirmar, pedidoDeAtrasadas, podeAlterarTarefa, registroConcluida, prefixoSemana, resumoParaPlanner, revisaoRecord, validarPropostas,
} from '@/lib/navegador-planner';
import { HorasPorDia } from '@/components/qb/planning/HorasPorDia';
import { PLAN_SETTINGS_ID, planSettings } from '@/lib/plan-settings';
import { posicaoAtalhoNavegador, posicaoInicialNavegador } from '@/lib/navegador-launcher-position';
import './navegador-launcher.css';

const POS_KEY = 'qbasc-navegador-planner-position-v1';
const HIST_KEY = 'qbasc-navegador-planner-history:v1:';
const SUGESTOES = ['Definir minhas horas de estudo', 'Ver metas atrasadas', 'Analisar minha semana', 'Onde estou errando mais?', 'Quais revisões pontuais você agendaria?'];
const dataBR = iso => iso.split('-').reverse().join('/');

function lerHistorico(account) {
  try { const v = JSON.parse(localStorage.getItem(HIST_KEY + account) || '[]'); return Array.isArray(v) ? v.slice(-30).map(m => (m?.grupo?.estado === 'pendente' ? { ...m, grupo: { ...m.grupo, estado: 'ignorada' } } : m?.atrasadas?.estado === 'pendente' ? { ...m, atrasadas: { ...m.atrasadas, estado: 'cancelada' } } : m?.horas?.estado === 'pendente' ? { ...m, horas: { ...m.horas, estado: 'cancelada' } } : m)) : []; } catch { return []; }
}
function gravarHistorico(account, msgs) {
  try { localStorage.setItem(HIST_KEY + account, JSON.stringify(msgs.slice(-30))); } catch { /* sem armazenamento local */ }
}

const ARCHITECT_LAUNCHER = '.qb-architect-launcher:not(.qb-navegador-launcher)';
function clampNavegador(position, viewport, size) {
  const architect = document.querySelector(ARCHITECT_LAUNCHER)?.getBoundingClientRect();
  return posicaoAtalhoNavegador(position, viewport, size, architect);
}
function defaultNavegador(viewport, size) {
  return clampNavegador(posicaoInicialNavegador(viewport, size), viewport, size);
}

function Bussola({ size = 28 }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
    <circle cx="16" cy="16" r="13.25" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth=".6" opacity=".55" />
    <path d="M16 3.5v4m0 17v4M3.5 16h4m17 0h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="m22.9 8.5-4.1 10.3-5.6-5.6 9.7-4.7Z" fill="currentColor" />
    <path d="m18.8 18.8-9.7 4.7 4.1-10.3 5.6 5.6Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="1.35" fill="var(--qb-navy)" stroke="currentColor" strokeWidth=".75" />
  </svg>;
}

function CartaoProposta({ grupo, onConfirmar, onIgnorar, onDesfazer, busy }) {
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
      {estado === 'pendente' && validas.length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button size="sm" icon="check" disabled={busy} onClick={onConfirmar}>Confirmar e agendar</Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={onIgnorar}>Ignorar</Button>
      </div>}
      {estado === 'confirmada' && <Button size="sm" variant="secondary" icon="undo-2" disabled={busy} onClick={onDesfazer}>Desfazer</Button>}
      {estado === 'ignorada' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Ignorada.</span>}
      {estado === 'desfeita' && <span style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Desfeita: as tarefas foram arquivadas.</span>}
    </div>
  );
}

function CartaoAtrasadas({ grupo, busy, onConfirmar, onCancelar, onDesfazer }) {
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


/** Borda de baixo da navegação principal (que fica fixa no topo), para o painel nunca cobrir as abas. */
function useTopoLivre() {
  const [top, setTop] = React.useState(8);
  React.useEffect(() => {
    let frame = 0;
    const medir = () => {
      frame = 0;
      const nav = document.querySelector('nav[aria-label="Navegação principal"]');
      const base = nav ? Math.ceil(nav.getBoundingClientRect().bottom) : 0;
      setTop(Math.min(Math.max(8, base + 8), Math.round(window.innerHeight * 0.4)));
    };
    const agendar = () => { if (!frame) frame = window.requestAnimationFrame(medir); };
    medir();
    window.addEventListener('resize', agendar);
    window.addEventListener('scroll', agendar, { passive: true });
    return () => { window.removeEventListener('resize', agendar); window.removeEventListener('scroll', agendar); if (frame) window.cancelAnimationFrame(frame); };
  }, []);
  return top;
}

function CartaoHoras({ grupo, busy, onSalvar, onCancelar }) {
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

function Painel({ onClose }) {
  const titleRef = React.useRef(null);
  const titleId = React.useId();
  const top = useTopoLivre();
  const { records, QB_DATA, QB_PLAN, QB_EDITAL, accountId, save } = useRealStudy();
  const ask = useServerFn(askNavegadorPlanner);
  const [msgs, setMsgs] = React.useState(() => lerHistorico(accountId));
  const [texto, setTexto] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [erro, setErro] = React.useState('');
  const fim = React.useRef(null);
  const today = QB_PLAN.today;
  const existentes = React.useMemo(() => new Set((records?.planejamento || []).map(r => r.id)), [records]);
  const jaNaSemana = React.useMemo(() => QB_PLAN.tasks.filter(t => t.id.startsWith(prefixoSemana(today))).length, [QB_PLAN.tasks, today]);

  React.useEffect(() => { gravarHistorico(accountId, msgs.map(({ role, text, grupo, atrasadas, horas }) => ({ role, text, grupo, atrasadas, horas }))); fim.current?.scrollIntoView?.({ block: 'end' }); }, [msgs, accountId]);
  React.useEffect(() => {
    const k = e => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('[role=alertdialog]')) return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onClose]);
  React.useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, []);

  const contexto = () => {
    const payload = navegadorExport(records, QB_DATA.questions, today);
    const topicos = navegadorTopicos(payload.respostas, today);
    const erros = analiseErros(payload.respostas, today);
    const resumo = resumoParaPlanner({ topicos, erros, tasks: QB_PLAN.tasks, today, subjects: QB_EDITAL.subjects, horas: QB_PLAN.hours });
    return resumo;
  };

  const enviar = async mensagem => {
    const t = mensagem.trim();
    if (!t || busy) return;
    setErro(''); setBusy(true); setTexto('');
    const anteriores = msgs;
    setMsgs([...anteriores, { role: 'user', text: t }]);
    const semHoras = !(QB_PLAN.hours || []).some(h => h > 0);
    if (/\bhoras?\b/i.test(t) && /(defin|configur|escolh|mud|ajust|alter|quant|dispon)/i.test(t)) {
      setMsgs(m => [...m, { role: 'tutor', text: 'Escolha as horas de estudo de cada dia. Só salvo quando você clicar em Salvar horas.', horas: { hours: Array.from({ length: 7 }, (_, i) => Number(QB_PLAN.hours?.[i]) || 0), estado: 'pendente' } }]);
      setBusy(false);
      return;
    }
    if (pedidoDeAtrasadas(t) || t === 'Ver metas atrasadas') {
      const a = atrasadasParaConfirmar(QB_PLAN.tasks);
      setMsgs(m => [...m, { role: 'tutor', text: a.itens.length ? 'Estas são as metas atrasadas. Confirme abaixo se já foram cumpridas; eu não altero nada antes disso.' : 'Não há metas atrasadas no momento.', atrasadas: { ...a, estado: 'pendente' } }]);
      setBusy(false);
      return;
    }
    try {
      const resumo = contexto();
      const r = await ask({ data: { resumo, userMessage: t, history: anteriores.slice(-10).map(m => ({ role: m.role, text: m.text })) } });
      const { validas, descartadas } = validarPropostas(r.propostas, { today, subjects: QB_EDITAL.subjects, horas: QB_PLAN.hours, tasks: QB_PLAN.tasks, existentes, jaNaSemana });
      const grupo = r.propostas.length ? { validas, descartadas, estado: 'pendente' } : undefined;
      setMsgs(m => [...m, { role: 'tutor', text: r.resposta || 'Sem resposta.', grupo },
        ...(semHoras && r.propostas.length ? [{ role: 'tutor', text: 'Seu plano não tem horas de estudo definidas, então nenhuma revisão cabe em nenhum dia. Defina abaixo.', horas: { hours: [0, 0, 0, 0, 0, 0, 0], estado: 'pendente' } }] : [])]);
    } catch (e) {
      setErro(e?.message || 'Não foi possível falar com o Navegador agora.');
    } finally { setBusy(false); }
  };

  const mudar = (i, estado) => setMsgs(m => m.map((x, j) => (j === i ? { ...x, grupo: { ...x.grupo, estado } } : x)));
  const salvarHoras = async (i, hours) => {
    setBusy(true); setErro('');
    try {
      await save('planejamento', PLAN_SETTINGS_ID, planSettings({ ...QB_PLAN, hours }));
      setMsgs(m => m.map((x, j) => (j === i ? { ...x, horas: { ...x.horas, hours, estado: 'salva' } } : x)));
    } catch { setErro('Não foi possível salvar as horas no Base44. Tente novamente.'); }
    finally { setBusy(false); }
  };
  const mudarAtrasadas = (i, estado, extra = {}) => setMsgs(m => m.map((x, j) => (j === i ? { ...x, atrasadas: { ...x.atrasadas, estado, ...extra } } : x)));
  const concluirAtrasadas = async i => {
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      const anteriores = {};
      for (const it of msgs[i].atrasadas.itens) {
        const task = QB_PLAN.tasks.find(t => t.id === it.id);
        if (!task || task.status !== 'late') continue; // só o que ainda está atrasado
        anteriores[task.id] = task.raw;
        await save('planejamento', task.id, registroConcluida(task, ts));
      }
      mudarAtrasadas(i, 'confirmada', { anteriores });
    } catch { setErro('Não foi possível salvar no Base44. Nada foi marcado como concluído; tente novamente.'); }
    finally { setBusy(false); }
  };
  const desfazerAtrasadas = async i => {
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const [id, raw] of Object.entries(msgs[i].atrasadas.anteriores || {})) await save('planejamento', id, { ...raw, atualizadoEm: ts });
      mudarAtrasadas(i, 'desfeita');
    } catch { setErro('Não foi possível desfazer agora.'); }
    finally { setBusy(false); }
  };
  const confirmar = async i => {
    const grupo = msgs[i].grupo;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const p of grupo.validas) {
        if (existentes.has(p.id)) continue; // nunca sobrescreve
        await save('planejamento', p.id, revisaoRecord(p, today, ts));
      }
      mudar(i, 'confirmada');
    } catch { setErro('Não foi possível salvar no Base44. Nada foi marcado como agendado; tente novamente.'); }
    finally { setBusy(false); }
  };
  const desfazer = async i => {
    const grupo = msgs[i].grupo;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const p of grupo.validas) {
        const task = QB_PLAN.tasks.find(t => t.id === p.id);
        if (task && podeAlterarTarefa(task)) await save('planejamento', p.id, { ...task.raw, arquivadaEm: ts, atualizadoEm: ts });
      }
      mudar(i, 'desfeita');
    } catch { setErro('Não foi possível desfazer agora.'); }
    finally { setBusy(false); }
  };

  return (
    <div role="dialog" aria-label="O Navegador — planejamento em conversa" data-qb-navegador-planner className="qb-panel qb-panel--ornate"
      style={{ top }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--divider)' }}>
        <span className="qb-navegador-emblem"><Bussola /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div ref={titleRef} id={titleId} tabIndex={-1} style={{ font: '400 20px/1.2 var(--font-heading)', color: 'var(--text-primary)' }}>O Navegador</div>
          <div style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Planejamento em conversa · propõe, você confirma</div>
        </div>
        <button type="button" className="qb-iconbtn" aria-label="Fechar o Navegador" onClick={onClose}><Icon name="x" size={16} /></button>
      </header>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12, display: 'grid', gap: 10, alignContent: 'start' }} aria-live="polite">
        {!msgs.length && <p style={{ margin: 0, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
          Eu leio a análise semanal (erros, Pareto, recuperação e mitigação) e proponho até {MAX_REVISOES_SEMANA} revisões pontuais por semana. Nada é agendado sem a sua confirmação, e eu só mexo no que eu mesmo criei.
        </p>}
        {msgs.map((m, i) => (
          <div key={i} style={{ display: 'grid', gap: 8, justifyItems: m.role === 'user' ? 'end' : 'start' }}>
            <div style={{ maxWidth: '92%', whiteSpace: 'pre-wrap', padding: '8px 12px', borderRadius: 12, font: '400 14px/1.5 var(--font-body)',
              background: m.role === 'user' ? 'var(--qb-navy)' : 'transparent', color: m.role === 'user' ? 'var(--qb-ivory)' : 'var(--text-primary)',
              border: m.role === 'user' ? 'none' : '1px solid var(--divider)' }}>{m.text}</div>
            {m.horas && <CartaoHoras grupo={m.horas} busy={busy} onSalvar={h => salvarHoras(i, h)} onCancelar={() => setMsgs(x => x.map((y, j) => (j === i ? { ...y, horas: { ...y.horas, estado: 'cancelada' } } : y)))} />}
            {m.atrasadas && <CartaoAtrasadas grupo={m.atrasadas} busy={busy} onConfirmar={() => concluirAtrasadas(i)} onCancelar={() => mudarAtrasadas(i, 'cancelada')} onDesfazer={() => desfazerAtrasadas(i)} />}
            {m.grupo && <CartaoProposta grupo={m.grupo} busy={busy} onConfirmar={() => confirmar(i)} onIgnorar={() => mudar(i, 'ignorada')} onDesfazer={() => desfazer(i)} />}
          </div>
        ))}
        {busy && <span style={{ font: '400 13px/1 var(--font-body)', color: 'var(--text-muted)' }}>Analisando…</span>}
        {erro && <p role="alert" style={{ margin: 0, color: 'var(--state-incorrect)', font: '400 13px/1.4 var(--font-body)' }}>{erro}</p>}
        <div ref={fim} />
      </div>
      <div style={{ padding: 10, borderTop: '1px solid var(--divider)', display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {SUGESTOES.map(s => <button key={s} type="button" className="qb-btn qb-btn--secondary qb-btn--sm" disabled={busy} onClick={() => enviar(s)}>{s}</button>)}
        </div>
        <form onSubmit={e => { e.preventDefault(); enviar(texto); }} style={{ display: 'flex', gap: 8 }}>
          <input value={texto} onChange={e => setTexto(e.target.value)} maxLength={1500} aria-label="Mensagem para o Navegador" placeholder="Pergunte ou peça um ajuste no plano"
            style={{ flex: 1, minWidth: 0, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--divider)', background: 'transparent', color: 'inherit', font: '400 14px/1.4 var(--font-body)' }} />
          <Button type="submit" size="sm" icon="send" disabled={busy || !texto.trim()} aria-label="Enviar" />
        </form>
      </div>
    </div>
  );
}

/** O launcher acompanha as telas autenticadas, inclusive o chat do Arquiteto. */
export function NavegadorPlannerLayer({ open, setOpen }) {
  const { isAdmin } = useRealStudy();
  const actionRef = React.useRef(null);
  const close = React.useCallback(() => {
    setOpen(false);
    window.requestAnimationFrame(() => actionRef.current?.focus({ preventScroll: true }));
  }, [setOpen]);
  if (!isAdmin) return null;
  return <>
    <ArchitectLauncher
      hidden={open}
      className="qb-navegador-launcher"
      label="O Navegador"
      target="do Navegador"
      storageKey={POS_KEY}
      defaultPosition={defaultNavegador}
      constrain={clampNavegador}
      avoidSelector={ARCHITECT_LAUNCHER}
      emblem={<Bussola />}
      actionRef={actionRef}
      zIndex={78}
      onOpen={() => setOpen(true)}
    />
    {open && <Painel onClose={close} />}
  </>;
}
export default NavegadorPlannerLayer;
