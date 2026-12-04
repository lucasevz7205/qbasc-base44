import { canReformulateQuestions, canUseArchitect, workspaceCollection } from './account-boundary.js';

const safeText = value => typeof value === 'string' ? value.slice(0, 180) : '';

export async function readAccountOverview(context, id, { account, loadDocuments, adaptStudy }) {
  if (context.user?.role !== 'admin') throw new Error('Acesso administrativo restrito.');
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(id)) throw new Error('Identificador inválido.');
  const entities = context.getBase44().asServiceRole.entities;
  const profile = await account(entities, id);
  if (!profile || profile.id !== id) throw new Error('Conta não cadastrada.');
  const users = await entities.User.filter({ id }, 'id', 2, 0, ['id', 'role']);
  if (users.length !== 1 || users[0].id !== id || users[0].role !== 'user')
    throw new Error('Não foi possível confirmar a conta de estudante.');
  const user = users[0];
  const active = profile.status === 'active';
  const result = {
    name: safeText(profile.name), exam: safeText(profile.exam),
    status: ['active', 'pending', 'suspended'].includes(profile.status) ? profile.status : 'unknown',
    active, architectAssigned: profile.architectEnabled === true,
    architect: canUseArchitect(user, profile), reformulate: canReformulateQuestions(user, profile),
    topics: null, kits: null,
  };
  const read = key => loadDocuments(entities, workspaceCollection(id, key));
  try {
    const edital = await read('edital');
    result.topics = edital.map(row => ({ id: safeText(row.id), title: safeText(row.titulo) || safeText(row.id),
      subject: safeText(row.materia), outside: row.foraEdital === true }));
    const [questoes, revisao] = await Promise.all([read('questoes'), read('revisao')]);
    const kitAccess = new Map();
    const { QB_DATA } = adaptStudy({ edital, questoes, revisao }, user, undefined, { kitAccess });
    result.kits = QB_DATA.studySubjects.flatMap(subject => subject.topics.map(topic => ({
      id: safeText(topic.id), central: kitAccess.get(topic.id) ?? null, maps: topic.resources.maps.length,
      cards: topic.resources.cards, questions: topic.resources.questions,
    })));
  } catch {
    // null identifies a failed query; an empty array identifies a successful empty query.
  }
  return result;
}
