// Prática visual NEXO do PL 2.1 · A matéria no Plenário (RICD, arts. 95 a 200).
// Uma prática para o capítulo: o aluno regula os instrumentos do Plenário (assinaturas do
// requerimento de urgência, presença para deliberar, interstício, tempo do orador, adiamento da
// discussão, parecer às emendas e prazo da redação final) para um caso que ele ainda não viu.
// Não há alternativas: cada decisão é uma quantidade que ele mesmo ajusta.
//
// O mesmo modelo corrige a resposta e desenha a figura (anatomy/pl21-plenario-figura.mjs).
// Fonte: mapa e cartões revisados do kit de 2026-12-04, em src/data/nexo/pl-2-1-plenario/ (extrato
// da entrega da Central: esqueleto do mapa e os cartões dos nós usados aqui). A prática das
// Comissões (arts. 25 a 64) é a de pl21-comissoes-practice.js e não é alterada.
// As contas sobre a composição da Câmara (um terço, maioria absoluta) são aritmética sobre o texto
// do RICD: classificação analítica, dita no comentário de cada decisão. A composição (513) é dado
// do caso.
import mapa from '../../data/nexo/pl-2-1-plenario/mapa.json' with { type: 'json' };
import cartoes from '../../data/nexo/pl-2-1-plenario/cartoes.json' with { type: 'json' };

export const PL21P_TOPIC_ID = 'pl-2-1';
export const PL21P_SUBJECT_ID = 'pl';
export const PL21P_NODE_ID = mapa.capitulo_codigo;
export const PL21P_KIT = mapa.kit;
const KIT_TITULO = 'PL 2.1 · Proposições e Plenário (RICD, arts. 95 a 200)';
const c = n => mapa.capitulo_codigo + '-c' + String(n).padStart(3, '0');

// `adia`: sessões do adiamento da discussão (art. 177, I a III). `redacao`: sessões para a redação
// do vencido ou final (art. 196). A PEC adia como a ordinária e redige como a urgente.
export const REGIMES = Object.freeze({
  urgencia: { label: 'urgência', carimbo: 'URGÊNCIA', adia: 1, redacao: 1 },
  prioridade: { label: 'prioridade', carimbo: 'PRIORIDADE', adia: 3, redacao: 5 },
  ordinaria: { label: 'tramitação ordinária', carimbo: 'ORDINÁRIA', adia: 5, redacao: 10 },
  pec: { label: 'proposta de emenda à Constituição', carimbo: 'PEC', adia: 5, redacao: 1 },
});

const urgente = caso => caso.regime === 'urgencia';
const terco = caso => Math.ceil(caso.deputados / 3);
const maioriaAbsoluta = caso => Math.floor(caso.deputados / 2) + 1;
const sessoes = n => (n === 1 ? '1 sessão' : n + ' sessões');
const minutos = n => (n === 1 ? '1 minuto' : n + ' minutos');
const deputados = n => (n === 1 ? '1 Deputado' : n + ' Deputados');
const assinaturas = n => (n === 1 ? '1 assinatura' : n + ' assinaturas');
const fixo = base => () => base;
const outroRegime = (campo, valor, caso) => Object.entries(REGIMES).find(([id, regime]) => id !== caso.regime && regime[campo] === valor && regime[campo] !== REGIMES[caso.regime][campo])?.[1];

