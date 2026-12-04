// Prática visual NEXO do PL 2.1 · Comissões da Câmara (RICD, arts. 25 a 64).
// Uma prática para o Tópico: o aluno regula os instrumentos da sala de uma Comissão (presença para
// abrir, presença para deliberar, calendário de sessões, vista, avocação e recurso) para um caso
// que ele ainda não viu. Não há alternativas: cada decisão é uma quantidade que ele mesmo ajusta.
//
// O mesmo modelo corrige a resposta e desenha a figura (anatomy/pl21-comissao-figura.mjs).
// Fonte: mapa e cartões revisados do kit, em src/data/nexo/pl-2-1-comissoes/ (extrato da entrega
// da Central). O mapa de src/data/kits/pl/pl-2-1 é outro recorte do mesmo item do edital
// (urgência, arts. 152 a 157) e não é alterado aqui.
// As contas com o número de membros (metade, maioria absoluta) são aritmética sobre o texto do
// RICD: classificação analítica, dita no comentário de cada decisão.
import mapa from '../../data/nexo/pl-2-1-comissoes/mapa.json' with { type: 'json' };
import cartoes from '../../data/nexo/pl-2-1-comissoes/cartoes.json' with { type: 'json' };

export const PL21_TOPIC_ID = 'pl-2-1';
export const PL21_SUBJECT_ID = 'pl';
export const PL21_NODE_ID = mapa.capitulo_codigo;
export const PL21_KIT = mapa.kit;
const KIT_TITULO = 'PL 2.1 · Comissões da Câmara (RICD, arts. 25 a 64)';
const c = n => mapa.capitulo_codigo + '-c' + String(n).padStart(3, '0');

export const REGIMES = Object.freeze({
  urgencia: { label: 'urgência', carimbo: 'URGÊNCIA', prazo: 5, inciso: 'I' },
  prioridade: { label: 'prioridade', carimbo: 'PRIORIDADE', prazo: 10, inciso: 'II' },
  ordinaria: { label: 'tramitação ordinária', carimbo: 'ORDINÁRIA', prazo: 40, inciso: 'III' },
});

const metade = caso => Math.ceil(caso.membros / 2);
const maioriaAbsoluta = caso => Math.floor(caso.membros / 2) + 1;
const prazoDa = caso => REGIMES[caso.regime].prazo;
const sessoes = n => (n === 1 ? '1 sessão' : n + ' sessões');
const deputados = n => (n === 1 ? '1 Deputado' : n + ' Deputados');

