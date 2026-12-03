// Legenda do RF 1.5: o texto que a tela de legenda da bancada mostra em cada prática.
// Regra de verossimilhança: a imagem mostra o que o conteúdo diz. Cada decisão do aluno muda o
// texto da legenda como a decisão mudaria a transcrição (sinais, caixa, forma escrita, revisão).
// Recebe só o estado (ajustes, ativas), nunca o gabarito. Função pura: mesmo estado → mesmas linhas.

const L = (texto, tom = 'hi') => ({ texto, tom });
const sem = L('…', 'lo');

// r1 · Saída crua e pontuação
function r1(modo, ajustes) {
  if (modo === 'exemplo') {
    const crua = 'senhor presidente peço a palavra pela ordem';
    if (ajustes.modo !== 'sinais') return [L('Saída do reconhecedor', 'mid'), L(crua)];
    if (ajustes.origem === 'predicao') return [L('Sinais inferidos da fala', 'mid'), L('Senhor Presidente, peço a palavra. Pela ordem.')];
    return [L('Sinais restaurados do roteiro', 'mid'), L('Senhor Presidente, peço a palavra pela ordem.')];
  }
  const trechos = [
    { id: 'trecho1', cru: 'o parecer da comissão é favorável ao projeto', restaurado: 'O parecer da comissão é favorável ao projeto.', predito: 'O parecer da comissão, é favorável ao projeto.' },
    { id: 'trecho2', cru: 'bom eu acho que sim mas precisamos ver os números', restaurado: null, predito: 'Bom, eu acho que sim, mas precisamos ver os números.' },
  ];
  return trechos.flatMap((trecho, i) => {
    const escolha = ajustes[trecho.id];
    const texto = escolha === 'restauracao' ? (trecho.restaurado ?? trecho.cru) : escolha === 'predicao' ? trecho.predito : trecho.cru;
    const comSinais = escolha === 'predicao' || (escolha === 'restauracao' && trecho.restaurado);
    return [L('Trecho ' + (i + 1) + (escolha ? '' : ' · sem tratamento'), 'mid'), L(texto, comSinais ? 'hi' : 'mid')];
  });
}

// r2 · Pistas e arranjos de pontuação
const PISTA = { lexica: 'pista lexical', prosodica: 'pista prosódica', arranjo: 'arranjo integrado' };
function r2(modo, ajustes) {
  if (modo === 'exemplo') {
    const por = {
      lexica: [L('quem vem'), L('palavra interrogativa no início → pergunta', 'mid')],
      prosodica: [L('quem vem   ↗ tom sobe no fim'), L('indício vem do áudio: tom e pausa', 'mid')],
      arranjo: [L('Quem vem?'), L('sinais chegam junto com as palavras', 'mid')],
    };
    return por[ajustes.indicio] ?? [L('quem vem'), sem];
  }
  const situacoes = [
    { id: 'A', texto: 'por que o prazo foi encerrado' },
    { id: 'B', texto: 'o orador segue…  ↘ pausa, queda de tom' },
    { id: 'C', texto: 'Palavras e sinais no mesmo passo.' },
  ];
  return situacoes.flatMap(s => [
    L(s.id + ' · ' + s.texto),
    L(ajustes[s.id] ? '↳ ' + PISTA[ajustes[s.id]] : '↳ de onde vem o indício?', ajustes[s.id] ? 'mid' : 'lo'),
  ]);
}

// r3 · Capitalização e normalização inversa: cada operação age sobre o texto da tarefa.
const ITENS_R3 = [
  { ids: ['e1', 'T1'], entrada: 'doze por cento', saida: { cap: 'Doze por cento', itn: '12%', tts: '♪ doze por cento' } },
  { ids: ['e2', 'T2'], entrada: 'senado federal', saida: { cap: 'Senado Federal', itn: 'senado federal', tts: '♪ senado federal' } },
  { ids: ['e3', 'T3'], entrada: 'R$ 50', saida: { cap: 'R$ 50', itn: 'R$ 50', tts: '♪ cinquenta reais' } },
];
function r3(modo, ajustes) {
  return ITENS_R3.map(item => {
    const escolha = item.ids.map(id => ajustes[id]).find(Boolean);
    return L(item.entrada + '  →  ' + (escolha ? item.saida[escolha] : '…'), escolha ? 'hi' : 'lo');
  });
}

