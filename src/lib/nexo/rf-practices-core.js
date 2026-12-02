// Núcleo compartilhado das práticas visuais NEXO dos kits RF 1.5, 1.6 e 1.7.
// Cada kit tem seu módulo de dados (rf15-practices.js, rf16-practices.js, rf17-practices.js).
// Aqui ficam a correção por decisão, a cena que a bancada desenha e o validador de citações.
// Função pura: sem interface e sem efeitos colaterais.
//
// Modelo único: cada opção de uma decisão tem um `efeito` (quais luzes acende na bancada).
// A correção compara a escolha com `expected`; a bancada desenha as luzes do mesmo `efeito`.

export const RF_MECANICAS = Object.freeze(['simular', 'comparar', 'classificar', 'associar', 'ordenar']);

// Luzes acesas por um conjunto de ajustes. `bloco` é { luzes, decisoes }.
export function efeitosDe(bloco, ajustes = {}) {
  const acesas = Object.fromEntries((bloco.luzes ?? []).map(luz => [luz.id, false]));
  for (const decisao of bloco.decisoes ?? []) {
    const opcao = decisao.options.find(o => o.value === ajustes[decisao.id]);
    if (!opcao) continue;
    for (const [id, on] of Object.entries(opcao.efeito ?? {})) if (on) acesas[id] = true;
  }
  return acesas;
}

// Cena neutra da bancada: só o estado físico do instrumento, nunca o gabarito.
export function cenaDe(bloco, mecanica, { ajustes = {}, ordem, ativas } = {}) {
  const acesas = efeitosDe(bloco, ajustes);
  const luzes = (bloco.luzes ?? []).map(luz => ({ id: luz.id, label: luz.label, on: Boolean(acesas[luz.id]) }));
  const decisoes = bloco.decisoes ?? [];
  const indiceDe = decisao => decisao.options.findIndex(o => o.value === ajustes[decisao.id]);
  if (mecanica === 'ordenar') {
    const quantidade = (ordem ?? bloco.etapas.map(e => e.id)).length;
    return { mecanica, luzes, quantidade, ativas: ativas ?? 0 };
  }
  if (mecanica === 'classificar') {
    return { mecanica, luzes, caixas: decisoes[0].options.length, itens: decisoes.map(d => ({ id: d.id, caixa: indiceDe(d) })) };
  }
  if (mecanica === 'associar') {
    return { mecanica, luzes, direita: decisoes[0].options.length, esquerda: decisoes.map(d => ({ id: d.id, alvo: indiceDe(d) })) };
  }
  // simular e comparar: um seletor por decisão, na posição da opção escolhida.
  return { mecanica, luzes, seletores: decisoes.map(d => ({ id: d.id, total: d.options.length, posicao: indiceDe(d) })) };
}

// ---------- Correção ----------

// Compara cada decisão com o gabarito. `answers` é um objeto {id: valor}.
export function gradeDecisions(decisions, answers = {}) {
  const items = decisions.map(decision => {
    const chosen = answers[decision.id];
    const option = decision.options.find(o => o.value === chosen);
    const expected = decision.options.find(o => o.value === decision.expected);
    return {
      id: decision.id,
      ok: chosen === decision.expected,
      chosenLabel: option?.label ?? null,
      chosenWhy: option?.why ?? null,
      expectedLabel: expected.label,
      expectedWhy: expected.why,
    };
  });
  const correct = items.filter(item => item.ok).length;
  return {
    total: decisions.length,
    correct,
    complete: items.every(item => item.chosenLabel !== null),
    allCorrect: correct === decisions.length,
    items,
  };
}

// Compara, posição a posição, a ordem do aluno com a sequência exigida pelo caso.
export function gradeOrder(etapas, ordemCorreta, ordem) {
  const porId = new Map(etapas.map(etapa => [etapa.id, etapa]));
  const items = ordemCorreta.map((idCorreto, p) => {
    const colocada = porId.get(ordem[p]);
    const correta = porId.get(idCorreto);
    return {
      id: idCorreto,
      positionLabel: p + 1,
      ok: ordem[p] === idCorreto,
      chosenLabel: colocada.label,
      chosenWhy: colocada.why,
      expectedLabel: correta.label,
      expectedWhy: correta.why,
    };
  });
  return { total: items.length, correct: items.filter(i => i.ok).length, allCorrect: items.every(i => i.ok), items };
}

// ---------- Validador: a prática só é recomendada se o kit canônico a sustenta ----------

function descendentesDe(ramo) {
  const ids = new Set([ramo.id]);
  const visita = item => (item.f || []).forEach(filho => { ids.add(filho.id); visita(filho); });
  visita(ramo);
  return ids;
}

export function recommendRfPractice(activity, kit) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== kit.topicId || activity.subjectId !== kit.subjectId) {
    return { status: 'review', reason: 'Prática visual não vinculada ao ' + kit.rotulo + '.' };
  }
  if (practice.nodeId !== activity.nodeId || kit.mapa.topico !== kit.topicId) {
    return { status: 'review', reason: 'Confira o Tópico no mapa canônico do ' + kit.rotulo + '.' };
  }
  if (!RF_MECANICAS.includes(practice.mecanica)) {
    return { status: 'review', reason: 'Mecânica desconhecida: ' + practice.mecanica + '.' };
  }
  // Só Tópicos diretos do Núcleo viram prática.
  const ramo = kit.mapa.ramos.find(item => item.id === practice.ramoId);
  if (!ramo) return { status: 'review', reason: 'Tópico ausente no mapa canônico do ' + kit.rotulo + '.' };
  if (!ramo.x?.src) return { status: 'review', reason: 'Tópico sem fonte registrada no mapa.' };

  const permitidos = descendentesDe(ramo);
  const porId = new Map(kit.cartoes.map(card => [card.id, card]));
  const recusadas = practice.cartoes.filter(id => {
    const card = porId.get(id);
    return !card || card.arquivadoPorDivisao || !permitidos.has(card.no);
  });
  if (recusadas.length) {
    return { status: 'review', reason: 'Citações sem cartão ativo do Tópico: ' + recusadas.join(', ') + '.' };
  }
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: ramo.x.src + ' · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do ' + kit.rotulo + '. O mapa salvo não foi alterado.',
    orientation: { nucleus: kit.mapa.centro, topic: ramo.t },
  };
}

// Atividades no formato que o gate curado recebe (mesmo contrato de ti14Activities).
export function rfActivities(kit) {
  return kit.practices.map(practice => {
    const ramo = kit.mapa.ramos.find(item => item.id === practice.ramoId);
    return {
      subjectId: kit.subjectId,
      topicId: kit.topicId,
      nodeId: practice.nodeId,
      modelId: 'revisao:' + kit.topicId + ':' + practice.nodeId,
      label: practice.title,
      revision: {
        kit: { titulo: kit.rotulo, materia: kit.subjectId, topico: kit.topicId },
        lesson: { titulo: practice.title, referencia: ramo.x.src + ' · ' + practice.title, explicacao: practice.exemplo.resumo },
        anatomyPractice: practice,
      },
      items: [],
    };
  });
}
