export function pratica(pergunta, opcoes, correta, explicacao, quadros) {
  return { pergunta, opcoes, correta, explicacao, ...(quadros ? { quadros } : {}) };
}

export function item(enunciado, gabarito, mecanismo, explicacao) {
  return { enunciado, gabarito, mecanismo, explicacao };
}

export function vincular(mapa, dados) {
  const ramos = mapa.ramos.map(ramo => ({
    id: ramo.id,
    titulo: ramo.t,
    nos: (ramo.f ?? []).map(no => no.id),
  }));
  const originais = new Map(mapa.ramos.flatMap(ramo => ramo.f ?? []).map(no => [no.id, no]));
  const nos = dados.nos.map(ficha => {
    const original = originais.get(ficha.id);
    if (!original?.x?.src) throw new Error('Nó sem fonte individual em ' + mapa.topico + ': ' + ficha.id);
    return { titulo: original.t, referencia: original.x.src, ...ficha };
  });
  return { ...dados, topico: mapa.topico, materia: mapa.materia, ramos, nos };
}

export const BRANCO = '∅';

export function reduzirCtc(quadros) {
  const fundidos = quadros.filter((simbolo, i) => simbolo !== quadros[i - 1]);
  return { fundidos, texto: fundidos.filter(simbolo => simbolo !== BRANCO).join('') };
}
