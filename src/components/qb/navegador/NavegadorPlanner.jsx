import { propostaCognitivaNavegador } from '@/lib/navegador-planner';
import { useQuery } from '@tanstack/react-query';
import { COGNITION_ACTION } from '@/lib/cognition';
import React from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArchitectLauncher } from '@/components/qb/architect/ArchitectLauncher';
import { useAccountPilotAccess } from '@/lib/useAccountPilotAccess';
import { recomendarCognicao, calcularPrioridadesNavegador, montarPlanoNavegador, registroMetaPrioridade, topicosComNexoNavegador } from '@/lib/navegador-prioridades';
import { nexoShortcutFor } from '@/lib/nexo/visual-revision-topics';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { useRealStudy } from '@/lib/qb-real-data';
import { useQBStudy } from '@/lib/QBStudyContext';
import { askNavegadorPlanner, listCognition } from '@/lib/server-fns';
import { obterAnaliseNavegadorCache } from '@/lib/navegador-cache';
import { filtrarCartoesMicro, filtrarQuestoesMicro } from '@/lib/navegador';
import {
  ajusteMetaRecord, atrasadasParaConfirmar, diagnosticarMomentoEstudo, pedidoDeAtrasadas, pedidoDePlano, podeAlterarTarefa, podeRemoverTarefaNoAjuste, podeRestaurarTarefaNoAjuste, registroArquivada, registroConcluida, registroRestaurada, respostaAgenteLocal, resumoParaPlanner, validarAjustePlano,
} from '@/lib/navegador-planner';
import { PLAN_SETTINGS_ID, planSettings } from '@/lib/plan-settings';
import { posicaoAtalhoNavegador, posicaoInicialNavegador } from '@/lib/navegador-launcher-position';
import { BussolaDirecao, CartaoProposta, CartaoAtrasadas, CartaoHoras, CartaoPlanoPrioridades, CartaoAcoesAgente } from '@/components/qb/navegador/NavegadorPlannerCards';
import { CartaoAjustePlano } from '@/components/qb/navegador/CartaoAjustePlano';
import './navegador-launcher.css';

const POS_KEY = 'qbasc-navegador-planner-position-v1';
const HIST_KEY = 'qbasc-navegador-planner-history:v1:';
const SUGESTOES = ['Pontos fracos ocultos (análise micro)', 'Ajustar meu planejamento da semana', 'Montar plano no tempo livre', 'Analisar minha semana', 'Onde estou errando mais?', 'Definir minhas horas de estudo', 'Ver metas atrasadas'];

const isMensagemFalhaAntiga = m =>
  typeof m?.text === 'string' && m.text.startsWith('O chat não conseguiu responder agora.');

