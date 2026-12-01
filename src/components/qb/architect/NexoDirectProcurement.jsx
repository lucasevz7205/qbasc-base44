import React from 'react';
import { comparacao, instrucao, materialDoNo, rotas } from '../../../../kits-complemento/nexo-visual-da-10-1/roteiro.js';
import { classesDaContratacao, conferirClassificacoes, embaralharCasos, embaralharIndicios, fonteOficial } from '../../../../kits-complemento/nexo-visual-da-10-1/baralho-misto.js';

import { NexoPieceWorkspace, NexoPieceTray } from './NexoPieceWorkspace';
import NexoDa101Anatomy from './NexoDa101Anatomy';
import NexoModePicker from './NexoModePicker';

function MaterialDetail({ label, text, answerLabel, answer, source }) {
  return <details className="nexo-da-detail">
    <summary>{label}</summary>
    <p>{text}</p>
    <details className="nexo-da-detail">
      <summary>{answerLabel}</summary>
      <p>{answer}</p>
    </details>
    {source && <p className="nexo-explain">{source}</p>}
  </details>;
}

function ConsultaDaContratacao() {
  const [selected, setSelected] = React.useState(comparacao);
  const heading = React.useRef(null);
  const lastSelected = React.useRef(selected);
  const selectedNode = materialDoNo(selected);
  const route = rotas.find(entry => entry.id === selected || entry.casos.includes(selected));

  React.useEffect(() => {
    if (lastSelected.current !== selected) heading.current?.focus();
    lastSelected.current = selected;
  }, [selected]);

  return <div className="nexo-exp-workbench">
    <div className="nexo-exp-main">
      <h3>Enquadramento da contratação direta</h3>
      <button type="button" className="qb-btn qb-btn--secondary" aria-pressed={selected === comparacao}
        onClick={() => setSelected(comparacao)}>Comparar dispensa e inexigibilidade</button>
      <nav className="nexo-da-routes" aria-label="Fundamentos da contratação direta">
        {rotas.map(entry => <button key={entry.id} type="button" className="qb-btn qb-btn--secondary"
          aria-pressed={route === entry} onClick={() => setSelected(entry.id)}>
          <strong>Art. {entry.artigo}</strong> {entry.pergunta}
        </button>)}
      </nav>
      {Boolean(route?.casos.length) && <nav className="nexo-da-routes" aria-label="Hipóteses do artigo">
        {route.casos.map(id => <button key={id} type="button" className="qb-btn qb-btn--secondary"
          aria-pressed={selected === id} onClick={() => setSelected(id)}>{materialDoNo(id).titulo}</button>)}
        <button type="button" className="qb-btn qb-btn--secondary"
          onClick={() => setSelected(instrucao)}>Conferir a instrução comum</button>
      </nav>}
    </div>
    <aside className="nexo-exp-context" aria-label="Explicação e fontes">
      <h3 ref={heading} tabIndex={-1}>{selectedNode.titulo}</h3>
      <p>{selectedNode.dispositivo}</p>
      <p>{selectedNode.explicacao}</p>
      <ul className="nexo-da-sources">
        {selectedNode.fontes.map(([label, href]) => <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        </li>)}
      </ul>
      <section key={selected} className="nexo-da-materials" aria-label="Materiais existentes do kit">
        <h4>Materiais para consulta</h4>
        {selectedNode.itens.map(item => <MaterialDetail key={item.id} label={'Item C/E · ' + item.id}
          text={item.enunciado} answerLabel="Ver gabarito" answer={item.gabarito + ' · ' + item.comentario}
          source={item.ref} />)}
        {selectedNode.cartoes.map(card => <MaterialDetail key={card.id} label={'Card · ' + card.id}
          text={card.pergunta} answerLabel="Ver resposta" answer={card.resposta.join('\n')} source={card.fonte} />)}
        <p>A consulta não registra tentativas.</p>
      </section>
    </aside>
  </div>;
}

