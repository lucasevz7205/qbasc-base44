import { previewSections, previewResources } from './student-preview-routes.js';
import { projectStudentPreview } from './student-preview.js';
import { readAccountOverview } from './account-overview.js';
import {parseImport} from './map-import.js';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireUser } from '@/lib/auth-middleware';
import { adaptStudy } from './qb-real-model.js';
import { compareEditorialVersions, editorialId, makeEditorialEntry } from './editorial-overrides.js';
import { itemFromDisplayedQuestion, questionQualityProblems } from './item-quality.js';
import { STUDY_ACTIVITIES, mergeStudyClockRecord, studyTimeTotal } from './study-clock.js';
import { ganSourcePassages } from './gan-grounding.js';
import { buildGanSource, buildGanQuestionRecord } from './gan-queue.js';
import { approveGanReview, canAutoApproveGan } from './gan-review.js';
import { buildNodeFlashcardRecord } from './node-flashcards.js';
import { ACCOUNT_COLLECTION, IMPORTABLE, PERSONAL_WRITE, READABLE, workspaceCollection, bankQuestion, resetImportedDocument, canUseArchitect, canReformulateQuestions } from './account-boundary';

const accountId = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/);
const documentId = z.string().min(1).max(160).refine(id => !['__proto__', 'prototype', 'constructor'].includes(id));
const document = z.record(z.string(), z.unknown());
const admin = context => {
  if (context.user.role !== 'admin') throw new Error('Acesso administrativo restrito.');
  return context.getBase44().asServiceRole.entities;
};

async function pageAll(entity, filter, order = 'id') {
  const output = [];
  for (let offset = 0; offset < 20000; offset += 250) {
    const rows = await entity.filter(filter, order, 250, offset);
    output.push(...rows);
    if (rows.length < 250) return output;
  }
  throw new Error('A coleção excede o limite de consulta.');
}

async function unique(entities, collection, id) {
  const rows = await entities.ClaudeDocument.filter({ collection, legacy_id: id }, 'id', 2);
  if (rows.length > 1) throw new Error('Identificador duplicado na coleção.');
  return rows[0];
}

async function decode(entities, row) {
  const value = JSON.parse(row.payload_json);
  if (!value._claudeParts) return { ...value, id: row.legacy_id };
  const fragmentId = value.fragmentId || row.legacy_id;
  const pieces = await pageAll(entities.ClaudeDocumentPart, { collection: row.collection, legacy_id: fragmentId }, 'part');
  if (pieces.length !== value._claudeParts || pieces.some((piece, index) => piece.part !== index)) throw new Error('Documento incompleto.');
  return { ...JSON.parse(pieces.map(piece => piece.payload_chunk).join('')), id: row.legacy_id };
}

async function loadDocuments(entities, collection, filter = {}) {
  const rows = await pageAll(entities.ClaudeDocument, { ...filter, collection });
  const out = [];
  for (let i = 0; i < rows.length; i += 8)
    out.push(...await Promise.all(rows.slice(i, i + 8).map(row => decode(entities, row))));
  return out;
}

async function write(entities, collection, id, data, skipExisting = false, merge) {
  const prior = await unique(entities, collection, id);
  if (prior && skipExisting) return false;
  const value = { ...(prior && merge ? merge(await decode(entities, prior), data) : data), id };
  // Reserved fragment markers belong to storage, not to imported data.
  delete value._claudeParts;
  delete value.fragmentId;
  let payload_json = JSON.stringify(value);
  if (payload_json.length > 150000) throw new Error('Documento acima de 150 mil caracteres.');
  if (payload_json.length > 6500) {
    const fragmentId = 'qbasc-fragment-' + crypto.randomUUID();
    const codePoints = Array.from(payload_json);
    let part = 0;
    for (let i = 0; i < codePoints.length; i += 3100)
      await entities.ClaudeDocumentPart.create({ collection, legacy_id: fragmentId, part: part++, payload_chunk: codePoints.slice(i, i + 3100).join('') });
    payload_json = JSON.stringify({ _claudeParts: part, fragmentId });
  }
  if (prior) await entities.ClaudeDocument.update(prior.id, { payload_json });
  else await entities.ClaudeDocument.create({ collection, legacy_id: id, payload_json, source: 'qbasc-espaço-individual' });
  return value;
}

