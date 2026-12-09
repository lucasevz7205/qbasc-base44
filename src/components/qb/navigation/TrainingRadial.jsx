import React from 'react';
import { useShortDesktop } from '@/hooks/useShortDesktop';
import { Icon } from '@/components/qb/core/Icon';
import { Button } from '@/components/qb/core/Button';
import { AstrolabeFace, RadialPointer, useRadialPointer } from '@/components/qb/navigation/RadialPointer';
import { NavForma, SELOS } from '@/components/qb/navegador/NavSelo';
import { LIMIAR_FORTE, MIN_RESPOSTAS_DISCIPLINA, MIN_RESPOSTAS_TOPICO, sinalDeContagem } from '@/lib/navegador';

export const TRAINING_ACTIONS = [
  { id: 'train', label: 'Treinar', icon: 'target', hint: 'Questões deste assunto' },
  { id: 'train-random', action: 'train', randomOrder: true, label: 'Treinar aleatório', icon: 'shuffle', hint: 'Questões deste assunto em ordem aleatória' },
  { id: 'errors', label: 'Treinar erros', icon: 'rotate-ccw', hint: 'Até 20 questões erradas deste assunto' },
  { id: 'mindmap', label: 'Mapa Mental', icon: 'network', hint: 'Mapa do assunto' },
  { id: 'review', label: 'Revisão Ativa', icon: 'calendar-days', hint: 'Revisão deste assunto' },
  { id: 'flashcards', label: 'Flashcards', icon: 'layers', hint: 'Baralho deste assunto' },
  { id: 'navegador', label: 'Navegador', icon: 'compass', hint: 'Análise de desempenho deste assunto' },
];
const rate = (c, w) => (c + w ? (c / (c + w)) * 100 : null);
const subjRate = s => {
  let c = 0, w = 0;
  s.topics.forEach(t => { c += t.correct; w += t.wrong; });
  return { acc: rate(c, w), valid: c + w, correct: c, wrong: w };
};
const pct = v => Math.round(v) + '%';
const nAssuntos = n => n + (n === 1 ? ' assunto' : ' assuntos');

function Ring({ value }) {
  const r = 39, C = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" width="84" height="84" viewBox="0 0 84 84" style={{ position: 'absolute', left: -6, top: -6, transform: 'rotate(-90deg)', pointerEvents: 'none' }}>
      <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(165,138,103,.3)" strokeWidth="2" />
      {value != null && <circle cx="42" cy="42" r={r} fill="none" stroke="var(--qb-gold-bright)" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value / 100)} />}
    </svg>
  );
}

const clamp = n => ({ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: n, WebkitBoxOrient: 'vertical' });

// Placar discreto do centro: as duas taxas em tom neutro, o selo de sinal do Navegador
// (cor do tema, forma e texto) e a contagem. A cor fica só no selo.
function Score({ correct = 0, wrong = 0, sinal, minimo, extra }) {
  const valid = correct + wrong;
  if (!valid) return <span style={{ font: 'italic 400 14px/1.3 var(--font-body)', color: 'var(--text-muted)' }}>Sem respostas válidas{extra ? ' · ' + extra : ''}</span>;
  const acc = Math.round((correct / valid) * 100);
  const err = 100 - acc;
  const key = SELOS[sinal] ? sinal : 'insuficiente';
  const selo = SELOS[key];
  const tone = `var(--state-${selo.tom})`;
  const why = {
    forte: `Mesmo no pior caso do intervalo de confiança, o acerto fica acima de ${Math.round(LIMIAR_FORTE * 100)}%.`,
    fraco: 'Mesmo no melhor caso do intervalo de confiança, a taxa de erros fica acima da sua média geral.',
    'sem-sinal': 'O intervalo de confiança ainda não separa este resultado nem para forte nem para ponto fraco.',
    insuficiente: `Menos de ${minimo} respostas válidas: ainda não dá para avaliar.`,
  }[key];
  const num = { font: '600 20px/1 var(--font-display)', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' };
  const word = { font: '400 13px/1 var(--font-body)', color: 'var(--text-secondary)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 5 }}>
        <span style={num}>{acc}%</span><span style={word}>acertos</span>
        <span aria-hidden="true" style={{ ...word, margin: '0 3px', color: 'var(--text-muted)' }}>·</span>
        <span style={num}>{err}%</span><span style={word}>erros</span>
      </div>
      <span
        title={why}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 24, padding: '0 10px 0 8px', borderRadius: 999, border: `1px ${key === 'insuficiente' ? 'dashed' : 'solid'} color-mix(in srgb, ${tone} 55%, transparent)`, background: `var(--state-${selo.tom}-bg)`, color: tone, font: '600 12px/1 var(--font-body)', whiteSpace: 'nowrap' }}
      >
        <NavForma forma={selo.forma} />{selo.rotulo}
      </span>
      <span style={{ font: '400 12px/1.2 var(--font-body)', color: 'var(--text-muted)' }}>{valid} {valid === 1 ? 'resposta válida' : 'respostas válidas'}{extra ? ' · ' + extra : ''}</span>
    </div>
  );
}

