import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { Button } from '../core/Button.jsx';
import { EmptyState } from '../data/EmptyState.jsx';
import { LevelMarks, LevelDetail, MIN_AMOSTRA_LINHA, contagem, pct as fmtPct } from './DifficultyLevels.jsx';

const ACTIONS = { edital: { label: 'Ver tópico', icon: 'scroll-text' }, train: { label: 'Treinar', icon: 'target' }, mindmap: { label: 'Abrir mapa', icon: 'map' }, review: { label: 'Revisão ativa', icon: 'layers' }, architect: { label: 'O Arquiteto', icon: 'astrolabe' } };
const LEVEL = { subject: 'Matéria', group: 'Assunto', topic: 'Subtópico' };
const SORTS = [{ id: 'edital', label: 'Ordem do edital' }, { id: 'accuracy', label: 'Menor acerto' }, { id: 'volume', label: 'Mais respostas' }];
const stat = n => { const valid = n.correct + n.wrong; return { valid, pct: valid ? Math.round((n.correct / valid) * 100) : null }; };
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function Row({ node, open, toggle, onAction, minSample, prep, levels }) {
  const { valid, pct } = stat(node);
  const kids = node.children ? prep(node.children) : null;
  const lv = levels ? levels.get(node.id) : null;
  const small = valid > 0 && valid < minSample;
  const isOpen = open.has(node.id), pid = 'qbperf-' + node.id.replace(/[^a-z0-9]/gi, '_');
  const onKey = e => {
    const k = e.key;
    if (k === 'ArrowRight' && !isOpen) { e.preventDefault(); toggle(node.id); }
    else if (k === 'ArrowLeft' && isOpen) { e.preventDefault(); toggle(node.id); }
    else if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') {
      const all = [...e.currentTarget.closest('.qb-perf-explorer').querySelectorAll('[data-perf-row]')], i = all.indexOf(e.currentTarget);
      const t = k === 'Home' ? all[0] : k === 'End' ? all[all.length - 1] : all[i + (k === 'ArrowDown' ? 1 : -1)];
      if (t) { e.preventDefault(); t.focus(); }
    }
  };
  const acts = (node.actions || []).filter(a => ACTIONS[a]);
  const actionButtons = acts.length ? (
    <div className="qb-perf-actions">
      {acts.map(a => <Button key={a} size="sm" variant="secondary" icon={ACTIONS[a].icon} data-action={a} data-subject-id={node.subjectId} data-topic-id={node.topicId} data-node-id={node.nodeId || undefined}
        onClick={() => onAction && onAction({ action: a, subjectId: node.subjectId, topicId: node.topicId, ...(node.nodeId ? { nodeId: node.nodeId } : {}) })}>{ACTIONS[a].label}</Button>)}
    </div>
  ) : null;
  const detail = lv ? <LevelDetail stats={lv} total={node} /> : null;
  const sub = LEVEL[node.level] + (kids ? ' · ' + plural(node.children.length, node.level === 'subject' ? 'item' : 'tópico', node.level === 'subject' ? 'itens' : 'tópicos') : '') + (small ? ' · amostra pequena' : '');
  return (
    <li>
      <button type="button" className={'qb-perf-row qb-perf-row--' + node.level + (small ? ' is-amostra' : '') + (!valid ? ' is-vazio' : '')} data-perf-row={node.id} aria-expanded={isOpen} aria-controls={pid} onClick={() => toggle(node.id)} onKeyDown={onKey}>
        <span className="qb-perf-row__chev"><Icon name={isOpen ? 'chevron-down' : 'chevron-right'} size={16} /></span>
        <span className="qb-perf-row__name"><span className="qb-perf-row__title">
          {node.icon && <Icon name={node.icon} size={16} />}
          {node.level !== 'subject' && node.code && <span className="qb-perf-row__code">{node.code}</span>}
          <span className={'qb-perf-row__label' + (node.untitled ? ' is-untitled' : '')}>{node.name}</span></span>
          <span className="qb-perf-row__level">{sub}</span>
        </span>
        <span className="qb-perf-row__pct">{pct == null ? '' : pct + '%'}</span>
        <span className="qb-perf-row__lvls">{lv ? <LevelMarks stats={lv} /> : null}</span>
        <span className="qb-perf-row__idx">{lv && lv.indice !== null ? <><span className="qb-perf-row__idx-k" aria-hidden="true">erro pond. </span>{fmtPct(lv.indice)}<span className="qb-perf-sr"> de erro ponderado</span></> : ''}</span>
        <span className="qb-perf-row__counts">{valid ? contagem(node.correct, node.wrong, valid) : 'sem respostas válidas'}</span>
      </button>
      {isOpen && kids && (detail || actionButtons) && <div className="qb-perf-detail">{detail}{actionButtons}</div>}
      {isOpen && (kids ? (
        kids.length ? <ul id={pid} className="qb-perf-children">{kids.map(c => <Row key={c.id} node={c} open={open} toggle={toggle} onAction={onAction} minSample={minSample} prep={prep} levels={levels} />)}</ul>
          : <p id={pid} className="qb-perf-detail qb-perf-note">Nenhum item com respostas neste nível.</p>
      ) : (
        <div id={pid} className="qb-perf-detail">
          {detail || (valid ? <span className="qb-perf-note">{contagem(node.correct, node.wrong, valid)}{node.blank ? ' · ' + node.blank + ' em branco' : ''}</span> : null)}
          {!valid && <span className="qb-perf-note">Sem respostas válidas no período selecionado; o percentual não é calculado.</span>}
          {acts.length ? actionButtons : <span className="qb-perf-note">Nenhum conteúdo vinculado a este tópico.</span>}
        </div>
      ))}
    </li>
  );
}

