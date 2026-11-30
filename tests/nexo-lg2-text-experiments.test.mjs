import test from 'node:test';
import assert from 'node:assert/strict';
import map from '../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };
import { LG2_REVISION_ACTIVITIES } from '../kits-complemento/nexo-revisao-2026-11-29/lg-2.js';
import { LG2_TEXT_EXPERIMENTS, lg2Passage, reviewLg2Passage } from '../src/lib/nexo/lg2-text-experiments.js';

test('LG 2 cobre os oito Tópicos do Núcleo e cada um dos 16 Ramos do mapa efetivo', () => {
  assert.deepEqual(LG2_TEXT_EXPERIMENTS.map(topic => topic.id), map.ramos.map(topic => topic.id));
  assert.deepEqual(LG2_TEXT_EXPERIMENTS.map(topic => topic.id), LG2_REVISION_ACTIVITIES.map(activity => activity.nodeId));
  for (const [index, topic] of LG2_TEXT_EXPERIMENTS.entries()) {
    const source = map.ramos[index];
    assert.equal(topic.title, source.t);
    assert.deepEqual(topic.cases.map(entry => entry.source), source.f.map(branch => ({
      id: branch.id, title: branch.t, reference: branch.x.src,
    })));
  }
});

test('cada correção cita o texto exibido, separa ausências de excessos e aceita a chave em qualquer ordem', () => {
  for (const topic of LG2_TEXT_EXPERIMENTS) {
    for (const experiment of topic.cases) {
      const original = lg2Passage(experiment, 'original');
      const revised = lg2Passage(experiment, 'revised');
      assert.ok(original.some((part, index) => part.text !== revised[index].text), experiment.title);
      assert.deepEqual(revised.map(part => part.changed),
        revised.map((part, index) => part.text !== original[index].text), experiment.title);
      for (const version of ['original', 'revised']) {
        const passage = lg2Passage(experiment, version);
        const key = experiment[version];
        assert.ok(key.marcas.length > 0 && key.marcas.length < passage.length, experiment.title);
        assert.equal(new Set(key.marcas).size, key.marcas.length);
        assert.equal(key.motivos.length, passage.length);
        assert.ok(key.motivos.every(Boolean));
        const correct = reviewLg2Passage(experiment, version, [...key.marcas].reverse());
        assert.equal(correct.correct, true, experiment.title);
        const contrast = reviewLg2Passage(experiment, version, passage
          .filter(part => !key.marcas.includes(part.index)).map(part => part.index));
        assert.equal(contrast.correct, false, experiment.title);
        for (const part of contrast.parts) {
          assert.equal(part.text, passage[part.index].text);
          assert.equal(part.state, key.marcas.includes(part.index) ? 'missing' : 'extra');
        }
      }
    }
  }
});

test('tempo cronológico e aspecto variam separadamente da forma de presente ou da localização no passado', () => {
  const [tempo] = LG2_TEXT_EXPERIMENTS.find(topic => topic.title === 'Tempo').cases;
  assert.equal(lg2Passage(tempo, 'original')[1].text, lg2Passage(tempo, 'revised')[1].text);
  assert.match(reviewLg2Passage(tempo, 'original', [1, 2]).sentido, /depois do momento da fala/);
  assert.match(reviewLg2Passage(tempo, 'revised', [1, 2]).sentido, /muda a localização/);
  const [aspecto] = LG2_TEXT_EXPERIMENTS.find(topic => topic.title === 'Aspecto').cases;
  assert.equal(lg2Passage(aspecto, 'original')[0].text, 'Ontem,');
  assert.equal(lg2Passage(aspecto, 'revised')[0].text, 'Ontem,');
  assert.match(reviewLg2Passage(aspecto, 'original', [1]).sentido, /dez horas.*perfectiva/);
  assert.match(reviewLg2Passage(aspecto, 'revised', [1, 2]).sentido, /em curso.*sem explicitar seu fim/);
});

test('sujeito, agente e paciente têm gabaritos independentes na troca do participante e na passiva', () => {
  const [papeis] = LG2_TEXT_EXPERIMENTS.find(topic => topic.title === 'Papéis semânticos').cases;
  assert.match(reviewLg2Passage(papeis, 'original', [0]).sentido, /sujeito e agente/);
  assert.match(reviewLg2Passage(papeis, 'revised', [0]).sentido, /sujeito.*causa/);
  const [voz, nominal] = LG2_TEXT_EXPERIMENTS.find(topic => topic.title === 'Voz e nominalização').cases;
  assert.match(reviewLg2Passage(voz, 'revised', [0, 1]).sentido, /vira sujeito e permanece paciente/);
  assert.equal(lg2Passage(nominal, 'original')[0].text, lg2Passage(nominal, 'revised')[0].text);
  assert.match(reviewLg2Passage(nominal, 'original', [1]).sentido, /agente/);
  assert.match(reviewLg2Passage(nominal, 'revised', [1]).sentido, /paciente/);
});
