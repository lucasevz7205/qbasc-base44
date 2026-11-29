import assert from 'node:assert/strict';
import test from 'node:test';
import { buildNexoActivityCatalog, DIRECT_PROCUREMENT } from '../src/lib/nexo/activity-catalog.js';

const subject = (id, name, topics) => ({ id, name, short: id.toUpperCase(), topics });
const topic = (id, num, title) => ({ id, num, title });
const lg = subject('lg', 'Linguística', [topic('lg-3-1', '3.1', 'Leitura'), topic('lg-3-2', '3.2', 'Ideia principal')]);
const da = subject('da', 'Direito Administrativo', [topic('da-10-1', '', 'Licitações')]);
const rf = subject('rf', 'Reconhecimento de fala', [topic('rf-1-1', '1.1', 'ASR')]);
const activities = [
  { subjectId: 'rf', topicId: 'rf-1-1', modelId: 'old-rf' },
  { subjectId: 'lg', topicId: 'lg-3-2', modelId: 'lg-model' },
  { subjectId: 'lg', topicId: 'lg-3-1', modelId: 'lg-other' },
  { subjectId: 'da', topicId: 'da-99', modelId: 'old-da' },
];
const tasks = [
  { id: 'rf-task', modelId: 'old-rf', title: 'Relacionar etapas', group: 'grupo antigo' },
  { id: 'lg-task', modelId: 'lg-model', title: 'Identificar a ideia central', topicTitle: 'Ideia principal' },
  { id: 'lg-second', modelId: 'lg-model', title: 'Comparar passagens' },
  { id: 'legacy-task', modelId: 'missing-binding', title: 'Tarefa antiga' },
  { id: 'lg-foundation', modelId: 'lg-other', title: 'Leitura' },
  { id: 'da-legacy', modelId: 'old-da', title: 'Capítulo fora do edital' },
];

test('NEXO uses the actual subject and topic order from the Edital, then stable task IDs', () => {
  const result = buildNexoActivityCatalog({
    syllabus: [da, lg, rf], subjects: [rf, da, lg], activities, tasks, directProcurementAvailable: true,
  });
  assert.deepEqual(result.subjects.slice(0, 3).map(group => group.id), ['da', 'lg', 'rf']);
  assert.deepEqual(result.subjects[1].topics.map(entry => entry.id), ['lg-3-1', 'lg-3-2']);
  assert.equal(result.topicByTask.get(DIRECT_PROCUREMENT), 'da-10-1');
  assert.equal(result.topicById.get('da-10-1').num, '10.1');
  assert.match(result.topicById.get('da-10-1').searchTerms, /inexigibilidade/);
  assert.deepEqual(result.topicById.get('lg-3-2').options.map(entry => entry.value), ['lg-task', 'lg-second']);
  assert.equal(result.topicById.get('lg-3-2').options[0].label, 'Ideia principal · Identificar a ideia central');
  assert.equal(result.topicByTask.size, tasks.length + 1);
});

test('NEXO keeps old task IDs clearly outside the syllabus without enabling restricted DA', () => {
  const result = buildNexoActivityCatalog({ syllabus: [lg], subjects: [lg, da, rf], activities, tasks });
  assert.deepEqual(result.subjects.map(group => group.id), ['lg', 'nexo-legado:da', 'nexo-legado:rf', 'nexo-legado:legado']);
  assert.equal(result.topicByTask.get('rf-task'), 'rf-1-1');
  assert.equal(result.topicByTask.get('da-legacy'), 'da-99');
  assert.equal(result.topicByTask.get('legacy-task'), 'nexo-legado');
  assert.match(result.subjects[1].name, /Fora do edital/);
  assert.equal(result.topicByTask.has(DIRECT_PROCUREMENT), false);
});
