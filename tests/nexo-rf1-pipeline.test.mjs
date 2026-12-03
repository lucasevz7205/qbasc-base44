import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF1, FORA_DO_TRILHO, recommendRf1Practice, rf1Activities } from '../src/lib/nexo/rf1-pipeline.js';
import { OBJETOS_DO_TRILHO, estadosNoSvg, trilhoSvg } from '../src/lib/nexo/anatomy/rf1-trilho.mjs';
import { enquadrarJusto } from '../src/lib/nexo/anatomy/enquadrar.mjs';
import { mesaDoRf1, rf1Bench } from '../src/lib/nexo/anatomy/rf1-bench.mjs';
import { RF_MECANICAS, gradeOrder } from '../src/lib/nexo/rf-practices-core.js';

const praticas = RF1.practices;
const copia = valor => JSON.parse(JSON.stringify(valor));

test('RF 1: cinco práticas de ordenar, com nodeId e modelId únicos', () => {
  assert.equal(praticas.length, 5);
  for (const practice of praticas) assert.equal(practice.mecanica, 'ordenar', practice.title);
  assert.ok(RF_MECANICAS.includes('ordenar'));
  assert.equal(new Set(praticas.map(p => p.nodeId)).size, praticas.length);
  const atividades = rf1Activities();
  assert.equal(atividades.length, praticas.length);
  assert.equal(new Set(atividades.map(a => a.modelId)).size, atividades.length);
  for (const activity of atividades) {
    assert.equal(activity.topicId, 'rf-1');
    assert.equal(activity.subjectId, 'rf');
    assert.ok(activity.revision.anatomyPractice);
  }
});

test('RF 1: cada prática é recomendada pelo kit canônico e cita a fonte do ramo', () => {
  for (const activity of rf1Activities()) {
    const decisao = recommendRf1Practice(activity);
    assert.equal(decisao.status, 'recommended', activity.label + ': ' + decisao.reason);
    const ramo = RF1.mapa.ramos.find(r => r.id === activity.revision.anatomyPractice.ramoId);
    assert.ok(ramo?.x?.src, activity.label);
    assert.ok(decisao.reference.startsWith(ramo.x.src), activity.label);
  }
});

test('RF 1: cartão de outro ramo, inexistente ou arquivado é recusado', () => {
  const atividades = rf1Activities();
  const captacao = atividades.find(a => a.revision.anatomyPractice.ramoId.endsWith('r1'));
  const doR4 = atividades.find(a => a.revision.anatomyPractice.ramoId.endsWith('r4'));
  const alheio = RF1.cartoes.find(c => !c.arquivadoPorDivisao && doR4.revision.anatomyPractice.cartoes.includes(c.id));
  assert.ok(alheio, 'precisa de um cartão do r4');

  const comAlheio = copia(captacao);
  comAlheio.revision.anatomyPractice.cartoes.push(alheio.id);
  assert.equal(recommendRf1Practice(comAlheio).status, 'review');

  const inexistente = copia(captacao);
  inexistente.revision.anatomyPractice.cartoes.push('rf-1-c99');
  assert.equal(recommendRf1Practice(inexistente).status, 'review');

  const arquivado = RF1.cartoes.find(card => card.arquivadoPorDivisao);
  if (arquivado) {
    const citaArquivado = copia(captacao);
    citaArquivado.revision.anatomyPractice.cartoes.push(arquivado.id);
    assert.equal(recommendRf1Practice(citaArquivado).status, 'review');
  }
  assert.equal(recommendRf1Practice({ ...captacao, nodeId: captacao.nodeId + '-x' }).status, 'review');
});

