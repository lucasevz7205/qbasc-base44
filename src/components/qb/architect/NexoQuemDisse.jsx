// Quem disse o quê · Ciência Política (pedido do Lucas, 08/12/2026).
// Prática transversal de CP no motor de encaixe do NEXO. Conteúdo: cartões dos kits de CP (ver cp-quem-disse.js).
import React from 'react';
import NexoAssociationPuzzle from './NexoAssociationPuzzle';
import NexoModePicker from './NexoModePicker';
import {buildQuemDisse} from '@/lib/nexo/cp-quem-disse';

const storeKey=accountId=>'qbasc:cp-quem-disse:'+(accountId||'local');
function readDone(accountId){
  try{return JSON.parse(window.localStorage.getItem(storeKey(accountId))||'{}')||{};}catch{return {};}
}
const fmtDay=iso=>iso.slice(0,10).split('-').reverse().join('/');

export default function NexoQuemDisse({accountId}){
  const {rounds,skipped}=React.useMemo(()=>buildQuemDisse(),[]);
  const [index,setIndex]=React.useState(0);
  const [mode,setMode]=React.useState('train');
  const [feedback,setFeedback]=React.useState(null);
  const [done,setDone]=React.useState(()=>readDone(accountId));
  const round=rounds[index];
  if(!round)return <p role="status">Prática indisponível: os cartões de CP citados não foram encontrados.</p>;
  const complete=()=>{
    const next={...readDone(accountId),[round.id]:new Date().toISOString()};
    try{window.localStorage.setItem(storeKey(accountId),JSON.stringify(next));}catch{/* armazenamento indisponível */}
    setDone(next);
  };
  const choose=i=>{if(i!==index){setIndex(i);setFeedback(null);}};
  return <section className="nexo-exp nexo-quem-disse" aria-label="Quem disse o quê · Ciência Política">
    <header className="nexo-pilot-heading">
      <h2>Quem disse o quê · Ciência Política</h2>
      <p>{rounds.length} rodadas de tese → autor, com autores de contraste lado a lado. Cada tese reescreve um cartão dos kits de CP.</p>
    </header>
    <div className="qb-seg" role="group" aria-label="Rodada" style={{flexWrap:'wrap'}}>
      {rounds.map((r,i)=><button key={r.id} type="button" className="qb-seg__opt" aria-pressed={i===index}
        title={done[r.id]?'Feita em '+fmtDay(done[r.id]):undefined} onClick={()=>choose(i)}>
        {done[r.id]?'✓ ':''}{i+1} · {r.titulo}</button>)}
    </div>
    <NexoModePicker value={mode} onChange={v=>{setMode(v);setFeedback(null);}} />
    {mode==='explore'||done[round.id]
      ? <p className="nexo-explain"><strong>Contraste:</strong> {round.contraste}</p>
      : <p className="nexo-explain">O contraste entre os autores aparece quando você fecha a rodada.</p>}
    <div className="nexo-instrument" data-nexo-live-graph>
      <div className="nexo-instrument-head"><span>{round.titulo.toUpperCase()}</span><span>TESE → AUTOR</span></div>
      <NexoAssociationPuzzle key={round.puzzle.id+':'+mode} puzzle={round.puzzle} mode={mode} shuffle
        onFeedback={check=>{
          if(mode!=='train'||!check){setFeedback(null);return;}
          const piece=round.puzzle.pieces.find(p=>p.id===check.expected);
          setFeedback({correct:check.correct,text:check.explanation,expected:piece?.label});
        }}
        onPracticeComplete={complete} />
    </div>
    {feedback&&<p role="status" className="nexo-explain">{feedback.correct?'Encaixe correto. ':'Reveja: a tese é de '+feedback.expected+'. '}{feedback.text}</p>}
    <details className="nexo-explain">
      <summary>Cartões citados nesta rodada ({round.refs.length})</summary>
      <ul>{round.refs.map(ref=><li key={ref.id}><strong>{ref.id}</strong> ({ref.topic.toUpperCase()}{ref.fonte?' · '+ref.fonte:''}): {ref.pergunta} → {(ref.resposta||[]).join('; ')}</li>)}</ul>
    </details>
    {done[round.id]&&<p className="nexo-explain">Rodada feita em {fmtDay(done[round.id])}. Para revisão espaçada, refaça daqui a 7 dias.</p>}
    {skipped.length>0&&<p className="nexo-explain">Rodadas fora do ar por falta de cartão no kit: {skipped.join(', ')}.</p>}
  </section>;
}
