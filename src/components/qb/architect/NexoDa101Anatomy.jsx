import React from 'react';
import { ChevronRight, CircleCheck, CircleX, FileText } from 'lucide-react';
import { casos, corrigir, destinos, modelos, montarRodada } from '@/lib/nexo/da101-anatomy';
import { fonteOficial } from '../../../../kits-complemento/nexo-visual-da-10-1/baralho-misto.js';
import './nexo-da101-anatomy.css';

const trilhos = ['dispensa', 'inexigibilidade', 'insuficiente'];
const posicao = { dispensa: -48, inexigibilidade: 0, insuficiente: 48 };

function Bancada({ escolhido, oficial, etapa, leitura }) {
  const destino = oficial || escolhido;
  const eixo = destino ? posicao[destino] : 0;
  const avanco = oficial ? 120 : escolhido ? 74 : 0;
  const tituloId = React.useId();
  return <figure className="nexo-da101-instrument" aria-labelledby={tituloId}>
    <svg viewBox="0 0 420 189" aria-hidden="true">
      <defs>
        <linearGradient id={`metal-${tituloId}`}>
          <stop stopColor="#29445d" /><stop offset=".56" stopColor="#16283b" /><stop offset="1" stopColor="#0e1b2b" />
        </linearGradient>
      </defs>
      <ellipse cx="214" cy="166" rx="181" ry="15" fill="currentColor" opacity=".08" />
      <path d="M65 120h27v39l-9 7H65zm263-18h28v35l-9 9h-19z" fill="#0e1b2b" stroke="#536b81" strokeWidth="1.4" />
      <path d="M27 115l245-62 123 49v15l-245 63-123-49z" fill="#12273a" stroke="#54718b" strokeWidth="1.5" />
      <path d="M150 165l245-63v15l-245 63z" fill="#0b1724" />
      <path d="M27 115l245-62 123 49-245 63z" fill="#243e55" stroke="#6f899f" strokeWidth="1.5" />
      <path d="M40 115l231-57 111 44-232 59z" fill="none" stroke="#3c5872" />
      {[[43,115],[150,157],[272,61],[379,102]].map(([x,y]) => <g key={x}>
        <circle cx={x} cy={y} r="2.8" fill="#91a9b9" /><path d={`M${x-1} ${y}h2`} stroke="#14283a" />
      </g>)}
      <path d="M57 112l223-57m-205 66 223-57m-205 65 223-57" fill="none" stroke="#7a94a8" strokeWidth="3" />
      <path d="M60 113l223-57m-205 66 223-57m-205 65 223-57" fill="none" stroke="#172d43" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${71+16*i} ${120-4*i}l8 4`} stroke="#486580" strokeWidth="1.3" />)}
      <path d="M139 96v21l18 8 54-14V90l-17-8z" fill="#101f30" stroke="#7690a5" strokeWidth="1.3" />
      <path d="M139 96l55-14 17 8-54 14z" fill="#324f69" />
      {trilhos.map((rota, i) => {
        const x = 236 + 40 * i, y = 37 + 18 * i;
        return <g key={rota} transform={`translate(${x} ${y})`}>
          <path d="M0 24l46-12 27 12v39l-46 12L0 63z" fill={`url(#metal-${tituloId})`} stroke="#68859c" strokeWidth="1.1" />
          <path d="M0 24l46-12 27 12-46 13z" fill="#415d74" />
          <path d="M6 26l37-10 18 8-37 9z" fill="#091726" stroke="#7a94a8" />
          <path d="M27 37v38l46-12V24z" fill="#112338" />
          <path d="M33 51l31-8v12l-31 8z" fill={rota === destino ? 'var(--da101-accent)' : '#3b5368'} />
          <path d="M39 53l19-5m-19 8 19-5" stroke="#172739" strokeWidth="1.4" />
          <circle cx="67" cy="54" r="1.1" fill="#88a4b8" />
          <circle cx="34" cy="65" r="1.1" fill="#88a4b8" />
        </g>;
      })}
      <g className="nexo-da101-paper" style={{ '--da101-paper-x': `${avanco + eixo * (oficial ? .83 : .51)}px`, '--da101-paper-y': `${-avanco * .42 + eixo * (oficial ? .38 : .23)}px` }}>
        <path d="M91 109l66-17 35 15v5l-67 17-34-15z" fill="#7d9aaf" stroke="#162437" />
        <path d="M91 109l66-17 35 15-67 18z" fill="#d8e7ee" stroke="#a4bac8" />
        <path d="M109 110l46-12m-39 15 46-12m-39 16 39-10" stroke="#617f92" strokeWidth="1.4" />
        <path d="M152 111l19-5 7 3-19 5z" fill="#304b64" />
      </g>
    </svg>
    <figcaption id={tituloId}><FileText size={15} aria-hidden="true" /> {etapa}</figcaption>
    <p aria-live="polite">{leitura}</p>
  </figure>;
}