async function account(entities, id) {
  accountId.parse(id);
  const row = await unique(entities, ACCOUNT_COLLECTION, id);
  return row ? decode(entities, row) : null;
}

async function requireAccount(entities, id) {
  const result = await account(entities, id);
  if (!result) throw new Error('Conta não cadastrada no ambiente de estudo.');
  return result;
}

export async function prepareGanSourcePassages(context, request) {
  const user = context.user;
  const entities = context.getBase44().asServiceRole.entities;
  const collection = user.role === 'admin' ? 'materiais' : workspaceCollection(accountId.parse(user.id), 'materiais');
  const materials = await loadDocuments(entities, collection);
  return ganSourcePassages(materials, request);
}

async function personalMapScope(context, request) {
  const { user } = context;
  if (user?.role !== 'user') throw new Error('Acesso ao espaço de estudo indisponível.');
  const id = accountId.parse(user.id);
  const entities = context.getBase44().asServiceRole.entities;
  const profile = await requireAccount(entities, id);
  if (profile.status !== 'active') throw new Error('Acesso ao espaço de estudo indisponível.');
  const topic = await unique(entities, workspaceCollection(id, 'edital'), documentId.parse(request.topicId));
  if (!topic) throw new Error('O assunto não pertence ao seu espaço de estudo.');
  const revisions = await loadDocuments(entities, workspaceCollection(id, 'revisao'));
  const { QB_DATA } = adaptStudy({
    edital: [await decode(entities, topic)],
    revisao: revisions.filter(row => (row.topico || row.id.replace(/\.(mapa|cartoes)$/, '')) === request.topicId),
  }, user);
  const chosen = QB_DATA.mindMaps.find(map => map.topicId === request.topicId && map.nodes.some(n=>n.id===request.targetNodeId));
  const node = chosen?.nodes.find(entry => entry.id === request.targetNodeId);
  if (!node) throw new Error('O nó não pertence ao mapa deste assunto.');
  return { id, entities, chosen, node, concepts: QB_DATA.concepts };
}

const draftsCollection = id => 'qbasc-rascunhos-gan:' + id;
const mapTarget = z.object({ topicId: documentId, targetNodeId: z.string().min(1).max(250) });

export async function saveAutoApprovedMapGan(context, request, items, personal) {
  const candidates = items.filter(item => canAutoApproveGan(item, request.targetNodeId));
  if (!candidates.length) return { registros: [], falhasGravacao: 0 };
  const { user } = context;
  const entities = personal ? context.getBase44().asServiceRole.entities : admin(context);
  const collection = personal ? workspaceCollection(accountId.parse(user.id), 'questoes') : 'questoes';
  const bank = (await loadDocuments(entities, collection)).map(q => ({ id: q.id, statement: q.enunciado }));
  const chosen = { topicId: request.topicId, title: request.topicTitle };
  const node = { id: request.targetNodeId, label: request.targetNodeLabel };
  const registros = [];
  let falhasGravacao = 0;
  for (const item of candidates) {
    if (!canAutoApproveGan(item, node.id, bank)) continue;
    try {
      const record = buildGanQuestionRecord(item, { chosen, node, queue: request.queue });
      const saved = await write(entities, collection, record.id, record, true);
      if (saved) {
        registros.push(saved);
        bank.push({ id: saved.id, statement: saved.enunciado });
      } else falhasGravacao += 1;
    } catch {
      falhasGravacao += 1;
    }
  }
  return { registros, falhasGravacao };
}

