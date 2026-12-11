// Mapas montados a partir dos itens (10/12/2026, pedido do Lucas).
// Alguns tópicos de LP têm no banco só o modelo vazio do Ambiente de Estudo
// ("1. Conceito e Fundamento", "Explique aqui a regra..."), enquanto o conteúdo
// real está nos itens da revisão. Para esses tópicos o mapa sai dos itens, no
// padrão de LP 6.3: cada grupo vira um ramo e cada item vira um nó, em três níveis
// (centro, ramo, item). Nada é escrito no banco; o modelo vazio continua lá.
// Rótulos e palavra prime ficam em src/data/mapa-chaves/<tópico>.json, com os
// caminhos 0.i (ramo) e 0.i.j (item).

const arr = x => (Array.isArray(x) ? x : []);
const str = x => (typeof x === 'string' ? x.trim() : '');

// LP 5.1, 5.2, 5.3 e LP 3 também têm só o modelo vazio no banco, mas ganharam kit central (11/12): o modelo vazio é ignorado em qb-real-model quando há kit.
export const MAPS_FROM_ITENS = new Set(['lp-5-5', 'lp-5-6']);

const TEMPLATE_AUTHOR = 'Criado do zero pelo estudante no Ambiente de Estudo';
const TEMPLATE = [
  ['1. Conceito e Fundamento', 'Explique aqui a regra estruturante com suas palavras.'],
  ['2. Requisitos e Classificação', 'Distinção técnica entre as espécies ou requisitos.'],
  ['3. Exceções e Pegadinhas de Prova', 'Casos em que a regra geral não se aplica.'],
];

// Só o modelo intocado: se o estudante escreveu algo nele, o mapa salvo vale.
export function isTemplateMap(map) {
  if (!map || typeof map !== 'object' || map.autor !== TEMPLATE_AUTHOR) return false;
  const ramos = arr(map.ramos);
  return ramos.length === TEMPLATE.length && ramos.every((r, i) => r?.t === TEMPLATE[i][0] && r?.x?.e === TEMPLATE[i][1]);
}

const COLORS = [1, 3, 4, 2, 5];
const topicNumOf = topicId => String(topicId).replace(/^[a-z]+-/i, '').replace(/-/g, '.');
const exText = ex => arr(ex)
  .map(e => (Array.isArray(e) ? (str(e[1]) ? `${str(e[0])} (${str(e[1])})` : str(e[0])) : str(e)))
  .filter(Boolean)
  .join('\n');

export function mapFromItens(doc, topicNum) {
  const topicId = str(doc?.topico) || String(doc?.id || '');
  const itens = arr(doc?.itens).filter(it => it && str(it.k) && str(it.regra));
  if (!itens.length) return null;
  const groups = new Map();
  for (const it of itens) {
    const g = str(it.grupo) || 'Itens';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(it);
  }
  const prefix = topicId.replace(/[^a-z0-9]/gi, '');
  const sigla = topicId.split('-')[0].toUpperCase();
  const num = str(topicNum) || topicNumOf(topicId);
  const titulo = str(doc.titulo) || str(doc.mapa?.centro) || topicId;
  const ramos = [...groups.entries()].map(([grupo, list], i) => {
    const cor = COLORS[i % COLORS.length];
    const subs = new Set(list.map(it => str(it.sub)));
    const rotulo = subs.size === 1 && [...subs][0] ? [...subs][0] : grupo;
    return {
      id: `${prefix}-r${i + 1}`,
      t: `${i + 1}. ${grupo}`,
      cor,
      rotulo,
      n: list.map(it => str(it.k)).join(' · '),
      x: { e: list.map(it => `${str(it.k)}: ${str(it.regra)}`).join(' ') },
      f: list.map((it, j) => {
        const x = { e: str(it.regra) };
        const ex = exText(it.ex);
        if (ex) x.ex = ex;
        if (str(it.trap)) x.trap = str(it.trap);
        if (str(it.src)) x.src = str(it.src);
        if (arr(it.questaoIds).length) x.questaoIds = arr(it.questaoIds);
        return { id: `${prefix}-r${i + 1}-${j + 1}`, t: str(it.k), cor, rotulo: grupo, n: str(it.regra), x };
      }),
    };
  });
  return {
    centro: `${sigla} ${num} · ${titulo}`,
    autor: 'Montado dos itens do kit (10/12/2026)',
    ramos,
  };
}

// Mapa a usar para um documento de revisão: o montado dos itens quando o tópico
// está na lista e o mapa salvo é o modelo vazio; senão, o salvo.
export function revisionMap(doc, topicId, topicNum) {
  const saved = doc?.mapa || doc?.root;
  if (MAPS_FROM_ITENS.has(topicId) && isTemplateMap(doc?.mapa)) return mapFromItens(doc, topicNum) || saved;
  return saved;
}
