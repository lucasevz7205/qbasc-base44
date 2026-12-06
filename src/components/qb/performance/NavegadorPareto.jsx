import React from 'react';
import { Button } from '@/components/qb/core/Button';
import { Icon } from '@/components/qb/core/Icon';
import { CEBRASPE_V1_TAXONOMY } from '@/lib/cebraspe-v1-taxonomy';
import { NOMES_CAUSA } from '@/lib/navegador-orientacao';
import { useQBStudy } from '@/lib/QBStudyContext';
import { pct } from '@/components/qb/performance/NavegadorRelatorio';

export default function NavegadorPareto({ erros, titles, donoDe, mindMaps = [], questionBank = [] }) {
  const { go, dispatch, openArchitect } = useQBStudy();
  const [otica, setOtica] = React.useState('dano');
  if (!erros?.pareto?.length) return null;

  const porDano = otica === 'dano' && Array.isArray(erros.paretoDano) && erros.paretoDano.length > 0;
  const lista = (porDano ? erros.paretoDano : erros.pareto).slice(0, 6);
  const focoAtivo = porDano ? (erros.focoDano || erros.foco) : erros.foco;
  const mapasSet = new Set(mindMaps.map(m => m.topicId));
  const questoesPorTopico = new Map();
  for (const q of questionBank) {
    if (!q?.topicId) continue;
    questoesPorTopico.set(q.topicId, (questoesPorTopico.get(q.topicId) || 0) + 1);
  }

  const abrirQuestoes = topicId => {
    const subj = donoDe?.get(topicId);
    go('questions', { subjectId: subj?.id, topicId, filter: 'unseen' });
  };
  const abrirFeynman = topicId => {
    const subj = donoDe?.get(topicId);
    openArchitect({ subjectId: subj?.id, topicId, origin: 'Navegador' }, 'feynman');
  };
  const abrirMapa = topicId => {
    const subj = donoDe?.get(topicId);
    dispatch({ action: 'mindmap', subjectId: subj?.id, topicId }, 'performance');
  };
  const abrirFlashcards = topicId => {
    const subj = donoDe?.get(topicId);
    go('flashcards', { subjectId: subj?.id, topicId });
  };
  const abrirTutorArmadilhas = topicId => {
    const subj = donoDe?.get(topicId);
    openArchitect({ subjectId: subj?.id, topicId, origin: 'Navegador', tutorMode: 'armadilhas' }, 'tutor');
  };

  const mecanismos = Array.isArray(erros.paretoMecanismos) ? erros.paretoMecanismos.slice(0, 4) : [];
  const causas = Array.isArray(erros.paretoCausas) ? erros.paretoCausas.slice(0, 4) : [];

  return (
    <section className="nv-stack" aria-label="Erros e recuperação" style={{ gap: 12 }}>
      <div className="nv-pareto-header">
        <div style={{ display: 'grid', gap: 4 }}>
          <h3 className="nv-title nv-title--sm">Erros da semana (Pareto)</h3>
          <p className="nv-note">
            {porDano
              ? `Ótica CEBRASPE (C − E): ${focoAtivo.length} de ${erros.pareto.length} assuntos concentram 80% do dano líquido (${erros.totalDano} pts de impacto; ${erros.totalErros} erros no total).`
              : `Todas as tentativas da semana recente. ${erros.foco.length} de ${erros.pareto.length} assuntos concentram 80% dos ${erros.totalErros} erros.`}
          </p>
        </div>
        <div className="qb-seg" role="group" aria-label="Ótica do Pareto">
          <button type="button" className="qb-seg__opt" aria-pressed={porDano} onClick={() => setOtica('dano')}>
            Dano líquido (C − E)
          </button>
          <button type="button" className="qb-seg__opt" aria-pressed={!porDano} onClick={() => setOtica('bruto')}>
            Erros brutos
          </button>
        </div>
      </div>

      <ol className="nv-pareto">
        {lista.map((g, i) => {
          const m = erros.mitigacao.find(x => x.topico === g.topico);
          const acum = Math.round(g.acumulada * 100);
          const mecInfo = g.mecanismoDominante ? CEBRASPE_V1_TAXONOMY[g.mecanismoDominante] : null;
          const causaNome = g.causaDominante ? NOMES_CAUSA[g.causaDominante] : null;
          const materiaNome = donoDe?.get(g.topico)?.short || donoDe?.get(g.topico)?.name;
          const noFoco = focoAtivo.includes(g.topico);
          return (
            <li key={g.topico} className="nv-cartao nv-pareto__item nv-pareto__item--rico">
              <span className="nv-pareto__pos nv-mono" aria-hidden="true">{i + 1}</span>
              <div className="nv-pareto__nome">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <span className="nv-pareto__titulo">{titles.get(g.topico) || g.topico}</span>
                  {noFoco && <span className="nv-chip nv-tone-attention">Foco 80%</span>}
                  {materiaNome && <span className="nv-muted">· {materiaNome}</span>}
                </div>
                <div className="nv-pareto__chips">
                  {g.certeza > 0 && (
                    <span className="nv-chip nv-tone-incorrect" title="Erros marcados com certeza (Confiança 3) pesam o dobro no dano líquido">
                      <Icon name="triangle-alert" size={12} /> {g.certeza} com certeza
                    </span>
                  )}
                  {mecInfo && (
                    <span className="nv-chip nv-chip--neutro" title={mecInfo.v}>
                      {g.mecanismoDominante} · {mecInfo.n} ({g.mecanismoErros})
                    </span>
                  )}
                  {causaNome && (
                    <span className="nv-chip nv-chip--neutro">
                      Causa: {causaNome} ({g.causaErros})
                    </span>
                  )}
                  {m && m.taxaAntes !== null && m.taxaAgora !== null && (
                    <span className="nv-muted">taxa de erro {Math.round(m.taxaAntes * 100)}% → {Math.round(m.taxaAgora * 100)}%</span>
                  )}
                </div>
                <div className="nv-pareto__acoes" role="group" aria-label={'Ações para ' + (titles.get(g.topico) || g.topico)}>
                  {questoesPorTopico.get(g.topico) > 0 && (
                    <Button size="sm" variant="secondary" icon="target" onClick={() => abrirQuestoes(g.topico)}>
                      Questões
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" icon="mic-vocal" onClick={() => abrirFeynman(g.topico)}>
                    Feynman
                  </Button>
                  {mapasSet.has(g.topico) && (
                    <Button size="sm" variant="ghost" icon="network" onClick={() => abrirMapa(g.topico)}>
                      Mapa
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" icon="layers" onClick={() => abrirFlashcards(g.topico)}>
                    Flashcards
                  </Button>
                </div>
              </div>
              <span className="nv-pareto__erros">
                <strong className="nv-mono">{porDano ? `−${g.dano}` : g.erros}</strong>
                <span>{porDano ? `dano (${g.erros} E)` : (g.erros === 1 ? 'erro' : 'erros')}</span>
              </span>
              <span className="nv-pareto__acum" title={acum + '% acumulado até este assunto'}>
                <span className="nv-pareto__barra" aria-hidden="true"><i style={{ width: acum + '%' }} /></span>
                <span className="nv-mono">{acum}% acumulado</span>
              </span>
            </li>
          );
        })}
      </ol>

      {(mecanismos.length > 0 || causas.length > 0) && (
        <div className="nv-pareto-transversal">
          {mecanismos.length > 0 && (
            <div className="nv-cartao nv-cartao--sunken nv-stack" style={{ gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span className="nv-overline">Pareto de armadilhas CEBRASPE (80/20 transversal)</span>
                <span className="nv-mono nv-muted">{erros.focoMecanismos?.length || 1} de {erros.paretoMecanismos.length} concentram 80%</span>
              </div>
              <ul className="nv-pareto-mec-lista">
                {mecanismos.map(m => {
                  const info = CEBRASPE_V1_TAXONOMY[m.codigo];
                  const topicoAlvo = m.topicos?.[0];
                  return (
                    <li key={m.codigo} className="nv-pareto-mec-item">
                      <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <strong className="nv-mono" style={{ color: 'var(--qb-gold)' }}>{m.codigo}</strong>
                          <span style={{ fontWeight: 600 }}>{info?.n || m.codigo}</span>
                          <span className="nv-mono nv-muted">· {m.erros} E ({Math.round(m.acumulada * 100)}% acum.)</span>
                        </div>
                        {info?.v && <span className="nv-note">Vacina: {info.v}</span>}
                      </div>
                      {topicoAlvo && (
                        <Button size="sm" variant="ghost" icon="shield-alert" onClick={() => abrirTutorArmadilhas(topicoAlvo)}>
                          Treinar vacina
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {causas.length > 0 && (
            <div className="nv-cartao nv-cartao--sunken nv-stack" style={{ gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span className="nv-overline">Pareto de causas de erro registradas</span>
                <span className="nv-mono nv-muted">{erros.totalErrosCausa} justificadas</span>
              </div>
              <ul className="nv-pareto-mec-lista">
                {causas.map(c => {
                  const topicoAlvo = c.topicos?.[0];
                  return (
                    <li key={c.codigo} className="nv-pareto-mec-item">
                      <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <span style={{ fontWeight: 600 }}>{NOMES_CAUSA[c.codigo] || c.codigo}</span>
                          <span className="nv-mono nv-muted">· {c.erros} E ({Math.round(c.acumulada * 100)}% acum.)</span>
                        </div>
                        <span className="nv-note">
                          {c.codigo === 'recuperacao' ? 'Ação 80/20: evocação espaçada em Flashcards.'
                            : c.codigo === 'compreensao' ? 'Ação 80/20: autoexplicação no Laboratório Feynman.'
                            : c.codigo === 'interferencia' ? 'Ação 80/20: quadro comparativo e contraste entre regras.'
                            : 'Ação 80/20: sublinhar comando e palavras restritivas antes de julgar.'}
                        </span>
                      </div>
                      {topicoAlvo && (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={c.codigo === 'recuperacao' ? 'layers' : c.codigo === 'compreensao' ? 'mic-vocal' : 'target'}
                          onClick={() => (c.codigo === 'recuperacao' ? abrirFlashcards(topicoAlvo) : c.codigo === 'compreensao' ? abrirFeynman(topicoAlvo) : abrirQuestoes(topicoAlvo))}
                        >
                          Atacar causa
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      <p className="nv-note">
        <strong>Recuperação</strong> (indicador separado): {erros.recuperacao.recuperados} de {erros.recuperacao.errosComRetorno} erros foram acertados depois, com pelo menos {erros.recuperacao.diasMinimos} dias de intervalo.
      </p>
      <p className="nv-note">
        <strong>Meta de {pct(erros.meta.alvo)}</strong> em questões novas nos assuntos do Pareto: {erros.meta.acertoFoco === null ? 'sem respostas suficientes' : pct(erros.meta.acertoFoco) + ' (' + erros.meta.nFoco + ' respostas)'}.
      </p>
    </section>
  );
}
export { NavegadorPareto };