export async function preparePersonalMapGan(context, request) {
  const { id, entities, chosen, node, concepts } = await personalMapScope(context, request);
  return {
    data: buildGanSource({ chosen, nodes: chosen.nodes, concepts, node, count: request.count, dificuldades: request.dificuldades, keyMix: request.keyMix }),
    async stage(items) {
      if (!items.length) return null;
      const reviewId = 'gan-review-' + crypto.randomUUID();
      const draft = {
        topicId: chosen.topicId, targetNodeId: node.id, queue: Boolean(request.queue),
        expires: Date.now() + 24 * 60 * 60 * 1000, items,
      };
      const created = await write(entities, draftsCollection(id), reviewId, draft, true);
      if (!created) throw new Error('Não foi possível abrir a revisão das questões.');
      return reviewId;
    },
  };
}

export const approvePersonalMapGan = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(mapTarget.extend({
    reviewId: z.string().regex(/^gan-review-[a-f0-9-]{36}$/),
    questionId: z.string().regex(/^gan-[a-f0-9-]{36}$/),
    draft: z.object({
      statement: z.string().trim().min(20).max(1600), key: z.enum(['C', 'E']),
      explanation: z.string().max(2400), mecanismo: z.string().max(4),
      trechoDecisivo: z.string().max(400), correcaoMinima: z.string().max(600),
    }).strict(),
  }).strict())
  .handler(async ({ context, data }) => {
    const { id, entities, chosen, node } = await personalMapScope(context, data);
    const savedRow = await unique(entities, draftsCollection(id), data.reviewId);
    const review = savedRow && await decode(entities, savedRow);
    const candidate = review?.items?.find(item => item.id === data.questionId);
    if (!candidate || review.expires < Date.now() || review.topicId !== chosen.topicId || review.targetNodeId !== node.id) {
      throw new Error('A proposta não pertence a este nó ou expirou. Gere uma nova lista.');
    }
    const collection = workspaceCollection(id, 'questoes');
    const previous = await unique(entities, collection, candidate.id);
    if (previous) {
      const record = await decode(entities, previous);
      if (record.revisaoManual?.lote === data.reviewId) return record;
      throw new Error('O identificador desta questão já está em uso.');
    }

    const bank = (await loadDocuments(entities, collection)).map(q => ({ id: q.id, statement: q.enunciado }));
    const item = approveGanReview(candidate, data.draft, bank);
    const record = buildGanQuestionRecord({ ...item, mapaNoId: node.id }, { chosen, node, queue: review.queue });
    record.revisaoManual.lote = data.reviewId;
    const saved = await write(entities, collection, record.id, record, true);
    if (!saved) throw new Error('A questão já foi gravada. Tente abrir a revisão novamente.');
    return saved;
  });

export const importPersonalMap = createServerFn({method:'POST'}).middleware([requireUser])
  .validator(z.object({id:z.string().regex(/^import-[a-f0-9-]{36}$/),topico:documentId,target:z.string().max(400),mode:z.enum(['new','merge','replace']),markdown:z.string().max(27000),choices:z.record(z.string().max(100),z.enum(['existing','incoming']))}).strict())
  .handler(async({context,data})=>{
    parseImport(data.markdown);
    const entities=context.getBase44().asServiceRole.entities;
    const isAdmin=context.user.role==='admin';
    const uid=accountId.parse(context.user.id);
    if(!isAdmin && (await requireAccount(entities,uid)).status!=='active')throw Error('Conta indisponível.');
    const collection=name=>isAdmin?name:workspaceCollection(uid,name);
    if(!await unique(entities,collection('edital'),data.topico))throw Error('Assunto indisponível.');
    const entry={...data,kind:'markdown-map',created:new Date().toISOString()};
    const saved=await write(entities,collection('revisao'),entry.id,entry,true);
    if(saved)return saved;
    const previous=await decode(entities,await unique(entities,collection('revisao'),entry.id));
    if(previous.markdown!==data.markdown||previous.target!==data.target||previous.mode!==data.mode||previous.topico!==data.topico)throw Error('Importação já registrada.');
    return previous;
  });

