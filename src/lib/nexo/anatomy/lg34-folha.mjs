// Folha do LG 3.4 (relações coesivas). O objeto do assunto é o próprio texto: a folha com as
// formas de retomada numeradas, os trechos que podem servir de apoio e o fio que liga cada forma
// ao apoio escolhido. O fio vai para trás (anáfora), para a frente (catáfora) ou sai da folha
// (exófora); a lacuna da elipse é um colchete vazio; o encaixe mostra a forma escolhida.
// Módulo puro: o estado desenhado sai do mesmo modelo que corrige (lg34-practices.js).

export const FORA = 'fora';
export const ROTULO_FORA = 'fora do texto (situação de quem escreve)';

const MARCACAO = /\{(a\d+)\|([^}]*)\}|<(m\d+)\|([^>]*)>|\[(s\d+)\]/g;

// "{a1|trecho}" é um apoio possível; "<m1|forma>" é uma forma de retomada; "<m1|>" é a lacuna
// de uma elipse; "[s1]" é um encaixe em que o aluno escolhe a forma.
export function parseTexto(texto) {
  const segmentos = [];
  let fim = 0;
  for (const achado of texto.matchAll(MARCACAO)) {
    if (achado.index > fim) segmentos.push({ tipo: 'texto', t: texto.slice(fim, achado.index) });
    if (achado[1]) segmentos.push({ tipo: 'alvo', id: achado[1], t: achado[2] });
    else if (achado[3]) segmentos.push({ tipo: achado[4] ? 'marca' : 'lacuna', id: achado[3], t: achado[4] });
    else segmentos.push({ tipo: 'slot', id: achado[5], t: '' });
    fim = achado.index + achado[0].length;
  }
  if (fim < texto.length) segmentos.push({ tipo: 'texto', t: texto.slice(fim) });
  return segmentos;
}

// Direção do fio: o apoio vem antes da forma (trás), depois (frente) ou está fora da folha.
export function direcaoDoFio(segmentos, marcaId, alvoId) {
  if (alvoId === FORA) return 'fora';
  const posicao = id => segmentos.findIndex(s => s.id === id);
  return posicao(alvoId) < posicao(marcaId) ? 'tras' : 'frente';
}

export const SETA = Object.freeze({ tras: '←', frente: '→', fora: '↗' });

// Estado da folha para um caso `{ texto, decisoes, fora }`, as respostas do aluno e, depois de
// conferir, o resultado. Antes de conferir nada fica verde nem vermelho.
export function folhaLg34(caso, respostas = {}, { resultado = null, ativa = null } = {}) {
  const base = parseTexto(caso.texto);
  const numero = new Map(caso.decisoes.map((d, n) => [d.id, n + 1]));
  const veredito = new Map((resultado?.items ?? []).map(item => [item.id, item.ok ? 'ok' : 'erro']));
  const fios = [];
  for (const decisao of caso.decisoes) {
    if (decisao.tipo !== 'ligar') continue;
    for (const alvo of respostas[decisao.id] ?? []) {
      fios.push({ marca: decisao.id, numero: numero.get(decisao.id), alvo, direcao: direcaoDoFio(base, decisao.id, alvo), estado: veredito.get(decisao.id) ?? 'neutro' });
    }
  }
  const escolhidosDaAtiva = new Set(ativa ? respostas[ativa] ?? [] : []);
  const segmentos = base.map(seg => {
    if (seg.tipo === 'texto') return seg;
    if (seg.tipo === 'alvo') {
      return { ...seg, escolhido: escolhidosDaAtiva.has(seg.id), ligacoes: fios.filter(f => f.alvo === seg.id).map(({ numero: n, direcao, estado }) => ({ numero: n, direcao, estado })) };
    }
    const estado = veredito.get(seg.id) ?? (seg.id === ativa ? 'ativa' : 'neutro');
    if (seg.tipo === 'slot') {
      const decisao = caso.decisoes.find(d => d.id === seg.id);
      const valor = respostas[seg.id];
      const forma = decisao?.options?.find(o => o.value === valor)?.label ?? valor ?? '';
      return { ...seg, numero: numero.get(seg.id), estado, t: forma, vazio: !forma };
    }
    return { ...seg, numero: numero.get(seg.id), estado, ligada: fios.some(f => f.marca === seg.id) };
  });
  const fora = caso.fora ? { id: FORA, t: ROTULO_FORA, escolhido: escolhidosDaAtiva.has(FORA), ligacoes: fios.filter(f => f.alvo === FORA).map(({ numero: n, direcao, estado }) => ({ numero: n, direcao, estado })) } : null;
  return { cena: 'folha', segmentos, fios, fora };
}

// Descrição em texto da folha, para leitor de tela e para a alternativa sem animação.
export function descricaoDaFolha(folha) {
  const texto = id => id === FORA ? ROTULO_FORA : '“' + folha.segmentos.find(s => s.id === id)?.t + '”';
  if (!folha.fios.length) return 'Folha sem ligações.';
  return folha.fios.map(f => 'Forma ' + f.numero + ' ligada a ' + texto(f.alvo) + ' ' + SETA[f.direcao]).join('; ') + '.';
}
