import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  RF41, STEPS, STEP_NAMES, VERDICTS, activePart, canAdvance, carry, changedParts, choose, extra,
  figureSvg, goTo, initialState, model, nextHint, optionOf, partsText, sigs, synthesis,
} from '@/lib/nexo/rf41-bench';
import './nexo-rf41-bench.css';

// NEXO do RF 4.1: bancada de transcrição e guarda. Três decisões e uma variação; cada escolha muda a
// bancada na hora. A figura, a lista de peças e a descrição acessível saem do mesmo modelo.
// Revisão apenas: nada aqui grava nota nem entra no planejamento como conteúdo novo.

function Verdict({ v }) {
  const verdict = VERDICTS[v];
  return <p className={'nexo-rf41__verd nexo-rf41__verd--' + v}>
    <span aria-hidden="true">{verdict.mark}</span> {verdict.label}
  </p>;
}

function Feedback({ state, step, option }) {
  const x = extra(state, step, option.id);
  return <>
    <Verdict v={option.v} />
    <p><b>Na bancada:</b> {option.bench}</p>
    <p><b>Sobre a sua justificativa:</b> {option.fb}</p>
    {x && <p className="nexo-rf41__xtra">{x}</p>}
    <p className="nexo-rf41__refs">{option.refs}</p>
  </>;
}

function DecisionCard({ state, titleRef, titleId, onPick, onHint, onGo, onReset }) {
  const n = state.step;
  const S = STEPS[n];
  const selected = state[S.key];
  const option = optionOf(n, selected);
  const c = carry(state, n);
  const shown = state.hints[n];
  const exhausted = shown >= S.hints.length;
  return <>
    <p className="nexo-rf41__kick">{n === 5 ? 'Variação' : 'Decisão ' + n + ' de 3'}</p>
    <h4 className="nexo-rf41__title" id={titleId} ref={titleRef} tabIndex={-1}>{S.title}</h4>
    {c && <p className="nexo-rf41__carry">{c}</p>}
    <p className="nexo-rf41__prompt">{S.prompt}</p>
    <div className="nexo-rf41__opts" role="group" aria-labelledby={titleId}>
      {S.opts.map(o => <button key={o.id} type="button" className="nexo-rf41__opt" aria-pressed={selected === o.id}
        onClick={() => onPick(o.id)}>
        <span className="nexo-rf41__mk" aria-hidden="true" />
        <span><span className="nexo-rf41__ot">{o.t}</span><span className="nexo-rf41__ow">{o.w}</span></span>
      </button>)}
    </div>
    <div className="nexo-rf41__hintbar">
      <button type="button" className="qb-btn qb-btn--secondary" aria-disabled={exhausted}
        onClick={() => { if (!exhausted) onHint(); }}>
        {exhausted ? 'Pistas esgotadas' : 'Pedir pista (' + (shown + 1) + ' de ' + S.hints.length + ')'}
      </button>
      <ol className="nexo-rf41__hints" aria-live="polite">
        {S.hints.slice(0, shown).map(h => <li key={h}>{h}</li>)}
      </ol>
    </div>
    <div className="nexo-rf41__fb" aria-live="polite">
      {option ? <Feedback state={state} step={n} option={option} />
        : <p className="nexo-rf41__wait">Escolha um caminho: a bancada muda na hora, e você pode trocar antes de seguir.</p>}
    </div>
    <div className="nexo-rf41__nav">
      {n === 5 ? <>
        <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(4)}>Voltar à leitura</button>
        <button type="button" className="qb-btn qb-btn--secondary" onClick={onReset}>Recomeçar</button>
      </> : <>
        {n > 1 ? <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(n - 1)}>Voltar</button> : <span />}
        <button type="button" className="qb-btn qb-btn--primary" disabled={!canAdvance(state)} onClick={() => onGo(n + 1)}>
          {n < 3 ? 'Seguir com esta decisão' : 'Ver a leitura da bancada'}
        </button>
      </>}
    </div>
  </>;
}

