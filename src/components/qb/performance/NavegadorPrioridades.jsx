import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { useAccountPilotAccess } from '@/lib/useAccountPilotAccess';
import { useRealStudy } from '@/lib/qb-real-data';
import { useQBStudy } from '@/lib/QBStudyContext';
import { dataBR } from '@/lib/navegador-visual';
import { NOMES_CAUSA } from '@/lib/navegador-orientacao';
import { NavChipProva, NavChipEstudo } from '@/components/qb/navegador/NavCartaoAcao';
import { NavBotaoFeynman } from '@/components/qb/navegador/NavBotaoFeynman';
import { nexoShortcutFor } from '@/lib/nexo/visual-revision-topics';
import { calcularPrioridadesNavegador, montarPlanoNavegador, registroMetaPrioridade, topicosComNexoNavegador } from '@/lib/navegador-prioridades';

const percent = n => n === null ? '—' : Math.round(100 * n) + '%';
const nomes = { recuperacao: 'Revisar e aferir', reforco: 'Praticar', diagnostico: 'Diagnosticar' };
const etapas = { exercicio: 'exercício', revisao: 'revisão', resumo: 'resumo', afericao: 'aferição' };
const listaPropostas = propostas => JSON.stringify(propostas.map(p => [p.id, p.data, p.tipo, p.minutos, p.titulo]));

function Evidencias({ p }) {
  const { evidencias: e, medicao: m } = p;
  return <details>
    <summary>Por que este assunto?</summary>
    <ul>
      <li>Primeira tentativa por item · {dataBR(e.janela.de)} a {dataBR(e.janela.ate)}: {e.erros} erros em {e.n} respostas válidas{e.n ? ' (' + percent(e.taxaErro) + ')' : ''}{e.intervaloAcerto ? ` · chance estimada ${percent(e.intervaloAcerto.low)}–${percent(e.intervaloAcerto.high)}` : ''}.</li>
      {e.totalCerteza > 0 && <li>Erros com alta confiança: {e.certeza} de {e.totalCerteza} primeiras tentativas marcadas com alta confiança.</li>}
      {e.causaDominante && e.causaDominante !== 'indeterminada' && <li>Causa dominante registrada nos erros: <strong>{NOMES_CAUSA[e.causaDominante] || e.causaDominante}</strong>.</li>}
      <li>Pareto · {dataBR(e.pareto.de)} a {dataBR(e.pareto.ate)}: {e.pareto.erros} dos {e.pareto.totalErros} erros, incluindo repetições{e.pareto.foco ? '; no grupo que reúne pelo menos 80% dos erros' : ''}.</li>
      {e.incidencia
        ? <li>Incidência documentada: {e.incidencia.itens} de {e.incidencia.total} itens. <a href={e.incidencia.fonte} target="_blank" rel="noreferrer">Ver fonte</a></li>
        : <li>Sem incidência da banca confirmada para este assunto; isso não reduz a prioridade.</li>}
      {m && <li>Questões novas antes/depois da revisão de {dataBR(m.realizada)}: {percent(m.antes.acerto)} (n={m.antes.n}) → {percent(m.depois.acerto)} (n={m.depois.n}), contando o depois a partir de {dataBR(m.aPartir)}. {m.comparavel ? 'Comparação descritiva, não prova de efeito da revisão.' : 'Ainda não há amostra suficiente para comparar.'}</li>}
    </ul>
  </details>;
}

