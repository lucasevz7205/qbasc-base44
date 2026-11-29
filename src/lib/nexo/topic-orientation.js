// For orientation only. Never return descendants, slot mappings, or source text.
export function topicOrientation(data, effectiveSources, { subjectId, topicId, nodeId }) {
  if (!nodeId) return null;
  const matches = effectiveSources.filter(source => source.subjectId === subjectId && source.topicId === topicId && source.nodeId === nodeId);
  const [source] = matches;
  if (matches.length !== 1 || !source.central || source.referenceLevel !== 'node' || !source.mapNodeId) return null;

  const maps = (data.mindMaps || []).filter(map => map.subjectId === subjectId && map.topicId === topicId &&
    map.nodes.some(node => node.id === source.mapNodeId));
  if (maps.length !== 1) return null;
  const [map] = maps;
  const roots = map.nodes.filter(node => !node.parent);
  const topics = map.nodes.filter(node => node.id === source.mapNodeId);
  const nucleus = roots.length === 1 && roots[0].id === map.id ? roots[0] : null;
  const topic = topics.length === 1 && nucleus && topics[0].parent === nucleus.id ? topics[0] : null;
  if (!nucleus || !topic || typeof nucleus.label !== 'string' || typeof topic.label !== 'string') return null;
  const rootLabel = nucleus.label.trim(), topicLabel = topic.label.trim();
  return rootLabel && topicLabel ? { nucleus: rootLabel, topic: topicLabel } : null;
}