export const savePersonalNodeFlashcard = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(mapTarget.extend({
    cardId: z.string().regex(/^node-card-[a-f0-9-]{36}$/),
    front: z.string().trim().min(12).max(600),
    back: z.string().trim().min(1).max(1200),
  }).strict())
  .handler(async ({ context, data }) => {
    const { id, entities, chosen, node } = await personalMapScope(context, data);
    const record = buildNodeFlashcardRecord({ ...data, topicId: chosen.topicId, targetNodeId: node.id, nodeLabel: node.label });
    const collection = workspaceCollection(id, 'revisao');
    const saved = await write(entities, collection, record.id, record, true);
    if (saved) return saved;
    const stored = await unique(entities, collection, record.id);
    const previous = stored && await decode(entities, stored);
    if (previous?.topico === record.topico && JSON.stringify(previous.cartoes) === JSON.stringify(record.cartoes)) return previous;
    throw new Error('O identificador deste flashcard já está em uso.');
  });

export async function requireArchitectAccess(context) {
  const { user } = context;
  if (user?.role === 'admin') return null;
  if (user?.role !== 'user' || !user.id) throw new Error('O Arquiteto ainda não está liberado para esta conta.');
  const profile = await account(context.getBase44().asServiceRole.entities, user.id);
  if (!canUseArchitect(user, profile)) throw new Error('O Arquiteto ainda não está liberado para esta conta.');
  return profile;
}

async function personalQuestionEditorialScope(context, questionId) {
  const { user } = context;
  if (user?.role !== 'user') throw new Error('Acesso à curadoria individual indisponível.');
  const id = accountId.parse(user.id);
  const entities = context.getBase44().asServiceRole.entities;
  const profile = await requireAccount(entities, id);
  if (!canReformulateQuestions(user, profile)) throw new Error('Acesso à curadoria individual indisponível.');
  const target = documentId.parse(questionId);
  const stored = await unique(entities, workspaceCollection(id, 'questoes'), target);
  if (!stored) throw new Error('A questão não pertence ao seu espaço de estudo.');
  const original = await decode(entities, stored);
  const collection = workspaceCollection(id, 'curadoria');
  const prefix = editorialId('question', target) + ':v';
  const rows = await loadDocuments(entities, collection, { legacy_id: { $regex: '^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') } });
  const versions = rows
    .filter(entry => entry.kind === 'question' && entry.targetId === target && entry.status === 'aprovada')
    .sort(compareEditorialVersions);
  const { QB_DATA } = adaptStudy({ questoes: [original], curadoria: versions }, user);
  const question = QB_DATA.questionBank[0];
  if (!question) throw new Error('Questão inválida para curadoria.');
  return { entities, collection, question, previous: versions[0] || null };
}

export async function preparePersonalQuestionEditorial(context, questionId) {
  const { question, previous } = await personalQuestionEditorialScope(context, questionId);
  const original = question.raw;
  return {
    content: { id: question.id, ...itemFromDisplayedQuestion(question), origin: question.origin, node: original.mapaNoId },
    topicLabel: String(original.capNome || original.cap || original.topico || 'Assunto').slice(0, 300),
    baseRevision: previous?.id ?? null,
  };
}

const personalEditorialApproval = z.object({
  questionId: documentId,
  baseRevision: z.string().max(250).nullable(),
  issue: z.enum(['formulacao', 'gabarito', 'fundamentacao', 'desatualizacao', 'outro']),
  note: z.string().max(500),
  proposal: z.object({
    parecer: z.string().max(1500),
    replacement: z.object({
      statement: z.string().trim().min(1).max(4000),
      key: z.enum(['C', 'E']),
      explanation: z.string().trim().min(1).max(6500),
      basis: z.string().max(2000),
      mecanismo: z.string().trim().min(1).max(4),
      trechoDecisivo: z.string().max(400),
      correcaoMinima: z.string().trim().min(1).max(600),
    }).strict(),
  }).strict(),
}).strict();

