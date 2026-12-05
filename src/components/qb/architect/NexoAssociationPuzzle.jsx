import React from 'react';
import {Icon} from '@/components/qb/core/Icon';
import {availablePuzzleSlot,evaluatePuzzle,placePiece,removePuzzlePiece,validPuzzle} from '@/lib/nexo/association-puzzle';
import {shufflePuzzlePieces,ensureTrayOrder} from '@/lib/nexo/association-puzzle';
import {rotatePieces} from '@/lib/nexo/experiment-refinements';
import { NexoPieceWorkspace, NexoPieceTray } from './NexoPieceWorkspace';
import NexoAssociationFeedback, { NexoAssociationMark } from './NexoAssociationFeedback';
export default function NexoAssociationPuzzle({puzzle,mode,onFocus,onFeedback,onPracticeComplete,onReveal,onReviewChange,boardHeader,boardFooter,pieceOrder,shuffle=false,shufflePieces,inlineReview=true,confirmLabel='Conferir respostas'}){
  const [placements,setPlacements]=React.useState({});
  const [selected,setSelected]=React.useState(null);
  const [focus,setFocus]=React.useState(null);
  const [round,setRound]=React.useState(0);
  const [tray,setTray]=React.useState(()=>shufflePieces?.(puzzle) ?? (shuffle&&puzzle?.pieces ? shufflePuzzlePieces(puzzle.pieces) : null));
  const [submitted,setSubmitted]=React.useState(false);
  const focusedSlotRef=React.useRef(null);
  const trayOrder=React.useMemo(()=>validPuzzle(puzzle) ? ensureTrayOrder(puzzle,pieceOrder ?? tray ?? rotatePieces(puzzle.pieces,round)) : [],[puzzle,pieceOrder,tray,round]);
  
  if(!validPuzzle(puzzle))return <p>Atividade indisponível: vínculo de peças inválido.</p>;
  
  const result=evaluatePuzzle(puzzle,placements);
  const reveal=mode==='train'&&(!puzzle.reviewTogether||submitted);
  const complete=result.status==='correct';
  const updatePlacements=(slotId,next)=>{
    if(next===placements)return;
    setSubmitted(false);
    onReveal?.(false);
    onReviewChange?.(null);
    setPlacements(next);setSelected(null);setFocus(slotId);
    const check=evaluatePuzzle(puzzle,next).checks.find(c=>c.slotId===slotId);
    onFocus?.(slotId);onFeedback?.(puzzle.reviewTogether?null:check);
  };
  const place=(slotId,pieceId)=>{
    if(mode!=='train'||!puzzle.pieces.some(p=>p.id===pieceId))return;
    updatePlacements(slotId,placePiece(puzzle,placements,slotId,pieceId));
  };
  const remove=slotId=>{
    if(mode==='train')updatePlacements(slotId,removePuzzlePiece(puzzle,placements,slotId));
  };
  const reset=()=>{if(shufflePieces||shuffle)setTray(shufflePieces?.(puzzle) ?? shufflePuzzlePieces(puzzle.pieces));setSubmitted(false);setRound(r=>r+1);setPlacements({});setSelected(null);setFocus(null);onFocus?.(null);onFeedback?.(null);onReveal?.(false);onReviewChange?.(null);};
  const used=new Set(Object.values(placements));
  
  const pieces=trayOrder.filter(piece=>!used.has(piece.id));
  const choosing=mode==='train'&&!submitted;
  return <div className="nexo-association" data-nexo-puzzle={puzzle.id}>
    <p>{mode==='train'?puzzle.instruction:'Selecione um encaixe para consultar a explicação correspondente.'}</p>
    <NexoPieceWorkspace choosing={choosing} tray={(choosing || (mode==='train' && pieces.length>0)) && <NexoPieceTray>
      <div className="nexo-puzzle-pieces" role="group" aria-label="Peças disponíveis">
        {pieces.map(piece=><button key={piece.id} type="button" draggable={true} aria-pressed={selected===piece.id} className="nexo-puzzle-piece" onDragEnd={()=>setSelected(null)} onDragStart={e=>{e.dataTransfer.setData('text/plain',piece.id);setSelected(piece.id);}} onClick={()=>setSelected(selected===piece.id?null:piece.id)}><Icon name="puzzle" size={16}/>{piece.label}</button>)}
        {!pieces.length&&<p>Todas as peças foram encaixadas.</p>}
      </div>
    </NexoPieceTray>}>
      {typeof boardHeader==='function'?boardHeader({placements,result}):boardHeader}
      <div className={'nexo-puzzle-board nexo-puzzle-'+puzzle.layout} role="group" aria-label="Tabuleiro de associações">
        {puzzle.slots.map((slot,index)=>{
          const check=result.checks.find(c=>c.slotId===slot.id);
          const piece=puzzle.pieces.find(p=>p.id===(mode==='explore'?slot.expected:placements[slot.id]));
          const state=reveal&&check?.filled?(check.correct?'correct':'incorrect'):'neutral';
          const verdict=state==='neutral'?'':state==='correct'?' · Certo':' · Errado';
          return <button key={slot.id} ref={slot.id===focus?focusedSlotRef:undefined} type="button" className="nexo-puzzle-slot" data-state={state} disabled={mode==='train'&&!availablePuzzleSlot(puzzle,placements,slot.id)} aria-label={puzzle.columns?`${puzzle.columns[index%puzzle.columns.length]} · ${slot.label} · ${piece?.label||'Encaixar peça'}${verdict}`:undefined} aria-pressed={focus===slot.id}
            onKeyDown={e=>{if(mode==='train'&&placements[slot.id]&&(e.key==='Delete'||e.key==='Backspace')){
              e.preventDefault(); remove(slot.id);
            }}}
            onDragOver={e=>{if(mode==='train')e.preventDefault();}} onDrop={e=>{e.preventDefault();place(slot.id,e.dataTransfer.getData('text/plain'));}}
            onClick={()=>{if(mode==='train'&&selected){place(slot.id,selected);return;}setFocus(slot.id);onFocus?.(slot.id);onFeedback?.(reveal&&check?.filled?check:null);}}>
            <small>{slot.label}</small>
            <strong>{piece?.label||'Encaixar peça'}</strong>
            {state!=='neutral'&&<NexoAssociationMark correct={check.correct} />}
          </button>;
        })}
      </div>
      {mode==='train'&&focus&&placements[focus]&&<div className="nexo-pilot-actions">
        <button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={()=>{
          remove(focus);
          // Keep keyboard focus on the slot when its remove control goes away.
          focusedSlotRef.current?.focus();
        }}>Retirar peça do encaixe em foco</button>
      </div>}
      {typeof boardFooter!=='function'&&boardFooter}
      {mode==='train'&&<>
        {puzzle.reviewTogether&&result.total>0&&<div className="nexo-submit-puzzle">
          <button type="button" className="qb-btn qb-btn--secondary" disabled={submitted||result.status==='incomplete'}
            onClick={()=>{setSubmitted(true);onReveal?.(true);onReviewChange?.(result);onPracticeComplete?.();}}>{confirmLabel}</button>
          {inlineReview&&submitted&&<NexoAssociationFeedback puzzle={puzzle} result={result} />}
        </div>}
        {typeof boardFooter==='function'&&boardFooter({placements})}
        <div className="nexo-puzzle-progress" aria-live="polite"><span>{reveal
          ? submitted
            ? complete && (puzzle.connection ? 'Aquecimento concluído.' : 'Atividade concluída.')
            : `${result.correctCount}/${result.total} associações corretas`
          : `${result.checks.filter(check=>check.filled).length}/${result.total} encaixes preenchidos`}</span><button type="button" className="qb-btn qb-btn--secondary qb-btn--sm" onClick={reset}>Recomeçar</button></div>
      </>}
    </NexoPieceWorkspace>
  </div>;
}