import fs from 'node:fs';
import path from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { loadCentralKits } from '../src/lib/kits/central-kits.js';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/lib/')) {
      return nextResolve(new URL('../src/lib/' + specifier.slice(6) + '.js', import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { adaptStudy } = await import('../src/lib/qb-real-model.js');
hooks.deregister();

function readKitModulesFromDisk() {
  const root = new URL('../src/data/kits/', import.meta.url);
  const rootPath = fileURLToPath(root);
  const modules = {};

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/^(mapa|cartoes|itens)\.json$/i.test(entry.name)) {
        const rel = path.relative(rootPath, full).replace(/\\/g, '/');
        modules[`../../data/kits/${rel}`] = { default: JSON.parse(fs.readFileSync(full, 'utf8')) };
      }
    }
  }

  walk(rootPath);
  return modules;
}

// (09/12) Antes: "central-kits carrega da-10-1 completo no adaptStudy preservando respostas existentes"
// (mapa 124 nós, 93 cartões, 107 questões do kit). Lucas pediu para retirar lg-4, lg-5 e da-10-1 da central
// ("LG 4 e 5 foram feitos já. DA 10-1 também."). Os arquivos continuam em src/data/kits.
test('lg-4, lg-5 e da-10-1 saem da central e o que está gravado no banco continua', () => {
  const centralKitModules = readKitModulesFromDisk();
  const loaded = loadCentralKits(centralKitModules);
  for (const topico of ['lg-4', 'lg-5', 'da-10-1']) {
    assert.equal(loaded.revisions.some(r => r.topico === topico), false, `${topico} não deve carregar mapa nem cartões`);
    assert.equal(loaded.questions.some(q => q.topico === topico), false, `${topico} não deve carregar questões`);
  }
  assert.ok(loaded.revisions.some(r => r.topico === 'lg-4-1'), 'os subkits do lg-4 continuam');
  assert.ok(loaded.revisions.some(r => r.topico === 'lg-5-1'), 'os subkits do lg-5 continuam');

  const records = {
    edital: [
      { id: 'da-10-1', sigla: 'DA', materia: 'Direito Administrativo', num: '10.1', titulo: 'Licitação pública', ordem: 1, materiaOrdem: 1, caps: ['da-10-1'] },
    ],
    questoes: [
      { id: 'da101-01', topico: 'da-10-1', enunciado: 'Questão gravada no Base44', gabarito: 'E' },
    ],
    respostas: [
      { qid: 'da101-01', acertos: 1, erros: 0, brancos: 0, tentativas: 1, ultimaMarcada: 'E', gabaritoUsado: 'E', hist: [{ em: '2026-11-21T12:00:00Z', ok: true, c: 3 }] },
    ],
    revisao: [],
  };
  const adapted = adaptStudy(records, { role: 'admin', full_name: 'Lucas' }, new Date('2026-11-21T15:00:00Z'), { centralKitModules });
  const daTopic = adapted.QB_EDITAL.subjects.flatMap(s => s.topics).find(t => t.id === 'da-10-1');
  const daBank = adapted.QB_DATA.questionBank.filter(q => q.topicId === 'da-10-1');
  assert.equal(adapted.QB_DATA.flashcards.filter(c => c.topicId === 'da-10-1').length, 0);
  assert.equal(daBank.length, 1);
  assert.equal(daTopic.correct, 1);
  assert.equal(daBank[0].response?.ultimaMarcada, 'E');
});

test('registros do Base44 têm precedência sobre kits locais e não são sobrescritos', () => {
  const centralKitModules = readKitModulesFromDisk();
  const records = {
    edital: [
      { id: 'da-10-1', sigla: 'DA', materia: 'Direito Administrativo', num: '10.1', titulo: 'Licitação pública', ordem: 1, materiaOrdem: 1, status: 'reviewing' },
    ],
    questoes: [
      { id: 'da101-01', topico: 'da-10-1', enunciado: 'Enunciado customizado do Base44', gabarito: 'C' },
    ],
    revisao: [
      { id: 'da-10-1.base44', topico: 'da-10-1', mapa: { centro: 'Mapa Base44', ramos: [{ id: 'b1', t: 'Nó Base44' }] }, cartoes: [{ id: 'c-base44', q: 'P?', a: 'R!' }] },
    ],
  };

  const adapted = adaptStudy(records, { role: 'admin' }, new Date('2026-11-21T15:00:00Z'), { centralKitModules });
  const daMap = adapted.QB_DATA.mindMaps.find(m => m.topicId === 'da-10-1');
  const daCards = adapted.QB_DATA.flashcards.filter(c => c.topicId === 'da-10-1');
  const daQ1 = adapted.QB_DATA.questionBank.find(q => q.id === 'da101-01');
  const daTopic = adapted.QB_EDITAL.subjects.flatMap(s => s.topics).find(t => t.id === 'da-10-1');

  assert.equal(daMap.title, 'Mapa Base44');
  assert.equal(daCards.length, 1);
  assert.equal(daQ1.statement, 'Enunciado customizado do Base44');
  assert.equal(daQ1.key, 'C');
  assert.equal(daTopic.status, 'reviewing');
});