export const approvePersonalQuestionEditorial = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(personalEditorialApproval)
  .handler(async ({ context, data }) => {
    const { entities, collection, question, previous } = await personalQuestionEditorialScope(context, data.questionId);
    if ((previous?.id ?? null) !== data.baseRevision) {
      throw new Error('A questão já tem uma versão mais recente. Gere uma nova proposta.');
    }
    const lastVersion = Math.max(Number(previous?.version) || 0, Number(question.raw.versaoCuradoriaDireta) || 0);
    if (lastVersion >= 9999) throw new Error('Esta questão atingiu o limite de versões.');
    const entry = makeEditorialEntry({
      kind: 'question', content: question, proposal: data.proposal, previous: { ...previous, version: lastVersion },
      issue: data.issue, note: data.note,
    });
    const { problems } = questionQualityProblems(entry.replacement);
    if (problems.length) throw new Error(problems[0].message);
    // An independent ID keeps both approved versions when two tabs save concurrently.
    const saved = await write(entities, collection, entry.id + ':' + crypto.randomUUID(), entry, true);
    if (!saved) throw new Error('Não foi possível registrar a nova versão.');
    return saved;
  });

export const loadPersonalStudy = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { user } = context;
    if (user.role === 'admin') throw new Error('O ambiente administrativo usa o espaço original.');
    const id = accountId.parse(user.id);
    const entities = context.getBase44().asServiceRole.entities;
    let profile = await account(entities, id);
    if (!profile) {
      await write(entities, ACCOUNT_COLLECTION, id, {
        name: user.full_name || user.name || 'Candidato',
        email: user.email || '',
        status: 'pending',
        exam: '',
        requestedAt: new Date().toISOString(),
      }, true);
      profile = await requireAccount(entities, id);
    }
    if (profile.status !== 'active') return { profile, records: null };
    const records = {};
    for (let i = 0; i < READABLE.length; i += 4) {
      await Promise.all(READABLE.slice(i, i + 4).map(async key => {
        records[key] = await loadDocuments(entities, workspaceCollection(id, key));
      }));
    }
    return { profile, records };
  });

// Grava o perfil com o nome e o concurso informados no cadastro. Só cria: uma conta que já tem perfil
// (inclusive o status que a administração definiu) nunca é alterada por aqui.
export const saveSignupProfile = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ name: z.string().trim().max(120), exam: z.string().trim().max(160) }).strict())
  .handler(async ({ context, data }) => {
    const { user } = context;
    if (user.role !== 'user') return { created: false };
    const id = accountId.parse(user.id);
    const entities = context.getBase44().asServiceRole.entities;
    const created = await write(entities, ACCOUNT_COLLECTION, id, {
      name: data.name || user.full_name || user.name || 'Candidato',
      email: user.email || '',
      status: 'pending',
      exam: data.exam,
      requestedAt: new Date().toISOString(),
    }, true);
    return { created: Boolean(created) };
  });

export const writePersonalStudy = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ collection: z.enum(PERSONAL_WRITE), id: documentId, value: document }).strict())
  .handler(async ({ context, data }) => {
    const id = context.user.id;
    const entities = context.getBase44().asServiceRole.entities;
    const profile = await requireAccount(entities, id);
    if (profile.status !== 'active') throw new Error('Acesso ao espaço de estudo indisponível.');
    return write(entities, workspaceCollection(id, data.collection), data.id, data.value);
  });

const clockTime = z.number().int().min(0).max(25 * 60 * 60 * 1000);
const clockRecord = z.object({
  id: z.string().max(48),
  sessionId: z.uuid(),
  date: z.iso.date(),
  startedAt: z.number().int().positive().max(253402300799999),
  time: z.object(Object.fromEntries(Object.keys(STUDY_ACTIVITIES).map(kind => [kind, clockTime.default(0)]))).strict(),
}).strict().refine(row => row.id === row.sessionId + ':' + row.date && studyTimeTotal(row.time) > 0);

async function studyClockAccess(context) {
  const user = context.user;
  const id = accountId.parse(user.id);
  const entities = context.getBase44().asServiceRole.entities;
  if (user.role !== 'admin' && (user.role !== 'user' || (await requireAccount(entities, id)).status !== 'active')) {
    throw new Error('Acesso ao espaço de estudo indisponível.');
  }
  return { entities, collection: 'qbasc-tempo:' + id };
}

