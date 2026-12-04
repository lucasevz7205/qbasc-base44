// Práticas visuais NEXO do LG 3.4 (Relações coesivas: referência, substituição, elipse, repetição).
// Uma prática por Tópico direto do Núcleo (r1 a r6): exploração com exemplo resolvido, treino com
// caso inédito e correção por decisão. O aluno decide sobre o texto: liga cada forma ao trecho que
// a sustenta ou escolhe a forma que ocupa um encaixe. Não há múltipla escolha de rótulos.
// Fonte do conteúdo: mapa e cartões revisados do kit (índice em lg34-fonte.json). Os textos de
// treino são inéditos (origem "inédito Claude"); os exemplos vêm do MRPR e da apostila, como citados.
import fonte from './lg34-fonte.json' with { type: 'json' };
import { FORA, ROTULO_FORA, SETA, direcaoDoFio, parseTexto } from './anatomy/lg34-folha.mjs';

export const LG34_TOPIC_ID = 'lg-3-4';
export const LG34_KIT_ID = fonte.kit;
export const LG34_SOURCES = Object.freeze(['Etapa 11 · Cap. 3.4', '5. Coesão e coerência textual']);
export const LG34_ORIGEM_TREINO = 'inédito Claude';

// ---------- Correção ----------

const mesmoConjunto = (a, b) => a.length === b.length && a.every(id => b.includes(id));

// Compara cada decisão com o gabarito. `respostas` é {id: [alvos]} para ligar e {id: valor} para forma.
export function gradeLg34(caso, respostas = {}) {
  const segmentos = parseTexto(caso.texto);
  const trecho = id => id === FORA ? ROTULO_FORA : '“' + segmentos.find(s => s.id === id)?.t + '”';
  const items = caso.decisoes.map((decisao, n) => {
    if (decisao.tipo === 'forma') {
      const chosen = decisao.options.find(o => o.value === respostas[decisao.id]);
      const expected = decisao.options.find(o => o.value === decisao.expected);
      return { id: decisao.id, numero: n + 1, titulo: decisao.label, ok: chosen === expected, answered: Boolean(chosen),
        chosenLabel: chosen?.label ?? null, chosenWhy: chosen?.why ?? null, expectedLabel: expected.label, expectedWhy: expected.why };
    }
    const escolha = respostas[decisao.id] ?? [];
    const ok = mesmoConjunto(escolha, decisao.expected);
    const ordenada = [...escolha].sort();
    const nota = decisao.erros?.[ordenada.join('+')] ?? ordenada.map(id => decisao.erros?.[id]).find(Boolean) ?? decisao.erroGeral ?? 'Esse trecho não sustenta a forma: refaça os testes de concordância, substituição e sentido.';
    const setas = lista => lista.map(id => trecho(id) + ' ' + SETA[direcaoDoFio(segmentos, decisao.id, id)]).join(' + ');
    return { id: decisao.id, numero: n + 1, titulo: decisao.label, ok, answered: escolha.length > 0,
      chosenLabel: escolha.length ? setas(escolha) : null, chosenWhy: escolha.length ? (ok ? decisao.why : nota) : null,
      expectedLabel: setas(decisao.expected), expectedWhy: decisao.why };
  });
  const correct = items.filter(item => item.ok).length;
  return { total: items.length, correct, complete: items.every(item => item.answered), allCorrect: correct === items.length, items };
}

// ---------- Práticas ----------

const ligar = (id, label, expected, why, extra = {}) => ({ id, tipo: 'ligar', label, expected, why, ...extra });
const forma = (id, label, expected, options) => ({ id, tipo: 'forma', label, expected, options });
const marcas = (...ids) => ids.map(id => ({ id, tipo: id.startsWith('s') ? 'forma' : 'ligar' }));
const INSTRUCAO_LIGAR = 'Escolha uma forma numerada e toque, na folha, no trecho que a sustenta. Toque de novo para desfazer.';

