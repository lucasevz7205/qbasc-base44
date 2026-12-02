// Legenda do RF 1.6 (Desafios do português brasileiro): o que a tela da bancada mostra em cada
// prática. Cada decisão do aluno muda o relatório de teste, a transcrição ou a lista exibida.
// Recebe só o estado (ajustes, ordem, ativas), nunca o gabarito. Função pura.

import { L, SEM, barra, etapasNaOrdem, itensComEscolha, itensLigados, ramoDe } from './rf-legenda-util.mjs';

// r1 · Português brasileiro e dados: o relatório do teste diz o que foi coberto e o que a taxa mede.
function r1(modo, ajustes) {
  const conjunto = {
    lida: ['conjunto: só discursos lidos', 'cobre: fala lida · debate improvisado fora'],
    misto: ['conjunto: discursos lidos + debates improvisados', 'cobre: fala lida e fala espontânea'],
    catalogo: ['conjunto: base catalogada «português brasileiro»', 'cobre: o que o catálogo tiver, sem estilo informado'],
  }[ajustes.conjunto];
  const referencia = {
    revisada: ['referência: transcrição revisada', 'a taxa mede: acerto'],
    automatica: ['referência: transcrição automática', 'a taxa mede: concordância com outro sistema'],
    nenhuma: ['referência: nenhuma, só o áudio', 'a taxa mede: nada, falta com o que comparar'],
  }[ajustes.referencia];
  return [
    L('TESTE DO RECONHECEDOR', 'mid'),
    ...(conjunto ? [L(conjunto[0]), L(conjunto[1], 'mid')] : [L('conjunto: …', 'lo')]),
    ...(referencia ? [L(referencia[0]), L(referencia[1], 'mid')] : [L('referência: …', 'lo')]),
  ];
}

// r2 · Sotaques e variação regional.
function r2(modo, ajustes) {
  if (modo === 'exemplo') {
    const taxa = ajustes.taxa === 'porregiao'
      ? [L(barra('região 1', 4)), L(barra('região 2', 9)), L(barra('região 3', 4))]
      : ajustes.taxa === 'geral' ? [L(barra('taxa geral', 5))] : [L('taxa de erro: …', 'lo')];
    const dados = {
      textos: L('ajuste com: textos do regimento, sem áudio', 'mid'),
      audio: L('ajuste com: áudio do plenário + notas revisadas', 'mid'),
    }[ajustes.dados];
    return [L('TAXA DE ERRO', 'mid'), ...taxa, dados ?? L('ajuste com: …', 'lo')];
  }
  const a = {
    ignorar: 'sem ajuste: o modelo segue como está',
    adaptar: 'modelo ajustado com gravações do plenário',
    media: 'só a taxa geral é consultada',
  }[ajustes.grupoA];
  const b = {
    avaliar: 'taxa medida à parte para o grupo',
    generalizar: 'resultado estendido aos demais grupos',
    descartar: 'dados do grupo descartados',
  }[ajustes.grupoB];
  return [
    L('Grupo A · pronúncias raras nos dados de treino'), L(a ? '↳ ' + a : '↳ …', a ? 'mid' : 'lo'),
    L('Grupo B · pronúncias frequentes nos dados de treino'), L(b ? '↳ ' + b : '↳ …', b ? 'mid' : 'lo'),
  ];
}

// r3 · Estilos de fala: o trecho transcrito traz as marcas do estilo.
const ESTILO = { lida: 'fala lida', preparada: 'fala preparada', espontanea: 'fala espontânea' };
function r3(modo, ajustes) {
  if (modo === 'exemplo') {
    return {
      lida: [L('«Senhor Presidente, apresento o parecer da comissão.»'), L('ritmo regular · frases completas', 'mid')],
      preparada: [L('«O parecer é… favorável, com duas ressalvas.»'), L('segue um plano · alguma hesitação', 'mid')],
      espontanea: [L('«eu… bom, o que eu quero dizer é que não dá»'), L('frase feita na hora · hesitação e reformulação', 'mid')],
    }[ajustes.trecho] ?? [L('trecho da sessão'), SEM];
  }
  return itensComEscolha([
    ['A', '«Senhor Presidente, passo à leitura do parecer.»'],
    ['B', '«São três pontos. O primeiro é… o prazo.»'],
    ['C', '«Presidente, questão de ordem, é… o artigo…»'],
  ], ajustes, ESTILO, 'que estilo é este?');
}

// r4 · Vocabulário técnico e contexto: cada problema e a medida ligada a ele.
const MEDIDA = { lexico: 'léxico de pronúncia', dominio: 'modelo de linguagem', pos: 'LLM com glossário' };
function r4(modo, ajustes) {
  const itens = modo === 'exemplo'
    ? [['e1', '«táxi», fora do léxico'], ['e2', 'termo raro, pouco provável'], ['e3', 'termo grafado de outra forma']]
    : [['P1', 'sigla nova, nunca escrita'], ['P2', 'termo trocado por palavra comum'], ['P3', 'nome de comissão mal grafado']];
  return itensLigados(itens, ajustes, MEDIDA);
}

// r5 · Vocabulário próprio da Casa.
function r5(modo, _ajustes, { ativas = 0, ordem, bloco }) {
  if (modo === 'exemplo') {
    return [
      '1 · «questão de ordem»: expressão do rito',
      '2 · glossário: «pela ordem» é fórmula própria',
      '3 · o texto mantém a fórmula do glossário',
    ].map((texto, i) => L(texto, i < ativas ? 'hi' : 'lo'));
  }
  return etapasNaOrdem(bloco, ordem, {
    localizar: 'localizar o nome na transcrição',
    conferir: 'conferir a grafia com a pessoa e a lista',
    corrigir: 'corrigir a grafia no texto da ata',
    atualizar: 'atualizar a lista de nomes',
  });
}

// r6 · Desempenho desigual e avaliação.
function r6(modo, ajustes) {
  const corte = ajustes.corte ?? ajustes.resumo;
  const taxa = {
    geral: [L(barra('taxa geral', 5))],
    grupos: [L(barra('região 1', 4)), L(barra('região 2', 9))],
    fornecedor: [L('taxas publicadas por fornecedores'), L('outros áudios, outras regras de preparo', 'mid')],
  }[corte] ?? [L('resumo da taxa: …', 'lo')];
  const preparo = {
    propria: L('preparo dos textos: cada sistema com a sua regra', 'mid'),
    mesma: L('preparo dos textos: a mesma regra para todos', 'mid'),
    nenhuma: L('preparo dos textos: sem normalização', 'mid'),
  }[ajustes.preparo] ?? L('preparo dos textos: …', 'lo');
  return [L('RESULTADO DA AVALIAÇÃO', 'mid'), ...taxa, preparo];
}

const POR_RAMO = { r1, r2, r3, r4, r5, r6 };

export function legendaRf16(practice, { modo = 'treino', ajustes = {}, ativas = 0, ordem } = {}) {
  const montar = POR_RAMO[ramoDe(practice)];
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  return montar ? montar(modo, ajustes, { ativas, ordem, bloco }) : [];
}
