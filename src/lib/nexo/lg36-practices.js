// Práticas visuais NEXO do LG 3.6 (Compreensão interpretativa: propósito do autor, informações
// implícitas, distinção entre fato e opinião). Uma prática por Tópico direto do Núcleo (r1 a r6),
// com citações restritas aos cartões do próprio Tópico.
// Fonte: mapa e cartões revisados do kit KIT-ARR-LG-3.6 (Etapa 13 · Cap. 3.6). As cópias ficam em
// src/data/nexo/lg-3-6/, fora de src/data/kits/, porque o kit ainda aguarda aprovação: registrar o
// mapa, os cartões e os itens no app é a importação do kit, decisão do Lucas.
// Os exemplos resolvidos usam as frases da fonte; os casos do treino são inéditos (frases fictícias
// escritas para a prática), classificados pelos critérios dos cartões citados.
import lg36Mapa from '../../data/nexo/lg-3-6/mapa.json' with { type: 'json' };
import lg36Cartoes from '../../data/nexo/lg-3-6/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const LG36_TOPIC_ID = 'lg-3-6';
export const LG36_SOURCE_PREFIXES = Object.freeze(['Etapa 13 · Cap. 3.6']);
const KIT_TITULO = 'LG 3.6 · Compreensão interpretativa';

const d = (value, label, curto, desc) => ({ value, label, curto, desc });
const it = (id, label, expected, cartao, why, marca) => ({ id, label, expected, cartao, why, ...(marca && { marca }) });
const c = n => 'lg-3-6-c' + String(n).padStart(2, '0');
// Passo do exemplo: cada passo carimba mais um enunciado.
const passo = (titulo, acao, resposta, efeito, porque) => ({ titulo, acao, resposta, efeito, porque });