function Opcoes({ itens, atual, onChange, rotulo, disabled = false }) {
  return <div className="nexo-da101-options" role="group" aria-label={rotulo}>
    {itens.map(([valor, texto]) => <button key={valor} type="button" className="qb-btn qb-btn--secondary"
      aria-pressed={atual === valor} disabled={disabled} onClick={() => onChange(valor)}>{texto}</button>)}
  </div>;
}

function FeedbackLinha({ label, correto, resposta, esperado }) {
  const StatusIcon = correto ? CircleCheck : CircleX;
  return <li className="nexo-da101-veredito" data-veredito={correto ? 'certo' : 'errado'}>
    <strong className="nexo-da101-veredito__selo">
      <StatusIcon size={17} aria-hidden="true" />
      {label} {correto ? 'correto' : 'incorreto'}
    </strong>
    <p><strong>{correto ? 'Resposta:' : 'Você marcou:'}</strong> {resposta}</p>
    {!correto && <p><strong>Resposta certa:</strong> {esperado}</p>}
  </li>;
}

function ModelosResolvidos() {
  const [modelo, trocarModelo] = React.useState(0);
  const [escolha, trocarEscolha] = React.useState(0);
  const atual = modelos[modelo];
  const fato = atual.escolhas[escolha];
  return <details className="nexo-da101-model" open>
    <summary>Exemplo resolvido · como usar a bancada</summary>
    <div className="nexo-da101-model-content">
      <p>Troque um fato dos autos e observe para onde o processo segue. Esse exemplo não vale nota.</p>
      <Opcoes itens={modelos.map((item, i) => [i, item.nome])} atual={modelo} rotulo="Caso do exemplo"
        onChange={i => { trocarModelo(i); trocarEscolha(0); }} />
      <p>{atual.pergunta}</p>
      <Opcoes itens={atual.escolhas.map(({ fato: label }, i) => [i, label])} atual={escolha} rotulo="Fato dos autos" onChange={trocarEscolha} />
      <Bancada oficial={fato.classe} etapa="Rota explicada" leitura={destinos[fato.classe]} />
      <p><strong>{fato.artigo}.</strong> {fato.porque}</p>
    </div>
  </details>;
}

