// Práticas visuais NEXO do LG 3.8 (Organização retórica: generalização, exemplificação, descrição,
// definição, especificação). Uma prática por Tópico direto do Núcleo (r1 a r5), no motor comum
// (kit-practice-engine.js). Fonte: mapa e cartões revisados do kit da Central, de que
// lg38-fonte.json guarda só o extrato estrutural (o kit segue em aprovação e não foi importado).
// Exemplos da exploração: frases da própria apostila (Etapa 15 · Cap. 3.8). Casos do treino:
// frases inéditas, criadas para a prática (origem: inédito Fable); não descrevem regra regimental.
import lg38Fonte from './lg38-fonte.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const LG38_TOPIC_ID = 'lg-3-8';
export const LG38_SOURCE_PREFIXES = Object.freeze(['Etapa 15 · Cap. 3.8', 'LC nº 95/1998', 'RICD', 'Manual da Câmara']);
export const LG38_KIT_ID = 'KIT-ARR-LG-3.8-organizacao-retorica-generalizacao-exemp-2026-12-03';
const KIT_TITULO = 'LG 3.8 · Organização retórica';
const INEDITO = 'Frases inéditas do treino, sem valor de regra regimental.';

// `curto`: nome que cabe na etiqueta da margem da folha.
const d = (value, label, curto, desc) => ({ value, label, curto, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const et = (id, label, cartao, why) => ({ id, label, cartao, why });
const c = n => 'lg-3-8-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  return Object.freeze({ ...p, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- r1 · Organização retórica e Teoria da Estrutura Retórica ----------
const PAPEIS = [
  d('nucleo', 'Núcleo', 'Núcleo', 'Unidade mais essencial para os objetivos do autor; retirada, o trecho vizinho fica sem apoio.'),
  d('satelite', 'Satélite', 'Satélite', 'Unidade que apoia ou complementa o núcleo; retirada, o núcleo continua de pé.'),
];
const r1 = pratica({
  nodeId: 'r1',
  title: 'Organização retórica e Teoria da Estrutura Retórica',
  objetivo: 'Decidir, em cada par de períodos, qual é o núcleo e qual é o satélite, lembrando que o papel depende do vizinho.',
  exemplo: {
    caso: 'Sequência da apostila: «Os documentos oficiais seguem padrões. Os expedientes de comunicação, por exemplo, têm partes fixas.»',
    modelo: {
      mecanica: 'comparar',
      lados: PAPEIS,
      itens: [
        it('padroes', 'Os documentos oficiais seguem padrões.', 'nucleo', c(3), 'É a afirmação mais essencial: a frase seguinte existe para ilustrá-la.'),
        it('expedientes', 'Os expedientes de comunicação, por exemplo, têm partes fixas.', 'satelite', [c(3), c(4)], 'O exemplo é satélite da afirmação que ilustra: acrescenta informação ao núcleo (elaboração).'),
      ],
    },
    passos: [
      { titulo: 'Folha', acao: 'Leia os dois períodos, ainda sem etiqueta.', resposta: {}, efeito: 'As duas linhas da folha estão com a etiqueta vazia.', porque: 'Organização retórica é o que cada parte faz em relação à outra; antes de comparar, nenhuma tem papel.' },
      { titulo: 'Núcleo', acao: 'Marque como núcleo a afirmação que o autor mais quer sustentar.', resposta: { padroes: 'nucleo' }, efeito: 'A etiqueta «Núcleo» sai da margem do período A.', porque: 'Sem ele, o período B ficaria ilustrando coisa nenhuma.' },
      { titulo: 'Satélite', acao: 'Marque como satélite o período que apoia o outro.', resposta: { padroes: 'nucleo', expedientes: 'satelite' }, efeito: 'A etiqueta «Satélite» sai da margem do período B.', porque: 'Teste da apostila: retire o satélite e o texto continua de pé, só perde o apoio.' },
    ],
    resumo: 'Núcleo é a unidade mais essencial; satélite é a que o apoia. O exemplo é satélite da afirmação que ilustra.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Parágrafo: (1) As notas passam por revisão. (2) A revisão, por exemplo, corrige nomes próprios. (3) Ela se faz em duas etapas: cotejo e leitura. (4) O cotejo confronta o texto com o áudio. Decida o papel do período entre « » diante do vizinho indicado. ' + INEDITO,
    lados: PAPEIS,
    instrucao: 'Envie cada período ao papel que ele cumpre no par indicado.',
    itens: [
      it('revisao', 'Período 1 diante do 2: «As notas passam por revisão.»', 'nucleo', c(3), 'É a afirmação que o período 2 ilustra; sem ela o exemplo não teria o que apoiar.'),
      it('nomes', 'Período 2 diante do 1: «A revisão, por exemplo, corrige nomes próprios.»', 'satelite', c(3), 'É o exemplo: satélite da afirmação que ilustra. Retirado, a afirmação continua de pé.'),
      it('etapas', 'Período 3 diante do 1: «Ela se faz em duas etapas: cotejo e leitura.»', 'satelite', c(4), 'Acrescenta informação ao período 1 (elaboração): diz em quantas e quais etapas a revisão se faz.'),
      it('etapasNucleo', 'Período 3 diante do 4: «Ela se faz em duas etapas: cotejo e leitura.»', 'nucleo', c(6), 'Diante do período que detalha uma das etapas, o mesmo período 3 passa a núcleo: o papel depende do vizinho.'),
      it('cotejo', 'Período 4 diante do 3: «O cotejo confronta o texto com o áudio.»', 'satelite', [c(4), c(6)], 'Detalha uma das duas etapas anunciadas; é satélite do período que as enumera.'),
    ],
  },
});

// ---------- r2 · Generalização × especificação ----------
const AMPLO_RESTRITO = [
  d('semressalva', 'Sem ressalva', 'Sem ressalva', 'Afirma algo sobre a classe inteira e não admite exceção (todo, sempre).'),
  d('comressalva', 'Com ressalva', 'Com ressalva', 'Afirma algo sobre a classe, mas admite exceções (em geral, ordinariamente, costuma).'),
  d('restringe', 'Restringe', 'Restringe', 'Reduz o alcance da afirmação a uma parte da classe (em particular).'),
  d('discrimina', 'Discrimina', 'Discrimina', 'Enumera os elementos que compõem o todo, em lista fechada (a saber, número anunciado).'),
];
const r2 = pratica({
  nodeId: 'r2',
  title: 'Generalização × especificação',
  objetivo: 'Distinguir a generalização sem ressalva da que admite exceção e a especificação que restringe da que discrimina.',
  exemplo: {
    caso: 'Três frases sobre documentos, expedientes e órgãos da Casa: a primeira adaptada da apostila, as outras duas dela.',
    modelo: {
      mecanica: 'classificar',
      categorias: AMPLO_RESTRITO.filter(x => x.value !== 'comressalva'),
      itens: [
        it('todos', 'Todo documento oficial deve ser assinado.', 'semressalva', [c(8), c(9)], '«Todo» é quantificador universal: a afirmação vale para a classe inteira, sem exceção.'),
        it('oficios', 'Os expedientes, em particular os ofícios, seguem padrão único.', 'restringe', c(13), '«Em particular» reduz o alcance: o padrão único passa a valer para os ofícios.'),
        it('tres', 'Três órgãos adotaram o sistema, a saber: a biblioteca, o arquivo e o museu.', 'discrimina', [c(13), c(14)], 'O número anunciado e «a saber» fecham a lista: diz quantos e quais.'),
      ],
    },
    passos: [
      { titulo: 'Classe inteira', acao: 'Etiquete a frase que fala de todos os documentos.', resposta: { todos: 'semressalva' }, efeito: 'A etiqueta «Sem ressalva» aparece no período A.', porque: 'Generalizar é afirmar algo sobre a classe inteira; «todo» não deixa exceção.' },
      { titulo: 'Restringir', acao: 'Etiquete a frase que estreita o alcance a uma parte.', resposta: { todos: 'semressalva', oficios: 'restringe' }, efeito: 'A etiqueta «Restringe» aparece no período B.', porque: 'Especificar é tornar preciso o amplo; aqui, reduzindo a afirmação aos ofícios.' },
      { titulo: 'Discriminar', acao: 'Etiquete a frase que diz quantos e quais.', resposta: { todos: 'semressalva', oficios: 'restringe', tres: 'discrimina' }, efeito: 'A etiqueta «Discrimina» aparece no período C.', porque: 'Número anunciado que a enumeração completa forma lista fechada.' },
    ],
    resumo: 'Generalizar afirma sobre a classe; especificar torna preciso, restringindo o alcance ou discriminando os elementos.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco períodos de um relatório fictício: cada um generaliza (sem ou com ressalva) ou especifica (restringe ou discrimina). ' + INEDITO,
    categorias: AMPLO_RESTRITO,
    instrucao: 'Toque num período e depois na etiqueta.',
    itens: [
      it('emenda', 'Qualquer emenda recebe um número de ordem.', 'semressalva', c(9), '«Qualquer» é quantificador universal: abrange todos os casos, sem exceção.'),
      it('horario', 'As reuniões costumam começar no horário marcado.', 'comressalva', c(10), '«Costuma» indica tendência e admite exceções; ler como «sempre» é a pegadinha 12.'),
      it('pareceres', 'Os pareceres, em particular os de mérito, pesam na decisão.', 'restringe', c(13), '«Em particular» reduz o alcance da afirmação a uma parte da classe.'),
      it('partes', 'O relatório tem duas partes, a saber: histórico e voto.', 'discrimina', [c(13), c(14)], 'O número anunciado («duas») e «a saber» fecham a enumeração dos elementos do todo.'),
      it('ata', 'Ordinariamente, a ata é lida na reunião seguinte.', 'comressalva', c(10), '«Ordinariamente» admite exceção: é generalização com ressalva.'),
    ],
  },
});

// ---------- r3 · Exemplificação, definição e descrição ----------
const IRMAS = [
  d('exemplifica', 'Exemplifica', 'Exemplifica', 'Apresenta um ou mais casos de uma ideia geral e deixa a lista aberta.'),
  d('define', 'Define', 'Define', 'Diz o que o termo é: delimita o sentido, vale para todo membro da classe.'),
  d('descreve', 'Descreve', 'Descreve', 'Diz como um objeto determinado é: partes e propriedades.'),
];
const r3 = pratica({
  nodeId: 'r3',
  title: 'Exemplificação, definição e descrição',
  objetivo: 'Separar o trecho que ilustra com um caso, o que diz o que o termo é e o que diz como um objeto determinado é.',
  exemplo: {
    caso: 'Três frases da apostila sobre a ata e sobre os órgãos da Casa.',
    modelo: {
      mecanica: 'classificar',
      categorias: IRMAS,
      itens: [
        it('instrumento', 'Ata é o instrumento utilizado para o registro expositivo dos fatos.', 'define', c(25), 'Vale para toda ata: delimita o sentido do termo.'),
        it('ontem', 'A ata da reunião de ontem tem duas páginas e traz três assinaturas.', 'descreve', c(33), 'Vale só para aquela ata: diz de que partes se compõe e que propriedades tem.'),
        it('orgaos', 'Vários órgãos adotaram o sistema; é o caso da biblioteca e do arquivo.', 'exemplifica', [c(19), c(23)], '«É o caso de» traz casos concretos sem esgotar a classe: há outros órgãos.'),
      ],
    },
    passos: [
      { titulo: 'O que é?', acao: 'Etiquete a frase que vale para toda ata.', resposta: { instrumento: 'define' }, efeito: 'A etiqueta «Define» aparece no período A.', porque: 'A definição delimita o sentido do termo: o que ele abrange e o que deixa de fora.' },
      { titulo: 'Como é?', acao: 'Etiquete a frase que fala de uma ata determinada.', resposta: { instrumento: 'define', ontem: 'descreve' }, efeito: 'A etiqueta «Descreve» aparece no período B.', porque: 'Duas páginas e três assinaturas são partes e propriedades daquele objeto, não de toda ata.' },
      { titulo: 'Por exemplo?', acao: 'Etiquete a frase que cita casos de uma ideia geral.', resposta: { instrumento: 'define', ontem: 'descreve', orgaos: 'exemplifica' }, efeito: 'A etiqueta «Exemplifica» aparece no período C.', porque: 'O exemplo é aberto: não diz que só a biblioteca e o arquivo adotaram o sistema.' },
    ],
    resumo: 'Exemplo é um caso entre outros; a definição diz o que o termo é; a descrição diz como um objeto determinado é.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco períodos sobre obras de consulta de uma comissão fictícia. Coloque em cada um a etiqueta do que ele faz. ' + INEDITO,
    categorias: IRMAS,
    instrucao: 'Toque num período e depois na etiqueta.',
    itens: [
      it('glossario', 'Glossário é a lista dos termos de uma área com seus significados.', 'define', [c(25), c(26)], 'Diz o que o termo é: «lista» é o gênero próximo e o restante, a diferença. Vale para todo glossário.'),
      it('verbetes', 'O glossário desta comissão tem quarenta verbetes e capa azul.', 'descreve', c(33), 'Trata de um objeto determinado e diz de que se compõe e que propriedades tem.'),
      it('obras', 'Há obras de consulta rápida, como o glossário e o índice, entre outras.', 'exemplifica', [c(19), c(21)], '«Como» traz casos e «entre outras» sinaliza lista aberta.'),
      it('abreviatura', 'Abreviatura é, por exemplo, «art.».', 'exemplifica', c(31), 'Apesar do «é», só ilustra com um caso: não se define por exemplo (pegadinha 15).'),
      it('indice', 'O índice desta edição é breve e vem ao final.', 'descreve', [c(33), c(36)], 'Atribui propriedades (qualificação) a um objeto determinado; não diz o que é índice.'),
    ],
  },
});

// ---------- r4 · Testes para discriminar as funções ----------
const LISTAS = [
  d('aberta', 'Lista aberta', 'Aberta', 'Cabe «por exemplo» sem mudar o sentido: é exemplificação, há outros casos além dos citados.'),
  d('fechada', 'Lista fechada', 'Fechada', 'Cabe «a saber» sem mudar o sentido: é especificação por discriminação, a enumeração está completa.'),
];
const r4 = pratica({
  nodeId: 'r4',
  title: 'Testes para discriminar as funções',
  objetivo: 'Aplicar o teste da troca: decidir se a enumeração fica aberta (cabe «por exemplo») ou fechada (cabe «a saber»).',
  exemplo: {
    caso: 'Três frases da apostila (a segunda, adaptada) submetidas ao teste da troca de marcador.',
    modelo: {
      mecanica: 'comparar',
      lados: LISTAS,
      itens: [
        it('repeticoes', 'Na revisão, eliminam-se, por exemplo, as repetições de palavras.', 'aberta', c(39), 'Com «a saber», a frase passaria a dizer que só as repetições são eliminadas: o sentido muda, logo a lista é aberta.'),
        it('breves', 'Algumas partes são breves, como o assunto, que cabe em uma linha.', 'aberta', c(41), 'Trocar «como» por «a saber» diria que só o assunto é breve: o sentido muda, logo é exemplo.'),
        it('orgaos', 'Três órgãos adotaram o sistema, a saber: a biblioteca, o arquivo e o museu.', 'fechada', [c(39), c(40)], 'Trocar por «por exemplo» contradiria o número anunciado: a lista é fechada (rol taxativo).'),
      ],
    },
    passos: [
      { titulo: 'Trocar', acao: 'Na frase A, troque «por exemplo» por «a saber» e releia.', resposta: { repeticoes: 'aberta' }, efeito: 'A etiqueta «Aberta» aparece no período A.', porque: 'A troca muda o sentido; então o marcador introduzia exemplo, não enumeração completa.' },
      { titulo: 'Como', acao: 'Faça o mesmo com o «como» da frase B.', resposta: { repeticoes: 'aberta', breves: 'aberta' }, efeito: 'A etiqueta «Aberta» aparece no período B.', porque: 'O «como» que aceita «por exemplo» exemplifica; o teste vale para qualquer marcador.' },
      { titulo: 'A saber', acao: 'Na frase C, tente pôr «por exemplo» no lugar de «a saber».', resposta: { repeticoes: 'aberta', breves: 'aberta', orgaos: 'fechada' }, efeito: 'A etiqueta «Fechada» aparece no período C.', porque: 'O exemplo abre; a especificação fecha. Número anunciado que a lista completa não admite «por exemplo».' },
    ],
    resumo: 'Se cabe «por exemplo», é exemplificação (lista aberta); se cabe «a saber», é especificação (lista fechada).',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Cinco enumerações de um relatório fictício. Aplique o teste da troca a cada uma e decida se a lista fica aberta ou fechada. ' + INEDITO,
    lados: LISTAS,
    instrucao: 'Envie cada período ao tipo de lista que ele forma.',
    itens: [
      it('especialistas', 'A comissão ouviu especialistas, tais como juristas e economistas.', 'aberta', c(39), '«Tais como» aceita «por exemplo»: há outros especialistas além dos citados.'),
      it('emendas', 'O texto recebeu duas emendas, a saber: a de redação e a de mérito.', 'fechada', c(39), '«A saber» com número anunciado: a enumeração está completa.'),
      it('anexos', 'Anexam-se documentos como certidões, laudos etc.', 'aberta', [c(39), c(40)], '«Como» aceita «por exemplo» e «etc.» deixa a lista aberta (rol exemplificativo).'),
      it('bancadas', 'Votaram quatro bancadas: a do norte, a do sul, a do leste e a do oeste.', 'fechada', [c(39), c(40)], 'O número anunciado é completado pela lista; cabe «a saber», não «por exemplo» (rol taxativo).'),
      it('oradores', 'Falaram vários oradores; é o caso do relator e do autor.', 'aberta', c(39), 'Trocar «é o caso de» por «a saber» diria que só os dois falaram: o sentido muda, logo é exemplo.'),
    ],
  },
});

// ---------- r5 · Organização retórica na Câmara e na prova ----------
const MAPEAR = [
  et('ampla', 'Achar a afirmação mais ampla do parágrafo', c(50), 'Primeiro passo: localizar a generalização, que costuma ser o tópico frasal.'),
  et('funcao', 'Perguntar o que cada período faz com o anterior', c(50), 'Segundo passo: atribuir função a cada período em relação ao vizinho.'),
  et('troca', 'Testar os marcadores por troca', c(50), 'Terceiro passo: conferir se «a saber» por «por exemplo» muda o sentido.'),
  et('esquema', 'Montar o esquema hierárquico', [c(50), c(51)], 'Último passo: ligar cada período ao que ele elabora, que pode ser um período intermediário.'),
];
const MOLDE = [
  et('g', 'Os textos expositivos costumam ilustrar o que afirmam.', c(52), 'Abre a resposta: a generalização situa o tema.'),
  et('d', 'Exemplo é o caso concreto que ilustra uma ideia geral.', c(52), 'Segundo movimento: a definição mostra domínio do conceito.'),
  et('e', 'Ele tem três propriedades: é aberto, é dispensável e pode servir de prova.', [c(52), c(53)], 'Terceiro movimento: a especificação dá as partes, com o número anunciado.'),
  et('x', 'É o caso de «órgãos como a biblioteca», em que há outros órgãos.', c(52), 'Fecha a resposta: o exemplo concretiza o que foi definido e especificado.'),
];
const r5 = pratica({
  nodeId: 'r5',
  title: 'Organização retórica na Câmara e na prova',
  objetivo: 'Pôr em ordem os movimentos de uma resposta discursiva conceitual: generalização, definição, especificação e exemplo.',
  exemplo: {
    caso: 'Os quatro passos da apostila para mapear a organização retórica de um parágrafo, fora de ordem.',
    modelo: { mecanica: 'ordenar', etapas: MAPEAR, ordemCorreta: ['ampla', 'funcao', 'troca', 'esquema'], ordemInicial: ['troca', 'ampla', 'esquema', 'funcao'] },
    passos: [
      { titulo: 'Fora de ordem', acao: 'Leia os passos como estão na folha.', resposta: ['troca', 'ampla', 'esquema', 'funcao'], efeito: 'Todas as linhas ficam marcadas com ✕.', porque: 'Não se testa marcador antes de saber qual é a afirmação mais ampla.' },
      { titulo: 'Começo', acao: 'Suba «Achar a afirmação mais ampla» para a 1ª posição.', resposta: ['ampla', 'troca', 'esquema', 'funcao'], efeito: 'A 1ª linha ganha ✓.', porque: 'O mapeamento começa pela generalização, que é o tópico frasal.' },
      { titulo: 'Ordem final', acao: 'Suba «Perguntar o que cada período faz» para a 2ª posição; o esquema fica por último.', resposta: ['ampla', 'funcao', 'troca', 'esquema'], efeito: 'As quatro linhas ganham ✓.', porque: 'Só depois de atribuir funções e testar os marcadores se monta o esquema hierárquico.' },
    ],
    resumo: 'Mapear: achar a afirmação mais ampla, ver o que cada período faz com o anterior, testar os marcadores e montar o esquema.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Quatro períodos de uma resposta discursiva sobre a exemplificação estão embaralhados. Ordene-os pelo molde que a apostila recomenda para quesito conceitual. ' + INEDITO,
    etapas: MOLDE,
    ordemCorreta: ['g', 'd', 'e', 'x'],
    ordemInicial: ['e', 'x', 'g', 'd'],
  },
});

export const LG38_PRACTICES = Object.freeze([r1, r2, r3, r4, r5]);

export const recommendLg38Practice = criarValidador({
  topicId: LG38_TOPIC_ID, subjectId: 'lg', mapa: lg38Fonte.mapa, cartoes: lg38Fonte.cartoes,
  prefixosFonte: LG38_SOURCE_PREFIXES, rotulo: 'LG 3.8',
});

export const lg38Activities = () => criarAtividades({
  practices: LG38_PRACTICES, topicId: LG38_TOPIC_ID, subjectId: 'lg', kitTitulo: KIT_TITULO,
});
