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

export default function EditalScreen({ tab = 'lista', setTab, go, openArchitect, topicFocus }) {
  const { QB_EDITAL, isAdmin, architectAccess } = useRealStudy();
  const canEvoke = isAdmin && architectAccess;
  const root = React.useRef(null);
  const panelId = React.useId();
  const E = QB_EDITAL, M = QB_METRICS;
  const [q, setQ] = React.useState('');
  const [subj, setSubj] = React.useState('all');
  const [status, setStatus] = React.useState('all');
  const [evoke, setEvoke] = React.useState(false);
  const focusedSubjectId = E.subjects.find(s => s.topics.some(t => t.id === topicFocus))?.id;
  const [open, setOpen] = React.useState(() => focusedSubjectId ? [focusedSubjectId] : ['da']);
  const [hl, setHl] = React.useState(() => focusedSubjectId ? topicFocus : null);
  const tot = M.totals(E.subjects);
  const ql = q.trim().toLowerCase();
  const filtered = React.useMemo(() => E.subjects
    .filter(s => subj === 'all' || s.id === subj)
    .map(s => ({ ...s, topics: s.topics.filter(t => (status === 'all' || t.status === status) &&
      (!ql || t.num.toLowerCase().startsWith(ql) || (t.title || '').toLowerCase().includes(ql) || s.name.toLowerCase().includes(ql))) }))
    .filter(s => s.topics.length), [E.subjects, ql, status, subj]);
  React.useEffect(() => {
    if (ql || subj !== 'all' || status !== 'all') setOpen(filtered.map(s => s.id));
  }, [filtered, ql, status, subj]);
  React.useEffect(() => {
    if (!hl || tab !== 'lista') return;
    const frame = window.requestAnimationFrame(() => {
      const topic = root.current?.querySelector('[data-topic-id="' + CSS.escape(hl) + '"]');
      topic?.focus({ preventScroll: true });
      topic?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hl, tab]);
  const reveal = (sid, tid) => { setSubj('all'); setStatus('all'); setQ(''); setOpen(o => o.includes(sid) ? o : [...o, sid]); setHl(tid); setTab && setTab('lista'); };
  React.useEffect(() => {
    if (!focusedSubjectId) return;
    setSubj('all');
    setStatus('all');
    setQ('');
    setOpen(current => current.includes(focusedSubjectId) ? current : [...current, focusedSubjectId]);
    setHl(topicFocus);
    setTab?.('lista');
  }, [topicFocus, focusedSubjectId, setTab]);
  const onAction = (a, t) => {
    const s = E.subjects.find(x => x.topics.includes(t) || x.topics.some(y => y.id === t.id));
    if (a === 'architect' && architectAccess) return openArchitect && openArchitect({ subjectId: s.id, topicId: t.id, origin: 'edital ' + s.short + ' ' + t.num });
    if (a === 'study' && evoke && canEvoke) return openArchitect && openArchitect({ subjectId: s.id, topicId: t.id, origin: 'Evocar antes de ler · ' + s.short + ' ' + t.num }, 'cornell');
    if (a === 'questions') return go('questions',{topicId:t.id});
    if (a === 'flashcards') return go('flashcards',{topicId:t.id});
    if(a==='map'&&t.resources?.maps.length) return go('map',{topicId:t.id});
    go('study',{topicId:t.id});
  };
  return (
    <div className="qb-edital" ref={root}>
      <PageHeader emblema="scroll-text" overline="Edital verticalizado" title="Edital" description="Bloco → matéria → assunto → tópico, com status de estudo e taxa de acertos separados."
        actions={<Tabs label="Visualização do edital" className="qb-tabs--edital" panelId={panelId} value={tab} onChange={setTab} items={[{ id: 'lista', label: 'Lista', icon: 'list' }, { id: 'calor', label: 'Mapa de calor', icon: 'grid-3x3' }, { id: 'radial', label: 'Radial', icon: 'target' }]} />} />
      <div className="qb-edital__stats">
        <StatCard compact label="Taxa de acertos" tone="correct" value={M.pct(tot.accuracy)} detail={tot.correct + ' de ' + tot.valid + ' respostas válidas'} note="acertos ÷ (acertos + erros)" />
        <StatCard compact label="Cobertura" value={M.pct(tot.coverage)} detail={tot.studied + ' de ' + tot.total + ' tópicos iniciados'} note="Tópico coberto = status diferente de Não iniciado" />
        <StatCard compact label="Respostas" value={tot.answered} detail={tot.blank + ' em branco'} />
        <StatCard compact label="Matérias" value={E.subjects.length} detail={'P1: ' + E.subjects.filter(s => s.block === 'P1').length + ' · P2: ' + E.subjects.filter(s => s.block === 'P2').length} />
      </div>
      <p style={{ font: '400 12px/1.5 var(--font-body)', color: 'var(--text-muted)' }}><Icon name="info" size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Numeração dos tópicos conforme as referências enviadas. Títulos só aparecem quando constam nos arquivos; os demais ficam marcados como indisponíveis — importe o edital oficial para completar.</p>

      {tab !== 'radial' && (
        <Panel as="section" aria-label="Filtros do edital" padding={12} className="qb-edital__filters">
          <SearchField value={q} onChange={setQ} placeholder="Tópico, número ou palavra" label="Buscar no edital" showLabel />
          <SelectField label="Matéria" value={subj} onChange={setSubj} options={[{ value: 'all', label: 'Todas as matérias' }, { label: 'P1 · ' + E.blocks.P1, options: E.subjects.filter(s => s.block === 'P1').map(s => ({ value: s.id, label: s.name })) }, { label: 'P2', options: E.subjects.filter(s => s.block === 'P2').map(s => ({ value: s.id, label: s.name })) }]} />
          <SelectField label="Status de estudo" value={status} onChange={setStatus} options={STATUS.map(([v, l]) => ({ value: v, label: l }))} />
          {tab === 'lista' && canEvoke && <label className="qb-check qb-edital__evoke"><input type="checkbox" checked={evoke} onChange={e => setEvoke(e.target.checked)} />Evocar antes de ler</label>}
        </Panel>
      )}

      <div id={panelId} role="tabpanel" aria-labelledby={panelId + '-' + tab} className="qb-edital__pane" tabIndex={0}>
      {tab === 'lista' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <Button size="sm" variant="ghost" icon="chevrons-down" onClick={() => setOpen(filtered.map(s => s.id))}>Expandir tudo</Button>
            <Button size="sm" variant="ghost" icon="chevrons-up" onClick={() => setOpen([])}>Recolher tudo</Button>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'flex', gap: 14, flexWrap: 'wrap', font: '400 12px/1 var(--font-body)', color: 'var(--text-muted)' }}><span className="qb-overline">Status de estudo</span>{[['circle-dashed', 'Não iniciado', 'var(--status-not-started)'], ['book-open', 'Em estudo', 'var(--status-studying)'], ['repeat', 'Revisando', 'var(--status-reviewing)'], ['circle-check', 'Dominado', 'var(--status-mastered)']].map(([i, l, c]) => <span key={l} style={{ display: 'inline-flex', gap: 4, alignItems: 'center', color: c }}><Icon name={i} size={13} />{l}</span>)}</span>
          </div>
          {['P1', 'P2'].map(b => filtered.some(s => s.block === b) && (
            <section key={b} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h2 className="qb-overline" style={{ color: 'var(--qb-gold)', padding: '6px 2px' }}>{b} · {E.blocks[b]}</h2>
              <EditalTree subjects={filtered.filter(s => s.block === b)} expanded={open} onToggle={id => setOpen(o => o.includes(id) ? o.filter(x => x !== id) : [...o, id])} highlightId={hl} evokeFirst={evoke && canEvoke} architectAccess={architectAccess} onAction={onAction} groupTitles={E.groupTitles} />
            </section>
          ))}
          {!filtered.length && <EmptyState title="Nenhum tópico encontrado" description="Ajuste a busca ou os filtros." action={<Button size="sm" variant="secondary" onClick={() => { setQ(''); setSubj('all'); setStatus('all'); }}>Limpar filtros</Button>} />}
        </div>
      )}

      {tab === 'calor' && (
        <Panel style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><h2 style={{ font: 'var(--type-h2)' }}>Mapa de calor · acertos por tópico</h2><span style={{ font: '400 13px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>Toque num quadrado para abrir o tópico na lista. O número é o do edital.</span></div>
          {filtered.length ? <HeatmapGrid subjects={filtered} selectedTopicId={hl} onSelect={reveal} /> : <EmptyState title="Nenhum tópico com estes filtros" />}
          <HeatmapLegend />
          <span style={{ font: '400 12px/1.4 var(--font-body)', color: 'var(--text-muted)' }}>O mapa mostra só a faixa de acertos. O status de estudo (Não iniciado, Em estudo, Revisando, Dominado) aparece na Lista.</span>
        </Panel>
      )}

      {tab === 'radial' && (
        <Panel style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }} padding="20px 16px">
          <SubjectRadial subjects={E.subjects} summary={tot} size={560} onSelectTopic={reveal} onOpenList={sid => { if (sid) setOpen(o => [...new Set([...o, sid])]); setTab && setTab('lista'); }} />
        </Panel>
      )}
      </div>
    </div>
  );
}
export { EditalScreen };