test('RF 1: toda etapa é um objeto do trilho, com fonte e rótulo curto legível', () => {
  for (const practice of praticas) {
    for (const bloco of [practice.exemplo, practice.treino]) {
      assert.ok(bloco.caso && bloco.caso.length > 40, practice.title);
      assert.equal(new Set(bloco.etapas.map(e => e.id)).size, bloco.etapas.length, practice.title);
      for (const etapa of bloco.etapas) {
        assert.ok(OBJETOS_DO_TRILHO.includes(etapa.objeto), practice.title + ' · objeto ' + etapa.objeto);
        assert.ok(etapa.label && etapa.why, practice.title + ' · ' + etapa.id);
        assert.ok(etapa.fonte && etapa.fonte.length > 8, practice.title + ' · fonte de ' + etapa.id);
        assert.ok(etapa.curto && etapa.curto.length <= 46, practice.title + ' · curto de ' + etapa.id);
      }
      assert.ok(bloco.etapas.length >= 5 && bloco.etapas.length <= 7, practice.title);
    }
  }
});

test('RF 1: treino embaralhado, sem gabarito no caso; exemplo com passos dentro do trilho', () => {
  for (const practice of praticas) {
    const { treino, exemplo } = practice;
    const ids = treino.etapas.map(e => e.id).sort();
    assert.deepEqual([...treino.ordemCorreta].sort(), ids, practice.title);
    assert.deepEqual([...treino.ordemInicial].sort(), ids, practice.title);
    assert.notDeepEqual(treino.ordemInicial, treino.ordemCorreta, practice.title);
    for (const etapa of treino.etapas) assert.ok(!treino.caso.includes(etapa.label), practice.title + ' caso revela ' + etapa.id);
    assert.ok(exemplo.resumo, practice.title);
    for (const passo of exemplo.passos) {
      assert.ok(passo.titulo && passo.acao && passo.efeito && passo.porque, practice.title + ' · ' + passo.titulo);
      assert.ok(Number.isInteger(passo.ativas) && passo.ativas >= 1 && passo.ativas <= exemplo.etapas.length, practice.title);
    }
  }
});

test('RF 1: exemplo e treino usam cenários diferentes (o exemplo não entrega a ordem do treino)', () => {
  for (const practice of praticas) {
    const doExemplo = practice.exemplo.etapas.map(e => e.id).join('>');
    const doTreino = practice.treino.ordemCorreta.join('>');
    assert.notEqual(doExemplo, doTreino, practice.title);
    const rotulosExemplo = new Set(practice.exemplo.etapas.map(e => e.label));
    assert.ok(practice.treino.etapas.some(e => !rotulosExemplo.has(e.label)), practice.title);
  }
});

test('RF 1: treino do modelo e métricas ficam fora do trilho, com fonte', () => {
  assert.deepEqual(FORA_DO_TRILHO.map(f => f.quando), ['antes', 'depois']);
  for (const fora of FORA_DO_TRILHO) assert.ok(fora.fonte, fora.id);
});

test('RF 1: a correção separa certo de errado, com motivo nos dois casos', () => {
  for (const practice of praticas) {
    const { treino } = practice;
    assert.equal(gradeOrder(treino.etapas, treino.ordemCorreta, treino.ordemCorreta).allCorrect, true);
    const inicial = gradeOrder(treino.etapas, treino.ordemCorreta, treino.ordemInicial);
    assert.equal(inicial.allCorrect, false, practice.title);
    for (const item of inicial.items.filter(i => !i.ok)) assert.ok(item.chosenWhy && item.expectedWhy, practice.title);
  }
});

test('RF 1: no exemplo, acendem exatamente as estações já percorridas', () => {
  for (const practice of praticas) {
    for (const passo of practice.exemplo.passos) {
      const svg = rf1Bench(practice, { modo: 'exemplo', ativas: passo.ativas });
      const estados = estadosNoSvg(svg);
      assert.equal(estados.length, practice.exemplo.etapas.length, practice.title);
      assert.equal(estados.filter(e => e.estado === 'aceso').length, passo.ativas, practice.title);
      assert.equal(estados.filter(e => e.estado !== 'aceso' && e.estado !== 'neutro').length, 0);
      assert.equal((svg.match(/data-lit=""/g) || []).length > 0, true, practice.title);
    }
  }
});

