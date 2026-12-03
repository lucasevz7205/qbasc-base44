import test from 'node:test';
import assert from 'node:assert/strict';
import { kitPracticeBench } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { modeloDaBancada } from '../src/lib/nexo/kit-practice-engine.js';
import { TI11_PRACTICES as P } from '../src/lib/nexo/ti11-practices.js';

const figura = (modelo, resposta) => kitPracticeBench(modeloDaBancada(modelo, resposta), { tema: 'word' });
const textos = svg => [...svg.matchAll(/>([^<>]+)<[/]text>/g)].map(m => m[1]);
const tem = (svg, texto) => textos(svg).some(t => t.includes(texto));

test('a guia aberta pelo estado é a que acende na janela do Word', () => {
  const inserir = figura(P[2].exemplo.modelo, { guia: 'inserir', video: 'endereco' });
  const outra = figura(P[2].exemplo.modelo, { guia: 'outra', video: 'endereco' });
  assert.notEqual(inserir, outra);
  assert.equal(figura(P[0].treino, { formato: 'rtf', autorecuperacao: 'ligada', local: 'backstage' }) === figura(P[0].treino, { formato: 'rtf', autorecuperacao: 'ligada', local: 'faixa' }), false);
});

test('o documento mostra o objeto do estado: arquivo, caixa Salvar como, vídeo, estrutura e título', () => {
  assert.ok(tem(figura(P[0].treino, { formato: 'rtf', autorecuperacao: 'ligada', local: 'faixa' }), '.rtf'));
  assert.ok(tem(figura(P[0].treino, { formato: 'texto', autorecuperacao: 'ligada', local: 'faixa' }), '.txt'));
  assert.ok(tem(figura(P[0].exemplo.modelo, { tecla: 'f12' }), 'Salvar como'));
  assert.ok(!tem(figura(P[0].exemplo.modelo, { tecla: 'nenhuma' }), 'Salvar como'));
  assert.ok(tem(figura(P[2].exemplo.modelo, { guia: 'inserir', video: 'incorporado' }), 'Vídeo no texto'));
  assert.ok(tem(figura(P[3].exemplo.modelo, { guia: 'exibir', nivel: 'expandido' }), '2.1 Escopo'));
  assert.ok(!tem(figura(P[3].exemplo.modelo, { guia: 'exibir', nivel: 'recolhido' }), '2.1 Escopo'));
  assert.ok(tem(figura(P[4].exemplo.modelo, { efeito: 'aplicado' }), 'Título'));
});

test('o modo de exibição, o painel e o movimento mudam a janela', () => {
  const base = { modo: 'impressao', painel: 'fechado', movimento: 'vertical' };
  const treino = P[3].treino;
  assert.ok(tem(figura(treino, { ...base, modo: 'leitura' }), 'Modo de Leitura'));
  assert.ok(!tem(figura(treino, base), 'Modo de Leitura'));
  // O nome do controle também traz "Navegação"; o painel aberto soma o título do próprio painel.
  const navegacoes = r => textos(figura(treino, r)).filter(t => t === 'Navegação').length;
  assert.equal(navegacoes({ ...base, painel: 'aberto' }), navegacoes(base) + 1);
  assert.notEqual(figura(treino, { ...base, movimento: 'lado' }), figura(treino, base));
  assert.notEqual(figura(treino, { ...base, modo: 'web' }), figura(treino, base));
});

test('a cena nunca mostra o gabarito: a figura segue só o estado escolhido', () => {
  const m = P[0].treino;
  const errado = figura(m, { formato: 'texto', autorecuperacao: 'desligada', local: 'faixa' });
  assert.ok(tem(errado, '.txt') && !tem(errado, '.rtf'));
});