function FinalCard({ state, titleRef, titleId, onGo, onReset }) {
  const synth = synthesis(state);
  return <>
    <p className="nexo-rf41__kick">Leitura da bancada</p>
    <h4 className="nexo-rf41__title" id={titleId} ref={titleRef} tabIndex={-1}>O caminho que você montou</h4>
    <ol className="nexo-rf41__read">
      {[1, 2, 3].map(n => {
        const o = optionOf(n, state[STEPS[n].key]);
        if (!o) return null;
        return <li key={n}><span className="nexo-rf41__num">{n}</span><span>
          <b>{o.t}</b><br />
          <span aria-hidden="true">{VERDICTS[o.v].mark}</span> {VERDICTS[o.v].label}: {o.bench}
        </span></li>;
      })}
    </ol>
    <p className="nexo-rf41__synth">{synth.text}</p>
    <div className="nexo-rf41__var">
      <h5>Variação: material de acesso restrito</h5>
      <p>Troque o rolo por um material com acesso restrito e veja o que acontece com o conector externo.</p>
      <button type="button" className="qb-btn qb-btn--primary" onClick={() => onGo(5)}>Abrir a variação</button>
    </div>
    <div className="nexo-rf41__nav">
      <button type="button" className="qb-btn qb-btn--secondary" onClick={() => onGo(3)}>Voltar à decisão 3</button>
      <button type="button" className="qb-btn qb-btn--secondary" onClick={onReset}>Recomeçar</button>
    </div>
  </>;
}

export default function NexoRf41Bench({ reference }) {
  const uid = useId().replace(/:/g, '');
  const [state, setState] = useState(initialState);
  const titleRef = useRef(null);
  const focusNext = useRef(false);
  const prevSig = useRef(null);

  const m = useMemo(() => model(state), [state]);
  const sg = useMemo(() => sigs(m), [m]);
  const changed = changedParts(prevSig.current, sg);
  useEffect(() => { prevSig.current = sg; }, [sg]);

  const svg = useMemo(() => figureSvg(m, changed, 'rf41-' + uid), [m, uid]); // eslint-disable-line react-hooks/exhaustive-deps
  const parts = partsText(m);
  const active = parts.find(p => p.key === activePart(state)) ?? null;

  useEffect(() => {
    if (focusNext.current) { focusNext.current = false; titleRef.current?.focus(); }
  }, [state.step, state.max]);

  const go = n => { focusNext.current = true; setState(s => goTo(s, n)); };
  const reset = () => { focusNext.current = true; prevSig.current = null; setState(initialState()); };
  const titleId = 'rf41-card-' + uid;

  return <section className="nexo-rf41" aria-label={RF41.titulo}>
    <header className="nexo-rf41__head">
      <h3>{RF41.titulo}</h3>
      <p>{RF41.subtitulo}</p>
      {reference && <p>Fonte: {reference}</p>}
    </header>
    <div className="nexo-rf41__grid">
      <section className="nexo-rf41__stage" aria-label="Bancada">
        <div className="nexo-rf41__fig">
          <div dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="nexo-rf41__active">
            {active ? <>Ponto ativo: <span className="nexo-rf41__num is-on">{active.n}</span> <b>{active.name}</b>: {active.state}</>
              : 'Leitura final: nenhum ponto ativo; a bancada mostra o caminho inteiro.'}
          </p>
        </div>
        <details className="nexo-rf41__box">
          <summary>Estado das peças (mesmo estado da figura)</summary>
          <ol className="nexo-rf41__parts">
            {parts.map(p => <li key={p.key} className={p === active ? 'is-on' : undefined}>
              <span className="nexo-rf41__num">{p.n}</span>
              <span><b>{p.name}</b>: {p.state}{p === active && <span className="nexo-rf41__sr"> (ponto ativo)</span>}</span>
            </li>)}
          </ol>
        </details>
      </section>
      <section className="nexo-rf41__right" aria-label="Decisões">
        <details className="nexo-rf41__box" open>
          <summary>Caso fictício</summary>
          <p>{RF41.caso}</p>
        </details>
        <div className="nexo-rf41__panel">
          <ol className="nexo-rf41__steps" aria-label="Etapas">
            {STEP_NAMES.map((name, i) => {
              const n = i + 1;
              return <li key={name}><button type="button" aria-current={n === state.step ? 'step' : undefined}
                disabled={n > state.max} onClick={() => go(n)}>{name}</button></li>;
            })}
          </ol>
          {state.step === 4
            ? <FinalCard state={state} titleRef={titleRef} titleId={titleId} onGo={go} onReset={reset} />
            : <DecisionCard state={state} titleRef={titleRef} titleId={titleId} onGo={go} onReset={reset}
              onPick={id => setState(s => choose(s, id))} onHint={() => setState(s => nextHint(s))} />}
        </div>
      </section>
    </div>
    <p className="nexo-rf41__base">{RF41.base}</p>
  </section>;
}