test('RF 1: antes de verificar, o treino não revela o gabarito', () => {
  for (const practice of praticas) {
    const svg = rf1Bench(practice, { modo: 'treino' });
    const estados = estadosNoSvg(svg);
    assert.ok(estados.every(e => e.estado === 'neutro'), practice.title);
    assert.equal((svg.match(/data-lit=""/g) || []).length, 0, practice.title);
    assert.doesNotMatch(svg, /rf-trilho--(ok|erro|aceso)/, practice.title);
    // A mesa segue a ordem inicial embaralhada, não a correta.
    assert.deepEqual(estados.map(e => e.objeto), mesaDoRf1(practice).map(e => e.objeto));
    assert.deepEqual(mesaDoRf1(practice).map(e => e.id), practice.treino.ordemInicial);
  }
});

test('RF 1: a ordem montada pelo aluno muda o trilho, e a correção pinta cada posição', () => {
  for (const practice of praticas) {
    const { treino } = practice;
    const objeto = id => treino.etapas.find(e => e.id === id).objeto;
    const ordem = [...treino.ordemInicial].reverse();
    const montado = estadosNoSvg(rf1Bench(practice, { modo: 'treino', ordem }));
    assert.deepEqual(montado.map(e => e.objeto).sort(), ordem.map(objeto).sort(), practice.title);
    assert.deepEqual(mesaDoRf1(practice, { ordem }).map(e => e.id), ordem);

    const correcao = gradeOrder(treino.etapas, treino.ordemCorreta, ordem).items.map(item => item.ok);
    const mesa = mesaDoRf1(practice, { ordem, correcao });
    assert.deepEqual(mesa.map(e => e.estado), correcao.map(ok => (ok ? 'ok' : 'erro')), practice.title);
    const pintado = estadosNoSvg(rf1Bench(practice, { modo: 'treino', ordem, correcao }));
    assert.equal(pintado.filter(e => e.estado === 'ok').length, correcao.filter(Boolean).length, practice.title);
    assert.equal(pintado.filter(e => e.estado === 'erro').length, correcao.filter(ok => !ok).length, practice.title);
  }
});

test('RF 1: todo objeto do vocabulário tem uma peça que acende e muda de cor na correção', () => {
  const { p } = enquadrarJusto([[-100, -40, 0], [110, 40, 30]], 560, { margem: 6, azimuth: 68, elevation: 32 });
  for (const objeto of OBJETOS_DO_TRILHO) {
    assert.match(trilhoSvg(p, [{ objeto, estado: 'aceso' }]), /data-lit=""/, objeto);
    assert.match(trilhoSvg(p, [{ objeto, estado: 'ok' }]), /rf-trilho--ok/, objeto);
    assert.match(trilhoSvg(p, [{ objeto, estado: 'erro' }]), /rf-trilho--erro/, objeto);
    assert.doesNotMatch(trilhoSvg(p, [{ objeto, estado: 'neutro' }]), /rf-trilho--|data-lit/, objeto);
  }
});

test('RF 1: a bancada é pura, acessível, usa a estação de fala e recusa prática alheia', () => {
  const practice = praticas[0];
  assert.equal(rf1Bench(practice, { modo: 'treino' }), rf1Bench(practice, { modo: 'treino' }));
  const svg = rf1Bench(practice, { modo: 'exemplo', ativas: 1, label: 'Rótulo de teste' });
  assert.match(svg, /class="iso-svg/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Rótulo de teste"/);
  assert.match(rf1Bench(practice), /aria-label="Bancada RF 1: /);
  assert.throws(() => rf1Bench({ nodeId: 'x' }, {}));
  assert.throws(() => rf1Bench(copia(practice), {}));
});