const r1 = {
  nodeId: 'r1', title: 'Referência: direção e formas', etiqueta: 'o fio aponta para trás, para a frente ou para fora',
  nos: ['r1.1.1', 'r1.1.2', 'r1.1.3', 'r1.2.1', 'r1.2.2'],
  cartoes: ['lg-3-4-c03', 'lg-3-4-c04', 'lg-3-4-c06', 'lg-3-4-c09', 'lg-3-4-c10'],
  exemplo: {
    caso: 'Três frases de exemplo do MRPR (3.4, 11.10.1 e 11.10.3), postas em sequência. Cada forma numerada só se interpreta por um apoio; veja onde ele está.',
    fora: true,
    texto: '{a1|O Deputado} evitou {a2|a CPI}. <m1|Ele> aguardou a decisão. O TCU apontou <m2|estas irregularidades>: {a3|falta de assinatura e de identificação no documento}. <m3|Este Departamento> solicita providências.',
    decisoes: marcas('m1', 'm2', 'm3'),
    passos: [
      { titulo: 'Anáfora', acao: 'Procure o apoio de “Ele”.', estado: { ativa: 'm1', respostas: { m1: ['a1'] } }, efeito: 'O fio volta para “O Deputado”, que já foi dito.', porque: 'Anáfora é a referência que aponta para trás. “Ele” concorda com “O Deputado”, e não com “a CPI” (MRPR, 3.4).' },
      { titulo: 'Catáfora', acao: 'Procure o apoio de “estas irregularidades”.', estado: { ativa: 'm2', respostas: { m1: ['a1'], m2: ['a3'] } }, efeito: 'O fio avança para a lista depois dos dois-pontos.', porque: 'Catáfora é a referência que aponta para a frente. No MRPR (11.10.3), este(a) introduz o que ainda será mencionado.' },
      { titulo: 'Exófora', acao: 'Procure o apoio de “Este Departamento”.', estado: { ativa: 'm3', respostas: { m1: ['a1'], m2: ['a3'], m3: [FORA] } }, efeito: 'O fio sai da folha: nenhum departamento foi citado, é o de quem escreve.', porque: 'Exófora (dêixis) aponta para a situação de comunicação. Como o apoio está fora do texto, ela não amarra uma parte do texto a outra: só a endófora é coesiva.' },
    ],
    resumo: 'Pergunte onde está o apoio da forma: antes (anáfora), depois (catáfora) ou fora do texto (exófora). Este anuncia, esse retoma.',
  },
  treino: {
    caso: 'Trecho de um ofício. Ligue cada forma ao seu apoio e complete o encaixe pela regra do MRPR (11.10.3) para este e esse.',
    fora: true,
    texto: '{a1|A Comissão} recebeu {a2|o relatório} ontem. <m1|Ela> fará <m2|o seguinte>: {a3|ouvir os técnicos e votar o texto}. <m3|Esta Secretaria> acompanhará os trabalhos. [s1] documento, já recebido, tem dez páginas.',
    decisoes: [
      ligar('m1', '“Ela”', ['a1'], 'Anáfora: o apoio já foi dito. “Ela” concorda com “A Comissão” (feminino singular), e não com “o relatório”.', { erros: { a2: '“Ela” é feminino e “o relatório” é masculino: o teste de concordância afasta esse candidato.', a3: 'O trecho depois dos dois-pontos é o que a Comissão fará, e não quem fará.', fora: 'O apoio está na folha: “A Comissão” foi citada na frase anterior.' } }),
      ligar('m2', '“o seguinte”', ['a3'], 'Catáfora: “o seguinte” anuncia o que vem depois dos dois-pontos. O fio avança, não retoma.', { erros: { a1: '“O seguinte” não retoma o que já foi dito. Essa é a pegadinha da catáfora dada como anáfora.', a2: '“O seguinte” não retoma “o relatório”: o conteúdo dele vem depois dos dois-pontos.', fora: 'O conteúdo de “o seguinte” está na folha, logo depois dos dois-pontos.' } }),
      ligar('m3', '“Esta Secretaria”', [FORA], 'Exófora: nenhuma secretaria foi citada. É a de quem escreve o ofício, como “Este Departamento solicita” (MRPR, 11.10.1).', { erros: { a1: '“A Comissão” é outro órgão. A secretaria é a de quem escreve, e o apoio está na situação de comunicação.' }, erroGeral: 'Nenhum trecho da folha nomeia uma secretaria: o apoio está na situação de quem escreve.' }),
      forma('s1', 'Demonstrativo do encaixe', 'esse', [
        { value: 'esse', label: 'Esse', why: 'Esse(a) retoma o que já foi mencionado: o relatório recebido (MRPR, 11.10.3).' },
        { value: 'este', label: 'Este', why: 'No MRPR, este(a) anuncia o que virá ou designa o próprio documento em que se escreve. O leitor entenderia que o ofício tem dez páginas, e não o relatório.' },
      ]),
    ],
  },
  variantes: [{
    caso: 'Trecho de um memorando. Ligue cada forma ao seu apoio e complete o encaixe pela regra do MRPR (11.10.3) para este e esse.',
    fora: true,
    texto: '<m1|Este Gabinete> informa <m2|isto>: {a1|a sessão foi adiada}. {a2|O Presidente} assinou {a3|a portaria} ontem; <m3|ele> a publicará amanhã. [s1] portaria fixa a nova data.',
    decisoes: [
      ligar('m1', '“Este Gabinete”', [FORA], 'Exófora: é o gabinete de quem escreve. O apoio está na situação de comunicação, fora do texto.', { erroGeral: 'Nenhum trecho da folha nomeia um gabinete: o apoio está na situação de quem escreve.' }),
      ligar('m2', '“isto”', ['a1'], 'Catáfora: “isto” anuncia o que vem depois dos dois-pontos.', { erros: { fora: 'O conteúdo de “isto” está na folha, logo depois dos dois-pontos.' } }),
      ligar('m3', '“ele”', ['a2'], 'Anáfora: “ele” concorda com “O Presidente” (masculino singular), e não com “a portaria”.', { erros: { a3: '“Ele” é masculino e “a portaria” é feminino: o teste de concordância afasta esse candidato.' } }),
      forma('s1', 'Demonstrativo do encaixe', 'essa', [
        { value: 'esta', label: 'Esta', why: 'No MRPR, este(a) anuncia o que virá ou designa o próprio documento. O leitor entenderia que o memorando é a portaria.' },
        { value: 'essa', label: 'Essa', why: 'Esse(a) retoma o que já foi mencionado: a portaria assinada (MRPR, 11.10.3).' },
      ]),
    ],
  }],
};

