import React from 'react';
import {
  acessoDoLink, arquivoAbreSemRede, arquivoOcupaEspaco, efeitoDaAcao,
  gradeDecisions, gradeOrder, LINK_PEOPLE,
} from '@/lib/nexo/ti14-practices';
import './nexo-ti14-practice.css';

const ESCOPOS = ['especificas', 'organizacao', 'qualquer'];
const ROTULO_ESCOPO = { especificas: 'Pessoas específicas', organizacao: 'Pessoas da organização', qualquer: 'Qualquer pessoa com o link' };
const ROTULO_ETAPA = { local: 'Local', compativel: 'Compatibilidade', permissao: 'Permissão', abrir: 'Edição conjunta' };
const ROTULO_RECURSO = { historico: 'Histórico de versões', lixeira: 'Lixeira', limites: 'Limites da conta' };

// ---------- Instrumentos (SVG). O estado desenhado vem do mesmo modelo que corrige. ----------

function Lamp({ x, y, on, label }) {
  return <g>
    <circle cx={x} cy={y} r="6" fill={on ? 'var(--qb-patina)' : 'var(--qb-navy-deep)'} stroke="var(--qb-steel-blue)" strokeWidth="2" />
    <text x={x + 13} y={y + 4} className="ti14-svg-text">{label}</text>
  </g>;
}

function Knob({ cx, cy, index }) {
  const angulos = [-60, 0, 60];
  const ang = angulos[Math.max(0, index)] ?? -60;
  const rad = (ang - 90) * Math.PI / 180;
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = i * 15 * Math.PI / 180;
    return <line key={i} x1={cx + 30 * Math.cos(a)} y1={cy + 30 * Math.sin(a)} x2={cx + 34 * Math.cos(a)} y2={cy + 34 * Math.sin(a)} stroke="var(--qb-steel-blue)" strokeWidth="1.5" />;
  });
  return <g>
    {ticks}
    <circle cx={cx} cy={cy} r="27" fill="var(--qb-navy-raised)" stroke="var(--qb-steel-blue)" strokeWidth="2" />
    <line x1={cx} y1={cy} x2={cx + 20 * Math.cos(rad)} y2={cy + 20 * Math.sin(rad)} stroke="var(--qb-gold)" strokeWidth="4" strokeLinecap="round" />
    {[-60, 0, 60].map((d, i) => <text key={d} x={cx + 46 * Math.cos((d - 90) * Math.PI / 180)} y={cy + 46 * Math.sin((d - 90) * Math.PI / 180) + 4} className="ti14-svg-small" textAnchor="middle">{i + 1}</text>)}
  </g>;
}

function BancadaAcesso({ escopo, permissao }) {
  const pessoas = escopo ? acessoDoLink({ escopo, permissao: permissao ?? 'ver' }) : [];
  const indice = escopo ? ESCOPOS.indexOf(escopo) : -1;
  return <svg viewBox="0 0 520 250" aria-hidden="true" focusable="false" className="ti14-svg">
    <rect x="6" y="6" width="508" height="238" rx="10" fill="var(--qb-navy-deep)" stroke="var(--qb-steel-blue)" />
    <text x="24" y="30" className="ti14-svg-title">ESCOPO</text>
    <Knob cx={92} cy={118} index={indice} />
    <text x="92" y="182" textAnchor="middle" className="ti14-svg-small">{escopo ? ROTULO_ESCOPO[escopo] : 'sem escolha'}</text>
    <text x="266" y="30" className="ti14-svg-title">PERMISSÃO</text>
    <rect x="236" y="60" width="60" height="110" rx="8" fill="var(--qb-navy-raised)" stroke="var(--qb-steel-blue)" strokeWidth="2" />
    <rect x="248" y={permissao === 'editar' ? 72 : 118} width="36" height="42" rx="5" fill="var(--qb-gold)" />
    <text x="266" y="186" textAnchor="middle" className="ti14-svg-small">{permissao === 'editar' ? 'Editar' : permissao === 'ver' ? 'Visualizar' : 'sem escolha'}</text>
    <text x="330" y="30" className="ti14-svg-title">QUEM ACESSA</text>
    {LINK_PEOPLE.map((pessoa, i) => {
      const linha = pessoas.find(p => p.id === pessoa.id);
      const y = 52 + i * 38;
      return <g key={pessoa.id}>
        <text x="330" y={y + 4} className="ti14-svg-text">{pessoa.nome}</text>
        <Lamp x={330} y={y + 16} on={Boolean(linha?.abre)} label={linha?.abre ? 'abre' : 'não abre'} />
        <Lamp x={420} y={y + 16} on={Boolean(linha?.edita)} label={linha?.edita ? 'edita' : 'não edita'} />
      </g>;
    })}
  </svg>;
}