function TreinoDaContratacao() {
  const [rodada, setRodada] = React.useState(() => embaralharCasos());
  const [indicios, setIndicios] = React.useState(() => embaralharIndicios());
  const [respostas, setRespostas] = React.useState({});
  const [pareamentos, setPareamentos] = React.useState({});
  const [resultado, setResultado] = React.useState(null);
  const [selecionado, setSelecionado] = React.useState(null);
  const [indicioSelecionado, setIndicioSelecionado] = React.useState(null);
  const primeiroDestino = React.useRef(null);
  const bandeja = React.useRef(null);
  const tabuleiro = React.useRef(null);
  const bandejaDeIndicios = React.useRef(null);
  const titleId = React.useId();
  const total = rodada.length;
  const respondidos = Object.keys(respostas).length;
  const pareados = Object.keys(pareamentos).length;
  const indiciosUsados = new Set(Object.values(pareamentos));
  const acertos = resultado ? Object.values(resultado).filter(item => item.classe && item.indicio).length : 0;
  const comClassificacao = resultado ? Object.values(resultado).filter(item => item.classe).length : 0;
  const comIndicio = resultado ? Object.values(resultado).filter(item => item.indicio).length : 0;
  const recomecar = () => {
    setRodada(embaralharCasos());
    setIndicios(embaralharIndicios());
    setRespostas({});
    setPareamentos({});
    setResultado(null);
    setSelecionado(null);
    setIndicioSelecionado(null);
  };
  const encaixar = (classe, id = selecionado) => {
    if (resultado || !id || respostas[id] || !rodada.some(caso => caso.id === id)) return;
    setRespostas(atual => ({ ...atual, [id]: classe }));
    setSelecionado(null);
  };
  const retirar = id => {
    setRespostas(atual => {
      const proximo = { ...atual };
      delete proximo[id];
      return proximo;
    });
    retirarIndicio(id, false);
    setSelecionado(id);
    bandeja.current?.focus({ preventScroll: true });
  };
  const parear = (id, indicio = indicioSelecionado) => {
    if (resultado || !respostas[id] || !indicio || pareamentos[id] ||
        indiciosUsados.has(indicio) || !indicios.some(peca => peca.id === indicio)) return;
    setPareamentos(atual => ({ ...atual, [id]: indicio }));
    setIndicioSelecionado(null);
    bandejaDeIndicios.current?.focus({ preventScroll: true });
  };
  const retirarIndicio = (id, focar = true) => {
    setPareamentos(atual => {
      const proximo = { ...atual };
      delete proximo[id];
      return proximo;
    });
    if (focar) {
      setIndicioSelecionado(pareamentos[id]);
      bandejaDeIndicios.current?.focus({ preventScroll: true });
    }
  };

  return <section className="nexo-da-training" aria-labelledby={titleId}>
    <h3 id={titleId}>Classifique os casos de contratação direta</h3>
    <p>Encaixe cada caso no quadro que corresponde ao seu enquadramento. Depois, pareie o indício decisivo de cada caso. Use arrastar e soltar ou selecione a peça e acione um destino.</p>
    <NexoPieceWorkspace tray={!resultado && <NexoPieceTray label="Peças da contratação direta">
      <div className="nexo-da-tray" ref={bandeja} tabIndex={-1} role="group" aria-label="Peças disponíveis">
        {rodada.map((caso, indice) => !respostas[caso.id] && <button key={caso.id} type="button"
          draggable className="nexo-puzzle-piece nexo-da-card" aria-pressed={selecionado === caso.id}
          onDragStart={event => event.dataTransfer.setData('text/plain', caso.id)}
          onClick={() => {
            if (selecionado === caso.id) { setSelecionado(null); return; }
            setSelecionado(caso.id);
            primeiroDestino.current?.focus();
          }}>
          <strong>Caso {indice + 1}</strong>
          <span>{caso.texto}</span>
        </button>)}
        {respondidos === total && <p>Todos os cartões foram encaixados.</p>}
      </div>
      {respondidos > 0 && <div className="nexo-da-tray" ref={bandejaDeIndicios} tabIndex={-1}
        role="group" aria-label="Indícios disponíveis">
        <strong className="nexo-piece-tray__subhead">Indícios disponíveis</strong>
        {indicios.filter(peca => !indiciosUsados.has(peca.id)).map(peca => <button type="button" draggable key={peca.id}
          className="nexo-puzzle-piece nexo-da-card" aria-pressed={indicioSelecionado === peca.id}
          onDragStart={event => event.dataTransfer.setData('text/plain', peca.id)}
          onClick={() => {
            if (indicioSelecionado === peca.id) { setIndicioSelecionado(null); return; }
            setIndicioSelecionado(peca.id);
            tabuleiro.current?.querySelector('[data-indicio-destino]')?.focus();
          }}>{peca.texto}</button>)}
        {pareados === total && <p>Todos os indícios foram pareados.</p>}
      </div>}
    </NexoPieceTray>}>
      <div className="nexo-da-board" ref={tabuleiro} role="group" aria-label="Tabuleiro de classificação">
        {Object.entries(classesDaContratacao).map(([classe, label], i) => <section key={classe}
          className="nexo-da-class" role="group" aria-label={label}
          onDragOver={event => { if (!resultado) event.preventDefault(); }}
          onDrop={event => { event.preventDefault(); encaixar(classe, event.dataTransfer.getData('text/plain')); }}>
          <button ref={i === 0 ? primeiroDestino : undefined} type="button" className="qb-btn qb-btn--secondary"
            disabled={Boolean(resultado)} onClick={() => encaixar(classe)}>Encaixar em {label}</button>
          {rodada.map((caso, indice) => respostas[caso.id] === classe && <section className="nexo-da-case" key={caso.id}
            role="group" aria-label={`Caso ${indice + 1}`}>
            <h4>Caso {indice + 1}</h4>
            <p>{caso.texto}</p>
            {pareamentos[caso.id] && <p><strong>Indício pareado:</strong> {indicios.find(peca => peca.id === pareamentos[caso.id])?.texto}</p>}
            {!resultado && <div className="nexo-pilot-actions">
              <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm"
                onClick={() => retirar(caso.id)}>Retirar caso {indice + 1}</button>
              {pareamentos[caso.id] ? <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm"
                onClick={() => retirarIndicio(caso.id)}>Retirar indício do caso {indice + 1}</button>
                : <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" data-indicio-destino
                  onDragOver={event => event.preventDefault()}
                  onDrop={event => {
                    event.preventDefault();
                    event.stopPropagation();
                    parear(caso.id, event.dataTransfer.getData('text/plain'));
                  }}
                  onClick={() => parear(caso.id)}>Parear indício do caso {indice + 1}</button>}
            </div>}
            {resultado && <div className="nexo-explain" data-state={resultado[caso.id].classe && resultado[caso.id].indicio ? 'correct' : 'incorrect'}>
              <p><strong>{resultado[caso.id].classe ? 'Enquadramento correto' : 'Enquadramento incorreto'} · {classesDaContratacao[caso.classe]}</strong></p>
              <p>{resultado[caso.id].indicio ? 'Indício correto.' : `Indício esperado: ${indicios.find(peca => peca.caso === caso.id)?.texto}`}</p>
              <p>{caso.artigo}. {caso.explicacao}</p>
            </div>}
          </section>)}
        </section>)}
      </div>
      <div className="nexo-submit-puzzle">
        <button type="button" className="qb-btn qb-btn--secondary" disabled={respondidos !== total || pareados !== total || Boolean(resultado)}
          onClick={() => setResultado(conferirClassificacoes(rodada, respostas, pareamentos))}>Conferir respostas</button>
        <p role="status">{resultado ? `${acertos}/${total} casos completos · ${comClassificacao}/${total} enquadramentos · ${comIndicio}/${total} indícios corretos`
          : `${respondidos}/${total} casos classificados · ${pareados}/${total} indícios pareados`}</p>
        <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={recomecar}>Recomeçar</button>
      </div>
    </NexoPieceWorkspace>
    {resultado && <aside className="nexo-exp-context" aria-label="Síntese e fonte">
      <h4>Síntese da classificação</h4>
      <p>A inexigibilidade (art. 74) se funda na inviabilidade de competição. Na dispensa (art. 75),
        a lei autoriza a contratação direta em hipóteses específicas. A dispensa não exige, como regra, fornecedor único.</p>
      <p>O art. 72 trata da instrução do processo nos dois casos. Justificar o preço e a escolha do contratado
        não define se a contratação é por dispensa ou inexigibilidade.</p>
      <a href={fonteOficial} target="_blank" rel="noopener noreferrer">Lei 14.133/2021 · arts. 72, 74 e 75</a>
    </aside>}
  </section>;
}

export default function NexoDirectProcurement() {
  const [modo, setModo] = React.useState('explore');

  return <section className="nexo-da-visual" aria-label="Dispensa e inexigibilidade">
    <NexoModePicker value={modo} onChange={setModo} />
    {modo === 'explore' && <ConsultaDaContratacao />}
    <div hidden={modo !== 'train'}>
      <NexoDa101Anatomy />
      <details className="nexo-da-detail">
        <summary>Treino complementar · baralho de encaixe</summary>
        <TreinoDaContratacao />
      </details>
    </div>

  </section>;
}
