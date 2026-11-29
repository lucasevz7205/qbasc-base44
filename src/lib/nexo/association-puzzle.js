// Reusable one-to-one matching engine. Author-provided mappings, not inferred facts.
export function validPuzzle(p){
  if(!p||!Array.isArray(p.slots)||!Array.isArray(p.pieces)||!p.slots.length||p.slots.length>24||p.pieces.length<p.slots.length||p.pieces.length>24)return false;
  if([p,...p.slots,...p.pieces].some(entry=>!entry||typeof entry!=='object'||['choices','options','answer','opcoes','correta'].some(key=>Object.hasOwn(entry,key))))return false;
  const validId=id=>typeof id==='string'&&/^[a-z0-9_-]+$/.test(id);
  const ids=p.pieces.map(x=>x.id),slots=p.slots.map(x=>x.id);
  if(p.connection&&(!Array.isArray(p.connection.inputs)||p.connection.inputs.length!==2||
    new Set([...p.connection.inputs,p.connection.output]).size!==3||
    [...p.connection.inputs,p.connection.output].some(id=>!p.slots.some(slot=>slot.id===id&&slot.accepts))))return false;
  if(p.deferPlacementCheck!==undefined&&(p.deferPlacementCheck!==true||!p.connection||p.reviewTogether!==true))return false;
  if(p.slots.some(slot=>slot.accepts&&(!Array.isArray(slot.accepts)||slot.accepts.length<2)))return false;
  const byId=new Map(p.slots.map(slot=>[slot.id,slot]));
  if(p.slots.some(slot=>slot.dependsOn!==undefined&&(!Array.isArray(slot.dependsOn)||slot.dependsOn.length<2||
    new Set(slot.dependsOn).size!==slot.dependsOn.length||slot.dependsOn.some(id=>id===slot.id||!byId.has(id)||byId.get(id).accepts))))return false;
  const visiting=new Set(), vetted=new Set();
  const visit=id=>{
    if(vetted.has(id))return true;
    if(visiting.has(id))return false;
    visiting.add(id);
    if(!(byId.get(id)?.dependsOn??[]).every(visit))return false;
    visiting.delete(id); vetted.add(id); return true;
  };
  if(!p.slots.every(slot=>visit(slot.id)))return false;
  const owned=p.slots.flatMap(slot=>slot.accepts??[slot.expected]);
  return [...ids,...slots].every(validId)&&new Set(ids).size===ids.length&&new Set(slots).size===slots.length&&new Set(owned).size===owned.length&&owned.every(id=>ids.includes(id))&&p.pieces.every(x=>typeof x.label==='string'&&x.label.trim())&&p.slots.every(x=>typeof x.label==='string'&&x.label.trim()&&(x.accepts||typeof x.explanation==='string'&&x.explanation.trim()));
}
export function shufflePuzzlePieces(pieces, random=Math.random){
  const next=[...pieces];
  for(let i=next.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[next[i],next[j]]=[next[j],next[i]];}
  return next;
}
export function placePiece(p,placements,slotId,pieceId){
  if(!validPuzzle(p))return {...placements};
  const slot=p.slots.find(s=>s.id===slotId);
  if(!availablePuzzleSlot(p,placements,slotId))return placements;
  if(!slot||!p.pieces.some(x=>x.id===pieceId)||
    (!p.deferPlacementCheck&&
      (slot.accepts?!slot.accepts.includes(pieceId):p.slots.some(s=>s.accepts?.includes(pieceId)))))return placements;
  const next={...Object.fromEntries(Object.entries(placements||{}).filter(([s,v])=>p.slots.some(x=>x.id===s)&&p.pieces.some(x=>x.id===v)&&v!==pieceId&&s!==slotId)),[slotId]:pieceId};
  return clearDependentPlacements(p,placements,next);
}
export function removePuzzlePiece(p,placements,slotId){
  if(!placements?.[slotId]||!validPuzzle(p)||!p.slots.some(slot=>slot.id===slotId))return placements;
  const next={...placements};
  delete next[slotId];
  return clearDependentPlacements(p,placements,next);
}
function clearDependentPlacements(p,placements,next){
  if(p.connection?.inputs.some(id=>next[id]!==placements?.[id]))delete next[p.connection.output];
  const changed=new Set(p.slots.filter(s=>next[s.id]!==placements?.[s.id]).map(s=>s.id));
  for(let pass=0;pass<p.slots.length;pass+=1){
    let removed=false;
    for(const s of p.slots)if(next[s.id]&&s.dependsOn?.some(id=>changed.has(id))){
      delete next[s.id]; changed.add(s.id); removed=true;
    }
    if(!removed)break;
  }
  return next;
}
export function availablePuzzleSlot(p,placements,slotId){
  const slot=p.slots.find(s=>s.id===slotId);
  if(!slot||(slot.dependsOn??[]).some(id=>!placements?.[id]))return false;
  return p.connection?.output!==slotId||p.connection.inputs.every(id=>placements?.[id]);
}
export function evaluatePuzzle(p,placements){
  if(!validPuzzle(p))throw Error('Invalid association puzzle');
  const seen=new Set();
  const checks=p.slots.filter(s=>!s.accepts).map(s=>{
    const piece=placements?.[s.id],valid=p.pieces.some(x=>x.id===piece)&&!seen.has(piece);
    if(valid)seen.add(piece);
    return {slotId:s.id,pieceId:piece||null,correct:valid&&piece===s.expected,filled:valid,expected:s.expected,explanation:s.explanation};
  });
  const checksById=new Map(checks.map(check=>[check.slotId,check]));
  const slotsById=new Map(p.slots.map(slot=>[slot.id,slot]));
  const memo=new Map();
  const jointlyCorrect=id=>{
    if(memo.has(id))return memo.get(id);
    const correct=Boolean(checksById.get(id)?.correct)&&(slotsById.get(id).dependsOn??[]).every(jointlyCorrect);
    memo.set(id,correct); return correct;
  };
  for(const check of checks)check.correct=jointlyCorrect(check.slotId);
  return {checks,status:checks.every(c=>c.correct)?'correct':checks.every(c=>c.filled)?'incorrect':'incomplete',correctCount:checks.filter(c=>c.correct).length,total:checks.length};
}
