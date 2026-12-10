import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { isTemplateMap, mapFromItens, revisionMap, MAPS_FROM_ITENS } from '../src/lib/map-from-itens.js';

const template = () => ({
  centro: 'Regência verbal e nominal',
  autor: 'Criado do zero pelo estudante no Ambiente de Estudo',
  ramos: [
    { id: 'r1', t: '1. Conceito e Fundamento', x: { e: 'Explique aqui a regra estruturante com suas palavras.' } },
    { id: 'r2', t: '2. Requisitos e Classificação', x: { e: 'Distinção técnica entre as espécies ou requisitos.' } },
    { id: 'r3', t: '3. Exceções e Pegadinhas de Prova', x: { e: 'Casos em que a regra geral não se aplica.' } },
  ],
});
const doc = () => ({
  topico: 'lp-5-6', titulo: 'Regência verbal e nominal', mapa: template(),
  itens: [
    { grupo: 'Fundamentos', k: 'VTD', regra: 'Complemento sem preposição.', sub: 'quem pede o quê', ex: [['Comprei charutos.', 'VTD', 0]], trap: 'Troca por sinônimo.', src: 'LDI §8.1' },
    { grupo: 'Fundamentos', k: '', regra: 'sem rótulo: ignorado' },
    { grupo: 'Pronominais', k: 'Esquecer', regra: 'Tudo ou nada.', sub: 'tudo ou nada' },
    { grupo: 'Fundamentos', k: 'VTI', regra: 'Com preposição.', sub: 'quem pede o quê' },
  ],
});

test('modelo vazio intocado é reconhecido; editado não', () => {
  assert.ok(isTemplateMap(template()));
  const edited = template(); edited.ramos[0].x.e = 'Minha explicação';
  assert.equal(isTemplateMap(edited), false);
  assert.equal(isTemplateMap({ ramos: [] }), false);
});

test('mapa montado dos itens: grupos viram ramos, itens viram nós, três níveis', () => {
  const m = mapFromItens(doc(), '5.6');
  assert.equal(m.centro, 'LP 5.6 · Regência verbal e nominal');
  assert.deepEqual(m.ramos.map(r => r.t), ['1. Fundamentos', '2. Pronominais']);
  assert.deepEqual(m.ramos[0].f.map(f => f.t), ['VTD', 'VTI']);
  assert.equal(m.ramos[0].x.e, 'VTD: Complemento sem preposição. VTI: Com preposição.');
  assert.equal(m.ramos[0].rotulo, 'quem pede o quê');
  assert.equal(m.ramos[0].f[0].x.e, 'Complemento sem preposição.');
  assert.equal(m.ramos[0].f[0].x.ex, 'Comprei charutos. (VTD)');
  assert.equal(m.ramos[0].f[0].x.trap, 'Troca por sinônimo.');
  assert.ok(m.ramos.every(r => r.f.every(f => !f.f)));
  assert.equal(mapFromItens({ topico: 'lp-5-1', mapa: template() }), null);
});

test('revisionMap só troca o modelo vazio dos tópicos da lista', () => {
  assert.equal(revisionMap(doc(), 'lp-5-6').autor, 'Montado dos itens do kit (10/12/2026)');
  const outro = doc();
  assert.equal(revisionMap(outro, 'lp-9-9'), outro.mapa);
  const editado = doc(); editado.mapa.ramos[1].x.e = 'texto do aluno';
  assert.equal(revisionMap(editado, 'lp-5-6'), editado.mapa);
  assert.deepEqual([...MAPS_FROM_ITENS].sort(), ['lp-5-5', 'lp-5-6']);
});

test('marcas de LP 5.5 e 5.6 seguem os caminhos e rótulos do mapa montado', () => {
  for (const t of ['lp-5-5', 'lp-5-6']) {
    const j = JSON.parse(fs.readFileSync(new URL(`../src/data/mapa-chaves/${t}.json`, import.meta.url), 'utf8'));
    assert.equal(j.topico, t);
    const nos = Object.entries(j.nos);
    assert.ok(nos.length > 30, t);
    for (const [caminho, e] of nos) {
      assert.match(caminho, /^0\.\d+(\.\d+)?$/, `${t} ${caminho}`);
      if (caminho.split('.').length === 2) assert.match(e.t, /^\d+\. /, `${t} ${caminho}`);
      assert.ok(e.prime && e.prime.trim() === e.prime, `${t} ${caminho} prime`);
    }
  }
});