// Cada instrumento: o que o aluno ajusta, o valor que o RICD manda, o nó e os cartões que o
// sustentam (`base`, que pode depender do regime), o motivo e o que aconteceria com o número escolhido.
export const INSTRUMENTOS = Object.freeze({
  apoio: {
    label: 'Assinaturas no requerimento de urgência',
    unidade: 'Deputados',
    base: fixo({ no: 'r10.3.1', cartao: [c(213)], fonte: 'RICD, art. 154, II' }),
    max: caso => caso.deputados,
    esperado: terco,
    formato: assinaturas,
    porque: caso => `O requerimento de urgência só vai ao Plenário se apresentado por “um terço dos membros da Câmara, ou Líderes que representem esse número”: ${caso.deputados} ÷ 3 = ${terco(caso)} (conta sobre o texto).`,
    consequencia: (valor, caso) => (valor < terco(caso)
      ? `Com ${assinaturas(valor)} não se chega a um terço de ${caso.deputados}: o requerimento não é submetido ao Plenário.`
      : valor === maioriaAbsoluta(caso)
        ? `${valor} é a maioria absoluta, pedida no requerimento do art. 155 (relevante e inadiável interesse nacional). Na urgência comum basta um terço.`
        : `Um terço (${terco(caso)}) já basta. Exigir ${assinaturas(valor)} é pedir mais do que o art. 154, II.`),
  },
  apoioNacional: {
    label: 'Assinaturas no requerimento de urgência',
    unidade: 'Deputados',
    base: fixo({ no: 'r10.4.1', cartao: [c(196), c(222)], fonte: 'RICD, art. 155, caput' }),
    max: caso => caso.deputados,
    esperado: maioriaAbsoluta,
    formato: assinaturas,
    porque: caso => `Para matéria de relevante e inadiável interesse nacional, o requerimento é “da maioria absoluta da composição da Câmara, ou de Líderes que representem esse número”: mais da metade de ${caso.deputados}, ou seja, ${maioriaAbsoluta(caso)} (conta sobre o texto). A mesma maioria absoluta o aprova.`,
    consequencia: (valor, caso) => (valor === terco(caso)
      ? `${valor} é um terço de ${caso.deputados}, que basta para o requerimento de urgência comum (art. 154, II). O do art. 155 pede a maioria absoluta.`
      : valor < maioriaAbsoluta(caso)
        ? `Com ${assinaturas(valor)} não há maioria absoluta de ${caso.deputados}: o requerimento não vale como o do art. 155 e a matéria não entra de imediato na Ordem do Dia.`
        : `A maioria absoluta (${maioriaAbsoluta(caso)}) já basta. Exigir ${assinaturas(valor)} é pedir mais do que o art. 155.`),
  },
  quorum: {
    label: 'Presença para deliberar',
    unidade: 'Deputados',
    base: fixo({ no: 'r13.2', cartao: [c(330)], fonte: 'RICD, art. 183, caput' }),
    max: caso => caso.deputados,
    esperado: maioriaAbsoluta,
    formato: deputados,
    porque: caso => `As deliberações são tomadas por maioria de votos, “presente a maioria absoluta” dos membros: mais da metade de ${caso.deputados}, ou seja, ${maioriaAbsoluta(caso)} (conta sobre o texto).${urgente(caso) ? ' A urgência não dispensa o quórum para deliberação (art. 152, § 1º, III).' : ''}`,
    consequencia: (valor, caso) => (valor === terco(caso)
      ? `${valor} é um terço de ${caso.deputados}: serve para assinar o requerimento de urgência (art. 154, II), não para deliberar.`
      : valor < maioriaAbsoluta(caso)
        ? `Com ${deputados(valor)} presentes não há maioria absoluta de ${caso.deputados}: a votação não pode ser tomada.`
        : `A maioria absoluta é exigida como presença, e ${maioriaAbsoluta(caso)} já a atingem. Exigir ${valor} impediria votações que o Regimento permite.`),
  },
  intersticio: {
    label: 'Interstício dos avulsos à discussão',
    unidade: 'sessões',
    base: fixo({ no: 'r9.3.1', cartao: [c(186), c(187)], fonte: 'RICD, art. 150, caput e I' }),
    max: () => 20,
    esperado: caso => (urgente(caso) ? 0 : 2),
    formato: n => (n === 0 ? 'nenhuma sessão (sem interstício)' : sessoes(n)),
    porque: caso => (urgente(caso)
      ? 'O art. 150 exige interstício “excetuada a matéria em regime de urgência”, e a urgência é justamente a dispensa de interstícios (art. 152): zero.'
      : 'Fora da urgência, há interstício de duas sessões entre a distribuição dos avulsos dos pareceres das Comissões e o início da discussão ou votação.'),
    consequencia: (valor, caso) => (urgente(caso)
      ? `Esperar ${sessoes(valor)} contraria o art. 150, que excetua do interstício a matéria em regime de urgência.`
      : valor === 0
        ? 'Dispensar o interstício é efeito da urgência, e esta matéria não é urgente.'
        : valor === REGIMES[caso.regime].adia
          ? `${sessoes(valor)} é o adiamento da discussão neste regime (art. 177), não o interstício, que é de duas sessões.`
          : `O interstício é de duas sessões, não ${valor}.`),
  },
  fala: {
    label: 'Tempo de cada orador na discussão',
    unidade: 'minutos',
    base: caso => (urgente(caso)
      ? { no: 'r10.5.2', cartao: [c(230)], fonte: 'RICD, art. 157, § 3º' }
      : { no: 'r12.3.1', cartao: [c(301)], fonte: 'RICD, art. 174, caput' }),
    max: () => 10,
    esperado: caso => (urgente(caso) ? 3 : 5),
    formato: minutos,
    porque: caso => (urgente(caso)
      ? 'Na discussão e no encaminhamento de matéria urgente, Autor, Relator e Deputados inscritos falam por três minutos.'
      : 'Salvo disposição expressa, o Deputado fala uma vez, por cinco minutos, na discussão de qualquer projeto.'),
    consequencia: (valor, caso) => (urgente(caso)
      ? (valor === 5
        ? 'Cinco minutos é a regra geral da discussão (art. 174). Na matéria urgente, a palavra é de três minutos.'
        : `Na urgência a palavra é de três minutos, não ${valor}.`)
      : (valor === 3
        ? 'Três minutos é o tempo da discussão de matéria urgente (art. 157, § 3º), e esta não é urgente: valem os cinco minutos da regra geral.'
        : `A regra geral é de cinco minutos, não ${valor}.`)),
  },
  adiamento: {
    label: 'Adiamento da discussão',
    unidade: 'sessões',
    base: fixo({ no: 'r12.4.1', cartao: [c(310), c(311), c(312)], fonte: 'RICD, art. 177, I a III' }),
    max: () => 20,
    esperado: caso => REGIMES[caso.regime].adia,
    formato: sessoes,
    porque: caso => `O adiamento da discussão é de uma sessão nas proposições urgentes, três nas de prioridade e cinco nas de tramitação ordinária e nas propostas de emenda à Constituição. Aqui: ${sessoes(REGIMES[caso.regime].adia)}.${urgente(caso) ? ' Na urgente, o requerimento ainda precisa da assinatura de um décimo da Câmara, ou de Líderes que o representem (§ 1º).' : ''}`,
    consequencia: (valor, caso) => {
      if (caso.regime === 'pec' && valor === 1) return 'Uma sessão é o adiamento das urgentes. A PEC só entra entre as urgentes no prazo da redação (art. 196); para adiar a discussão, tem cinco sessões.';
      const outro = outroRegime('adia', valor, caso);
      if (outro) return `${sessoes(valor)} é o adiamento da ${outro.label}, não o da ${REGIMES[caso.regime].label}.`;
      if (valor === 2) return 'Duas sessões é o interstício do art. 150. O art. 177 só conhece uma, três ou cinco sessões de adiamento.';
      if (valor === 10) return 'Dez sessões é o prazo da redação na tramitação ordinária (art. 196). O art. 177 só conhece uma, três ou cinco sessões de adiamento.';
      return `O art. 177 só conhece uma, três ou cinco sessões, e este caso é de ${REGIMES[caso.regime].label}.`;
    },
  },
  parecerEmendas: {
    label: 'Parecer das Comissões às emendas',
    unidade: 'sessões',
    base: fixo({ no: 'r10.5.3', cartao: [c(235)], fonte: 'RICD, art. 157, § 4º' }),
    max: () => 20,
    esperado: () => 1,
    formato: n => (n === 0 ? 'nenhuma sessão' : sessoes(n)),
    porque: () => 'Encerrada a discussão de matéria urgente com emendas, as Comissões têm o prazo de uma sessão para dar parecer a elas.',
    consequencia: valor => (valor === 2
      ? 'Duas sessões é o prazo conjunto que as Comissões podem pedir quando a matéria urgente chega sem parecer (art. 157, § 1º). Para as emendas, é uma sessão.'
      : valor === 0
        ? 'A urgência não dispensa os pareceres (art. 152, § 1º, II): as Comissões têm uma sessão para opinar sobre as emendas.'
        : `O § 4º dá uma sessão, não ${valor}: a matéria urgente ficaria parada além do que o Regimento admite.`),
  },
  redacao: {
    label: 'Prazo da redação final',
    unidade: 'sessões',
    base: fixo({ no: 'r14.3.1', cartao: [c(372), c(373), c(374)], fonte: 'RICD, art. 196' }),
    max: () => 20,
    esperado: caso => REGIMES[caso.regime].redacao,
    formato: sessoes,
    porque: caso => `A redação do vencido ou final é elaborada em dez sessões nos projetos em tramitação ordinária, cinco nos de prioridade e uma nos urgentes, entre os quais o art. 196 inclui as propostas de emenda à Constituição. Aqui: ${sessoes(REGIMES[caso.regime].redacao)}.`,
    consequencia: (valor, caso) => {
      if (caso.regime === 'pec' && valor === 5) return 'Cinco sessões é o adiamento da discussão da PEC (art. 177). Para a redação, o art. 196 põe a PEC entre os urgentes: uma sessão.';
      if (caso.regime === 'pec' && valor === 10) return 'Dez sessões é o prazo da tramitação ordinária. Para a redação, o art. 196 põe a PEC entre os urgentes: uma sessão.';
      const outro = outroRegime('redacao', valor, caso);
      if (outro) return `${sessoes(valor)} é o prazo de redação da ${outro.label === REGIMES.pec.label ? 'urgência e da PEC' : outro.label}, não o da ${REGIMES[caso.regime].label}.`;
      if (valor === REGIMES[caso.regime].adia) return `${sessoes(valor)} é o adiamento da discussão neste regime (art. 177), não o prazo da redação.`;
      return `O art. 196 só conhece dez, cinco ou uma sessão, e este caso é de ${REGIMES[caso.regime].label}.`;
    },
  },
});