// Cada instrumento: o que o aluno ajusta, o valor que o RICD manda, o nó e os cartões que o
// sustentam, o motivo e o que aconteceria com o número escolhido.
export const INSTRUMENTOS = Object.freeze({
  abertura: {
    label: 'Presença para abrir a reunião',
    curto: 'Abrir',
    unidade: 'Deputados',
    no: 'r5.3.2',
    cartao: [c(138), c(165)],
    fonte: 'RICD, art. 50, caput e § 2º',
    max: caso => caso.membros,
    esperado: metade,
    formato: deputados,
    porque: caso => `Havendo matéria a deliberar, os trabalhos começam com “pelo menos metade” dos membros: de ${caso.membros}, ${metade(caso)} (conta sobre o texto). Esse comparecimento é aferido pela presença na Casa.`,
    consequencia: (valor, caso) => (valor < metade(caso)
      ? `Com ${deputados(valor)} na Casa não se chega à metade de ${caso.membros}: a reunião com matéria a deliberar não começa.`
      : valor === maioriaAbsoluta(caso)
        ? `${deputados(valor)} é a maioria absoluta, que o art. 56, § 2º, exige para deliberar. Para abrir, basta a metade.`
        : `Exigir ${deputados(valor)} é pedir mais do que a metade dos membros, que já basta para abrir.`),
  },
  deliberacao: {
    label: 'Presença para deliberar',
    curto: 'Deliberar',
    unidade: 'Deputados',
    no: 'r6.2.1',
    cartao: [c(199)],
    fonte: 'RICD, art. 56, § 2º',
    max: caso => caso.membros,
    esperado: maioriaAbsoluta,
    formato: deputados,
    porque: caso => `A Comissão delibera “por maioria dos votos, presente a maioria absoluta de seus membros”: mais da metade de ${caso.membros}, ou seja, ${maioriaAbsoluta(caso)} (conta sobre o texto). Para votar, conta a presença no recinto da reunião.`,
    consequencia: (valor, caso) => (valor < maioriaAbsoluta(caso)
      ? (valor === metade(caso)
        ? `${deputados(valor)} é só a metade de ${caso.membros}. A metade abre a reunião, mas não é maioria absoluta: a votação não pode ser tomada.`
        : `Com ${deputados(valor)} no recinto não há maioria absoluta de ${caso.membros}: a votação não pode ser tomada.`)
      : `A maioria absoluta é exigida como presença, e ${maioriaAbsoluta(caso)} já a atingem. Exigir ${valor} impediria votações que o Regimento permite.`),
  },
  comissao: {
    label: 'Prazo da Comissão',
    curto: 'Comissão',
    unidade: 'sessões',
    no: 'r5.4.1',
    cartao: [c(139), c(172), c(173)],
    fonte: 'RICD, art. 52, I a III',
    max: () => 40,
    esperado: prazoDa,
    formato: sessoes,
    porque: caso => `A matéria está em ${REGIMES[caso.regime].label}: o art. 52, ${REGIMES[caso.regime].inciso}, dá à Comissão ${sessoes(prazoDa(caso))}. Os três prazos são 5 (urgência), 10 (prioridade) e 40 (ordinária).`,
    consequencia: (valor, caso) => {
      const outro = Object.values(REGIMES).find(regime => regime.prazo === valor && regime.prazo !== prazoDa(caso));
      if (outro) return `${sessoes(valor)} é o prazo da ${outro.label}, não o da ${REGIMES[caso.regime].label}.`;
      return valor < prazoDa(caso)
        ? `Com ${sessoes(valor)}, o prazo da Comissão se esgotaria antes do que o Regimento concede.`
        : `Com ${sessoes(valor)}, a matéria ficaria na Comissão além do prazo do Regimento.`;
    },
  },
  relator: {
    label: 'Prazo do Relator',
    curto: 'Relator',
    unidade: 'sessões',
    no: 'r5.4',
    cartao: [c(171)],
    fonte: 'RICD, art. 52, § 1º',
    max: () => 40,
    esperado: caso => prazoDa(caso) / 2,
    formato: sessoes,
    porque: caso => `O Relator dispõe da metade do prazo da Comissão: metade de ${prazoDa(caso)} é ${prazoDa(caso) / 2}.`,
    consequencia: (valor, caso) => (valor === prazoDa(caso)
      ? `${sessoes(valor)} é o prazo inteiro da Comissão. O Relator fica só com a metade dele.`
      : valor > prazoDa(caso) / 2
        ? `Com ${sessoes(valor)}, o Relator consumiria mais da metade do prazo da Comissão.`
        : `Com ${sessoes(valor)}, o Relator teria menos do que a metade que o § 1º lhe dá.`),
  },
  vista: {
    label: 'Vista pedida por um membro',
    curto: 'Vista',
    unidade: 'sessões',
    no: 'r6.2.4',
    cartao: [c(217), c(218)],
    fonte: 'RICD, art. 57, XVI',
    max: () => 10,
    esperado: caso => (caso.regime === 'urgencia' ? 0 : 2),
    formato: n => (n === 0 ? 'nenhuma sessão (não se concede)' : sessoes(n)),
    porque: caso => (caso.regime === 'urgencia'
      ? 'A vista é concedida por duas sessões “se não se tratar de matéria em regime de urgência”. Na urgência, não há vista: zero.'
      : 'Pedida vista, ela é concedida por duas sessões, porque a matéria não está em regime de urgência.'),
    consequencia: (valor, caso) => (caso.regime === 'urgencia'
      ? `Conceder ${sessoes(valor)} de vista em matéria urgente contraria o art. 57, XVI, que só a admite fora da urgência.`
      : valor === 0
        ? 'Negar a vista só cabe na urgência, e esta matéria não é urgente.'
        : valor === 5
          ? 'Cinco sessões é o prazo do recurso contra a apreciação conclusiva (art. 58, § 1º), não o da vista.'
          : `A vista dura duas sessões, não ${valor}.`),
  },
  avocacao: {
    label: 'Prazo depois de esgotado o do Relator',
    curto: 'Avocação',
    unidade: 'sessões',
    no: 'r5.4.2',
    cartao: [c(178), c(179)],
    fonte: 'RICD, art. 52, § 3º',
    max: () => 10,
    esperado: caso => (caso.regime === 'prioridade' ? 2 : 5),
    formato: sessoes,
    porque: caso => `Esgotado o prazo do Relator, o Presidente da Comissão avoca a proposição ou designa outro membro para relatá-la, no prazo improrrogável de duas sessões na prioridade e de cinco na tramitação ordinária. Aqui: ${caso.regime === 'prioridade' ? 'duas' : 'cinco'}.`,
    consequencia: (valor, caso) => ((valor === 2 || valor === 5)
      ? `${sessoes(valor)} é o prazo do outro regime: ${valor === 2 ? 'duas valem na prioridade' : 'cinco valem na tramitação ordinária'}.`
      : `O § 3º só conhece dois números, duas sessões (prioridade) e cinco (ordinária), e este caso é de ${REGIMES[caso.regime].label}.`),
  },
  recurso: {
    label: 'Prazo do recurso ao Plenário',
    curto: 'Recurso',
    unidade: 'sessões',
    no: 'r6.3.1',
    cartao: [c(226)],
    fonte: 'RICD, art. 58, § 1º',
    max: () => 10,
    esperado: () => 5,
    formato: sessoes,
    porque: () => 'Encerrada a apreciação conclusiva, o recurso pode ser apresentado “dentro de cinco sessões da publicação” da proposição e dos pareceres.',
    consequencia: valor => (valor === 2
      ? 'Duas sessões é a duração da vista (art. 57, XVI). O recurso tem cinco sessões.'
      : valor < 5
        ? `Com ${sessoes(valor)}, o prazo recursal fecharia antes das cinco sessões do art. 58, § 1º.`
        : `Com ${sessoes(valor)}, a matéria esperaria além das cinco sessões e atrasaria a redação final ou o arquivamento.`),
  },
});

