import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analiseMicroSubtopicos, filtrarCartoesMicro, filtrarQuestoesMicro } from '../src/lib/navegador.js';
import {
  validarPropostas, revisaoRecord, revisaoId, lerRespostaPlanner, podeAlterarTarefa, plannerPrompt,
  MAX_REVISOES_SEMANA, DATA_PROVA,
} from '../src/lib/navegador-planner.js';

const subjects = [{ id: 'da', name: 'Direito Administrativo', topics: [{ id: 'da-1', title: 'Atos' }, { id: 'da-2', title: 'Poderes' }, { id: 'da-3', title: 'X' }] }];
const today = '2026-11-27'; // sexta
const horas = [0, 2, 2, 2, 2, 2, 2];
const base = { today, subjects, horas };
const p = (over = {}) => ({ topicId: 'da-1', data: '2026-11-30', minutos: 30, motivo: 'erro com certeza', ...over });

test('proposta válida vira registro novo de planejamento com origem navegador', () => {
  const { validas, descartadas } = validarPropostas([p()], base);
  assert.equal(descartadas.length, 0);
  const rec = revisaoRecord(validas[0], today, '2026-11-27T10:00:00Z');
  assert.equal(rec.origem, 'navegador');
  assert.equal(rec.tipo, 'revisao');
  assert.equal(rec.status, 'planejada');
  assert.equal(rec.data, '2026-11-30');
  assert.equal(rec.materia, 'Direito Administrativo');
  assert.equal(validas[0].id, revisaoId(today, 'da-1'));
  assert.equal(rec.automatica, undefined);
});

test('descarta assunto fora do edital, data inválida, passada, após a prova e duração fora da faixa', () => {
  const r = validarPropostas([
    p({ topicId: 'zz' }), p({ data: '30/11' }), p({ data: '2026-11-26' }), p({ data: DATA_PROVA }),
    p({ minutos: 5 }), p({ minutos: 90 }),
  ], base);
  assert.equal(r.validas.length, 0);
  assert.equal(r.descartadas.length, 6);
});

test('não duplica id existente nem repete assunto na mesma semana', () => {
  const ex = new Set([revisaoId(today, 'da-1')]);
  assert.equal(validarPropostas([p()], { ...base, existentes: ex }).validas.length, 0);
  assert.equal(validarPropostas([p(), p({ data: '2026-12-01' })], base).validas.length, 1);
});

test('respeita limite semanal e horas disponíveis do dia', () => {
  const muitas = Array.from({ length: 8 }, (_, i) => p({ topicId: 'da-' + (i % 3 + 1), data: '2026-12-0' + (i % 3 + 1) }));
  assert.ok(validarPropostas(muitas, base).validas.length <= MAX_REVISOES_SEMANA);
  assert.equal(validarPropostas([p()], { ...base, jaNaSemana: MAX_REVISOES_SEMANA }).validas.length, 0);
  // segunda tem 2 h; 45+45 cabe, 45+45+45 não.
  const r = validarPropostas([p({ topicId: 'da-1', minutos: 45 }), p({ topicId: 'da-2', minutos: 45 }), p({ topicId: 'da-3', minutos: 45 })], base);
  assert.equal(r.validas.length, 2);
  // dia sem horas (domingo = 0)
  assert.equal(validarPropostas([p({ data: '2026-11-29' })], base).validas.length, 0);
  // tarefas existentes ocupam o dia
  const tasks = [{ date: '2026-11-30', minutes: 100 }];
  assert.equal(validarPropostas([p({ minutos: 30 })], { ...base, tasks }).validas.length, 0);
});

test('resposta malformada da IA não lança e não gera propostas', () => {
  assert.deepEqual(lerRespostaPlanner('texto solto'), { resposta: 'texto solto', propostas: [] });
  assert.deepEqual(lerRespostaPlanner('{"resposta":"ok","propostas":[1]}').propostas, [1]);
  assert.deepEqual(lerRespostaPlanner(null), { resposta: '', propostas: [] });
  assert.equal(lerRespostaPlanner('```json\n{"resposta":"a","propostas":[]}\n```').resposta, 'a');
  assert.equal(validarPropostas([null, 7, {}], base).validas.length, 0);
});

