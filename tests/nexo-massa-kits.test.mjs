import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MASSA_KITS } from '../src/lib/nexo/massa/index.js';
import { ramosDoKit } from '../src/lib/nexo/massa/kit-massa.js';
import { kitPracticeComponentFor, recommendKitPractice } from '../src/lib/nexo/kit-practices-registry.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno, validateFidelity } from '../src/lib/nexo/visual-fidelity.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import process from 'node:process';

// Cada kit da produção em massa passa pela mesma conferência do LG 6.2 (scripts/check-nexo-massa.mjs).
for (const kit of MASSA_KITS) {
  test(`${kit.rotulo}: conferência do kit (uma prática por Tópico direto do Núcleo)`, () => {
    const r = spawnSync(process.execPath, ['scripts/check-nexo-massa.mjs', kit.topicId], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.deepEqual(kit.practices.map(p => p.nodeId), ramosDoKit(kit.mapa).map(ramo => ramo.id));
  });

  test(`${kit.rotulo}: registrado no app, com validador, atalho, componente e figura temática`, () => {
    const atividades = REVISION_ACTIVITIES.filter(a => a.topicId === kit.topicId && a.revision.kitPractice);
    assert.equal(atividades.length, kit.practices.length);
    for (const a of atividades) {
      assert.equal(a.modelId, 'revisao:' + kit.topicId + ':' + a.nodeId);
      for (const recomendar of [recommendKitPractice, recommendCuratedRevision]) {
        assert.equal(recomendar(a).status, 'recommended', a.label);
      }
    }
    assert.equal(kitPracticeComponentFor(kit.topicId), 'NexoMassaPractice');
    assert.equal(nexoShortcutFor(kit.topicId, false)?.visualLabEntry, true);
    assert.equal(fidelityOf(kit.topicId).cena, 'paragrafo');
    assert.equal(kitProntoParaAluno(kit.topicId), true);
    assert.deepEqual(validateFidelity({ [kit.topicId]: kit.fidelity }), []);
  });
}

test('produção em massa: nenhum Tópico repetido nem sobreposto a um kit feito à mão', () => {
  const ids = MASSA_KITS.map(kit => kit.topicId);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    const outros = REVISION_ACTIVITIES.filter(a => a.topicId === id && !(a.revision?.kitPractice?.etiqueta));
    assert.equal(outros.length, 0, id + ' já tinha prática no NEXO');
  }
});
