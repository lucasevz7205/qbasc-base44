import React from 'react';
import { cenaDe, gradeDecisions, gradeOrder } from '@/lib/nexo/rf-practices-core';
import '@/lib/nexo/anatomy/iso.css';
import './nexo-rf-practice.css';

// Prática visual NEXO de um Tópico do RF 1 (pipeline), 1.5, 1.6 ou 1.7. A bancada recebe a mesma cena que a
// correção usa; o kit (bench) define o instrumento de cada kit. Sem gabarito antecipado: a correção
// só aparece depois de "Verificar", com ícone e motivo para cada decisão.

const MECANICA_TEXTO = {
  simular: 'Simular: ajuste o seletor e veja o efeito na bancada.',
  comparar: 'Comparar: ajuste cada seletor para o caso dele.',
  classificar: 'Classificar: escolha um item e envie-o à caixa do caso.',
  associar: 'Associar: escolha um item à esquerda e depois um à direita.',
  ordenar: 'Ordenar: mova as etapas até a sequência do caso.',
};

function Luzes({ luzes }) {
  if (!luzes?.length) return null;
  return <ul className="rf-luzes" aria-label="Estado das luzes da bancada">
    {luzes.map(luz => <li key={luz.id} className={luz.on ? 'is-on' : ''}>
      <span className="rf-luz" aria-hidden="true" />
      {luz.label}: <strong>{luz.on ? 'acesa' : 'apagada'}</strong>
    </li>)}
  </ul>;
}

function Bancada({ svg, luzes }) {
  return <>
    <div className="iso rf-bancada" data-theme="dark" role="group" aria-label="Bancada da prática"
      dangerouslySetInnerHTML={{ __html: svg }} />
    <Luzes luzes={luzes} />
  </>;
}

function Opcoes({ legenda, opcoes, valor, onChange }) {
  return <fieldset className="rf-seletor">
    <legend>{legenda}</legend>
    <div className="rf-notches">
      {opcoes.map(opcao => <button key={opcao.value} type="button" className="rf-botao"
        aria-pressed={valor === opcao.value} onClick={() => onChange(opcao.value)}>{opcao.label}</button>)}
    </div>
  </fieldset>;
}

// Associação visual: o item escolhido fica em destaque junto do parceiro atual; o que já foi
// relacionado aparece tachado e esmaecido, com o par dito ao lado. Serve ao Treinar (clicável) e
// ao Explorar (somente leitura, destacando o par feito no passo). Não revela gabarito: só mostra
// as ligações que o próprio aluno fez (ou que o exemplo resolvido já fez).
function Pares({ decisoes, ligacoes, selecionado, onSelecionar, onLigar, recente = null, somenteLeitura = false }) {
  const opcoes = decisoes[0].options;
  const rotuloDe = (d, valor) => d.options.find(o => o.value === valor)?.label;
  const parceiroDe = selecionado ? ligacoes[selecionado] : null;
  const ligadasDireita = new Set(Object.values(ligacoes).filter(Boolean));
  return <div className="rf-pares">
    <ul className="rf-lista" aria-label="Itens à esquerda">
      {decisoes.map(d => {
        const valor = ligacoes[d.id];
        const feito = Boolean(valor);
        const classes = ['rf-assoc', feito ? 'is-feito' : '', recente === d.id ? 'is-recente' : ''].filter(Boolean).join(' ');
        return <li key={d.id} className={classes}>
          <button type="button" className="rf-botao rf-botao--bloco" aria-pressed={selecionado === d.id}
            disabled={somenteLeitura} onClick={() => onSelecionar(selecionado === d.id ? null : d.id)}>
            <span className="rf-assoc-texto">{d.label}</span>
          </button>
          <span className="rf-par">{feito ? <>↳ <strong>{rotuloDe(d, valor)}</strong></> : 'Sem ligação'}</span>
        </li>;
      })}
    </ul>
    <ul className="rf-lista" aria-label="Itens à direita">
      {opcoes.map(o => {
        const feito = ligadasDireita.has(o.value);
        const parceiro = parceiroDe === o.value;
        const classes = ['rf-assoc', feito ? 'is-feito' : '', parceiro ? 'is-parceiro' : ''].filter(Boolean).join(' ');
        return <li key={o.value} className={classes}>
          <button type="button" className="rf-botao rf-botao--bloco" disabled={somenteLeitura || !selecionado}
            onClick={() => onLigar(selecionado, o.value)}>
            <span className="rf-assoc-texto">{o.label}</span>
          </button>
          {parceiro && <span className="rf-par">↰ ligado ao item escolhido</span>}
        </li>;
      })}
    </ul>
  </div>;
}