const r2 = {
  nodeId: 'r2', title: 'Antecedente e retomadas não literais', etiqueta: 'o mais próximo nem sempre é o apoio',
  nos: ['r2.1.1', 'r2.1.2', 'r2.1.3', 'r2.2', 'r2.3.2', 'r2.4.1'],
  cartoes: ['lg-3-4-c16', 'lg-3-4-c17', 'lg-3-4-c19', 'lg-3-4-c21', 'lg-3-4-c25', 'lg-3-4-c27'],
  exemplo: {
    caso: 'Trecho do Texto 3.4-A da apostila (Etapa 11). Três formas pedem apoio; aplique concordância, substituição e sentido.',
    texto: '{a1|Um requerimento} chegou à Mesa na manhã de terça-feira. <m1|O documento> pedia urgência para {a2|um projeto} que tramitava havia dois anos. O Presidente leu<m2|-o> em voz alta e {a3|submeteu-o ao Plenário}. <m3|A votação> foi rápida.',
    decisoes: marcas('m1', 'm2', 'm3'),
    passos: [
      { titulo: 'Termo mais geral', acao: 'Procure o apoio de “O documento”.', estado: { ativa: 'm1', respostas: { m1: ['a1'] } }, efeito: 'O fio volta para “Um requerimento”.', porque: 'É o mesmo ser, retomado por palavra de sentido mais amplo. O artigo passa de um para o.' },
      { titulo: 'Não é o mais próximo', acao: 'Procure o apoio do pronome “-o” de “leu-o”.', estado: { ativa: 'm2', respostas: { m1: ['a1'], m2: ['a1'] } }, efeito: 'O fio salta “um projeto”, que é o masculino singular mais próximo, e chega a “Um requerimento”.', porque: 'Os dois candidatos concordam, e o sentido decide: o Presidente lê e submete ao Plenário o requerimento de urgência.' },
      { titulo: 'Anáfora indireta', acao: 'Procure o apoio de “A votação”.', estado: { ativa: 'm3', respostas: { m1: ['a1'], m2: ['a1'], m3: ['a3'] } }, efeito: 'O fio chega a “submeteu-o ao Plenário”. Nenhuma votação tinha sido mencionada.', porque: 'O artigo definido apresenta como conhecido um referente novo, ancorado por associação: o que se submete ao Plenário é votado.' },
    ],
    resumo: 'O apoio se confirma por concordância, substituição e sentido. Pode ser um nome distante, uma oração inteira ou uma âncora que apenas se associa à forma.',
  },
  treino: {
    caso: 'Trecho de uma notícia. Ligue cada forma ao trecho que a sustenta. Uma forma pode se apoiar em um nome, em uma oração inteira ou em uma âncora.',
    texto: '{a1|A comissão} ouviu {a2|o ministro} em {a3|uma audiência pública}. {a4|Ele chegou com duas horas de atraso}. <m1|Esse fato> irritou {a5|os deputados}. <m2|A plateia> aplaudiu quando a presidente <m3|o> advertiu.',
    decisoes: [
      ligar('m1', '“Esse fato”', ['a4'], 'Encapsulamento: “esse fato” resume a oração inteira (o atraso do ministro). O antecedente é um trecho, e não um nome.', { erros: { a2: '“Esse fato” não retoma um nome: o que irritou os deputados foi o atraso, dito na oração inteira.', a3: 'A audiência não é o fato que irritou. A expressão resume a oração sobre o atraso.' } }),
      ligar('m2', '“A plateia”', ['a3'], 'Anáfora indireta: nenhuma plateia foi mencionada. O artigo definido a apresenta como conhecida porque audiência pública tem plateia.', { erros: { a5: '“A plateia” é singular e designa outro grupo. Ela não retoma “os deputados”: ancora em “uma audiência pública”.', a1: 'A comissão ouve o ministro. A plateia é um referente novo, ancorado na audiência pública.' } }),
      ligar('m3', '“o” (o advertiu)', ['a2'], '“O” é masculino singular. A concordância afasta a comissão, a audiência e os deputados; o sentido afasta “esse fato”: adverte-se o ministro.', { erros: { a5: '“O” é singular e “os deputados” é plural: a concordância afasta esse candidato.', a4: 'O pronome “o” retoma quem foi advertido, e não a oração sobre o atraso.', a1: '“O” é masculino e “a comissão” é feminino: a concordância afasta esse candidato.' } }),
    ],
  },
  variantes: [{
    caso: 'Trecho de um relato de serviço. Ligue cada forma ao trecho que a sustenta. Uma forma pode se apoiar em um nome, em uma oração inteira ou em uma âncora.',
    texto: '{a1|O servidor} levou {a2|a emenda} ao {a3|protocolo}. {a4|O sistema caiu duas vezes}. <m1|Tal problema> atrasou o registro. <m2|O atendente> carimbou<m3|-a> à mão.',
    decisoes: [
      ligar('m1', '“Tal problema”', ['a4'], 'Encapsulamento: “tal problema” resume a oração inteira (a queda do sistema).', { erros: { a3: 'O problema não é o protocolo, e sim o que aconteceu: a queda do sistema, dita na oração inteira.' } }),
      ligar('m2', '“O atendente”', ['a3'], 'Anáfora indireta: nenhum atendente foi mencionado. O artigo definido o apresenta como conhecido porque o protocolo tem atendente.', { erros: { a1: 'O servidor levou a emenda. Quem carimba é outro ser, ancorado em “protocolo”.' } }),
      ligar('m3', '“-a” (carimbou-a)', ['a2'], '“-a” é feminino singular: só “a emenda” concorda. O nome mais próximo (“o registro”) é masculino.', { erroGeral: '“-a” é feminino singular. Entre os candidatos, só “a emenda” concorda.' }),
    ],
  }],
};