function BancadaArquivos({ arquivos, rede }) {
  return <svg viewBox="0 0 520 250" aria-hidden="true" focusable="false" className="ti14-svg">
    <rect x="6" y="6" width="508" height="238" rx="10" fill="var(--qb-navy-deep)" stroke="var(--qb-steel-blue)" />
    <text x="24" y="30" className="ti14-svg-title">REDE</text>
    <rect x="24" y="40" width="70" height="30" rx="15" fill={rede ? 'var(--qb-patina)' : 'var(--qb-navy-raised)'} stroke="var(--qb-steel-blue)" />
    <text x="59" y="60" textAnchor="middle" className="ti14-svg-small" fill={rede ? 'var(--qb-navy-deep)' : undefined}>{rede ? 'ligada' : 'desligada'}</text>
    {arquivos.map((arq, i) => {
      const y = 92 + i * 50;
      return <g key={arq.id}>
        <rect x="130" y={y} width="370" height="40" rx="6" fill="var(--qb-navy-raised)" stroke="var(--qb-steel-blue)" strokeWidth="2" />
        <rect x="290" y={y + 12} width="60" height="16" rx="3" fill="var(--qb-steel-blue)" />
        <text x="142" y={y + 25} className="ti14-svg-text">{arq.nome}</text>
        <Lamp x={356} y={y + 20} on={arquivoAbreSemRede(arq.estado) || rede} label={arquivoAbreSemRede(arq.estado) || rede ? 'abre' : 'não abre'} />
        <Lamp x={440} y={y + 20} on={arquivoOcupaEspaco(arq.estado)} label={arquivoOcupaEspaco(arq.estado) ? 'ocupa' : 'nuvem'} />
      </g>;
    })}
  </svg>;
}

function BancadaSincronizacao({ arquivos }) {
  return <svg viewBox="0 0 520 250" aria-hidden="true" focusable="false" className="ti14-svg">
    <rect x="6" y="6" width="508" height="238" rx="10" fill="var(--qb-navy-deep)" stroke="var(--qb-steel-blue)" />
    <text x="60" y="30" className="ti14-svg-title">COMPUTADOR</text>
    <text x="350" y="30" className="ti14-svg-title">ONEDRIVE</text>
    <line x1="200" y1="28" x2="330" y2="28" stroke="var(--qb-steel-blue)" strokeWidth="3" strokeDasharray="6 4" />
    {arquivos.map((arq, i) => {
      const efeito = arq.acao ? efeitoDaAcao(arq.acao) : { local: true, nuvem: true };
      const y = 60 + i * 84;
      return <g key={arq.id}>
        <rect x="30" y={y} width="170" height="60" rx="6" fill={efeito.local ? 'var(--qb-navy-raised)' : 'none'} stroke="var(--qb-steel-blue)" strokeWidth="2" strokeDasharray={efeito.local ? undefined : '5 4'} />
        <text x="44" y={y + 26} className="ti14-svg-text">{arq.nome}</text>
        <text x="44" y={y + 44} className="ti14-svg-small">{efeito.local ? 'no computador' : 'fora do computador'}</text>
        <line x1="200" y1={y + 30} x2="320" y2={y + 30} stroke="var(--qb-steel-blue)" strokeWidth="2" />
        <rect x="320" y={y} width="170" height="60" rx="6" fill={efeito.nuvem ? 'var(--qb-navy-raised)' : 'none'} stroke="var(--qb-steel-blue)" strokeWidth="2" strokeDasharray={efeito.nuvem ? undefined : '5 4'} />
        <text x="334" y={y + 26} className="ti14-svg-text">{arq.nome}</text>
        <text x="334" y={y + 44} className="ti14-svg-small">{efeito.nuvem ? 'na nuvem' : 'excluído na nuvem'}</text>
      </g>;
    })}
  </svg>;
}

function BancadaRecursos({ escolhas }) {
  const bins = ['historico', 'lixeira', 'limites'];
  return <svg viewBox="0 0 520 250" aria-hidden="true" focusable="false" className="ti14-svg">
    <rect x="6" y="6" width="508" height="238" rx="10" fill="var(--qb-navy-deep)" stroke="var(--qb-steel-blue)" />
    {bins.map((bin, i) => {
      const x = 30 + i * 165;
      const dentro = Object.entries(escolhas).filter(([, valor]) => valor === bin).map(([situacao]) => situacao);
      return <g key={bin}>
        <path d={`M${x} 60 h140 l-12 150 h-116 Z`} fill="var(--qb-navy-raised)" stroke="var(--qb-steel-blue)" strokeWidth="2" />
        <text x={x + 70} y="48" textAnchor="middle" className="ti14-svg-text">{ROTULO_RECURSO[bin]}</text>
        {dentro.map((situacao, k) => <g key={situacao}>
          <rect x={x + 26} y={96 + k * 40} width="88" height="30" rx="4" fill="var(--qb-gold)" />
          <text x={x + 70} y={116 + k * 40} textAnchor="middle" className="ti14-svg-small" fill="var(--qb-navy-deep)">{situacao.replace('situacao', 'Caso ').replace('exemplo', 'Exemplo')}</text>
        </g>)}
      </g>;
    })}
  </svg>;
}