function Resultado({ item }) {
  return <li className={'rf-item ' + (item.ok ? 'is-ok' : 'is-erro')}>
    <p className="rf-item-titulo">
      <span className="rf-icone" aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
      <strong>{item.ok ? 'Correto' : 'Errado'}</strong> · {item.titulo}
    </p>
    <p>{item.chosenLabel ? <>Sua decisão: <strong>{item.chosenLabel}</strong>. </> : <>Sem decisão. </>}{item.chosenWhy ?? ''}</p>
    {!item.ok && <p className="rf-gabarito">Gabarito: <strong>{item.expectedLabel}</strong>. {item.expectedWhy}</p>}
  </li>;
}

// ---------- Explorar: exemplo resolvido, passo a passo ----------

function Explorar({ practice, bench }) {
  const exemplo = practice.exemplo;
  const passos = exemplo.passos;
  const [indice, setIndice] = React.useState(0);
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;
  const cena = cenaDe(exemplo, practice.mecanica, { ajustes: passo.ajustes, ativas: passo.ativas });
  return <div className="rf-bloco">
    <p className="rf-caso">{exemplo.caso}</p>
    <div className="qb-seg rf-passos" role="group" aria-label="Passos do exemplo">
      {passos.map((item, n) => <button key={item.titulo} type="button" className="qb-seg__opt"
        aria-pressed={n === indice} onClick={() => setIndice(n)}>{n + 1}. {item.titulo}</button>)}
    </div>
    <Bancada svg={bench(practice, { modo: 'exemplo', ajustes: passo.ajustes, ativas: passo.ativas, label: 'Exemplo, passo ' + (indice + 1) + ': ' + passo.efeito })} luzes={cena.luzes} />
    {practice.mecanica === 'associar' && <Pares decisoes={exemplo.decisoes} ligacoes={passo.ajustes ?? {}} somenteLeitura
      recente={Object.keys(passo.ajustes ?? {}).find(id => !(passos[indice - 1]?.ajustes ?? {})[id]) ?? null} />}
    <dl className="rf-leitura" aria-live="polite">
      <div><dt>Ação</dt><dd>{passo.acao}</dd></div>
      <div><dt>Efeito visível</dt><dd>{passo.efeito}</dd></div>
      <div><dt>Por que acontece</dt><dd>{passo.porque}</dd></div>
    </dl>
    <div className="rf-navegacao">
      <button type="button" className="rf-botao" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>Passo anterior</button>
      <button type="button" className="rf-botao rf-botao--primario" onClick={() => setIndice(indice + 1)} disabled={ultimo}>Próximo passo</button>
    </div>
    {ultimo && <p className="rf-resumo"><strong>Resumo:</strong> {exemplo.resumo}</p>}
  </div>;
}

// ---------- Treinar: caso inédito, decisões, correção ----------