export const listStudyClockRecords = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { entities, collection } = await studyClockAccess(context);
    return loadDocuments(entities, collection);
  });

export const saveStudyClockRecords = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ accountId, records: z.array(clockRecord).min(1).max(20) }).strict())
  .handler(async ({ context, data }) => {
    if (context.user.id !== data.accountId) throw new Error('A conta da sessão mudou.');
    const { entities, collection } = await studyClockAccess(context);
    const saved = [];
    for (const record of data.records) {
      saved.push(await write(entities, collection, record.id, record, false, mergeStudyClockRecord));
    }
    return saved;
  });

export const listStudyAccounts = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(async ({ context }) => (await loadDocuments(admin(context), ACCOUNT_COLLECTION))
    .map(({ id, name, email, exam, status }) => ({ id, name, email, exam, status })));

export const updateStudyAccount = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ id: accountId, exam: z.string().trim().max(160), status: z.enum(['pending', 'active', 'suspended']) }).strict())
  .handler(async ({ context, data }) => {
    const entities = admin(context);
    const profile = await requireAccount(entities, data.id);
    return write(entities, ACCOUNT_COLLECTION, data.id, { ...profile, exam: data.exam, status: data.status });
  });

const previewRequest = z.discriminatedUnion('screen', [
  ...previewSections.map(screen => z.object({ id: accountId, screen: z.literal(screen) }).strict()),
  ...previewResources.map(screen => z.object({
    id: accountId, screen: z.literal(screen), topic: documentId, index: z.number().int().min(0).max(20000),
  }).strict()),
]);

export const previewStudentScreen = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(previewRequest)
  .handler(async ({ context, data }) => {
    const entities = admin(context);
    const profile = await requireAccount(entities, data.id);
    const users = await entities.User.filter({ id: data.id }, 'id', 2, 0, ['id', 'role']);
    if (profile.id !== data.id || users.length !== 1 || users[0].id !== data.id || users[0].role !== 'user')
      throw new Error('Conta de estudante indisponível.');
    if (profile.status !== 'active') return { screen: 'blocked', suspended: profile.status === 'suspended' };
    const architect = canUseArchitect(users[0], profile);
    if (data.screen === 'architect' && !architect) throw new Error('Ferramenta indisponível.');
    const header = { screen: data.screen, exam: typeof profile.exam === 'string' ? profile.exam : '', architect };
    if (['plan', 'simulado', 'performance', 'architect', 'clock'].includes(data.screen)) return header;
    const keys = data.screen === 'study' ? ['edital','questoes','revisao','curadoria'] :
      data.screen === 'train' ? ['edital','questoes','curadoria'] :
      previewSections.includes(data.screen) ? ['edital'] :
      data.screen === 'map' ? ['edital', 'revisao'] :
        ['edital', data.screen === 'questions' ? 'questoes' : 'revisao', 'curadoria'];
    const records = Object.fromEntries(await Promise.all(keys.map(async key => [
      key, await loadDocuments(entities, workspaceCollection(data.id, key)),
    ])));
    return { ...header, ...projectStudentPreview({ data, profile, records, user: users[0], adaptStudy }) };
  });

export const viewStudyAccount = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ id: accountId }).strict())
  .handler(({ context, data }) => readAccountOverview(context, data.id, { account, loadDocuments, adaptStudy }));

export const inspectStudyAccount = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .validator(z.object({ id: accountId }).strict())
  .handler(async ({ context, data }) => {
    const entities = admin(context);
    await requireAccount(entities, data.id);
    const edital = await loadDocuments(entities, workspaceCollection(data.id, 'edital'));
    const counts = await Promise.all(['questoes', 'revisao'].map(async key =>
      (await pageAll(entities.ClaudeDocument, { collection: workspaceCollection(data.id, key) })).length));
    return { edital: edital.map(({ id, materia, num, titulo }) => ({ id, materia, num, titulo })), questions: counts[0], revisions: counts[1] };
  });

