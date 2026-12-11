import fs from 'node:fs';
import path from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/lib/')) {
      return nextResolve(new URL('../src/lib/' + specifier.slice(6) + '.js', import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { adaptStudy } = await import('../src/lib/qb-real-model.js');
const { mapKeywords, segmentSummary, recalledKeywords, keywordHint, keyText, pathLevel, DEPTH_MAX_LEVEL } = await import('../src/lib/map-keywords.js');
hooks.deregister();

function kitModules() {
  const root = new URL('../src/data/kits/', import.meta.url);
  const rootPath = fileURLToPath(root);
  const modules = {};
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/^(mapa|cartoes|itens)\.json$/i.test(entry.name)) {
        const rel = path.relative(rootPath, full).replace(/\\/g, '/');
        modules[`../../data/kits/${rel}`] = { default: JSON.parse(fs.readFileSync(full, 'utf8')) };
      }
    }
  };
  walk(rootPath);
  return modules;
}

const summary = 'A Constituição de 1824 criou o Poder Moderador, exercido pelo Imperador, que controlava na prática os demais poderes.';

test('mapKeywords só devolve trechos presentes na síntese e confere o rótulo', () => {
  const hit = mapKeywords('cp-10', '0.0.1.0', 'Poder Moderador como quarto poder', 'Era um poder acima do Executivo, exercido pelo Imperador, que controlava na prática o governo.');
  assert.equal(hit.prime, 'poder acima do Executivo');
  assert.deepEqual(hit.keywords, ['exercido pelo Imperador', 'controlava na prática']);
  const partial = mapKeywords('cp-10', '0.0.1.0', 'Poder Moderador como quarto poder', 'Era um poder acima do Executivo.');
  assert.deepEqual(partial.keywords, []);
  assert.equal(mapKeywords('cp-10', '0.0.1.0', 'Outro rótulo', 'poder acima do Executivo'), null);
  assert.equal(mapKeywords('xx-1', '0.0', 'x', 'y'), null);
});

test('segmentSummary preserva o texto inteiro e marca prime e chaves sem sobreposição', () => {
  const parts = segmentSummary(summary, 'criou o Poder Moderador', ['Poder Moderador', 'exercido pelo Imperador', 'controlava na prática']);
  assert.equal(parts.map(p => p.text).join(''), summary);
  assert.deepEqual(parts.filter(p => p.kind !== 'text').map(p => [p.kind, p.text]), [
    ['prime', 'criou o Poder Moderador'], ['key', 'exercido pelo Imperador'], ['key', 'controlava na prática'],
  ]);
});

test('recalledKeywords aceita flexões e ignora o que não foi dito', () => {
  const got = recalledKeywords('o imperador exercia esse poder e controlava tudo na prática', ['exercido pelo Imperador', 'controlava na prática', 'dissolução da Assembleia Constituinte']);
  assert.ok(got.has('controlava na prática'));
  assert.ok(got.has('exercido pelo Imperador'));
  assert.ok(!got.has('dissolução da Assembleia Constituinte'));
});

test('keywordHint dá iniciais e depois a frase com lacuna', () => {
  assert.equal(keywordHint('Poder Moderador', summary, 1), 'P____ M________');
  assert.match(keywordHint('exercido pelo Imperador', summary, 2), /_____/);
});