function BancadaOrdem({ ordem, ativas = ordem.length }) {
  return <svg viewBox="0 0 520 250" aria-hidden="true" focusable="false" className="ti14-svg">
    <rect x="6" y="6" width="508" height="238" rx="10" fill="var(--qb-navy-deep)" stroke="var(--qb-steel-blue)" />
    <rect x="30" y="110" width="460" height="22" rx="11" fill="var(--qb-navy-raised)" stroke="var(--qb-steel-blue)" strokeWidth="2" />
    {ordem.map((id, i) => {
      const x = 56 + i * 112;
      const acesa = i < ativas;
      return <g key={id + i}>
        <rect x={x} y="60" width="92" height="46" rx="6" fill={acesa ? 'var(--qb-gold)' : 'var(--qb-navy-raised)'} stroke="var(--qb-steel-blue)" strokeWidth="2" />
        <text x={x + 46} y="88" textAnchor="middle" className="ti14-svg-small" fill={acesa ? 'var(--qb-navy-deep)' : undefined}>{ROTULO_ETAPA[id] ?? id}</text>
        <text x={x + 46} y="150" textAnchor="middle" className="ti14-svg-small">Posição {i + 1}</text>
      </g>;
    })}
  </svg>;
}

// ---------- Blocos de interface ----------

function Opcoes({ legenda, nome, opcoes, valor, onChange, disabled }) {
  return <fieldset className="ti14-opcoes" disabled={disabled}>
    <legend>{legenda}</legend>
    {opcoes.map(opcao => <label key={opcao.value} className="ti14-opcao">
      <input type="radio" name={nome} value={opcao.value} checked={valor === opcao.value}
        onChange={() => onChange(opcao.value)} />
      <span>{opcao.label}</span>
    </label>)}
  </fieldset>;
}

function Resultado({ item }) {
  return <li className={'ti14-item ' + (item.ok ? 'is-ok' : 'is-erro')}>
    <p className="ti14-item-titulo">
      <span className="ti14-icone" aria-hidden="true">{item.ok ? '✓' : '✕'}</span>
      <strong>{item.ok ? 'Correto' : 'Errado'}</strong> · {item.titulo}
    </p>
    <p>{item.chosenLabel ? <>Sua decisão: <strong>{item.chosenLabel}</strong>. </> : <>Sem decisão. </>}{item.chosenWhy ?? ''}</p>
    {!item.ok && <p className="ti14-gabarito">Gabarito: <strong>{item.expectedLabel}</strong>. {item.expectedWhy}</p>}
  </li>;
}

// ---------- Explorar ----------

function Explorar({ practice }) {
  const passos = practice.exemplo.passos;
  const [indice, setIndice] = React.useState(0);
  const passo = passos[indice];
  const ultimo = indice === passos.length - 1;
  return <div className="ti14-bloco">
    <p className="ti14-caso">{practice.exemplo.caso}</p>
    <div className="qb-seg ti14-passos" role="group" aria-label="Passos do exemplo">
      {passos.map((item, n) => <button key={item.titulo} type="button" className="qb-seg__opt"
        aria-pressed={n === indice} onClick={() => setIndice(n)}>{n + 1}. {item.titulo}</button>)}
    </div>
    <div className="ti14-instrumento" role="img" aria-label={'Instrumento no passo ' + (indice + 1) + ': ' + passo.efeito}>
      {renderInstrumento(practice, passo.estado, null)}
    </div>
    <dl className="ti14-leitura" aria-live="polite">
      <div><dt>Ação</dt><dd>{passo.acao}</dd></div>
      <div><dt>Efeito visível</dt><dd>{passo.efeito}</dd></div>
      <div><dt>Por que acontece</dt><dd>{passo.porque}</dd></div>
    </dl>
    <div className="ti14-navegacao">
      <button type="button" className="ti14-botao" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>Passo anterior</button>
      <button type="button" className="ti14-botao ti14-botao--primario" onClick={() => setIndice(indice + 1)} disabled={ultimo}>Próximo passo</button>
    </div>
    {ultimo && <p className="ti14-resumo"><strong>Resumo:</strong> {practice.exemplo.resumo}</p>}
  </div>;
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
