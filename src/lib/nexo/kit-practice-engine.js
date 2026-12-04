// Motor comum das práticas visuais NEXO por Tópico (CP 9, CP 10, TI 1.1).
// Cada kit tem seu módulo de dados; este arquivo só corrige e monta o modelo
// que a bancada desenha. A bancada e a correção leem a mesma função
// (modeloDaBancada chama corrigir), para que o desenho nunca divirja do gabarito.
//
// Mecânicas: simular, ordenar, comparar, classificar, associar.
// Nenhuma é múltipla escolha: o aluno manipula um instrumento (simular), reordena
// etapas (ordenar), envia itens a um de dois lados (comparar), distribui itens em
// bandejas (classificar) ou liga pares um a um (associar).

export const MECANICAS = Object.freeze(['simular', 'ordenar', 'comparar', 'classificar', 'associar']);

// Uma prática tem um exemplo e um treino principais e, opcionalmente, exemplos e casos extras
// (`exemplosExtras`, `treinosExtras`). Estas duas funções devolvem todos, o principal primeiro.
export const exemplosDa = practice => [practice.exemplo, ...(practice.exemplosExtras ?? [])];
export const treinosDa = practice => [practice.treino, ...(practice.treinosExtras ?? [])];

// Destinos possíveis de um item, conforme a mecânica.
export function destinosDo(modelo) {
  if (modelo.mecanica === 'comparar') return modelo.lados;
  if (modelo.mecanica === 'classificar') return modelo.categorias;
  if (modelo.mecanica === 'associar') return modelo.alvos;
  return [];
}

// Estado inicial da resposta: nada decidido, ou a ordem embaralhada do caso.
export function respostaInicial(modelo) {
  if (modelo.mecanica === 'ordenar') return [...modelo.ordemInicial];
  return {};
}

// Na associação um alvo liga um só item: escolher um alvo ocupado o libera do item anterior.
export function responder(modelo, resposta, itemId, valor) {
  const proxima = { ...resposta };
  if (modelo.mecanica === 'associar' && valor != null) {
    for (const [outro, alvo] of Object.entries(proxima)) if (alvo === valor && outro !== itemId) delete proxima[outro];
  }
  if (valor == null) delete proxima[itemId];
  else proxima[itemId] = valor;
  return proxima;
}

// Troca a etapa de posição com a vizinha (ordenar).
export function mover(ordem, indice, direcao) {
  const alvo = indice + direcao;
  if (alvo < 0 || alvo >= ordem.length) return ordem;
  const proxima = [...ordem];
  [proxima[indice], proxima[alvo]] = [proxima[alvo], proxima[indice]];
  return proxima;
}

// Gira um controle da simulação para o próximo estado.
export function girar(modelo, resposta, controleId) {
  const controle = modelo.controles.find(c => c.id === controleId);
  const atual = controle.estados.findIndex(e => e.value === resposta[controleId]);
  const proximo = controle.estados[(atual + 1) % controle.estados.length];
  return { ...resposta, [controleId]: proximo.value };
}

// Saídas da simulação: cada lâmpada é uma função pura do estado dos controles.
export function saidasDa(modelo, resposta) {
  return modelo.saidas.map(saida => ({ id: saida.id, label: saida.label, acesa: Boolean(saida.acende(resposta)) }));
}

// ---------- Correção por decisão ----------

function corrigirDestinos(modelo, resposta) {
  const destinos = new Map(destinosDo(modelo).map(d => [d.value, d]));
  return modelo.itens.map(item => {
    const escolhido = destinos.get(resposta?.[item.id]);
    const esperado = destinos.get(item.expected);
    return {
      id: item.id,
      titulo: item.label,
      ok: resposta?.[item.id] === item.expected,
      chosenLabel: escolhido?.label ?? null,
      chosenWhy: escolhido?.desc ?? null,
      expectedLabel: esperado.label,
      expectedWhy: item.why,
    };
  });
}

function corrigirOrdem(modelo, ordem) {
  const porId = new Map(modelo.etapas.map(etapa => [etapa.id, etapa]));
  return modelo.ordemCorreta.map((idCorreto, p) => {
    const colocada = porId.get(ordem[p]);
    const correta = porId.get(idCorreto);
    return {
      id: idCorreto,
      titulo: 'Posição ' + (p + 1),
      ok: ordem[p] === idCorreto,
      chosenLabel: colocada?.label ?? null,
      chosenWhy: colocada?.why ?? null,
      expectedLabel: correta.label,
      expectedWhy: correta.why,
    };
  });
}

function corrigirSimulacao(modelo, resposta) {
  return modelo.controles.map(controle => {
    const escolhido = controle.estados.find(e => e.value === resposta?.[controle.id]);
    const esperado = controle.estados.find(e => e.value === controle.expected);
    return {
      id: controle.id,
      titulo: controle.label,
      ok: resposta?.[controle.id] === controle.expected,
      chosenLabel: escolhido?.label ?? null,
      chosenWhy: escolhido?.desc ?? null,
      expectedLabel: esperado.label,
      expectedWhy: controle.why,
    };
  });
}