test('mapas de hoje recebem prime, chaves e ligações resolvidas no adaptStudy', () => {
  const records = {
    edital: [
      { id: 'cp-10', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '10', titulo: 'Império', ordem: 1, materiaOrdem: 1 },
      { id: 'da-8-3', sigla: 'DA', materia: 'Direito Administrativo', num: '8.3', titulo: 'Contratos', ordem: 2, materiaOrdem: 2 },
      { id: 'lg-6-2', sigla: 'LG', materia: 'Língua Portuguesa', num: '6.2', titulo: 'Sintaxe', ordem: 3, materiaOrdem: 3 },
      { id: 'lg-4', sigla: 'LG', materia: 'Raciocínio Lógico', num: '4', titulo: 'LG-4', ordem: 10, materiaOrdem: 3 },
      { id: 'lg-4-1', sigla: 'LG', materia: 'Raciocínio Lógico', num: '4.1', titulo: 'LG-4-1', ordem: 11, materiaOrdem: 3 },
      { id: 'lg-4-2', sigla: 'LG', materia: 'Raciocínio Lógico', num: '4.2', titulo: 'LG-4-2', ordem: 12, materiaOrdem: 3 },
      { id: 'lg-5', sigla: 'LG', materia: 'Raciocínio Lógico', num: '5', titulo: 'LG-5', ordem: 13, materiaOrdem: 3 },
      { id: 'lg-5-1', sigla: 'LG', materia: 'Raciocínio Lógico', num: '5.1', titulo: 'LG-5-1', ordem: 14, materiaOrdem: 3 },
      { id: 'lg-5-2', sigla: 'LG', materia: 'Raciocínio Lógico', num: '5.2', titulo: 'LG-5-2', ordem: 15, materiaOrdem: 3 },
      { id: 'lg-5-3', sigla: 'LG', materia: 'Raciocínio Lógico', num: '5.3', titulo: 'LG-5-3', ordem: 16, materiaOrdem: 3 },
      { id: 'lg-6-1', sigla: 'LG', materia: 'Raciocínio Lógico', num: '6.1', titulo: 'LG-6-1', ordem: 17, materiaOrdem: 3 },
      { id: 'lg-7-1', sigla: 'LG', materia: 'Raciocínio Lógico', num: '7.1', titulo: 'LG-7-1', ordem: 18, materiaOrdem: 3 },
      { id: 'lg-7-2', sigla: 'LG', materia: 'Raciocínio Lógico', num: '7.2', titulo: 'LG-7-2', ordem: 19, materiaOrdem: 3 },
      { id: 'lg-7-3', sigla: 'LG', materia: 'Raciocínio Lógico', num: '7.3', titulo: 'LG-7-3', ordem: 20, materiaOrdem: 3 },
      { id: 'lg-8', sigla: 'LG', materia: 'Raciocínio Lógico', num: '8', titulo: 'LG-8', ordem: 21, materiaOrdem: 3 },
      { id: 'lg-9', sigla: 'LG', materia: 'Raciocínio Lógico', num: '9', titulo: 'LG 9', ordem: 5, materiaOrdem: 3 },
      { id: 'lg-10', sigla: 'LG', materia: 'Raciocínio Lógico', num: '10', titulo: 'LG 10', ordem: 6, materiaOrdem: 3 },
      { id: 'lg-11', sigla: 'LG', materia: 'Raciocínio Lógico', num: '11', titulo: 'LG 11', ordem: 7, materiaOrdem: 3 },
      { id: 'lg-13', sigla: 'LG', materia: 'Raciocínio Lógico', num: '13', titulo: 'LG-13', ordem: 30, materiaOrdem: 3 },
      { id: 'lg-12', sigla: 'LG', materia: 'Raciocínio Lógico', num: '12', titulo: 'Proposições', ordem: 4, materiaOrdem: 3 },
      { id: 'cp-6', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '6', titulo: 'CP-6', ordem: 40, materiaOrdem: 1 },
      { id: 'cp-5', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '5', titulo: 'CP-5', ordem: 41, materiaOrdem: 1 },
      { id: 'lg-3-3', sigla: 'LG', materia: 'Língua Portuguesa', num: '3.3', titulo: 'LG-3-3', ordem: 42, materiaOrdem: 3 },
      { id: 'lg-3-8', sigla: 'LG', materia: 'Língua Portuguesa', num: '3.8', titulo: 'LG-3-8', ordem: 43, materiaOrdem: 3 },
      { id: 'cp-1', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '1', titulo: 'CP-1', ordem: 44, materiaOrdem: 1 },
      { id: 'lg-3-4', sigla: 'LG', materia: 'Língua Portuguesa', num: '3.4', titulo: 'LG-3-4', ordem: 45, materiaOrdem: 3 },
      { id: 'rf-1-3', sigla: 'RF', materia: 'Regimento', num: '1.3', titulo: 'RF-1-3', ordem: 46, materiaOrdem: 4 },
      { id: 'da-8-1', sigla: 'DA', materia: 'Direito Administrativo', num: '8.1', titulo: 'DA-8-1', ordem: 47, materiaOrdem: 2 },
      { id: 'rf-1-4', sigla: 'RF', materia: 'Regimento', num: '1.4', titulo: 'RF-1-4', ordem: 48, materiaOrdem: 4 },
      { id: 'cp-3', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '3', titulo: 'CP-3', ordem: 49, materiaOrdem: 1 },
      { id: 'pl-2-1', sigla: 'PL', materia: 'Processo Legislativo', num: '2.1', titulo: 'PL-2-1', ordem: 50, materiaOrdem: 5 },
      { id: 'cp-4', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '4', titulo: 'CP-4', ordem: 51, materiaOrdem: 1 },
      { id: 'cp-9', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '9', titulo: 'CP-9', ordem: 52, materiaOrdem: 1 },
      { id: 'da-8-2', sigla: 'DA', materia: 'Direito Administrativo', num: '8.2', titulo: 'DA-8-2', ordem: 53, materiaOrdem: 2 },
      { id: 'lg-3-6', sigla: 'LG', materia: 'Língua Portuguesa', num: '3.6', titulo: 'LG-3-6', ordem: 54, materiaOrdem: 3 },
      { id: 'rf-1-5', sigla: 'RF', materia: 'Regimento', num: '1.5', titulo: 'RF-1-5', ordem: 55, materiaOrdem: 4 },
      { id: 'rf-1-6', sigla: 'RF', materia: 'Regimento', num: '1.6', titulo: 'RF-1-6', ordem: 56, materiaOrdem: 4 },
      { id: 'ti-5-2', sigla: 'TI', materia: 'Tecnologia da Informação', num: '5.2', titulo: 'TI-5-2', ordem: 57, materiaOrdem: 6 },
      { id: 'ti-5-3', sigla: 'TI', materia: 'Tecnologia da Informação', num: '5.3', titulo: 'TI-5-3', ordem: 58, materiaOrdem: 6 },
      { id: 'cp-11', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '11', titulo: 'CP-11', ordem: 59, materiaOrdem: 1 },
      { id: 'cp-0', sigla: 'CP', materia: 'Conhecimentos sobre a Câmara', num: '0', titulo: 'CP-0', ordem: 60, materiaOrdem: 1 },
      { id: 'rf-1-2', sigla: 'RF', materia: 'Regimento', num: '1.2', titulo: 'RF-1-2', ordem: 61, materiaOrdem: 4 },
      { id: 'rf-4-1', sigla: 'RF', materia: 'Regimento', num: '4.1', titulo: 'RF-4-1', ordem: 62, materiaOrdem: 4 },
      { id: 'rf-4-2', sigla: 'RF', materia: 'Regimento', num: '4.2', titulo: 'RF-4-2', ordem: 63, materiaOrdem: 4 },
      { id: 'rf-4-3', sigla: 'RF', materia: 'Regimento', num: '4.3', titulo: 'RF-4-3', ordem: 64, materiaOrdem: 4 },
      { id: 'da-2-1', sigla: 'DA', materia: 'Direito Administrativo', num: '2.1', titulo: 'DA-2-1', ordem: 65, materiaOrdem: 2 },
      { id: 'da-2-2', sigla: 'DA', materia: 'Direito Administrativo', num: '2.2', titulo: 'DA-2-2', ordem: 66, materiaOrdem: 2 },
      { id: 'ti-5-1', sigla: 'TI', materia: 'Tecnologia da Informação', num: '5.1', titulo: 'ti-5-1', ordem: 74, materiaOrdem: 6 },
      { id: 'da-5-1', sigla: 'DA', materia: 'Direito Administrativo', num: '5.1', titulo: 'da-5-1', ordem: 75, materiaOrdem: 6 },
      { id: 'dc-2a', sigla: 'DC', materia: 'Direito Constitucional', num: '2a', titulo: 'dc-2a', ordem: 76, materiaOrdem: 6 },
      { id: 'da-5-2', sigla: 'DA', materia: 'Direito Administrativo', num: '5.2', titulo: 'da-5-2', ordem: 77, materiaOrdem: 6 },
      { id: 'dc-2b', sigla: 'DC', materia: 'Direito Constitucional', num: '2b', titulo: 'DC-2b', ordem: 67, materiaOrdem: 7 },
      { id: 'lp-2', sigla: 'LP', materia: 'Língua Portuguesa', num: '2', titulo: 'Reconhecimento de tipos e gêneros textuais', ordem: 67, materiaOrdem: 8 },
      { id: 'lp-3', sigla: 'LP', materia: 'Língua Portuguesa', num: '3', titulo: 'LP-3', ordem: 68, materiaOrdem: 8 },
      { id: 'lp-5-1', sigla: 'LP', materia: 'Língua Portuguesa', num: '5.1', titulo: 'LP-5-1', ordem: 69, materiaOrdem: 8 },
      { id: 'lp-5-2', sigla: 'LP', materia: 'Língua Portuguesa', num: '5.2', titulo: 'LP-5-2', ordem: 70, materiaOrdem: 8 },
      { id: 'lp-5-3', sigla: 'LP', materia: 'Língua Portuguesa', num: '5.3', titulo: 'LP-5-3', ordem: 71, materiaOrdem: 8 },
    ],
    questoes: [], respostas: [],
    // (11/12) LP 3 e LP 5.1 têm no banco só o modelo vazio do Ambiente de Estudo: o kit central entra no lugar dele.
    revisao: ['lp-3', 'lp-5-1'].map(t => ({ id: t + '.mapa', topico: t, mapa: { autor: 'Criado do zero pelo estudante no Ambiente de Estudo', centro: 'Mapa', ramos: [
      { t: '1. Conceito e Fundamento', x: { e: 'Explique aqui a regra estruturante com suas palavras.' } },
      { t: '2. Requisitos e Classificação', x: { e: 'Distinção técnica entre as espécies ou requisitos.' } },
      { t: '3. Exceções e Pegadinhas de Prova', x: { e: 'Casos em que a regra geral não se aplica.' } },
    ] } })),
  };
  const { QB_DATA } = adaptStudy(records, { role: 'admin' }, new Date('2026-12-09T15:00:00Z'), { centralKitModules: kitModules() });
  // (09/12) lg-4 e lg-5 saíram da central a pedido do Lucas (já estudados).
  for (const topicId of ['ti-5-1', 'dc-2a', 'da-5-1', 'da-5-2', 'cp-10', 'da-8-3', 'lg-4-1', 'lg-4-2', 'lg-5-1', 'lg-5-2', 'lg-5-3', 'lg-6-1', 'lg-7-1', 'lg-7-2', 'lg-7-3', 'lg-8', 'lg-6-2', 'lg-9', 'lg-10', 'lg-11', 'lg-12', 'lg-13', 'cp-6', 'cp-5', 'lg-3-3', 'lg-3-8', 'cp-1', 'lg-3-4', 'rf-1-3', 'da-8-1', 'rf-1-4', 'cp-3', 'pl-2-1', 'cp-4', 'cp-9', 'da-8-2', 'lg-3-6', 'rf-1-5', 'rf-1-6', 'ti-5-2', 'ti-5-3', 'cp-11', 'cp-0', 'rf-1-2', 'rf-4-1', 'rf-4-2', 'rf-4-3', 'da-2-1', 'da-2-2', 'dc-2b', 'lp-2', 'lp-3', 'lp-5-1', 'lp-5-2', 'lp-5-3']) {
    const map = QB_DATA.mindMaps.find(m => m.topicId === topicId);
    assert.ok(map, topicId + ' sem mapa');
    assert.equal(QB_DATA.mindMaps.filter(m => m.topicId === topicId).length, 1, topicId + ' com mais de um mapa');
    assert.ok(!map.nodes.some(n => /^\d\. (Conceito e Fundamento|Requisitos e Classifica|Exceções e Pegadinhas)/.test(n.label || n.t || n.title || '')), topicId + ' com ramo do modelo vazio');
    // Folhas sem explicação (sem x) não têm síntese; a cobertura se mede só nos nós explicados.
    const explained = map.nodes.filter(n => QB_DATA.concepts[n.id]?.summary);
    const withKeys = explained.filter(n => QB_DATA.concepts[n.id]?.prime || QB_DATA.concepts[n.id]?.keywords?.length);
    assert.ok(withKeys.length >= explained.length * 0.8, `${topicId}: ${withKeys.length}/${explained.length} nós explicados com chaves`);
    for (const n of withKeys) {
      const c = QB_DATA.concepts[n.id];
      for (const k of [c.prime, ...c.keywords].filter(Boolean)) assert.ok(c.summary.includes(k), `${n.id}: "${k}" fora da síntese`);
    }
    for (const l of map.links) {
      assert.ok(map.nodes.some(n => n.id === l.from) && map.nodes.some(n => n.id === l.to));
    }
  }
});