test('o Navegador só altera tarefas que ele criou e que não foram concluídas', () => {
  assert.equal(podeAlterarTarefa({ raw: { origem: 'navegador' }, status: 'pending' }), true);
  assert.equal(podeAlterarTarefa({ raw: { origem: 'navegador' }, status: 'done' }), false);
  assert.equal(podeAlterarTarefa({ raw: { origem: 'qbasc' }, status: 'pending' }), false);
  assert.equal(podeAlterarTarefa(null), false);
});

test('o prompt carrega regras de amostra e proibições, e só os dados fornecidos', () => {
  const t = plannerPrompt({ resumo: { hoje: today }, history: [], userMessage: 'oi' });
  assert.match(t, /Nunca invente/);
  assert.match(t, /Tutory/);
  assert.match(t, /8 respostas/);
  assert.match(t, /"hoje":"2026-11-27"/);
});

import { atrasadasParaConfirmar, pedidoDeAtrasadas, registroConcluida } from '../src/lib/navegador-planner.js';

test('metas atrasadas: lista só as do estudante, ignora automáticas e arquivadas', () => {
  const tasks = [
    { id: 'a', status: 'late', auto: false, date: '2026-11-20', title: 'A', raw: {} },
    { id: 'b', status: 'late', auto: true, date: '2026-11-21', title: 'B', raw: {} },
    { id: 'c', status: 'late', auto: false, date: '2026-11-19', title: 'C', raw: { arquivadaEm: 'x' } },
    { id: 'd', status: 'pending', auto: false, date: '2026-12-01', title: 'D', raw: {} },
  ];
  const r = atrasadasParaConfirmar(tasks);
  assert.deepEqual(r.itens.map(i => i.id), ['a']);
  assert.equal(r.automaticasIgnoradas, 1);
});

test('pedido de retirar atrasadas é reconhecido e a conclusão preserva o registro', () => {
  assert.equal(pedidoDeAtrasadas('retire as metas atrasadas, porque elas ja foram cumpridas'), true);
  assert.equal(pedidoDeAtrasadas('o que está atrasado?'), false);
  const rec = registroConcluida({ raw: { titulo: 'T', status: 'planejada' } }, '2026-11-27T10:00:00Z');
  assert.equal(rec.titulo, 'T');
  assert.equal(rec.status, 'concluida');
});

import { planSettings } from '../src/lib/plan-settings.js';

test('salvar horas preserva modo e ciclo e limita a 0–24 h', () => {
  const atual = planSettings({ mode: 'cycle', cycle: [{ subjectId: 'da', name: 'DA', minutes: 60 }], hours: [0, 1, 1, 1, 1, 1, 0] });
  const novo = planSettings({ ...atual, hours: [0, 2, 99, -3, 2, 2, 1] });
  assert.equal(novo.mode, 'cycle');
  assert.equal(novo.cycle.length, 1);
  assert.deepEqual(novo.hours, [0, 2, 24, 0, 2, 2, 1]);
});

import { chamarComBackup, MODELO_BACKUP_PADRAO } from '../src/lib/navegador-planner.js';

test('Base44 é a chamada principal e o backup não roda quando ela funciona', async () => {
  let backup = 0;
  const r = await chamarComBackup({ principal: async () => 'base', backup: async () => { backup++; return 'gem'; } });
  assert.deepEqual(r, { reply: 'base', provider: 'base44', usouBackup: false });
  assert.equal(backup, 0);
});

test('o backup no Gemini é acionado quando a Base44 falha', async () => {
  const r = await chamarComBackup({ principal: async () => { throw new Error('créditos esgotados'); }, backup: async () => 'gem' });
  assert.deepEqual(r, { reply: 'gem', provider: 'gemini', usouBackup: true });
});

test('se os dois falham, o erro descreve ambos', async () => {
  await assert.rejects(
    chamarComBackup({ principal: async () => { throw new Error('A'); }, backup: async () => { throw new Error('B'); } }),
    /Base44 falhou \(A\).*Gemini também \(B\)/,
  );
  assert.equal(MODELO_BACKUP_PADRAO, 'gemini-flash-latest');
});


