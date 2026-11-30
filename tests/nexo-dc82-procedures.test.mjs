import test from 'node:test';
import assert from 'node:assert/strict';
import { DC_8_2_REVISAO } from '../src/lib/kits/dc-8-2.js';
import { DC82_ACTIVITIES, dc82Orientation, recommendDc82Procedure } from '../src/lib/nexo/dc82-procedures.js';
import { REVISION_TASKS } from '../src/lib/nexo/revision-activities.js';

const procedure = id => DC82_ACTIVITIES.find(activity => activity.nodeId === id).revision.dc82Procedure;
const effect = (id, stage, changes) => {
  const item = procedure(id);
  return item.steps.find(step => step.id === stage).resolve({ ...item.initial, ...changes });
};

test('DC 8.2 oferece os oito Tópicos cadastrados e se vincula somente aos filhos diretos do mapa DC', () => {
  const map = DC_8_2_REVISAO[0].mapa;
  assert.equal(DC82_ACTIVITIES.length, 8);
  assert.deepEqual(DC82_ACTIVITIES.map(a => a.mapLabel), map.ramos.map(branch => branch.t));
  assert.deepEqual(REVISION_TASKS.filter(task => task.id.startsWith('revisao:dc-8-2:')).map(task => task.id),
    DC82_ACTIVITIES.map(a => 'revisao:dc-8-2:' + a.nodeId));
  const [activity] = DC82_ACTIVITIES;
  const entry = { subjectId: 'dc', topicId: 'dc-8-2', id: 'root', nodes: [
    { id: 'root', label: map.centro }, { id: 'r1', parent: 'root', label: activity.mapLabel },
  ] };
  const data = { mindMaps: [entry] };
  assert.deepEqual(dc82Orientation(data, activity), { nucleus: map.centro, topic: activity.mapLabel });
  assert.equal(dc82Orientation({ mindMaps: [entry, entry] }, activity), null);
  assert.equal(dc82Orientation({ mindMaps: [{ ...entry, topicId: 'pl-3-1' }] }, activity), null);
  assert.equal(dc82Orientation({ mindMaps: [{ ...entry, nodes: [entry.nodes[0], { ...entry.nodes[1], parent: 'outro' }] }] }, activity), null);
  assert.ok(DC82_ACTIVITIES.every(a => a.items.length === 0));
});

test('convite, cerimônia, destino do enviado e fala facultativa alteram apenas o efeito correspondente', () => {
  assert.match(effect('r1', 'mesa', { convite: false }).label, /não integra/);
  assert.match(effect('r1', 'mesa', { convite: true }).label, /STF integra/);
  assert.deepEqual(effect('r1', 'abrir', { presencas: 0 }), effect('r1', 'abrir', { presencas: 80 }));
  assert.equal(effect('r1', 'oradores', { cerimonia: 'recepcao' }).tone, 'active');
  assert.equal(effect('r1', 'oradores', { cerimonia: 'inauguracao' }).tone, 'branch');
  assert.equal(effect('r1', 'oradores', { cerimonia: 'posse' }).tone, 'branch');
  assert.match(effect('r2', 'diligencia', { assiste: true }).label, /lugar reservado/);
  assert.match(effect('r2', 'diligencia', { assiste: false }).label, /saída/);
  assert.match(effect('r3', 'receber').label, /5 Senadores \+ 5 Deputados/);
  assert.match(effect('r3', 'palavra', { palavra: true }).label, /Congresso e à Nação/);
  assert.match(effect('r4', 'receber').label, /3 Senadores \+ 3 Deputados/);
  assert.match(effect('r4', 'visitante', { visitante: true }).label, /depois dos oradores/);
  assert.deepEqual(effect('r4', 'oradores', { visitante: true }), effect('r4', 'oradores', { visitante: false }));
});