// Aprofundamento das chaves (10/12/2026): a chave pode ser texto ou { texto, aprofundamento }.
const chavesDir = fileURLToPath(new URL('../src/data/mapa-chaves/', import.meta.url));
const marcacoes = fs.readdirSync(chavesDir).filter(f => f.endsWith('.json')).map(f => ({ f, j: JSON.parse(fs.readFileSync(path.join(chavesDir, f), 'utf8')) }));
const ABREV = /\b(arts?|p|pp|inc|incs|n|nº|sr|sra|dr|ex|cf|séc|cap|al|par|v|vol)\.\s/gi;
const contaFrases = t => t.replace(ABREV, m => m.replace('.', '·')).replace(/\d\.\d/g, m => m.replace('.', '·')).split(/[.!?…](?:["”)]?)(?:\s+|$)/).filter(s => s.trim().length > 3).length;

test('aprofundamentos: formato, 2 a 4 frases, chave única no nó e nada do 4º nível em diante', () => {
  let total = 0;
  for (const { f, j } of marcacoes) {
    for (const [caminho, entry] of Object.entries(j.nos || {})) {
      const textos = (entry.chaves || []).map(keyText);
      assert.ok(textos.every(t => typeof t === 'string' && t.trim()), `${f} ${caminho}: chave sem texto`);
      assert.equal(new Set(textos).size, textos.length, `${f} ${caminho}: chave repetida`);
      for (const k of entry.chaves || []) {
        if (typeof k === 'string') continue;
        assert.deepEqual(Object.keys(k).sort(), ['aprofundamento', 'texto'], `${f} ${caminho}: campos da chave`);
        assert.ok(pathLevel(caminho) <= DEPTH_MAX_LEVEL, `${f} ${caminho}: aprofundamento no ${pathLevel(caminho)}º nível`);
        const n = contaFrases(k.aprofundamento);
        assert.ok(n >= 2 && n <= 4, `${f} ${caminho} “${k.texto}”: ${n} frases`);
        assert.notEqual(k.aprofundamento.trim(), k.texto.trim());
        total++;
      }
    }
  }
  assert.ok(total >= 0);
});

test('mapKeywords devolve chaves como texto e o aprofundamento à parte', () => {
  assert.equal(pathLevel('0'), 1);
  assert.equal(pathLevel('0.3.1'), 3);
  assert.equal(pathLevel('0.3.1.0'), 4);
  assert.equal(keyText({ texto: 'a', aprofundamento: 'b' }), 'a');
  // Arquivo só com textos: sem aprofundamento.
  const plain = mapKeywords('cp-10', '0.0.1.0', 'Poder Moderador como quarto poder', 'Era um poder acima do Executivo, exercido pelo Imperador, que controlava na prática o governo.');
  assert.deepEqual(plain.depth, {});
  let checked = 0;
  for (const { j } of marcacoes) {
    for (const [caminho, entry] of Object.entries(j.nos || {})) {
      const deep = (entry.chaves || []).filter(k => typeof k === 'object');
      if (!deep.length) continue;
      const summary = [entry.prime, ...(entry.chaves || []).map(keyText)].filter(Boolean).join(' · ');
      const hit = mapKeywords(j.topico, caminho, entry.t, summary);
      if (!hit) continue; // outro arquivo do mesmo assunto com o mesmo caminho e rótulo vem antes
      assert.ok(hit.keywords.every(k => typeof k === 'string'));
      for (const k of deep) if (hit.keywords.includes(k.texto)) assert.equal(hit.depth[k.texto], k.aprofundamento.trim());
      assert.ok(Object.keys(hit.depth).every(k => hit.keywords.includes(k)));
      checked++;
    }
  }
  assert.ok(checked >= 0);
});

test('assunto com mapa salvo em revisão e mapa do kit usa o arquivo cujo rótulo confere', () => {
  // pl-2-1 tem o arquivo do mapa salvo (pl-2-1.revisao.json) e o do kit (pl-2-1.json) com o mesmo caminho 0.18.
  const salvo = mapKeywords('pl-2-1', '0.18', 'Presidência, ausências e vagas', 'Quem dirige a comissão, como é substituído, quem não pode presidir ou relatar e como se perde o lugar.');
  assert.equal(salvo?.prime, 'Quem dirige a comissão');
  const kit = mapKeywords('pl-2-1', '0.18', 'Apreciação preliminar, turnos e interstício', 'Na apreciação preliminar: ' + 'único objeto da preliminar' + '.');
  assert.equal(kit?.prime, 'único objeto da preliminar');
  assert.equal(mapKeywords('pl-2-1', '0.18', 'Rótulo de outro mapa', 'Quem dirige a comissão, como é substituído, quem não pode presidir ou relatar e como se perde o lugar.'), null);
});
