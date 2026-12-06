import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeStrength, overallErrorRate, planTaskScope, planTaskStrength, planTaskStrengths } from '../src/lib/plan-task-strength.js';

const topic = (id, num, correct = 0, wrong = 0) => ({ id, num, title: 'Assunto ' + num, correct, wrong, blank: 0 });
const subjects = [
  { id: 'lg', short: 'LG', name: 'Linguística', topics: [
    topic('lg-4-1', '4.1', 9, 1), topic('lg-4-2', '4.2', 10, 0), topic('lg-6-1', '6.1', 19, 1),
    topic('lg-6-2', '6.2', 2, 1), topic('lg-7-1', '7.1'), topic('lg-7-2', '7.2', 3, 9), topic('lg-7-3', '7.3', 2, 10),
    topic('lg-8', '8', 4, 4),
  ] },
  { id: 'rf', short: 'RF', name: 'Reconhecimento de Fala, Transcrição e IA', topics: [
    topic('rf-4-1', '4.1', 5, 5), topic('rf-4-2', '4.2', 6, 4), topic('rf-4-3', '4.3'),
  ] },
  { id: 'da', short: 'DA', name: 'Direito Administrativo e Administração Pública', topics: [topic('da-2', '2', 20, 20)] },
];
const ids = scope => scope.topics.map(t => t.id);

test('o código no início do título aponta o assunto, a faixa ou a matéria', () => {
  assert.deepEqual(ids(planTaskScope({ title: '1 · LG 6.1 · Gêneros discursivos e tipos textuais' }, subjects)), ['lg-6-1']);
  assert.deepEqual(ids(planTaskScope({ title: 'LG 7.2–7.3 · Oralidade, escrita e português brasileiro' }, subjects)), ['lg-7-2', 'lg-7-3']);
  assert.deepEqual(ids(planTaskScope({ title: '5 · LG 4–7 · Teste de retenção' }, subjects)), ['lg-4-1', 'lg-4-2', 'lg-6-1', 'lg-6-2', 'lg-7-1', 'lg-7-2', 'lg-7-3']);
  assert.deepEqual(ids(planTaskScope({ title: '7 · RF 4 · Questões inéditas' }, subjects)), ['rf-4-1', 'rf-4-2', 'rf-4-3']);
  const materia = planTaskScope({ title: '1 · LG · Estudo teórico da lacuna prioritária' }, subjects);
  assert.equal(materia.scope, 'subject');
  assert.equal(materia.subject.id, 'lg');
});

test('tópico gravado na meta vence o título; sem código, vale a matéria da meta', () => {
  assert.deepEqual(ids(planTaskScope({ title: 'LG 6.1 · Outro', raw: { topicId: 'rf-4-2' } }, subjects)), ['rf-4-2']);
  const semCodigo = planTaskScope({ title: '8 · Ato administrativo · Questões', subject: 'Direito Administrativo e Administração Pública' }, subjects);
  assert.equal(semCodigo.scope, 'subject');
  assert.equal(semCodigo.subject.id, 'da');
});

test('meta sem assunto mensurável fica sem força, sem adivinhar', () => {
  assert.equal(planTaskScope({ title: 'Após bloco 1 · Recuperação ativa: itens', subject: '' }, subjects), null);
  assert.equal(planTaskScope({ title: 'CP 11 · Conferir primeira passada', subject: 'Ciência Política' }, subjects), null);
  assert.equal(planTaskScope({ title: 'LG 99 · Assunto fora do edital', subject: 'Linguística' }, subjects), null);
  assert.equal(planTaskStrength({ title: 'Direitos autorais e ética em IA' }, subjects), null);
});

test('o sinal segue o critério do Navegador e o mínimo cresce com a faixa', () => {
  const geral = overallErrorRate(subjects);
  const forte = planTaskStrength({ title: 'LG 6.1 · Gêneros' }, subjects, geral);
  assert.deepEqual([forte.sinal, forte.valid, forte.minimo, Math.round(forte.accuracy)], ['forte', 20, 8, 95]);
  const fraco = planTaskStrength({ title: 'LG 7.2–7.3 · Oralidade' }, subjects, geral);
  assert.deepEqual([fraco.sinal, fraco.valid, fraco.minimo], ['fraco', 24, 16]);
  const pouco = planTaskStrength({ title: 'LG 6.2 · Intertextualidade' }, subjects, geral);
  assert.deepEqual([pouco.sinal, pouco.valid, pouco.minimo], ['insuficiente', 3, 8]);
  assert.equal(planTaskStrength({ title: 'RF 4 · Lacunas' }, subjects, geral).minimo, 24);
  assert.equal(planTaskStrength({ title: 'LG · Conferência final' }, subjects, geral).minimo, 30);
  assert.equal(planTaskStrength({ title: 'RF 4.3 · Segurança' }, subjects, geral).valid, 0);
});

test('o selo diz o sinal, a taxa e o tamanho da amostra', () => {
  const geral = overallErrorRate(subjects);
  const texto = title => describeStrength(planTaskStrength({ title }, subjects, geral));
  assert.equal(texto('LG 6.1 · Gêneros').short, 'Forte · 95%');
  assert.match(texto('LG 6.1 · Gêneros').detail, /^LG 6\.1: 95% de acertos em 20 respostas válidas\. Forte:/);
  assert.equal(texto('LG 6.2 · Intertextualidade').short, '67% · amostra 3/8');
  assert.match(texto('LG 6.2 · Intertextualidade').detail, /faltam 5 respostas para avaliar/);
  assert.equal(texto('RF 4.3 · Segurança').short, 'Sem respostas');
  assert.match(texto('LG · Conferência final').detail, /^Matéria Linguística:/);
});

test('o mapa por id só traz as metas com força calculável', () => {
  const tasks = [
    { id: 'a', title: 'LG 6.1 · Gêneros', subject: 'Linguística' },
    { id: 'b', title: 'Após bloco 1 · Recuperação ativa: itens', subject: '' },
    { id: 'c', title: 'LG 6.1 · Gêneros', subject: 'Linguística' },
  ];
  const map = planTaskStrengths(tasks, subjects);
  assert.deepEqual([...map.keys()], ['a', 'c']);
  assert.equal(map.get('a'), map.get('c'));
});