const caso = dados => Object.freeze({ ...dados, controles: Object.freeze(dados.controles) });

// Exemplo resolvido da exploração: regime e número de membros diferentes dos casos do treino.
export const PL21_EXEMPLO = Object.freeze({
  caso: caso({
    id: 'exemplo',
    membros: 24,
    regime: 'prioridade',
    texto: 'Uma Comissão Permanente de 24 membros recebe um projeto em regime de prioridade e marca reunião para votá-lo.',
    controles: ['abertura', 'deliberacao', 'comissao', 'relator'],
  }),
  passos: Object.freeze([
    { titulo: 'Abrir', acao: 'Ajuste a presença para abrir a reunião em 12.', resposta: { abertura: 12 },
      efeito: 'O painel de presença na Casa marca 12 de 24 e a reunião pode começar.',
      porque: 'Com matéria a deliberar, o art. 50 pede pelo menos metade dos membros, aferida pela presença na Casa.' },
    { titulo: 'Deliberar', acao: 'Ajuste a presença para deliberar em 13.', resposta: { abertura: 12, deliberacao: 13 },
      efeito: 'Treze cadeiras ficam ocupadas na bancada: uma a mais que a metade.',
      porque: 'O art. 56, § 2º, exige presente a maioria absoluta dos membros. Metade (12) abre, mas não basta para votar.' },
    { titulo: 'Prazo da Comissão', acao: 'Marque 10 sessões no calendário da Comissão.', resposta: { abertura: 12, deliberacao: 13, comissao: 10 },
      efeito: 'O calendário contorna as dez primeiras sessões.',
      porque: 'O carimbo do avulso diz prioridade, e o art. 52, II, dá dez sessões à Comissão nesse regime.' },
    { titulo: 'Prazo do Relator', acao: 'Marque 5 sessões para o Relator.', resposta: { abertura: 12, deliberacao: 13, comissao: 10, relator: 5 },
      efeito: 'As cinco primeiras sessões ficam preenchidas: são a parte do Relator dentro do prazo da Comissão.',
      porque: 'O art. 52, § 1º, dá ao Relator a metade do prazo da Comissão.' },
  ]),
  resumo: 'Leia o carimbo do avulso para achar o prazo, conte os membros para achar a presença, e não confunda metade (abrir) com maioria absoluta (deliberar).',
});

