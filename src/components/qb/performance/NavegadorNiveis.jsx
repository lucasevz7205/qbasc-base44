import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';
import { useRealStudy } from '@/lib/qb-real-data';
import { useQBStudy } from '@/lib/QBStudyContext';
import { useAccountPilotAccess } from '@/lib/useAccountPilotAccess';
import { nexoShortcutFor } from '@/lib/nexo/visual-revision-topics';
import { primeiras } from '@/lib/navegador';
import { alertasPorNivel, desempenhoPorNivel, META_ACERTO_NIVEL, MIN_DIFICEIS_ASSUNTO, NIVEIS, NOME_NIVEL, PESO_ERRO_NIVEL } from '@/lib/difficulty-performance';

const pct = x => x === null || x === undefined ? '—' : Math.round(x * 100) + '%';
const LIMITE = 5;

function tomNivel(s) {
  if (!s.valid) return 'no-evidence';
  if (!s.belowMeta) return 'correct';
  return s.smallSample ? 'attention' : 'incorrect';
}

function Assunto({ a, titulo, materia, children, linha }) {
  return <li className="nv-stack" style={{ gap: 6, padding: '10px 0', borderTop: '1px solid var(--divider)', minWidth: 0, overflowWrap: 'anywhere' }}>
    <span className="nv-overline">{materia}</span>
    <strong style={{ font: '600 15px/1.35 var(--font-body)', color: 'var(--text-primary)' }}>{titulo}</strong>
    <span className="nv-note">{linha}</span>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{children}</div>
  </li>;
}

/**
 * Erro por nível no Navegador: primeira tentativa por item, 14 dias até ontem.
 * Fácil errada → revisão de base. Difícil abaixo da meta → tutor socrático, Feynman ou NEXO, sempre como revisão.
 */