test('DA 8.1 mantém o mapa e os cartões do kit depois de gravar um flashcard de nó', () => {
  const topicId = 'da-8-1';
  const centralKitModules = readKitModulesFromDisk();
  const records = {
    edital: [{ id: topicId, sigla: 'DA', materia: 'Direito Administrativo', num: '8.1', titulo: 'Nova Governança Pública' }],
    revisao: [],
  };
  const load = () => adaptStudy(records, { role: 'admin' }, new Date('2026-11-22T22:55:00Z'), { centralKitModules }).QB_DATA;
  const before = load();
  const map = before.mindMaps.find(entry => entry.topicId === topicId);
  assert.equal(map.nodes.filter(node => node.parent !== null).length, 31);
  const target = map.nodes.find(node => node.id === 'da-8-1::da-8-1.mapa::0.0.0');
  assert.ok(target);
  const cardId = 'node-card-e5258708-882c-41bf-b290-0a51ad41015f';
  records.revisao.push({ id: cardId, topico: topicId, cartoes: [{ id: cardId, q: 'Qual é o paradigma posterior à NPM?', a: 'Nova Governança Pública.', mapaNoId: target.id }] });
  const after = load();
  assert.deepEqual(after.mindMaps.find(entry => entry.topicId === topicId), map);
  const cards = after.flashcards.filter(card => card.topicId === topicId);
  assert.equal(cards.length, 40); // (auditoria 09/12) era 29
  assert.equal(cards.find(card => card.id === cardId)?.node, target.id);
});

