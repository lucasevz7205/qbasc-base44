import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { CP9_PRACTICES, cp9Activities, recommendCp9Practice } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES, cp10Activities, recommendCp10Practice } from '../src/lib/nexo/cp10-practices.js';
import { TI11_PRACTICES, ti11Activities, recommendTi11Practice } from '../src/lib/nexo/ti11-practices.js';
import { LG36_PRACTICES, lg36Activities, recommendLg36Practice } from '../src/lib/nexo/lg36-practices.js';
import {
  cartoesDoModelo, corrigir, destinosDo, girar, MECANICAS, modeloDaBancada, mover,
  problemasDoModelo, respostaInicial, responder,
} from '../src/lib/nexo/kit-practice-engine.js';
import { kitPracticeActivities, recommendKitPractice, PENDING_REGISTRATION } from '../src/lib/nexo/kit-practices-registry.js';
import { recommendTi14Practice } from '../src/lib/nexo/ti14-practices.js';
import { massaActivities } from '../src/lib/nexo/massa/index.js';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const KITS = [
  { nome: 'CP 9', topico: 'cp-9', practices: CP9_PRACTICES, activities: cp9Activities, recommend: recommendCp9Practice, mapa: json('../src/data/kits/cp/cp-9/mapa.json'), cartoes: json('../src/data/kits/cp/cp-9/cartoes.json'), total: 12 },
  { nome: 'CP 10', topico: 'cp-10', practices: CP10_PRACTICES, activities: cp10Activities, recommend: recommendCp10Practice, mapa: json('../src/data/kits/cp/cp-10/mapa.json'), cartoes: json('../src/data/kits/cp/cp-10/cartoes.json'), total: 7 },
  { nome: 'TI 1.1', topico: 'ti-1-1', practices: TI11_PRACTICES, activities: ti11Activities, recommend: recommendTi11Practice, mapa: json('../src/data/kits/ti/ti-1-1/mapa.json'), cartoes: json('../src/data/kits/ti/ti-1-1/cartoes.json'), total: 5 },
  { nome: 'LG 3.6', topico: 'lg-3-6', practices: LG36_PRACTICES, activities: lg36Activities, recommend: recommendLg36Practice, mapa: json('../src/data/nexo/lg-3-6/mapa.json'), cartoes: json('../src/data/nexo/lg-3-6/cartoes.json'), total: 6 },
];

// Resposta perfeita e resposta toda errada para qualquer modelo.
function respostaCerta(modelo) {
  if (modelo.mecanica === 'ordenar') return [...modelo.ordemCorreta];
  const fontes = modelo.mecanica === 'simular' ? modelo.controles : modelo.itens;
  return Object.fromEntries(fontes.map(f => [f.id, f.expected]));
}
function respostaErrada(modelo) {
  if (modelo.mecanica === 'ordenar') return [...modelo.ordemCorreta.slice(1), modelo.ordemCorreta[0]];
  if (modelo.mecanica === 'simular') return Object.fromEntries(modelo.controles.map(c => [c.id, c.estados.find(e => e.value !== c.expected).value]));
  const destinos = destinosDo(modelo);
  return Object.fromEntries(modelo.itens.map(i => [i.id, destinos.find(d => d.value !== i.expected).value]));
}

