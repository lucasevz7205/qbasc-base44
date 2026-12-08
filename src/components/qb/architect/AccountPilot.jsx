import { recommendDc82Procedure } from '@/lib/nexo/dc82-procedures';
import { topicOrientation } from '@/lib/nexo/topic-orientation';
import React from 'react';
import rfKit from '@/data/kits/rf/rf-1/mapa.json';
import {sampleSignal,signal} from '@/lib/nexo/experiments';
import NexoVisualTraining from './NexoVisualTraining';
import {scopedVisualModels} from '@/lib/nexo/visual-catalog';
import NexoAsrArchitecture from './NexoAsrArchitecture';
import {getAsrBoard} from '@/lib/nexo/functional-architecture';
import {getEffectiveSources} from '@/lib/nexo/generation-sources';
import {useRealStudy} from '@/lib/qb-real-data';
import asrKit from '@/data/kits/rf/rf-1-1/mapa.json';
import cp7Kit from '@/data/kits/cp/cp-7/mapa.json';
import ti53Kit from '@/data/kits/ti/ti-5-3/mapa.json';
import {kitVisualSources} from '@/lib/nexo/kit-visuals';
import NexoKitPuzzle from './NexoKitPuzzle';
import NexoQuemDisse from './NexoQuemDisse';
import cp8Kit from '@/data/kits/cp/cp-8/mapa.json';
import lg32Kit from '@/data/kits/lg/lg-3-2/mapa.json';
import { PILOT_BINDINGS } from '@/lib/nexo/controlled-pilot';
import { PILOT_BOARDS } from '@/lib/nexo/pilot-lessons';
import { LG32_PRACTICES } from '@/lib/nexo/lg32-practices';
import NexoPilotReadingBoard from './NexoPilotReadingBoard';
import { recommendPilotTask } from '@/lib/nexo/pilot-recommendation';
import { useQBStudy } from '@/lib/QBStudyContext';
import { lp2BoardNode } from '@/lib/nexo/lp-2-revision';
import { DIRECT_PROCUREMENT_TOPIC, LP2_TOPIC } from '@/lib/nexo/visual-revision-topics';
import { recommendCuratedRevision, revisionTaskId } from '@/lib/nexo/revision-activities';
import { recommendRf13Visual, rf13VisualTopic } from '@/lib/nexo/rf13-visual-companion';
import { rfAsrBoardNode } from '@/lib/nexo/rf-asr-topics';
import { verifiedTopicAssembly } from '@/lib/nexo/topic-assemblies';
import { nexoPostBenchTargets } from '@/lib/nexo/post-bench-targets';
import NexoControlledPilot from './NexoControlledPilot';
import './nexo-experiments.css';
const fmt=(v,d=0)=>v.toLocaleString('pt-BR',{maximumFractionDigits:d});
const X=t=>48+584*t, Y=y=>120-82*y;
function WaveGrid(){return <g aria-hidden="true">
  {Array.from({length:9},(_,i)=><line key={'x'+i} x1={X(i/8)} y1="32" x2={X(i/8)} y2="208" stroke="var(--qb-steel-blue)" strokeOpacity=".4"/>)}
  {[-1,-.5,0,.5,1].map(y=><g key={y}><line x1="48" y1={Y(y)} x2="632" y2={Y(y)} stroke="var(--qb-steel-blue)" strokeOpacity={y===0?.9:.4}/><text x="36" y={Y(y)+4} textAnchor="end" fill="var(--qb-ivory-muted)" fontSize="13">{fmt(y,1)}</text></g>)}
  {[0,.25,.5,.75,1].map(t=><text key={t} x={X(t)} y="229" textAnchor="middle" fill="var(--qb-ivory-muted)" fontSize="13">{fmt(t,2)}</text>)}
  <text x="340" y="249" fill="var(--qb-ivory-muted)" textAnchor="middle" fontSize="13">Tempo (ms)</text>
</g>;}
function wave(f){return Array.from({length:301},(_,i)=>[X(i/300),Y(signal(f,i/300))].map(v=>v.toFixed(2)).join(',')).join(' ');}
function arrowKeys(event){
  const k=event.key;if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(k))return;
  const opts=[...event.currentTarget.querySelectorAll('button')],i=opts.indexOf(document.activeElement);if(i<0)return;
  event.preventDefault();opts[(i+(k==='ArrowRight'||k==='ArrowDown'?1:opts.length-1))%opts.length].focus();
}
function Choice({label,values,value,onChange,format=v=>v}){return <div className="nexo-control"><span>{label}</span><div className="qb-seg" role="group" aria-label={label} onKeyDown={arrowKeys}>{values.map(v=><button type="button" key={v} className="qb-seg__opt" aria-pressed={value===v} onClick={()=>onChange(v)}>{format(v)}</button>)}</div></div>;}
function Sampling({onPredictionMode,onPracticeComplete,guided}){
  const [localFrequency,setFrequency]=React.useState(5000),[localRate,setRate]=React.useState(8000);
  const {frequency,rate}=guided?.parameters||{frequency:localFrequency,rate:localRate};
  const data=sampleSignal(frequency,rate);
  return <NexoVisualTraining kind="sampling" guided={guided} onPracticeComplete={onPracticeComplete} parameters={{frequency,rate}} onPredictionMode={onPredictionMode}>{({reveal})=><>
    <div className="nexo-controls"><Choice label="Frequência da onda" values={[1000,3000,4000,5000,7000]} value={frequency} onChange={setFrequency} format={v=>fmt(v/1000)+' kHz'}/><Choice label="Taxa de amostragem" values={[8000,16000,44100]} value={rate} onChange={setRate} format={v=>fmt(v/1000,1)+' kHz'}/></div>
    <div className="nexo-instrument"><div className="nexo-instrument-head"><span>OSCILOSCÓPIO · SINAL MATEMÁTICO</span><span>{reveal?data.classification==='boundary'?'NO LIMITE':data.undersampled?'ALIASING':'ABAIXO DE NYQUIST':'OBSERVAÇÃO ATIVA'}</span></div>
      <svg viewBox="0 0 680 260" role="img" aria-label={'Sinal de '+frequency+' Hz; taxa '+rate+' Hz'}>
        <WaveGrid/><polyline points={wave(frequency)} fill="none" stroke="var(--qb-moonlight)" strokeWidth="3"/>
        {reveal&&data.classification==='above'&&<polyline points={wave(data.signedAlias)} fill="none" stroke="var(--qb-ember)" strokeWidth="2.6" strokeDasharray="6 5"/>}
        {data.samples.map((s,i)=><g key={i}><line x1={X(s.t)} y1={Y(0)} x2={X(s.t)} y2={Y(s.y)} stroke="var(--qb-gold)" strokeOpacity=".6"/><circle cx={X(s.t)} cy={Y(s.y)} r="6" fill="var(--qb-gold-bright)"/></g>)}
      </svg><div className="nexo-legend"><span>— Onda original</span><span className="nexo-gold">● Amostras</span>{reveal&&data.classification==='above'&&<span className="nexo-ember">– – Senoide equivalente</span>}</div>
      {reveal&&<div className="nexo-plot-feedback">Limite: {fmt(data.nyquist/1000,2)} kHz · frequência dobrada teórica: {fmt(data.alias/1000,2)} kHz{data.classification==='boundary'?' · amostras nulas nesta fase; frequência não recuperável':''}</div>}
    </div>
    <p className="nexo-explain">Cada ponto é uma amostra no tempo. Alterar a taxa aqui simula uma nova aquisição, não recupera informação de uma gravação anterior.</p>
  </>}</NexoVisualTraining>;
}

