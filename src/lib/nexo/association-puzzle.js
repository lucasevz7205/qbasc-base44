// Reusable one-to-one matching engine. Author-provided mappings, not inferred facts.
export function validPuzzle(p){
  if(!p||!Array.isArray(p.slots)||!Array.isArray(p.pieces)||!p.slots.length||p.slots.length>24||p.pieces.length<p.slots.length||p.pieces.length>24)return false;
  if([p,...p.slots,...p.pieces].some(entry=>!entry||typeof entry!=='object'||['choices','options','answer','opcoes','correta'].some(key=>Object.hasOwn(entry,key))))return false;
  const validId=id=>typeof id==='string'&&/^[a-z0-9_-]+$/.test(id);
  const ids=p.pieces.map(x=>x.id),slots=p.slots.map(x=>x.id);
  if(p.connection&&(!Array.isArray(p.connection.inputs)||p.connection.inputs.length!==2||
    new Set([...p.connection.inputs,p.connection.output]).size!==3||
    [...p.connection.inputs,p.connection.output].some(id=>!p.slots.some(slot=>slot.id===id&&slot.accepts))))return false;
  if(p.slots.some(slot=>slot.accepts&&(!Array.isArray(slot.accepts)||slot.accepts.length<2)))return false;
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
    (slot.accepts?!slot.accepts.includes(pieceId):p.slots.some(s=>s.accepts?.includes(pieceId))))return placements;
  const next={...Object.fromEntries(Object.entries(placements||{}).filter(([s,v])=>p.slots.some(x=>x.id===s)&&p.pieces.some(x=>x.id===v)&&v!==pieceId&&s!==slotId)),[slotId]:pieceId};
  if(p.connection?.inputs.includes(slotId)&&placements?.[slotId]!==pieceId)delete next[p.connection.output];
  return next;
}
export function availablePuzzleSlot(p,placements,slotId){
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
  return {checks,status:checks.every(c=>c.correct)?'correct':checks.every(c=>c.filled)?'incorrect':'incomplete',correctCount:checks.filter(c=>c.correct).length,total:checks.length};
}