/**
 * Desempenho por matéria e assunto, com o acerto por nível de dificuldade em cada linha.
 * levels: Map id do nó → { levels, indice } (niveisPorNo). summary: resumo do topo.
 */
export function SubjectPerformanceExplorer({ nodes = [], onAction, reveal, minSample = MIN_AMOSTRA_LINHA, levels = null, summary = null, title = 'Desempenho por matéria e assunto', description, emptyTitle = 'Sem dados no escopo', emptyDescription = 'Nenhuma matéria corresponde aos filtros.', style }) {
  const [open, setOpen] = React.useState(() => new Set());
  const [sort, setSort] = React.useState('edital');
  const [only, setOnly] = React.useState(false);
  const root = React.useRef(null);
  const toggle = id => setOpen(o => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const single = nodes.length === 1 ? nodes[0].id : null;
  React.useEffect(() => { if (single) setOpen(o => new Set([...o, single])); }, [single]);
  const token = reveal ? reveal.token : null;
  React.useEffect(() => {
    if (!reveal) return;
    const ids = [];
    nodes.forEach(s => { if (s.id !== reveal.subjectId) return; ids.push(s.id); (s.children || []).forEach(c => { if (c.id === reveal.topicId) ids.push(c.id); else if (c.children && c.children.some(t => t.id === reveal.topicId)) ids.push(c.id, reveal.topicId); }); });
    setOpen(o => new Set([...o, ...ids]));
    const t = setTimeout(() => { const el = root.current && root.current.querySelector('[data-perf-row="' + reveal.topicId + '"]'); el && el.focus(); }, 80);
    return () => clearTimeout(t);
  }, [token]);
  const prep = list => {
    let l = only ? list.filter(n => n.correct + n.wrong > 0) : list.slice();
    if (sort === 'accuracy') l.sort((a, b) => { const x = stat(a).pct, y = stat(b).pct; return (x == null) - (y == null) || x - y; });
    if (sort === 'volume') l.sort((a, b) => stat(b).valid - stat(a).valid);
    return l;
  };
  const branches = []; const walk = l => l.forEach(n => { if (n.children) { branches.push(n.id); walk(n.children); } }); walk(nodes);
  const top = prep(nodes);
  return (
    <section ref={root} className="qb-panel qb-perf-explorer" style={style}>
      <div className="qb-perf-explorer__head">
        <h2 className="qb-perf-explorer__title">{title}</h2>
        {description && <p className="qb-perf-explorer__desc">{description}</p>}
      </div>
      {summary}
      <div className="qb-perf-toolbar">
        <div className="qb-seg" role="group" aria-label="Ordenar">{SORTS.map(s => <button key={s.id} type="button" className="qb-seg__opt qb-perf-seg" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}</div>
        <div className="qb-seg" role="group" aria-label="Exibição"><button type="button" className="qb-seg__opt qb-perf-seg" aria-pressed={only} onClick={() => setOnly(v => !v)}>Só com respostas</button></div>
        <Button size="sm" variant="ghost" icon="chevrons-down" onClick={() => setOpen(new Set(branches))}>Expandir</Button>
        <Button size="sm" variant="ghost" icon="chevrons-up" onClick={() => setOpen(new Set())}>Recolher</Button>
      </div>
      {!top.length ? <EmptyState tone="empty" compact title={emptyTitle} description={only && nodes.length ? 'Nenhuma matéria tem respostas válidas no período selecionado.' : emptyDescription} /> : (
        <>
          <div className="qb-perf-head" aria-hidden="true"><span></span><span>Nome</span><span className="qb-num">Acerto</span><span className="qb-perf-head__lvls"><span>Fácil</span><span>Médio</span><span>Difícil</span></span><span className="qb-num" title="Índice de erro ponderado: quanto menor, melhor">Erro pond.</span><span className="qb-num" title="Acertos · erros · respostas válidas">C · E · válidas</span></div>
          <ul className="qb-perf-list">{top.map(n => <Row key={n.id} node={n} open={open} toggle={toggle} onAction={onAction} minSample={minSample} prep={prep} levels={levels} />)}</ul>
        </>
      )}
    </section>
  );
}
