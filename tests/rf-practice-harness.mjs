// Verificações comuns às práticas RF 1.5–1.7. Não é arquivo de teste: é importado pelos
// tests/nexo-rf1X-*.test.mjs. Cada kit passa seu módulo (KIT, atividades, validador, bancada).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RF_MECANICAS, cenaDe, efeitosDe, gradeDecisions, gradeOrder } from '../src/lib/nexo/rf-practices-core.js';

const litCount = svg => (svg.match(/data-lit=""/g) || []).length;

// Luzes que o modelo acende para uma escolha: a bancada precisa mostrar exatamente isso.
function luzesDoModelo(bloco, ajustes) {
  return (bloco.luzes ?? []).filter(luz => (bloco.decisoes ?? []).some(d => {
    const opcao = d.options.find(o => o.value === ajustes[d.id]);
    return Boolean(opcao?.efeito?.[luz.id]);
  })).length;
}

export function registrarVerificacoes({ rotulo, KIT, atividades, recomendar, bench }) {
  const praticas = KIT.practices;

  test(`${rotulo}: uma prática por Tópico direto do Núcleo, com nodeId único`, () => {
    assert.equal(praticas.length, KIT.mapa.ramos.length);
    for (const ramo of KIT.mapa.ramos) {
      assert.equal(praticas.filter(p => p.ramoId === ramo.id).length, 1, ramo.t);
    }
    assert.equal(new Set(praticas.map(p => p.nodeId)).size, praticas.length);
    for (const activity of atividades()) {
      assert.equal(activity.topicId, KIT.topicId);
      assert.equal(activity.subjectId, KIT.subjectId);
      assert.ok(activity.revision.anatomyPractice);
    }
  });

  test(`${rotulo}: cada prática é recomendada pelo kit canônico e cita a fonte do Tópico`, () => {
    for (const activity of atividades()) {
      const ramo = KIT.mapa.ramos.find(r => r.id === activity.revision.anatomyPractice.ramoId);
      const decisao = recomendar(activity);
      assert.equal(decisao.status, 'recommended', activity.label + ': ' + decisao.reason);
      assert.ok(decisao.reference.startsWith(ramo.x.src), activity.label);
      assert.equal(decisao.orientation.topic, ramo.t);
    }
  });

  test(`${rotulo}: citação fora do Tópico, cartão inexistente ou arquivado é recusada`, () => {
    const [primeira, segunda] = atividades();
    const comCitacaoAlheia = JSON.parse(JSON.stringify(primeira));
    comCitacaoAlheia.revision.anatomyPractice.cartoes.push(segunda.revision.anatomyPractice.cartoes[0]);
    const alheia = recomendar(comCitacaoAlheia);
    assert.equal(alheia.status, 'review');
    assert.match(alheia.reason, new RegExp(segunda.revision.anatomyPractice.cartoes[0]));

    const inexistente = JSON.parse(JSON.stringify(primeira));
    inexistente.revision.anatomyPractice.cartoes.push('rf-inexistente-c99');
    assert.equal(recomendar(inexistente).status, 'review');

    const arquivado = KIT.cartoes.find(card => card.arquivadoPorDivisao);
    if (arquivado) {
      const citaArquivado = JSON.parse(JSON.stringify(primeira));
      citaArquivado.revision.anatomyPractice.cartoes.push(arquivado.id);
      assert.equal(recomendar(citaArquivado).status, 'review');
    }
  });

  test(`${rotulo}: prática ligada a outro nodo ou com mecânica desconhecida é recusada`, () => {
    const [primeira] = atividades();
    assert.equal(recomendar({ ...primeira, nodeId: primeira.nodeId + '-x' }).status, 'review');
    const mecanicaRuim = JSON.parse(JSON.stringify(primeira));
    mecanicaRuim.revision.anatomyPractice.mecanica = 'multipla-escolha';
    assert.equal(recomendar(mecanicaRuim).status, 'review');
  });

  test(`${rotulo}: treino tem gabarito entre as opções, motivo em cada opção e nenhum gabarito no caso`, () => {
    for (const practice of praticas) {
      const { treino } = practice;
      assert.ok(treino.caso && treino.caso.length > 40, practice.title);
      if (practice.mecanica === 'ordenar') {
        const ids = treino.etapas.map(e => e.id).sort();
        assert.deepEqual([...treino.ordemCorreta].sort(), ids, practice.title);
        assert.deepEqual([...treino.ordemInicial].sort(), ids, practice.title);
        assert.notDeepEqual(treino.ordemInicial, treino.ordemCorreta, practice.title);
        for (const etapa of treino.etapas) assert.ok(etapa.label && etapa.why, practice.title);
        continue;
      }
      for (const decisao of treino.decisoes) {
        assert.ok(decisao.options.some(o => o.value === decisao.expected), practice.nodeId + ' ' + decisao.id);
        for (const opcao of decisao.options) {
          assert.ok(opcao.label && opcao.why, practice.nodeId + ' ' + opcao.value);
          if (practice.mecanica !== 'associar') assert.ok(opcao.efeito && typeof opcao.efeito === 'object', practice.nodeId + ' efeito ' + opcao.value);
        }
        // O caso não pode trazer o rótulo da resposta certa (dica que revela a resposta).
        const esperado = decisao.options.find(o => o.value === decisao.expected).label;
        assert.ok(!treino.caso.includes(esperado), practice.nodeId + ' caso revela ' + esperado);
      }
    }
  });

  test(`${rotulo}: exemplo resolvido tem situação, ação, efeito visível e porquê em cada passo`, () => {
    for (const practice of praticas) {
      const { exemplo } = practice;
      assert.ok(exemplo.caso && exemplo.resumo, practice.title);
      assert.ok(exemplo.passos.length >= 2, practice.title);
      for (const passo of exemplo.passos) {
        assert.ok(passo.titulo && passo.acao && passo.efeito && passo.porque, practice.title + ' · ' + passo.titulo);
        for (const [id, valor] of Object.entries(passo.ajustes ?? {})) {
          const decisao = (exemplo.decisoes ?? []).find(d => d.id === id);
          assert.ok(decisao, practice.title + ' ajuste sem decisão ' + id);
          assert.ok(decisao.options.some(o => o.value === valor), practice.title + ' valor ' + valor);
        }
        if (practice.mecanica === 'ordenar') {
          assert.ok(Number.isInteger(passo.ativas) && passo.ativas >= 1 && passo.ativas <= exemplo.etapas.length, practice.title);
        }
      }
    }
  });

  test(`${rotulo}: a correção separa certo de errado, com motivo nos dois casos`, () => {
    for (const practice of praticas) {
      const { treino } = practice;
      if (practice.mecanica === 'ordenar') {
        const certo = gradeOrder(treino.etapas, treino.ordemCorreta, treino.ordemCorreta);
        assert.equal(certo.allCorrect, true);
        const inicial = gradeOrder(treino.etapas, treino.ordemCorreta, treino.ordemInicial);
        assert.equal(inicial.allCorrect, false, practice.title);
        for (const item of inicial.items.filter(i => !i.ok)) assert.ok(item.chosenWhy && item.expectedWhy);
        continue;
      }
      const acertos = Object.fromEntries(treino.decisoes.map(d => [d.id, d.expected]));
      const certo = gradeDecisions(treino.decisoes, acertos);
      assert.equal(certo.allCorrect, true, practice.title);
      assert.equal(certo.complete, true);
      const erros = Object.fromEntries(treino.decisoes.map(d => [d.id, d.options.find(o => o.value !== d.expected).value]));
      const errado = gradeDecisions(treino.decisoes, erros);
      assert.equal(errado.correct, 0, practice.title);
      for (const item of errado.items) assert.ok(item.chosenWhy && item.expectedWhy, practice.title);
      const incompleto = gradeDecisions(treino.decisoes, {});
      assert.equal(incompleto.complete, false);
    }
  });

  test(`${rotulo}: a bancada acende exatamente as luzes que o modelo da escolha acende`, () => {
    for (const practice of praticas) {
      const bloco = practice.treino;
      if (practice.mecanica === 'ordenar') {
        const svg = bench(practice, { modo: 'treino', ativas: 2 });
        assert.equal(litCount(svg), 2, practice.title);
        continue;
      }
      const escolhas = [
        Object.fromEntries(bloco.decisoes.map(d => [d.id, d.expected])),
        Object.fromEntries(bloco.decisoes.map(d => [d.id, d.options[d.options.length - 1].value])),
        Object.fromEntries(bloco.decisoes.map(d => [d.id, d.options[0].value])),
      ];
      for (const ajustes of escolhas) {
        const svg = bench(practice, { modo: 'treino', ajustes });
        assert.equal(litCount(svg), luzesDoModelo(bloco, ajustes), practice.title + ' ' + JSON.stringify(ajustes));
        assert.equal(litCount(svg), efeitosLuzesAcesas(bloco, ajustes), practice.title);
      }
    }
  });

  test(`${rotulo}: cada luz da cena tem rótulo, para a legenda da bancada`, () => {
    for (const practice of praticas) {
      if (practice.mecanica === 'ordenar') continue;
      const cena = cenaDe(practice.treino, practice.mecanica, { ajustes: {} });
      for (const luz of cena.luzes) assert.ok(luz.label, practice.title + ' ' + luz.id);
    }
  });

  test(`${rotulo}: a bancada começa sem escolha: luzes apagadas e nenhum seletor ou caixa marcado`, () => {
    for (const practice of praticas) {
      const bloco = practice.treino;
      if (practice.mecanica === 'ordenar') {
        assert.equal(cenaDe(bloco, 'ordenar', {}).ativas, 0, practice.title);
        continue;
      }
      const cena = cenaDe(bloco, practice.mecanica, { ajustes: {} });
      assert.ok(cena.luzes.every(luz => luz.on === false), practice.title);
      const posicoes = cena.seletores?.map(s => s.posicao) ?? cena.itens?.map(i => i.caixa) ?? cena.esquerda?.map(i => i.alvo) ?? [];
      assert.ok(posicoes.every(valor => valor === -1), practice.title);
    }
  });

  test(`${rotulo}: a bancada é pura e acessível (figura com rótulo)`, () => {
    const practice = praticas[0];
    const bloco = practice.treino;
    const ajustes = Object.fromEntries(bloco.decisoes.map(d => [d.id, d.expected]));
    if (practice.mecanica === 'ordenar') return;
    assert.equal(bench(practice, { modo: 'treino', ajustes }), bench(practice, { modo: 'treino', ajustes }));
    const svg = bench(practice, { modo: 'exemplo', ajustes: practice.exemplo.passos[0].ajustes, label: 'Rótulo de teste' });
    assert.match(svg, /role="img"/);
    assert.match(svg, /aria-label="Rótulo de teste"/);
    assert.throws(() => bench({ nodeId: 'x' }, {}));
  });

  test(`${rotulo}: mecânicas usadas estão na lista permitida`, () => {
    for (const practice of praticas) assert.ok(RF_MECANICAS.includes(practice.mecanica), practice.title);
    // Pelo menos um Tópico de comparação, uma ordenação e uma associação por kit não é obrigatório,
    // mas cada prática precisa de mecânica própria: nada de prática sem interação.
    assert.ok(new Set(praticas.map(p => p.mecanica)).size >= 3, rotulo);
  });
}

function efeitosLuzesAcesas(bloco, ajustes) {
  return Object.values(efeitosDe(bloco, ajustes)).filter(Boolean).length;
}
