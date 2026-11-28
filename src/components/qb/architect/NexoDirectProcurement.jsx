import React from 'react';
import { comparacao, instrucao, materialDoNo, rotas } from '../../../../kits-complemento/nexo-visual-da-10-1/roteiro.js';
import { etapasDeTreino, tabuleiroDaContratacao, topicosDeTreino } from '../../../../kits-complemento/nexo-visual-da-10-1/treinos.js';
import { conclusoesDaContratacao, tabuleiroDeConclusao } from '../../../../kits-complemento/nexo-visual-da-10-1/conclusoes.js';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';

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

function ConclusaoDaContratacao({ topicoId, guiado }) {
  const [conferida, setConferida] = React.useState(false);
  const { contexto, dica } = conclusoesDaContratacao[topicoId];
  return <div className="nexo-da-conclusion" role="group" aria-label="Quadro de conclusão do tópico">
    <p>{contexto}</p>
    {guiado && <p className="nexo-explain">{dica}</p>}
    <NexoAssociationPuzzle puzzle={tabuleiroDeConclusao(topicoId)} mode="train" shuffle
      onPracticeComplete={() => setConferida(true)}
      onFeedback={feedback => { if (!feedback) setConferida(false); }}
      boardHeader={({ result }) => conferida && result.status === 'correct' && <p role="status">Tópico concluído.</p>} />
  </div>;
}

function TreinoDaContratacao({ modo, topico, onTopico }) {
  const [etapa, setEtapa] = React.useState(0);
  const titleId = React.useId();
  const tabuleiro = etapasDeTreino[etapa] && tabuleiroDaContratacao(topico, etapa);
  const guiado = modo === 'guiado';

  return <section className="nexo-da-training" aria-labelledby={titleId}>
    <div className="qb-seg" role="group" aria-label="Tópicos de treino">
      {topicosDeTreino.map(entry => <button key={entry.id} type="button" className="qb-seg__opt"
        aria-pressed={entry.id === topico.id} onClick={() => { onTopico(entry); setEtapa(0); }}>
        {materialDoNo(entry.id).titulo.replace('Contratação direta: ', '').replace(/^./, letra => letra.toUpperCase())}
      </button>)}
    </div>
    <h3 id={titleId}>{materialDoNo(topico.id).titulo}</h3>
    <div className="qb-seg" role="group" aria-label="Etapas do treino">
      {etapasDeTreino.map((entry, index) => <button key={entry.id} type="button" className="qb-seg__opt"
        aria-pressed={etapa === index} onClick={() => setEtapa(index)}>{entry.titulo}</button>)}
      <button type="button" className="qb-seg__opt" aria-pressed={!tabuleiro}
        onClick={() => setEtapa(etapasDeTreino.length)}>Conclusão do tópico</button>
    </div>
    {tabuleiro ? <>
      {guiado && <p className="nexo-explain">{etapasDeTreino[etapa].dica}</p>}
      <NexoAssociationPuzzle key={tabuleiro.id} puzzle={tabuleiro} mode="train" shuffle />
    </> : <ConclusaoDaContratacao key={topico.id} topicoId={topico.id} guiado={guiado} />}
  </section>;
}

export default function NexoDirectProcurement() {
  const [modo, setModo] = React.useState('explore');
  const [dicas, setDicas] = React.useState(false);
  const [topico, setTopico] = React.useState(topicosDeTreino[0]);

  return <section className="nexo-da-visual" aria-label="Dispensa e inexigibilidade">
    <NexoModePicker value={modo} onChange={setModo} />
    {modo === 'explore' && <ConsultaDaContratacao />}
    <div hidden={modo !== 'train'}>
      <label className="nexo-check">
        <input type="checkbox" checked={dicas} onChange={event => setDicas(event.target.checked)} />
        Mostrar dicas do treino
      </label>
      <TreinoDaContratacao modo={dicas ? 'guiado' : 'livre'} topico={topico} onTopico={setTopico} />
    </div>

  </section>;
}
