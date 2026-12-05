import { REVISION_ACTIVITIES, recommendCuratedRevision } from './revision-activities.js';
import { MECANICAS, corrigir, destinosDo, treinosDa } from './kit-practice-engine.js';

const catalog = new Map();
for (const activity of REVISION_ACTIVITIES) {
  const practice = activity.revision?.kitPractice;
  if (!practice?.treino || !treinosDa(practice).every(model => MECANICAS.includes(model.mecanica))) continue;
  const decision = recommendCuratedRevision(activity);
  if (decision.status === 'recommended') catalog.set(activity.modelId, { activity, practice, reference: decision.reference });
}

const choice = ({ value, label }) => ({ value: String(value), label });
function fields(model) {
  if (model.mecanica === 'ordenar') {
    return model.ordemInicial.map(id => ({ id, label: model.etapas.find(step => step.id === id).label }));
  }
  if (model.mecanica === 'simular') {
    return model.controles.map(({ id, label, estados }) => ({ id, label, opcoes: estados.map(choice) }));
  }
  return model.itens.map(({ id, label }) => ({ id, label }));
}

const invalid = () => Response.json({ error: 'Parâmetros incompatíveis com a operação ou o caso.' }, { status: 400 });
export function nexoPractice(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return invalid();
  const { acao, atividade, caso = 1, resposta, topico } = input;
  const keys = acao === 'listar' ? ['acao', 'topico'] : ['acao', 'atividade', 'caso', ...(acao === 'corrigir' ? ['resposta'] : [])];
  if (Object.keys(input).some(key => !keys.includes(key))) return invalid();
  if (acao === 'listar') {
    if (topico !== undefined && typeof topico !== 'string') return invalid();
    return Response.json([...catalog.values()].filter(({ activity }) => topico === undefined || activity.topicId === topico)
      .map(({ activity, practice }) => ({ atividade: activity.modelId, topico: activity.topicId, titulo: activity.label, casos: treinosDa(practice).length })));
  }
  if (!['abrir', 'corrigir'].includes(acao) || typeof atividade !== 'string' || !Number.isSafeInteger(caso) || caso < 1) return invalid();
  const entry = catalog.get(atividade);
  const model = entry && treinosDa(entry.practice)[caso - 1];
  if (!model) return Response.json({ error: 'Atividade ou caso indisponível.' }, { status: 404 });
  const campos = fields(model);
  const destinos = destinosDo(model);
  if (acao === 'abrir') return Response.json({ atividade, caso, fonte: entry.reference, mecanica: model.mecanica,
    enunciado: model.caso, campos, ...(destinos.length && { opcoes: destinos.map(choice) }) });
  if (!Array.isArray(resposta) || resposta.length !== campos.length || !resposta.every(v => typeof v === 'string')) return invalid();
  let answer;
  if (model.mecanica === 'ordenar') {
    if (new Set(resposta).size !== campos.length || !resposta.every(id => campos.some(c => c.id === id))) return invalid();
    answer = resposta;
  } else {
    if (model.mecanica === 'associar' && new Set(resposta).size !== campos.length) return invalid();
    answer = Object.create(null);
    for (const [i, campo] of campos.entries()) {
      const options = model.mecanica === 'simular' ? model.controles[i].estados : destinos;
      const selected = options.find(option => String(option.value) === resposta[i]);
      if (!selected) return invalid();
      answer[campo.id] = selected.value;
    }
  }
  return Response.json(corrigir(model, answer));
}
