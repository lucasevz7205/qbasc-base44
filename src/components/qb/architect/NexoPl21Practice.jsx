import React from 'react';
import * as comissao from '@/lib/nexo/pl21-comissoes-practice';
import * as plenario from '@/lib/nexo/pl21-plenario-practice';
import { descricaoDaSala, pl21ComissaoFigura } from '@/lib/nexo/anatomy/pl21-comissao-figura.mjs';
import { descricaoDoPlenario, pl21PlenarioFigura } from '@/lib/nexo/anatomy/pl21-plenario-figura.mjs';
import './nexo-pl21-practice.css';

// Práticas visuais do PL 2.1 (RICD): Comissões (arts. 25 a 64) e Plenário (arts. 95 a 200). O aluno
// regula os instrumentos da cena (presenças, assinaturas, prazos em sessões, minutos) com − / + ou
// digitando o número. Não há alternativas nem arraste. A figura e a correção leem o mesmo estado
// (estadoDaSala ou estadoDoPlenario). Nada é gravado.

const rotulosDe = instrumentos => Object.fromEntries(Object.entries(instrumentos).map(([id, instrumento]) => [id, instrumento.label]));
// Uma bancada por cena: o modelo que corrige, a figura que o desenha e os textos da cena.
const BANCADAS = {
  comissao: {
    ...comissao, estado: comissao.estadoDaSala, figura: pl21ComissaoFigura, descricao: descricaoDaSala, rotulos: rotulosDe(comissao.INSTRUMENTOS),
    etiqueta: 'PL 2.1 · Comissões da Câmara', nome: 'Sala da Comissão', onde: 'na sala', grupo: 'Instrumentos da sala',
    ficha: caso => [caso.membros + ' membros', 'Regime: ' + comissao.REGIMES[caso.regime].label],
  },
  plenario: {
    ...plenario, estado: plenario.estadoDoPlenario, figura: pl21PlenarioFigura, descricao: descricaoDoPlenario, rotulos: rotulosDe(plenario.INSTRUMENTOS),
    etiqueta: 'PL 2.1 · Proposições e Plenário', nome: 'Plenário da Câmara', onde: 'no Plenário', grupo: 'Instrumentos do Plenário',
    ficha: caso => [caso.deputados + ' Deputados', 'Regime: ' + plenario.REGIMES[caso.regime].label],
  },
};
const bancadaDa = practice => BANCADAS[practice.cena] ?? BANCADAS.comissao;

function Sala({ bancada, caso, resposta, corrigido, rotulo }) {
  const estado = React.useMemo(() => bancada.estado(caso, resposta, { corrigido }), [bancada, caso, resposta, corrigido]);
  // SVG de função pura do próprio app; os textos são fixos ou numéricos.
  return <div className="pl21-sala">
    <div dangerouslySetInnerHTML={{ __html: bancada.figura(estado, { titulo: rotulo }) }} />
    <p className="pl21-sr" aria-live="polite">{bancada.descricao(estado, bancada.rotulos)}</p>
  </div>;
}

function Ficha({ bancada, caso }) {
  return <p className="pl21-ficha-caso">{bancada.ficha(caso).map(dado => <span key={dado}>{dado}</span>)}</p>;
}

// ---------- Explorar: exemplo resolvido, passo a passo ----------

function Explorar({ practice, bancada }) {
  const { caso, passos, resumo } = practice.exemplo;
  const [indice, setIndice] = React.useState(0);
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;
  return <div className="pl21-bloco">
    <Sala bancada={bancada} caso={caso} resposta={passo.resposta} corrigido rotulo={bancada.nome + ' no passo ' + (indice + 1)} />
    <p className="pl21-instrucao">Exemplo resolvido: avance um passo por vez e veja o que muda {bancada.onde}.</p>
    <div className="qb-seg pl21-passos" role="group" aria-label="Passos do exemplo">
      {passos.map((p, n) => <button key={p.titulo} type="button" className="qb-seg__opt" aria-pressed={n === indice} onClick={() => setIndice(n)}>{n + 1}. {p.titulo}</button>)}
    </div>
    <dl className="pl21-leitura" aria-live="polite">
      <div><dt>Situação</dt><dd>{caso.texto}</dd></div>
      <div><dt>Ação</dt><dd>{passo.acao}</dd></div>
      <div><dt>Efeito visível</dt><dd>{passo.efeito}</dd></div>
      <div><dt>Por que acontece</dt><dd>{passo.porque}</dd></div>
    </dl>
    <div className="pl21-navegacao">
      <button type="button" className="pl21-botao" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>Passo anterior</button>
      <button type="button" className="pl21-botao pl21-botao--primario" onClick={() => setIndice(indice + 1)} disabled={ultimo}>Próximo passo</button>
    </div>
    {ultimo && <p className="pl21-resumo"><strong>Resumo:</strong> {resumo}</p>}
  </div>;
}

// ---------- Treinar: caso inédito, quantidades ajustadas pelo aluno ----------