function Treinar({ practice, bench }) {
  const treino = practice.treino;
  const mecanica = practice.mecanica;
  const ehOrdem = mecanica === 'ordenar';
  const [respostas, setRespostas] = React.useState({});
  const [pendente, setPendente] = React.useState(null);
  const [ordem, setOrdem] = React.useState(treino.ordemInicial ?? []);
  const [resultado, setResultado] = React.useState(null);
  const [incompleto, setIncompleto] = React.useState(false);

  const definir = (id, valor) => { setRespostas(atual => ({ ...atual, [id]: valor })); setResultado(null); setIncompleto(false); };
  const mover = (indice, direcao) => {
    setOrdem(atual => {
      const proximo = [...atual];
      const alvo = indice + direcao;
      if (alvo < 0 || alvo >= proximo.length) return atual;
      [proximo[indice], proximo[alvo]] = [proximo[alvo], proximo[indice]];
      return proximo;
    });
    setResultado(null);
  };
  const ligarPar = (idEsquerda, valor) => {
    definir(idEsquerda, valor);
    setPendente(null);
  };

  const verificar = () => {
    if (ehOrdem) { setResultado(gradeOrder(treino.etapas, treino.ordemCorreta, ordem)); return; }
    const avaliacao = gradeDecisions(treino.decisoes, respostas);
    if (!avaliacao.complete) { setIncompleto(true); setResultado(null); return; }
    setIncompleto(false);
    setResultado(avaliacao);
  };
  const recomecar = () => {
    setRespostas({});
    setPendente(null);
    setOrdem(treino.ordemInicial ?? []);
    setResultado(null);
    setIncompleto(false);
  };

  // A bancada mostra o estado do próprio instrumento. Na ordem, só depois de verificar acende-se
  // a quantidade de etapas que chegaram certas, pela mesma correção.
  const cena = ehOrdem
    ? cenaDe(treino, mecanica, { ordem, ativas: resultado ? resultado.correct : 0 })
    : cenaDe(treino, mecanica, { ajustes: respostas });
  // `correcao`: o acerto de cada posição, só depois de verificar (bancadas que o usam, como a do RF 1).
  const svg = bench(practice, { modo: 'treino', ajustes: respostas, ordem: ehOrdem ? ordem : undefined, ativas: ehOrdem ? (resultado ? resultado.correct : 0) : undefined,
    correcao: ehOrdem && resultado ? resultado.items.map(item => item.ok) : undefined, label: 'Bancada do caso: ' + practice.title });

  const itensDeResultado = resultado ? resultado.items.map(item => ({
    ...item,
    chave: ehOrdem ? 'posicao-' + item.positionLabel : item.id,
    titulo: ehOrdem ? 'Posição ' + item.positionLabel : treino.decisoes.find(d => d.id === item.id)?.label,
  })) : [];

  return <div className="rf-bloco">
    <p className="rf-caso">{treino.caso}</p>
    <p className="rf-instrucao">{MECANICA_TEXTO[mecanica]}</p>
    <Bancada svg={svg} luzes={cena.luzes} />

    {mecanica === 'simular' || mecanica === 'comparar' ? <div className="rf-controles">
      {treino.decisoes.map(d => <Opcoes key={d.id} legenda={d.label} opcoes={d.options}
        valor={respostas[d.id]} onChange={v => definir(d.id, v)} />)}
    </div> : null}

    {mecanica === 'classificar' && <div className="rf-controles">
      <p className="rf-legenda-caixas">Caixas: {treino.decisoes[0].options.map(o => o.label).join(' · ')}</p>
      <ul className="rf-lista">
        {treino.decisoes.map(d => <li key={d.id} className="rf-linha">
          <span className="rf-linha-texto">{d.label}</span>
          <div className="rf-notches">
            {d.options.map(o => <button key={o.value} type="button" className="rf-botao"
              aria-pressed={respostas[d.id] === o.value} onClick={() => definir(d.id, o.value)}>{o.label}</button>)}
          </div>
        </li>)}
      </ul>
    </div>}

    {mecanica === 'associar' && <div className="rf-controles">
      <Pares decisoes={treino.decisoes} ligacoes={respostas} selecionado={pendente}
        onSelecionar={setPendente} onLigar={ligarPar} />
    </div>}

    {ehOrdem && <ol className="rf-ordem" aria-label="Ordem das etapas">
      {ordem.map((id, indice) => {
        const etapa = treino.etapas.find(e => e.id === id);
        return <li key={id}>
          <span className="rf-ordem-posicao">{indice + 1}</span>
          <span className="rf-ordem-texto">{etapa?.label}</span>
          <button type="button" className="rf-botao" onClick={() => mover(indice, -1)} disabled={indice === 0} aria-label={'Mover "' + etapa?.label + '" para cima'}>↑</button>
          <button type="button" className="rf-botao" onClick={() => mover(indice, 1)} disabled={indice === ordem.length - 1} aria-label={'Mover "' + etapa?.label + '" para baixo'}>↓</button>
        </li>;
      })}
    </ol>}

    <div className="rf-navegacao">
      <button type="button" className="rf-botao rf-botao--primario" onClick={verificar}>Verificar decisões</button>
      <button type="button" className="rf-botao" onClick={recomecar}>Recomeçar o caso</button>
    </div>
    {incompleto && <p className="rf-alerta" role="status">Responda todas as decisões antes de verificar.</p>}

    <div aria-live="polite">
      {resultado && <>
        <p className="rf-placar"><strong>{resultado.correct} de {resultado.total}</strong> decisões corretas.</p>
        <ul className="rf-resultados">
          {itensDeResultado.map(item => <Resultado key={item.chave} item={item} />)}
        </ul>
      </>}
    </div>
  </div>;
}

// ---------- Prática ----------

export default function NexoRfPractice({ practice, reference, rotulo, bench }) {
  const [modo, setModo] = React.useState('explorar');
  return <section className="rf-practice" aria-label={'Prática visual: ' + practice.title}>
    <header className="rf-cabecalho">
      <span className="rf-etiqueta">{rotulo}</span>
      <h3>{practice.title}</h3>
      {reference && <p className="rf-fonte">Fonte: {reference}</p>}
    </header>
    <div className="qb-seg rf-modos" role="group" aria-label="Modo da prática">
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'explorar'} onClick={() => setModo('explorar')}>1. Explorar</button>
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'treinar'} onClick={() => setModo('treinar')}>2. Treinar e corrigir</button>
    </div>
    {modo === 'explorar'
      ? <Explorar key={practice.nodeId} practice={practice} bench={bench} />
      : <Treinar key={practice.nodeId} practice={practice} bench={bench} />}
  </section>;
}