export const importStudyDocuments = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ id: accountId, collection: z.enum(IMPORTABLE), rows: z.array(document).min(1).max(20) }).strict())
  .handler(async ({ context, data }) => {
    const entities = admin(context);
    await requireAccount(entities, data.id);
    const rows = data.rows.map(row => {
      documentId.parse(row.id);
      if (data.collection === 'edital' && (typeof row.materia !== 'string' || !row.materia.trim() || typeof row.titulo !== 'string')) {
        throw new Error('Cada tópico do edital precisa de id, materia e titulo.');
      }
      const clean = resetImportedDocument(data.collection, row);
      if (JSON.stringify(clean).length > 150000) throw new Error('Documento acima de 150 mil caracteres.');
      return clean;
    });
    const collection = workspaceCollection(data.id, data.collection);
    let created = 0;
    for (const row of rows) if (await write(entities, collection, row.id, row, true)) created++;
    return { created, skipped: rows.length - created };
  });

const bankFilter = z.object({ id: accountId, topicId: documentId, chapter: z.string().trim().min(1).max(120) }).strict();

async function selectBank(entities, { id, topicId, chapter }) {
  await requireAccount(entities, id);
  const target = await unique(entities, workspaceCollection(id, 'edital'), topicId);
  if (!target) throw new Error('Escolha um assunto já cadastrado nesta conta.');
  const normalized = chapter.trim().toUpperCase();
  const topic = await decode(entities, target);
  const excluded = new Set((await pageAll(entities.ClaudeDocument, { collection: 'questoes_excluidas' })).map(row => row.legacy_id));
  const records = await loadDocuments(entities, 'questoes');
  return records.filter(row => String(row.cap || '').trim().toUpperCase() === normalized
    && !excluded.has(row.id) && !row.anulada && !row.anulado && !row.foraEdital && !row.foraNivel
    && typeof row.enunciado === 'string' && row.enunciado.trim() && typeof row.gabarito === 'string' && row.gabarito.trim())
    .map(row => bankQuestion(row, topic));
}

export const previewStudyBank = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .validator(bankFilter)
  .handler(async ({ context, data }) => (await selectBank(admin(context), data)).map(({ id, code, enunciado }) => ({ id, code, enunciado })));

export const importStudyBank = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(bankFilter.extend({ questionIds: z.array(documentId).min(1).max(50) }))
  .handler(async ({ context, data }) => {
    const entities = admin(context);
    const available = new Map((await selectBank(entities, data)).map(row => [row.id, row]));
    const ids = [...new Set(data.questionIds)];
    if (ids.some(id => !available.has(id))) throw new Error('Atualize a prévia e confira sua seleção.');
    let created = 0;
    for (const id of ids) if (await write(entities, workspaceCollection(data.id, 'questoes'), id, available.get(id), true)) created++;
    return { created, skipped: ids.length - created };
  });
// Reuse the same authenticated catalog and per-account material partitions as the study gate.
export async function loadCognitionCatalog(context) {
  await requireArchitectAccess(context);
  const { user } = context;
  const uid = accountId.parse(user.id);
  const entities = context.getBase44().asServiceRole.entities;
  const collection = name => user.role === 'admin' ? name : workspaceCollection(uid, name);
  const edital = await loadDocuments(entities, collection('edital'));
  // Resolve exactly the app's IDs, including its existing virtual Office subtópicos.
  const { QB_DATA } = adaptStudy({ edital }, user);
  return {
    topics: new Map(QB_DATA.studySubjects.flatMap(subject =>
      subject.topics.map(topic => [topic.id, {
        id: topic.id, title: String(topic.title || topic.id).slice(0, 240), subjectId: subject.id, subject: String(subject.name).slice(0, 120),
      }]))),
    async sources(topic, preferredId) {
      const materials = await loadDocuments(entities, collection('materiais'));
      return ganSourcePassages(materials.map(({ id, titulo, topicos, referenceText, textoExtraido, texto_extraido, texto, conteudo }) =>
        ({ id, titulo, topicos, referenceText, textoExtraido, texto_extraido, texto, conteudo })),
      { topicId: topic.id, targetNodeLabel: topic.title, preferredId });
    },
  };
}
