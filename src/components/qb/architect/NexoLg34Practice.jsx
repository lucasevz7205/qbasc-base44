import React from 'react';
import { casosDoTreino, gradeLg34 } from '@/lib/nexo/lg34-practices';
import { FORA, SETA, descricaoDaFolha, folhaLg34 } from '@/lib/nexo/anatomy/lg34-folha.mjs';
import './nexo-lg34-practice.css';

const NUMEROS = ['①', '②', '③', '④', '⑤', '⑥'];
const MARCA_DO_VEREDITO = { ok: ' ✓', erro: ' ✕' };

// ---------- Folha: o texto, as formas numeradas, os apoios e os fios. ----------
// O estado desenhado vem de folhaLg34, o mesmo modelo que a correção usa.

function Ligacoes({ ligacoes }) {
  return ligacoes.map(l => <sup key={l.numero} className={'lg34-ligacao is-' + l.estado}>{SETA[l.direcao]}{NUMEROS[l.numero - 1]}</sup>);
}

function Folha({ caso, respostas, resultado, ativa, onMarca, onAlvo }) {
  const folha = folhaLg34(caso, respostas, { resultado, ativa });
  const raiz = React.useRef(null);
  const [fios, setFios] = React.useState([]);
  const chave = JSON.stringify(folha.fios);

  // Os fios são medidos sobre o texto já quebrado em linhas. Sem medição (ou sem script), as
  // setas numeradas ao lado de cada apoio dizem a mesma coisa.
  React.useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return undefined;
    const medir = () => {
      const base = el.getBoundingClientRect();
      const ponto = id => {
        const alvo = el.querySelector('[data-seg="' + id + '"]');
        const r = alvo?.getClientRects()[0];
        return r ? { x: r.left + Math.min(r.width / 2, 60) - base.left + el.scrollLeft, y: r.top - base.top + el.scrollTop } : null;
      };
      setFios(JSON.parse(chave).map(fio => {
        const de = ponto(fio.marca);
        const para = ponto(fio.alvo);
        if (!de || !para) return null;
        const altura = Math.abs(de.y - para.y) < 4 ? 15 : 9;
        const topo = Math.min(de.y, para.y) - altura;
        return { ...fio, d: 'M' + de.x.toFixed(1) + ' ' + (de.y + 1).toFixed(1) + ' C' + de.x.toFixed(1) + ' ' + topo.toFixed(1) + ' ' + para.x.toFixed(1) + ' ' + topo.toFixed(1) + ' ' + para.x.toFixed(1) + ' ' + (para.y + 1).toFixed(1) };
      }).filter(Boolean));
    };
    medir();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [chave, caso.texto]);

  const interativa = Boolean(onAlvo) && !resultado;
  const alvoAtivo = interativa && ativa && caso.decisoes.find(d => d.id === ativa)?.tipo === 'ligar';
  const alvo = (seg, className) => alvoAtivo
    ? <button key={seg.id} type="button" className={className + (seg.escolhido ? ' is-escolhido' : '')} data-seg={seg.id} aria-pressed={seg.escolhido}
      onClick={() => onAlvo(seg.id)}>{seg.t}<Ligacoes ligacoes={seg.ligacoes} /></button>
    : <span key={seg.id} className={className} data-seg={seg.id}>{seg.t}<Ligacoes ligacoes={seg.ligacoes} /></span>;

  return <div className="lg34-figura" data-cena={folha.cena}>
    <div className="lg34-folha" ref={raiz}>
      <p className="lg34-texto">
        {folha.segmentos.map((seg, n) => {
          if (seg.tipo === 'texto') return <React.Fragment key={n}>{seg.t}</React.Fragment>;
          if (seg.tipo === 'alvo') return alvo(seg, 'lg34-alvo' + (seg.ligacoes.length ? ' is-ligado' : ''));
          const rotulo = NUMEROS[seg.numero - 1];
          const classe = 'lg34-' + seg.tipo + ' is-' + seg.estado;
          const conteudo = <>
            <span className="lg34-numero">{rotulo}{MARCA_DO_VEREDITO[seg.estado] ?? ''}</span>
            {seg.tipo === 'lacuna' ? <span className="lg34-vazio" aria-label="lacuna">[  ]</span>
              : seg.tipo === 'slot' ? <span className={seg.vazio ? 'lg34-vazio' : 'lg34-forma'}>{seg.vazio ? '______' : seg.t}</span>
                : seg.t}
          </>;
          return interativa && onMarca
            ? <button key={seg.id} type="button" className={classe} data-seg={seg.id} aria-pressed={seg.id === ativa} onClick={() => onMarca(seg.id)}>{conteudo}</button>
            : <span key={seg.id} className={classe} data-seg={seg.id}>{conteudo}</span>;
        })}
      </p>
      {folha.fora && <p className="lg34-fora-linha">{alvo(folha.fora, 'lg34-fora' + (folha.fora.ligacoes.length ? ' is-ligado' : ''))}</p>}
      <svg className="lg34-fios" aria-hidden="true">
        <defs>{['neutro', 'ok', 'erro'].map(estado => <marker key={estado} id={'lg34-ponta-' + estado} className={'lg34-ponta is-' + estado}
          viewBox="0 0 8 8" refX="4" refY="7" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L4 7 L7 1 Z" /></marker>)}</defs>
        {fios.map(fio => <path key={fio.marca + fio.alvo} className={'lg34-fio is-' + fio.estado} d={fio.d} markerEnd={'url(#lg34-ponta-' + fio.estado + ')'} />)}
      </svg>
    </div>
    <p className="lg34-sr">{descricaoDaFolha(folha)}</p>
  </div>;
}

// ---------- Explorar ----------

function Explorar({ practice }) {
  const { exemplo } = practice;
  const [indice, setIndice] = React.useState(0);
  const passo = exemplo.passos[indice];
  const ultimo = indice === exemplo.passos.length - 1;
  return <div className="lg34-bloco">
    <Folha caso={exemplo} respostas={passo.estado.respostas} ativa={passo.estado.ativa} />
    <p className="lg34-caso"><strong>Exemplo resolvido.</strong> {exemplo.caso}</p>
    <div className="qb-seg lg34-passos" role="group" aria-label="Passos do exemplo">
      {exemplo.passos.map((item, n) => <button key={item.titulo} type="button" className="qb-seg__opt"
        aria-pressed={n === indice} onClick={() => setIndice(n)}>{n + 1}. {item.titulo}</button>)}
    </div>
    <dl className="lg34-leitura" aria-live="polite">
      <div><dt>Ação</dt><dd>{passo.acao}</dd></div>
      <div><dt>O que muda na folha</dt><dd>{passo.efeito}</dd></div>
      <div><dt>Por quê</dt><dd>{passo.porque}</dd></div>
    </dl>
    <div className="lg34-navegacao">
      <button type="button" className="lg34-botao" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>Passo anterior</button>
      <button type="button" className="lg34-botao lg34-botao--primario" onClick={() => setIndice(indice + 1)} disabled={ultimo}>Próximo passo</button>
    </div>
    {ultimo && <p className="lg34-resumo"><strong>Resumo:</strong> {exemplo.resumo}</p>}
  </div>;
}

// ---------- Treinar ----------

function Treinar({ practice }) {
  const casos = casosDoTreino(practice);
  const [numeroDoCaso, setNumeroDoCaso] = React.useState(0);
  const caso = casos[numeroDoCaso];
  const primeiraLigacao = caso.decisoes.find(d => d.tipo === 'ligar')?.id ?? null;
  const [respostas, setRespostas] = React.useState({});
  const [ativa, setAtiva] = React.useState(primeiraLigacao);
  const [resultado, setResultado] = React.useState(null);
  const [incompleto, setIncompleto] = React.useState(false);
  const folha = folhaLg34(caso, respostas, { resultado, ativa });
  const trecho = id => id === FORA ? folha.fora.t : folha.segmentos.find(s => s.id === id)?.t;

  const reiniciar = proximo => {
    const alvo = casos[proximo];
    setNumeroDoCaso(proximo);
    setRespostas({});
    setAtiva(alvo.decisoes.find(d => d.tipo === 'ligar')?.id ?? null);
    setResultado(null);
    setIncompleto(false);
  };
  const ligar = alvoId => {
    setRespostas(atual => {
      const lista = atual[ativa] ?? [];
      return { ...atual, [ativa]: lista.includes(alvoId) ? lista.filter(id => id !== alvoId) : [...lista, alvoId] };
    });
    setIncompleto(false);
  };
  const escolherForma = (id, valor) => { setRespostas(atual => ({ ...atual, [id]: valor })); setAtiva(id); setIncompleto(false); };
  const verificar = () => {
    const avaliacao = gradeLg34(caso, respostas);
    if (!avaliacao.complete) { setIncompleto(true); return; }
    setResultado(avaliacao);
  };
  const temLigacao = Boolean(primeiraLigacao);

  return <div className="lg34-bloco">
    <Folha caso={caso} respostas={respostas} resultado={resultado} ativa={ativa} onMarca={setAtiva} onAlvo={ligar} />
    <p className="lg34-caso"><strong>Caso {numeroDoCaso + 1} de {casos.length}.</strong> {caso.caso}</p>
    {temLigacao && !resultado && <p className="lg34-instrucao">{practice.instrucao}</p>}
    <ol className="lg34-decisoes">
      {caso.decisoes.map((decisao, n) => {
        const numero = NUMEROS[n];
        if (decisao.tipo === 'forma') {
          return <li key={decisao.id} className="lg34-decisao">
            <span className="lg34-decisao-nome"><span className="lg34-numero">{numero}</span> {decisao.label}</span>
            <span className="lg34-formas" role="group" aria-label={decisao.label}>
              {decisao.options.map(opcao => <button key={opcao.value} type="button" className="lg34-botao lg34-opcao" disabled={Boolean(resultado)}
                aria-pressed={respostas[decisao.id] === opcao.value} onClick={() => escolherForma(decisao.id, opcao.value)}>{opcao.label}</button>)}
            </span>
          </li>;
        }
        const escolha = respostas[decisao.id] ?? [];
        return <li key={decisao.id} className="lg34-decisao">
          <button type="button" className="lg34-botao lg34-marcar" disabled={Boolean(resultado)} aria-pressed={ativa === decisao.id} onClick={() => setAtiva(decisao.id)}>
            <span className="lg34-decisao-nome"><span className="lg34-numero">{numero}</span> {decisao.label}</span>
            <span className="lg34-apoio">{escolha.length ? escolha.map(id => '“' + trecho(id) + '”').join(' + ') : 'sem apoio'}</span>
          </button>
        </li>;
      })}
    </ol>
    <div className="lg34-navegacao">
      {!resultado && <button type="button" className="lg34-botao lg34-botao--primario" onClick={verificar}>Verificar decisões</button>}
      <button type="button" className="lg34-botao" onClick={() => reiniciar(numeroDoCaso)}>Recomeçar o caso</button>
      {casos.length > 1 && <button type="button" className="lg34-botao" onClick={() => reiniciar((numeroDoCaso + 1) % casos.length)}>Outro caso</button>}
    </div>
    {incompleto && <p className="lg34-alerta" role="status">Falta decidir: dê um apoio a cada forma e preencha cada encaixe antes de verificar.</p>}
    <div aria-live="polite">
      {resultado && <>
        <p className="lg34-placar"><strong>{resultado.correct} de {resultado.total}</strong> decisões corretas.</p>
        <ul className="lg34-resultados">
          {resultado.items.map(item => <li key={item.id} className={'lg34-item ' + (item.ok ? 'is-ok' : 'is-erro')}>
            <p className="lg34-item-titulo">
              <span className="lg34-icone" aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
              <strong>{item.ok ? 'Correto' : 'Errado'}</strong> · {NUMEROS[item.numero - 1]} {item.titulo}
            </p>
            <p>Sua decisão: <strong>{item.chosenLabel}</strong>. {item.chosenWhy}</p>
            {!item.ok && <p className="lg34-gabarito">Gabarito: <strong>{item.expectedLabel}</strong>. {item.expectedWhy}</p>}
          </li>)}
        </ul>
      </>}
    </div>
  </div>;
}

// ---------- Prática ----------

export default function NexoLg34Practice({ practice, reference }) {
  const [modo, setModo] = React.useState('explorar');
  return <section className="lg34-practice" aria-label={'Prática visual: ' + practice.title}>
    <header className="lg34-cabecalho">
      <span className="lg34-etiqueta">LG 3.4 · Relações coesivas · {practice.etiqueta}</span>
      <h3>{practice.title}</h3>
      {reference && <p className="lg34-fonte">Fonte: {reference}. Textos de treino inéditos, criados para a prática.</p>}
    </header>
    <div className="qb-seg lg34-modos" role="group" aria-label="Modo da prática">
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'explorar'} onClick={() => setModo('explorar')}>1. Explorar</button>
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'treinar'} onClick={() => setModo('treinar')}>2. Treinar e corrigir</button>
    </div>
    {modo === 'explorar' ? <Explorar key={practice.nodeId} practice={practice} /> : <Treinar key={practice.nodeId} practice={practice} />}
  </section>;
}