export default function NexoDa101Anatomy() {
  const [rodada, setRodada] = React.useState(casos);
  const [indice, setIndice] = React.useState(0);
  const [classe, setClasse] = React.useState(null);
  const [indicio, setIndicio] = React.useState(null);
  const [resultado, setResultado] = React.useState(null);
  const [placar, setPlacar] = React.useState({ classe: 0, indicio: 0, completos: 0 });
  const [iniciou, setIniciou] = React.useState(false);
  const [fim, setFim] = React.useState(false);
  const titulo = React.useRef(null);
  const focoPendente = React.useRef(false);
  const caso = rodada[indice];
  React.useEffect(() => {
    if (focoPendente.current) {
      focoPendente.current = false;
      titulo.current?.focus();
    }
  }, [indice, iniciou, fim]);
  const limpar = () => {
    setClasse(null);
    setIndicio(null);
    setResultado(null);
  };
  const comecar = () => {
    limpar();
    setRodada(montarRodada());
    setIndice(0);
    setPlacar({ classe: 0, indicio: 0, completos: 0 });
    setIniciou(true);
    setFim(false);
    focoPendente.current = true;
  };
  const conferir = () => {
    const nota = corrigir(caso, classe, indicio);
    if (!nota || resultado) return;
    setResultado(nota);
    setPlacar(atual => ({
      classe: atual.classe + Number(nota.destino),
      indicio: atual.indicio + Number(nota.indicio),
      completos: atual.completos + Number(nota.destino && nota.indicio),
    }));
  };
  const avancar = () => {
    focoPendente.current = true;
    if (indice === rodada.length - 1) { setFim(true); return; }
    limpar();
    setIndice(indice + 1);
  };
  return <section className="nexo-da101" aria-label="Bancada da contratação direta">
    <ModelosResolvidos />
    {!iniciou ? <>
      <h3>Treino · encaminhe o processo</h3>
      <p>Em cada caso, escolha o enquadramento e o fato decisivo. Os casos vêm misturados; a correção só aparece quando você confere.</p>
      <button className="qb-btn qb-btn--primary" type="button" onClick={comecar}>Começar treino misto</button>
    </> : fim ? <section aria-label="Resultado da rodada">
      <h3 ref={titulo} tabIndex={-1}>Resultado da rodada</h3>
      <p>{placar.completos}/{rodada.length} casos completos · {placar.classe}/{rodada.length} enquadramentos · {placar.indicio}/{rodada.length} indícios corretos</p>
      <button className="qb-btn qb-btn--primary" type="button" onClick={comecar}>Refazer com ordem diferente</button>
    </section> : <section aria-label="Caso em avaliação">
      <h3 ref={titulo} tabIndex={-1}>Processo {indice + 1} de {rodada.length}</h3>
      <p>{caso.contexto}</p>
      <Bancada escolhido={classe} oficial={resultado ? caso.classe : null} etapa={resultado ? 'Rota fundamentada' : 'Movimento conforme sua escolha'}
        leitura={resultado ? destinos[caso.classe] : classe ? `Rota de teste: ${destinos[classe]}. Ainda não conferida.` : 'Autos na entrada. Escolha para onde encaminhá-los.'} />
      <h4>1. Qual enquadramento os fatos sustentam?</h4>
      <Opcoes itens={Object.entries(destinos)} atual={classe} onChange={setClasse} rotulo="Enquadramento escolhido" disabled={Boolean(resultado)} />
      <h4>2. Qual fato dos autos decide?</h4>
      <Opcoes itens={caso.indicios.map((fato, i) => [i, fato])} atual={indicio} onChange={setIndicio} rotulo="Fato decisivo escolhido" disabled={Boolean(resultado)} />
      {!resultado ? <button type="button" className="qb-btn qb-btn--primary" disabled={classe === null || indicio === null}
        onClick={conferir}>Conferir encaminhamento</button> : <>
        <div className="nexo-da101-feedback" role="status">
          <h4>Correção do processo</h4>
          <ul className="nexo-da101-vereditos">
            <FeedbackLinha label="Enquadramento" correto={resultado.destino} resposta={destinos[classe]} esperado={destinos[caso.classe]} />
            <FeedbackLinha label="Indício" correto={resultado.indicio} resposta={caso.indicios[indicio]} esperado={caso.indicios[caso.chave]} />
          </ul>
          <p className="nexo-da101-fundamento"><strong>{caso.artigo}.</strong> {caso.porque}</p>
        </div>
        <button type="button" className="qb-btn qb-btn--primary" onClick={avancar}>
          {indice === rodada.length - 1 ? 'Ver resultado da rodada' : 'Próximo processo'} <ChevronRight size={16} aria-hidden="true" />
        </button>
      </>}
    </section>}
    <p className="nexo-da101-source">Em ambas as rotas de contratação direta, a instrução do processo permanece obrigatória (art. 72). <a href={fonteOficial} target="_blank" rel="noopener noreferrer">Lei 14.133/2021</a>.</p>
  </section>;
}
