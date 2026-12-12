export function recomendarParecer(activity, topicId, practices) {
  const practice = practices.find(p => p.nodeId === activity?.nodeId);
  if (activity?.topicId !== topicId || activity.subjectId !== 'da' || !practice || activity.revision?.kitPractice !== practice || !practice.treino.campos.every(c => practice.treino.caso.includes(c.trecho))) return {status:'review',reason:'Verifique o vínculo entre o parecer e o caso.'};
  return {status:'recommended',model:{title:practice.title},reference:practice.source,sourceOrigin:'curated-kit',reason:'Localize os elementos decisivos no processo.',orientation:{nucleus:topicId==='da-5-1'?'Poderes administrativos':'Uso e abuso do poder',topic:practice.title}};
}