const r3 = {
  nodeId: 'r3', title: 'Substituição: um item no lugar de outro', etiqueta: 'uma forma no lugar de outra ou de uma oração',
  nos: ['r3.1.1', 'r3.1.2', 'r3.1.3'],
  cartoes: ['lg-3-4-c34', 'lg-3-4-c35', 'lg-3-4-c36', 'lg-3-4-c37'],
  exemplo: {
    caso: 'Os três exemplos de substituição do MRPR (3.4), em sequência. Veja o que cada forma substitui.',
    texto: '{a1|O Presidente} assinou o acordo. <m1|O Chefe do Poder Executivo federal> propôs reduzir as alíquotas. {a2|O ofício} está pronto. <m2|O documento> trata da exoneração do servidor. Os governadores {a3|decidiram acatar} {a4|a decisão}. Em seguida, os prefeitos <m3|fizeram o mesmo>.',
    decisoes: marcas('m1', 'm2', 'm3'),
    passos: [
      { titulo: 'Expressão equivalente', acao: 'Veja o que “O Chefe do Poder Executivo federal” substitui.', estado: { ativa: 'm1', respostas: { m1: ['a1'] } }, efeito: 'O fio volta para “O Presidente”.', porque: 'Outra expressão designa o mesmo ser por outro atributo: a função que ele exerce.' },
      { titulo: 'Hiperônimo', acao: 'Veja o que “O documento” substitui.', estado: { ativa: 'm2', respostas: { m1: ['a1'], m2: ['a2'] } }, efeito: 'O fio volta para “O ofício”.', porque: 'Termo mais geral: todo ofício é documento, mas nem todo documento é ofício.' },
      { titulo: 'Forma vicária', acao: 'Veja o que “fizeram o mesmo” substitui.', estado: { ativa: 'm3', respostas: { m1: ['a1'], m2: ['a2'], m3: ['a3', 'a4'] } }, efeito: 'Dois fios: um para o verbo e outro para o complemento. A forma equivale a “decidiram acatar a decisão”.', porque: 'O verbo geral com pronome ocupa o lugar do predicado inteiro, e não de um substantivo isolado: é o “no lugar de uma oração” da definição.' },
    ],
    resumo: 'Substituir é pôr uma forma no lugar de outra: expressão equivalente, termo mais geral ou forma vicária, que vale pelo predicado inteiro.',
  },
  treino: {
    caso: 'Trecho de uma notícia. Ligue cada forma a tudo o que ela substitui. Uma forma pode ocupar o lugar de mais de um trecho.',
    texto: '{a1|A Mesa Diretora} {a2|arquivou} {a3|o requerimento}. <m1|O órgão> avisou os líderes. <m2|O pedido> tinha chegado na véspera. {a4|O Senado} recebeu texto igual e <m3|fez o mesmo>.',
    decisoes: [
      ligar('m1', '“O órgão”', ['a1'], 'Termo mais geral: a Mesa Diretora é um órgão. Quem arquiva e avisa os líderes é ela.', { erros: { a4: 'O Senado só aparece depois, e a forma retoma quem acabou de arquivar: a Mesa Diretora.', a3: 'Um requerimento não é um órgão e não avisa os líderes.' } }),
      ligar('m2', '“O pedido”', ['a3'], 'Outra palavra para o mesmo ser: o requerimento é o pedido que tinha chegado na véspera.', { erroGeral: 'O que chega na véspera e é arquivado é o requerimento, retomado por outra palavra.' }),
      ligar('m3', '“fez o mesmo”', ['a2', 'a3'], 'Forma vicária: ocupa o lugar do predicado inteiro, “arquivou o requerimento”.', { erros: { a3: 'Faltou o verbo. “Fez o mesmo” não retoma só o substantivo: substitui o predicado inteiro, “arquivou o requerimento”.', a2: 'Faltou o complemento. A forma vale pelo predicado inteiro: “arquivou o requerimento”.', 'a1+a2+a3': 'O sujeito fica de fora: quem “fez o mesmo” é o Senado. A forma substitui só o predicado.' } }),
    ],
  },
  variantes: [{
    caso: 'Trecho de uma notícia. Ligue cada forma a tudo o que ela substitui. Uma forma pode ocupar o lugar de mais de um trecho.',
    texto: '{a1|O Tribunal de Contas} {a2|rejeitou} {a3|o balanço} da prefeitura. <m1|A Corte> publicou a decisão ontem. <m2|O documento> tinha erros de soma. {a4|A câmara municipal} examinou cópia idêntica e <m3|fez o mesmo>.',
    decisoes: [
      ligar('m1', '“A Corte”', ['a1'], 'Expressão equivalente: designa o mesmo ser, o Tribunal de Contas, por outro nome.', { erros: { a4: 'A câmara municipal só aparece depois. Quem publica a decisão é quem a tomou: o Tribunal.' } }),
      ligar('m2', '“O documento”', ['a3'], 'Termo mais geral: o balanço é um documento, e é ele que tinha erros de soma.', { erroGeral: 'O que tem erros de soma é o balanço, retomado por palavra de sentido mais amplo.' }),
      ligar('m3', '“fez o mesmo”', ['a2', 'a3'], 'Forma vicária: ocupa o lugar do predicado inteiro, “rejeitou o balanço”.', { erros: { a3: 'Faltou o verbo. A forma substitui o predicado inteiro: “rejeitou o balanço”.', a2: 'Faltou o complemento. A forma vale pelo predicado inteiro: “rejeitou o balanço”.' } }),
    ],
  }],
};

