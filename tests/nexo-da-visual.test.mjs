import test from 'node:test';
import assert from 'node:assert/strict';
import mapa from '../src/data/kits/da-10-1/mapa.json' with { type: 'json' };
import itens from '../src/data/kits/da-10-1/itens.json' with { type: 'json' };
import cartoes from '../src/data/kits/da-10-1/cartoes.json' with { type: 'json' };
import { comparacao, instrucao, rotas, materialDoNo } from '../kits-complemento/nexo-visual-da-10-1/roteiro.js';
import { etapasDeTreino, tabuleiroDaContratacao, topicosDeTreino } from '../kits-complemento/nexo-visual-da-10-1/treinos.js';
import { evaluatePuzzle, placePiece, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { rotatePieces } from '../src/lib/nexo/experiment-refinements.js';
import { conclusoesDaContratacao, tabuleiroDeConclusao, variantesDaConclusao } from '../kits-complemento/nexo-visual-da-10-1/conclusoes.js';

test('o visual usa apenas nós e registros já existentes no DA 10.1', () => {
  const originais = new Map(mapa.ramos.flatMap(ramo => [ramo, ...(ramo.f ?? [])]).map(no => [no.id, no]));
  const ids = [comparacao, ...rotas.flatMap(rota => [rota.id, ...rota.casos])];
  assert.equal(new Set(ids).size, 14);
  assert.equal(originais.has('r7.6'), true);
  assert.equal(materialDoNo('r7.6'), null);
  let quantidadeItens = 0;
  let quantidadeCartoes = 0;
  for (const id of ids) {
    const no = materialDoNo(id);
    assert.equal(no.titulo, originais.get(id).t);
    assert.match(no.fontes[0][1], /^https:\/\/www\.planalto\.gov\.br\//);
    for (const item of no.itens) assert.equal(item, itens.find(original => original.id === item.id));
    for (const card of no.cartoes) {
      assert.equal(card, cartoes.find(original => original.id === card.id));
      assert.ok(!card.arquivadoPorDivisao);
    }
    quantidadeItens += no.itens.length;
    quantidadeCartoes += no.cartoes.length;
  }
  assert.equal(quantidadeItens, 12);
  assert.equal(quantidadeCartoes, 6);
});

test('fundamento, valores e instrução são exibidos a partir das fontes pertinentes', () => {
  assert.deepEqual(rotas.map(rota => rota.artigo), [74, 75, 72]);
  assert.match(materialDoNo(instrucao).dispositivo, /Art\. 72/);
  const valor = materialDoNo('r7.1');
  assert.match(valor.explicacao, /inferiores a R\$ 130\.984,20/);
  assert.match(valor.explicacao, /R\$ 65\.492,11/);
  assert.match(valor.fontes[1][1], /d12807\.htm/);
  assert.match(materialDoNo('r7.2').explicacao, /preferencial/);
  assert.match(materialDoNo('r7.4').fontes[1][0], /ADI 6890/);
});

test('cada tópico recebe dois tabuleiros ligados aos ramos canônicos do recorte', () => {
  assert.deepEqual(topicosDeTreino.map(topico => topico.id), ['r6', 'r7']);
  for (const topico of topicosDeTreino) {
    const canonico = mapa.ramos.find(ramo => ramo.id === topico.id);
    const ramos = canonico.f.filter(ramo => ramo.id !== 'r7.6' && ramo.id !== instrucao);
    for (const [indice] of etapasDeTreino.entries()) {
      const puzzle = tabuleiroDaContratacao(topico, indice);
      assert.ok(validPuzzle(puzzle));
      assert.equal(puzzle.reviewTogether, true);
      assert.deepEqual(puzzle.slots.slice(0, ramos.length).map(slot => slot.label), ramos.map(ramo => ramo.t));
      assert.equal(puzzle.slots.length, ramos.length + indice);
      if (indice === 1) {
        assert.match(puzzle.slots.at(-1).label, /Instrução comum/);
        assert.match(puzzle.slots.at(-1).explanation, /Art\. 72/);
      }
      assert.notDeepEqual(puzzle.pieces.map(peca => peca.id), puzzle.slots.map(slot => slot.expected));
      assert.equal(evaluatePuzzle(puzzle, {}).status, 'incomplete');
      const encaixes = puzzle.slots.reduce((atual, slot) => placePiece(puzzle, atual, slot.id, slot.expected), {});
      assert.equal(evaluatePuzzle(puzzle, encaixes).status, 'correct');
      const [primeiro, segundo] = puzzle.slots;
      assert.equal(evaluatePuzzle(puzzle, {
        ...encaixes, [primeiro.id]: segundo.expected, [segundo.id]: primeiro.expected,
      }).correctCount, puzzle.slots.length - 2);
    }
  }
});

test('o quadro de conclusão varia cada condição separadamente e exige uma decisão distinta', () => {
  const casos = {
    r6: { ramos: ['r6.2', 'r6.5'], respostas: ['ambos', 'espaco', 'artista', 'nenhum'] },
    r7: { ramos: ['r7.1', 'r7.2'], respostas: ['manter', 'valor', 'aviso', 'rever'] },
  };
  for (const topico of topicosDeTreino) {
    const puzzle = tabuleiroDeConclusao(topico.id);
    const { ramos, condicoes } = conclusoesDaContratacao[topico.id];
    assert.deepEqual(ramos, casos[topico.id].ramos);
    assert.ok(ramos.every(id => topico.casos.includes(id)));
    assert.ok(validPuzzle(puzzle) && puzzle.reviewTogether);
    assert.deepEqual(puzzle.slots.map(slot => slot.expected), casos[topico.id].respostas);
    const fatos = puzzle.slots.map(slot => slot.label.split('\n').slice(1));
    assert.deepEqual(fatos, [
      [condicoes[0][0], condicoes[1][0]],
      [condicoes[0][1], condicoes[1][0]],
      [condicoes[0][0], condicoes[1][1]],
      [condicoes[0][1], condicoes[1][1]],
    ]);
    const conclusao = Object.fromEntries(variantesDaConclusao.map(({ id }, i) => [id, casos[topico.id].respostas[i]]));
    assert.equal(evaluatePuzzle(puzzle, conclusao).status, 'correct');
    for (const variante of ['primeira', 'segunda']) {
      // Swap in the initial decision after changing only one fact.
      assert.equal(evaluatePuzzle(puzzle, {
        ...conclusao, inicial: conclusao[variante], [variante]: conclusao.inicial,
      }).status, 'incorrect');
    }
    const preliminares = [0, 1].flatMap(etapa => tabuleiroDaContratacao(topico, etapa).slots);
    assert.equal(evaluatePuzzle(puzzle, Object.fromEntries(preliminares.map(slot => [slot.id, slot.expected]))).status, 'incomplete');

    for (const tabuleiro of [puzzle, ...[0, 1].map(etapa => tabuleiroDaContratacao(topico, etapa))]) {
      for (const [rodada] of tabuleiro.pieces.entries()) {
        const pecas = rotatePieces(tabuleiro.pieces, rodada);
        for (const ordem of [pecas, [...pecas].reverse()]) {
          const encaixes = Object.fromEntries(tabuleiro.slots.map((slot, i) => [slot.id, ordem[i].id]));
          assert.notEqual(evaluatePuzzle(tabuleiro, encaixes).status, 'correct');
        }
      }
    }
  }
});
