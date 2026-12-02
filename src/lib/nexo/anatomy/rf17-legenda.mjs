// Legenda do RF 1.7 (Transcrição em tempo real): o que a tela da bancada mostra em cada prática.
// Aqui a tela é a própria legenda ao vivo: hipóteses parciais, revisões e o resultado final.
// Recebe só o estado (ajustes, ordem, ativas), nunca o gabarito. Função pura.

import { L, SEM, etapasNaOrdem, itensComEscolha, itensLigados, ramoDe } from './rf-legenda-util.mjs';

// r1 · Modos de processamento.
const MODO = { lote: 'lote', streaming: 'streaming', quase: 'quase tempo real' };
function r1(modo, ajustes) {
  if (modo === 'exemplo') {
    return {
      streaming: [L('a sessão está▌'), L('o texto chega em incrementos, durante a fala', 'mid')],
      lote: [L('[arquivo gravado enviado]', 'mid'), L('A sessão está aberta. Há número regimental.'), L('o texto volta inteiro, ao fim do processamento', 'mid')],
      quase: [L('trecho 1 · A sessão está aberta.'), L('trecho 2 · processando…', 'lo'), L('cada trecho volta em minutos, depois de gravado', 'mid')],
    }[ajustes.uso] ?? [L('áudio da reunião'), SEM];
  }
  return itensComEscolha([
    ['A', 'seminário de ontem, arquivo enviado inteiro'],
    ['B', 'comissão ao vivo, texto junto com a fala'],
    ['C', 'discurso em trechos, texto em minutos'],
  ], ajustes, MODO, 'que modo é este?');
}

// r2 · Resultados parciais e finais: a tela troca a hipótese, sem concatenar as versões.
function r2(modo, _ajustes, { ativas = 0, ordem, bloco }) {
  if (modo === 'exemplo') {
    return [
      [SEM],
      [L('hipótese parcial', 'mid'), L('a cessão está▌')],
      [L('hipótese revista (substitui a anterior)', 'mid'), L('a sessão está▌')],
      [L('resultado final (fixo)', 'mid'), L('A sessão está aberta.')],
    ][Math.max(0, Math.min(3, ativas))];
  }
  return etapasNaOrdem(bloco, ordem, {
    parcial: 'hipótese parcial com o áudio que já chegou',
    revisao: 'mais contexto: palavras exibidas são reescritas',
    final: 'o segmento fecha e o resultado fica fixo',
  });
}

// r3 · Detecção de fim de fala: onde o segmento é fechado.
const INTERVALO = {
  curto: 'intervalo curto: fecha na primeira pausa',
  medio: 'intervalo médio: fecha em pausas médias',
  longo: 'intervalo longo: só fecha em pausas longas',
};
function r3(modo, ajustes) {
  if (modo === 'exemplo') {
    const frase = 'Senhor Presidente, peço [respira] a palavra.';
    if (!ajustes.intervalo) return [L(frase), SEM];
    const partida = ajustes.intervalo === 'curto' && ajustes.criterio !== 'ritmo';
    const criterio = ajustes.criterio === 'ritmo' ? 'critério: silêncio + ritmo e entonação' : 'critério: só silêncio fixo';
    return partida
      ? [L('segmento 1 · Senhor Presidente, peço'), L('segmento 2 · a palavra.'), L(INTERVALO.curto + ' · ' + 'frase partida', 'mid'), L(criterio, 'mid')]
      : [L('segmento 1 · Senhor Presidente, peço a palavra.'), L(INTERVALO[ajustes.intervalo], 'mid'), L(criterio, 'mid')];
  }
  return [['plenario', 'Plenário · o orador respira no meio da frase'], ['comando', 'Comando de voz · curto, termina em silêncio']].flatMap(([id, texto]) => [
    L(texto), L(ajustes[id] ? '↳ ' + INTERVALO[ajustes[id]] : '↳ …', ajustes[id] ? 'mid' : 'lo'),
  ]);
}

// r4 · Latência e precisão.
const BLOCO = {
  pequeno: 'blocos pequenos: texto cedo, mais trocas',
  medio: 'blocos médios: meio-termo',
  grande: 'blocos grandes: texto tarde, menos trocas',
};
function r4(modo, ajustes) {
  if (modo === 'exemplo') {
    if (!ajustes.bloco) return [L('áudio da sessão'), SEM];
    const cedo = ajustes.bloco === 'pequeno';
    return [
      L(cedo ? 'a cessão está▌' : 'A sessão está aberta.'),
      L(BLOCO[ajustes.bloco], 'mid'),
      L(ajustes.estabilidade === 'tarde' ? 'parciais: esperam mais contexto' : 'parciais: fixados cedo, podem mudar', 'mid'),
    ];
  }
  return [['legenda', 'Legenda ao vivo'], ['registro', 'Texto para registro']].flatMap(([id, texto]) => [
    L(texto), L(ajustes[id] ? '↳ ' + BLOCO[ajustes[id]] : '↳ …', ajustes[id] ? 'mid' : 'lo'),
  ]);
}

// r5 · Troca de dados em streaming: quem envia o quê.
const CANAL = { audio: 'áudio do cliente', texto: 'texto do serviço', marca: 'marca «não final»' };
function r5(modo, ajustes) {
  const itens = modo === 'exemplo'
    ? [['e1', 'resposta durante o envio'], ['e2', 'resultado ainda não final'], ['e3', 'próximo trecho de fala']]
    : [['L1', 'enviado enquanto o orador fala'], ['L2', 'devolvido antes do último bloco'], ['L3', 'aviso de texto ainda aberto']];
  return itensLigados(itens, ajustes, CANAL);
}

// r6 · Legendagem e registro parlamentar.
function r6(modo, ajustes) {
  const legenda = {
    todas: [L('a cessão está  ⟶  a sessão está'), L('todas as hipóteses: o texto troca na tela', 'mid')],
    estavel: [L('a sessão está aberta'), L('só hipóteses estáveis: menos trocas', 'mid')],
    espera: [L('A sessão está aberta.'), L('só depois de fechar o trecho: chega mais tarde', 'mid')],
  }[ajustes.legenda] ?? [SEM];
  const registro = {
    quase: 'trechos gravados, em lote, minutos depois',
    streaming: 'streaming, com hipóteses durante a sessão',
    arquivo: 'arquivo inteiro, ao fim da sessão',
  }[ajustes.registro];
  return [L('LEGENDA AO VIVO', 'mid'), ...legenda, L('REGISTRO', 'mid'), L(registro ?? '…', registro ? 'hi' : 'lo')];
}

const POR_RAMO = { r1, r2, r3, r4, r5, r6 };

export function legendaRf17(practice, { modo = 'treino', ajustes = {}, ativas = 0, ordem } = {}) {
  const montar = POR_RAMO[ramoDe(practice)];
  const bloco = modo === 'exemplo' ? practice.exemplo : practice.treino;
  return montar ? montar(modo, ajustes, { ativas, ordem, bloco }) : [];
}