test('quando o aplicativo calcula as prioridades, chat explica e descarta propostas do modelo', () => {
  const prompt = plannerPrompt({
    resumo: { prioridadesCalculadas: [{ topicId: 'da-2', motivo: 'evidência fictícia' }] },
    userMessage: 'Agende isto em outra data.',
  });
  assert.match(prompt, /fonte de verdade/);
  assert.match(prompt, /O chat não monta datas ou metas/);
  assert.match(prompt, /da-2/);
  assert.deepEqual(lerRespostaPlanner({ resposta: 'Acesse o painel.', propostas: [p()] }, { somenteExplicacao: true }), {
    resposta: 'Acesse o painel.', propostas: [],
  });
});

import { diagnosticarMomentoEstudo, normalizarAcoesAgente, pedidoDePlano, respostaAgenteLocal, resumoParaPlanner } from '../src/lib/navegador-planner.js';

test('diagnóstico cognitivo e resumo integram causas de erro, cartões atrasados e capacidade da agenda', () => {
  assert.equal(pedidoDePlano('Montar plano no tempo livre'), true);
  assert.equal(pedidoDePlano('quero agendar minhas revisões na semana'), true);
  assert.equal(pedidoDePlano('qual minha nota líquida?'), false);

  const topicos = {
    geral: { validas: 20, acerto: 0.65, certezaN: 8, certezaErros: 3, causas: { recuperacao: 4, compreensao: 1, interferencia: 0, leitura: 0 } },
    calibracao: [{ nivel: 3, n: 8, acerto: 0.625, amostraPequena: true }],
    topicos: [{ topico: 'da-1', validas: 10, acerto: 0.4, intervaloAcerto: { low: 0.17, high: 0.69 }, E: 6, certezaErros: 3, causaDominante: 'recuperacao', sinal: 'fraco' }],
  };
  const erros = {
    de: '2026-11-20', ate: '2026-11-26', totalErros: 6,
    pareto: [{ topico: 'da-1', erros: 6, certeza: 3, acumulada: 1 }],
    foco: ['da-1'],
    recuperacao: { diasMinimos: 2, errosComRetorno: 2, taxa: 0.5 },
    meta: { alvo: 0.8, acertoFoco: 0.4, nFoco: 10 },
    mitigacao: [],
  };
  const cartoes = { atrasados: 4, revisoesValidas: 15, principal: { taxa: 0.8, amostraSuficiente: false }, lapsosRepetidos: [{ topico: 'da-1', lapsos: 2 }] };
  const tasks = [{ id: 't1', status: 'late', auto: false, date: '2026-11-25', title: 'T1', minutes: 30, raw: {} }];

  const resumo = resumoParaPlanner({ topicos, erros, tasks, today, subjects, horas, cartoes });
  assert.equal(resumo.geral.causaPrincipal, 'recuperacao');
  assert.equal(resumo.assuntosComSinal[0].metodoRecomendado, 'flashcards');
  assert.equal(resumo.assuntosComSinal[0].acaoProva, 'branco');
  assert.equal(resumo.cartoes.atrasados, 4);
  assert.equal(resumo.agendaResumo.atrasadasManuais, 1);

  const diag = diagnosticarMomentoEstudo({
    topicos, erros, cartoes, tasks, today, horas,
    prioridades: [{ topicId: 'da-1', titulo: 'Atos', materia: 'Direito Administrativo', tipo: 'recuperacao' }],
  });
  assert.equal(diag.principal.topicId, 'da-1');
  assert.equal(diag.causaGlobal.codigo, 'recuperacao');
  assert.equal(diag.atrasadasCount, 1);
  assert.equal(diag.cartoesAtrasados, 4);
  assert.equal(diag.certezaErros, 3);
  assert.ok(diag.minutosLivres7d > 0);

  const acoes = normalizarAcoesAgente([
    { tipo: 'abrir_feynman', rotulo: 'Aplicar Feynman', topicId: 'da-1' },
    { tipo: 'invalido', rotulo: 'Ignorar' },
  ]);
  assert.equal(acoes.length, 1);
  assert.equal(acoes[0].tipo, 'abrir_feynman');

  const comAcoes = lerRespostaPlanner({ resposta: 'Use Feynman.', propostas: [], acoes }, { somenteExplicacao: true });
  assert.equal(comAcoes.acoes.length, 1);

  const localFeynman = respostaAgenteLocal({ userMessage: 'Como funciona o método Feynman?', diagnostico: diag, topicos, erros });
  assert.match(localFeynman.resposta, /Feynman/);
  assert.equal(localFeynman.acoes[0].tipo, 'abrir_feynman');

  const localPareto = respostaAgenteLocal({
    userMessage: 'Qual meu Pareto 80/20 de dano líquido e mecanismos?',
    diagnostico: diag,
    topicos,
    erros: {
      ...erros,
      paretoDano: [{ topico: 'dc-1', dano: 8, erros: 5, certeza: 3, acumulada: 0.65 }],
      paretoMecanismos: [{ codigo: 'F3', erros: 4, certeza: 2, dano: 6, acumulada: 0.8, topicos: ['dc-1'] }],
    },
  });
  assert.match(localPareto.resposta, /F3/);
  assert.equal(localPareto.acoes[0].tipo, 'abrir_tutor');
  assert.equal(localPareto.acoes[0].modoTutor, 'armadilhas');
});