test('promulgação depende da aprovação; índice distingue revogação integral e parcial', () => {
  assert.match(effect('r5', 'vigencia', { dispositivo: 'arts-72-84' }).label, /72 a 84 estão revogados/);
  assert.match(effect('r5', 'vigencia', { dispositivo: 'art-85-caput' }).label, /caput do art. 85 está vigente/);
  assert.match(effect('r5', 'vigencia', { dispositivo: 'art-85-paragrafo' }).label, /parágrafo único do art. 85 está revogado/);
  assert.equal(effect('r5', 'promulgar', { segundoTurno: false }).tone, 'blocked');
  assert.match(effect('r5', 'promulgar', { segundoTurno: true }).label, /Mesas da Câmara e do Senado/);
  assert.equal(procedure('r6').archive.find(a => a.id === '86–88').status, 'Revogados');
  const byId = new Map(procedure('r8').archive.map(a => [a.id, a]));
  for (const id of ['85', '90']) assert.equal(byId.get(id).status, 'Vigência parcial');
  for (const id of ['72–84', '86–88', '91–92', '94–98', '101']) assert.match(byId.get(id).status, /^Revogado/);
  for (const id of ['89', '93', '99–100', '102–103']) assert.match(byId.get(id).status, /^Vigente/);
});

test('orçamento respeita limite, exceção eleitoral e contingência de falta de parecer', () => {
  assert.equal(effect('r7', 'mensagem', { horas: 48 }).tone, 'active');
  assert.equal(effect('r7', 'mensagem', { horas: 49 }).tone, 'blocked');
  assert.match(effect('r7', 'avulsos').label, /5 dias após a leitura/);
  assert.match(effect('r7', 'comissao', { suplente: true }).label, /pode participar/);
  assert.equal(effect('r7', 'deliberacao', { votoContrario: true, eleicao: false }).label, 'Matéria rejeitada');
  assert.match(effect('r7', 'deliberacao', { votoContrario: true, eleicao: true }).label, /exceção/);
  assert.match(effect('r7', 'parecer', { parecer: false }).label, /Publicação das emendas → sessão conjunta → parecer oral/);
  assert.match(effect('r7', 'emendas', { destaque: true }).label, /fora dos grupos/);
});

test('PEC abre no Laboratório com título legado, sem inventar vínculo para mapas ambíguos ou ausentes', () => {
  const activity = DC82_ACTIVITIES.find(item => item.nodeId === 'r5');
  const root = { id: 'importado', label: 'MAPA armazenado no Base44' };
  const topic = { id: 'importado::0.4', parent: root.id, label: 'Proposta de Emenda à Constituição — arts. 72–85' };
  const map = { id: root.id, topicId: 'dc-8-2', subjectId: 'dc', nodes: [root, topic] };
  const syllabus = [{ id: 'dc', topics: [{ id: 'dc-8-2' }] }];
  const data = { mindMaps: [map] };
  assert.deepEqual(recommendDc82Procedure(data, syllabus, activity).orientation, { nucleus: root.label, topic: topic.label });
  assert.equal(recommendDc82Procedure(data, [], activity).model, undefined);
  const conflictRange = { ...topic, label: 'Proposta de Emenda à Constituição — arts. 89–103' };
  assert.equal(dc82Orientation({ mindMaps: [{ ...map, nodes: [root, conflictRange] }] }, activity), null);
  const renamed = { ...topic, label: 'PEC do mapa antigo' };
  const withRawId = { mindMaps: [{ ...map, nodes: [root, renamed] }], concepts: {
    [topic.id]: { nexo: { rawId: 'dc82-r5' } },
  } };
  assert.equal(dc82Orientation(withRawId, activity).topic, renamed.label);
  for (const mindMaps of [[], [map, map]]) {
    const result = recommendDc82Procedure({ mindMaps }, syllabus, activity);
    assert.equal(result.model.title, activity.label);
    assert.equal(result.orientation, null);
    assert.match(result.reason, /vínculo com o mapa desta conta não foi confirmado/);
  }
});
