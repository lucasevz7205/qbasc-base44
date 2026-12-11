import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  TI71, STEPS, STEP_NAMES, VERDICTS, DECISIONS, READING, VARIATIONS, activePart, canAdvance, carry, changedParts,
  choose, extra, figureSvg, goTo, initialState, model, nextHint, optionOf, partsText, sigs, synthesis,
} from '@/lib/nexo/ti71-esteira';
import './nexo-ti71-esteira.css';

// NEXO do TI 7.1: esteira do painel de manifestações. Seis decisões e duas variações; cada escolha muda a
// esteira na hora. A figura, a lista de estações e a descrição acessível saem do mesmo modelo.
// Revisão apenas: nada aqui grava nota nem entra no planejamento como conteúdo novo.

const ULTIMA = DECISIONS[DECISIONS.length - 1];
const VARIACAO = {
  8: { titulo: 'Variação 1: a esteira muda de ordem', texto: 'A equipe passa a carregar os dados brutos antes de transformar. Veja o que muda na faixa de cima.' },
  9: { titulo: 'Variação 2: publicar como dado aberto', texto: 'A tabela tratada vai ao portal como dado aberto. Veja quais requisitos cada entrega cumpre.' },
};

function Verdict({ v }) {
  const verdict = VERDICTS[v];
  return <p className={'nexo-ti71__verd nexo-ti71__verd--' + v}>
    <span aria-hidden="true">{verdict.mark}</span> {verdict.label}
  </p>;
}

function Feedback({ state, step, option }) {
  const x = extra(state, step, option.id);
  return <>
    <Verdict v={option.v} />
    <p><b>Na esteira:</b> {option.bench}</p>
    <p><b>Sobre a sua justificativa:</b> {option.fb}</p>
    {x && <p className="nexo-ti71__xtra">{x}</p>}
    <p className="nexo-ti71__refs">{option.refs}</p>
  </>;
}

function DecisionCard({ state, titleRef, titleId, onPick, onHint, onGo, onReset }) {
  const n = state.step;
  const S = STEPS[n];
  const variacao = VARIATIONS.includes(n);
  const selected = state[S.key];
  const option = optionOf(n, selected);
  const c = carry(state, n);
  const shown = state.hints[n];
  const exhausted = shown >= S.hints.length;
  return <>
    <p className="nexo-ti71__kick">{variacao ? 'Variação ' + (VARIATIONS.indexOf(n) + 1) + ' de ' + VARIATIONS.length : 'Decisão ' + n + ' de ' + DECISIONS.length}</p>
    <h4 className="nexo-ti71__title" id={titleId} ref={titleRef} tabIndex={-1}>{S.title}</h4>
    {c && <p className="nexo-ti71__carry">{c}</p>}
    <p className="nexo-ti71__prompt">{S.prompt}</p>
    <div className="nexo-ti71__opts" role="group" aria-labelledby={titleId}>
      {S.opts.map(o => <button key={o.id} type="button" className="nexo-ti71__opt" aria-pressed={selected === o.id}
        onClick={() => onPick(o.id)}>
        <span className="nexo-ti71__mk" aria-hidden="true" />
        <span><span className="nexo-ti71__ot">{o.t}</span><span className="nexo-ti71__ow">{o.w}</span></span>
      </button>)}
    </div>
    <div className="nexo-ti71__hintbar">
      <button type="button" className="qb-btn qb-btn--secondary" aria-disabled={exhausted}
        onClick={() => { if (!exhausted) onHint(); }}>
        {exhausted ? 'Pistas esgotadas' : 'Pedir pista (' + (shown + 1) + ' de ' + S.hints.length + ')'}
      </button>
      <ol className="nexo-ti71__hints" aria-live="polite">
        {S.hints.slice(0, shown).map(h => <li key={h}>{h}</li>)}
      </ol>
    </div>
    <div className="nexo-ti71__fb" aria-live="polite">
      {option ? <Feedback state={state} step={n} option={option} />
        : <p className="nexo-ti71__wait">Escolha um caminho: a esteira muda na hora, e você pode trocar antes de seguir.</p>}
    </div>
    <div className="nexo-ti71__nav">
      {variacao ? <>
        <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(READING)}>Voltar à leitura</button>
        <button type="button" className="qb-btn qb-btn--secondary" onClick={onReset}>Recomeçar</button>
      </> : <>
        {n > 1 ? <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(n - 1)}>Voltar</button> : <span />}
        <button type="button" className="qb-btn qb-btn--primary" disabled={!canAdvance(state)} onClick={() => onGo(n + 1)}>
          {n < ULTIMA ? 'Seguir com esta decisão' : 'Ver a leitura da esteira'}
        </button>
      </>}
    </div>
  </>;
}

