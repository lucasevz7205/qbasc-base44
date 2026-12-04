import { TrainingRadial } from '@/components/qb/navigation/TrainingRadial';
import React from 'react';
import { PageHeader } from '@/components/qb/navigation/PageHeader';
import { Tabs } from '@/components/qb/navigation/Tabs';
import { StatCard } from '@/components/qb/data/StatCard';
import { Panel } from '@/components/qb/core/Panel';
import { SearchField } from '@/components/qb/data/SearchField';
import { SelectField } from '@/components/qb/data/SelectField';
import { EditalTree } from '@/components/qb/edital/EditalTree';
import { HeatmapGrid } from '@/components/qb/edital/HeatmapGrid';
import { HeatmapLegend } from '@/components/qb/edital/HeatmapLegend';
import { SubjectRadial } from '@/components/qb/edital/SubjectRadial';
import { Button } from '@/components/qb/core/Button';
import { EmptyState } from '@/components/qb/data/EmptyState';
import { Icon } from '@/components/qb/core/Icon';
import { QB_METRICS } from '@/lib/qb-data';
import { useRealStudy } from '@/lib/qb-real-data';

const STATUS = [['all', 'Todos os status'], ['not-started', 'Não iniciado'], ['studying', 'Em estudo'], ['reviewing', 'Revisando'], ['mastered', 'Dominado']];

export default function EditalScreen(props) {
  const { QB_EDITAL } = useRealStudy();
  return <EditalContent edital={QB_EDITAL} {...props} />;
}

