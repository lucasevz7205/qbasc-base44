import assert from 'node:assert/strict';
import test from 'node:test';
import { computeGanKeyMix, normalizeGanConfrontation } from '../src/lib/mindmap-gan.js';
import { approveGanReview, canAutoApproveGan, ganReviewDraft, ganReviewEntries, ganReviewQuality, runGanRound } from '../src/lib/gan-review.js';
import { buildGanQuestionRecord } from '../src/lib/gan-queue.js';

const node = { id: 'n', label: 'Governança' };
const map = { nodes: [node] };
const chosen = { id: 'm', title: 'Gestão pública', topicId: 't' };
const candidate = {
  mapaNoId: 'n', enunciado: 'As competências da unidade consultiva incluem decidir sobre a execução do orçamento.',
  gabarito: 'E', mecanismo: 'F3',
  comentario: 'A regra de organização administrativa atribui a decisão ao dirigente. A assessoria jurídica apenas recomenda providências e não possui poder decisório próprio.',
  correcaoMinima: 'A competência decisória pertence ao dirigente da instituição.',
  trechoDecisivo: 'Compete ao dirigente decidir.',
};
const correctCandidate = {
  ...candidate,
  enunciado: 'A competência decisória para executar o orçamento pertence ao dirigente da instituição.',
  gabarito: 'C', mecanismo: 'V1',
  correcaoMinima: 'Atribuir a competência decisória à unidade consultiva (F3).',
};
const rejection = {
  index: 0, veredicto: 'REJEITADA', scoreRealismo: 54, gabaritoDiscriminador: 'C',
  falhasDetectadas: ['Possível ambiguidade'], criticaAdversaria: 'Confira o alcance da competência no regulamento.',
};

test('lote inteiro bloqueado mantém enunciado, escore, os dois gabaritos e a recomendação', () => {
  const result = normalizeGanConfrontation([candidate], [rejection], map);
  assert.equal(result.aprovadas.length, 0);
  assert.equal(result.bloqueadas.length, 1);
  const [entry] = ganReviewEntries(node, result, true);
  assert.equal(entry.status, 'pending');
  assert.equal(entry.item.enunciado, candidate.enunciado);
  assert.equal(entry.item.ganScore, 54);
  assert.equal(entry.item.veredictoDiscriminador, 'REJEITADA');
  assert.equal(entry.item.gabaritoGerador, 'E');
  assert.equal(entry.item.gabaritoDiscriminador, 'C');
  assert.match(entry.item.criticaAdversaria, /regulamento/);
  assert.match(entry.item.motivosConfronto.join(' '), /Escore de realismo abaixo do mínimo/);
});

test('escore ausente e enunciados frágeis ou duplicados aparecem bloqueados no relatório', () => {
  const approved = { ...rejection, veredicto: 'APROVADA', gabaritoDiscriminador: 'E' };
  const result = normalizeGanConfrontation(
    [candidate, { ...candidate }, { ...candidate, enunciado: 'Curto' }],
    [{ ...approved, scoreRealismo: null }, { ...approved, index: 1, scoreRealismo: 76 }, { ...approved, index: 2, scoreRealismo: 80 }], map,
  );
  assert.equal(result.aprovadas.length, 0);
  assert.equal(result.bloqueadas.length, 3);
  assert.equal(result.questoes[0].ganScore, null);
  assert.match(result.questoes[1].motivosConfronto.join(' '), /repetido/);
  assert.match(result.questoes[2].motivosConfronto.join(' '), /incompleto/);
  assert.equal(result.resumoConfronto.mediaScoreGan, 78);
});

test('validação manual pode aprovar um item divergente e preserva o diagnóstico da IA como histórico', () => {
  const [item] = normalizeGanConfrontation([candidate], [rejection], map).bloqueadas;
  const draft = ganReviewDraft(item);
  assert.equal(ganReviewQuality(draft).problems.length, 0);
  const approved = approveGanReview(item, draft);
  const record = buildGanQuestionRecord(approved, { chosen, node });
  assert.equal(record.statusConfronto, 'aprovada_manual');
  assert.equal(record.revisaoManual.statusAnterior, 'divergencia_bloqueada');
  assert.equal(record.veredictoDiscriminador, 'REJEITADA');
  assert.equal(record.gabaritoDiscriminador, 'C');
  assert.equal(record.gabarito, 'E');
  assert.ok(record.tags.includes('Aprovada em revisão manual'));
});