import {
  ajusteMetaRecord, normalizarPraticaNavegador, podeRemoverTarefaNoAjuste, registroArquivada, registroRestaurada, validarAjustePlano,
} from '../src/lib/navegador-planner.js';

test('ajuste de planejamento valida remoções e os 6 tipos de prática (mapa, cards, itens, tutor, feynman, nexo)', () => {
  assert.equal(normalizarPraticaNavegador('mapa mental'), 'mapa');
  assert.equal(normalizarPraticaNavegador('cards'), 'flashcards');
  assert.equal(normalizarPraticaNavegador('itens'), 'questoes');
  assert.equal(normalizarPraticaNavegador('conversa com o tutor'), 'tutor');
  assert.equal(normalizarPraticaNavegador('Laboratório Feynman'), 'feynman');
  assert.equal(normalizarPraticaNavegador('prática no laboratório visual'), 'nexo');

  const tasks = [
    { id: 't-pend', date: '2026-11-30', title: 'Estudo antigo', subject: 'Direito Administrativo', minutes: 90, type: 'estudo', status: 'pending', auto: false, raw: { titulo: 'Estudo antigo' } },
    { id: 't-done', date: '2026-11-30', title: 'Já feita', subject: 'Direito Administrativo', minutes: 30, type: 'estudo', status: 'done', auto: false, raw: {} },
    { id: 't-auto', date: '2026-11-30', title: 'Auto', subject: 'Direito Administrativo', minutes: 20, type: 'revisao', status: 'pending', auto: true, raw: {} },
  ];
  assert.equal(podeRemoverTarefaNoAjuste(tasks[0]), true);
  assert.equal(podeRemoverTarefaNoAjuste(tasks[1]), false);
  assert.equal(podeRemoverTarefaNoAjuste(tasks[2]), false);

  const validado = validarAjustePlano({
    remover: [
      { taskId: 't-pend', motivo: 'Substituir por práticas ativas' },
      { taskId: 't-done', motivo: 'Tentar apagar concluída' },
      { taskId: 't-auto', motivo: 'Tentar apagar automática' },
    ],
    adicionar: [
      { topicId: 'da-1', pratica: 'mapa', data: '2026-11-30', minutos: 20, motivo: 'Estruturar atos' },
      { topicId: 'da-1', pratica: 'flashcards', data: '2026-11-30', minutos: 15, motivo: 'Fixar atributos' },
      { topicId: 'da-1', pratica: 'questoes', data: '2026-12-01', minutos: 25, motivo: 'Aferir em itens C/E' },
      { topicId: 'da-2', pratica: 'tutor', data: '2026-12-01', minutos: 20, modoTutor: 'armadilhas', motivo: 'Treinar pegadinhas' },
      { topicId: 'da-2', pratica: 'feynman', data: '2026-12-02', minutos: 20, motivo: 'Autoexplicar poderes' },
      { topicId: 'da-1', pratica: 'nexo', data: '2026-12-02', minutos: 20, motivo: 'Bancada visual' },
      { topicId: 'da-3', pratica: 'nexo', data: '2026-12-02', minutos: 20, motivo: 'Sem bancada NEXO' },
    ],
  }, { today, subjects, horas, tasks, nexoTopics: ['da-1'] });

  assert.equal(validado.remover.length, 1);
  assert.equal(validado.remover[0].id, 't-pend');
  assert.equal(validado.adicionar.length, 6);
  assert.deepEqual(validado.adicionar.map(a => a.tipoTarefa), ['mapa', 'flashcards', 'questoes', 'tutor', 'feynman', 'pratica']);
  assert.equal(validado.descartadas.length, 3); // t-done, t-auto e da-3 sem NEXO

  const recTutor = ajusteMetaRecord(validado.adicionar.find(a => a.pratica === 'tutor'), today, '2026-11-27T12:00:00Z');
  assert.equal(recTutor.tipo, 'tutor');
  assert.equal(recTutor.modoTutor, 'armadilhas');
  assert.equal(recTutor.origem, 'navegador');
  assert.match(recTutor.titulo, /^Tutor: /);

  const recNexo = ajusteMetaRecord(validado.adicionar.find(a => a.pratica === 'nexo'), today, '2026-11-27T12:00:00Z');
  assert.equal(recNexo.tipo, 'pratica');
  assert.match(recNexo.titulo, /^Prática NEXO: /);

  const arq = registroArquivada(tasks[0], '2026-11-27T12:00:00Z');
  assert.equal(arq.arquivadaEm, '2026-11-27T12:00:00Z');
  const rest = registroRestaurada(tasks[0].raw, '2026-11-27T12:05:00Z');
  assert.equal(rest.arquivadaEm, null);

  const lido = lerRespostaPlanner({
    resposta: 'Ajustei sua semana.',
    propostas: [],
    ajustePlano: {
      adicionar: [{ topicId: 'da-1', pratica: 'feynman', data: '2026-11-30', minutos: 20, motivo: 'ok' }],
      remover: [{ taskId: 't-pend', motivo: 'troca' }],
      restaurar: [{ taskId: 't-arq', motivo: 'recuperar meta apagada' }],
    },
  }, { somenteExplicacao: true });
  assert.equal(lido.ajustePlano.adicionar.length, 1);
  assert.equal(lido.ajustePlano.remover.length, 1);
  assert.equal(lido.ajustePlano.restaurar.length, 1);

  const archivedTasks = [
    { id: 't-arq', date: '2026-12-01', title: 'Simulado integral', subject: '', minutes: 180, type: 'simulado', status: 'pending', auto: false, raw: { titulo: 'Simulado integral', data: '2026-12-01', arquivadaEm: '2026-11-27T11:00:00Z' } },
  ];
  const valRest = validarAjustePlano({
    restaurar: [
      { taskId: 't-arq', motivo: 'colocar de volta' },
      { taskId: 'inexistente', motivo: 'teste' },
    ],
  }, { today, subjects, horas, tasks, archivedTasks });
  assert.equal(valRest.restaurar.length, 1);
  assert.equal(valRest.restaurar[0].id, 't-arq');
  assert.equal(valRest.restaurar[0].data, '2026-12-01');
  assert.equal(valRest.descartadas.length, 1);

  const restNovaData = registroRestaurada(archivedTasks[0].raw, '2026-11-27T12:10:00Z', '2026-12-05');
  assert.equal(restNovaData.arquivadaEm, null);
  assert.equal(restNovaData.data, '2026-12-05');
});

