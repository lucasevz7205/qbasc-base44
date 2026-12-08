import test from 'node:test';
import assert from 'node:assert/strict';
import { correctionText, decisiveExcerptInStatement, decisiveItemExcerptsInStatement, excerpt, trapConceptDiff } from '../src/lib/trap-concept-diff.js';
import { questionTrap } from '../src/lib/question-feedback.js';

const marked = parts => parts.filter(p => p.changed).map(p => p.text);

test('troca de conceito: marca o termo trocado no item e o certo na correção', () => {
  const statement = 'Uma comissão compara duas propostas.\nJulgue o item.\nA inclusão de integrantes de grupos excluídos nas assembleias insere-se na política de ideias formulada por Anne Phillips.';
  const fix = 'A inclusão de integrantes de grupos excluídos nas assembleias insere-se na política de presença formulada por Anne Phillips.';
  const d = trapConceptDiff(statement, fix);
  assert.equal(d.kind, 'sentence');
  assert.deepEqual(d.removed, ['ideias']);
  assert.deepEqual(d.added, ['presença']);
  assert.deepEqual(marked(d.item), ['ideias']);
  assert.deepEqual(marked(d.correction), ['presença']);
});

test('instrução "Trocar X por Y" marca X no item, sem diferenciar acento ou caixa', () => {
  const d = trapConceptDiff('Os softwares Vao alem da busca por palavras-chave.', "Trocar 'vão além' por 'limitam-se à' (F2).");
  assert.equal(d.kind, 'swap');
  assert.deepEqual(marked(d.item), ['Vao alem']);
  assert.deepEqual(d.added, ['limitam-se à']);
});

test('rótulo antes da frase e código do mecanismo são ignorados', () => {
  const d = trapConceptDiff('A auditoria interna adota abordagem baseada em riscos para planejar suas atividades.',
    'Menor alteração que o tornaria Errado (F3): A auditoria interna adota abordagem baseada em demanda para planejar suas atividades.');
  assert.deepEqual(d.removed, ['riscos']);
  assert.deepEqual(d.added, ['demanda']);
});

test('reescrita ampla não gera destaque', () => {
  assert.equal(trapConceptDiff('Para a eleição de deputados federais, o território é dividido em microrregiões autônomas.',
    'Cada estado e o Distrito Federal constituem, cada um, uma circunscrição eleitoral.'), null);
  assert.equal(trapConceptDiff('O item está correto.', 'O item está correto.'), null);
  assert.equal(trapConceptDiff('', 'Qualquer coisa aqui escrita'), null);
});

test('correção dentro da descrição composta do registro GAN', () => {
  const trap = { description: 'Ponto decisivo / correção mínima: O prazo é de dez dias úteis. · Tese avaliada: x · Parecer do Discriminador Cego: y' };
  assert.equal(correctionText(trap), 'O prazo é de dez dias úteis.');
  assert.equal(correctionText({ correction: 'Própria.', description: 'Outra' }), 'Própria.');
});

test('trecho decisivo literal no item e recorte em volta da marca', () => {
  const parts = decisiveExcerptInStatement('Um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis.', ['x', 'oito nove']);
  assert.deepEqual(marked(parts), ['oito nove']);
  const cut = excerpt(parts, 3);
  assert.equal(cut.cutStart, true);
  assert.equal(cut.cutEnd, true);
  assert.equal(cut.parts.map(p => p.text).join(''), 'cinco seis sete oito nove dez onze doze');
});

test('trecho_decisivo_item destaca 1 ou 2 pedaços literais de até 20 palavras e ignora trecho ausente', () => {
  const statement = 'A CF outorga aos membros do Poder Legislativo da União, dos estados, do Distrito Federal e dos municípios garantias de inviolabilidade e de imunidade formal.';
  const parts = decisiveItemExcerptsInStatement(statement, ['e dos municípios', 'e de imunidade formal']);
  assert.deepEqual(marked(parts), ['e dos municípios', 'e de imunidade formal']);

  // Trecho que não aparece letra por letra no enunciado é ignorado
  assert.equal(decisiveItemExcerptsInStatement(statement, ['e dos municipios']), null);

  // Trecho com mais de 20 palavras é ignorado
  const longPiece = 'A CF outorga aos membros do Poder Legislativo da União, dos estados, do Distrito Federal e dos municípios garantias de inviolabilidade e de imunidade formal';
  assert.equal(decisiveItemExcerptsInStatement(statement, [longPiece]), null);

  // questionTrap preserva trechoDecisivo (da fonte) em evidence e lê trecho_decisivo_item em itemExcerpts
  const trap = questionTrap({
    mecanismo: 'F1',
    trechoDecisivo: 'Art. 29, VIII, CF/88',
    trecho_decisivo_item: ['e dos municípios', 'e de imunidade formal'],
  }, undefined, 'E');
  assert.equal(trap.evidence, 'Art. 29, VIII, CF/88');
  assert.deepEqual(trap.itemExcerpts, ['e dos municípios', 'e de imunidade formal']);
});