test('aprovação manual exige o portão de qualidade e detecta duplicação no banco', () => {
  const [item] = normalizeGanConfrontation([candidate], [rejection], map).bloqueadas;
  const draft = ganReviewDraft(item);
  assert.throws(() => approveGanReview(item, { ...draft, key: 'C' }), /mecanismo.*não combina/);
  assert.throws(() => approveGanReview(item, { ...draft, correcaoMinima: '' }), /Falta a correção mínima/);
  assert.throws(() => approveGanReview(item, draft, [{ id: 'outro', statement: draft.statement.toUpperCase() }]), /Já existe/);
});

test('revisão manual grava item Certo com a falsificação vazia ou breve', () => {
  const [item] = normalizeGanConfrontation([correctCandidate], [rejection], map).bloqueadas;
  for (const correcaoMinima of ['', 'Item correto.']) {
    const draft = { ...ganReviewDraft(item), correcaoMinima };
    assert.deepEqual(ganReviewQuality(draft).problems, []);
    const record = buildGanQuestionRecord(approveGanReview(item, draft), { chosen, node });
    assert.equal(record.statusConfronto, 'aprovada_manual');
    assert.equal(record.gabarito, 'C');
    assert.equal(record.correcaoMinima, correcaoMinima);
  }
});

test('revisão GAN aprova questão com comentário vazio, curto ou repetido', () => {
  const [item] = normalizeGanConfrontation([candidate], [rejection], map).bloqueadas;
  const draft = ganReviewDraft(item);
  for (const explanation of ['', 'Muito curto.', draft.statement]) {
    const review = { ...draft, explanation, basis: explanation };
    assert.deepEqual(ganReviewQuality(review).problems, []);
    const approved = approveGanReview(item, review);
    assert.equal(approved.statusConfronto, 'aprovada_manual');
    assert.equal(approved.comentario, explanation);
  }
});

test('lote mantém propostas pendentes e identifica as questões já gravadas', () => {
  const result = normalizeGanConfrontation([candidate], [rejection], map);
  const [pending] = ganReviewEntries(node, result, true);
  assert.equal(pending.status, 'pending');
  assert.equal(pending.record, undefined);
  assert.equal(ganReviewEntries(node, result, false)[0].status, 'report');
  const record = buildGanQuestionRecord(approveGanReview(pending.item, ganReviewDraft(pending.item)), { chosen, node });
  const [saved] = ganReviewEntries(node, { ...result, registros: [record] }, true);
  assert.equal(saved.status, 'saved');
  assert.equal(saved.record, record);
});

test('aprovação automática exige escore a partir de 80, nó exato e consenso cego', () => {
  const blind = { ...rejection, veredicto: 'APROVADA', gabaritoDiscriminador: 'E', falhasDetectadas: [] };
  const result = normalizeGanConfrontation([candidate], [{ ...blind, scoreRealismo: 82 }], map);
  const item = { ...result.questoes[0], fundamentacaoCega: { verificacao: 'trecho_localizado' } };
  assert.equal(canAutoApproveGan(item, 'n'), true);
  assert.equal(canAutoApproveGan({ ...item, ganScore: 80 }, 'n'), true);
  assert.equal(canAutoApproveGan({ ...item, ganScore: 79 }, 'n'), false);
  assert.equal(canAutoApproveGan(item, 'outro'), false);
  assert.equal(canAutoApproveGan({ ...item, fundamentacaoCega: { verificacao: 'sem_fonte' } }, 'n'), true);
  assert.equal(canAutoApproveGan({ ...item, fundamentacaoCega: { verificacao: 'trecho_nao_localizado' } }, 'n'), false);
  assert.equal(canAutoApproveGan({ ...item, statusConfronto: 'refinada_gan' }, 'n'), false);
  assert.equal(canAutoApproveGan(item, 'n', [{ id: 'preexistente', statement: item.enunciado }]), false);
  const correctResult = normalizeGanConfrontation([correctCandidate], [{ ...blind, scoreRealismo: 97, gabaritoDiscriminador: 'C' }], map);
  const trueItem = { ...correctResult.questoes[0], fundamentacaoCega: item.fundamentacaoCega };
  assert.equal(canAutoApproveGan(trueItem, 'n'), true);
  assert.equal(canAutoApproveGan({ ...trueItem, correcaoMinima: 'Item correto.' }, 'n'), false);
  const wrongNode = normalizeGanConfrontation([{ ...candidate, mapaNoId: 'fora' }], [{ ...blind, scoreRealismo: 97 }], map, { targetNodeId: 'n' });
  assert.equal(canAutoApproveGan({ ...wrongNode.questoes[0], fundamentacaoCega: item.fundamentacaoCega }, 'n'), false);
});