const caso = dados => Object.freeze({ deputados: 513, ...dados, controles: Object.freeze(dados.controles) });

// Exemplo resolvido da exploração: regime diferente do dos casos do treino em cada instrumento que
// se repete, de modo que nenhum número do exemplo responde ao treino.
export const PL21P_EXEMPLO = Object.freeze({
  caso: caso({
    id: 'exemplo',
    regime: 'urgencia',
    texto: 'A Câmara tem 513 Deputados. Um grupo de Deputados apresenta requerimento de urgência comum (art. 154) para um projeto de lei. O Plenário aprova o requerimento, e o projeto, já em urgência, entra em discussão na sessão imediata, quando um Líder requer o adiamento dela.',
    controles: ['apoio', 'intersticio', 'fala', 'adiamento'],
  }),
  passos: Object.freeze([
    { titulo: 'Assinaturas', acao: 'Ajuste as assinaturas do requerimento em 171.', resposta: { apoio: 171 },
      efeito: 'A folha do requerimento marca 171 de 513 assinaturas.',
      porque: 'O art. 154, II, pede um terço dos membros da Câmara, ou Líderes que representem esse número: 513 ÷ 3 = 171.' },
    { titulo: 'Interstício', acao: 'Deixe o interstício em 0.', resposta: { apoio: 171, intersticio: 0 },
      efeito: 'A régua do interstício fica vazia: nenhuma sessão de espera entre os avulsos e a discussão.',
      porque: 'O carimbo do avulso diz urgência. O art. 150 excetua a matéria urgente do interstício, e a urgência é a dispensa de interstícios (art. 152).' },
    { titulo: 'Orador', acao: 'Ajuste o cronômetro da tribuna em 3 minutos.', resposta: { apoio: 171, intersticio: 0, fala: 3 },
      efeito: 'O cronômetro da tribuna marca 3 minutos para cada orador.',
      porque: 'Na discussão de matéria urgente, Autor, Relator e inscritos falam por três minutos (art. 157, § 3º).' },
    { titulo: 'Adiamento', acao: 'Marque 1 sessão de adiamento da discussão.', resposta: { apoio: 171, intersticio: 0, fala: 3, adiamento: 1 },
      efeito: 'A régua do adiamento preenche uma única sessão.',
      porque: 'O art. 177, I, dá uma sessão às proposições urgentes, e o requerimento precisa de um décimo da Câmara (§ 1º).' },
  ]),
  resumo: 'Leia o carimbo do avulso: é o regime que fixa o interstício, o tempo do orador, o adiamento e o prazo da redação. Assinaturas e presença contam-se sobre a composição da Câmara, e cada uma tem a sua fração.',
});

