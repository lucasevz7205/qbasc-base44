import React, { useState } from 'react';
const normalize = text => text.trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
export default function NexoDaPoderesPractice({ practice:p }) {
  const [answer,setAnswer]=useState({});
  const [checked,check]=useState(false);
  const fields=p.treino.campos;
  const correct=(field,i)=>normalize(answer[i] || '')===normalize(field.trecho);
  return <section aria-label={p.title}><h3>{p.title}</h3><details><summary>Examinar o exemplo resolvido</summary><p>{p.exemplo.caso}</p><p>Ao destacar <mark>{p.exemplo.trecho}</mark>, você identifica a passagem decisiva. {p.exemplo.resumo}</p></details><h4>Analise outro processo</h4><p>{p.treino.caso}</p><p>Transcreva do processo o trecho que comprova cada achado. O confronto permite verificar a fundamentação do parecer.</p>{fields.map((f,i)=><p key={f.label}><label>{f.label}<input value={answer[i] || ''} onChange={e=>{check(false);setAnswer({...answer,[i]:e.target.value})}} /></label>{checked && <span>{correct(f,i)?'Correto.':'Confira o trecho: '+f.trecho}</span>}</p>)}<button type="button" onClick={()=>check(true)}>Conferir parecer</button> <button type="button" onClick={()=>{setAnswer({});check(false)}}>Recomeçar</button>{checked && <p role="status">{fields.filter(correct).length} de {fields.length}. {p.treino.feedback}</p>}<small>{p.source}</small></section>;
}
