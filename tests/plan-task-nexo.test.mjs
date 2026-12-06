import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEXO_TASK_TYPE, nexoPracticeContext, planTaskNexo } from '../src/lib/plan-task-nexo.js';
import { planTaskTarget } from '../src/lib/plan-task-target.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('meta do tipo prática é reconhecida e só ganha atalho quando o assunto tem prática no NEXO', () => {
  const task = { id: 't1', type: NEXO_TASK_TYPE, subjectId: 'lg' };
  const withPractice = planTaskNexo(task, 'lg-3-4', false);
  assert.equal(withPractice.isPractice, true);
  assert.equal(withPractice.shortcut?.visualLabEntry, true);

  const without = planTaskNexo(task, 'lg-9-9', true);
  assert.equal(without.isPractice, true);
  assert.equal(without.shortcut, null);

  assert.equal(planTaskNexo(task, null, true).shortcut, null);
  assert.deepEqual(planTaskNexo(null, 'lg-3-4', true), { isPractice: false, shortcut: null });
});

test('prática que depende de mapa só aparece quando o assunto tem mapa', () => {
  const task = { id: 't2', type: 'estudo', subjectId: 'lg' };
  assert.equal(planTaskNexo(task, 'lg-2', false).shortcut, null);
  const mapped = planTaskNexo(task, 'lg-2', true);
  assert.equal(mapped.isPractice, false);
  assert.ok(mapped.shortcut);
});

test('contexto da prática leva matéria, assunto e origem, e só marca visualLabEntry quando o atalho pede', () => {
  const task = { id: 't3', type: NEXO_TASK_TYPE, subjectId: 'lp' };
  assert.deepEqual(nexoPracticeContext(task, 'lg-3-4', { visualLabEntry: true }, 'tarefa de seg'),
    { subjectId: 'lp', topicId: 'lg-3-4', origin: 'tarefa de seg', visualLabEntry: true });
  assert.deepEqual(nexoPracticeContext(task, 'lp-2', { visualLabEntry: false }, 'tarefa de ter'),
    { subjectId: 'lp', topicId: 'lp-2', origin: 'tarefa de ter' });
});

test('título com prefixo "Prática NEXO:" ainda encontra o assunto da meta', () => {
  const subjects = [{ id: 'lg', name: 'Linguística', topics: [
    { id: 'lg-3-4', num: '3.4', title: 'Coesão referencial' }, { id: 'lg-3-5', num: '3.5', title: 'Coesão sequencial' },
  ] }];
  for (const title of ['Prática NEXO: Coesão referencial', 'Prática visual NEXO – 3.4 Coesão referencial', 'NEXO - Coesão referencial', 'Prática: 3.4']) {
    assert.equal(planTaskTarget({ subjectId: 'lg', title }, subjects), 'lg-3-4', title);
  }
});

test('Prática NEXO é a quarta família do planejamento, com tipo, cor e tela ligados', () => {
  const card = read('src/components/qb/planning/TaskCard.jsx');
  assert.match(card, /\{ id: 'pratica', label: 'Prática NEXO'/);
  assert.match(card, /pratica: \{ label: 'Prática NEXO', icon: 'network', family: 'pratica' \}/);
  assert.match(read('src/components/qb/core/Icon.jsx'), /"network":/);

  const css = read('src/index.css');
  assert.equal(css.match(/--task-pratica:/g)?.length, 3, 'token nos temas escuro, claro e .qb-ink');
  assert.match(css, /\[data-family="pratica"\] \{ --task-tone: var\(--task-pratica\); \}/);

  const screen = read('src/components/qb/screens/PlanScreen.jsx');
  assert.match(screen, /useAccountPilotAccess\(Boolean\(nexo\.shortcut\)\)/);
  assert.match(screen, /'visual-lab'\)/);
});