export default function NavegadorPrioridades({ respostas, subjectId, topicId, onVerTodos }) {
  const { records, QB_DATA, QB_PLAN, QB_EDITAL, save } = useRealStudy();
  const { go, dispatch, openArchitect } = useQBStudy();
  const podeNexo = useAccountPilotAccess(true);
  const { tasks, archivedTasks, hours, today } = QB_PLAN;
  const nexoTopics = React.useMemo(() => topicosComNexoNavegador(podeNexo, QB_DATA.mindMaps), [podeNexo, QB_DATA.mindMaps]);
  const prioridades = React.useMemo(() => calcularPrioridadesNavegador({ respostas, records, questions: QB_DATA.questionBank,
    mindMaps: QB_DATA.mindMaps, subjects: QB_EDITAL.subjects, today, tasks, subjectId, topicId, nexoTopics,
  }), [respostas, records, QB_DATA.questionBank, QB_DATA.mindMaps, QB_EDITAL.subjects, today, tasks, subjectId, topicId, nexoTopics]);
  const [preview, setPreview] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [erro, setErro] = React.useState('');
  const lock = React.useRef(false);
  const escopo = JSON.stringify([subjectId, topicId, today]);
  const plano = () => montarPlanoNavegador({ prioridades, tasks, archivedTasks, hours, today });
  const visiblePreview = preview?.escopo === escopo ? preview : null;

  const iniciar = p => {
    const { tipo, subjectId, topicId, questionIds } = p.acao;
    if (tipo === 'nexo') {
      const shortcut = nexoShortcutFor(topicId, QB_DATA.mindMaps.some(map => map.topicId === topicId));
      if (podeNexo && shortcut) openArchitect({ subjectId, topicId, origin: 'Navegador', visualLabEntry: shortcut.visualLabEntry }, 'visual-lab');
    } else if (tipo === 'mapa') dispatch({ action: 'mindmap', subjectId, topicId }, 'performance');
    else go('questions', { subjectId, topicId, questionIds, filter: 'unseen' });
  };

  const revisar = () => { setErro(''); setStatus(''); setPreview({ ...plano(), escopo }); };
  const confirmar = async () => {
    if (lock.current || !visiblePreview?.propostas.length) return;
    const anterior = visiblePreview;
    const atual = plano();
    if (listaPropostas(anterior.propostas) !== listaPropostas(atual.propostas)) {
      setPreview({ ...atual, escopo });
      setErro('A agenda mudou desde a prévia. Confira as novas datas antes de confirmar.');
      return;
    }
    lock.current = true;
    setSaving(true); setErro(''); setStatus('');
    let n = 0;
    try {
      for (const p of atual.propostas) {
        await save('planejamento', p.id, registroMetaPrioridade(p, new Date().toISOString()));
        n++;
      }
      setPreview(null);
      setStatus(n === 1 ? 'Meta adicionada ao Planejamento.' : n + ' metas adicionadas ao Planejamento.');
    } catch {
      setPreview(null);
      setErro(n ? n + ' metas foram salvas. Gere uma nova prévia para conferir o que ficou pendente.'
        : 'Não foi possível salvar no Planejamento. As prioridades continuam disponíveis; confira a conexão e gere uma nova prévia.');
    } finally {
      lock.current = false; setSaving(false);
    }
  };

  return <section className="nv-stack" aria-labelledby="nv-prioridade-h3" style={{ gap: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
      <h3 id="nv-prioridade-h3" className="nv-title">O que estudar agora</h3>
      {onVerTodos && <button type="button" className="qb-linkbtn nv-btnlink" onClick={onVerTodos}>Ver todos os assuntos</button>}
    </div>
    {!prioridades.length && <p className="nv-cartao">Sem sinal acionável ou questões novas disponíveis no recorte. Nenhuma meta foi criada.</p>}
    {!!prioridades.length && <ol className="nv-acoes" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {prioridades.map(p => <li key={p.topicId} className="nv-cartao nv-stack" style={{ gap: 9, alignContent: 'start', overflowWrap: 'anywhere' }}>
        <span className="nv-overline">{nomes[p.tipo]} · {p.materia}</span>
        <h4 className="nv-title nv-title--sm">{p.titulo}</h4>
        {p.orientacao && <div className="nv-acao__linha" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {p.orientacao.prova && <NavChipProva prova={p.orientacao.prova} />}
          {p.orientacao.estudo && <NavChipEstudo estudo={p.orientacao.estudo} />}
        </div>}
        <p className="nv-note">{p.motivo}</p>
        <Evidencias p={p} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Button size="sm" variant="secondary" icon={p.acao.tipo === 'questoes' ? 'target' : 'network'} onClick={() => iniciar(p)}>
            {p.acao.tipo === 'nexo' ? 'Abrir prática NEXO' : p.acao.tipo === 'mapa' ? 'Abrir mapa' : 'Iniciar questões novas (' + p.acao.questionIds.length + ')'}
          </Button>
          {p.acao.tipo !== 'questoes' && p.treino &&
            <Button size="sm" variant="ghost" onClick={() => iniciar({ acao: p.treino })}>Questões novas</Button>}
          {p.orientacao?.estudo?.metodo === 'feynman' && <NavBotaoFeynman topicId={p.topicId} />}
          {p.orientacao?.estudo?.metodo === 'flashcards' && (
            <Button size="sm" variant="ghost" icon="layers" onClick={() => go('flashcards', { subjectId: p.subjectId, topicId: p.topicId })}>Flashcards</Button>
          )}
        </div>
      </li>)}
    </ol>}
    {!!prioridades.length && <div><Button size="sm" icon="calendar-days" disabled={saving} onClick={revisar}>
      Montar plano no tempo livre
    </Button></div>}
    {visiblePreview && <div className="nv-cartao nv-stack" style={{ gap: 9 }}>
      <h4 className="nv-title nv-title--sm">Prévia das novas metas</h4>
      <p className="nv-note">Exercício, revisão e resumo ficam em dias distintos. A agenda atual não será alterada sem confirmação; as metas existentes são preservadas.</p>
      {!!visiblePreview.propostas.length && <ol>
        {visiblePreview.propostas.map(p => <li key={p.id}><strong>{dataBR(p.data)}</strong> · {p.rotulo}: {p.titulo} ({p.minutos} min)</li>)}
      </ol>}
      {!visiblePreview.propostas.length && <p>Nenhuma nova meta coube no intervalo.</p>}
      {!!visiblePreview.vinculadas.length && <p className="nv-note">{visiblePreview.vinculadas.length} etapas já agendadas ou concluídas foram reaproveitadas.</p>}
      {!!visiblePreview.pendencias.length && <ul>{visiblePreview.pendencias.map(p => <li key={p.topicId}>{p.titulo} · {etapas[p.etapa]}: {p.motivo}</li>)}</ul>}
      {!hours?.some(h => h > 0) && <Button size="sm" variant="secondary" onClick={() => go('plan')}>Configurar horas no Planejamento</Button>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {!!visiblePreview.propostas.length && <Button size="sm" loading={saving} onClick={confirmar}>Confirmar e adicionar ao Planejamento</Button>}
        <Button size="sm" variant="ghost" disabled={saving} onClick={() => { setPreview(null); setErro(''); }}>Fechar prévia</Button>
      </div>
    </div>}
    {status && <p role="status" className="nv-note">{status}</p>}
    {erro && <p role="alert" className="nv-note">{erro}</p>}
  </section>;
}