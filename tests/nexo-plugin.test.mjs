import test from 'node:test';
import assert from 'node:assert/strict';
import { nexoPractice } from '../src/lib/nexo/plugin-practice.js';
import { REVISION_ACTIVITIES } from '../src/lib/nexo/revision-activities.js';
import { corrigir, treinosDa } from '../src/lib/nexo/kit-practice-engine.js';

test('todos os casos expostos abrem e corrigem com o motor canônico', async () => {
  const catalog = await nexoPractice({ acao: 'listar' }).json();
  assert.ok(catalog.length);
  for (const { atividade, casos } of catalog) {
    const practice = REVISION_ACTIVITIES.find(a => a.modelId === atividade).revision.kitPractice;
    for (let caso = 1; caso <= casos; caso++) {
      const model = treinosDa(practice)[caso - 1];
      const input = { atividade, caso };
      const open = await nexoPractice({ ...input, acao: 'abrir' }).json();
      assert.ok(open.enunciado);
      assert.doesNotMatch(JSON.stringify(open), /"(expected|why|ordemCorreta)":/);
      const items = model.controles ?? model.itens;
      const resposta = model.ordemCorreta ?? items.map(i => String(i.expected));
      const answer = model.ordemCorreta ?? Object.fromEntries(items.map(i => [i.id, i.expected]));
      const result = await nexoPractice({ ...input, acao: 'corrigir', resposta }).json();
      assert.deepEqual(result, corrigir(model, answer));
      assert.equal(result.allCorrect, true);
      assert.equal(nexoPractice({ ...input, acao: 'corrigir', resposta: [] }).status, 400);
    }
  }
});
test('rejeita parâmetros estranhos e demonstra um erro real de ordenação', async () => {
  assert.equal(nexoPractice({ acao: 'listar', email: 'admin' }).status, 400);
  assert.equal(nexoPractice({ acao: 'abrir', atividade: 'ausente' }).status, 404);
  const list = await nexoPractice({ acao: 'listar', topico: 'cp-9' }).json();
  const atividade = list[0].atividade;
  const open = await nexoPractice({ acao: 'abrir', atividade }).json();
  const resposta = open.campos.map(c => c.id);
  const result = await nexoPractice({ acao: 'corrigir', atividade, resposta }).json();
  assert.equal(result.allCorrect, false);
  assert.ok(result.items.some(i => !i.ok && i.expectedWhy));
});