function FinalCard({ state, titleRef, titleId, onGo, onReset }) {
  const synth = synthesis(state);
  return <>
    <p className="nexo-ti71__kick">Leitura da esteira</p>
    <h4 className="nexo-ti71__title" id={titleId} ref={titleRef} tabIndex={-1}>O caminho que você montou</h4>
    <ol className="nexo-ti71__read">
      {DECISIONS.map(n => {
        const o = optionOf(n, state[STEPS[n].key]);
        if (!o) return null;
        return <li key={n}><span className="nexo-ti71__num">{n}</span><span>
          <b>{o.t}</b><br />
          <span aria-hidden="true">{VERDICTS[o.v].mark}</span> {VERDICTS[o.v].label}: {o.bench}
        </span></li>;
      })}
    </ol>
    <p className="nexo-ti71__synth">{synth.text}</p>
    {VARIATIONS.map(n => <div key={n} className="nexo-ti71__var">
      <h5>{VARIACAO[n].titulo}</h5>
      <p>{VARIACAO[n].texto}</p>
      <button type="button" className="qb-btn qb-btn--primary" onClick={() => onGo(n)}>Abrir a variação</button>
    </div>)}
    <div className="nexo-ti71__nav">
      <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(ULTIMA)}>Voltar à decisão {ULTIMA}</button>
      <button type="button" className="qb-btn qb-btn--secondary" onClick={onReset}>Recomeçar</button>
    </div>
  </>;
}

export default function NexoTi71Esteira({ reference }) {
  const uid = useId().replace(/:/g, '');
  const [state, setState] = useState(initialState);
  const titleRef = useRef(null);
  const focusNext = useRef(false);
  const prevSig = useRef(null);

  const m = useMemo(() => model(state), [state]);
  const sg = useMemo(() => sigs(m), [m]);
  const changed = changedParts(prevSig.current, sg);
  useEffect(() => { prevSig.current = sg; }, [sg]);

  const svg = useMemo(() => figureSvg(m, changed, 'ti71-' + uid), [m, uid]); // eslint-disable-line react-hooks/exhaustive-deps
  const parts = partsText(m);
  const active = parts.find(p => p.key === activePart(state)) ?? null;

  useEffect(() => {
    if (focusNext.current) { focusNext.current = false; titleRef.current?.focus(); }
  }, [state.step, state.max]);

  const go = n => { focusNext.current = true; setState(s => goTo(s, n)); };
  const reset = () => { focusNext.current = true; prevSig.current = null; setState(initialState()); };
  const titleId = 'ti71-card-' + uid;

  return <section className="nexo-ti71" aria-label={TI71.titulo}>
    <header className="nexo-ti71__head">
      <h3>{TI71.titulo}</h3>
      <p>{TI71.subtitulo}</p>
      {reference && <p>Fonte: {reference}</p>}
    </header>
    <div className="nexo-ti71__grid">
      <section className="nexo-ti71__stage" aria-label="Esteira">
        <div className="nexo-ti71__fig">
          <div dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="nexo-ti71__active">
            {active ? <>Ponto ativo: <span className="nexo-ti71__num is-on">{active.n}</span> <b>{active.name}</b>: {active.state}</>
              : 'Leitura final: nenhum ponto ativo; a esteira mostra o caminho inteiro.'}
          </p>
        </div>
        <details className="nexo-ti71__box">
          <summary>Estado das estações (mesmo estado da figura)</summary>
          <ol className="nexo-ti71__parts">
            {parts.map(p => <li key={p.key} className={p === active ? 'is-on' : undefined}>
              <span className="nexo-ti71__num">{p.n}</span>
              <span><b>{p.name}</b>: {p.state}{p === active && <span className="nexo-ti71__sr"> (ponto ativo)</span>}</span>
            </li>)}
          </ol>
        </details>
      </section>
      <section className="nexo-ti71__right" aria-label="Decisões">
        <details className="nexo-ti71__box" open>
          <summary>Caso da apostila</summary>
          <p>{TI71.caso}</p>
        </details>
        <div className="nexo-ti71__panel">
          <ol className="nexo-ti71__steps" aria-label="Etapas">
            {STEP_NAMES.map((name, i) => {
              const n = i + 1;
              return <li key={name}><button type="button" aria-current={n === state.step ? 'step' : undefined}
                disabled={n > state.max} onClick={() => go(n)}>{name}</button></li>;
            })}
          </ol>
          {state.step === READING
            ? <FinalCard state={state} titleRef={titleRef} titleId={titleId} onGo={go} onReset={reset} />
            : <DecisionCard state={state} titleRef={titleRef} titleId={titleId} onGo={go} onReset={reset}
              onPick={id => setState(s => choose(s, id))} onHint={() => setState(s => nextHint(s))} />}
        </div>
      </section>
    </div>
    <p className="nexo-ti71__base">{TI71.base}</p>
  </section>;
}