test('ajuste de planejamento aceita Discursiva sem assunto no edital e também vinculada a um tópico', () => {
  assert.equal(normalizarPraticaNavegador('discursiva'), 'discursiva');
  assert.equal(normalizarPraticaNavegador('Redação'), 'discursiva');
  assert.equal(normalizarPraticaNavegador('prova discursiva'), 'discursiva');

  const validado = validarAjustePlano({
    adicionar: [
      { pratica: 'discursiva', titulo: 'Estudo de caso (30 linhas)', data: '2026-12-03', minutos: 90, motivo: 'Treinar estruturação discursiva' },
      { pratica: 'discursiva', topicId: 'da-1', data: '2026-12-04', minutos: 60, motivo: 'Discursiva sobre atos administrativos' },
    ],
  }, { today, subjects, horas, tasks: [] });

  assert.equal(validado.descartadas.length, 0);
  assert.equal(validado.adicionar.length, 2);

  const livre = validado.adicionar[0];
  assert.equal(livre.tipoTarefa, 'discursiva');
  assert.equal(livre.materia, 'Discursiva');
  assert.equal(livre.topicId, null);
  assert.equal(livre.titulo, 'Estudo de caso (30 linhas)');
  const recLivre = ajusteMetaRecord(livre, today, '2026-11-27T12:00:00Z');
  assert.equal(recLivre.tipo, 'discursiva');
  assert.equal(recLivre.materia, 'Discursiva');
  assert.equal(recLivre.titulo, 'Discursiva: Estudo de caso (30 linhas)');
  assert.equal('topicId' in recLivre, false);

  const vinculada = validado.adicionar[1];
  assert.equal(vinculada.materia, 'Direito Administrativo');
  assert.equal(vinculada.topicId, 'da-1');
  const recVinc = ajusteMetaRecord(vinculada, today, '2026-11-27T12:00:00Z');
  assert.equal(recVinc.tipo, 'discursiva');
  assert.equal(recVinc.topicId, 'da-1');
});