test('computeGanKeyMix equilibra gabaritos C/E e compensa viés para Certos nos lotes ímpares', () => {
  assert.deepEqual(computeGanKeyMix(2, false), { C: 1, E: 1 });
  assert.deepEqual(computeGanKeyMix(3, false), { C: 2, E: 1 });
  assert.deepEqual(computeGanKeyMix(3, true), { C: 1, E: 2 });
  assert.deepEqual(computeGanKeyMix(1, true), { C: 0, E: 1 });
});

test('a rodada GAN continua após falhas e repõe somente as propostas faltantes', async () => {
  const parts = ['A', 'B', 'C', 'D', 'E'].map(id => ({ target: { id }, count: 4 }));
  const calls = [];
  const result = await runGanRound(parts, async (target, count) => {
    calls.push([target.id, count]);
    if (calls.length === 1) return { falha: { etapa: 'confronto', mensagem: 'Julgamentos incompletos.' } };
    if (calls.length === 2) throw new Error('Conexão interrompida.');
    const questoes = Array.from({ length: calls.length === 3 ? 3 : count }, (_, i) => ({ id: calls.length + '-' + i }));
    return { questoes, registros: questoes.slice(0, 1) };
  }, () => false);

  assert.deepEqual(calls, [['A', 4], ['B', 4], ['C', 4], ['D', 4], ['E', 4], ['A', 4], ['B', 4], ['C', 1]]);
  assert.equal(result.entries.length, 20);
  assert.equal(result.entries.filter(entry => entry.status === 'saved').length, 6);
});

test('a rodada GAN encerra após uma reposição por lote', async () => {
  let calls = 0;
  const result = await runGanRound([{ target: node, count: 4 }], async () => {
    calls++;
    return { questoes: [] };
  }, () => false);
  assert.equal(calls, 2);
  assert.equal(result.entries.length, 0);
});

test('rodada pessoal repõe as questões que não foram gravadas após o confronto', async () => {
  const parts = ['A', 'B', 'C', 'D', 'E'].map(id => ({ target: { id }, count: 4 }));
  const calls = [];
  const result = await runGanRound(parts, async (target, count) => {
    calls.push([target.id, count]);
    const questoes = Array.from({ length: count }, (_, i) => ({ id: calls.length + '-' + i }));
    const ready = calls.length <= 5 ? (target.id === 'A' ? 2 : 0)
      : calls.length <= 10 ? count - 1 : count;
    return { questoes, registros: questoes.slice(0, ready) };
  }, () => false, { targetSaved: true });

  assert.deepEqual(calls, [
    ['A', 4], ['B', 4], ['C', 4], ['D', 4], ['E', 4],
    ['A', 2], ['B', 4], ['C', 4], ['D', 4], ['E', 4],
    ['A', 1], ['B', 1], ['C', 1], ['D', 1], ['E', 1],
  ]);
  assert.equal(result.entries.filter(entry => entry.status === 'saved').length, 20);
  assert.equal(result.entries.filter(entry => entry.status === 'pending').length, 23);
});

test('rodada pessoal respeita orçamento e não insiste em nó sem fonte', async () => {
  const noSource = { id: 'sem-fonte' };
  const parts = [{ target: noSource, count: 4 }, { target: node, count: 4 }, { target: noSource, count: 2 }];
  const calls = [];
  const result = await runGanRound(parts, async target => {
    calls.push(target.id);
    if (target === noSource) {
      return { falha: { etapa: 'contexto', codigo: 'fonte-insuficiente', mensagem: 'Sem texto para este nó.' } };
    }
    return { questoes: [{ id: String(calls.length) }] };
  }, () => false, { targetSaved: true });

  assert.deepEqual(calls, [noSource.id, node.id, node.id, node.id]);
  assert.equal(result.entries.length, 3);
  assert.ok(result.entries.every(entry => entry.status === 'pending'));
  assert.match(result.failure, /Sem texto para este nó/);
});

test('rodada pessoal respeita descarte durante uma reposição', async () => {
  let calls = 0;
  let discard = false;
  const result = await runGanRound([{ target: node, count: 4 }], async () => {
    calls++;
    if (calls === 2) discard = true;
    return { questoes: [{ id: String(calls) }] };
  }, () => discard, { targetSaved: true });

  assert.equal(calls, 2);
  assert.equal(result, null);
});