export function corrigir(modelo, resposta) {
  const items = modelo.mecanica === 'ordenar' ? corrigirOrdem(modelo, resposta ?? [])
    : modelo.mecanica === 'simular' ? corrigirSimulacao(modelo, resposta)
      : corrigirDestinos(modelo, resposta);
  const correct = items.filter(item => item.ok).length;
  return {
    total: items.length,
    correct,
    complete: items.every(item => item.chosenLabel !== null),
    allCorrect: correct === items.length,
    items,
  };
}

// ---------- Modelo da bancada (o mesmo que corrige) ----------

// `corrigido` liga as marcas de certo e errado; antes disso a bancada só mostra o estado.
// Letra estável de cada ficha ou etapa: liga o bloco da figura à linha da lista de opções.
// Em ordenar a letra segue a ordem inicial, porque a ordem das etapas no modelo é o gabarito.
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function siglasDo(modelo) {
  const ids = modelo.mecanica === 'ordenar'
    ? modelo.ordemInicial ?? modelo.etapas.map(etapa => etapa.id)
    : (modelo.itens ?? []).map(item => item.id);
  return new Map(ids.map((id, i) => [id, LETRAS[i] ?? String(i + 1)]));
}

export function modeloDaBancada(modelo, resposta, { corrigido = false } = {}) {
  const correcao = corrigir(modelo, resposta);
  const siglas = siglasDo(modelo);
  const marca = id => {
    if (!corrigido) return null;
    return correcao.items.find(item => item.id === id)?.ok ?? null;
  };
  if (modelo.mecanica === 'ordenar') {
    const porId = new Map(modelo.etapas.map(etapa => [etapa.id, etapa]));
    return {
      tipo: 'trilho',
      posicoes: (resposta ?? []).map((id, p) => ({
        id, label: porId.get(id)?.label ?? id, posicao: p + 1, sigla: siglas.get(id),
        ok: corrigido ? correcao.items[p].ok : null,
      })),
      correcao,
    };
  }
  if (modelo.mecanica === 'simular') {
    return {
      tipo: 'painel',
      controles: modelo.controles.map(controle => ({
        id: controle.id,
        label: controle.label,
        indice: controle.estados.findIndex(e => e.value === resposta?.[controle.id]),
        valor: resposta?.[controle.id] ?? null,
        total: controle.estados.length,
        estadoLabel: controle.estados.find(e => e.value === resposta?.[controle.id])?.label ?? null,
        ok: marca(controle.id),
      })),
      saidas: saidasDa(modelo, resposta ?? {}),
      correcao,
    };
  }
  const tipo = modelo.mecanica === 'comparar' ? 'balanca' : modelo.mecanica === 'associar' ? 'pares' : 'bandejas';
  return {
    tipo,
    destinos: destinosDo(modelo).map(destino => ({
      value: destino.value,
      label: destino.label,
      blocos: modelo.itens.filter(item => resposta?.[item.id] === destino.value)
        .map(item => ({ id: item.id, label: item.label, sigla: siglas.get(item.id), ok: marca(item.id) })),
    })),
    soltos: modelo.itens.filter(item => resposta?.[item.id] == null).map(item => ({ id: item.id, label: item.label, sigla: siglas.get(item.id) })),
    correcao,
  };
}

// ---------- Validação estrutural de um modelo ----------

// Devolve a lista de problemas (vazia quando o modelo é coerente).
export function problemasDoModelo(modelo) {
  const problemas = [];
  if (!MECANICAS.includes(modelo.mecanica)) return ['mecânica desconhecida: ' + modelo.mecanica];
  if (modelo.mecanica === 'ordenar') {
    const ids = modelo.etapas.map(e => e.id);
    if (ids.length < 3) problemas.push('ordenar exige ao menos 3 etapas');
    if ([...modelo.ordemCorreta].sort().join() !== [...ids].sort().join()) problemas.push('ordemCorreta não cobre as etapas');
    if ([...modelo.ordemInicial].sort().join() !== [...ids].sort().join()) problemas.push('ordemInicial não cobre as etapas');
    if (modelo.ordemInicial.join() === modelo.ordemCorreta.join()) problemas.push('ordemInicial já é o gabarito');
    for (const e of modelo.etapas) if (!e.label || !e.why || !e.cartao) problemas.push('etapa incompleta: ' + e.id);
    return problemas;
  }
  if (modelo.mecanica === 'simular') {
    for (const c of modelo.controles) {
      if (c.estados.length < 2) problemas.push('controle com menos de 2 estados: ' + c.id);
      if (!c.estados.some(e => e.value === c.expected)) problemas.push('controle sem estado esperado: ' + c.id);
      for (const e of c.estados) if (!e.label || !e.desc) problemas.push('estado sem rótulo ou motivo: ' + c.id + '/' + e.value);
      if (!c.why || !c.cartao) problemas.push('controle sem motivo ou cartão: ' + c.id);
    }
    if (!modelo.saidas?.length) problemas.push('simulação sem saídas');
    return problemas;
  }
  const destinos = destinosDo(modelo);
  if (modelo.mecanica === 'comparar' && destinos.length !== 2) problemas.push('comparar exige dois lados');
  if (destinos.length < 2) problemas.push('menos de dois destinos');
  for (const d of destinos) if (!d.label || !d.desc) problemas.push('destino sem rótulo ou descrição: ' + d.value);
  for (const item of modelo.itens) {
    if (!destinos.some(d => d.value === item.expected)) problemas.push('item sem destino válido: ' + item.id);
    if (!item.label || !item.why || !item.cartao) problemas.push('item incompleto: ' + item.id);
  }
  if (modelo.mecanica === 'associar') {
    const esperados = modelo.itens.map(i => i.expected);
    if (new Set(esperados).size !== esperados.length) problemas.push('associar exige pares um a um');
    if (modelo.itens.length !== destinos.length) problemas.push('associar exige tantos alvos quanto itens');
  }
  return problemas;
}

