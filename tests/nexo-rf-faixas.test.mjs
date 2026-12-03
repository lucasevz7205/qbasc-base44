import test from 'node:test';
import assert from 'node:assert/strict';
import { RF16 } from '../src/lib/nexo/rf16-practices.js';
import { RF17 } from '../src/lib/nexo/rf17-practices.js';
import { FAIXA_N, objetosRf } from '../src/lib/nexo/anatomy/rf-faixas.mjs';
import { rf16Bench } from '../src/lib/nexo/anatomy/rf16-bench.mjs';
import { rf17Bench } from '../src/lib/nexo/anatomy/rf17-bench.mjs';

const P6 = RF16.practices;
const P7 = RF17.practices;
const primeiroTexto = faixa => faixa.texto.findIndex(Boolean);

test('o estilo de fala muda a onda: lida regular, preparada com pausas, espontânea com mais pausas', () => {
  const faixas = estilo => objetosRf('rf16', P6[2], { modo: 'exemplo', ajustes: { trecho: estilo } }).faixas[0].voz;
  const pausas = onda => onda.slice(0, 30).filter(a => a < 0.1).length;
  assert.equal(pausas(faixas('lida')), 0);
  assert.ok(pausas(faixas('preparada')) > 0);
  assert.ok(pausas(faixas('espontanea')) > pausas(faixas('preparada')));
});

test('no treino de estilos, cada trecho ganha a onda do estilo que o aluno escolheu', () => {
  const { faixas } = objetosRf('rf16', P6[2], { ajustes: { A: 'lida', B: 'preparada', C: 'espontanea' } });
  assert.deepEqual(faixas.map(f => f.rotulo), ['A', 'B', 'C']);
  assert.notDeepEqual(faixas[0].voz, faixas[1].voz);
  assert.notDeepEqual(faixas[1].voz, faixas[2].voz);
  // Sem escolha, as três ondas são iguais e sem texto.
  const vazias = objetosRf('rf16', P6[2], { ajustes: {} }).faixas;
  assert.deepEqual(vazias[0].voz, vazias[2].voz);
  assert.ok(vazias.every(f => primeiroTexto(f) === -1));
});

test('o sotaque pouco representado gera mais erros no texto até o ajuste com a fala do plenário', () => {
  const erros = ajustes => objetosRf('rf16', P6[1], { ajustes }).faixas[0].texto.filter(t => t === 'erro').length;
  assert.ok(erros({ grupoA: 'ignorar', grupoB: 'avaliar' }) > erros({ grupoA: 'adaptar', grupoB: 'avaliar' }));
});

test('a latência é o atraso visível entre a voz e o texto: streaming < quase tempo real < lote', () => {
  const inicio = uso => primeiroTexto(objetosRf('rf17', P7[0], { modo: 'exemplo', ajustes: { uso } }).faixas[0]);
  assert.ok(inicio('streaming') < inicio('quase'));
  assert.ok(inicio('quase') < inicio('lote'));
  // Blocos pequenos mostram o texto antes dos grandes.
  const bloco = tamanho => primeiroTexto(objetosRf('rf17', P7[3], { modo: 'exemplo', ajustes: { bloco: tamanho } }).faixas[0]);
  assert.ok(bloco('pequeno') < bloco('medio'));
  assert.ok(bloco('medio') < bloco('grande'));
});

test('o fim de fala curto corta o segmento na pausa; o intervalo longo atrasa o comando', () => {
  const plenario = intervalo => objetosRf('rf17', P7[2], { ajustes: { plenario: intervalo } }).faixas[0].cortes;
  assert.deepEqual(plenario('curto'), [15]);
  assert.deepEqual(plenario('longo'), []);
  const comando = intervalo => primeiroTexto(objetosRf('rf17', P7[2], { ajustes: { comando: intervalo } }).faixas[1]);
  assert.ok(comando('curto') < comando('medio') && comando('medio') < comando('longo'));
});

test('parcial, revisão e final aparecem em tons diferentes; no ordenar, na ordem em que o aluno deixou', () => {
  const tons = ativas => new Set(objetosRf('rf17', P7[1], { modo: 'exemplo', ativas }).faixas[0].texto.filter(Boolean));
  assert.deepEqual([...tons(1)], ['lo']);
  assert.deepEqual([...tons(2)], ['mid']);
  assert.deepEqual([...tons(3)], ['hi']);
  const sequencia = ordem => objetosRf('rf17', P7[1], { ordem }).faixas[0].texto;
  assert.notDeepEqual(sequencia(['parcial', 'revisao', 'final']), sequencia(['final', 'parcial', 'revisao']));
});

test('o glossário e o léxico aparecem como livro de consulta no vocabulário do RF 1.6', () => {
  assert.equal(objetosRf('rf16', P6[4], {}).livro.rotulo, 'Glossário');
  assert.equal(objetosRf('rf16', P6[3], { ajustes: { P1: 'lexico' } }).livro.rotulo, 'Léxico');
  assert.equal(objetosRf('rf16', P6[0], {}).livro, null);
});

test('as faixas têm o tamanho fixo e no máximo três por figura, em todo estado inicial', () => {
  for (const [kit, praticas] of [['rf16', P6], ['rf17', P7]]) {
    for (const pratica of praticas) {
      for (const modo of ['exemplo', 'treino']) {
        const { faixas } = objetosRf(kit, pratica, { modo, ajustes: {}, ativas: 0 });
        assert.ok(faixas.length <= 3, pratica.nodeId);
        for (const f of faixas) assert.ok(f.voz.length === FAIXA_N && f.texto.length === FAIXA_N, pratica.nodeId);
      }
    }
  }
});

test('as faixas seguem só o estado escolhido: sem gabarito nem explicações no cálculo', () => {
  const semGabarito = pratica => JSON.parse(JSON.stringify(pratica, (chave, valor) => (chave === 'expected' || chave === 'why' ? undefined : valor)));
  const ajustes = { A: 'lida', B: 'espontanea', C: 'preparada' };
  assert.deepEqual(objetosRf('rf16', semGabarito(P6[2]), { ajustes }), objetosRf('rf16', P6[2], { ajustes }));
  const ajustes17 = { A: 'lote', B: 'streaming', C: 'quase' };
  assert.deepEqual(objetosRf('rf17', semGabarito(P7[0]), { ajustes: ajustes17 }), objetosRf('rf17', P7[0], { ajustes: ajustes17 }));
});

test('as bancadas trazem as faixas desenhadas e mudam com o estado', () => {
  const sem = rf17Bench(P7[0], { ajustes: {} });
  const com = rf17Bench(P7[0], { ajustes: { A: 'lote', B: 'streaming', C: 'quase' } });
  assert.notEqual(sem, com);
  assert.notEqual(rf16Bench(P6[2], { ajustes: {} }), rf16Bench(P6[2], { ajustes: { A: 'lida' } }));
  // A figura segue com a altura derivada do desenho e a largura fixa.
  const [, largura] = com.match(/viewBox="0 0 (\d+) (\d+)"/);
  assert.equal(Number(largura), 520);
});