// r4 · Efeitos sobre texto e sentido: o sinal escolhido e a orientação que o ouvinte recebe.
function r4(modo, ajustes) {
  if (modo === 'exemplo') {
    const por = {
      virgula: [L('Não, espere.'), L('→ pede que se espere', 'mid')],
      sem: [L('Não espere.'), L('→ pede que se prossiga', 'mid')],
    };
    return por[ajustes.com] ?? [L('não espere'), sem];
  }
  const rotulos = { virgula: 'Não, pode sair.', sem: 'Não pode sair.', pergunta: 'Não pode sair?' };
  const efeito = { virgula: '→ permite a saída', sem: '→ proíbe a saída', pergunta: '→ vira pergunta, não decide' };
  return [['primeira', 'Gravação 1'], ['segunda', 'Gravação 2']].flatMap(([id, nome]) => {
    const escolha = ajustes[id];
    return [
      L(nome + ' · ' + (escolha ? rotulos[escolha] : 'não pontuada')),
      L(escolha ? efeito[escolha] : '↳ sem sinais', escolha ? 'mid' : 'lo'),
    ];
  });
}

// r5 · Avaliação da formatação. Exemplo: a WER normalizada de uma frase, etapa por etapa (o par perde
// os sinais e a caixa no preparo; depois vêm o alinhamento, a contagem e a divisão). Treino: o par medido.
function r5(modo, _ajustes, ativas = 0) {
  if (modo === 'exemplo') {
    const tom = etapa => (ativas >= etapa ? 'hi' : 'lo');
    const preparado = ativas >= 1;
    return [
      L('ref: ' + (preparado ? 'sim o tcu votou o parecer' : 'Sim, o TCU votou o parecer.'), preparado ? 'hi' : 'mid'),
      L('hip: ' + (preparado ? 'sim o tcu votou parecer' : 'Sim o TCU votou parecer.'), preparado ? 'hi' : 'mid'),
      L('alinhado: votou [o] parecer', tom(2)),
      L('S 0 · D 1 · I 0', tom(3)),
      L('WER = 1 ÷ 6 ≈ 17%', tom(4)),
    ];
  }
  return [L('referência:  Não, espere.', 'mid'), L('transcrição: Não espere', 'hi'), L('vírgula omitida · ponto final omitido', 'mid')];
}

// r6 · Transcrição na Câmara: proposta automática, revisão dos analistas e estilo da edição.
const TEXTO_BRUTO = 'Senhor Presidente, pro, pro projeto, é, vamos votar hoje.';
const TEXTO_REVISADO = 'Senhor Presidente, para o projeto, é, vamos votar hoje.';
const TEXTO_LIMPO = 'Senhor Presidente, para o projeto, vamos votar hoje.';
function r6(modo, ajustes) {
  if (modo === 'exemplo') {
    const revisada = ajustes.fluxo === 'revisada';
    const limpa = ajustes.estilo === 'limpa';
    return [
      L(revisada ? 'REVISADO PELOS ANALISTAS' : 'PROPOSTA AUTOMÁTICA', revisada ? 'hi' : 'mid'),
      L(limpa ? TEXTO_LIMPO : revisada ? TEXTO_REVISADO : TEXTO_BRUTO),
    ];
  }
  const situacao = { publicada: 'PUBLICADO SEM REVISÃO', revisada: 'REVISADO PELOS ANALISTAS', descartada: 'PROPOSTA DESCARTADA' };
  const texto = { literal: TEXTO_BRUTO, limpa: TEXTO_LIMPO, bruta: TEXTO_BRUTO };
  return [
    L(situacao[ajustes.revisao] ?? 'PROPOSTA AUTOMÁTICA', ajustes.revisao === 'revisada' ? 'hi' : 'mid'),
    L(ajustes.revisao === 'descartada' ? '(sem texto)' : texto[ajustes.estilo] ?? TEXTO_BRUTO, ajustes.estilo === 'limpa' ? 'hi' : 'mid'),
  ];
}

const POR_RAMO = { r1, r2, r3, r4, r5, r6 };

export function legendaRf15(practice, { modo = 'treino', ajustes = {}, ativas = 0 } = {}) {
  const montar = POR_RAMO[practice.ramoId];
  return montar ? montar(modo, ajustes, ativas) : [];
}