// Cartões citados por um modelo (itens, etapas ou controles).
export function cartoesDoModelo(modelo) {
  const fontes = [...(modelo.itens ?? modelo.etapas ?? modelo.controles ?? []), ...(modelo.saidas ?? [])];
  return fontes.filter(f => f.cartao).flatMap(f => (Array.isArray(f.cartao) ? f.cartao : [f.cartao]));
}

// ---------- Validador canônico por kit ----------

// Fábrica do validador: a prática só é recomendada quando o kit canônico a sustenta.
export function criarValidador({ topicId, subjectId, mapa, cartoes, prefixosFonte, rotulo }) {
  return function recomendar(activity) {
    const practice = activity?.revision?.kitPractice;
    if (!practice || activity.topicId !== topicId || activity.subjectId !== subjectId) {
      return { status: 'review', reason: 'Prática visual não vinculada ao ' + rotulo + '.' };
    }
    if (practice.nodeId !== activity.nodeId || mapa.topico !== topicId) {
      return { status: 'review', reason: 'Confira o Tópico no mapa canônico do ' + rotulo + '.' };
    }
    const ramo = mapa.ramos.find(item => item.id === practice.nodeId);
    if (!ramo) return { status: 'review', reason: 'Tópico ausente no mapa canônico do ' + rotulo + '.' };
    const doTopico = new Set([ramo.id]);
    const coletar = item => (item.f || []).forEach(filho => { doTopico.add(filho.id); coletar(filho); });
    coletar(ramo);
    const porId = new Map(cartoes.map(card => [card.id, card]));
    const modelos = [...treinosDa(practice), ...exemplosDa(practice).map(exemplo => exemplo.modelo)];
    const citados = new Set([...practice.cartoes, ...modelos.flatMap(cartoesDoModelo)]);
    const fora = [...citados].filter(id => {
      const card = porId.get(id);
      return !card || !doTopico.has(card.no) || !prefixosFonte.some(p => String(card.fonte).startsWith(p));
    });
    if (fora.length) return { status: 'review', reason: 'Citações sem cartão correspondente no Tópico: ' + fora.join(', ') + '.' };
    const naoListados = [...citados].filter(id => !practice.cartoes.includes(id));
    if (naoListados.length) return { status: 'review', reason: 'Cartões usados e não listados na prática: ' + naoListados.join(', ') + '.' };
    const problemas = modelos.flatMap(problemasDoModelo);
    if (problemas.length) return { status: 'review', reason: 'Modelo incoerente: ' + problemas.join('; ') + '.' };
    const fontes = [...new Set(practice.cartoes.map(id => String(porId.get(id).fonte).split(',')[0]))];
    return {
      status: 'recommended',
      model: { title: practice.title },
      reference: fontes.join(' · ') + ' · ' + practice.title,
      sourceOrigin: 'curated-kit',
      reason: 'Prática visual do kit ' + rotulo + '. O mapa salvo não foi alterado.',
      orientation: { nucleus: mapa.centro, topic: ramo.t },
    };
  };
}

// Atividades no formato das demais revisões NEXO. A chave `kitPractice` evita que o
// despachante atual (que envia `anatomyPractice` ao validador do TI 1.4) as capture.
export function criarAtividades({ practices, topicId, subjectId, kitTitulo }) {
  return practices.map(practice => ({
    subjectId,
    topicId,
    nodeId: practice.nodeId,
    modelId: 'revisao:' + topicId + ':' + practice.nodeId,
    label: practice.title,
    revision: {
      kit: { titulo: kitTitulo, materia: subjectId, topico: topicId },
      lesson: { titulo: practice.title, referencia: kitTitulo + ' · ' + practice.title, explicacao: practice.exemplo.resumo },
      kitPractice: practice,
    },
    items: [],
  }));
}