const r4 = {
  nodeId: 'r4', title: 'Elipse: omissão recuperável', etiqueta: 'nada no lugar: fica uma lacuna que o contexto preenche',
  nos: ['r4.1', 'r4.2.1', 'r4.2.2', 'r4.2.3', 'r4.3'],
  cartoes: ['lg-3-4-c47', 'lg-3-4-c49', 'lg-3-4-c50', 'lg-3-4-c51', 'lg-3-4-c53'],
  exemplo: {
    caso: 'O exemplo de elipse do MRPR (3.4). Cada colchete numerado é uma lacuna; veja de onde vem o termo que a preenche.',
    texto: '{a1|O decreto} {a2|regulamenta} os {a3|casos} gerais; a portaria,<m1|> os <m2|> particulares.',
    decisoes: marcas('m1', 'm2'),
    passos: [
      { titulo: 'Verbo omitido', acao: 'Preencha a lacuna 1, depois da vírgula.', estado: { ativa: 'm1', respostas: { m1: ['a2'] } }, efeito: 'O fio traz “regulamenta” da primeira oração.', porque: 'A vírgula depois de “a portaria” marca o lugar do verbo omitido. Ela não separa sujeito e complemento por engano.' },
      { titulo: 'Substantivo omitido', acao: 'Preencha a lacuna 2, depois do artigo “os”.', estado: { ativa: 'm2', respostas: { m1: ['a2'], m2: ['a3'] } }, efeito: 'O fio traz “casos”. A frase completa é “a portaria regulamenta os casos particulares”.', porque: 'Do substantivo omitido ficam o artigo e o adjetivo. São dois termos omitidos; a vírgula marca só o verbo.' },
    ],
    resumo: 'Na elipse nada é posto no lugar do termo. A lacuna se preenche pelo contexto: sujeito, verbo (com vírgula) ou substantivo.',
  },
  treino: {
    caso: 'Trecho de uma ata. Cada colchete numerado é uma lacuna. Ligue cada uma ao termo que a preenche.',
    texto: '{a1|A relatora} {a2|leu} {a3|o parecer} da {a4|comissão} e <m1|> pediu prazo. {a5|O Plenário} {a6|votou} as {a7|emendas} aditivas; a comissão,<m2|> as <m3|> supressivas.',
    decisoes: [
      ligar('m1', 'Lacuna 1 (antes de “pediu prazo”)', ['a1'], 'Sujeito omitido: recupera-se pelo sujeito da oração anterior e pela desinência do verbo. Quem pediu prazo foi a relatora.', { erros: { a4: 'A leitura preferida do sujeito omitido é o sujeito da oração anterior, “A relatora”. Para dizer que foi a comissão, o sujeito teria de aparecer.', a2: 'O verbo “pediu” está expresso. O que falta antes dele é o sujeito.', a3: 'O parecer foi lido, não pede prazo. O que falta é o sujeito de “pediu”.' } }),
      ligar('m2', 'Lacuna 2 (depois da vírgula)', ['a6'], 'Verbo omitido: a vírgula depois de “a comissão” marca o lugar de “votou”.', { erros: { a2: 'O verbo vem da oração anterior do mesmo período: “O Plenário votou”. “Leu” está em outro período.', a7: 'A vírgula marca o verbo omitido. O substantivo “emendas” preenche a lacuna 3, depois do artigo.' } }),
      ligar('m3', 'Lacuna 3 (depois de “as”)', ['a7'], 'Substantivo omitido: ficam o artigo “as” e o adjetivo “supressivas”. Falta “emendas”.', { erros: { a6: 'O verbo preenche a lacuna 2, marcada pela vírgula. Depois do artigo “as” falta um substantivo.' }, erroGeral: 'Depois do artigo “as” e antes de “supressivas” falta um substantivo feminino plural: “emendas”.' }),
    ],
  },
  variantes: [{
    caso: 'Trecho de uma notícia. Cada colchete numerado é uma lacuna. Ligue cada uma ao termo que a preenche.',
    texto: '{a1|O Senado} {a2|aprovou} dois {a3|projetos} de lei; a Câmara,<m1|> três <m2|>. {a4|Os líderes} {a5|elogiaram} {a6|o acordo} e <m3|> marcaram nova reunião.',
    decisoes: [
      ligar('m1', 'Lacuna 1 (depois da vírgula)', ['a2'], 'Verbo omitido: a vírgula depois de “a Câmara” marca o lugar de “aprovou”.', { erros: { a3: 'A vírgula marca o verbo omitido. O substantivo preenche a lacuna 2, depois do numeral.' } }),
      ligar('m2', 'Lacuna 2 (depois de “três”)', ['a3'], 'Substantivo omitido: fica o numeral “três”. Falta “projetos”.', { erroGeral: 'Depois do numeral “três” falta o substantivo já dito: “projetos”.' }),
      ligar('m3', 'Lacuna 3 (antes de “marcaram”)', ['a4'], 'Sujeito omitido: recupera-se pelo sujeito da oração anterior e pela desinência do verbo, no plural. Quem marcou foram os líderes.', { erros: { a6: '“Marcaram” está no plural e “o acordo” é singular. O sujeito omitido é o da oração anterior.', a1: 'O Senado está em outro período e é singular. “Marcaram” pede o sujeito da oração anterior.' } }),
    ],
  }],
};