export default function TrainingRadial({
  subjects = [],
  value,
  onChange,
  onAction,
  onSelectTopic,
  allowRandomTraining = false,
  topicMeta,
  pending = {},
  linkInfo,
  size: requestedSize = 540,
  // Teto para crescer com o espaço do painel (aba Treinar). Sem ele, o tamanho fica fixo como antes.
  // A partir do tamanho de antes, o astrolábio ocupa a largura disponível até este teto, e as
  // legendas se afastam do centro para não cobrir o título e o placar.
  maxSize,
  shortMaxSize,
  pageSize = 9,
  layout = 'auto',
  emptyTitle = 'Título não disponível nos arquivos',
  style,
}) {
  const [inner, setInner] = React.useState({ subjectId: null, topicId: null });
  const sel = value || inner;
  const set = v => {
    if (!value) setInner(v);
    onChange && onChange(v);
  };
  const [mode, setMode] = React.useState(layout === 'list' ? 'list' : 'radial');
  const [page, setPage] = React.useState(0);
  const shortDesktop = useShortDesktop();
  const baseSize = shortDesktop ? Math.min(requestedSize, 440) : requestedSize;
  const capSize = Math.max(baseSize, (shortDesktop ? shortMaxSize ?? maxSize : maxSize) ?? baseSize);
  const roomy = capSize > baseSize;
  const [avail, setAvail] = React.useState(baseSize);
  // Cresce só quando há espaço; abaixo do tamanho de antes, segue para a lista como antes.
  const size = roomy ? Math.max(baseSize, Math.min(capSize, Math.floor(avail))) : baseSize;
  const ref = React.useRef(null);
  const first = React.useRef(true);

  React.useLayoutEffect(() => {
    if (!ref.current) return;
    setAvail(ref.current.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setAvail(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  // No silent fallback: an unknown id simply resolves to the level above.
  const subj = subjects.find(s => s.id === sel.subjectId) || null;
  const topic = !onSelectTopic && subj ? subj.topics.find(t => t.id === sel.topicId) || null : null;
  const level = topic ? 3 : subj ? 2 : 1;

  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current && ref.current.focus({ preventScroll: shortDesktop });
  }, [level, subj && subj.id, shortDesktop]);

  const narrow = avail < baseSize;
  const radial = mode === 'radial' && !narrow && layout !== 'list';
  const toSubjects = () => {
    setPage(0);
    set({ subjectId: null, topicId: null });
  };
  const toTopics = () => set({ subjectId: subj.id, topicId: null });
  const fire = a => {
    const action = a.action ?? a.id;
    const info = linkInfo ? linkInfo(subj.id, topic.id, action) || {} : {};
    onAction?.({ subjectId: subj.id, topicId: topic.id, action, nodeId: info.nodeId, ...(a.randomOrder && { randomOrder: true }) });
  };
  const onKey = e => {
    if (e.key !== 'Escape' || level === 1) return;
    e.stopPropagation();
    level === 3 ? toTopics() : toSubjects();
  };

  let nodes;
  if (level === 1) {
    nodes = subjects.map(s => {
      const r = subjRate(s);
      const extra = topicMeta ? topicMeta(s, null) : null;
      return {
        key: s.id,
        icon: s.icon || 'book-open',
        label: s.short || s.name,
        full: s.name,
        ring: r.acc,
        meta: extra?.meta || (r.acc != null ? pct(r.acc) + ' de acertos' : s.topics.length + ' assuntos'),
        sub: extra?.sub || (s.topics.length + ' assuntos · ' + r.valid + ' válidas'),
        onClick: () => {
          setPage(0);
          set({ subjectId: s.id, topicId: null });
        },
      };
    });
  } else if (level === 2) {
    nodes = subj.topics.map(t => {
      const a = rate(t.correct, t.wrong), p = pending[t.id];
      const extra = topicMeta ? topicMeta(subj, t) : null;
      return {
        key: t.id,
        code: t.num,
        label: t.title,
        full: t.title || emptyTitle,
        untitled: !t.title,
        ring: a,
        meta: extra?.meta || (a != null ? pct(a) + ' de acertos' : 'Sem respostas'),
        sub:
          extra?.sub ||
          (a != null ? t.correct + ' de ' + (t.correct + t.wrong) + ' válidas' : 'Sem respostas válidas') +
            (p ? ' · ' + p + (p > 1 ? ' pendentes' : ' pendente') : ''),
        pend: extra?.badge ?? p,
        off: extra?.off,
        onClick: () => {
          if (onSelectTopic) {
            onSelectTopic({ subjectId: subj.id, topicId: t.id });
          } else {
            set({ subjectId: subj.id, topicId: t.id });
          }
        },
      };
    });
  } else {
    nodes = TRAINING_ACTIONS.filter(a => allowRandomTraining || !a.randomOrder).map(a => {
      const info = linkInfo ? linkInfo(subj.id, topic.id, a.action ?? a.id) || {} : {};
      return {
        key: a.id,
        icon: a.icon,
        label: a.label,
        full: a.label,
        meta: info.note || a.hint,
        sub: info.note || a.hint,
        off: info.available === false,
        action: a,
        nodeId: info.nodeId,
        onClick: () => fire(a),
      };
    });
  }

  const pages = radial ? Math.max(1, Math.ceil(nodes.length / pageSize)) : 1;
  const p = Math.min(page, pages - 1);
  const shown = radial ? nodes.slice(p * pageSize, p * pageSize + pageSize) : nodes;
  const sAcc = subj ? subjRate(subj) : null;
  const tPend = topic ? pending[topic.id] : 0;
  const attrs = n =>
    n.action
      ? { 'data-action': n.action.id, 'data-subject-id': subj.id, 'data-topic-id': topic.id, 'data-node-id': n.nodeId || undefined }
      : level === 2
        ? { 'data-subject-id': subj.id, 'data-topic-id': n.key }
        : { 'data-subject-id': n.key };
  const over = { color: 'var(--qb-gold)', fontSize: 12 };
  const all = subjects.reduce((t, s) => { const r = subjRate(s); return { correct: t.correct + r.correct, wrong: t.wrong + r.wrong }; }, { correct: 0, wrong: 0 });

  const erroGeral = all.correct + all.wrong ? all.wrong / (all.correct + all.wrong) : null;

  // Item sob a régua (cursor ou foco): enquanto ela aponta uma matéria ou um assunto, o centro
  // passa a falar dele. A saída tem um pequeno atraso para o centro não piscar entre vizinhos.
  const [hot, setHot] = React.useState(null);
  const hotTimer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(hotTimer.current), []);
  React.useEffect(() => { clearTimeout(hotTimer.current); setHot(null); }, [level, subj && subj.id, p]);
  const aimAt = key => { clearTimeout(hotTimer.current); setHot(key); };
  const aimOff = () => { clearTimeout(hotTimer.current); hotTimer.current = setTimeout(() => setHot(null), 180); };
  const hotNode = radial && hot != null ? shown.find(n => n.key === hot) || null : null;
  const hotSubj = level === 1 && hotNode ? subjects.find(s => s.id === hotNode.key) || null : null;
  const hotTopic = level === 2 && hotNode ? subj.topics.find(t => t.id === hotNode.key) || null : null;
  const hotRate = hotSubj ? subjRate(hotSubj) : null;
  const hotPend = hotTopic ? pending[hotTopic.id] : 0;
  const code = { font: '600 14px/1.2 var(--font-mono)', color: 'var(--qb-gold)' };

  const center = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
      {level === 1 && hotSubj && (
        <>
          <span className="qb-overline" style={over}>{hotSubj.short ? hotSubj.short + ' · ' : ''}{nAssuntos(hotSubj.topics.length)}</span>
          <span style={{ font: '600 21px/1.2 var(--font-heading)', color: 'var(--text-primary)', ...clamp(2) }}>{hotSubj.name}</span>
          <Score correct={hotRate.correct} wrong={hotRate.wrong} minimo={MIN_RESPOSTAS_DISCIPLINA} sinal={sinalDeContagem(hotRate.correct, hotRate.wrong, erroGeral, MIN_RESPOSTAS_DISCIPLINA)} />
        </>
      )}
      {level === 1 && !hotSubj && (
        <>
          <span className="qb-overline" style={over}>Nível 1 · {subjects.length} matérias</span>
          <span style={{ font: '600 23px/1.2 var(--font-heading)', color: 'var(--text-primary)' }}>Escolha a matéria</span>
          <Score correct={all.correct} wrong={all.wrong} minimo={MIN_RESPOSTAS_DISCIPLINA} sinal={sinalDeContagem(all.correct, all.wrong, null, MIN_RESPOSTAS_DISCIPLINA)} />
        </>
      )}
      {level === 2 && hotTopic && (
        <>
          <span style={code}>{subj.short} {hotTopic.num}</span>
          <span style={{ font: hotTopic.title ? '600 18px/1.25 var(--font-heading)' : 'italic 400 15px/1.3 var(--font-body)', color: hotTopic.title ? 'var(--text-primary)' : 'var(--text-muted)', ...clamp(2) }}>
            {hotTopic.title || emptyTitle}
          </span>
          {topicMeta
            ? <span style={{ font: '400 14px/1.3 var(--font-body)', color: 'var(--text-secondary)' }}>{hotNode.meta}</span>
            : <Score correct={hotTopic.correct} wrong={hotTopic.wrong} minimo={MIN_RESPOSTAS_TOPICO} sinal={sinalDeContagem(hotTopic.correct, hotTopic.wrong, erroGeral, MIN_RESPOSTAS_TOPICO)} extra={hotPend ? hotPend + (hotPend > 1 ? ' pendentes' : ' pendente') : null} />}
          <Button variant="ghost" size="sm" icon="arrow-left" onClick={toSubjects}>Matérias</Button>
        </>
      )}
      {level === 2 && !hotTopic && (
        <>
          <span className="qb-overline" style={over}>Nível 2 · {nAssuntos(subj.topics.length)}</span>
          <span title={subj.name} style={{ font: '600 22px/1.2 var(--font-heading)', color: 'var(--text-primary)', ...clamp(2) }}>{subj.name}</span>
          {onSelectTopic
            ? <span style={{ font: '400 15px/1.3 var(--font-body)', color: 'var(--text-secondary)' }}>Escolha o assunto</span>
            : <Score correct={sAcc.correct} wrong={sAcc.wrong} minimo={MIN_RESPOSTAS_DISCIPLINA} sinal={sinalDeContagem(sAcc.correct, sAcc.wrong, erroGeral, MIN_RESPOSTAS_DISCIPLINA)} />}
          <Button variant="ghost" size="sm" icon="arrow-left" onClick={toSubjects}>Matérias</Button>
        </>
      )}
      {level === 3 && (
        <>
          <span style={code}>{subj.short} {topic.num}</span>
          <span title={topic.title || undefined} style={{ font: topic.title ? '600 18px/1.25 var(--font-heading)' : 'italic 400 15px/1.3 var(--font-body)', color: topic.title ? 'var(--text-primary)' : 'var(--text-muted)', ...clamp(2) }}>
            {topic.title || emptyTitle}
          </span>
          <Score correct={topic.correct} wrong={topic.wrong} minimo={MIN_RESPOSTAS_TOPICO} sinal={sinalDeContagem(topic.correct, topic.wrong, erroGeral, MIN_RESPOSTAS_TOPICO)} extra={tPend ? tPend + (tPend > 1 ? ' pendentes' : ' pendente') : null} />
          <Button variant="ghost" size="sm" icon="arrow-left" onClick={toTopics}>Assuntos</Button>
        </>
      )}
    </div>
  );

  const R = size / 2 - 64;
  // Legendas: um pouco mais largas no astrolábio grande; o centro com largura limitada.
  const nodeW = roomy && size >= 600 ? 144 : 128;
  const centerW = roomy ? Math.min(size * 0.4, 240) : size * 0.4;
  const pointer = useRadialPointer(level + ':' + (subj ? subj.id : '') + ':' + p);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      onKeyDown={onKey}
      aria-label={level === 1 ? 'Seleção de matéria' : level === 2 ? 'Assuntos de ' + subj.name : 'Ações para ' + subj.short + ' ' + topic.num}
      style={{ display: 'flex', flexDirection: 'column', gap: 14, outline: 'none', minWidth: 0, ...style }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <nav aria-label="Caminho da seleção" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button className="qb-tool" aria-current={level === 1 ? 'step' : undefined} onClick={toSubjects}>Matérias</button>
          {subj && (
            <>
              <Icon name="chevron-right" size={14} color="var(--text-muted)" />
              <button className="qb-tool" aria-current={level === 2 ? 'step' : undefined} onClick={toTopics}>{subj.short || subj.name}</button>
            </>
          )}
          {topic && (
            <>
              <Icon name="chevron-right" size={14} color="var(--text-muted)" />
              <span className="qb-tool" aria-current="step" style={{ cursor: 'default', fontFamily: 'var(--font-mono)' }}>{topic.num}</span>
            </>
          )}
        </nav>
        {!narrow && layout !== 'list' && (
          <div role="group" aria-label="Formato da navegação" style={{ display: 'flex', gap: 6 }}>
            <button className="qb-tool" aria-pressed={mode === 'radial'} onClick={() => setMode('radial')}><Icon name="locate-fixed" size={14} />Radial</button>
            <button className="qb-tool" aria-pressed={mode === 'list'} onClick={() => setMode('list')}><Icon name="list" size={14} />Lista</button>
          </div>
        )}
      </div>
      <span aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        {level === 1 ? 'Matérias' : level === 2 ? 'Assuntos de ' + subj.name : 'Ações para o assunto ' + topic.num}
        {level > 1 ? '. Esc volta um nível.' : ''}
      </span>
      {radial ? (
        <>
          <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, alignSelf: 'center' }}>
            <div aria-hidden="true" className="qb-radial__ring" style={{ inset: 8, background: 'var(--disc-bg)' }} />
            <AstrolabeFace size={size} hub={size * 0.24} band={size / 2 - 26} outer={size / 2 - 8} />
            <div aria-hidden="true" className="qb-radial__ring qb-radial__ring--hub" style={{ inset: size * 0.26, background: 'var(--surface-sunken)' }} />
            <RadialPointer deg={pointer.deg} on={pointer.on} hub={size * 0.24} to={R - 42 - 6} veil={0.24} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: centerW }}>{center}</div>
            {shown.map((n, i) => {
              const deg = -90 + (360 / shown.length) * i;
              const a = (deg * Math.PI) / 180;
              const aim = pointer.bind(deg);
              const cx = R * Math.cos(a);
              // Nos nós laterais, a plaqueta da legenda desliza para fora (sem sair do disco),
              // abrindo espaço entre ela e o texto do centro.
              const room = Math.max(0, size / 2 - 6 - (Math.abs(cx) + nodeW / 2));
              const shift = roomy ? Math.sign(cx) * Math.min(26 * Math.abs(Math.cos(a)), room) : 0;
              return (
                <button
                  key={n.key}
                  className="qb-radial__node"
                  title={n.full}
                  onClick={n.onClick}
                  {...attrs(n)}
                  onMouseEnter={() => { aim.onMouseEnter(); aimAt(n.key); }}
                  onFocus={() => { aim.onFocus(); aimAt(n.key); }}
                  onMouseLeave={() => { aim.onMouseLeave(); aimOff(); }}
                  onBlur={() => { aim.onBlur(); aimOff(); }}
                  style={{ left: size / 2 + cx, top: size / 2 + R * Math.sin(a), width: nodeW, marginLeft: -nodeW / 2, gap: 8 }}
                >
                  <span style={{ position: 'relative', display: 'flex' }}>
                    <span className="qb-radial__orb" style={n.off ? { opacity: 0.55 } : undefined}>
                      {n.icon ? <Icon name={n.icon} size={24} strokeWidth={1.5} /> : <span style={{ font: '500 15px/1 var(--font-mono)' }}>{n.code}</span>}
                    </span>
                    {level < 3 && <Ring value={n.ring} />}
                    {n.pend ? <span aria-hidden="true" className="qb-iconbtn__count" style={{ top: -2, right: -6 }}>{n.pend}</span> : null}
                  </span>
                  <span className="qb-radial__caption" style={shift ? { transform: `translateX(${Math.round(shift)}px)` } : undefined}>
                    {n.label && (
                      <span className="qb-radial__label" style={{ fontSize: 13, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {n.label}
                      </span>
                    )}
                    <span className="qb-radial__meta" style={n.off ? { color: 'var(--text-muted)' } : undefined}>
                      {n.meta}
                      {n.pend ? <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}> · {n.pend} pendentes</span> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {pages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Button variant="secondary" size="sm" icon="chevron-left" disabled={p === 0} onClick={() => setPage(p - 1)}>Anterior</Button>
              <span aria-live="polite" style={{ font: '500 13px/1 var(--font-body)', color: 'var(--text-secondary)' }}>
                Página {p + 1} de {pages} · {nodes.length} assuntos
              </span>
              <Button variant="secondary" size="sm" iconRight="chevron-right" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Próxima</Button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="qb-panel qb-panel--sunken" style={{ padding: 16 }}>{center}</div>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {shown.map(n => (
              <li key={n.key}>
                <button className="qb-radial__row" onClick={n.onClick} {...attrs(n)}>
                  {n.icon ? <Icon name={n.icon} size={20} color="var(--qb-gold)" /> : <span style={{ font: '500 13px/1.4 var(--font-mono)', color: 'var(--qb-gold)', minWidth: 40 }}>{n.code}</span>}
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ font: n.untitled ? 'italic 400 14px/1.35 var(--font-body)' : '500 15px/1.35 var(--font-body)', color: n.untitled ? 'var(--text-muted)' : 'inherit' }}>
                      {n.full}
                    </span>
                    <span style={{ font: '400 13px/1.3 var(--font-body)', color: 'var(--text-secondary)' }}>{level === 1 ? n.meta + ' · ' + n.sub : n.sub}</span>
                  </span>
                  <Icon name={level === 3 || (level === 2 && onSelectTopic) ? 'arrow-right' : 'chevron-right'} size={18} color="var(--text-muted)" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
export { TrainingRadial };