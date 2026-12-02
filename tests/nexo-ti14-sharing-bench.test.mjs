import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ti14SharingBench, lampadasAcesas } from '../src/lib/nexo/anatomy/ti14-sharing-bench.mjs';
import { acessoDoLink } from '../src/lib/nexo/ti14-practices.js';

const litCount = svg => (svg.match(/data-lit=""/g) || []).length;

test('each lamp lit in the bench matches the access model, for every scope and permission', () => {
  for (const escopo of ['especificas', 'organizacao', 'qualquer']) {
    for (const permissao of ['ver', 'editar']) {
      const pessoas = acessoDoLink({ escopo, permissao });
      const svg = ti14SharingBench({ escopo, permissao }, pessoas);
      assert.equal(litCount(svg), lampadasAcesas(pessoas), `${escopo}/${permissao}`);
    }
  }
});

test('the bench is pure: same state, same markup', () => {
  const pessoas = acessoDoLink({ escopo: 'especificas', permissao: 'editar' });
  assert.equal(
    ti14SharingBench({ escopo: 'especificas', permissao: 'editar' }, pessoas),
    ti14SharingBench({ escopo: 'especificas', permissao: 'editar' }, pessoas),
  );
});

test('invalid scope or permission is rejected', () => {
  assert.throws(() => ti14SharingBench({ escopo: 'x', permissao: 'ver' }, []));
  assert.throws(() => ti14SharingBench({ escopo: 'organizacao', permissao: 'x' }, []));
});

test('the SVG is an accessible figure with a label', () => {
  const svg = ti14SharingBench({ escopo: 'organizacao', permissao: 'ver' }, acessoDoLink({ escopo: 'organizacao', permissao: 'ver' }));
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Bancada de compartilhamento: escopo organizacao, permissão ver"/);
});