test('central-kits usa import.meta.glob para empacotar src/data/kits no Vite', () => {
  const src = fs.readFileSync(new URL('../src/lib/kits/central-kits.js', import.meta.url), 'utf8');
  assert.match(src, /import\.meta\.glob\(['"]\.\.\/\.\.\/data\/kits\/\*\*\/\{mapa,cartoes,itens\}\.json['"]/);
});

test('RF 1.5 e RF 1.6 são assuntos distintos e mantêm as respostas e os cartões legados', () => {
  const centralKitModules = readKitModulesFromDisk();
  const ids = ['rf-1', 'rf-1-5', 'rf-1-6'];
  const edital = ids.map((id, ordem) => ({
    id, sigla: 'RF', materia: 'Reconhecimento de fala', ordem, materiaOrdem: 1, caps: [id],
    num: ['1', '1.5', '1.6'][ordem], titulo: ['Reconhecimento de fala', 'Pontuação e capitalização', 'ASR em português brasileiro'][ordem],
  }));
  const respostas = ['rf-1-q15', 'rf-1-q16'].map(qid => ({
    qid, acertos: 1, erros: 0, brancos: 0, tentativas: 1, ultimaMarcada: 'E', gabaritoUsado: 'E',
  }));
  const { QB_DATA, QB_EDITAL } = adaptStudy({ edital, respostas }, { role: 'user' }, new Date('2026-12-02T12:00:00Z'), { centralKitModules });
  const counters = QB_EDITAL.subjects.flatMap(s => s.topics);
  const cardOwner = id => QB_DATA.flashcards.filter(c => c.id === id).map(c => c.topicId);
  for (const [topic, legacyQuestion, legacyCard, cards, questions] of [
    ['rf-1-5', 'rf-1-q15', 'rf-1-c16-a', 38, 34],
    ['rf-1-6', 'rf-1-q16', 'rf-1-c17-a', 40, 44],
  ]) {
    const map = QB_DATA.mindMaps.find(m => m.topicId === topic);
    const bank = QB_DATA.questionBank.filter(q => q.topicId === topic);
    assert.equal(map.nodes.filter(n => n.parent === map.id).length, 6);
    assert.equal(bank.length, questions);
    assert.equal(QB_DATA.flashcards.filter(c => c.topicId === topic).length, cards);
    assert.equal(bank.find(q => q.id === legacyQuestion).response.ultimaMarcada, 'E');
    assert.deepEqual(cardOwner(legacyCard), [topic]);
    assert.equal(counters.find(t => t.id === topic).correct, 1);
  }
  assert.equal(QB_DATA.questionBank.filter(q => q.topicId === 'rf-1').length, 20);
  assert.ok(QB_DATA.questionBank.some(q => q.id === 'rf-1-q17' && q.topicId === 'rf-1'));
});

test('TI 1.1 aparece em Estudo e no Treinar mesmo se o edital só contém o agrupador TI 1', () => {
  const centralKitModules = readKitModulesFromDisk();
  const parent = { id: 'ti-1', sigla: 'TI', materia: 'Tecnologia da Informação', num: '1', titulo: 'Microsoft 365', status: 'revisando' };
  const question = { id: 'legacy-office', cap: 'TI-1', topico: 'ti-1', enunciado: 'Questão do agrupador.', gabarito: 'C' };
  const existing = { edital: [parent], questoes: [question], respostas: [{ qid: question.id, acertos: 1 }] };
  const before = structuredClone(existing);
  const run = (role, records = existing, modules = centralKitModules) =>
    adaptStudy(records, { role }, new Date('2026-12-02T12:00:00Z'), { centralKitModules: modules });
  const { QB_DATA, QB_EDITAL } = run('admin');
  const [ti, word] = QB_DATA.studySubjects.find(s => s.id === 'ti').topics;
  assert.deepEqual([ti.id, ti.status, ti.correct], ['ti-1', 'reviewing', 1]);
  assert.deepEqual([word.id, word.num, word.parentTopicId], ['ti-1-1', '1.1', 'ti-1']);
  assert.match(word.title, /Word/);
  assert.equal(word.resources.cards, 32);
  assert.equal(word.resources.questions, 36);
  assert.equal(QB_DATA.mindMaps.find(m => m.topicId === word.id).nodes.length, 31);
  assert.equal(QB_DATA.questionBank.find(q => q.id === question.id).topicId, ti.id);
  assert.deepEqual(QB_EDITAL.subjects.find(s => s.id === 'ti').topics.map(t => t.id), ['ti-1', 'ti-1-1', 'ti-1-3']);
  const [, , ppt] = QB_DATA.studySubjects.find(s => s.id === 'ti').topics;
  assert.deepEqual([ppt.id, ppt.num, ppt.parentTopicId, ppt.studyOnly], ['ti-1-3', '1.3', 'ti-1', false]);
  assert.match(ppt.title, /PowerPoint/);
  assert.equal(ppt.resources.cards, 97);
  assert.equal(ppt.resources.questions, 84);
  assert.deepEqual(existing, before);
  assert.ok(!run('user').QB_DATA.studySubjects[0].topics.some(t => t.id === word.id));
  assert.equal(run('admin', existing, {}).QB_DATA.studySubjects[0].topics.length, 1);
  const explicit = { ...parent, id: word.id, num: '1.1', titulo: 'Word oficial' };
  const declared = run('admin', { edital: [parent, explicit] });
  assert.deepEqual(declared.QB_EDITAL.subjects[0].topics.filter(t => t.id === word.id).map(t => t.title), ['Word oficial']);
});

test('TI 5.1 carrega os dois itens anteriores e os 17 substitutos aprovados na revisão cega de 14/12', () => {
  const topic = 'ti-5-1';
  const records = { edital: [{ id: topic, materia: 'Tecnologia da Informação', sigla: 'TI',
    num: '5.1', titulo: 'Engenharia de prompts', ordem: 1, materiaOrdem: 1, caps: [topic] }] };
  const { QB_DATA } = adaptStudy(records, { role: 'admin' }, new Date('2026-12-14T15:00:00Z'),
    { centralKitModules: readKitModulesFromDisk() });
  const ids = QB_DATA.questionBank.filter(q => q.topicId === topic).map(q => q.id);
  const expected = ['ti-5-1-astra-q01', 'ti-5-1-astra-q02'];
  for (let n = 1; n <= 18; n++) {
    if (n !== 4) expected.push('ti-5-1-suplemento-20261211-' + String(n).padStart(2, '0'));
  }
  for (const id of expected) assert.equal(ids.filter(value => value === id).length, 1, id);
  assert.ok(!ids.includes('ti-5-1-suplemento-20261211-04'));
});
