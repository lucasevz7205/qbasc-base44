import React from 'react';
import {
  corrigir, destinosDo, girar, mover, respostaInicial, responder, saidasDa, siglasDo,
} from '@/lib/nexo/kit-practice-engine';
import './nexo-kit-practice.css';

// Prática visual comum aos kits CP 9, CP 10 e TI 1.1. A bancada isométrica e a
// correção recebem o mesmo modelo (`bench` chama modeloDaBancada, que chama corrigir).
// Nenhuma mecânica é múltipla escolha nem arrastar e soltar: o aluno gira controles,
// reordena com setas, envia itens a um prato, coloca itens em bandejas tocando e liga pares.

function Bancada({ bench, modelo, resposta, corrigido, rotulo }) {
  const svg = React.useMemo(() => bench(modelo, resposta, { corrigido, standalone: true }), [bench, modelo, resposta, corrigido]);
  // O SVG vem de função pura do próprio app, com textos escapados pelo kit Anatomy.
  return <div className="kitp-bancada" aria-label={rotulo} role="group" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Lampadas({ modelo, resposta }) {
  return <ul className="kitp-lampadas" aria-label="Efeitos visíveis">
    {saidasDa(modelo, resposta).map(s => <li key={s.id} className={s.acesa ? 'is-on' : ''}>
      <span className="kitp-lampada" aria-hidden="true" />{s.label}<span className="kitp-sr">{s.acesa ? ': acesa' : ': apagada'}</span>
    </li>)}
  </ul>;
}

// A mesma letra aparece no bloco da figura e na linha da lista.
const Sigla = ({ letra }) => (letra ? <span className="kitp-sigla" aria-hidden="true">{letra}</span> : null);

function Resultado({ item }) {
  return <li className={'kitp-item ' + (item.ok ? 'is-ok' : 'is-erro')}>
    <p className="kitp-item-titulo">
      <span className="kitp-icone" aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
      <strong>{item.ok ? 'Correto' : 'Errado'}</strong> · {item.titulo}
    </p>
    {item.ok
      ? <p>Sua decisão: <strong>{item.chosenLabel}</strong>. {item.expectedWhy}</p>
      : <>
        <p>{item.chosenLabel ? <>Sua decisão: <strong>{item.chosenLabel}</strong>. {item.chosenWhy}</> : 'Sem decisão.'}</p>
        <p className="kitp-gabarito">Gabarito: <strong>{item.expectedLabel}</strong>. {item.expectedWhy}</p>
      </>}
  </li>;
}

// ---------- Explorar ----------

function Explorar({ practice, bench }) {
  const { passos, modelo } = practice.exemplo;
  const [indice, setIndice] = React.useState(0);
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;
  return <div className="kitp-bloco">
    <div className="qb-seg kitp-passos" role="group" aria-label="Passos do exemplo">
      {passos.map((p, n) => <button key={n} type="button" className="qb-seg__opt" aria-pressed={n === indice} onClick={() => setIndice(n)}>{n + 1}. {p.titulo}</button>)}
    </div>
    <Bancada bench={bench} modelo={modelo} resposta={passo.resposta} corrigido rotulo={'Bancada no passo ' + (indice + 1)} />
    {modelo.mecanica === 'simular' && <Lampadas modelo={modelo} resposta={passo.resposta} />}
    <dl className="kitp-leitura" aria-live="polite">
      <div><dt>Situação</dt><dd>{practice.exemplo.caso}</dd></div>
      <div><dt>Ação</dt><dd>{passo.acao}</dd></div>
      <div><dt>Efeito visível</dt><dd>{passo.efeito}</dd></div>
      <div><dt>Por que acontece</dt><dd>{passo.porque}</dd></div>
    </dl>
    <div className="kitp-navegacao">
      <button type="button" className="kitp-botao" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>Passo anterior</button>
      <button type="button" className="kitp-botao kitp-botao--primario" onClick={() => setIndice(indice + 1)} disabled={ultimo}>Próximo passo</button>
    </div>
    {ultimo && <p className="kitp-resumo"><strong>Resumo:</strong> {practice.exemplo.resumo}</p>}
  </div>;
}

// ---------- Controles de cada mecânica ----------

function Simular({ modelo, resposta, setResposta }) {
  return <div className="kitp-controles">
    {modelo.controles.map(ctl => {
      const atual = ctl.estados.find(e => e.value === resposta[ctl.id]);
      return <div key={ctl.id} className="kitp-controle">
        <span className="kitp-controle-nome">{ctl.label}</span>
        <span className="kitp-controle-estado" aria-live="polite">{atual ? atual.label : 'não ajustado'}</span>
        <button type="button" className="kitp-botao" onClick={() => setResposta(girar(modelo, resposta, ctl.id))}
          aria-label={'Girar ' + ctl.label + (atual ? ', agora em ' + atual.label : '')}>Girar ↻</button>
      </div>;
    })}
    <Lampadas modelo={modelo} resposta={resposta} />
  </div>;
}

function Ordenar({ modelo, resposta, setResposta }) {
  const porId = new Map(modelo.etapas.map(e => [e.id, e]));
  const siglas = siglasDo(modelo);
  return <ol className="kitp-ordem" aria-label="Ordem das etapas">
    {resposta.map((id, i) => <li key={id}>
      <span className="kitp-ordem-posicao">{i + 1}</span>
      <span><Sigla letra={siglas.get(id)} />{porId.get(id).label}</span>
      <button type="button" className="kitp-botao" onClick={() => setResposta(mover(resposta, i, -1))} disabled={i === 0} aria-label={'Subir "' + porId.get(id).label + '"'}>↑</button>
      <button type="button" className="kitp-botao" onClick={() => setResposta(mover(resposta, i, 1))} disabled={i === resposta.length - 1} aria-label={'Descer "' + porId.get(id).label + '"'}>↓</button>
    </li>)}
  </ol>;
}

function Comparar({ modelo, resposta, setResposta }) {
  const [esq, dir] = modelo.lados;
  const siglas = siglasDo(modelo);
  return <ul className="kitp-comparar" aria-label={'Fichas entre ' + esq.label + ' e ' + dir.label}>
    {modelo.itens.map(item => <li key={item.id}>
      <button type="button" className="kitp-botao" aria-pressed={resposta[item.id] === esq.value}
        onClick={() => setResposta(responder(modelo, resposta, item.id, esq.value))}>← {esq.label}</button>
      <span className="kitp-ficha"><Sigla letra={siglas.get(item.id)} />{item.label}</span>
      <button type="button" className="kitp-botao" aria-pressed={resposta[item.id] === dir.value}
        onClick={() => setResposta(responder(modelo, resposta, item.id, dir.value))}>{dir.label} →</button>
    </li>)}
  </ul>;
}

// Classificar e associar: toque numa ficha, depois no destino. Toda ficha continua na lista: a já
// colocada fica tachada, com o destino ao lado, e pode ser desfeita ou movida. Enquanto uma ficha
// colocada está escolhida, o destino dela fica realçado.
function Distribuir({ modelo, resposta, setResposta }) {
  const [selecionado, setSelecionado] = React.useState(null);
  const destinos = destinosDo(modelo);
  const siglas = siglasDo(modelo);
  const associar = modelo.mecanica === 'associar';
  const rotuloDe = new Map(destinos.map(dst => [dst.value, dst.label]));
  const faltam = modelo.itens.filter(item => resposta[item.id] == null).length;
  const parceiro = selecionado ? resposta[selecionado] ?? null : null;
  const colocar = valor => {
    if (!selecionado) return;
    setResposta(responder(modelo, resposta, selecionado, valor));
    setSelecionado(null);
  };
  const desfazer = id => {
    setResposta(responder(modelo, resposta, id, null));
    if (selecionado === id) setSelecionado(null);
  };
  return <div className="kitp-distribuir">
    <p className="kitp-instrucao">{modelo.instrucao ? modelo.instrucao : modelo.instrucao ?? (associar ? 'Toque numa tese e depois no nome que a completa.' : 'Toque numa ficha e depois na bandeja.')}</p>
    <ul className="kitp-fichas" aria-label="Fichas">
      {modelo.itens.map(item => {
        const destino = resposta[item.id] ?? null;
        const feito = destino != null;
        return <li key={item.id} className={'kitp-linha' + (feito ? ' is-feito' : '')}>
          <button type="button" className="kitp-ficha kitp-ficha--botao" aria-pressed={selecionado === item.id}
            onClick={() => setSelecionado(selecionado === item.id ? null : item.id)}>
            <Sigla letra={siglas.get(item.id)} /><span className="kitp-ficha-texto">{item.label}</span>
            {feito && <span className="kitp-ficha-destino"><span aria-hidden="true">↳ </span><span className="kitp-sr">colocada em </span>{rotuloDe.get(destino)}</span>}
          </button>
          {feito && <button type="button" className="kitp-botao kitp-desfazer" onClick={() => desfazer(item.id)}
            aria-label={'Devolver "' + item.label + '"'}>Desfazer</button>}
        </li>;
      })}
    </ul>
    <p className="kitp-instrucao" role="status">{faltam ? (faltam === 1 ? 'Falta 1 ficha.' : 'Faltam ' + faltam + ' fichas.') : 'Todas as fichas foram colocadas.'}</p>
    <div className={'kitp-destinos' + (associar ? ' kitp-destinos--pares' : '')} role="group" aria-label={modelo.rotuloDestinos ?? (associar ? 'Nomes' : 'Bandejas')}>
      {destinos.map(dst => {
        const dentro = modelo.itens.filter(item => resposta[item.id] === dst.value);
        const classe = 'kitp-botao kitp-destino-alvo' + (parceiro === dst.value ? ' is-parceiro' : '') + (associar && dentro.length ? ' is-feito' : '');
        return <button key={dst.value} type="button" className={classe} disabled={!selecionado} onClick={() => colocar(dst.value)}
          aria-label={dst.label + (dentro.length ? ', com ' + dentro.map(item => 'ficha ' + siglas.get(item.id)).join(', ') : ', sem ficha')}>
          <span className="kitp-destino-nome">{dst.label}</span>
          {dentro.length > 0 && <span className="kitp-destino-fichas" aria-hidden="true">{dentro.map(item => <Sigla key={item.id} letra={siglas.get(item.id)} />)}</span>}
        </button>;
      })}
    </div>
  </div>;
}

const CONTROLES = { simular: Simular, ordenar: Ordenar, comparar: Comparar, classificar: Distribuir, associar: Distribuir };

// ---------- Treinar ----------

function Treinar({ practice, bench }) {
  const modelo = practice.treino;
  const [resposta, setRespostaBruta] = React.useState(() => respostaInicial(modelo));
  const [resultado, setResultado] = React.useState(null);
  const [incompleto, setIncompleto] = React.useState(false);
  const setResposta = proxima => { setRespostaBruta(proxima); setResultado(null); setIncompleto(false); };
  const Controles = CONTROLES[modelo.mecanica];

  const verificar = () => {
    const avaliacao = corrigir(modelo, resposta);
    if (!avaliacao.complete) { setIncompleto(true); setResultado(null); return; }
    setResultado(avaliacao);
  };
  const recomecar = () => setResposta(respostaInicial(modelo));

  return <div className="kitp-bloco">
    <p className="kitp-caso">{modelo.caso}</p>
    <Bancada bench={bench} modelo={modelo} resposta={resposta} corrigido={Boolean(resultado)} rotulo="Bancada do treino" />
    <Controles modelo={modelo} resposta={resposta} setResposta={setResposta} />
    <div className="kitp-navegacao">
      <button type="button" className="kitp-botao kitp-botao--primario" onClick={verificar}>Verificar decisões</button>
      <button type="button" className="kitp-botao" onClick={recomecar}>Recomeçar o caso</button>
    </div>
    {incompleto && <p className="kitp-alerta" role="status">Tome todas as decisões antes de verificar.</p>}
    <div aria-live="polite">
      {resultado && <>
        <p className="kitp-placar"><strong>{resultado.correct} de {resultado.total}</strong> decisões corretas.</p>
        <ul className="kitp-resultados">{resultado.items.map(item => <Resultado key={item.id} item={item} />)}</ul>
      </>}
    </div>
  </div>;
}

// `className` permite a cada prática trazer a sua folha de estilo (figura condensada).
export default function NexoKitPractice({ practice, reference, etiqueta, bench, className }) {
  const [modo, setModo] = React.useState('explorar');
  return <section className={'kitp-practice' + (className ? ' ' + className : '')} aria-label={'Prática visual: ' + practice.title}>
    <header>
      <span className="kitp-etiqueta">{etiqueta}</span>
      <h3>{practice.title}</h3>
      {practice.objetivo && <p className="kitp-objetivo">{practice.objetivo}</p>}
      {reference && <p className="kitp-fonte">Fonte: {reference}</p>}
    </header>
    <div className="qb-seg" role="group" aria-label="Modo da prática">
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'explorar'} onClick={() => setModo('explorar')}>1. Explorar</button>
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'treinar'} onClick={() => setModo('treinar')}>2. Treinar e corrigir</button>
    </div>
    {modo === 'explorar'
      ? <Explorar key={practice.nodeId} practice={practice} bench={bench} />
      : <Treinar key={practice.nodeId} practice={practice} bench={bench} />}
  </section>;
}