function Regulador({ bancada, caso, id, valor, onChange }) {
  const instrumento = bancada.INSTRUMENTOS[id];
  const max = instrumento.max(caso);
  const campo = 'pl21-' + caso.id + '-' + id;
  return <div className="pl21-regulador">
    <label htmlFor={campo}>{instrumento.label}</label>
    <div className="pl21-regulador-linha">
      <button type="button" className="pl21-botao pl21-passo" onClick={() => onChange(id, (valor ?? 1) - 1)} disabled={valor === 0}
        aria-label={'Diminuir ' + instrumento.label}>−</button>
      <input id={campo} type="number" inputMode="numeric" min={0} max={max} step={1} placeholder="–"
        value={valor ?? ''} onChange={event => onChange(id, event.target.value)} aria-describedby={campo + '-u'} />
      <button type="button" className="pl21-botao pl21-passo" onClick={() => onChange(id, (valor ?? -1) + 1)} disabled={valor === max}
        aria-label={'Aumentar ' + instrumento.label}>+</button>
      <span id={campo + '-u'} className="pl21-unidade">{instrumento.unidade}</span>
    </div>
  </div>;
}

function Resultado({ item }) {
  return <li className={'pl21-item ' + (item.ok ? 'is-ok' : 'is-erro')}>
    <p className="pl21-item-titulo">
      <span className="pl21-icone" aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
      <strong>{item.ok ? 'Correto' : 'Errado'}</strong> · {item.titulo}
    </p>
    <p>Sua decisão: <strong>{item.chosenLabel}</strong>.{item.ok ? ' ' + item.expectedWhy : ''}</p>
    {!item.ok && <>
      <p><strong>Consequência:</strong> {item.consequencia}</p>
      <p className="pl21-gabarito">Gabarito: <strong>{item.expectedLabel}</strong>. {item.expectedWhy}</p>
    </>}
    <p className="pl21-fonte">{item.fonte}</p>
  </li>;
}

function Treinar({ practice, bancada }) {
  const { ajustar, corrigir, respostaInicial } = bancada;
  const [numero, setNumero] = React.useState(0);
  const caso = practice.casos[numero % practice.casos.length];
  const [resposta, setRespostaBruta] = React.useState(respostaInicial);
  const [resultado, setResultado] = React.useState(null);
  const [incompleto, setIncompleto] = React.useState(false);
  const limpar = () => { setRespostaBruta(respostaInicial()); setResultado(null); setIncompleto(false); };
  const mudar = (id, valor) => { setRespostaBruta(ajustar(caso, resposta, id, valor)); setResultado(null); setIncompleto(false); };
  const verificar = () => {
    const avaliacao = corrigir(caso, resposta);
    if (!avaliacao.complete) { setIncompleto(true); setResultado(null); return; }
    setResultado(avaliacao);
  };
  return <div className="pl21-bloco">
    <Sala bancada={bancada} caso={caso} resposta={resposta} corrigido={Boolean(resultado)} rotulo={bancada.nome + ' do treino'} />
    <p className="pl21-caso">{caso.texto}</p>
    <Ficha bancada={bancada} caso={caso} />
    <div className="pl21-reguladores" role="group" aria-label={bancada.grupo}>
      {caso.controles.map(id => <Regulador key={caso.id + id} bancada={bancada} caso={caso} id={id} valor={resposta[id] ?? null} onChange={mudar} />)}
    </div>
    <div className="pl21-navegacao">
      <button type="button" className="pl21-botao pl21-botao--primario" onClick={verificar}>Verificar decisões</button>
      <button type="button" className="pl21-botao" onClick={limpar}>Recomeçar o caso</button>
      <button type="button" className="pl21-botao" onClick={() => { setNumero(numero + 1); limpar(); }}>Outro caso</button>
    </div>
    {incompleto && <p className="pl21-alerta" role="status">Ajuste todos os instrumentos antes de verificar.</p>}
    <div aria-live="polite">
      {resultado && <>
        <p className="pl21-placar"><strong>{resultado.correct} de {resultado.total}</strong> decisões corretas.</p>
        <ul className="pl21-resultados">{resultado.items.map(item => <Resultado key={item.id} item={item} />)}</ul>
      </>}
    </div>
  </div>;
}

export default function NexoPl21Practice({ practice, reference }) {
  const [modo, setModo] = React.useState('explorar');
  const bancada = bancadaDa(practice);
  return <section className="pl21-practice" aria-label={'Prática visual: ' + practice.title}>
    <header>
      <span className="pl21-etiqueta">{bancada.etiqueta}</span>
      <h3>{practice.title}</h3>
      <p className="pl21-objetivo">{practice.objetivo}</p>
      {reference && <p className="pl21-fonte">Fonte: {reference}</p>}
    </header>
    <div className="qb-seg" role="group" aria-label="Modo da prática">
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'explorar'} onClick={() => setModo('explorar')}>1. Explorar</button>
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'treinar'} onClick={() => setModo('treinar')}>2. Treinar e corrigir</button>
    </div>
    {modo === 'explorar' ? <Explorar practice={practice} bancada={bancada} /> : <Treinar practice={practice} bancada={bancada} />}
  </section>;
}