const pilotKits = [rfKit, asrKit, cp7Kit, cp8Kit, ti53Kit, lg32Kit];
const lgBoards = LG32_PRACTICES.map(({ modelId, board }) => [modelId, board ?? PILOT_BOARDS[modelId]]);
const pilotSources = { ...kitVisualSources([cp7Kit,ti53Kit]), asr:getAsrBoard(asrKit), ...PILOT_BOARDS,
  ...Object.fromEntries(lgBoards) };
const ti53Comparison = props => <NexoKitPuzzle {...props} nodeId={undefined} shuffle />;
const pilotRenderers = { sampling:Sampling, asr:NexoAsrArchitecture, 'cp7-consulta':NexoKitPuzzle,
  'ti53-gendisc':ti53Comparison, 'cp8-influencia':NexoPilotReadingBoard,
  ...Object.fromEntries(lgBoards.map(([id]) => [id, NexoPilotReadingBoard])) };
const pilotModels = [
  { id:'sampling', title:'Osciloscópio de amostragem' }, { id:'asr', title:'Arquitetura modular do ASR' },
  ...['cp7-consulta','ti53-gendisc'].flatMap(id=>pilotSources[id]?[pilotSources[id].model]:[]),
  { id:'cp8-influencia', title:PILOT_BOARDS['cp8-influencia'].title },
  ...lgBoards.map(([id, board]) => ({ id, title: board.title })),
];
export default function AccountPilot({accountId,subjects,context}) {
  const { QB_DATA, QB_EDITAL, QB_PLAN } = useRealStudy();
  const today = QB_PLAN.today;
  const { go, setUi } = useQBStudy();
  const openStudyTarget = (view, target) => {
    if (!target) return;
    setUi({ studio: { open: false } });
    go(view, target);
  };
  const directProcurementAvailable = subjects.some(subject => subject.id === 'da' &&
    subject.topics.some(topic => topic.id === DIRECT_PROCUREMENT_TOPIC));
  const entryKey = context?.visualLabEntry || context?.topicId === LP2_TOPIC
    ? [context.topicId, context.nodeId].filter(Boolean).join(':') : '';
  const initialTask = context?.visualLabEntry && context.topicId === 'rf-1-2'
    ? revisionTaskId(context.topicId, rfAsrBoardNode(context.nodeId, QB_DATA) ?? 'r1')
    : context?.visualLabEntry && context.topicId === 'rf-1-3'
      ? revisionTaskId(context.topicId, rf13VisualTopic(context.nodeId, QB_DATA)) : undefined;
  // Quem disse o quê (CP), pedido do Lucas em 08/12/2026: alterna com o piloto curado, que segue como padrão.
  const [view, setView] = React.useState('piloto');
  const viewToggle = <div className="qb-seg" role="group" aria-label="Prática do laboratório" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
    <button type="button" className="qb-seg__opt" aria-pressed={view === 'piloto'} onClick={() => setView('piloto')}>Piloto curado</button>
    <button type="button" className="qb-seg__opt" aria-pressed={view === 'quem-disse'} onClick={() => setView('quem-disse')}>Quem disse o quê (CP)</button>
  </div>;
  if (view === 'quem-disse') return <>{viewToggle}<NexoQuemDisse accountId={accountId}/></>;
  return <>{viewToggle}<NexoControlledPilot key={accountId + ':' + entryKey}
    accountId={accountId} context={{ ...context, initialTask }} subjects={QB_DATA.studySubjects ?? subjects}
    syllabus={QB_EDITAL.subjects} onOpenTarget={openStudyTarget} today={today}
    getLp2BoardNode={node => lp2BoardNode(node, QB_DATA)}
    getPostBenchTargets={binding => nexoPostBenchTargets(binding, QB_DATA)}
    directProcurementAvailable={directProcurementAvailable}
    recommend={(task,activity)=>{
      const { subjectId, topicId, nodeId } = activity;
      if (activity.revision?.dc82Procedure) return recommendDc82Procedure(QB_DATA, subjects, activity);
      const effectiveSources = getEffectiveSources(QB_DATA, subjectId, topicId);
      if (activity.revision?.rf13Visual) return recommendRf13Visual(activity, subjects, effectiveSources);
      if (activity.revision) {
        if (!subjects.some(s => s.id === subjectId && s.topics.some(t => t.id === topicId))) {
          return { status: 'review', reason: 'O tópico não está disponível no edital desta conta.' };
        }
        const result = recommendCuratedRevision(activity, effectiveSources, task.practice);
        const orientationNode = task.practice?.topicNodeId ?? task.practice?.nodeId ?? activity.topicNodeId ?? activity.revision.practiceNodeId ?? nodeId;
        const orientation = result.orientation ?? (result.model
          ? topicOrientation(QB_DATA, effectiveSources, { subjectId, topicId, nodeId: orientationNode })
          : null);
        if (result.model && activity.revision.visualOnly) {
          const ids = new Set(activity.revision.lesson.boards.flatMap(board => board.requiredNodes.map(node => node.id)));
          const parent = effectiveSources.find(source => source.nodeId === nodeId);
          const children = effectiveSources.filter(source => ids.has(source.nodeId));
          const map = QB_DATA.mindMaps.find(entry => entry.topicId === topicId && entry.subjectId === subjectId);
          const byId = new Map(map?.nodes.map(node => [node.id, node]) ?? []);
          const underTopic = source => {
            let id = byId.get(source.mapNodeId)?.parent;
            for (let depth = 0; id && depth < 2; depth += 1) {
              if (id === parent?.mapNodeId) return true;
              id = byId.get(id)?.parent;
            }
            return false;
          };
          if (!orientation || children.length !== ids.size || !children.every(underTopic)) {
            return { status: 'review', reason: 'Confira a posição do Tópico e dos descendentes no mapa efetivo.' };
          }
        }
        return { ...result, orientation,
          assembly: task.assemblyId ? verifiedTopicAssembly(topicId, task.assemblyId, effectiveSources) : null };
      }
      const result = recommendPilotTask(task.id, effectiveSources,
        scopedVisualModels({ subjects, ...activity }, pilotKits, pilotModels, PILOT_BINDINGS));
      return { ...result,
        orientation: result.model ? topicOrientation(QB_DATA, effectiveSources, { subjectId, topicId, nodeId }) : null,
        assembly: topicId === 'lg-3-2' ? verifiedTopicAssembly(topicId, nodeId, effectiveSources) : null };
    }} renderers={pilotRenderers} sources={pilotSources}/></>;
}