export default function NavegadorNiveis({ respostas, today, subjectId, titles, donoDe }) {
  const { QB_DATA } = useRealStudy();
  const { go, dispatch, openArchitect } = useQBStudy();
  const podeNexo = useAccountPilotAccess(true);
  const [todosBase, setTodosBase] = React.useState(false);
  const [todosDificeis, setTodosDificeis] = React.useState(false);
  const byId = React.useMemo(() => new Map(QB_DATA.questions.map(q => [q.id, q])), [QB_DATA.questions]);
  const comMapa = React.useMemo(() => new Set(QB_DATA.mindMaps.map(m => m.topicId)), [QB_DATA.mindMaps]);
  const { resultado, alertas } = React.useMemo(() => {
    const { previous, current } = primeiras(respostas, today);
    const linhas = [...previous, ...current].filter(r => !subjectId || byId.get(r.itemId)?.subjectId === subjectId);
    const resultado = desempenhoPorNivel(linhas, byId);
    return { resultado, alertas: alertasPorNivel(resultado) };
  }, [respostas, today, subjectId, byId]);

  if (!resultado.total) return null;
  const materiaDe = id => donoDe.get(id)?.short || donoDe.get(id)?.name || 'Matéria';
  const materiaId = a => a.subjectId || donoDe.get(a.topicId)?.id;
  const ctx = a => ({ subjectId: materiaId(a), topicId: a.topicId, origin: 'Navegador · erro por nível' });
  const base = todosBase ? alertas.base : alertas.base.slice(0, LIMITE);
  const dificeis = todosDificeis ? alertas.aprofundar : alertas.aprofundar.slice(0, LIMITE);

  return <section className="nv-stack" aria-labelledby="nv-niveis-h3" style={{ gap: 10 }}>
    <h3 id="nv-niveis-h3" className="nv-title">Erro por nível</h3>
    <div className="nv-cartao nv-stack" style={{ gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 14px' }}>
        <span className="nv-overline">Índice de erro ponderado</span>
        <span className="nv-mono" style={{ font: '600 26px/1 var(--font-mono)', color: 'var(--text-primary)' }}>{pct(resultado.indice)}</span>
        <span className="nv-note">pesos do erro: {NIVEIS.map(l => NOME_NIVEL[l].toLowerCase() + ' ' + PESO_ERRO_NIVEL[l]).join(' · ')} · quanto menor, melhor</span>
      </div>
      <div className="nv-calibracao" role="list" aria-label="Acerto por nível de dificuldade">
        {NIVEIS.map(l => {
          const s = resultado.levels[l];
          return <div key={l} role="listitem" className={`nv-calibracao__linha nv-tone-${tomNivel(s)}`}>
            <span>{NOME_NIVEL[l]} <span className="nv-muted">· meta {pct(META_ACERTO_NIVEL[l])}</span></span>
            <span className={'nv-calibracao__barra' + (s.smallSample ? ' nv-calibracao__barra--pequena' : '')} aria-hidden="true"><span style={{ width: (s.accuracy || 0) * 100 + '%' }} /></span>
            <span className="nv-mono">{pct(s.accuracy)} <span className="nv-muted">· {s.valid}</span></span>
          </div>;
        })}
      </div>
      <p className="nv-note">Primeira tentativa de cada item, 14 dias até ontem. Barras listradas: menos de 10 respostas válidas no nível.{resultado.semNivel.n > 0 ? ' ' + resultado.semNivel.n + ' respostas de itens sem nível ficaram fora.' : ''}</p>
    </div>

    <div className="nv-acoes">
      <div className="nv-cartao nv-stack nv-tone-incorrect" style={{ gap: 4, borderTop: '3px solid var(--nv-tone)', alignContent: 'start' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--nv-tone)' }}><Icon name="triangle-alert" size={16} /><h4 className="nv-title nv-title--sm" style={{ margin: 0 }}>Revisão de base</h4></span>
        <p className="nv-note">Assuntos com fácil errada. Errar uma fácil indica falha de base: reveja o mapa e os flashcards antes de seguir.</p>
        {!alertas.base.length ? <p className="nv-note" style={{ paddingTop: 8 }}>Nenhuma fácil errada na janela.</p> : <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {base.map(a => <Assunto key={a.topicId} a={a} titulo={titles.get(a.topicId) || a.topicId} materia={materiaDe(a.topicId)}
            linha={a.erros + (a.erros === 1 ? ' fácil errada' : ' fáceis erradas') + ' de ' + a.validas + ' · acerto ' + pct(a.acerto)}>
            {comMapa.has(a.topicId) && <Button size="sm" variant="secondary" icon="network" onClick={() => dispatch({ action: 'mindmap', subjectId: materiaId(a), topicId: a.topicId }, 'performance')}>Abrir mapa</Button>}
            <Button size="sm" variant="ghost" icon="layers" onClick={() => go('flashcards', { subjectId: materiaId(a), topicId: a.topicId })}>Flashcards</Button>
          </Assunto>)}
        </ul>}
        {alertas.base.length > LIMITE && <div><button type="button" className="qb-linkbtn nv-btnlink" onClick={() => setTodosBase(v => !v)}>{todosBase ? 'Mostrar menos' : 'Ver todos (' + alertas.base.length + ')'}</button></div>}
      </div>

      <div className="nv-cartao nv-stack nv-tone-attention" style={{ gap: 4, borderTop: '3px solid var(--nv-tone)', alignContent: 'start' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--nv-tone)' }}><Icon name="lightbulb" size={16} /><h4 className="nv-title nv-title--sm" style={{ margin: 0 }}>Aprofundar as difíceis</h4></span>
        <p className="nv-note">Difíceis abaixo de {pct(META_ACERTO_NIVEL[3])} com pelo menos {MIN_DIFICEIS_ASSUNTO} respostas. Use, como revisão, o tutor socrático, o Laboratório Feynman ou o NEXO.</p>
        {!alertas.aprofundar.length ? <p className="nv-note" style={{ paddingTop: 8 }}>Nenhum assunto com difíceis abaixo da meta na janela.</p> : <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {dificeis.map(a => {
            const atalho = podeNexo ? nexoShortcutFor(a.topicId, comMapa.has(a.topicId)) : null;
            return <Assunto key={a.topicId} a={a} titulo={titles.get(a.topicId) || a.topicId} materia={materiaDe(a.topicId)}
              linha={'Difíceis: ' + (a.validas - a.erros) + ' de ' + a.validas + ' · acerto ' + pct(a.acerto) + ' · meta ' + pct(META_ACERTO_NIVEL[3])}>
              <Button size="sm" variant="secondary" icon="message-circle" onClick={() => openArchitect({ ...ctx(a), tutorMode: 'socratico' }, 'tutor')}>Tutor socrático</Button>
              <Button size="sm" variant="ghost" icon="lightbulb" onClick={() => openArchitect(ctx(a), 'feynman')}>Laboratório Feynman</Button>
              {atalho && <Button size="sm" variant="ghost" icon="sparkles" onClick={() => openArchitect({ ...ctx(a), visualLabEntry: atalho.visualLabEntry }, 'visual-lab')}>Prática NEXO</Button>}
            </Assunto>;
          })}
        </ul>}
        {alertas.aprofundar.length > LIMITE && <div><button type="button" className="qb-linkbtn nv-btnlink" onClick={() => setTodosDificeis(v => !v)}>{todosDificeis ? 'Mostrar menos' : 'Ver todos (' + alertas.aprofundar.length + ')'}</button></div>}
      </div>
    </div>
  </section>;
}