// Casos inéditos do treino. Alternam nas retomadas; nenhum repete o regime do exemplo.
export const PL21_CASOS = Object.freeze([
  caso({
    id: 'conclusiva-ordinaria',
    membros: 42,
    regime: 'ordinaria',
    texto: 'Uma Comissão Permanente de 42 membros recebe, em tramitação ordinária, um projeto sujeito à sua apreciação conclusiva. Na reunião de votação, um membro pede vista. Votado o parecer e publicados a proposição e os pareceres, abre-se o prazo de recurso ao Plenário. Regule a sala.',
    controles: ['abertura', 'deliberacao', 'comissao', 'relator', 'vista', 'recurso'],
  }),
  caso({
    id: 'urgencia',
    membros: 35,
    regime: 'urgencia',
    texto: 'Uma Comissão Permanente de 35 membros recebe matéria em regime de urgência e a inclui na pauta de votação. Durante a discussão, um membro pede vista. Regule a sala.',
    controles: ['abertura', 'deliberacao', 'comissao', 'vista'],
  }),
  caso({
    id: 'relator-esgotado',
    membros: 28,
    regime: 'ordinaria',
    texto: 'Numa Comissão Permanente de 28 membros, um projeto em tramitação ordinária ficou com o Relator até o fim do prazo dele, sem parecer. O Presidente da Comissão vai avocar a proposição ou designar outro membro. Depois, na reunião de votação, um membro pede vista. Regule a sala.',
    controles: ['abertura', 'deliberacao', 'comissao', 'relator', 'avocacao', 'vista'],
  }),
]);

// ---------- Modelo: resposta, correção e estado que a figura desenha ----------

export const respostaInicial = () => ({});

// Aceita só inteiros dentro da faixa do instrumento; vazio volta a "não ajustado".
export function ajustar(casoAtual, resposta, id, valor) {
  const proxima = { ...resposta };
  if (valor === null || valor === '' || Number.isNaN(Number(valor))) { delete proxima[id]; return proxima; }
  const max = INSTRUMENTOS[id].max(casoAtual);
  proxima[id] = Math.min(max, Math.max(0, Math.round(Number(valor))));
  return proxima;
}

export function corrigir(casoAtual, resposta) {
  const items = casoAtual.controles.map(id => {
    const instrumento = INSTRUMENTOS[id];
    const valor = resposta?.[id] ?? null;
    const esperado = instrumento.esperado(casoAtual);
    const ok = valor === esperado;
    return {
      id,
      titulo: instrumento.label,
      fonte: instrumento.fonte,
      ok,
      valor,
      esperado,
      chosenLabel: valor === null ? null : instrumento.formato(valor),
      expectedLabel: instrumento.formato(esperado),
      expectedWhy: instrumento.porque(casoAtual),
      consequencia: valor === null || ok ? null : instrumento.consequencia(valor, casoAtual),
    };
  });
  const correct = items.filter(item => item.ok).length;
  return { total: items.length, correct, complete: items.every(item => item.valor !== null), allCorrect: correct === items.length, items };
}

// Estado da sala, lido pela figura. `ok` só existe depois de corrigir (`corrigido`): antes disso a
// figura mostra o que o aluno ajustou, sem revelar o gabarito.
export function estadoDaSala(casoAtual, resposta, { corrigido = false } = {}) {
  const correcao = corrigir(casoAtual, resposta);
  const instrumentos = Object.fromEntries(correcao.items.map(item => [item.id, {
    valor: item.valor,
    ok: corrigido && item.valor !== null ? item.ok : null,
  }]));
  return { membros: casoAtual.membros, regime: casoAtual.regime, carimbo: REGIMES[casoAtual.regime].carimbo, instrumentos, correcao };
}

// ---------- Validação contra o kit canônico ----------

const nos = new Map();
(function coletar(lista) { for (const no of lista) { nos.set(no.id, no); coletar(no.f ?? []); } })(mapa.ramos);
const cartaoPorId = new Map(cartoes.map(cartao => [cartao.id, cartao]));
const artigoDe = texto => /art\. (\d+)/.exec(String(texto))?.[1] ?? null;

export const nosCobertos = () => [...new Set(Object.values(INSTRUMENTOS).map(instrumento => instrumento.no))].sort();
export const cartoesCitados = () => [...new Set(Object.values(INSTRUMENTOS).flatMap(instrumento => instrumento.cartao))];