test('análise micro detecta ponto fraco mascarado dentro de assunto forte e integra com ações e metas', () => {
  const dcSubjects = [{ id: 'dc', name: 'Direito Constitucional', topics: [{ id: 'dc-2b', title: 'Direitos e garantias individuais' }] }];
  const mindMaps = [{ id: 'dc-2b::mapa', topicId: 'dc-2b' }];
  const mapNodes = [
    { id: 'dc-2b::mapa', parent: null, label: 'Art. 5º' },
    { id: 'dc-2b::mapa::0.1', parent: 'dc-2b::mapa', label: 'Direito à vida e igualdade' },
    { id: 'dc-2b::mapa::0.8', parent: 'dc-2b::mapa', label: 'Remédios constitucionais' },
  ];
  const respostas = [
    // 10 acertos em outro ramo (assunto macro fica com 11/14 = 79% >= 65%)
    ...Array.from({ length: 10 }, (_, i) => ({
      data: `2026-11-2${Math.min(6, i % 7)}T10:00:00Z`,
      itemId: `q-ok-${i}`,
      topico: 'dc-2b',
      no: 'dc-2b::mapa::0.1',
      resultado: 'C',
      confianca: 3,
    })),
    // 3 erros (2 com certeza) e 1 acerto em Remédios constitucionais (25% -> mascarado!)
    { data: '2026-11-24T10:00:00Z', itemId: 'q-rem-1', topico: 'dc-2b', no: 'dc-2b::mapa::0.8', resultado: 'E', confianca: 3, mecanismo: 'F3', causa: 'interferencia' },
    { data: '2026-11-25T10:00:00Z', itemId: 'q-rem-2', topico: 'dc-2b', no: 'dc-2b::mapa::0.8', resultado: 'E', confianca: 3, mecanismo: 'F3', causa: 'interferencia' },
    { data: '2026-11-26T10:00:00Z', itemId: 'q-rem-3', topico: 'dc-2b', no: 'dc-2b::mapa::0.8', resultado: 'E', confianca: 2, mecanismo: 'F5' },
    { data: '2026-11-26T11:00:00Z', itemId: 'q-rem-4', topico: 'dc-2b', no: 'dc-2b::mapa::0.8', resultado: 'C', confianca: 2 },
  ];
  const questionBank = [
    { id: 'q-rem-1', topicId: 'dc-2b', node: 'dc-2b::mapa::0.8', key: 'E', raw: { tema: 'Remédios constitucionais' }, response: { tentativas: 1 } },
    { id: 'q-rem-nova', topicId: 'dc-2b', node: 'dc-2b::mapa::0.8', key: 'C', raw: { tema: 'Remédios constitucionais' } },
    { id: 'q-outro', topicId: 'dc-2b', node: 'dc-2b::mapa::0.1', key: 'C', raw: { tema: 'Direito à vida' } },
  ];
  const flashcards = [
    { id: 'c-rem-1', topicId: 'dc-2b', node: 'dc-2b::mapa::0.8', tema: 'Remédios constitucionais' },
    { id: 'c-outro', topicId: 'dc-2b', node: 'dc-2b::mapa::0.1', tema: 'Direito à vida' },
  ];

  const micro = analiseMicroSubtopicos(respostas, today, { mapNodes, mindMaps, questions: questionBank });
  assert.equal(micro.pontosFracosMicro.length, 1);
  assert.equal(micro.mascaradosCount, 1);
  const rem = micro.pontosFracosMicro[0];
  assert.equal(rem.subtopico, 'Remédios constitucionais');
  assert.equal(rem.nodeId, 'dc-2b::mapa::0.8');
  assert.equal(rem.mascarado, true);
  assert.equal(rem.mecanismoDominante, 'F3');
  assert.equal(rem.causaDominante, 'interferencia');
  assert.equal(rem.questoesNovas, 1);

  const filtradas = filtrarQuestoesMicro(questionBank, { topicId: 'dc-2b', nodeId: 'dc-2b::mapa::0.8', subtopico: 'Remédios constitucionais' });
  assert.deepEqual(filtradas.map(q => q.id), ['q-rem-nova']);
  const cardsFiltrados = filtrarCartoesMicro(flashcards, { topicId: 'dc-2b', nodeId: 'dc-2b::mapa::0.8' });
  assert.deepEqual(cardsFiltrados.map(c => c.id), ['c-rem-1']);

  const resumo = resumoParaPlanner({
    topicos: { geral: { validas: 14, acerto: 11 / 14, causas: {} }, topicos: [] },
    erros: { de: '2026-11-20', ate: '2026-11-26', pareto: [], foco: [], recuperacao: { diasMinimos: 2, errosComRetorno: 0, taxa: null }, meta: { alvo: 0.8, acertoFoco: null, nFoco: 0 }, mitigacao: [] },
    today,
    subjects: dcSubjects,
    horas,
    micro,
  });
  assert.equal(resumo.pontosFracosMicro.length, 1);
  assert.equal(resumo.pontosFracosMicro[0].mascarado, true);
  assert.equal(resumo.pontosFracosMicro[0].subtopico, 'Remédios constitucionais');

  const diag = diagnosticarMomentoEstudo({ topicos: { geral: { validas: 14 } }, erros: {}, today, horas, micro });
  assert.equal(diag.microPrincipal?.subtopico, 'Remédios constitucionais');
  assert.equal(diag.microPrincipal?.mascarado, true);

  const local = respostaAgenteLocal({ userMessage: 'Quais pontos fracos ocultos na análise micro?', diagnostico: diag, topicos: {}, erros: {}, micro });
  assert.match(local.resposta, /Remédios constitucionais/);
  assert.equal(local.acoes[0].nodeId, 'dc-2b::mapa::0.8');
  assert.equal(local.acoes[0].subtopico, 'Remédios constitucionais');

  const acoesNorm = normalizarAcoesAgente([{ tipo: 'iniciar_questoes', rotulo: 'Treino Remédios', topicId: 'dc-2b', nodeId: 'dc-2b::mapa::0.8', subtopico: 'Remédios constitucionais' }]);
  assert.equal(acoesNorm[0].nodeId, 'dc-2b::mapa::0.8');
  assert.equal(acoesNorm[0].subtopico, 'Remédios constitucionais');

  const ajuste = validarAjustePlano({
    adicionar: [{ topicId: 'dc-2b', nodeId: 'dc-2b::mapa::0.8', subtopico: 'Remédios constitucionais', pratica: 'questoes', data: '2026-11-30', minutos: 25, motivo: 'Ponto fraco mascarado' }],
  }, { today, subjects: dcSubjects, horas, tasks: [] });
  assert.equal(ajuste.adicionar.length, 1);
  assert.equal(ajuste.adicionar[0].nodeId, 'dc-2b::mapa::0.8');
  assert.equal(ajuste.adicionar[0].subtopico, 'Remédios constitucionais');
  assert.match(ajuste.adicionar[0].titulo, /Remédios constitucionais/);
  const rec = ajusteMetaRecord(ajuste.adicionar[0], today, '2026-11-27T12:00:00Z');
  assert.equal(rec.nodeId, 'dc-2b::mapa::0.8');
  assert.equal(rec.subtopico, 'Remédios constitucionais');
});