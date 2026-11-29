import test from 'node:test';
import assert from 'node:assert/strict';
import { casosDaContratacao, classesDaContratacao, conferirClassificacoes, embaralharCasos, indiciosDaContratacao } from '../../kits-complemento/nexo-visual-da-10-1/baralho-misto.js';

test('DA 10.1: baralho único abrange os dois enquadramentos; artigos 74 e 75 fundamentam jogos distintos', () => {
  assert.equal(new Set(casosDaContratacao.map(caso => caso.id)).size, 9);
  assert.equal(casosDaContratacao.filter(caso => caso.classe === 'dispensa').length, 4);
  assert.equal(casosDaContratacao.filter(caso => caso.classe === 'inexigibilidade').length, 4);
  for (const caso of casosDaContratacao) {
    assert.ok(Object.hasOwn(classesDaContratacao, caso.classe));
    assert.match(caso.artigo, caso.classe === 'dispensa' ? /^Art\. 75,/
      : caso.classe === 'inexigibilidade' ? /^Art\. 74,/ : /^Arts\. 74.*75/);
    assert.doesNotMatch(caso.texto, /\b(?:dispensa|inexigibilidade|art\. 7[245])\b/i);
  }
  assert.equal(casosDaContratacao.find(caso => caso.id === 'bomba').classe, 'dispensa');
  assert.equal(casosDaContratacao.find(caso => caso.id === 'sensor').classe, 'inexigibilidade');
  assert.equal(casosDaContratacao.find(caso => caso.id === 'garantia-vencida').classe, 'insuficiente');
  assert.equal(new Set(indiciosDaContratacao.map(indicio => indicio.caso)).size, 9);
  assert.ok(indiciosDaContratacao.every(indicio => !/\b(?:dispensa|inexigibilidade|art\. 7[245])\b/i.test(indicio.texto)));
});

test('DA 10.1: cada rodada embaralha os casos, não as classes em blocos ou alternância fixa', () => {
  const original = casosDaContratacao.map(caso => caso.id);
  const a = embaralharCasos(() => 0);
  const b = embaralharCasos(() => 0.6);
  const classes = rodada => rodada.map(caso => caso.classe);
  assert.deepEqual(a.map(caso => caso.id).sort(), [...original].sort());
  assert.deepEqual(b.map(caso => caso.id).sort(), [...original].sort());
  assert.notDeepEqual(classes(a), classes(b));
  assert.ok(classes(a).some((classe, i, lista) => i > 0 && classe === lista[i - 1]));
  assert.deepEqual(casosDaContratacao.map(caso => caso.id), original);
});

test('DA 10.1: sem correção parcial; detecta escolha incorreta sem perder os acertos de ambos os tipos', () => {
  const rodada = embaralharCasos(() => 0.2);
  const respostas = Object.fromEntries(rodada.map(caso => [caso.id, caso.classe]));
  const indicios = Object.fromEntries(indiciosDaContratacao.map(peca => [peca.caso, peca.id]));
  assert.equal(conferirClassificacoes(rodada, { sensor: 'inexigibilidade' }, {}), null);
  assert.equal(conferirClassificacoes(rodada, respostas, {}), null);
  assert.equal(conferirClassificacoes(rodada, { ...respostas, sensor: 'invalido' }, indicios), null);
  assert.equal(conferirClassificacoes(rodada, respostas, { ...indicios, bomba: indicios.sensor }), null);
  assert.deepEqual(Object.values(conferirClassificacoes(rodada, respostas, indicios)), Array(9).fill({ classe: true, indicio: true }));
  const resultado = conferirClassificacoes(rodada, { ...respostas, bomba: 'inexigibilidade' },
    { ...indicios, enchente: indicios.edital, edital: indicios.enchente });
  assert.deepEqual(resultado.bomba, { classe: false, indicio: true });
  assert.deepEqual(resultado.sensor, { classe: true, indicio: true });
  assert.deepEqual(resultado.enchente, { classe: true, indicio: false });
  assert.equal(Object.values(resultado).filter(item => item.classe && item.indicio).length, 6);
});