for (const kit of KITS) {
  test(kit.nome + ': one practice per direct Tópico of the canonical map, in map order', () => {
    assert.equal(kit.practices.length, kit.total);
    assert.deepEqual(kit.practices.map(p => p.nodeId), kit.mapa.ramos.map(r => r.id));
    const activities = kit.activities();
    for (const a of activities) {
      assert.equal(a.topicId, kit.topico);
      assert.equal(a.modelId, 'revisao:' + kit.topico + ':' + a.nodeId);
      assert.ok(a.revision.kitPractice);
      assert.equal(a.revision.anatomyPractice, undefined, 'must not be captured by the TI 1.4 dispatcher');
    }
  });

  test(kit.nome + ': every practice is recommended by the canonical validator', () => {
    for (const a of kit.activities()) {
      const decision = kit.recommend(a);
      assert.equal(decision.status, 'recommended', a.label + ': ' + decision.reason);
      assert.equal(decision.orientation.topic, a.label);
      assert.equal(decision.sourceOrigin, 'curated-kit');
    }
  });

  test(kit.nome + ': citations belong only to the practice Tópico and exist in the kit', () => {
    const porId = new Map(kit.cartoes.map(c => [c.id, c]));
    for (const p of kit.practices) {
      const ramo = kit.mapa.ramos.find(r => r.id === p.nodeId);
      const nos = new Set([ramo.id]);
      const coletar = r => (r.f || []).forEach(f => { nos.add(f.id); coletar(f); });
      coletar(ramo);
      for (const id of [...p.cartoes, ...cartoesDoModelo(p.treino), ...cartoesDoModelo(p.exemplo.modelo)]) {
        assert.ok(porId.has(id), p.title + ': ' + id);
        assert.ok(nos.has(porId.get(id).no), p.title + ': ' + id + ' is outside the Tópico');
      }
    }
  });

  test(kit.nome + ': a citation from another Tópico is refused', () => {
    const [first, second] = kit.activities();
    const intruso = second.revision.kitPractice.cartoes[0];
    const tampered = { ...first, revision: { ...first.revision, kitPractice: { ...first.revision.kitPractice, cartoes: [...first.revision.kitPractice.cartoes, intruso] } } };
    const decision = kit.recommend(tampered);
    assert.equal(decision.status, 'review');
    assert.match(decision.reason, new RegExp(intruso));
    assert.equal(kit.recommend({ ...first, nodeId: first.nodeId + '-x' }).status, 'review');
  });

  test(kit.nome + ': models are coherent and use allowed mechanics', () => {
    for (const p of kit.practices) {
      assert.ok(MECANICAS.includes(p.mecanica), p.title);
      assert.equal(p.mecanica, p.treino.mecanica);
      assert.deepEqual(problemasDoModelo(p.treino), [], p.title + ' treino');
      assert.deepEqual(problemasDoModelo(p.exemplo.modelo), [], p.title + ' exemplo');
    }
  });

  test(kit.nome + ': worked example has situation, action, visible effect and reason at each step', () => {
    for (const p of kit.practices) {
      assert.ok(p.exemplo.caso && p.exemplo.resumo, p.title);
      assert.ok(p.exemplo.passos.length >= 2, p.title);
      for (const s of p.exemplo.passos) {
        assert.ok(s.titulo && s.acao && s.efeito && s.porque && s.resposta, p.title + ' · ' + s.titulo);
      }
      // O último passo do exemplo deixa a bancada inteiramente correta.
      assert.equal(corrigir(p.exemplo.modelo, p.exemplo.passos.at(-1).resposta).allCorrect, true, p.title);
    }
  });

  test(kit.nome + ': training is a new case, not the example, with no answer revealed up front', () => {
    for (const p of kit.practices) {
      const t = p.treino;
      const rotulos = m => (m.itens ?? m.etapas ?? m.controles).map(x => x.label);
      const repetidos = rotulos(t).filter(l => rotulos(p.exemplo.modelo).includes(l));
      assert.deepEqual(repetidos, [], p.title + ': training repeats the example');
      assert.equal(corrigir(t, respostaInicial(t)).allCorrect, false, p.title + ': initial state already correct');
      for (const item of t.itens ?? []) {
        for (const destino of destinosDo(t)) {
          assert.ok(!item.label.toLowerCase().includes(destino.label.toLowerCase()), p.title + ': "' + item.label + '" names "' + destino.label + '"');
        }
      }
      for (const destino of destinosDo(t)) assert.ok(!t.caso.includes(destino.desc), p.title + ': case quotes a destination description');
    }
  });

  test(kit.nome + ': grading reports every decision with a reason, right and wrong', () => {
    for (const p of kit.practices) {
      const t = p.treino;
      const certo = corrigir(t, respostaCerta(t));
      assert.equal(certo.allCorrect, true, p.title);
      assert.ok(certo.items.every(i => i.expectedWhy && i.chosenLabel), p.title);
      const errado = corrigir(t, respostaErrada(t));
      assert.equal(errado.correct, 0, p.title);
      assert.ok(errado.items.every(i => i.chosenWhy && i.expectedLabel && i.expectedWhy), p.title);
    }
  });
}

