// Regra de verossimilhança da imagem com o conteúdo (NEXO · Laboratório Visual).
// A figura de um kit deve mostrar os objetos reais do assunto: no TI 1.4 (OneDrive), pastas,
// arquivos, nuvem, lixeira; no TI 1.1 (Word), página, faixa de opções, régua. Uma bancada de
// peças abstratas (botões, lâmpadas, caixas) que serviria a qualquer Tópico é "genérica": ela
// pode treinar, mas o kit não conta como pronto para o aluno enquanto a pendência não for sanada.
// Este registro declara o estado de cada kit e é conferido por tests/nexo-visual-fidelity.test.mjs.

export const FIDELITY = Object.freeze({
  TEMATICA: 'tematica',
  GENERICA: 'generica',
});

const kit = (status, detalhe) => Object.freeze({ status, ...detalhe });

// `objetosReais`: o que o aluno reconhece do assunto em cada figura.
// `pendencia`: o que falta para a figura ser verossímil (só para kits genéricos).
export const VISUAL_FIDELITY = Object.freeze({
  'ti-1-4': kit(FIDELITY.TEMATICA, {
    objetosReais: ['pasta do OneDrive', 'arquivo', 'nuvem', 'marca de disponível', 'lixeira', 'histórico de versões',
      'barra de espaço', 'janela de compartilhamento com link e pessoas'],
  }),
  'rf-1-5': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Trocar seletores e lâmpadas por objetos da fala e do texto: microfone, onda sonora, linha de texto reconhecido, sinais de pontuação.',
  }),
  'rf-1-6': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Desenhar o objeto de cada prática do tópico, não o painel genérico das práticas RF.',
  }),
  'rf-1-7': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Desenhar o objeto de cada prática do tópico, não o painel genérico das práticas RF.',
  }),
  'cp-9': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Bandejas, balança e fios abstratos: mostrar território, povo, poder e as formas de Estado como objetos do conceito.',
  }),
  'cp-10': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Bandejas, balança e fios abstratos: mostrar os marcos e instituições da formação do Estado brasileiro.',
  }),
  'ti-1-1': kit(FIDELITY.GENERICA, {
    objetosReais: [],
    pendencia: 'Trocar o painel genérico por página do Word, faixa de opções, régua, margens e painel de estilos.',
  }),
});

export function fidelityOf(topicId) {
  return VISUAL_FIDELITY[topicId] ?? null;
}

// Um kit só é entregue ao aluno quando a figura for temática (regra para os próximos kits).
export function kitProntoParaAluno(topicId) {
  return fidelityOf(topicId)?.status === FIDELITY.TEMATICA;
}

// Erros de forma do registro: tema precisa de objetos reais; genérico, de pendência dita.
export function validateFidelity(registry = VISUAL_FIDELITY) {
  const errors = [];
  for (const [topicId, entry] of Object.entries(registry)) {
    if (!Object.values(FIDELITY).includes(entry.status)) errors.push(`${topicId}: status inválido`);
    if (entry.status === FIDELITY.TEMATICA && (entry.objetosReais?.length ?? 0) < 3) {
      errors.push(`${topicId}: kit temático lista ao menos 3 objetos reais do assunto`);
    }
    if (entry.status === FIDELITY.GENERICA && !entry.pendencia?.trim()) {
      errors.push(`${topicId}: kit genérico declara a pendência`);
    }
  }
  return errors;
}
