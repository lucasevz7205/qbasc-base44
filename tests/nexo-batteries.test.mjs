import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BATTERY_ACTIVITIES, BATTERY_KITS, BATTERY_TASKS, BATTERY_VERSION, batteryStorageKey, batteryTaskId, casosDoRamo,
  nosInferiores, problemasDaBateria, readBatteryAttempts, recommendBattery, resultadoDaBateria, saveBatteryAttempt,
  submitBatteryAttempt,
} from '../src/lib/nexo/batteries.js';
import { ALL_PILOT_ACTIVITIES, PILOT_VERSION } from '../src/lib/nexo/controlled-pilot.js';
import { REVISION_TASKS } from '../src/lib/nexo/revision-activities.js';
import { PILOT_TASKS } from '../src/lib/nexo/pilot-recommendation.js';
import { buildNexoActivityCatalog } from '../src/lib/nexo/activity-catalog.js';
import { textosExistentesDoTopico } from '../scripts/nexo/validar-bateria.mjs';

const KITS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'kits');
const itensDo = (subjectId, topicId) => JSON.parse(fs.readFileSync(path.join(KITS_DIR, subjectId, topicId, 'itens.json'), 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
const memoria = (inicial = {}) => {
  const dados = new Map(Object.entries(inicial));
  return { getItem: key => dados.get(key) ?? null, setItem: (key, value) => dados.set(key, value), dados };
};

for (const kit of BATTERY_KITS) {
  const { mapa, bateria, subjectId, rotulo } = kit;
  const textosExistentes = textosExistentesDoTopico(mapa.topico, itensDo(subjectId, mapa.topico));

  test(rotulo + ': a bateria passa no validador, sem repetir itens nem atividades do tópico', () => {
    assert.ok(textosExistentes.length > 20);
    assert.deepEqual(problemasDaBateria({ mapa, bateria, textosExistentes }), []);
  });

  test(rotulo + ': todo ramo de nível 2 tem bateria, com um caso por nó inferior e ao menos um cenário', () => {
    for (const ramo of mapa.ramos) {
      const nos = nosInferiores(ramo);
      const casos = casosDoRamo(ramo, bateria.casos);
      const atividade = BATTERY_ACTIVITIES.find(entry => entry.modelId === batteryTaskId(mapa.topico, ramo.id));
      if (!nos.length) { assert.equal(atividade, undefined); continue; }
      assert.ok(atividade, 'ramo sem bateria: ' + ramo.id);
      assert.equal(atividade.nodeId, ramo.id);
      assert.deepEqual(atividade.battery.casos.map(caso => caso.id), casos.map(caso => caso.id));
      for (const no of nos) {
        assert.equal(casos.filter(caso => caso.no === no.id && !caso.varianteDe).length, 1, 'nó sem caso único: ' + no.id);
      }
      assert.ok(casos.some(caso => caso.varianteDe), 'bateria sem cenário: ' + ramo.id);
      // todo caso do arquivo aparece em alguma bateria: nenhum fica órfão
      assert.equal(casos.length, bateria.casos.filter(caso => caso.ramo === ramo.id).length);
    }
  });

  test(rotulo + ': cada cenário mantém a assertiva, muda a situação e inverte o gabarito', () => {
    const porId = new Map(bateria.casos.map(caso => [caso.id, caso]));
    for (const cenario of bateria.casos.filter(caso => caso.varianteDe)) {
      const base = porId.get(cenario.varianteDe);
      assert.equal(cenario.assertiva, base.assertiva);
      assert.notEqual(cenario.caso, base.caso);
      assert.notEqual(cenario.gabarito, base.gabarito);
      assert.ok(cenario.cenario.condicaoAlterada.length > 20);
    }
  });
}

test('o validador acusa nó sem caso, nó fora do ramo, cenário sem inversão e cópia do material', () => {
  const { mapa, bateria } = BATTERY_KITS[0];
  const semUm = clone(bateria);
  const removido = semUm.casos.find(caso => !caso.varianteDe && !semUm.casos.some(outro => outro.varianteDe === caso.id));
  semUm.casos = semUm.casos.filter(caso => caso !== removido);
  assert.ok(problemasDaBateria({ mapa, bateria: semUm }).some(p => p.includes('nó sem caso: ' + removido.no)));

  const foraDoRamo = clone(bateria);
  foraDoRamo.casos[0].ramo = mapa.ramos.find(ramo => ramo.id !== bateria.casos[0].ramo).id;
  assert.ok(problemasDaBateria({ mapa, bateria: foraDoRamo }).some(p => p.includes('nó não é descendente do ramo')));

  const semInversao = clone(bateria);
  const cenario = semInversao.casos.find(caso => caso.varianteDe);
  cenario.gabarito = semInversao.casos.find(caso => caso.id === cenario.varianteDe).gabarito;
  assert.ok(problemasDaBateria({ mapa, bateria: semInversao }).some(p => p.includes('cenário não muda o gabarito')));

  const semCenario = clone(bateria);
  semCenario.casos = semCenario.casos.filter(caso => !caso.varianteDe);
  assert.ok(problemasDaBateria({ mapa, bateria: semCenario }).some(p => p.includes('bateria sem cenário')));

  const copiado = clone(bateria);
  const comExemplo = nosInferiores(mapa.ramos[0]).find(no => no.node.x?.ex?.split(' ').length > 10);
  copiado.casos[0].caso = comExemplo.node.x.ex + ' ' + copiado.casos[0].caso;
  assert.ok(problemasDaBateria({ mapa, bateria: copiado }).some(p => p.includes('repete exemplo do material')));

  const repetido = clone(bateria);
  assert.ok(problemasDaBateria({ mapa, bateria: repetido, textosExistentes: [repetido.casos[0].caso] })
    .some(p => p.includes('repete outra atividade ou item do kit')));

  const trechoInventado = clone(bateria);
  trechoInventado.casos[0].trechoDecisivo = 'trecho que não está no nó do mapa';
  assert.ok(problemasDaBateria({ mapa, bateria: trechoInventado }).some(p => p.includes('trechoDecisivo não está literalmente')));

  const mecanismoTrocado = clone(bateria);
  mecanismoTrocado.casos[0].mecanismo = mecanismoTrocado.casos[0].gabarito === 'C' ? 'F3' : 'V1';
  assert.ok(problemasDaBateria({ mapa, bateria: mecanismoTrocado }).some(p => p.includes('não combina com o gabarito')));
});

test('as baterias entram no catálogo como tarefas novas, sem mudar nem repetir ids das atividades atuais', () => {
  const atuais = [...PILOT_TASKS, ...REVISION_TASKS];
  const idsAtuais = new Set(atuais.map(task => task.id));
  assert.equal(new Set(BATTERY_TASKS.map(task => task.id)).size, BATTERY_TASKS.length);
  for (const task of BATTERY_TASKS) {
    assert.ok(task.id.startsWith('bateria:'));
    assert.equal(idsAtuais.has(task.id), false);
    assert.ok(task.id.length <= 120, 'o ponteiro "onde parei" guarda ids de até 120 caracteres');
  }
  assert.equal(ALL_PILOT_ACTIVITIES.some(activity => activity.modelId.startsWith('bateria:')), false);

  const topic = (id, title) => ({ id, num: '', title });
  const subjects = [...new Set(BATTERY_KITS.map(kit => kit.subjectId))].map(subjectId => ({
    id: subjectId, name: subjectId, short: subjectId,
    topics: BATTERY_KITS.filter(kit => kit.subjectId === subjectId).map(kit => topic(kit.mapa.topico, kit.rotulo)),
  }));
  const sem = buildNexoActivityCatalog({ syllabus: subjects, subjects, tasks: atuais, activities: ALL_PILOT_ACTIVITIES });
  const com = buildNexoActivityCatalog({ syllabus: subjects, subjects, tasks: [...atuais, ...BATTERY_TASKS],
    activities: [...ALL_PILOT_ACTIVITIES, ...BATTERY_ACTIVITIES] });
  for (const kit of BATTERY_KITS) {
    const antes = sem.topicById.get(kit.mapa.topico)?.options.map(option => option.value) ?? [];
    const depois = com.topicById.get(kit.mapa.topico).options.map(option => option.value);
    assert.deepEqual(depois.slice(0, antes.length), antes, 'as tarefas atuais continuam primeiro e na mesma ordem');
    assert.deepEqual(depois.slice(antes.length), BATTERY_TASKS.filter(task => task.id.startsWith('bateria:' + kit.mapa.topico + ':')).map(task => task.id));
  }
});

test('a recomendação da bateria exige o tópico no edital da conta', () => {
  const activity = BATTERY_ACTIVITIES[0];
  const subjects = [{ id: activity.subjectId, topics: [{ id: activity.topicId }] }];
  const decision = recommendBattery(activity, subjects);
  assert.equal(decision.status, 'recommended');
  assert.equal(decision.orientation.topic, activity.battery.ramoTitulo);
  assert.equal(recommendBattery(activity, [{ id: activity.subjectId, topics: [] }]).status, 'review');
});

test('as tentativas da bateria só são acrescentadas e não tocam a chave do piloto', () => {
  const [primeiro, segundo] = BATTERY_ACTIVITIES[0].battery.casos;
  const key = batteryStorageKey('conta-1');
  const pilotKey = 'qbasc:' + PILOT_VERSION + ':conta-1';
  const pilot = JSON.stringify({ 'nexo-transfer-1:sampling:d0': { marked: 'C', at: '2026-11-30T10:00:00.000Z' } });
  const storage = memoria({ [pilotKey]: pilot });
  assert.notEqual(key, pilotKey);
  assert.ok(key.includes(BATTERY_VERSION));
  assert.deepEqual(readBatteryAttempts(storage, key), {});

  const a = saveBatteryAttempt(storage, key, primeiro.id, 'C', new Date('2026-12-02T12:00:00Z'));
  const b = saveBatteryAttempt(storage, key, primeiro.id, 'E', new Date('2026-12-02T12:05:00Z'));
  assert.equal(a[primeiro.id].length, 1);
  assert.deepEqual(b[primeiro.id].map(t => t.marked), ['C', 'E']);
  assert.deepEqual(readBatteryAttempts(storage, key)[primeiro.id].map(t => t.marked), ['C', 'E']);
  assert.equal(storage.getItem(pilotKey), pilot);

  assert.throws(() => submitBatteryAttempt({}, 'bateria:inexistente', 'C', new Date()), /inválida/);
  assert.throws(() => submitBatteryAttempt({}, primeiro.id, 'X', new Date()), /inválida/);

  // ids que esta versão não conhece e entradas malformadas ficam guardados como estavam
  const legado = { 'bateria:outra-versao:r9:a': [{ marked: 'C', at: '2026-12-01T00:00:00.000Z' }], [segundo.id]: 'lixo' };
  const antigo = memoria({ [key]: JSON.stringify(legado) });
  assert.deepEqual(readBatteryAttempts(antigo, key), {});
  saveBatteryAttempt(antigo, key, primeiro.id, 'E', new Date('2026-12-02T13:00:00Z'));
  const gravado = JSON.parse(antigo.getItem(key));
  assert.deepEqual(gravado['bateria:outra-versao:r9:a'], legado['bateria:outra-versao:r9:a']);
  assert.equal(gravado[segundo.id], 'lixo');
});

test('o resultado usa a última tentativa da rodada; refazer não apaga o histórico', () => {
  const { battery } = BATTERY_ACTIVITIES[0];
  const [primeiro] = battery.casos;
  const errado = primeiro.gabarito === 'C' ? 'E' : 'C';
  const tentativas = { [primeiro.id]: [
    { marked: errado, at: '2026-12-02T12:00:00.000Z' }, { marked: primeiro.gabarito, at: '2026-12-02T12:10:00.000Z' },
  ] };
  const geral = resultadoDaBateria(battery, tentativas);
  assert.equal(geral.total, battery.casos.length);
  assert.equal(geral.julgados, 1);
  assert.equal(geral.acertos, 1);
  const novaRodada = resultadoDaBateria(battery, tentativas, '2026-12-02T12:30:00.000Z');
  assert.equal(novaRodada.julgados, 0);
  assert.equal(tentativas[primeiro.id].length, 2);
});
