// Peças comuns das legendas do RF 1.6 e 1.7 (a tela de legenda da bancada).
// Regra de verossimilhança: a tela mostra o texto do próprio assunto e muda com o estado.
// Nada aqui recebe gabarito: só as decisões já tomadas (ajustes, ordem, ativas).

export const L = (texto, tom = 'hi') => ({ texto, tom });
export const SEM = L('…', 'lo');

// Sufixo do ramo (r1…r6), qualquer que seja o prefixo do identificador.
export const ramoDe = practice => String(practice?.ramoId ?? '').match(/r\d+$/)?.[0] ?? '';

// Uma linha por item, com a escolha do aluno logo abaixo (classificar).
export function itensComEscolha(itens, ajustes, rotulos, pergunta) {
  return itens.flatMap(([id, texto]) => {
    const escolha = ajustes[id];
    return [L(id + ' · ' + texto), L(escolha ? '↳ ' + rotulos[escolha] : '↳ ' + pergunta, escolha ? 'mid' : 'lo')];
  });
}

// Uma linha por item, com a seta para o que foi ligado a ele (associar).
export function itensLigados(itens, ajustes, saidas) {
  return itens.map(([id, texto]) => {
    const escolha = ajustes[id];
    return L(texto + '  →  ' + (escolha ? saidas[escolha] : '…'), escolha ? 'hi' : 'lo');
  });
}

// Etapas na ordem em que o aluno as deixou (ordenar, no treino).
export function etapasNaOrdem(bloco, ordem, curtos) {
  const sequencia = ordem?.length ? ordem : bloco.ordemInicial ?? bloco.etapas.map(e => e.id);
  return sequencia.map((id, i) => L((i + 1) + ' · ' + (curtos[id] ?? bloco.etapas.find(e => e.id === id)?.label ?? id), 'mid'));
}

// Barras de taxa de erro, sem números: só a diferença relativa entre os grupos.
export const barra = (rotulo, tamanho) => rotulo + '  ' + '█'.repeat(tamanho);