export function EditalContent({ edital: E, preview = false, tab = 'lista', setTab, go, openArchitect, topicFocus }) {
  const M = QB_METRICS;
  const [q, setQ] = React.useState('');
  const [subj, setSubj] = React.useState('all');
  const [status, setStatus] = React.useState('all');
  const [evoke, setEvoke] = React.useState(false);
  const focusedSubjectId = E.subjects.find(s => s.topics.some(t => t.id === topicFocus))?.id;
  const [open, setOpen] = React.useState(() => focusedSubjectId ? [focusedSubjectId] : ['da']);
  const [hl, setHl] = React.useState(() => focusedSubjectId ? topicFocus : null);
  const tot = preview ? null : M.totals(E.subjects);
  const ql = q.trim().toLowerCase();
  const filtered = E.subjects.filter(s => subj === 'all' || s.id === subj).map(s => ({ ...s, topics: s.topics.filter(t => (status === 'all' || t.status === status) && (!ql || t.num.toLowerCase().startsWith(ql) || (t.title || '').toLowerCase().includes(ql) || s.name.toLowerCase().includes(ql))) })).filter(s => s.topics.length);
  React.useEffect(() => {
    if (!hl || tab !== 'lista') return;
    const t = setTimeout(() => { const el = document.querySelector('[data-topic-id="' + CSS.escape(hl) + '"]'); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 180, behavior: 'smooth' }); }, 60);
    return () => clearTimeout(t);
  }, [hl, tab]);
  const reveal = (sid, tid) => { setSubj('all'); setStatus('all'); setQ(''); setOpen(o => o.includes(sid) ? o : [...o, sid]); setHl(tid); setTab && setTab('lista'); };
  React.useEffect(() => {
    if (!focusedSubjectId) return;
    setSubj('all');
    setStatus('all');
    setQ('');
    setOpen(current => current.includes(focusedSubjectId) ? current : [...current, focusedSubjectId]);
    setHl(topicFocus);
  }, [topicFocus, focusedSubjectId]);
  const onAction = (a, t) => {
    if (preview) return go(a, { topicId: t.id });
    const s = E.subjects.find(x => x.topics.includes(t) || x.topics.some(y => y.id === t.id));
    if (a === 'architect') return openArchitect && openArchitect({ subjectId: s.id, topicId: t.id, origin: 'edital ' + s.short + ' ' + t.num });
    if (a === 'study' && evoke) return openArchitect && openArchitect({ subjectId: s.id, topicId: t.id, origin: 'Evocar antes de ler · ' + s.short + ' ' + t.num }, 'cornell');
    if (a === 'questions') return go('questions',{topicId:t.id});
    if (a === 'flashcards') return go('flashcards',{topicId:t.id});
    if(a==='map'&&t.resources?.maps.length) return go('map',{topicId:t.id});
    go('study',{topicId:t.id});
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <PageHeader emblema="scroll-text" overline="Edital verticalizado" title="Edital" description={preview ? E.subjects.reduce((n,s) => n + s.topics.length, 0) + ' tópicos · ' + E.subjects.length + ' matérias' : 'Bloco → matéria → assunto → tópico, com status de estudo e taxa de acertos separados.'}
        actions={<Tabs label="Visualização do edital" value={tab} onChange={setTab} items={[{ id: 'lista', label: 'Lista', icon: 'list' }, { id: 'calor', label: 'Mapa de calor', icon: 'grid-3x3' }, { id: 'radial', label: 'Radial', icon: 'target' }]} />} />
      {!preview && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 10 }}>
        <StatCard compact label="Taxa de acertos" tone="correct" value={M.pct(tot.accuracy)} detail={tot.correct + ' de ' + tot.valid + ' respostas válidas'} note="acertos ÷ (acertos + erros)" />
        <StatCard compact label="Cobertura" value={M.pct(tot.coverage)} detail={tot.studied + ' de ' + tot.total + ' tópicos iniciados'} note="Tópico coberto = status diferente de Não iniciado" />
        <StatCard compact label="Respostas" value={tot.answered} detail={tot.blank + ' em branco'} />
        <StatCard compact label="Matérias" value={E.subjects.length} detail={'P1: ' + E.subjects.filter(s => s.block === 'P1').length + ' · P2: ' + E.subjects.filter(s => s.block === 'P2').length} />
      </div>}
      <p style={{ font: '400 12px/1.5 var(--font-body)', color: 'var(--text-muted)' }}><Icon name="info" size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Numeração dos tópicos conforme as referências enviadas. Títulos só aparecem quando constam nos arquivos; os demais ficam marcados como indisponíveis — importe o edital oficial para completar.</p>

      {tab !== 'radial' && (
        <Panel padding={12} className={preview ? undefined : 'qb-edital-filtros'} style={preview ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))', gap: 10, alignItems: 'end' } : undefined}>
          <SearchField value={q} onChange={setQ} placeholder="Buscar tópico, número ou palavra" label="Buscar no edital" />
          <SelectField label="Matéria" hideLabel value={subj} onChange={setSubj} options={[{ value: 'all', label: 'Todas as matérias' }, { label: 'P1 · ' + E.blocks.P1, options: E.subjects.filter(s => s.block === 'P1').map(s => ({ value: s.id, label: s.name })) }, { label: 'P2', options: E.subjects.filter(s => s.block === 'P2').map(s => ({ value: s.id, label: s.name })) }]} />
          {!preview && <SelectField label="Status" hideLabel value={status} onChange={setStatus} options={STATUS.map(([v, l]) => ({ value: v, label: l }))} />}
          {!preview && <label className="qb-check"><input type="checkbox" checked={evoke} onChange={e => setEvoke(e.target.checked)} />Evocar antes de ler</label>}
        </Panel>
      )}

      {tab === 'lista' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button size="sm" variant="ghost" icon="chevrons-down" onClick={() => setOpen(filtered.map(s => s.id))}>Expandir tudo</Button>
            <Button size="sm" variant="ghost" icon="chevrons-up" onClick={() => setOpen([])}>Recolher tudo</Button>
            <span style={{ flex: 1 }} />
            {!preview && <span style={{ display: 'flex', gap: 14, flexWrap: 'wrap', font: '400 12px/1 var(--font-body)', color: 'var(--text-muted)' }}><span className="qb-overline">Status de estudo</span>{[['circle-dashed', 'Não iniciado', 'var(--status-not-started)'], ['book-open', 'Em estudo', 'var(--status-studying)'], ['repeat', 'Revisando', 'var(--status-reviewing)'], ['circle-check', 'Dominado', 'var(--status-mastered)']].map(([i, l, c]) => <span key={l} style={{ display: 'inline-flex', gap: 4, alignItems: 'center', color: c }}><Icon name={i} size={13} />{l}</span>)}</span>}
          </div>
          {['P1', 'P2'].map(b => filtered.some(s => s.block === b) && (
            <section key={b} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h2 className="qb-overline" style={{ color: 'var(--qb-gold)', padding: '6px 2px' }}>{b} · {E.blocks[b]}</h2>
              <EditalTree preview={preview} subjects={filtered.filter(s => s.block === b)} expanded={ql || status !== 'all' ? filtered.map(s => s.id) : open} onToggle={id => setOpen(o => o.includes(id) ? o.filter(x => x !== id) : [...o, id])} highlightId={hl} evokeFirst={evoke} onAction={onAction} groupTitles={E.groupTitles} />
            </section>
          ))}
          {!filtered.length && <EmptyState title="Nenhum tópico encontrado" description="Ajuste a busca ou os filtros." action={<Button size="sm" variant="secondary" onClick={() => { setQ(''); setSubj('all'); setStatus('all'); }}>Limpar filtros</Button>} />}
        </div>
      )}

      {preview && tab === 'calor' && <Panel>Taxas de acerto individuais protegidas nesta prévia.</Panel>}
      {!preview && tab === 'calor' && (
        <Panel style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><h2 style={{ font: 'var(--type-h2)' }}>Mapa de calor · acertos por tópico</h2><span style={{ font: '400 13px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>Toque num quadrado para abrir o tópico na lista. O número é o do edital.</span></div>
          {filtered.length ? <HeatmapGrid subjects={filtered} selectedTopicId={hl} onSelect={reveal} /> : <EmptyState title="Nenhum tópico com estes filtros" />}
          <HeatmapLegend />
          <span style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>O mapa mostra só a faixa de acertos. O status de estudo (Não iniciado, Em estudo, Revisando, Dominado) aparece na Lista.</span>
        </Panel>
      )}

      {preview && tab === 'radial' && <TrainingRadial subjects={E.subjects}
        topicMeta={(subject, topic) => ({ meta: topic ? topic.num : subject.topics.length + ' assuntos', sub: 'Edital' })}
        onSelectTopic={({ subjectId, topicId }) => reveal(subjectId, topicId)} />}
      {!preview && tab === 'radial' && (
        <Panel style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }} padding="20px 16px">
          <SubjectRadial subjects={E.subjects} summary={tot} size={560} onSelectTopic={reveal} onOpenList={sid => { if (sid) setOpen(o => [...new Set([...o, sid])]); setTab && setTab('lista'); }} />
        </Panel>
      )}
    </div>
  );
}
export { EditalScreen };