// Casos inéditos do treino. Alternam nas retomadas; nenhum instrumento repete o valor do exemplo.
export const PL21P_CASOS = Object.freeze([
  caso({
    id: 'ordinaria',
    regime: 'ordinaria',
    texto: 'A Câmara tem 513 Deputados. Um projeto de lei em tramitação ordinária recebeu os pareceres das Comissões, e os avulsos desses pareceres foram distribuídos. Antes de iniciada a discussão em turno único, o Relator requer o adiamento dela. Depois o projeto é discutido, votado e aprovado com emendas, e segue para a redação final. Regule o Plenário.',
    controles: ['intersticio', 'adiamento', 'fala', 'quorum', 'redacao'],
  }),
  caso({
    id: 'interesse-nacional',
    regime: 'urgencia',
    texto: 'A Câmara tem 513 Deputados. Com a sessão já iniciada, Deputados querem discutir e votar de imediato uma matéria de relevante e inadiável interesse nacional e apresentam o requerimento de urgência próprio desse caso. Aprovado o requerimento, a matéria entra na Ordem do Dia. A discussão é encerrada com emendas, que vão às Comissões. Votada e aprovada, a matéria segue para a redação final. Regule o Plenário.',
    controles: ['apoioNacional', 'quorum', 'parecerEmendas', 'redacao'],
  }),
  caso({
    id: 'prioridade',
    regime: 'prioridade',
    texto: 'A Câmara tem 513 Deputados. Um projeto em regime de prioridade está pronto para a Ordem do Dia: os avulsos dos pareceres das Comissões acabam de ser distribuídos. Antes de iniciada a discussão, o Autor requer o adiamento dela. Aprovado o projeto, elabora-se a redação final. Regule o Plenário.',
    controles: ['intersticio', 'adiamento', 'quorum', 'redacao'],
  }),
  caso({
    id: 'pec',
    regime: 'pec',
    texto: 'Uma proposta de emenda à Constituição está na Ordem do Dia do Plenário. Antes de iniciada a discussão, um Líder requer o adiamento dela. Mais adiante, aprovada a proposta, a Comissão específica elabora a redação final. Regule o Plenário.',
    controles: ['adiamento', 'redacao'],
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
      fonte: instrumento.base(casoAtual).fonte,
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

// Estado do Plenário, lido pela figura. `ok` só existe depois de corrigir (`corrigido`): antes disso
// a figura mostra o que o aluno ajustou, sem revelar o gabarito.
export function estadoDoPlenario(casoAtual, resposta, { corrigido = false } = {}) {
  const correcao = corrigir(casoAtual, resposta);
  const instrumentos = Object.fromEntries(correcao.items.map(item => [item.id, {
    valor: item.valor,
    max: INSTRUMENTOS[item.id].max(casoAtual),
    ok: corrigido && item.valor !== null ? item.ok : null,
  }]));
  return { deputados: casoAtual.deputados, regime: casoAtual.regime, carimbo: REGIMES[casoAtual.regime].carimbo, instrumentos, correcao };
}

// ---------- Validação contra o kit canônico ----------

const nos = new Map();
(function coletar(lista) { for (const no of lista) { nos.set(no.id, no); coletar(no.f ?? []); } })(mapa.ramos);
const cartaoPorId = new Map(cartoes.map(cartao => [cartao.id, cartao]));
const artigoDe = texto => /arts?\. (\d+)/.exec(String(texto))?.[1] ?? null;
const SITUACOES = Object.keys(REGIMES).map(regime => ({ regime, deputados: 513 }));
const bases = instrumento => [...new Map(SITUACOES.map(situacao => instrumento.base(situacao)).map(base => [base.no, base])).values()];

export const nosCobertos = () => [...new Set(Object.values(INSTRUMENTOS).flatMap(instrumento => bases(instrumento).map(base => base.no)))].sort();
export const cartoesCitados = () => [...new Set(Object.values(INSTRUMENTOS).flatMap(instrumento => bases(instrumento).flatMap(base => base.cartao)))];

// Lista de problemas da prática (vazia quando o kit a sustenta).
export function problemasDaPratica() {
  const problemas = [];
  if (mapa.topico !== PL21P_TOPIC_ID || mapa.materia !== PL21P_SUBJECT_ID) problemas.push('mapa de outro Tópico');
  for (const [id, instrumento] of Object.entries(INSTRUMENTOS)) {
    for (const base of bases(instrumento)) {
      const no = nos.get(base.no);
      if (!no) { problemas.push(id + ': nó ausente no mapa (' + base.no + ')'); continue; }
      const artigos = new Set(no.refs.map(artigoDe));
      for (const cartaoId of base.cartao) {
        const cartao = cartaoPorId.get(cartaoId);
        if (!cartao) { problemas.push(id + ': cartão ausente (' + cartaoId + ')'); continue; }
        if (!(base.no === cartao.no || base.no.startsWith(cartao.no + '.') || cartao.no.startsWith(base.no + '.'))) {
          problemas.push(id + ': cartão de outro ramo (' + cartaoId + ')');
        }
        if (!String(cartao.fonte).startsWith('RICD, art.')) problemas.push(id + ': cartão sem dispositivo do RICD (' + cartaoId + ')');
      }
      if (!base.fonte.startsWith('RICD, art.') || !artigos.has(artigoDe(base.fonte))) problemas.push(id + ': dispositivo fora do nó (' + base.fonte + ')');
    }
  }
  const todos = [PL21P_EXEMPLO.caso, ...PL21P_CASOS];
  for (const item of todos) {
    if (!REGIMES[item.regime]) problemas.push(item.id + ': regime desconhecido');
    for (const id of item.controles) {
      if (!INSTRUMENTOS[id]) { problemas.push(item.id + ': instrumento desconhecido ' + id); continue; }
      const esperado = INSTRUMENTOS[id].esperado(item);
      if (!Number.isInteger(esperado) || esperado < 0 || esperado >= INSTRUMENTOS[id].max(item)) problemas.push(item.id + ': gabarito fora da faixa (ou no limite) em ' + id);
    }
    if (new Set(item.controles.map(id => INSTRUMENTOS[id]?.label)).size !== item.controles.length) problemas.push(item.id + ': dois instrumentos com o mesmo nome');
  }
  const doExemplo = Object.fromEntries(PL21P_EXEMPLO.caso.controles.map(id => [id, INSTRUMENTOS[id].esperado(PL21P_EXEMPLO.caso)]));
  for (const treino of PL21P_CASOS) {
    for (const id of treino.controles) {
      if (id in doExemplo && INSTRUMENTOS[id].esperado(treino) === doExemplo[id]) problemas.push(treino.id + ': o exemplo responde a ' + id);
    }
    if (/terço|décimo|maioria absoluta|metade|\b(uma|duas|três|cinco|dez) (sessão|sessões|minutos)\b/i.test(treino.texto)) problemas.push(treino.id + ': o caso entrega o critério');
  }
  const ultimo = PL21P_EXEMPLO.passos.at(-1).resposta;
  if (!corrigir(PL21P_EXEMPLO.caso, ultimo).allCorrect) problemas.push('o exemplo resolvido não termina correto');
  return problemas;
}

export const PL21P_PRACTICE = Object.freeze({
  nodeId: PL21P_NODE_ID,
  cena: 'plenario',
  title: 'A matéria no Plenário: regime, apoio, prazos e quórum',
  objetivo: 'Dado o regime de tramitação da matéria, fixar as assinaturas do requerimento de urgência, a presença para deliberar, o interstício, o tempo do orador, o adiamento da discussão e o prazo da redação final.',
  mecanica: 'ajustar quantidades',
  exemplo: PL21P_EXEMPLO,
  casos: PL21P_CASOS,
  nos: nosCobertos(),
  cartoes: cartoesCitados(),
});

export function recommendPl21PlenarioPractice(activity) {
  const practice = activity?.revision?.kitPractice;
  if (!practice || activity.topicId !== PL21P_TOPIC_ID || activity.subjectId !== PL21P_SUBJECT_ID || practice.nodeId !== activity.nodeId || practice.nodeId !== PL21P_NODE_ID) {
    return { status: 'review', reason: 'Prática visual não vinculada ao PL 2.1 (Plenário).' };
  }
  const problemas = problemasDaPratica();
  if (problemas.length) return { status: 'review', reason: 'Prática sem sustentação no kit: ' + problemas.join('; ') + '.' };
  const fontes = [...new Set(Object.values(INSTRUMENTOS).flatMap(instrumento => bases(instrumento).map(base => base.fonte.split(',').slice(0, 2).join(','))))];
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: fontes.join(' · '),
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit PL 2.1 (arts. 95 a 200). O mapa salvo não foi alterado.',
    orientation: { nucleus: mapa.centro, topic: practice.title },
  };
}

export const pl21PlenarioActivities = () => [{
  subjectId: PL21P_SUBJECT_ID,
  topicId: PL21P_TOPIC_ID,
  nodeId: PL21P_NODE_ID,
  modelId: 'revisao:' + PL21P_TOPIC_ID + ':' + PL21P_NODE_ID,
  label: PL21P_PRACTICE.title,
  revision: {
    kit: { titulo: KIT_TITULO, materia: PL21P_SUBJECT_ID, topico: PL21P_TOPIC_ID },
    lesson: { titulo: PL21P_PRACTICE.title, referencia: KIT_TITULO + ' · ' + PL21P_PRACTICE.title, explicacao: PL21P_EXEMPLO.resumo },
    kitPractice: PL21P_PRACTICE,
  },
  items: [],
}];