// Lista de problemas da prática (vazia quando o kit a sustenta).
export function problemasDaPratica() {
  const problemas = [];
  if (mapa.topico !== PL21_TOPIC_ID || mapa.materia !== PL21_SUBJECT_ID) problemas.push('mapa de outro Tópico');
  for (const [id, instrumento] of Object.entries(INSTRUMENTOS)) {
    const no = nos.get(instrumento.no);
    if (!no) { problemas.push(id + ': nó ausente no mapa (' + instrumento.no + ')'); continue; }
    const artigos = new Set(no.refs.map(artigoDe));
    for (const cartaoId of instrumento.cartao) {
      const cartao = cartaoPorId.get(cartaoId);
      if (!cartao) { problemas.push(id + ': cartão ausente (' + cartaoId + ')'); continue; }
      if (!(instrumento.no === cartao.no || instrumento.no.startsWith(cartao.no + '.') || cartao.no.startsWith(instrumento.no + '.'))) {
        problemas.push(id + ': cartão de outro ramo (' + cartaoId + ')');
      }
      if (!String(cartao.fonte).startsWith('RICD, art.')) problemas.push(id + ': cartão sem dispositivo do RICD (' + cartaoId + ')');
    }
    if (!instrumento.fonte.startsWith('RICD, art.') || !artigos.has(artigoDe(instrumento.fonte))) problemas.push(id + ': dispositivo fora do nó (' + instrumento.fonte + ')');
  }
  const todos = [PL21_EXEMPLO.caso, ...PL21_CASOS];
  for (const item of todos) {
    if (!REGIMES[item.regime]) problemas.push(item.id + ': regime desconhecido');
    for (const id of item.controles) {
      if (!INSTRUMENTOS[id]) { problemas.push(item.id + ': instrumento desconhecido ' + id); continue; }
      const esperado = INSTRUMENTOS[id].esperado(item);
      if (!Number.isInteger(esperado) || esperado < 0 || esperado > INSTRUMENTOS[id].max(item)) problemas.push(item.id + ': gabarito fora da faixa em ' + id);
    }
  }
  for (const treino of PL21_CASOS) {
    if (treino.regime === PL21_EXEMPLO.caso.regime) problemas.push(treino.id + ': repete o regime do exemplo');
    if (treino.membros === PL21_EXEMPLO.caso.membros) problemas.push(treino.id + ': repete o número de membros do exemplo');
    if (/\b(metade|maioria absoluta)\b/i.test(treino.texto)) problemas.push(treino.id + ': o caso entrega o critério');
  }
  const ultimo = PL21_EXEMPLO.passos.at(-1).resposta;
  if (!corrigir(PL21_EXEMPLO.caso, ultimo).allCorrect) problemas.push('o exemplo resolvido não termina correto');
  return problemas;
}

export const PL21_PRACTICE = Object.freeze({
  nodeId: PL21_NODE_ID,
  title: 'A matéria na Comissão: presença, prazos e recurso',
  objetivo: 'Dado o tamanho da Comissão e o regime da matéria, fixar a presença para abrir e para deliberar e os prazos em sessões.',
  mecanica: 'ajustar quantidades',
  exemplo: PL21_EXEMPLO,
  casos: PL21_CASOS,
  nos: nosCobertos(),
  cartoes: cartoesCitados(),
});

export function recommendPl21Practice(activity) {
  const practice = activity?.revision?.kitPractice;
  if (!practice || activity.topicId !== PL21_TOPIC_ID || activity.subjectId !== PL21_SUBJECT_ID || practice.nodeId !== activity.nodeId || practice.nodeId !== PL21_NODE_ID) {
    return { status: 'review', reason: 'Prática visual não vinculada ao PL 2.1 (Comissões).' };
  }
  const problemas = problemasDaPratica();
  if (problemas.length) return { status: 'review', reason: 'Prática sem sustentação no kit: ' + problemas.join('; ') + '.' };
  const fontes = [...new Set(Object.values(INSTRUMENTOS).map(instrumento => instrumento.fonte.split(',').slice(0, 2).join(',')))];
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: fontes.join(' · '),
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit PL 2.1 (Comissões). O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: practice.title },
  };
}

export const pl21Activities = () => [{
  subjectId: PL21_SUBJECT_ID,
  topicId: PL21_TOPIC_ID,
  nodeId: PL21_NODE_ID,
  modelId: 'revisao:' + PL21_TOPIC_ID + ':' + PL21_NODE_ID,
  label: PL21_PRACTICE.title,
  revision: {
    kit: { titulo: KIT_TITULO, materia: PL21_SUBJECT_ID, topico: PL21_TOPIC_ID },
    lesson: { titulo: PL21_PRACTICE.title, referencia: KIT_TITULO + ' · ' + PL21_PRACTICE.title, explicacao: PL21_EXEMPLO.resumo },
    kitPractice: PL21_PRACTICE,
  },
  items: [],
}];