const r5 = {
  nodeId: 'r5', title: 'Repetição: retomada pela mesma palavra', etiqueta: 'quando repetir é a escolha certa',
  nos: ['r5.2.1', 'r5.3.1', 'r5.3.2'],
  cartoes: ['lg-3-4-c60', 'lg-3-4-c61', 'lg-3-4-c66', 'lg-3-4-c68'],
  exemplo: {
    caso: 'Dois trechos: um de lei e um de relato. Em cada encaixe, troque a forma de retomada e veja o que o leitor entende.',
    texto: 'Art. 1º O servidor em estágio probatório será avaliado a cada semestre. Art. 2º [s1] aprovado na avaliação adquire estabilidade. Relato: O Presidente recebeu o relator. [s2] pediu prazo.',
    decisoes: marcas('s1', 's2'),
    passos: [
      { titulo: 'Sinônimo na lei', acao: 'Ponha “O funcionário” no encaixe 1.', estado: { ativa: 's1', respostas: { s1: 'O funcionário' } }, efeito: 'O art. 2º parece tratar de outra categoria, diferente do servidor do art. 1º.', porque: 'Na lei, palavra diferente sugere coisa diferente. A LC nº 95/1998 (art. 11, II, b) veda a sinonímia com propósito meramente estilístico.' },
      { titulo: 'Mesma palavra', acao: 'Troque por “O servidor”.', estado: { ativa: 's1', respostas: { s1: 'O servidor' } }, efeito: 'Os dois artigos tratam do mesmo ser, sem dúvida.', porque: 'A ideia repetida no texto normativo se expressa pelas mesmas palavras: repetir garante precisão.' },
      { titulo: 'Pronome ambíguo', acao: 'Ponha “O relator” no encaixe 2, no lugar de “Ele”.', estado: { ativa: 's2', respostas: { s1: 'O servidor', s2: 'O relator' } }, efeito: 'Fica dito quem pediu prazo. Com “Ele”, poderia ser o Presidente ou o relator.', porque: 'Quando o pronome teria dois antecedentes possíveis, repetir o nome garante clareza.' },
    ],
    resumo: 'Repetir não é sempre vício: na lei é regra (mesmas palavras), e fora dela desfaz a dúvida que o pronome criaria.',
  },
  treino: {
    caso: 'Minuta de resolução e relato de reunião. Escolha a forma de cada encaixe. No relato, quem reclamou foi o assessor, e a comissão ainda não tinha sido citada.',
    texto: 'Art. 3º O assessor registra a presença dos membros. Art. 4º [s1] que omitir o registro responde pela falta. Relato: O diretor chamou o assessor. [s2] reclamou do prazo. [s3] examinará o caso; a CCJC tem dez sessões para isso.',
    decisoes: [
      forma('s1', 'Encaixe 1 (art. 4º)', 'assessor', [
        { value: 'auxiliar', label: 'O auxiliar', why: 'Na lei, palavra diferente sugere outra categoria: o leitor não sabe se o auxiliar é o assessor do art. 3º. A LC nº 95/1998 (art. 11, II, b) veda a sinonímia meramente estilística.' },
        { value: 'assessor', label: 'O assessor', why: 'Mesmas palavras para a mesma ideia: é a regra do texto normativo (LC nº 95/1998, art. 11, II, b).' },
        { value: 'servidor', label: 'O servidor', why: 'O termo mais geral amplia o alcance: a regra passaria a valer para qualquer servidor, e não só para o assessor do art. 3º.' },
      ]),
      forma('s2', 'Encaixe 2 (relato)', 'assessor', [
        { value: 'ele', label: 'Ele', why: '“Ele” tem dois antecedentes possíveis, o diretor e o assessor: a frase fica ambígua e não diz quem reclamou.' },
        { value: 'assessor', label: 'O assessor', why: 'Repetir o nome garante clareza quando o pronome seria ambíguo.' },
      ]),
      forma('s3', 'Encaixe 3 (primeira menção da comissão)', 'extenso', [
        { value: 'sigla', label: 'A CCJC', why: 'A sigla só funciona se o leitor já viu o nome completo. Na primeira menção, ela não se explica.' },
        { value: 'extenso', label: 'A Comissão de Constituição e Justiça e de Cidadania (CCJC)', why: 'Primeiro o nome por extenso com a sigla entre parênteses; depois, só a sigla (LC nº 95/1998, art. 11, II, e).' },
      ]),
    ],
  },
  variantes: [{
    caso: 'Minuta de regimento e relato de reunião. Escolha a forma de cada encaixe. No relato, quem pediu mais dados foi a relatora, e o tribunal ainda não tinha sido citado.',
    texto: 'Art. 7º O requerimento será lido em sessão. Art. 8º [s1] rejeitado não pode ser reapresentado no mesmo ano. Relato: A relatora ouviu a ministra. [s2] pediu mais dados. [s3] publicará o parecer; o TCU tem trinta dias para isso.',
    decisoes: [
      forma('s1', 'Encaixe 1 (art. 8º)', 'requerimento', [
        { value: 'requerimento', label: 'O requerimento', why: 'Mesmas palavras para a mesma ideia: é a regra do texto normativo (LC nº 95/1998, art. 11, II, b).' },
        { value: 'pedido', label: 'O pedido', why: 'Na lei, palavra diferente sugere coisa diferente: o leitor não sabe se o pedido é o requerimento do art. 7º.' },
        { value: 'proposta', label: 'A proposta', why: 'No processo legislativo, “proposta” é nome técnico de outras proposições. A troca muda o alcance do artigo.' },
      ]),
      forma('s2', 'Encaixe 2 (relato)', 'relatora', [
        { value: 'relatora', label: 'A relatora', why: 'Repetir o nome garante clareza quando o pronome seria ambíguo.' },
        { value: 'ela', label: 'Ela', why: '“Ela” tem dois antecedentes possíveis, a relatora e a ministra: a frase não diz quem pediu.' },
      ]),
      forma('s3', 'Encaixe 3 (primeira menção do tribunal)', 'extenso', [
        { value: 'extenso', label: 'O Tribunal de Contas da União (TCU)', why: 'Primeiro o nome por extenso com a sigla entre parênteses; depois, só a sigla (LC nº 95/1998, art. 11, II, e).' },
        { value: 'sigla', label: 'O TCU', why: 'A sigla só funciona se o leitor já viu o nome completo. Na primeira menção, ela não se explica.' },
      ]),
    ],
  }],
};

