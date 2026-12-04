// Práticas visuais NEXO do LG 3.7 (Compreensão crítica: seleção de inferência).
// Uma prática por Tópico direto do Núcleo (ramos r1 a r6 do mapa revisado do kit).
// Cada item, alvo ou controle cita o cartão do próprio Tópico que o sustenta; o validador
// recusa citação de fora do Tópico. Os textos dos casos de treino são inéditos (origem:
// "inédito Fable"), escritos para a prática; os dos exemplos são os da apostila (Etapa 14).
// O mapa e os cartões completos ficam na entrega da Central; aqui entram só a estrutura do
// mapa e o índice dos cartões (id, nó e fonte), que é o que o validador confere.
import lg37Mapa from '../../data/nexo/lg-3-7/mapa-estrutura.json' with { type: 'json' };
import lg37Cartoes from '../../data/nexo/lg-3-7/cartoes-indice.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const LG37_TOPIC_ID = 'lg-3-7';
export const LG37_SOURCE_PREFIXES = Object.freeze(['Etapa 14', '3. Leitura']);
export const LG37_ORIGEM_DO_TREINO = 'inédito Fable';
const KIT_TITULO = 'LG 3.7 · Compreensão crítica: seleção de inferência';

const d = (value, label, desc) => ({ value, label, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const c = n => 'lg-3-7-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...(p.cartoesDoCaso ?? []), ...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  const { cartoesDoCaso: _caso, ...resto } = p;
  return Object.freeze({ ...resto, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Inferir e o degrau crítico ----------
const LADOS_R1 = [
  d('texto', 'Aponta o texto', 'A inferência se justifica apontando o texto: uma palavra, uma frase ou uma relação entre frases.'),
  d('leitor', 'Aponta o leitor', 'Opinião e palpite se justificam apontando o leitor: o que ele acha, viveu ou supõe.'),
];
const r1 = pratica({
  nodeId: 'r1',
  title: 'Inferir e o degrau crítico',
  objetivo: 'Separar a justificativa que aponta o texto (inferência) da que aponta o leitor (opinião ou palpite).',
  cartoesDoCaso: [c(15)],
  exemplo: {
    caso: 'Texto: “A sessão voltou a ser suspensa.” Três candidatos explicam por que marcaram um item. Cada explicação vai para o lado do que ela aponta.',
    modelo: {
      mecanica: 'comparar',
      lados: LADOS_R1,
      itens: [
        it('voltou', '“Voltou a” indica que a sessão já fora suspensa antes', 'texto', c(4), 'O ponto de partida é uma expressão do texto, “voltou a”; com dado de partida há inferência, não palpite.'),
        it('tumulto', 'Sessão suspensa quase sempre é por tumulto', 'leitor', c(18), 'A explicação aponta o que o leitor supõe sobre sessões, não um trecho: é opinião, que se justifica pelo leitor.'),
        it('desrespeito', 'Suspender sessão é um desrespeito ao Plenário', 'leitor', c(15), 'É juízo sobre o tema. Na prova, o juízo recai sobre a relação entre o texto e a conclusão.'),
      ],
    },
    passos: [
      { titulo: 'Dado', acao: 'Envie a explicação de “voltou a” ao lado do texto.', resposta: { voltou: 'texto' }, efeito: 'O lado da folha do texto recebe a ficha A.', porque: 'Ela aponta uma expressão escrita: há dado de partida.' },
      { titulo: 'Suposição', acao: 'Envie a explicação do tumulto ao lado do leitor.', resposta: { voltou: 'texto', tumulto: 'leitor' }, efeito: 'O lado do leitor recebe a ficha B.', porque: 'O texto não fala em tumulto; quem traz a ideia é o leitor.' },
      { titulo: 'Juízo', acao: 'Envie o juízo sobre a suspensão ao lado do leitor.', resposta: { voltou: 'texto', tumulto: 'leitor', desrespeito: 'leitor' }, efeito: 'O lado do leitor fica com duas fichas, todas marcadas como corretas.', porque: 'Leitura crítica, na prova, não é opinar sobre o assunto.' },
    ],
    resumo: 'Pergunte a cada explicação: ela aponta um trecho ou aponta quem lê? Só a primeira sustenta inferência.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Texto: “A comissão adiou pela segunda vez a votação do parecer. O presidente atribuiu o adiamento à ausência do relator.” Cinco candidatos explicam o que marcaram. Envie cada explicação ao lado do que ela aponta.',
    lados: LADOS_R1,
    itens: [
      it('segunda', 'Já houve um adiamento antes: está em “pela segunda vez”', 'texto', c(4), '“Pela segunda vez” é o dado de partida: sem dado haveria palpite, com ele há inferência.'),
      it('mafe', 'O relator quer atrasar: relator ausente quase sempre quer', 'leitor', c(18), 'O texto não dá o motivo da ausência; a explicação se apoia no que o leitor supõe.'),
      it('voz', 'A explicação da ausência é do presidente: “o presidente atribuiu”', 'texto', c(5), 'O critério de validade é do texto, e o texto marca de quem é a explicação.'),
      it('erro', 'O adiamento foi um erro: votação não se adia', 'leitor', c(15), 'É juízo sobre o tema; o item cobra a relação entre o texto e a conclusão.'),
      it('semana', 'A votação sai na semana que vem: foi assim na minha comissão', 'leitor', c(4), 'Nenhuma informação do texto serve de partida: é palpite apoiado na experiência do leitor.'),
    ],
  },
});

// ---------- Tópico 2 · Tipos de inferência ----------
const FONTES_R2 = [
  d('texto', 'Só o texto', 'Pressuposto, consequência lógica ou referente: negar a conclusão contradiz o texto. Segurança alta.'),
  d('partilhado', 'Texto + saber partilhado', 'O leitor completa o texto com saber comum; é a leitura mais provável e admite cancelamento. Segurança média.'),
  d('leitor', 'Só o leitor', 'Motivo não declarado, consequência futura ou juízo de valor: nenhuma segurança.'),
];
const r2 = pratica({
  nodeId: 'r2',
  title: 'Tipos de inferência',
  objetivo: 'Dizer de onde vem o apoio de cada conclusão: só do texto, do texto com saber partilhado ou só do leitor.',
  cartoesDoCaso: [c(29)],
  exemplo: {
    caso: 'Texto: “O relator pediu vista. A reunião foi remarcada.” Três conclusões vão para a bandeja da fonte de apoio de cada uma.',
    modelo: {
      mecanica: 'classificar',
      categorias: FONTES_R2,
      itens: [
        it('referente', '“A reunião” remarcada é aquela em que o relator pediu vista', 'texto', c(30), 'Identificar o referente é tirar o que a própria formulação obriga a aceitar: segurança alta.'),
        it('causa', 'A reunião foi remarcada porque o relator pediu vista', 'partilhado', c(31), 'A causa entre frases vizinhas vem do saber comum; uma informação nova pode cancelá-la.'),
        it('motivo', 'O relator pediu vista para atrasar a votação', 'leitor', c(32), 'O motivo não está declarado: só o leitor sustenta a conclusão.'),
      ],
    },
    passos: [
      { titulo: 'Referente', acao: 'Coloque a ficha do referente em “Só o texto”.', resposta: { referente: 'texto' }, efeito: 'A bandeja da folha do texto recebe a ficha A.', porque: 'Saber a que “a reunião” se refere não pede nada de fora do texto.' },
      { titulo: 'Causa', acao: 'Coloque a ficha da causa em “Texto + saber partilhado”.', resposta: { referente: 'texto', causa: 'partilhado' }, efeito: 'A bandeja da ponte recebe a ficha B.', porque: 'O texto só põe as frases lado a lado; a ligação de causa é o leitor que faz, com saber comum.' },
      { titulo: 'Motivo', acao: 'Coloque a ficha do motivo em “Só o leitor”.', resposta: { referente: 'texto', causa: 'partilhado', motivo: 'leitor' }, efeito: 'As três bandejas ficam com uma ficha, todas corretas.', porque: 'Intenção não declarada é projeção de quem lê.' },
    ],
    resumo: 'O nome do tipo importa menos que a pergunta: de onde vem o apoio desta conclusão?',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Texto: “A biblioteca voltou a abrir aos sábados. Na semana da reabertura, o número de consultas dobrou.” Coloque cada conclusão na bandeja da sua fonte de apoio.',
    categorias: FONTES_R2,
    itens: [
      it('antes', 'A biblioteca já abriu aos sábados em outro período', 'texto', c(30), 'É o pressuposto de “voltou a”: negá-lo contradiz o texto.'),
      it('contribuiu', 'A abertura aos sábados contribuiu para o aumento das consultas', 'partilhado', c(31), 'O texto só aproxima os dois fatos; a causa vem do saber comum e pode ser cancelada por informação nova.'),
      it('agradar', 'A direção reabriu aos sábados para agradar aos servidores', 'leitor', c(32), 'Motivo não declarado: o apoio vem só do leitor.'),
      it('crescer', 'As consultas continuarão a crescer nas próximas semanas', 'leitor', c(32), 'Consequência futura: o texto relata uma semana, não projeta as seguintes.'),
      it('onde', '“O número de consultas” é o das consultas feitas na biblioteca', 'texto', c(30), 'Identificação de referente: a formulação do próprio texto obriga a aceitar.'),
    ],
  },
});

// ---------- Tópico 3 · Força da inferência e comando do item ----------
const FORCAS_R3 = [
  d('necessaria', 'Necessária', 'Se o texto é verdadeiro, a conclusão não pode ser falsa.'),
  d('provavel', 'Provável', 'O texto a torna a hipótese mais razoável, sem garanti-la.'),
  d('possivel', 'Apenas possível', 'O texto não a exclui, mas também não a apoia.'),
];
const r3 = pratica({
  nodeId: 'r3',
  title: 'Força da inferência e comando do item',
  objetivo: 'Medir a força de cada conclusão diante do texto e dizer que comando a aceita.',
  cartoesDoCaso: [c(33)],
  exemplo: {
    caso: 'Texto: “A sessão voltou a ser suspensa às 16 horas.” Três conclusões são ligadas, uma a uma, ao medidor da sua força.',
    modelo: {
      mecanica: 'associar',
      alvos: FORCAS_R3,
      itens: [
        it('anterior', 'Houve uma suspensão anterior', 'necessaria', c(34), '“Voltou a” pressupõe ocorrência prévia: com o texto verdadeiro, a conclusão não pode ser falsa.'),
        it('mesmodia', 'A suspensão anterior ocorreu no mesmo dia', 'provavel', c(35), 'É a hipótese mais razoável, mas o texto não a garante.'),
        it('retomada', 'A sessão será retomada no mesmo dia', 'possivel', c(36), 'O texto não exclui nem apoia: estar só compatível com o texto não é inferir.'),
      ],
    },
    passos: [
      { titulo: 'Garantida', acao: 'Ligue a suspensão anterior ao medidor cheio.', resposta: { anterior: 'necessaria' }, efeito: 'O medidor de três marcas recebe a ficha A.', porque: '“Conclui-se necessariamente” só aceita esta força.' },
      { titulo: 'Razoável', acao: 'Ligue “no mesmo dia” ao medidor de duas marcas.', resposta: { anterior: 'necessaria', mesmodia: 'provavel' }, efeito: 'O medidor do meio recebe a ficha B.', porque: '“É possível inferir” aceita a conclusão provável.' },
      { titulo: 'Compatível', acao: 'Ligue a retomada ao medidor de uma marca.', resposta: { anterior: 'necessaria', mesmodia: 'provavel', retomada: 'possivel' }, efeito: 'Os três pares ficam marcados como corretos.', porque: 'Nenhum comando torna certa a conclusão que o texto apenas não exclui.' },
    ],
    resumo: 'Necessária: não pode ser falsa. Provável: melhor hipótese. Possível: só não é excluída, e por isso não é inferência.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Texto: “Em março, o deputado deixou de presidir a comissão. A vice-presidente conduziu as três reuniões seguintes.” Ligue cada conclusão à força que ela tem diante do texto.',
    alvos: FORCAS_R3,
    itens: [
      it('cargo', 'A vice-presidente conduziu as reuniões porque a presidência ficou sem o deputado', 'provavel', [c(35), c(40)], 'É a melhor hipótese para ligar as duas frases, mas o texto não declara a causa. “É possível inferir” aceita esta força.'),
      it('voltara', 'O deputado voltará a presidir a comissão', 'possivel', c(36), 'O texto não exclui nem apoia o retorno: nenhum comando torna certa esta conclusão.'),
      it('presidia', 'Antes de março, o deputado presidia a comissão', 'necessaria', c(34), 'É o pressuposto de “deixou de”: se o texto é verdadeiro, a conclusão não pode ser falsa.'),
    ],
  },
});

// ---------- Tópico 4 · Horizontes de compreensão (Marcuschi) ----------
const HORIZONTES_R4 = [
  d('falta', 'Falta de horizonte', 'O leitor só copia ou repete o texto.'),
  d('minimo', 'Horizonte mínimo', 'O leitor reformula com outras palavras, sem acrescentar: paráfrase.'),
  d('maximo', 'Horizonte máximo', 'O leitor infere com apoio no texto; é onde mora o item certo de inferência.'),
  d('problematico', 'Horizonte problemático', 'Os conhecimentos pessoais pesam mais que o texto; a resposta pode até ser verdadeira, mas falta apoio.'),
  d('indevido', 'Horizonte indevido', 'A leitura atribui ao texto o que ele não contém.'),
];
const r4 = pratica({
  nodeId: 'r4',
  title: 'Horizontes de compreensão',
  objetivo: 'Situar cada resposta sobre um texto no degrau da escada de Marcuschi: cópia, paráfrase, inferência, extrapolação ou erro.',
  cartoesDoCaso: [c(44), c(49)],
  exemplo: {
    caso: 'Texto: “Das doze audiências previstas para o semestre, a comissão realizou nove. Três foram canceladas a pedido dos convidados.” Cinco respostas sobem a escada, uma por degrau.',
    modelo: {
      mecanica: 'associar',
      alvos: HORIZONTES_R4,
      itens: [
        it('nove', 'A comissão realizou nove das doze audiências previstas', 'falta', c(45), 'A resposta repete o texto quase palavra por palavra.'),
        it('maior', 'A maior parte das audiências previstas foi realizada', 'minimo', c(46), 'Nove de doze vira “a maior parte”: mesma informação, outras palavras.'),
        it('partiram', 'Os cancelamentos não partiram da comissão', 'maximo', c(52), 'O texto não diz isso, mas sustenta: “a pedido dos convidados”.'),
        it('interesse', 'Os convidados não têm interesse nos trabalhos da comissão', 'problematico', c(53), 'Pode até ser verdade, mas o texto não apoia: o leitor foi além dele.'),
        it('organizacao', 'A comissão cancelou três audiências por falta de organização', 'indevido', c(51), 'Contradiz “a pedido dos convidados”: põe no texto o que ele não contém.'),
      ],
    },
    passos: [
      { titulo: 'Repete e reformula', acao: 'Ligue a cópia ao primeiro degrau e a paráfrase ao segundo.', resposta: { nove: 'falta', maior: 'minimo' }, efeito: 'Os dois degraus mais baixos recebem as fichas A e B.', porque: 'Nenhuma das duas acrescenta informação: uma copia, a outra troca as palavras.' },
      { titulo: 'Infere', acao: 'Ligue “não partiram da comissão” ao terceiro degrau.', resposta: { nove: 'falta', maior: 'minimo', partiram: 'maximo' }, efeito: 'O degrau do meio recebe a ficha C.', porque: 'Há informação nova, e ela tem âncora: “a pedido dos convidados”.' },
      { titulo: 'Vai além e contradiz', acao: 'Ligue a falta de interesse ao quarto degrau e a falta de organização ao quinto.', resposta: { nove: 'falta', maior: 'minimo', partiram: 'maximo', interesse: 'problematico', organizacao: 'indevido' }, efeito: 'Os cinco degraus ficam ocupados e corretos.', porque: 'A quarta resposta não tem apoio; a quinta briga com o texto.' },
    ],
    resumo: 'A leitura competente fica entre o segundo e o terceiro degrau; o item errado mora, quase sempre, no quarto ou no quinto.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Texto: “Dos vinte requerimentos apresentados em maio, a Mesa deferiu catorze. Seis foram arquivados por falta de assinaturas.” Ligue cada resposta ao degrau da escada em que ela está.',
    alvos: HORIZONTES_R4,
    itens: [
      it('merito', 'Os seis arquivamentos não se deveram ao mérito dos pedidos', 'maximo', c(47), 'O texto não diz isso, mas sustenta: o motivo declarado é a falta de assinaturas.'),
      it('conteudo', 'A Mesa arquivou seis requerimentos por discordar do conteúdo', 'indevido', c(51), 'Contradiz “por falta de assinaturas”: atribui ao texto o que ele não contém.'),
      it('catorze', 'A Mesa deferiu catorze dos vinte requerimentos apresentados em maio', 'falta', c(45), 'Repete o texto: é cópia.'),
      it('descuido', 'Os autores dos seis requerimentos foram descuidados', 'problematico', c(50), 'Pode até ser verdade; o defeito é a falta de apoio no texto, que não avalia os autores.'),
      it('maioria', 'A maior parte dos requerimentos de maio foi deferida', 'minimo', c(46), 'Catorze de vinte vira “a maior parte”: paráfrase, sem acréscimo.'),
    ],
  },
});

// ---------- Tópico 5 · Como validar: âncora, ponte, força ----------
const controlesR5 = (ancora, ponte, forca) => [
  { id: 'ancora', label: 'Teste 1 · âncora', ...ancora, estados: [
    d('tem', 'Há trecho de apoio', 'Uma palavra, uma frase ou uma relação entre frases sustenta a conclusão.'),
    d('sem', 'Não há trecho', 'Sem trecho para apontar, a inferência não tem base textual.'),
  ] },
  { id: 'ponte', label: 'Teste 2 · ponte', ...ponte, estados: [
    d('comum', 'Saber comum', 'O que se acrescenta é conhecimento comum e não controverso: a conclusão continua sendo do texto.'),
    d('suposicao', 'Suposição do leitor', 'O que se acrescenta é opinião, experiência particular ou suposição sobre motivos: a conclusão passa a ser do leitor.'),
  ] },
  { id: 'forca', label: 'Teste 3 · força', ...forca, estados: [
    d('igual', 'Mesma força do texto', 'O item afirma com a mesma intensidade que o texto.'),
    d('maior', 'Mais forte que o texto', 'O item aperta o que o texto afirma, como em pode → deve ou depois de → por causa de.'),
  ] },
];
const SAIDAS_R5 = [
  { id: 'ancora', label: 'Âncora presa ao trecho', acende: r => r.ancora === 'tem' },
  { id: 'ponte', label: 'Ponte de saber comum', acende: r => r.ponte === 'comum' },
  { id: 'forca', label: 'Força igual à do texto', acende: r => r.forca === 'igual' },
  { id: 'autorizada', label: 'Conclusão autorizada', acende: r => r.ancora === 'tem' && r.ponte === 'comum' && r.forca === 'igual' },
];
const r5 = pratica({
  nodeId: 'r5',
  title: 'Como validar: âncora, ponte, força',
  objetivo: 'Aplicar os três testes a uma conclusão e prever se o texto a autoriza.',
  cartoesDoCaso: [c(64)],
  exemplo: {
    caso: 'Texto: “Em 2025, o arquivo passou a receber pela internet os pedidos de consulta. Desde então, o prazo médio de resposta caiu de dez dias para quatro.” Conclusão testada: “O novo modo de receber os pedidos pode ter contribuído para a queda do prazo.”',
    modelo: {
      mecanica: 'simular',
      controles: controlesR5(
        { expected: 'tem', cartao: c(54), why: 'A âncora é a relação entre as duas frases: “desde então, o prazo caiu”.' },
        { expected: 'comum', cartao: c(56), why: 'Que receber pedidos pela internet agiliza a resposta é saber comum e não controverso.' },
        { expected: 'igual', cartao: c(58), why: '“Pode ter contribuído” não aperta o texto; errado seria reforçá-lo, como em “deveu-se exclusivamente”.' },
      ),
      saidas: SAIDAS_R5,
    },
    passos: [
      { titulo: 'Âncora', acao: 'Gire o teste 1 para “Há trecho de apoio”.', resposta: { ancora: 'tem' }, efeito: 'A âncora acende; o selo continua apagado.', porque: 'O dedo pousa em “desde então, o prazo caiu”.' },
      { titulo: 'Ponte', acao: 'Gire o teste 2 para “Saber comum”.', resposta: { ancora: 'tem', ponte: 'comum' }, efeito: 'A ponte acende; falta medir a força.', porque: 'Nada de opinião nem de suposição sobre motivos foi preciso.' },
      { titulo: 'Força', acao: 'Gire o teste 3 para “Mesma força do texto”.', resposta: { ancora: 'tem', ponte: 'comum', forca: 'igual' }, efeito: 'A balança acende e, com os três testes vencidos, o selo de conclusão autorizada acende.', porque: 'Se o item dissesse “deveu-se exclusivamente”, a força passaria a do texto e o selo ficaria apagado.' },
    ],
    resumo: 'Comando, âncora, ponte, força: o selo só acende quando há trecho, a ponte é saber comum e o item não aperta o texto.',
  },
  treino: {
    mecanica: 'simular',
    caso: 'Texto: “Depois da instalação dos painéis eletrônicos, o tempo médio das votações nominais caiu de quinze para seis minutos.” Conclusão a testar: “A instalação dos painéis foi a causa da queda do tempo das votações.” Ajuste cada teste conforme o que você encontra; o selo mostra o resultado dos seus ajustes, não o gabarito.',
    controles: controlesR5(
      { expected: 'tem', cartao: c(54), why: 'Há onde pousar o dedo: “depois da instalação dos painéis… o tempo caiu”.' },
      { expected: 'comum', cartao: c(56), why: 'Que painel eletrônico agiliza a contagem dos votos é saber comum; o defeito desta conclusão não está na ponte.' },
      { expected: 'maior', cartao: c(58), why: 'O texto diz “depois de”; o item diz “foi a causa de”. É troca que reforça o texto: com “pode ter contribuído”, a conclusão seria autorizada.' },
    ),
    saidas: SAIDAS_R5,
  },
});

// ---------- Tópico 6 · Inferências inválidas e pegadinhas ----------
const DEFEITOS_R6 = [
  d('extrapolacao', 'Extrapolação: diz mais', 'Acrescenta motivo, consequência ou juízo que o texto não traz, mesmo plausível.'),
  d('reducao', 'Redução: diz menos', 'Toma um detalhe verdadeiro como síntese e deixa de fora dado essencial.'),
  d('contradicao', 'Contradição: diz o oposto', 'Afirma o contrário do que o texto traz; é a inferência falseadora.'),
];
const r6 = pratica({
  nodeId: 'r6',
  title: 'Inferências inválidas e pegadinhas',
  objetivo: 'Nomear o defeito de cada conclusão inválida: dizer mais, menos ou o oposto do texto.',
  cartoesDoCaso: [c(67)],
  exemplo: {
    caso: 'Texto: “Das doze audiências previstas para o semestre, a comissão realizou nove. Três foram canceladas a pedido dos convidados.” Três conclusões inválidas vão para a bandeja do seu defeito.',
    modelo: {
      mecanica: 'classificar',
      categorias: DEFEITOS_R6,
      itens: [
        it('interesse', 'Os convidados não têm interesse nos trabalhos da comissão', 'extrapolacao', c(68), 'Acrescenta um juízo que o texto não dá, ainda que pareça plausível.'),
        it('sintese', 'Em síntese, a comissão realizou audiências no semestre', 'reducao', c(69), 'O detalhe é verdadeiro, mas esconde que três audiências foram canceladas.'),
        it('organizacao', 'A comissão cancelou três audiências por falta de organização', 'contradicao', c(70), 'O texto diz “a pedido dos convidados”: a conclusão o contradiz.'),
      ],
    },
    passos: [
      { titulo: 'Mais', acao: 'Coloque a falta de interesse em “Extrapolação”.', resposta: { interesse: 'extrapolacao' }, efeito: 'A folha com a tira acrescentada recebe a ficha A.', porque: 'A conclusão soma um juízo ao texto.' },
      { titulo: 'Menos', acao: 'Coloque a síntese em “Redução”.', resposta: { interesse: 'extrapolacao', sintese: 'reducao' }, efeito: 'A folha cortada recebe a ficha B.', porque: 'Tudo o que ela diz é verdade, mas o essencial ficou de fora.' },
      { titulo: 'Oposto', acao: 'Coloque a falta de organização em “Contradição”.', resposta: { interesse: 'extrapolacao', sintese: 'reducao', organizacao: 'contradicao' }, efeito: 'A folha riscada recebe a ficha C; as três estão corretas.', porque: 'Falseia quem contradiz; extrapola quem acrescenta.' },
    ],
    resumo: 'Compare a conclusão com o texto: sobrou algo (extrapolação), faltou o essencial (redução) ou bateu de frente (contradição)?',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Texto: “O relatório aponta que a digitalização do acervo avançou em 2026: metade dos processos antigos já pode ser consultada em tela. O documento ressalva que os processos sigilosos continuam apenas em papel e recomenda ampliar a equipe.” As cinco conclusões abaixo são inválidas. Coloque cada uma na bandeja do seu defeito.',
    categorias: DEFEITOS_R6,
    itens: [
      it('sigilosos', 'Os processos sigilosos já podem ser consultados em tela', 'contradicao', c(70), 'O texto diz que eles “continuam apenas em papel”.'),
      it('fisico', 'A digitalização tornará desnecessário o arquivo em papel', 'extrapolacao', c(68), 'Acrescenta uma consequência futura que o texto não traz.'),
      it('equipe', 'Em síntese, o relatório recomenda ampliar a equipe', 'reducao', c(69), 'A recomendação existe, mas é um detalhe: a síntese apaga o avanço da digitalização e a ressalva.'),
      it('parada', 'A digitalização do acervo ficou parada em 2026', 'contradicao', c(70), 'O texto diz que a digitalização “avançou em 2026”.'),
      it('lenta', 'A equipe atual trabalha devagar', 'extrapolacao', c(68), 'Acrescenta um juízo sobre a equipe; o texto só recomenda ampliá-la.'),
    ],
  },
});

export const LG37_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6]);

export const recommendLg37Practice = criarValidador({
  topicId: LG37_TOPIC_ID, subjectId: 'lg', mapa: lg37Mapa, cartoes: lg37Cartoes,
  prefixosFonte: LG37_SOURCE_PREFIXES, rotulo: 'LG 3.7',
});

export const lg37Activities = () => criarAtividades({
  practices: LG37_PRACTICES, topicId: LG37_TOPIC_ID, subjectId: 'lg', kitTitulo: KIT_TITULO,
});
