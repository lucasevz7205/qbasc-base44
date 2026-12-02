// Regra de verossimilhança da imagem com o conteúdo (NEXO · Laboratório Visual).
// A figura de um kit deve mostrar os objetos reais do assunto: no TI 1.4 (OneDrive), pastas,
// arquivos, nuvem, lixeira; no TI 1.1 (Word), página, faixa de opções, régua. Uma bancada de
// peças abstratas (botões, lâmpadas, caixas) que serviria a qualquer Tópico é "genérica": ela
// pode treinar, mas o kit não conta como pronto para o aluno enquanto a pendência não for sanada.
// Estados: `tematica` (figura toda do assunto), `parcial` (cena do assunto ao fundo, mecânica ainda com
// peças abstratas) e `generica`. Só `tematica` segue para o aluno.
// Este registro declara o estado de cada kit e é conferido por tests/nexo-visual-fidelity.test.mjs.

export const FIDELITY = Object.freeze({
  TEMATICA: 'tematica',
  PARCIAL: 'parcial',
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
  'rf-1-5': kit(FIDELITY.PARCIAL, {
    cena: 'fala',
    objetosReais: ['microfone','onda sonora','tela de legenda com texto transcrito'],
    pendencia: "Os controles ainda são seletores e lâmpadas. Mostrar a saída crua, a pontuação inferida e a capitalização no próprio texto da legenda.",
  }),
  'rf-1-6': kit(FIDELITY.PARCIAL, {
    cena: 'fala',
    objetosReais: ['microfone','onda sonora','tela de legenda com texto transcrito'],
    pendencia: "Os controles ainda são seletores e lâmpadas. Desenhar sotaques, estilos de fala e vocabulário da Casa como objetos da cena.",
  }),
  'rf-1-7': kit(FIDELITY.PARCIAL, {
    cena: 'fala',
    objetosReais: ['microfone','onda sonora','tela de legenda com texto transcrito'],
    pendencia: "Os controles ainda são seletores e lâmpadas. Mostrar resultado parcial e final na legenda e a latência como atraso visível da onda ao texto.",
  }),
  'cp-9': kit(FIDELITY.PARCIAL, {
    cena: 'estado',
    objetosReais: ['povo (pessoas)','poder soberano (palácio com colunata)','território (mapa com fronteira e bandeira)'],
    pendencia: "Bandejas, balança e postes ainda são abstratos. Fazer cada item da prática virar peça da cena (povo, poder, território).",
  }),
  'cp-10': kit(FIDELITY.PARCIAL, {
    cena: 'brasil',
    objetosReais: ['Congresso Nacional','urna eleitoral','mastro com bandeira'],
    pendencia: "Bandejas e trilho ainda são abstratos. Fazer cada marco histórico virar peça da cena.",
  }),
  'ti-1-1': kit(FIDELITY.PARCIAL, {
    cena: 'word',
    objetosReais: ['janela do Word','guias da faixa de opções','faixa de opções com grupos','régua','página com texto'],
    pendencia: "Os controles ainda são botões e lâmpadas. Acender a guia, o comando ou o efeito no próprio documento.",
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
    if ([FIDELITY.TEMATICA, FIDELITY.PARCIAL].includes(entry.status) && (entry.objetosReais?.length ?? 0) < 3) {
      errors.push(`${topicId}: kit temático ou parcial lista ao menos 3 objetos reais do assunto`);
    }
    if (entry.status !== FIDELITY.TEMATICA && !entry.pendencia?.trim()) {
      errors.push(`${topicId}: kit parcial ou genérico declara a pendência`);
    }
  }
  return errors;
}