function pratica(p) {
  const usados = new Set([...(p.cartoesDoCaso ?? []), ...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  const { cartoesDoCaso: _caso, ...resto } = p;
  return Object.freeze({ ...resto, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Propósito do autor ----------
const PROPOSITOS = [
  d('informar', 'Informar', 'Informar', 'Relata: 3ª pessoa, verbos no indicativo, dados, datas e fontes.'),
  d('convencer', 'Convencer', 'Convencer', 'Toma posição: tese, léxico avaliativo e formas de dever.'),
  d('orientar', 'Orientar', 'Orientar', 'Diz como fazer: imperativo ou infinitivo, passos, recomendações.'),
  d('prescrever', 'Prescrever', 'Prescrever', 'Fixa a norma: presente ou futuro do presente, proibições e competências.'),
  d('solicitar', 'Solicitar', 'Solicitar', 'Pede algo: verbo de pedido e justificativa.'),
];
const r1 = pratica({
  nodeId: 'r1',
  title: 'Do literal ao interpretativo: propósito do autor',
  objetivo: 'Dizer para que cada texto foi escrito, pelas pistas da própria frase, sem se guiar pelo assunto.',
  exemplo: {
    caso: 'Três textos tratam do mesmo acontecimento, a aprovação de um relatório. O tema é igual; muda o que cada texto quer fazer.',
    modelo: {
      mecanica: 'associar',
      folha: { titulo: 'Mesmo acontecimento, três textos' },
      alvos: PROPOSITOS.slice(0, 3),
      itens: [
        it('aprovou', 'A comissão aprovou ontem o relatório por doze votos a três.', 'informar', c(4), 'Terceira pessoa, verbo no indicativo e dado conferível: o texto relata.', 'aprovou ontem'),
        it('passo', 'A aprovação do relatório é um passo importante, e o Plenário não deveria adiá-lo.', 'convencer', c(5), 'Léxico avaliativo (“passo importante”) e forma de dever (“não deveria”).', 'passo importante'),
        it('destaques', 'Os membros que desejarem apresentar destaques devem fazê-lo até as dezoito horas.', 'orientar', c(2), 'Diz ao leitor o que fazer e até quando; o propósito se enuncia com verbo no infinitivo (orientar).', 'devem fazê-lo'),
      ],
    },
    passos: [
      passo('Relato', 'Carimbe o enunciado A com Informar.', { aprovou: 'informar' },
        'O carimbo Informar aparece na margem de A e o grifo marca “aprovou ontem”.', 'Terceira pessoa, indicativo e placar da votação: o texto só relata.'),
      passo('Posição', 'Carimbe B com Convencer.', { aprovou: 'informar', passo: 'convencer' },
        'B recebe Convencer; o grifo marca “passo importante”.', 'A frase avalia a aprovação e diz o que o Plenário não deveria fazer.'),
      passo('Instrução', 'Carimbe C com Orientar.', { aprovou: 'informar', passo: 'convencer', destaques: 'orientar' },
        'C recebe Orientar; os três carimbos são diferentes para um tema só.', 'A frase indica a quem quer apresentar destaques o que fazer e o prazo.'),
    ],
    resumo: 'Propósito é verbo; tema é assunto. O mesmo acontecimento serve a informar, convencer ou orientar.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'A biblioteca de um órgão mudou o horário de atendimento, e cinco textos circularam sobre isso. O assunto é o mesmo. Ligue cada texto ao que ele pretende fazer junto ao leitor.',
    instrucao: 'Toque num texto e depois no propósito dele. Cada propósito serve a um só texto.',
    rotuloDestinos: 'Propósitos',
    folha: { titulo: 'Cinco textos sobre a biblioteca' },
    alvos: PROPOSITOS,
    itens: [
      it('portaria', 'A biblioteca passou a abrir às 9h, segundo portaria de sexta.', 'informar', [c(4), c(37)], 'Terceira pessoa, verbo no indicativo, horário e fonte: é relato.', 'segundo portaria'),
      it('retrocesso', 'Reduzir o horário é um retrocesso; a direção deve rever a medida.', 'convencer', c(5), 'Substantivo avaliativo (“retrocesso”) e forma de dever (“deve”): o texto defende uma posição.', 'retrocesso'),
      it('renovar', 'Para renovar, acesse o catálogo. Evite deixar para o último dia.', 'orientar', c(6), 'Imperativo (“acesse”, “evite”) e passo a seguir: marcas de quem instrui.', 'Evite'),
      it('vedada', 'É vedada a retirada de obras raras; compete à chefia autorizar.', 'prescrever', c(6), '“É vedada” e “compete”, no presente, fixam proibição e competência: é norma.', 'É vedada'),
      it('prorrogar', 'Solicito prorrogar meu empréstimo, pois a obra instrui um parecer.', 'solicitar', [c(6), c(3)], 'Verbo de pedido (“solicito”) seguido da justificativa, como no requerimento.', 'Solicito'),
    ],
  },
});

// ---------- Tópico 2 · Atos de fala ----------
const ATOS = [
  d('pedido', 'Pedido', 'Pedido', 'Quem fala quer que o ouvinte faça algo.'),
  d('afirmacao', 'Afirmação', 'Afirmação', 'Quem fala sustenta que algo é assim; a resposta já está dada.'),
  d('critica', 'Crítica', 'Crítica', 'Quem fala desaprova, ainda que as palavras pareçam elogiar.'),
];
const r2 = pratica({
  nodeId: 'r2',
  title: 'Atos de fala: forma × função',
  objetivo: 'Dizer que ato cada fala realiza, quando a forma da frase aponta para outro lado.',
  cartoesDoCaso: [c(9)],
  exemplo: {
    caso: 'Três falas de um debate. A forma de cada uma (declaração, pergunta, elogio) não coincide com o ato que ela realiza.',
    modelo: {
      mecanica: 'classificar',
      folha: { titulo: 'Forma da frase × ato realizado' },
      categorias: ATOS,
      itens: [
        it('tempo', 'O tempo de Vossa Excelência está esgotado.', 'pedido', c(10), 'É declarativa, mas pede que o orador conclua.', 'está esgotado'),
        it('ganha', 'Quem ganha com o adiamento?', 'afirmacao', c(10), 'Pergunta retórica: afirma que ninguém ganha.', 'Quem ganha'),
        it('brilhante', 'Brilhante ideia, marcar a votação para a véspera do feriado.', 'critica', c(10), 'Ironia: o elogio vale por crítica.', 'Brilhante ideia'),
      ],
    },
    passos: [
      passo('Declaração', 'Carimbe A com Pedido.', { tempo: 'pedido' },
        'A recebe Pedido, embora a frase só declare.', 'Dita pelo presidente ao orador, a declaração serve para pedir que ele conclua.'),
      passo('Pergunta', 'Carimbe B com Afirmação.', { tempo: 'pedido', ganha: 'afirmacao' },
        'B recebe Afirmação, apesar do ponto de interrogação.', 'A resposta já está dada: ninguém ganha com o adiamento.'),
      passo('Elogio', 'Carimbe C com Crítica.', { tempo: 'pedido', ganha: 'afirmacao', brilhante: 'critica' },
        'C recebe Crítica; nenhum carimbo repete a forma da frase.', 'Marcar votação para a véspera do feriado não é boa ideia: o elogio é irônico.'),
    ],
    resumo: 'No ato de fala indireto (Searle), um ato é realizado por meio de outro: leia a função, não a forma.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco falas foram anotadas numa reunião de comissão. Não se guie pela pontuação nem pelo tom aparente: carimbe cada fala com o ato que ela realiza ao ser dita.',
    folha: { titulo: 'Falas anotadas na reunião' },
    instrucao: 'Toque numa fala e depois no carimbo do ato que ela realiza.',
    rotuloDestinos: 'Carimbos',
    categorias: ATOS,
    itens: [
      it('janela', 'Com essa janela aberta, ninguém ouve o orador.', 'pedido', c(10), 'Declaração que vale por pedido: fechem a janela.'),
      it('repetir', 'A senhora poderia repetir o número do processo?', 'pedido', c(10), 'Pergunta que vale por pedido: não se quer saber se ela pode, quer-se que repita.'),
      it('prazo', 'Quem nunca perdeu um prazo?', 'afirmacao', c(10), 'Pergunta retórica: afirma que todos já perderam um prazo.'),
      it('eficiencia', 'Que eficiência: o relatório chegou cinco minutos antes da votação.', 'critica', c(10), 'Ironia: relatório entregue em cima da hora não é eficiência; o elogio vale por crítica.'),
      it('sozinho', 'Alguém aqui acredita que isso se resolve sozinho?', 'afirmacao', c(10), 'Pergunta retórica: afirma que ninguém acredita nisso.'),
    ],
  },
});

// ---------- Tópico 3 · Posto e pressuposto ----------
const CAMADAS = [
  d('posto', 'Posto', 'Posto', 'O que a frase afirma; muda quando a frase é negada.'),
  d('pressuposto', 'Pressuposto', 'Pressuposto', 'O que a frase dá como já sabido por causa de uma palavra; resiste à negação e à pergunta.'),
  d('subentendido', 'Subentendido', 'Subentendido', 'O que o ouvinte conclui pela situação; nenhuma palavra obriga.'),
];
const r3 = pratica({
  nodeId: 'r3',
  title: 'Posto e pressuposto (Ducrot)',
  objetivo: 'Separar o que a frase afirma, o que ela dá como sabido por uma palavra e o que só a situação sugere.',
  exemplo: {
    caso: 'Uma frase, três informações. Cada uma está numa camada diferente do sentido.',
    modelo: {
      mecanica: 'classificar',
      folha: { titulo: 'Frase em leitura', linhas: ['O relator deixou de comparecer às reuniões.'], marcas: ['deixou de'] },
      categorias: CAMADAS,
      itens: [
        it('agora', 'Ele não comparece agora.', 'posto', c(12), 'É o que a frase afirma.'),
        it('antes', 'Ele comparecia antes.', 'pressuposto', c(12), 'Acionado por “deixou de”: ninguém deixa de fazer o que nunca fez.'),
        it('interesse', 'Ele perdeu o interesse.', 'subentendido', c(12), 'Conclusão possível, que depende da situação.'),
      ],
    },
    passos: [
      passo('O afirmado', 'Carimbe A com Posto.', { agora: 'posto' },
        'A recebe Posto; na frase, o grifo marca “deixou de”.', 'É o que a frase diz com todas as letras.'),
      passo('A palavra', 'Carimbe B com Pressuposto.', { agora: 'posto', antes: 'pressuposto' },
        'B recebe Pressuposto, preso ao grifo “deixou de”.', 'A locução dá o comparecimento anterior como sabido; negue a frase e ele continua de pé.'),
      passo('A situação', 'Carimbe C com Subentendido.', { agora: 'posto', antes: 'pressuposto', interesse: 'subentendido' },
        'C recebe Subentendido; nenhuma palavra da frase o sustenta.', 'Quem conclui é o ouvinte, e quem falou pode dizer que não disse isso.'),
    ],
    resumo: 'Posto é o que digo; pressuposto, o que dou como sabido; subentendido, o que deixo você concluir.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Duas frases de um relatório de gestão estão na folha. Para cada informação listada, decida a camada do sentido em que ela está. Para o que vier de uma palavra, ache a palavra antes de carimbar.',
    folha: {
      titulo: 'Frases em leitura',
      linhas: ['1. O sistema de protocolo voltou a falhar.', '2. Até o autor da proposta pediu o adiamento.'],
      marcas: ['voltou a', 'Até'],
    },
    instrucao: 'Toque numa informação e depois no carimbo da camada.',
    rotuloDestinos: 'Carimbos',
    categorias: CAMADAS,
    itens: [
      it('falha', '(1) O sistema falha agora.', 'posto', c(12), 'É o que a frase 1 afirma.'),
      it('falhara', '(1) O sistema já tinha falhado antes.', 'pressuposto', [c(14), c(13)], 'Acionado por “voltou a”; em “não voltou a falhar” a falha anterior continua de pé.'),
      it('equipe', '(1) A equipe técnica é descuidada.', 'subentendido', c(12), 'Nenhuma palavra da frase 1 o aciona: é conclusão de quem lê, pela situação.'),
      it('pediu', '(2) O autor pediu o adiamento.', 'posto', c(12), 'É o que a frase 2 afirma.'),
      it('outros', '(2) Outros também pediram o adiamento.', 'pressuposto', c(17), 'Acionado por “até”: outros pediram, e o autor era o menos esperado.'),
      it('chance', '(2) A proposta será rejeitada.', 'subentendido', c(12), 'Nenhuma palavra da frase 2 o aciona; depende da situação e pode ser desfeito.'),
    ],
  },
});

// ---------- Tópico 4 · Subentendido e limite do implícito ----------
const LIMITES = [
  d('dito', 'Dito no texto', 'Dito', 'Está nas palavras do texto.'),
  d('autorizado', 'Implícito autorizado', 'Autorizado', 'Não está dito, mas há trecho e dado de contexto que levam à conclusão.'),
  d('extrapolacao', 'Extrapolação', 'Extrapolação', 'Conclusão que o leitor acrescenta; não há palavra nem trecho que a sustente.'),
];
const r4 = pratica({
  nodeId: 'r4',
  title: 'Subentendido, implicatura e limite do implícito',
  objetivo: 'Separar o que o texto diz, o que ele autoriza concluir e o que o leitor acrescenta por conta própria.',
  exemplo: {
    caso: 'Um diálogo de duas falas. A resposta não diz “não”, mas o ouvinte conclui que não.',
    modelo: {
      mecanica: 'classificar',
      folha: { titulo: 'Diálogo em leitura', linhas: ['— O parecer fica pronto hoje?', '— O relator viajou ontem.'], marcas: ['viajou ontem'] },
      categorias: LIMITES,
      itens: [
        it('viajou', 'O relator viajou ontem.', 'dito', c(20), 'É o que a resposta diz.'),
        it('naofica', 'O parecer não fica pronto hoje.', 'autorizado', c(20), 'Subentendido: o ouvinte supõe que a resposta tem relação com a pergunta.'),
        it('fuga', 'O relator viajou para escapar do prazo.', 'extrapolacao', c(22), 'Plausível no mundo, mas nenhum trecho do diálogo sustenta o motivo da viagem.'),
      ],
    },
    passos: [
      passo('As palavras', 'Carimbe A com Dito.', { viajou: 'dito' },
        'A recebe Dito; o grifo marca “viajou ontem” no diálogo.', 'A informação está na superfície da resposta.'),
      passo('A conclusão', 'Carimbe B com Autorizado.', { viajou: 'dito', naofica: 'autorizado' },
        'B recebe Autorizado.', 'Há endereço: a resposta e a pergunta a que ela responde. O texto não desfaz a conclusão adiante.'),
      passo('O excesso', 'Carimbe C com Extrapolação.', { viajou: 'dito', naofica: 'autorizado', fuga: 'extrapolacao' },
        'C recebe Extrapolação; não há grifo que a sustente.', 'O diálogo não dá o motivo da viagem: quem o afirma está imaginando.'),
    ],
    resumo: 'Todo implícito tem endereço no texto. Sem palavra nem trecho que o sustente, é extrapolação.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Um diálogo curto entre dois servidores está na folha. Para cada conclusão listada, decida se o texto a diz, se a autoriza ou se o leitor a inventou. Antes de carimbar, procure o trecho que a sustenta.',
    folha: {
      titulo: 'Diálogo em leitura',
      linhas: ['— A ata já foi assinada?', '— O presidente está de recesso até quinta.', '— E a minuta?', '— Alguns conselheiros leram.'],
      marcas: ['de recesso até quinta', 'Alguns'],
    },
    instrucao: 'Toque numa conclusão e depois no carimbo que lhe cabe.',
    rotuloDestinos: 'Carimbos',
    categorias: LIMITES,
    itens: [
      it('recesso', 'O presidente está de recesso até quinta.', 'dito', c(20), 'Está nas palavras da resposta; não é preciso inferir.'),
      it('ata', 'A ata não foi assinada.', 'autorizado', c(20), 'A resposta não diz “não”, mas responde à pergunta: quem assinaria está de recesso.'),
      it('recusa', 'O presidente não quer assinar a ata.', 'extrapolacao', c(22), 'O diálogo fala em recesso, não em recusa: nenhum trecho sustenta a intenção.'),
      it('nemtodos', 'Nem todos os conselheiros leram a minuta.', 'autorizado', c(21), 'Máxima da quantidade (Grice): quem diz “alguns” dá a entender “nem todos”.'),
      it('contra', 'Quem não leu a minuta é contra ela.', 'extrapolacao', c(22), 'O diálogo não fala da posição de ninguém sobre a minuta.'),
    ],
  },
});

// ---------- Tópico 5 · Fato × opinião ----------
const TIPOS = [
  d('factual', 'Factual', 'Factual', 'Afirmação que se confere; pode até ser falsa.'),
  d('opiniao', 'Opinião', 'Opinião', 'Juízo, avaliação ou previsão que se defende.'),
];
const r5 = pratica({
  nodeId: 'r5',
  title: 'Distinção entre fato e opinião',
  objetivo: 'Decidir o tipo de cada afirmação (a que se confere ou a que se defende), sem julgar se ela é verdadeira.',
  exemplo: {
    caso: 'Três frases sobre a mesma sessão. A pergunta de teste é: como eu poderia conferir isso?',
    modelo: {
      mecanica: 'comparar',
      folha: { titulo: 'Três frases sobre a mesma sessão' },
      lados: TIPOS,
      itens: [
        it('seis', 'A sessão durou seis horas.', 'factual', c(23), 'Confere-se na ata.', 'seis horas'),
        it('longa', 'A sessão foi longa demais.', 'opiniao', c(23), 'Não há o que consultar: depende do que cada um considera longo.', 'longa demais'),
        it('dez', 'A sessão durou dez horas (dita de uma sessão que durou seis).', 'factual', c(24), 'É do tipo que se verifica; verificada, revela-se falsa.', 'dez horas'),
      ],
    },
    passos: [
      passo('Conferir', 'Envie A para Factual.', { seis: 'factual' },
        'A recebe Factual; o grifo marca “seis horas”.', 'Basta consultar a ata para saber se é verdadeira.'),
      passo('Defender', 'Envie B para Opinião.', { seis: 'factual', longa: 'opiniao' },
        'B recebe Opinião; o grifo marca “longa demais”.', 'O advérbio avalia: alguém informado poderia pensar diferente.'),
      passo('Falsa, mas factual', 'Envie C para Factual.', { seis: 'factual', longa: 'opiniao', dez: 'factual' },
        'C recebe Factual, mesmo sendo falsa.', 'Na Etapa 13, “fato” designa o tipo de afirmação, não o resultado da verificação.'),
    ],
    resumo: 'Fato se confere; opinião se defende. Afirmação factual falsa continua factual (formulação da Etapa 13).',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Cinco frases de um boletim interno sobre a mudança de sede. Envie cada uma ao tipo de afirmação a que pertence. Não decida pela aparência: pergunte se a frase se confere e de quem é o juízo.',
    folha: { titulo: 'Boletim: mudança de sede' },
    lados: TIPOS,
    itens: [
      it('andares', 'O novo prédio tem doze andares.', 'factual', c(23), 'Confere-se contando os andares ou consultando a planta.', 'doze andares'),
      it('dias', 'A mudança levou dois dias (dita de uma mudança que levou cinco).', 'factual', c(24), 'É verificável; verificada, revela-se falsa, e continua factual.', 'dois dias'),
      it('auditorio', 'O novo auditório é inadequado.', 'opiniao', c(27), 'Não traz “acho”, mas o adjetivo avaliativo “inadequado” emite juízo.', 'inadequado'),
      it('diretora', 'A diretora afirmou que o cronograma é irrealista (o relato em si).', 'factual', c(29), 'O conteúdo é juízo da diretora; o relato de que ela afirmou se verifica.', 'afirmou que'),
      it('fracasso', 'A mudança será um fracasso.', 'opiniao', c(25), 'Previsão com substantivo avaliativo: não há como conferir agora.', 'será um fracasso'),
    ],
  },
});

// ---------- Tópico 6 · Câmara, redação oficial e Cebraspe ----------
const PARTES = [
  d('relatorio', 'Relatório', 'Relatório', 'Exposição circunstanciada da matéria em exame (RICD, art. 129, I).'),
  d('voto', 'Voto do Relator', 'Voto', 'Opinião sobre a conveniência da aprovação ou rejeição (RICD, art. 129, II).'),
];
const r6 = pratica({
  nodeId: 'r6',
  title: 'Câmara, redação oficial e cobrança Cebraspe',
  objetivo: 'Devolver cada trecho de um parecer à parte que expõe a matéria ou à parte que opina sobre ela.',
  exemplo: {
    caso: 'O Regimento Interno divide o parecer escrito de comissão em duas partes. Cada definição vai para a sua.',
    modelo: {
      mecanica: 'comparar',
      folha: { titulo: 'Parecer de comissão · RICD, art. 129' },
      lados: PARTES,
      itens: [
        it('exposicao', 'Exposição circunstanciada da matéria em exame.', 'relatorio', c(34), 'É o inciso I: a parte que expõe.', 'Exposição'),
        it('conveniencia', 'Opinião sobre a conveniência da aprovação ou rejeição.', 'voto', c(34), 'É o inciso II: a parte que opina, em termos objetivos.', 'Opinião'),
      ],
    },
    passos: [
      passo('Expor', 'Envie A para Relatório.', { exposicao: 'relatorio' },
        'A recebe Relatório; o grifo marca “Exposição”.', 'O relatório conta a matéria: é onde se procuram os fatos.'),
      passo('Opinar', 'Envie B para Voto.', { exposicao: 'relatorio', conveniencia: 'voto' },
        'B recebe Voto; o grifo marca “Opinião”.', 'O próprio Regimento usa a palavra opinião para o voto do Relator.'),
    ],
    resumo: 'Quem lê um parecer sabe onde procurar fato (relatório) e onde procurar opinião (voto do Relator).',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Um parecer fictício sobre um projeto de lei chegou em cinco tiras soltas. Devolva cada tira à parte do parecer em que ela deve constar.',
    folha: { titulo: 'Tiras de um parecer' },
    lados: PARTES,
    itens: [
      it('marco', 'O projeto foi apresentado em março e recebeu três emendas.', 'relatorio', c(34), 'Expõe a tramitação com dados conferíveis.'),
      it('oportuna', 'A medida é oportuna e merece prosperar.', 'voto', c(34), 'Juízo sobre a conveniência (“oportuna”, “merece”).'),
      it('unanimidade', 'A comissão de mérito aprovou a matéria por unanimidade.', 'relatorio', c(34), 'Relata o que ocorreu na tramitação; confere-se no registro da comissão.'),
      it('aprovacao', 'Pela aprovação, com a emenda nº 2.', 'voto', c(34), 'É a conclusão do Relator sobre aprovar ou rejeitar.'),
      it('desfigura', 'A emenda nº 3 desfigura a proposta e deve ser rejeitada.', 'voto', c(34), 'Avalia (“desfigura”) e recomenda (“deve ser rejeitada”): é opinião, ainda que fundamentada.'),
    ],
  },
});

export const LG36_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6]);

export const recommendLg36Practice = criarValidador({
  topicId: LG36_TOPIC_ID, subjectId: 'lg', mapa: lg36Mapa, cartoes: lg36Cartoes,
  prefixosFonte: LG36_SOURCE_PREFIXES, rotulo: 'LG 3.6',
});

export const lg36Activities = () => criarAtividades({
  practices: LG36_PRACTICES, topicId: LG36_TOPIC_ID, subjectId: 'lg', kitTitulo: KIT_TITULO,
});