function lerHistorico(account) {
  try {
    const v = JSON.parse(localStorage.getItem(HIST_KEY + account) || '[]');
    if (!Array.isArray(v)) return [];
    return v
      .filter(m => m && !isMensagemFalhaAntiga(m))
      .slice(-30)
      .map(m => (m?.grupo?.estado === 'pendente' ? { ...m, grupo: { ...m.grupo, estado: 'ignorada' } } : m?.plano?.estado === 'pendente' ? { ...m, plano: { ...m.plano, estado: 'cancelada' } } : m?.ajuste?.estado === 'pendente' ? { ...m, ajuste: { ...m.ajuste, estado: 'cancelada' } } : m?.atrasadas?.estado === 'pendente' ? { ...m, atrasadas: { ...m.atrasadas, estado: 'cancelada' } } : m?.horas?.estado === 'pendente' ? { ...m, horas: { ...m.horas, estado: 'cancelada' } } : m));
  } catch { return []; }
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

function Painel({ onClose, onOpenPrioridades }) {
  const titleRef = React.useRef(null);
  const titleId = React.useId();
  const top = useTopoLivre();
  const { records, QB_DATA, QB_PLAN, QB_EDITAL, accountId, save } = useRealStudy();
  const { state: studyState, go, dispatch, openArchitect } = useQBStudy();
  const ask = useServerFn(askNavegadorPlanner);
  const listEvidence = useServerFn(listCognition);
  const { data: cognicao } = useQuery({
    queryKey: ['qbasc-cognition-overview', accountId], queryFn: () => listEvidence(),
    retry: false, staleTime: 0, enabled: Boolean(accountId),
  });
  const podeNexo = useAccountPilotAccess(true);
  const [msgs, setMsgs] = React.useState(() => lerHistorico(accountId));
  const [texto, setTexto] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [erro, setErro] = React.useState('');
  const fim = React.useRef(null);
  const today = QB_PLAN.today;
  React.useEffect(() => { gravarHistorico(accountId, msgs.map(({ role, text, acoes, grupo, plano, ajuste, atrasadas, horas }) => ({ role, text, acoes, grupo, plano, ajuste, atrasadas, horas }))); fim.current?.scrollIntoView?.({ block: 'end' }); }, [msgs, accountId]);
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

  const analiseViva = React.useMemo(() => {
    const { payload, analise: topicos, erros, micro, cartoes } = obterAnaliseNavegadorCache({
      records,
      questions: QB_DATA.questions,
      flashcards: QB_DATA.flashcards,
      subjects: QB_EDITAL.subjects,
      mindMaps: QB_DATA.mindMaps,
      mapNodes: QB_DATA.mapNodes,
      today,
    });
    const nexoTopics = topicosComNexoNavegador(podeNexo, QB_DATA.mindMaps);
    const prioridades = calcularPrioridadesNavegador({
      respostas: payload.respostas, records, questions: QB_DATA.questionBank, mindMaps: QB_DATA.mindMaps,
      subjects: QB_EDITAL.subjects, today, tasks: QB_PLAN.tasks, nexoTopics,
    });
    const diagnostico = diagnosticarMomentoEstudo({
      topicos, erros, cartoes, tasks: QB_PLAN.tasks, today, horas: QB_PLAN.hours, prioridades, micro,
    });
    return { payload, topicos, erros, micro, cartoes, prioridades, diagnostico, nexoTopics };
  }, [records, QB_DATA.questions, QB_DATA.questionBank, QB_DATA.mindMaps, QB_DATA.mapNodes, QB_DATA.flashcards, QB_EDITAL.subjects, QB_PLAN.tasks, QB_PLAN.hours, today, podeNexo]);

  const propostaCognitiva = cognicao?.enabled && propostaCognitivaNavegador(recomendarCognicao({
    prioridades: analiseViva.prioridades, evidence: cognicao.evidence, subjects: QB_EDITAL.subjects,
  }));

  const iniciarAcaoPrioridade = p => {
    if (!p?.acao) return;
    const { tipo, subjectId, topicId, questionIds } = p.acao;
    onClose();
    if (tipo === 'nexo') {
      const shortcut = nexoShortcutFor(topicId, QB_DATA.mindMaps.some(map => map.topicId === topicId));
      if (podeNexo && shortcut) openArchitect({ subjectId, topicId, origin: 'Navegador', visualLabEntry: shortcut.visualLabEntry }, 'visual-lab');
    } else if (tipo === 'mapa') {
      dispatch({ action: 'mindmap', subjectId, topicId }, 'performance');
    } else {
      go('questions', { subjectId, topicId, questionIds, filter: 'unseen' });
    }
  };

  const resolverAlvo = topicIdSugerido => {
    const subjects = QB_EDITAL?.subjects || [];
    if (topicIdSugerido) {
      for (const s of subjects) {
        const top = s.topics.find(t => t.id === topicIdSugerido || t.code === topicIdSugerido);
        if (top) return { subjectId: s.id, topicId: top.id };
      }
    }
    const prio = analiseViva.prioridades[0];
    if (prio) return { subjectId: prio.subjectId, topicId: prio.topicId, prio };
    const fallbackSub = subjects.find(s => s.id === studyState?.subjectId) || subjects[0];
    const fallbackTop = fallbackSub?.topics?.find(t => t.id === studyState?.topicId) || fallbackSub?.topics?.[0];
    return { subjectId: fallbackSub?.id || 'dc', topicId: fallbackTop?.id || 'dc-1' };
  };

  const contexto = () => {
    const { topicos, erros, micro, cartoes, prioridades, nexoTopics } = analiseViva;
    const resumo = resumoParaPlanner({ topicos, erros, micro, tasks: QB_PLAN.tasks, archivedTasks: QB_PLAN.archivedTasks, today, subjects: QB_EDITAL.subjects, horas: QB_PLAN.hours, cartoes, nexoTopics });
    const prioridadesCalculadas = prioridades.map(({ topicId, titulo, materia, tipo, motivo, evidencias, orientacao, acao, medicao }) => ({
      topicId, titulo, materia, tipo, motivo, evidencias,
      metodoEstudo: orientacao?.estudo?.metodo || null,
      acaoProva: orientacao?.prova?.acao || null,
      medicao, acao: acao.tipo,
    }));
    const payload = {
      ...resumo,
      estudoAtual: { subjectId: studyState?.subjectId || null, topicId: studyState?.topicId || null },
      prioridadesCalculadas,
    };
    if (JSON.stringify(payload).length > 48000) {
      payload.proximasTarefas = (payload.proximasTarefas || []).slice(0, 6);
      payload.arquivadasTarefas = (payload.arquivadasTarefas || []).slice(0, 15);
      payload.assuntosComSinal = (payload.assuntosComSinal || []).slice(0, 5);
      payload.pontosFracosMicro = (payload.pontosFracosMicro || []).slice(0, 6);
      payload.foco80 = (payload.foco80 || []).slice(0, 5);
      payload.mitigacao = (payload.mitigacao || []).slice(0, 4);
    }
    return payload;
  };

  const criarDadosPlano = () => {
    const { prioridades } = analiseViva;
    const plano = montarPlanoNavegador({ prioridades, tasks: QB_PLAN.tasks, archivedTasks: QB_PLAN.archivedTasks, hours: QB_PLAN.hours, today });
    const temHoras = Array.isArray(QB_PLAN.hours) && QB_PLAN.hours.some(h => Number(h) > 0);
    return { ...plano, temHoras, estado: 'pendente' };
  };

  const abrirCartaoHoras = () => {
    setMsgs(m => [...m, { role: 'tutor', text: 'Escolha as horas de estudo de cada dia. Só salvo quando você clicar em Salvar horas.', horas: { hours: Array.from({ length: 7 }, (_, i) => Number(QB_PLAN.hours?.[i]) || 0), estado: 'pendente' } }]);
  };

  const abrirPreviaPlano = () => {
    const { prioridades } = analiseViva;
    if (!prioridades.length) {
      setMsgs(m => [...m, {
        role: 'tutor',
        text: 'Ainda não há prioridades com sinal acionável ou questões novas disponíveis para agendar. Que tal iniciar uma bateria diagnóstica de questões inéditas?',
        acoes: [{ tipo: 'iniciar_questoes', rotulo: 'Iniciar bateria diagnóstica' }],
      }]);
      return;
    }
    const plano = criarDadosPlano();
    const textoPlano = plano.propostas.length
      ? 'Distribuí as prioridades atuais no seu tempo livre (exercício, revisão e resumo em dias separados), sem alterar suas metas existentes. Revise e confirme abaixo:'
      : !plano.temHoras
        ? 'Você ainda não definiu suas horas disponíveis na semana. Configure suas horas para eu encaixar as metas.'
        : 'Nenhuma nova etapa coube no calendário atual sem mexer nas metas existentes.';
    setMsgs(m => [...m, { role: 'tutor', text: textoPlano, plano }]);
  };

  const executarAcaoAgente = acao => {
    if (!acao) return;
    if (acao.tipo === 'configurar_horas') { abrirCartaoHoras(); return; }
    if (acao.tipo === 'montar_plano') { abrirPreviaPlano(); return; }
    if (acao.tipo === 'revisar_atrasadas') {
      const a = atrasadasParaConfirmar(QB_PLAN.tasks);
      setMsgs(m => [...m, { role: 'tutor', text: a.itens.length ? 'Estas são as metas atrasadas. Confirme abaixo se já foram cumpridas; eu não altero nada antes disso.' : 'Não há metas atrasadas no momento.', atrasadas: { ...a, estado: 'pendente' } }]);
      return;
    }
    const alvo = resolverAlvo(acao.topicId);
    const prioMatch = analiseViva.prioridades.find(p => p.topicId === alvo.topicId);
    const temMicro = Boolean(acao.nodeId || acao.subtopico);
    if (acao.tipo === 'iniciar_questoes') {
      if (temMicro) {
        const microQs = filtrarQuestoesMicro(QB_DATA.questionBank, { topicId: alvo.topicId, nodeId: acao.nodeId, subtopico: acao.subtopico });
        if (microQs.length) {
          onClose();
          go('questions', {
            subjectId: alvo.subjectId,
            topicId: alvo.topicId,
            ...(acao.nodeId ? { nodeId: acao.nodeId } : {}),
            questionIds: microQs.slice(0, 12).map(q => q.id),
            ...(acao.subtopico ? { concept: acao.subtopico } : {}),
          });
          return;
        }
      }
      if (prioMatch?.treino || prioMatch?.acao?.tipo === 'questoes') {
        iniciarAcaoPrioridade({ acao: prioMatch.treino || prioMatch.acao });
      } else {
        onClose();
        go('questions', { subjectId: alvo.subjectId, topicId: alvo.topicId, filter: 'unseen' });
      }
      return;
    }
    if (acao.tipo === 'abrir_flashcards') {
      onClose();
      if (temMicro) {
        const microCards = filtrarCartoesMicro(QB_DATA.flashcards, { topicId: alvo.topicId, nodeId: acao.nodeId, subtopico: acao.subtopico });
        if (microCards.length) {
          go('flashcards', { subjectId: alvo.subjectId, topicId: alvo.topicId, cardIds: microCards.map(c => c.id), ...(acao.subtopico ? { concept: acao.subtopico } : {}) });
          return;
        }
      }
      go('flashcards', { subjectId: alvo.subjectId, topicId: alvo.topicId });
      return;
    }
    if (acao.tipo === 'abrir_mapa') {
      onClose();
      dispatch({ action: 'mindmap', subjectId: alvo.subjectId, topicId: alvo.topicId, ...(acao.nodeId ? { nodeId: acao.nodeId } : {}) }, 'performance');
      return;
    }
    if (acao.tipo === 'abrir_feynman') {
      onClose();
      openArchitect({ subjectId: alvo.subjectId, topicId: alvo.topicId, ...(acao.nodeId ? { nodeId: acao.nodeId } : {}), origin: 'Navegador' }, 'feynman');
      return;
    }
    if (acao.tipo === 'abrir_cornell') {
      onClose();
      openArchitect({ subjectId: alvo.subjectId, topicId: alvo.topicId, origin: 'Navegador' }, 'cornell');
      return;
    }
    if (acao.tipo === 'abrir_nexo') {
      const shortcut = nexoShortcutFor(alvo.topicId, QB_DATA.mindMaps.some(map => map.topicId === alvo.topicId));
      onClose();
      if (podeNexo && shortcut) {
        openArchitect({ subjectId: alvo.subjectId, topicId: alvo.topicId, origin: 'Navegador', visualLabEntry: shortcut.visualLabEntry }, 'visual-lab');
      } else {
        openArchitect({ subjectId: alvo.subjectId, topicId: alvo.topicId, origin: 'Navegador' }, 'visual-lab');
      }
      return;
    }
    if (acao.tipo === 'abrir_tutor') {
      onClose();
      openArchitect({ subjectId: alvo.subjectId, topicId: alvo.topicId, ...(acao.nodeId ? { nodeId: acao.nodeId } : {}), origin: 'Navegador', tutorMode: acao.modoTutor || 'socratico' }, 'tutor');
      return;
    }
    if (acao.tipo === 'navegar') {
      const mapaRotas = { treinar: 'train', planejamento: 'plan', desempenho: 'performance', edital: 'edital', simulado: 'simulado', questoes: 'questions', flashcards: 'flashcards', mapas: 'mindmap' };
      onClose();
      go(mapaRotas[acao.destino] || 'train');
    }
  };

  const enviar = async mensagem => {
    const t = mensagem.trim();
    if (!t || busy) return;
    setErro(''); setBusy(true); setTexto('');
    const anteriores = msgs;
    setMsgs([...anteriores, { role: 'user', text: t }]);
    if (t === 'Definir minhas horas de estudo') {
      abrirCartaoHoras();
      setBusy(false);
      return;
    }
    const querTambemAcrescentar = /(acrescent|adicion|coloc|cri[ae]|agend|troc|substitu|restaur|recuper|reaver|volta|apagad|arquivad|mapa|card|cart[aã]o|cart[oõ]es|iten|quest|tutor|feynman|nexo|visual|discursiv|reda[cç][aã]o)/i.test(t);
    if ((pedidoDeAtrasadas(t) && !querTambemAcrescentar) || t === 'Ver metas atrasadas') {
      const a = atrasadasParaConfirmar(QB_PLAN.tasks);
      setMsgs(m => [...m, { role: 'tutor', text: a.itens.length ? 'Estas são as metas atrasadas. Confirme abaixo se já foram cumpridas; eu não altero nada antes disso.' : 'Não há metas atrasadas no momento.', atrasadas: { ...a, estado: 'pendente' } }]);
      setBusy(false);
      return;
    }
    if (t === 'Montar plano no tempo livre') {
      abrirPreviaPlano();
      setBusy(false);
      return;
    }
    let resumo;
    try {
      resumo = contexto();
      const historyLimpo = anteriores
        .filter(m => (m?.role === 'user' || m?.role === 'tutor') && typeof m.text === 'string' && m.text.trim() && !isMensagemFalhaAntiga(m))
        .slice(-10)
        .map(m => ({ role: m.role, text: m.text.slice(0, 2500) }));
      const r = await ask({ data: { resumo, userMessage: t, history: historyLimpo } });
      const acoes = Array.isArray(r.acoes) ? r.acoes : [];
      const ajusteValidado = r.ajustePlano
        ? validarAjustePlano(r.ajustePlano, {
            today,
            subjects: QB_EDITAL.subjects,
            horas: QB_PLAN.hours,
            tasks: QB_PLAN.tasks,
            archivedTasks: QB_PLAN.archivedTasks,
            nexoTopics: analiseViva.nexoTopics,
          })
        : null;
      const temAjuste = !!(ajusteValidado && (ajusteValidado.adicionar.length || ajusteValidado.remover.length || ajusteValidado.restaurar.length || ajusteValidado.descartadas.length));
      const querPlano = pedidoDePlano(t) && !temAjuste;
      const querHoras = /\bhoras?\b/i.test(t) && /(defin|configur|escolh|mud|ajust|alter)/i.test(t) && !/\?/.test(t);
      const acoesBotoes = acoes.filter(a => !(querPlano && a.tipo === 'montar_plano') && !(querHoras && a.tipo === 'configurar_horas'));
      setMsgs(m => [...m, {
        role: 'tutor',
        text: r.resposta || 'Aqui está minha análise com base no seu momento de estudo.',
        ...(acoesBotoes.length ? { acoes: acoesBotoes } : {}),
        ...(temAjuste ? { ajuste: { ...ajusteValidado, estado: 'pendente' } } : {}),
        ...(querPlano && analiseViva.prioridades.length ? { plano: criarDadosPlano() } : {}),
        ...(querHoras ? { horas: { hours: Array.from({ length: 7 }, (_, i) => Number(QB_PLAN.hours?.[i]) || 0), estado: 'pendente' } } : {}),
      }]);
    } catch {
      const local = respostaAgenteLocal({ userMessage: t, diagnostico: analiseViva.diagnostico, topicos: analiseViva.topicos, erros: analiseViva.erros, micro: analiseViva.micro });
      setMsgs(m => [...m, {
        role: 'tutor',
        text: local.resposta,
        ...(local.acoes?.length ? { acoes: local.acoes } : {}),
        ...(pedidoDePlano(t) && analiseViva.prioridades.length ? { plano: criarDadosPlano() } : {}),
      }]);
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
  const mudarPlano = (i, estado, extra = {}) => setMsgs(m => m.map((x, j) => (j === i ? { ...x, plano: { ...x.plano, estado, ...extra } } : x)));
  const confirmarPlano = async i => {
    const planoMsg = msgs[i]?.plano;
    if (!planoMsg?.propostas?.length) return;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const p of planoMsg.propostas) {
        await save('planejamento', p.id, registroMetaPrioridade(p, ts));
      }
      mudarPlano(i, 'confirmada');
    } catch {
      setErro('Não foi possível salvar o plano no Base44. Tente novamente.');
    } finally { setBusy(false); }
  };
  const desfazerPlano = async i => {
    const planoMsg = msgs[i]?.plano;
    if (!planoMsg?.propostas?.length) return;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const p of planoMsg.propostas) {
        const task = QB_PLAN.tasks.find(t => t.id === p.id);
        if (task && podeAlterarTarefa(task)) await save('planejamento', p.id, { ...task.raw, arquivadaEm: ts, atualizadoEm: ts });
      }
      mudarPlano(i, 'desfeita');
    } catch {
      setErro('Não foi possível desfazer o plano agora.');
    } finally { setBusy(false); }
  };

  const mudarAjuste = (i, estado, extra = {}) => setMsgs(m => m.map((x, j) => (j === i ? { ...x, ajuste: { ...x.ajuste, estado, ...extra } } : x)));
  const confirmarAjuste = async i => {
    const aj = msgs[i]?.ajuste;
    if (!aj || (!aj.adicionar?.length && !aj.remover?.length && !aj.restaurar?.length)) return;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      const removidasOriginais = {};
      for (const r of aj.remover || []) {
        const task = QB_PLAN.tasks.find(t => t.id === r.id);
        if (!task || !podeRemoverTarefaNoAjuste(task)) continue;
        removidasOriginais[task.id] = task.raw;
        await save('planejamento', task.id, registroArquivada(task, ts));
      }
      const restauradasOriginais = {};
      for (const res of aj.restaurar || []) {
        const task = (QB_PLAN.archivedTasks || []).find(t => t.id === res.id) || QB_PLAN.tasks.find(t => t.id === res.id);
        if (!task || !podeRestaurarTarefaNoAjuste(task)) continue;
        restauradasOriginais[task.id] = task.raw;
        const novaData = res.data && res.data !== task.date ? res.data : undefined;
        await save('planejamento', task.id, registroRestaurada(task.raw, ts, novaData));
      }
      const criadasIds = [];
      for (const a of aj.adicionar || []) {
        await save('planejamento', a.id, ajusteMetaRecord(a, today, ts));
        criadasIds.push(a.id);
      }
      mudarAjuste(i, 'confirmada', { removidasOriginais, restauradasOriginais, criadasIds });
    } catch {
      setErro('Não foi possível aplicar o ajuste no Base44. Tente novamente.');
    } finally { setBusy(false); }
  };
  const desfazerAjuste = async i => {
    const aj = msgs[i]?.ajuste;
    if (!aj) return;
    setBusy(true); setErro('');
    try {
      const ts = new Date().toISOString();
      for (const id of aj.criadasIds || []) {
        const task = QB_PLAN.tasks.find(t => t.id === id);
        if (task && podeAlterarTarefa(task)) await save('planejamento', id, registroArquivada(task, ts));
      }
      for (const [id, raw] of Object.entries(aj.removidasOriginais || {})) {
        await save('planejamento', id, registroRestaurada(raw, ts));
      }
      for (const [id, raw] of Object.entries(aj.restauradasOriginais || {})) {
        await save('planejamento', id, { ...raw, atualizadoEm: ts });
      }
      mudarAjuste(i, 'desfeita');
    } catch {
      setErro('Não foi possível desfazer o ajuste agora.');
    } finally { setBusy(false); }
  };

  const { diagnostico } = analiseViva;

  return (
    <div role="dialog" aria-label="O Navegador — planejamento em conversa" data-qb-navegador-planner className="qb-panel qb-panel--ornate qb-navegador-planner"
      style={{ top }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12, borderBottom: '1px solid var(--divider)' }}>
        <span className="qb-navegador-emblem"><Bussola /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div ref={titleRef} id={titleId} tabIndex={-1} style={{ font: '600 20px/1.2 var(--font-heading)', color: 'var(--text-primary)' }}>O Navegador</div>
          <div style={{ font: '400 12px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Agente de direção estratégica e cognitiva</div>
        </div>
        {msgs.length > 0 && (
          <button type="button" className="qb-iconbtn" aria-label="Limpar conversa do Navegador" title="Limpar conversa" disabled={busy} onClick={() => setMsgs([])}>
            <Icon name="trash-2" size={15} />
          </button>
        )}
        <button type="button" className="qb-iconbtn" aria-label="Fechar o Navegador" onClick={onClose}><Icon name="x" size={16} /></button>
      </header>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 12, display: 'grid', gap: 10, alignContent: 'start' }} aria-live="polite">
        <CartaoCognicao proposta={propostaCognitiva} onResume={proposal => {
          onClose();
          openArchitect({ subjectId: proposal.subjectId, topicId: proposal.topicId,
            origin: 'Navegador · Aprendizagem por evidências' }, 'socratico');
        }} />
        <BussolaDirecao
          diagnostico={diagnostico}
          busy={busy}
          onIniciarPrioridade={iniciarAcaoPrioridade}
          onEnviar={enviar}
          onAbrirFlashcards={() => { onClose(); go('flashcards'); }}
        />
        {!msgs.length && <p style={{ margin: 0, font: '400 13px/1.5 var(--font-body)', color: 'var(--text-secondary)' }}>
          Pergunte qualquer dúvida sobre método de estudo, estratégia de prova, matérias ou seu desempenho — e clique nas ações para executar direto no aplicativo.
        </p>}
        {msgs.map((m, i) => (
          <div key={i} style={{ display: 'grid', gap: 8, justifyItems: m.role === 'user' ? 'end' : 'start' }}>
            <div style={{ maxWidth: '92%', whiteSpace: 'pre-wrap', padding: '8px 12px', borderRadius: 12, font: '400 14px/1.5 var(--font-body)',
              background: m.role === 'user' ? 'var(--qb-navy)' : 'transparent', color: m.role === 'user' ? 'var(--qb-ivory)' : 'var(--text-primary)',
              border: m.role === 'user' ? 'none' : '1px solid var(--divider)' }}>{m.text}</div>
            {m.acoes && <CartaoAcoesAgente acoes={m.acoes} busy={busy} onExecutar={executarAcaoAgente} />}
            {m.horas && <CartaoHoras grupo={m.horas} busy={busy} onSalvar={h => salvarHoras(i, h)} onCancelar={() => setMsgs(x => x.map((y, j) => (j === i ? { ...y, horas: { ...y.horas, estado: 'cancelada' } } : y)))} />}
            {m.atrasadas && <CartaoAtrasadas grupo={m.atrasadas} busy={busy} onConfirmar={() => concluirAtrasadas(i)} onCancelar={() => mudarAtrasadas(i, 'cancelada')} onDesfazer={() => desfazerAtrasadas(i)} />}
            {m.ajuste && <CartaoAjustePlano ajuste={m.ajuste} busy={busy} onConfirmar={() => confirmarAjuste(i)} onCancelar={() => mudarAjuste(i, 'cancelada')} onDesfazer={() => desfazerAjuste(i)} />}
            {m.plano && <CartaoPlanoPrioridades plano={m.plano} busy={busy} onConfirmar={() => confirmarPlano(i)} onCancelar={() => mudarPlano(i, 'cancelada')} onDesfazer={() => desfazerPlano(i)} onPedirHoras={() => { mudarPlano(i, 'cancelada'); abrirCartaoHoras(); }} />}
            {m.grupo && <CartaoProposta grupo={m.grupo} busy={busy} onDesfazer={() => desfazer(i)} />}
          </div>
        ))}
        {busy && <span style={{ font: '400 13px/1 var(--font-body)', color: 'var(--text-muted)' }}>Analisando…</span>}
        {erro && <p role="alert" style={{ margin: 0, color: 'var(--state-incorrect)', font: '400 13px/1.4 var(--font-body)' }}>{erro}</p>}
        <div ref={fim} />
      </div>
      <div style={{ padding: 10, borderTop: '1px solid var(--divider)', display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="qb-btn qb-btn--primary qb-btn--sm" onClick={onOpenPrioridades}>O que estudar agora</button>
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

function CartaoCognicao({ proposta, onResume }) {
  if (!proposta) return null;
  return <section className="nv-cartao" aria-label="Sugestão por evidências">
    <strong>{COGNITION_ACTION[proposta.action]}: {proposta.title}</strong>
    <p>{proposta.reason}</p>
    {proposta.rankingReason && <p>Ranking atual: {proposta.rankingReason}</p>}
    {proposta.block && <p>45 min · um subtópico · intervalo separado. Nada será alterado na grade.</p>}
    <button type="button" className="qb-chip" onClick={() => onResume(proposta)}>Retomar no Arquiteto</button>
  </section>;
}

// The new student surface is read-only. It does not mount admin chat, editing, or scheduling.
function NavegadorCognitivoAluno({ open, setOpen, close, actionRef }) {
  const { accountId, records, QB_DATA, QB_EDITAL, QB_PLAN } = useRealStudy();
  const { openArchitect } = useQBStudy();
  const listEvidence = useServerFn(listCognition);
  const top = useTopoLivre();
  const { data } = useQuery({
    queryKey: ['qbasc-cognition-overview', accountId], queryFn: () => listEvidence(),
    retry: false, staleTime: 0, enabled: Boolean(accountId),
  });
  const proposta = React.useMemo(() => {
    if (!data?.enabled || !data.evidence.length) return null;
    const { payload } = obterAnaliseNavegadorCache({
      records, questions: QB_DATA.questions, flashcards: QB_DATA.flashcards,
      subjects: QB_EDITAL.subjects, mindMaps: QB_DATA.mindMaps, mapNodes: QB_DATA.mapNodes, today: QB_PLAN.today,
    });
    const prioridades = calcularPrioridadesNavegador({
      respostas: payload.respostas, records, questions: QB_DATA.questionBank, mindMaps: QB_DATA.mindMaps,
      subjects: QB_EDITAL.subjects, today: QB_PLAN.today, tasks: QB_PLAN.tasks,
    });
    return propostaCognitivaNavegador(recomendarCognicao({
      prioridades, evidence: data.evidence, subjects: QB_EDITAL.subjects,
    }));
  }, [data, records, QB_DATA, QB_EDITAL, QB_PLAN]);
  if (!data?.enabled || (!proposta && !open)) return null;
  return <>
    <LancadorNavegador open={open} actionRef={actionRef} onOpen={() => setOpen(true)} />
    {open && <aside className="qb-panel" role="dialog" aria-label="O Navegador"
      style={{ position: 'fixed', zIndex: 79, top, left: 10, width: 'min(420px, calc(100vw - 20px))', padding: 16 }}
      onKeyDown={event => { if (event.key === 'Escape') close(); }}>
      <button type="button" className="qb-iconbtn" aria-label="Fechar o Navegador" onClick={close}><Icon name="x" size={16} /></button>
      <CartaoCognicao proposta={proposta} onResume={proposal => {
        close();
        openArchitect({ subjectId: proposal.subjectId, topicId: proposal.topicId,
          origin: 'Navegador · Aprendizagem por evidências' }, 'socratico');
      }} />
      {!proposta && <p>Nenhuma etapa cognitiva está pendente agora.</p>}
    </aside>}
  </>;
}

function LancadorNavegador({ open, actionRef, onOpen }) {
  return <ArchitectLauncher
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
      onOpen={onOpen}
    />;
}

/** O launcher acompanha as telas autenticadas, inclusive o chat do Arquiteto. */
export function NavegadorPlannerLayer({ open, setOpen, onOpenPrioridades }) {
  const { isAdmin, architectAccess } = useRealStudy();
  const actionRef = React.useRef(null);
  const close = React.useCallback(() => {
    setOpen(false);
    window.requestAnimationFrame(() => actionRef.current?.focus({ preventScroll: true }));
  }, [setOpen]);
  if (!isAdmin) return architectAccess ? <NavegadorCognitivoAluno open={open} setOpen={setOpen} close={close} actionRef={actionRef} /> : null;
  return <>
    <LancadorNavegador open={open} actionRef={actionRef} onOpen={() => setOpen(true)} />
    {open && <Painel onClose={close} onOpenPrioridades={() => { setOpen(false); onOpenPrioridades(); }} />}
  </>;
}
export default NavegadorPlannerLayer;