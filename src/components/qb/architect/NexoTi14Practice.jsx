import React from 'react';
import {
  acessoDoLink, arquivoAbreSemRede, arquivoOcupaEspaco, efeitoDaAcao,
  gradeDecisions, gradeOrder, LINK_PEOPLE,
} from '@/lib/nexo/ti14-practices';
import { ti14SharingBench } from '@/lib/nexo/anatomy/ti14-sharing-bench.mjs';
import '@/lib/nexo/anatomy/iso.css';
import '@/lib/nexo/anatomy/ti14-sharing-bench.css';
import './nexo-ti14-practice.css';

const ESCOPOS = ['especificas', 'organizacao', 'qualquer'];
const ROTULO_ESCOPO = { especificas: 'Pessoas específicas', organizacao: 'Pessoas da organização', qualquer: 'Qualquer pessoa com o link' };
const ROTULO_ETAPA = { local: 'Local', compativel: 'Compatibilidade', permissao: 'Permissão', abrir: 'Edição conjunta' };
const ROTULO_RECURSO = { historico: 'Histórico de versões', lixeira: 'Lixeira', limites: 'Limites da conta' };

// ---------- Instrumentos (SVG). O estado desenhado vem do mesmo modelo que corrige. ----------

// Bancada isométrica (kit Anatomy). Sem escolha, seletores sem detente e lâmpadas apagadas.
function BancadaAcesso({ escopo, permissao }) {
  const pessoas = escopo
    ? acessoDoLink({ escopo, permissao: permissao ?? 'ver' })
    : LINK_PEOPLE.map(pessoa => ({ id: pessoa.id, abre: false, edita: false }));
  const svg = ti14SharingBench({ escopo: escopo ?? null, permissao: permissao ?? null }, pessoas);
  return <div className="iso ti14-iso" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function renderInstrumento(practice, estado, respostas) {
  const e = estado ?? {};
  switch (practice.mecanica) {
    case 'acesso':
      return <BancadaAcesso escopo={respostas ? respostas.escopo : e.escopo} permissao={respostas ? respostas.permissao : e.permissao} />;
    case 'arquivos': {
      const arquivos = respostas
        ? practice.treino.decisoes.map(d => ({ id: d.id, nome: d.label, estado: respostas[d.id] }))
        : [{ id: 'relatorio', nome: 'Relatório', estado: e.estado }];
      return <BancadaArquivos arquivos={arquivos} rede={e.rede ?? respostas?.rede ?? false} />;
    }
    case 'sincronizacao': {
      const arquivos = respostas
        ? practice.treino.decisoes.map(d => ({ id: d.id, nome: d.label, acao: respostas[d.id] }))
        : [{ id: 'relatorio', nome: 'Relatório 2024', acao: e.acao ?? 'nada' }];
      return <BancadaSincronizacao arquivos={arquivos} />;
    }
    case 'associacao':
      return <BancadaRecursos escolhas={respostas ?? (e.recurso ? { exemplo: e.recurso } : {})} />;
    case 'ordem':
      return <BancadaOrdem ordem={['local', 'compativel', 'permissao', 'abrir']} ativas={e.etapa ?? 0} />;
    default:
      return null;
  }
}

// ---------- Treinar ----------

function Treinar({ practice }) {
  const treino = practice.treino;
  const ehOrdem = practice.mecanica === 'ordem';
  const [respostas, setRespostas] = React.useState({});
  const [ordem, setOrdem] = React.useState(treino.ordemInicial ?? []);
  const [rede, setRede] = React.useState(false);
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

  const verificar = () => {
    if (ehOrdem) { setResultado(gradeOrder(treino.etapas, treino.ordemCorreta, ordem)); return; }
    const avaliacao = gradeDecisions(treino.decisoes, respostas);
    if (!avaliacao.complete) { setIncompleto(true); setResultado(null); return; }
    setIncompleto(false);
    setResultado(avaliacao);
  };

  const recomecar = () => {
    setRespostas({});
    setOrdem(treino.ordemInicial ?? []);
    setResultado(null);
    setIncompleto(false);
  };

  const itensDeResultado = resultado ? resultado.items.map(item => ({
    ...item,
    chave: ehOrdem ? 'posicao-' + item.positionLabel : item.id,
    titulo: ehOrdem
      ? 'Posição ' + item.positionLabel
      : treino.decisoes.find(d => d.id === item.id)?.label,
  })) : [];

  return <div className="ti14-bloco">
    <p className="ti14-caso">{treino.caso}</p>
    <div className="ti14-instrumento" role="img" aria-label={'Instrumento do treino: ' + (ehOrdem ? 'ordem das etapas' : 'decisões do caso')}>
      {ehOrdem ? <BancadaOrdem ordem={ordem} ativas={0} /> : renderInstrumento(practice, null, practice.mecanica === 'arquivos' ? { ...respostas, rede } : respostas)}
    </div>

    {!ehOrdem && <div className="ti14-controles">
      {practice.mecanica === 'acesso' && <>
        <Opcoes legenda="Escopo do link" nome="escopo" opcoes={treino.decisoes[0].options}
          valor={respostas.escopo} onChange={v => definir('escopo', v)} />
        <Opcoes legenda="Nível de permissão" nome="permissao" opcoes={treino.decisoes[1].options}
          valor={respostas.permissao} onChange={v => definir('permissao', v)} />
      </>}
      {practice.mecanica === 'arquivos' && treino.decisoes.map(d => <Opcoes key={d.id}
        legenda={d.label} nome={'arq-' + d.id} opcoes={d.options}
        valor={respostas[d.id]} onChange={v => definir(d.id, v)} />)}
      {practice.mecanica === 'arquivos' && <label className="ti14-opcao ti14-rede">
        <input type="checkbox" checked={rede} onChange={e => setRede(e.target.checked)} />
        <span>Testar sem rede: mostra quais arquivos abririam</span>
      </label>}
      {practice.mecanica === 'sincronizacao' && treino.decisoes.map(d => <Opcoes key={d.id}
        legenda={d.label} nome={'sinc-' + d.id} opcoes={d.options}
        valor={respostas[d.id]} onChange={v => definir(d.id, v)} />)}
      {practice.mecanica === 'associacao' && treino.decisoes.map(d => <Opcoes key={d.id}
        legenda={d.label} nome={'assoc-' + d.id} opcoes={d.options}
        valor={respostas[d.id]} onChange={v => definir(d.id, v)} />)}
    </div>}

    {ehOrdem && <ol className="ti14-ordem" aria-label="Ordem das etapas">
      {ordem.map((id, indice) => {
        const etapa = treino.etapas.find(e => e.id === id);
        return <li key={id}>
          <span className="ti14-ordem-posicao">{indice + 1}</span>
          <span className="ti14-ordem-texto">{etapa?.label}</span>
          <button type="button" className="ti14-botao" onClick={() => mover(indice, -1)} disabled={indice === 0} aria-label={'Mover "' + etapa?.label + '" para cima'}>↑</button>
          <button type="button" className="ti14-botao" onClick={() => mover(indice, 1)} disabled={indice === ordem.length - 1} aria-label={'Mover "' + etapa?.label + '" para baixo'}>↓</button>
        </li>;
      })}
    </ol>}

    <div className="ti14-navegacao">
      <button type="button" className="ti14-botao ti14-botao--primario" onClick={verificar}>Verificar decisões</button>
      <button type="button" className="ti14-botao" onClick={recomecar}>Recomeçar o caso</button>
    </div>
    {incompleto && <p className="ti14-alerta" role="status">Responda todas as decisões antes de verificar.</p>}

    <div aria-live="polite">
      {resultado && <>
        <p className="ti14-placar"><strong>{resultado.correct} de {resultado.total}</strong> decisões corretas.</p>
        <ul className="ti14-resultados">
          {itensDeResultado.map(item => <Resultado key={item.chave} item={item} />)}
        </ul>
        {practice.mecanica === 'acesso' && <p className="ti14-consequencia">{treino.consequencia}</p>}
      </>}
    </div>
  </div>;
}

// ---------- Prática ----------

export default function NexoTi14Practice({ practice, reference }) {
  const [modo, setModo] = React.useState('explorar');
  return <section className="ti14-practice" aria-label={'Prática visual: ' + practice.title}>
    <header className="ti14-cabecalho">
      <span className="ti14-etiqueta">TI 1.4 · OneDrive</span>
      <h3>{practice.title}</h3>
      {reference && <p className="ti14-fonte">Fonte: {reference}</p>}
    </header>
    <div className="qb-seg ti14-modos" role="group" aria-label="Modo da prática">
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'explorar'} onClick={() => setModo('explorar')}>1. Explorar</button>
      <button type="button" className="qb-seg__opt" aria-pressed={modo === 'treinar'} onClick={() => setModo('treinar')}>2. Treinar e corrigir</button>
    </div>
    {modo === 'explorar' ? <Explorar key={practice.nodeId} practice={practice} /> : <Treinar key={practice.nodeId} practice={practice} />}
  </section>;
}