const r6 = {
  nodeId: 'r6', title: 'Cadeia referencial e ambiguidade', etiqueta: 'cada elo volta ao seu referente; a forma certa aponta um só',
  nos: ['r6.1', 'r6.2.1', 'r6.2.3', 'r6.2.4'],
  cartoes: ['lg-3-4-c71', 'lg-3-4-c72', 'lg-3-4-c75', 'lg-3-4-c79', 'lg-3-4-c80'],
  exemplo: {
    caso: 'A cadeia referencial da apostila (um projeto → o projeto → ele → o texto → [ ] → …), montada em frases, e a frase ambígua do MRPR (11.6).',
    texto: 'A Câmara recebeu {a1|um projeto}. <m1|O projeto> tramitou com urgência; <m2|ele> recebeu emendas. <m3|O texto> foi a voto e <m4|> foi aprovado. O Ministro comunicou a seu secretariado a exoneração [s1].',
    decisoes: marcas('m1', 'm2', 'm3', 'm4', 's1'),
    passos: [
      { titulo: 'Repetição e referência', acao: 'Ligue “O projeto” e “ele” ao referente.', estado: { ativa: 'm2', respostas: { m1: ['a1'], m2: ['a1'] } }, efeito: 'Dois fios voltam a “um projeto”: a mesma palavra e o pronome.', porque: 'A cadeia mantém o mesmo referente por meios diferentes: primeiro a repetição, depois a referência.' },
      { titulo: 'Substituição e elipse', acao: 'Ligue “O texto” e a lacuna 4 ao referente.', estado: { ativa: 'm4', respostas: { m1: ['a1'], m2: ['a1'], m3: ['a1'], m4: ['a1'] } }, efeito: 'Os quatro elos chegam ao mesmo ponto. A lacuna é o sujeito omitido de “foi aprovado”.', porque: 'Outra palavra (substituição) e nenhuma palavra (elipse) também seguram o referente.' },
      { titulo: 'Ambiguidade desfeita', acao: 'Na frase do Ministro, ponha “deste” no encaixe.', estado: { ativa: 's1', respostas: { m1: ['a1'], m2: ['a1'], m3: ['a1'], m4: ['a1'], s1: 'deste' } }, efeito: 'Quem seria exonerado é o secretariado, o último citado.', porque: 'Com “que ele seria exonerado”, o pronome teria dois antecedentes na terceira pessoa. O MRPR (11.6) troca a forma vaga por uma que aponta um só.' },
    ],
    resumo: 'Monte a cadeia elo por elo. Se uma forma puder apontar para dois referentes, troque-a por outra que aponte um só.',
  },
  treino: {
    caso: 'Trecho de uma notícia com dois referentes. Ligue cada elo ao referente da sua cadeia e escolha o relativo do encaixe. Na última frase, as emendas constavam do relatório.',
    texto: '{a1|Uma deputada} apresentou {a2|um requerimento} à Mesa. <m1|O pedido> tratava de verbas. <m2|A parlamentar> defendeu<m3|-o> na tribuna. Depois, arquivaram o relatório da comissão [s1] constavam as emendas.',
    decisoes: [
      ligar('m1', '“O pedido”', ['a2'], 'Substituição: outra palavra para o requerimento. É o elo seguinte da cadeia do documento.', { erroGeral: 'O que trata de verbas é o requerimento, retomado por outra palavra.' }),
      ligar('m2', '“A parlamentar”', ['a1'], 'Substituição por termo mais geral: a deputada é parlamentar. É o elo da cadeia da pessoa.', { erroGeral: 'Quem defende na tribuna é a deputada, retomada por termo mais geral.' }),
      ligar('m3', '“-o” (defendeu-o)', ['a2'], 'Referência: “-o” é masculino singular e retoma o requerimento, que está duas frases atrás.', { erros: { a1: '“-o” é masculino e “uma deputada” é feminino: a concordância afasta esse candidato.' } }),
      forma('s1', 'Relativo do encaixe', 'noqual', [
        { value: 'emque', label: 'em que', why: '“Em que” não marca gênero: o leitor não sabe se as emendas constavam do relatório ou da comissão.' },
        { value: 'naqual', label: 'na qual', why: '“Na qual” é feminino e aponta “a comissão”. O caso diz que as emendas constavam do relatório.' },
        { value: 'noqual', label: 'no qual', why: '“No qual” é masculino e aponta um só antecedente: “o relatório” (MRPR, 11.6, pronome relativo).' },
      ]),
    ],
  },
  variantes: [{
    caso: 'Trecho de uma notícia com dois referentes. Ligue cada elo ao referente da sua cadeia e escolha a forma do encaixe. Na última frase, o indisciplinado era o estagiário.',
    texto: '{a1|Um senador} enviou {a2|uma carta} ao governo. <m1|O documento> pedia obras. <m2|O parlamentar> assinou<m3|-a> diante da imprensa. No gabinete, o chefe advertiu o estagiário [s1].',
    decisoes: [
      ligar('m1', '“O documento”', ['a2'], 'Substituição por termo mais geral: a carta é um documento. O gênero da palavra nova não precisa ser o da antiga.', { erros: { a1: 'Quem pede obras por escrito é a carta. “O documento” é termo mais geral para ela, e não para o senador.' } }),
      ligar('m2', '“O parlamentar”', ['a1'], 'Substituição por termo mais geral: o senador é parlamentar.', { erroGeral: 'Quem assina é o senador, retomado por termo mais geral.' }),
      ligar('m3', '“-a” (assinou-a)', ['a2'], 'Referência: “-a” é feminino singular e retoma a carta.', { erros: { a1: '“-a” é feminino e “um senador” é masculino: a concordância afasta esse candidato.' } }),
      forma('s1', 'Forma do encaixe', 'este', [
        { value: 'este', label: 'por ser este indisciplinado', why: 'O sujeito fica explícito: “este” aponta o último citado, o estagiário (MRPR, 11.6, oração reduzida).' },
        { value: 'reduzida', label: 'sendo indisciplinado', why: 'A oração reduzida não traz sujeito: o leitor não sabe se o indisciplinado é o chefe ou o estagiário.' },
      ]),
    ],
  }],
};