test('the three kits mix mechanics and do not reduce everything to one', () => {
  const todas = KITS.flatMap(k => k.practices.map(p => p.mecanica));
  for (const m of MECANICAS) assert.ok(todas.includes(m), 'missing ' + m);
  for (const k of KITS) assert.ok(new Set(k.practices.map(p => p.mecanica)).size >= 3, k.nome);
});

test('incomplete answers are not graded as complete', () => {
  for (const p of KITS.flatMap(k => k.practices)) {
    if (p.mecanica === 'ordenar') continue;
    assert.equal(corrigir(p.treino, {}).complete, false, p.title);
  }
});

test('associating keeps pairs one to one', () => {
  const p = CP9_PRACTICES.find(x => x.mecanica === 'associar');
  const [a, b] = p.treino.itens;
  let r = responder(p.treino, {}, a.id, a.expected);
  r = responder(p.treino, r, b.id, a.expected);
  assert.equal(r[a.id], undefined);
  assert.equal(r[b.id], a.expected);
});

test('rotating a control cycles through its states; moving swaps neighbours', () => {
  const p = TI11_PRACTICES.find(x => x.mecanica === 'simular');
  const ctl = p.treino.controles[0];
  let r = girar(p.treino, {}, ctl.id);
  assert.equal(r[ctl.id], ctl.estados[0].value);
  for (let i = 0; i < ctl.estados.length; i++) r = girar(p.treino, r, ctl.id);
  assert.equal(r[ctl.id], ctl.estados[0].value);
  assert.deepEqual(mover(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c']);
  assert.deepEqual(mover(['a', 'b'], 0, -1), ['a', 'b']);
});

test('the bench model uses the grading: marks appear only after checking', () => {
  for (const p of KITS.flatMap(k => k.practices)) {
    const r = respostaCerta(p.treino);
    const antes = modeloDaBancada(p.treino, r);
    const depois = modeloDaBancada(p.treino, r, { corrigido: true });
    assert.equal(depois.correcao.correct, corrigir(p.treino, r).correct);
    const marcas = b => (b.posicoes ?? b.controles ?? b.destinos.flatMap(d => d.blocos)).map(x => x.ok);
    assert.ok(marcas(antes).every(m => m === null), p.title);
    assert.ok(marcas(depois).every(m => m === true), p.title);
  }
});

test('registry dispatches each kit and lists the pending registration', () => {
  const activities = kitPracticeActivities();
  assert.equal(activities.length, 53 + 17 + massaActivities().length); // 17 do lote de segunda + 24 de CP 9, CP 10 e TI 1.1 + 6 de cada um dos LG 3.5, 3.6 e 3.7 + 5 do LG 3.8 + 6 do LG 6.2 + os kits em massa
  for (const a of activities) assert.equal(recommendKitPractice(a).status, 'recommended', a.label);
  // O validador do TI 1.4 não aceita estas práticas: o despachante atual precisa ser ajustado.
  assert.equal(recommendTi14Practice(activities[0]).status, 'review');
  assert.ok(PENDING_REGISTRATION.some(l => l.includes('revision-activities.js')));
  assert.ok(PENDING_REGISTRATION.some(l => l.includes('NexoControlledPilot.jsx')));
});

test('practice data has no student answers, only authored test data', () => {
  const texto = JSON.stringify(KITS.flatMap(k => k.practices));
  assert.doesNotMatch(texto, /@|userId|aluno_id|respostaAluno/i);
});