export const LG34_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze({ ...p, instrucao: INSTRUCAO_LIGAR })));

// Casos do treino na ordem das retomadas: o caso principal e depois as variantes.
export const casosDoTreino = practice => [practice.treino, ...(practice.variantes ?? [])];

// ---------- Validador: a prática só é recomendada se o kit revisado a sustenta ----------

export function recommendLg34Practice(activity, { indice = fonte } = {}) {
  const practice = activity?.revision?.anatomyPractice;
  if (!practice || activity.topicId !== LG34_TOPIC_ID || activity.subjectId !== 'lg') {
    return { status: 'review', reason: 'Prática visual não vinculada ao LG 3.4.' };
  }
  if (practice.nodeId !== activity.nodeId || indice.topico !== LG34_TOPIC_ID) {
    return { status: 'review', reason: 'Confira o Tópico no mapa revisado do LG 3.4.' };
  }
  const ramo = indice.ramos.find(item => item.id === practice.nodeId);
  if (!ramo) return { status: 'review', reason: 'Tópico ausente no mapa revisado do LG 3.4.' };
  const filhos = new Set();
  const coletar = item => (item.f || []).forEach(filho => { filhos.add(filho.id); coletar(filho); });
  coletar(ramo);
  const nosFora = (practice.nos ?? []).filter(id => !filhos.has(id));
  if (nosFora.length) return { status: 'review', reason: 'Nós fora do Tópico: ' + nosFora.join(', ') + '.' };
  const porId = new Map(indice.cartoes.map(cartao => [cartao.id, cartao]));
  const semCartao = practice.cartoes.filter(id => {
    const cartao = porId.get(id);
    return !cartao || (cartao.no !== practice.nodeId && !filhos.has(cartao.no)) || !LG34_SOURCES.some(origem => String(cartao.fonte).startsWith(origem));
  });
  if (semCartao.length) return { status: 'review', reason: 'Citações sem cartão correspondente no Tópico: ' + semCartao.join(', ') + '.' };
  const referencia = LG34_SOURCES[0] + ' · ' + ramo.t;
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: referencia,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual do kit LG 3.4 (relações coesivas). O mapa salvo não foi alterado.',
    orientation: { nucleus: indice.centro, topic: ramo.t },
  };
}

export function lg34Activities() {
  return LG34_PRACTICES.map(practice => ({
    subjectId: 'lg',
    topicId: LG34_TOPIC_ID,
    nodeId: practice.nodeId,
    modelId: 'revisao:' + LG34_TOPIC_ID + ':' + practice.nodeId,
    label: practice.title,
    revision: {
      kit: { titulo: 'LG 3.4 · Relações coesivas', materia: 'lg', topico: LG34_TOPIC_ID },
      lesson: { titulo: practice.title, referencia: LG34_SOURCES[0] + ' · ' + practice.title, explicacao: practice.exemplo.resumo },
      anatomyPractice: practice,
    },
    items: [],
  }));
}
