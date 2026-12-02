// Práticas visuais NEXO do CP 9 (Teoria do Estado e formação dos Estados nacionais).
// Uma prática por Tópico direto do Núcleo. Cada item, etapa ou controle cita o cartão
// do próprio Tópico que o sustenta; o validador recusa citações de fora do Tópico.
import cp9Mapa from '../../data/kits/cp/cp-9/mapa.json' with { type: 'json' };
import cp9Cartoes from '../../data/kits/cp/cp-9/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const CP9_TOPIC_ID = 'cp-9';
export const CP9_SOURCE_PREFIXES = Object.freeze(['Aula 01', 'Etapa 13']);
const KIT_TITULO = 'CP 9 · Teoria do Estado e formação dos Estados nacionais';
const KIT = 'kit-arr-cp-9-teoria-do-estado-e-formacao-dos-estados-2026-12-01';

const d = (value, label, desc) => ({ value, label, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const et = (id, label, cartao, why) => ({ id, label, cartao, why });
const c = n => 'cp-e01-c' + String(n).padStart(2, '0');
const k = n => 'cp-9-c' + n;

// Os cartões listados em `cartoes` são os usados pelo caso, pelo exemplo e pelo treino.
function pratica(p) {
  const usados = new Set([...(p.cartoesDoCaso ?? []), ...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  const { cartoesDoCaso: _caso, ...resto } = p;
  return Object.freeze({ ...resto, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Formação do Estado Moderno ----------
const r1 = pratica({
  nodeId: 'est-a01-r1',
  title: 'Formação do Estado Moderno',
  objetivo: 'Reconstruir a sequência da centralização do poder e a distinção que ela produz.',
  cartoesDoCaso: [c(1), c(2)],
  exemplo: {
    caso: 'Três quadros sobre a Paz de Westfália estão fora de ordem. O exemplo os reorganiza.',
    modelo: {
      mecanica: 'ordenar',
      etapas: [
        et('guerra', 'A Guerra dos Trinta Anos está em curso', c(7), 'É o conflito que os tratados de 1648 encerraram.'),
        et('tratados', 'Os tratados de 1648, a Paz de Westfália, encerram a guerra', c(6), 'Os tratados vêm depois da guerra que encerram.'),
        et('marco', 'Os tratados passam a ser ressaltados como marco do Estado-Nação', c(6), 'O marco é uma leitura posterior dos tratados.'),
      ],
      ordemCorreta: ['guerra', 'tratados', 'marco'],
      ordemInicial: ['marco', 'guerra', 'tratados'],
    },
    passos: [
      { titulo: 'Ponto de partida', acao: 'Observe a ordem recebida.', resposta: ['marco', 'guerra', 'tratados'], efeito: 'O trilho começa pelo marco, antes da guerra que lhe dá sentido.', porque: 'Um marco histórico não pode vir antes do fato que o produz.' },
      { titulo: 'Causa', acao: 'Suba a guerra para a primeira posição.', resposta: ['guerra', 'marco', 'tratados'], efeito: 'A Guerra dos Trinta Anos abre a sequência.', porque: 'Os tratados de 1648 encerram essa guerra, logo ela vem antes.' },
      { titulo: 'Consequência', acao: 'Troque os tratados com o marco.', resposta: ['guerra', 'tratados', 'marco'], efeito: 'As três posições ficam corretas.', porque: 'Só depois de firmados os tratados eles podem ser apontados como marco.' },
    ],
    resumo: 'Ordene pela relação de causa: o fato vem antes da leitura que o transforma em marco.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Um roteiro de aula sobre o surgimento do Estado Moderno na Europa, entre os séculos XIII e XVIII, ficou com os quadros fora de ordem. Reorganize-os do processo de centralização até a distinção que ele produz.',
    etapas: [
      et('espacial', 'Centralização espacial do poder', c(9), 'É o primeiro dos dois níveis da centralização que formou o Estado Moderno.'),
      et('soberanias', 'Os senhorios convertem-se em soberanias territoriais', c(10), 'É o segundo nível da centralização, posterior à concentração espacial.'),
      et('separacao', 'O Estado formado marca a separação entre o social e o político', c(11), 'A separação é traço do Estado já formado, não etapa da centralização.'),
      et('categorias', 'Os órgãos que detêm o poder político formam a sociedade política, distinta da sociedade civil', [c(12), c(13)], 'A distinção entre sociedade política e sociedade civil decorre da separação já marcada.'),
    ],
    ordemCorreta: ['espacial', 'soberanias', 'separacao', 'categorias'],
    ordemInicial: ['separacao', 'categorias', 'soberanias', 'espacial'],
  },
});

// ---------- Tópico 2 · Maquiavel, Bodin e a soberania ----------
const LADOS_R2 = [
  d('maquiavel', 'Maquiavel', 'Maquiavel formula uma teoria da política conhecida como realista ou utilitarista.'),
  d('bodin', 'Bodin', 'Bodin escreve Os Seis Livros da República (1576), obra central sobre a soberania.'),
];
const r2 = pratica({
  nodeId: 'est-a01-r2',
  title: 'Maquiavel, Bodin e a soberania',
  objetivo: 'Separar a dimensão prática do poder em Maquiavel da fundamentação jurídica da soberania em Bodin.',
  exemplo: {
    caso: 'Três fichas do quadro comparativo da aula são enviadas a um dos dois lados da balança.',
    modelo: {
      mecanica: 'comparar',
      lados: LADOS_R2,
      itens: [
        it('pratica', 'Dimensão prática e estratégica do poder', 'maquiavel', c(14), 'Na síntese da aula, Maquiavel fornece a dimensão prática e estratégica.'),
        it('juridica', 'Fundamentação teórica e jurídica', 'bodin', c(15), 'Na mesma síntese, Bodin oferece a fundamentação teórica e jurídica.'),
        it('virtu', 'Virtù e Fortuna como conceitos centrais', 'maquiavel', c(16), 'O quadro comparativo atribui virtù e Fortuna a Maquiavel.'),
      ],
    },
    passos: [
      { titulo: 'Estratégia', acao: 'Envie a ficha da dimensão prática ao lado de Maquiavel.', resposta: { pratica: 'maquiavel' }, efeito: 'O prato de Maquiavel recebe o primeiro bloco.', porque: 'A teoria realista de Maquiavel trata do poder como prática e estratégia.' },
      { titulo: 'Direito', acao: 'Envie a fundamentação jurídica ao lado de Bodin.', resposta: { pratica: 'maquiavel', juridica: 'bodin' }, efeito: 'A balança se equilibra com um bloco em cada prato.', porque: 'Bodin dá à soberania um fundamento teórico e jurídico.' },
      { titulo: 'Conceito', acao: 'Envie virtù e Fortuna ao lado de Maquiavel.', resposta: { pratica: 'maquiavel', juridica: 'bodin', virtu: 'maquiavel' }, efeito: 'Maquiavel fica com dois blocos, todos marcados como corretos.', porque: 'Virtù e Fortuna são os conceitos centrais de Maquiavel no quadro.' },
    ],
    resumo: 'Pergunte se a ficha trata de como conquistar e manter o poder (Maquiavel) ou de como a soberania se define juridicamente (Bodin).',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Um quadro comparativo para a sala de estudos recebeu cinco fichas soltas, sem o nome do autor. Envie cada uma ao lado do autor a que a aula a atribui.',
    lados: LADOS_R2,
    itens: [
      it('permanente', 'A soberania subsiste independentemente de quem governa', 'bodin', c(25), 'Bodin caracteriza a soberania como permanente: ela não depende da pessoa que governa.'),
      it('situacao', 'A escolha entre principado e república depende da situação concreta', 'maquiavel', [c(20), c(21)], 'Principado e república são as duas respostas de Maquiavel ao caos, e a escolha depende da situação concreta.'),
      it('razao', 'A razão de Estado é a única importância do jogo pragmático da política', 'maquiavel', c(19), 'Em Maquiavel, o jogo pragmático e utilitarista da política só importa pela razão de Estado.'),
      it('leis', 'O poder soberano está submetido às leis divinas e naturais', 'bodin', c(26), 'Bodin submete a soberania às leis divinas e naturais.'),
      it('una', 'A soberania não reconhece autoridade superior e não se fragmenta entre poderes', 'bodin', [c(23), c(24)], 'Em Bodin, a soberania é absoluta, una e indivisível.'),
    ],
  },
});

// ---------- Tópico 3 · Poder absoluto: Hobbes e Bossuet ----------
const LADOS_R3 = [
  d('hobbes', 'Hobbes', 'Hobbes funda o poder absoluto num contrato entre as pessoas (Leviatã, 1651).'),
  d('bossuet', 'Bossuet', 'Bossuet funda o poder absoluto na vontade divina.'),
];
const r3 = pratica({
  nodeId: 'est-a01-r3',
  title: 'Poder absoluto: Hobbes e Bossuet',
  objetivo: 'Reconstruir o argumento de Hobbes, do estado de natureza à legitimidade do soberano.',
  cartoesDoCaso: [c(28)],
  exemplo: {
    caso: 'Duas teorias do poder absoluto chegam por caminhos distintos. O exemplo separa três fichas entre elas.',
    modelo: {
      mecanica: 'comparar',
      lados: LADOS_R3,
      itens: [
        it('natureza', 'Estado de natureza como condição pré-política, na obra de 1651', 'hobbes', c(30), 'Hobbes concebe o estado de natureza no Leviatã, de 1651.'),
        it('divino', 'Direito Divino dos Reis', 'bossuet', c(34), 'Bossuet defendeu a doutrina do Direito Divino dos Reis.'),
        it('deus', 'Os reis respondem perante Deus', 'bossuet', c(35), 'Para Bossuet, os reis eram responsáveis perante Deus.'),
      ],
    },
    passos: [
      { titulo: 'Pacto', acao: 'Envie a ficha do estado de natureza ao lado de Hobbes.', resposta: { natureza: 'hobbes' }, efeito: 'O prato de Hobbes recebe o bloco.', porque: 'O estado de natureza é o ponto de partida do Leviatã.' },
      { titulo: 'Fundamento divino', acao: 'Envie o Direito Divino ao lado de Bossuet.', resposta: { natureza: 'hobbes', divino: 'bossuet' }, efeito: 'Cada prato recebe um bloco.', porque: 'Bossuet não parte de um pacto, e sim da vontade divina.' },
      { titulo: 'Responsabilidade', acao: 'Envie a responsabilidade perante Deus ao lado de Bossuet.', resposta: { natureza: 'hobbes', divino: 'bossuet', deus: 'bossuet' }, efeito: 'Bossuet fica com dois blocos corretos.', porque: 'Se o poder vem de Deus, é perante Deus que o rei responde.' },
    ],
    resumo: 'As duas teorias defendem o poder absoluto. Hobbes o deriva de um contrato; Bossuet, de Deus.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Um esquema do Leviatã montado para a turma ficou embaralhado. Reconstrua o argumento de Hobbes do ponto de partida até o fundamento da legitimidade.',
    etapas: [
      et('natureza', 'Guerra de todos contra todos', c(31), 'É a caracterização do estado de natureza, ponto de partida do argumento.'),
      et('contrato', 'As pessoas transferem seu poder e autoridade por contrato', c(32), 'O contrato responde à guerra de todos contra todos.'),
      et('soberano', 'O soberano absoluto, o Leviatã, concentra o poder transferido', c(32), 'O soberano recebe o poder que o contrato transferiu.'),
      et('legitimidade', 'A legitimidade reside na autoridade absoluta conferida pelos cidadãos', c(33), 'A legitimidade é explicada pela autoridade que os cidadãos conferiram ao soberano.'),
    ],
    ordemCorreta: ['natureza', 'contrato', 'soberano', 'legitimidade'],
    ordemInicial: ['soberano', 'legitimidade', 'natureza', 'contrato'],
  },
});

// ---------- Tópico 4 · Contratualismo liberal ----------
const AUTORES_R4 = [
  d('locke', 'Locke', 'Locke enfatiza a limitação do governo, agente do povo e protetor dos direitos naturais.'),
  d('montesquieu', 'Montesquieu', 'Montesquieu desenvolve a separação dos poderes em O Espírito das Leis.'),
  d('rousseau', 'Rousseau', 'Rousseau trata da soberania do povo expressa na vontade geral.'),
];
const r4 = pratica({
  nodeId: 'est-a01-r4',
  title: 'Contratualismo liberal: Locke, Montesquieu e Rousseau',
  objetivo: 'Atribuir a cada contratualista liberal as teses que o distinguem.',
  cartoesDoCaso: [c(37)],
  exemplo: {
    caso: 'Três fichas são colocadas nas bandejas dos autores.',
    modelo: {
      mecanica: 'classificar',
      categorias: AUTORES_R4,
      itens: [
        it('direitos', 'Vida, liberdade e propriedade como direitos naturais inalienáveis', 'locke', c(40), 'São os direitos naturais inalienáveis em Locke.'),
        it('obra', 'Obra de 1748 sobre a separação dos poderes', 'montesquieu', c(42), 'Montesquieu desenvolveu a separação dos poderes em O Espírito das Leis, de 1748.'),
        it('vontade', 'A vontade geral exprime a soberania do povo', 'rousseau', c(46), 'Para Rousseau, a vontade geral é a expressão da soberania do povo.'),
      ],
    },
    passos: [
      { titulo: 'Direitos', acao: 'Coloque os direitos naturais na bandeja de Locke.', resposta: { direitos: 'locke' }, efeito: 'A bandeja de Locke recebe o bloco.', porque: 'Locke limita o governo pela proteção desses direitos.' },
      { titulo: 'Poderes', acao: 'Coloque a obra de 1748 na bandeja de Montesquieu.', resposta: { direitos: 'locke', obra: 'montesquieu' }, efeito: 'A segunda bandeja é ocupada.', porque: 'A separação dos poderes é o tema de O Espírito das Leis.' },
      { titulo: 'Soberania', acao: 'Coloque a vontade geral na bandeja de Rousseau.', resposta: { direitos: 'locke', obra: 'montesquieu', vontade: 'rousseau' }, efeito: 'Cada autor tem um bloco correto.', porque: 'A vontade geral é o conceito com que Rousseau define a soberania popular.' },
    ],
    resumo: 'Locke limita o governo pelos direitos naturais, Montesquieu divide e equilibra os poderes, Rousseau põe a soberania na vontade geral.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'A coordenação montou três bandejas para um debate sobre a virada liberal do contratualismo, que dá origem ao Estado Liberal de Direito. Distribua as sete fichas conforme o autor.',
    categorias: AUTORES_R4,
    itens: [
      it('resistir', 'Cidadãos podem resistir ao governo que não protege os direitos naturais', 'locke', c(41), 'Em Locke, o governo que não protege os direitos naturais pode sofrer resistência.'),
      it('freios', 'Poderes organizados em freios e contrapesos', 'montesquieu', c(43), 'Montesquieu estrutura os poderes como sistema de freios e contrapesos.'),
      it('abuso', 'Todo homem que tem poder é levado a abusar dele', 'montesquieu', c(45), 'É a frase de Montesquieu que justifica limitar o poder pelo poder.'),
      it('direta', 'Soberania exercida por participação direta, e não por eleições representativas', 'rousseau', c(47), 'Rousseau baseia a soberania popular na participação direta dos cidadãos.'),
      it('harmonia', 'Estado de natureza como estado de virtude e harmonia', 'rousseau', c(49), 'Rousseau caracteriza o estado de natureza como de virtude e harmonia.'),
      it('limitacao', 'Ênfase na limitação do poder governamental', 'locke', c(48), 'A aula contrasta Rousseau com Locke, que enfatizou a limitação do poder do governo.'),
      it('judiciario', 'Um poder interpreta as leis e garante seu cumprimento', 'montesquieu', c(44), 'Na estrutura de Montesquieu, esse é o papel do Judiciário.'),
    ],
  },
});

// ---------- Tópico 5 · Marx: o Estado como instrumento de classe ----------
const r5 = pratica({
  nodeId: 'est-a01-r5',
  title: 'Marx: o Estado como instrumento de classe',
  objetivo: 'Distinguir as teses de Marx e dos autores marxistas sobre o Estado.',
  cartoesDoCaso: [c(50)],
  exemplo: {
    caso: 'Três ideias de Marx sobre o Estado são ligadas aos seus conceitos.',
    modelo: {
      mecanica: 'associar',
      alvos: [
        d('superestrutura', 'Superestrutura', 'Campo da sociedade em que se forma a ideologia.'),
        d('ditadura', 'Ditadura do proletariado', 'Regime estabelecido pela classe trabalhadora após derrubar o Estado burguês.'),
        d('extincao', 'Extinção gradual do Estado', 'O que acontece ao Estado à medida que a sociedade evolui para o comunismo.'),
      ],
      itens: [
        it('ideologia', 'Campo em que se forma a ideologia', 'superestrutura', c(56), 'Para Marx, a ideologia se forma na superestrutura.'),
        it('derrubada', 'Regime após a derrubada do Estado burguês', 'ditadura', c(59), 'A classe trabalhadora estabeleceria a ditadura do proletariado.'),
        it('comunismo', 'Destino do Estado na evolução ao comunismo', 'extincao', c(58), 'Com o comunismo, o Estado se extingue gradualmente.'),
      ],
    },
    passos: [
      { titulo: 'Ideologia', acao: 'Ligue o campo da ideologia à superestrutura.', resposta: { ideologia: 'superestrutura' }, efeito: 'Um fio liga os dois postes.', porque: 'A ideologia pertence à superestrutura, não à base econômica.' },
      { titulo: 'Transição', acao: 'Ligue o regime após a derrubada à ditadura do proletariado.', resposta: { ideologia: 'superestrutura', derrubada: 'ditadura' }, efeito: 'O segundo fio aparece.', porque: 'É o regime que a classe trabalhadora estabeleceria.' },
      { titulo: 'Fim', acao: 'Ligue o destino do Estado à extinção gradual.', resposta: { ideologia: 'superestrutura', derrubada: 'ditadura', comunismo: 'extincao' }, efeito: 'Os três pares ficam ligados e corretos.', porque: 'Para Marx, o Estado desaparece com o comunismo.' },
    ],
    resumo: 'Em Marx, o Estado nasce da dominação de classe e desaparece quando ela termina.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Cinco fichas de leitura sobre o Estado na tradição marxista perderam o nome do autor. Ligue cada tese ao autor ou à corrente que a formula. Cada autor recebe uma só ficha.',
    alvos: [
      d('gramsci', 'Gramsci', 'Para Gramsci, o Estado é aparato ideológico da classe dominante.'),
      d('althusser', 'Althusser', 'Althusser distingue aparelhos do Estado.'),
      d('poulantzas', 'Poulantzas', 'Poulantzas discute a relação do Estado com a classe dominante.'),
      d('offe', 'Claus Offe', 'Offe analisa o Estado diante das crises do capitalismo.'),
      d('derivacionistas', 'Derivacionistas', 'Os derivacionistas relacionam o Estado às tendências do capitalismo.'),
    ],
    itens: [
      it('hegemonia', 'Dominação hegemônica, que busca o consenso das classes subalternas', 'gramsci', [c(62), c(63)], 'Gramsci vê a dominação de classe como hegemônica: o Estado busca o consenso.'),
      it('aparelhos', 'Polícia e exército de um lado; escola, religião e mídia de outro', 'althusser', [c(64), c(65)], 'Althusser separa o Aparelho Repressivo do Aparelho Ideológico do Estado.'),
      it('autonomia', 'Estado com autonomia relativa, condensador de poder', 'poulantzas', [c(66), c(67)], 'Poulantzas atribui ao Estado autonomia relativa e o chama de condensador de poder.'),
      it('legitimacao', 'Estado como principal arena da crise de legitimação', 'offe', c(70), 'Para Offe, o Estado é a principal arena de crises de legitimação.'),
      it('lucro', 'Estado como administrador de crises diante da queda da taxa de lucro', 'derivacionistas', [c(68), c(69)], 'Os derivacionistas veem o Estado contrapondo-se à queda da taxa de lucro.'),
    ],
  },
});

// ---------- Tópico 6 · Weber ----------
const AUTORIDADES = [
  d('tradicional', 'Autoridade tradicional', 'A legitimidade se baseia em tradições e práticas históricas.'),
  d('carismatica', 'Autoridade carismática', 'A legitimidade se baseia na devoção pessoal a um líder.'),
  d('legal', 'Autoridade legal-racional', 'A legitimidade se baseia em regras impessoais; é o tipo que Weber considerava mais relevante nas sociedades modernas.'),
];
const r6 = pratica({
  nodeId: 'est-a01-r6',
  title: 'Weber: monopólio, autoridade e burocracia',
  objetivo: 'Classificar situações pelo tipo de autoridade legítima que as sustenta.',
  cartoesDoCaso: [c(77)],
  exemplo: {
    caso: 'Três fichas sobre o legado de Weber são colocadas nas bandejas dos tipos de autoridade.',
    modelo: {
      mecanica: 'classificar',
      categorias: AUTORIDADES,
      itens: [
        it('patrimonialista', 'Estado patrimonialista', 'tradicional', c(87), 'No legado de Weber, o Estado patrimonialista se baseia no poder tradicional.'),
        it('burocratico', 'Estado burocrático', 'legal', c(88), 'O Estado burocrático se baseia no poder racional-legal.'),
        it('moderno', 'Tipo mais relevante nas sociedades modernas', 'legal', c(80), 'Weber considerava a autoridade legal-racional a mais relevante nas sociedades modernas.'),
      ],
    },
    passos: [
      { titulo: 'Tradição', acao: 'Coloque o Estado patrimonialista na bandeja tradicional.', resposta: { patrimonialista: 'tradicional' }, efeito: 'A primeira bandeja recebe o bloco.', porque: 'O patrimonialismo se apoia no poder tradicional.' },
      { titulo: 'Regras', acao: 'Coloque o Estado burocrático na bandeja legal-racional.', resposta: { patrimonialista: 'tradicional', burocratico: 'legal' }, efeito: 'A terceira bandeja recebe o bloco.', porque: 'A burocracia funciona por regras racionais e legais.' },
      { titulo: 'Modernidade', acao: 'Coloque o tipo mais relevante hoje na mesma bandeja.', resposta: { patrimonialista: 'tradicional', burocratico: 'legal', moderno: 'legal' }, efeito: 'A bandeja legal-racional fica com dois blocos; a carismática segue vazia.', porque: 'Uma bandeja pode receber mais de uma ficha, e outra pode ficar vazia.' },
    ],
    resumo: 'Pergunte em que se apoia a obediência: no costume, na pessoa do líder ou em regras impessoais.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Numa oficina sobre Weber, cinco situações chegaram sem rótulo. Classifique cada uma pelo tipo de autoridade legítima em que a obediência se apoia.',
    categorias: AUTORIDADES,
    itens: [
      it('familia', 'Um chefe local é obedecido porque sua família governa assim há gerações', 'tradicional', c(78), 'A obediência se apoia em práticas históricas: é autoridade tradicional.'),
      it('pregador', 'Seguidores acatam as ordens de um pregador por admiração às suas qualidades pessoais', 'carismatica', c(79), 'A obediência nasce da devoção pessoal ao líder: é autoridade carismática.'),
      it('regras', 'Um servidor decide com base em regras escritas, e não em preferências pessoais', 'legal', c(82), 'A impessoalidade das regras caracteriza a burocracia e a autoridade legal-racional.'),
      it('merito', 'As promoções na repartição dependem de mérito e desempenho', 'legal', c(84), 'Mérito e desempenho regem o avanço na burocracia weberiana, de base legal-racional.'),
      it('niveis', 'Cada servidor responde a um superior, em níveis definidos de autoridade', 'legal', c(83), 'A hierarquia em níveis é traço da burocracia, forma da autoridade legal-racional.'),
    ],
  },
});

// ---------- Tópico 7 · Modelos de Estado ----------
const r7 = pratica({
  nodeId: 'est-a01-r7',
  title: 'Modelos de Estado',
  objetivo: 'Situar os modelos de Estado na sequência histórica.',
  cartoesDoCaso: [c(89)],
  exemplo: {
    caso: 'O exemplo mostra como um modelo nasce da crise do anterior.',
    modelo: {
      mecanica: 'ordenar',
      etapas: [
        et('bemestar', 'Estado de Bem-Estar Social', c(90), 'É o modelo cuja insustentabilidade passa a ser reconhecida.'),
        et('crise', 'Reconhece-se a insustentabilidade desse modelo', c(90), 'O reconhecimento vem depois da experiência do bem-estar.'),
        et('regulador', 'Surge o Estado regulador, que atua de forma indireta', [c(90), c(100)], 'O Estado regulador surge desse reconhecimento.'),
      ],
      ordemCorreta: ['bemestar', 'crise', 'regulador'],
      ordemInicial: ['regulador', 'bemestar', 'crise'],
    },
    passos: [
      { titulo: 'Recebido', acao: 'Observe a ordem recebida.', resposta: ['regulador', 'bemestar', 'crise'], efeito: 'O regulador aparece antes do modelo de que nasce.', porque: 'Um modelo que responde a uma crise não pode vir antes dela.' },
      { titulo: 'Origem', acao: 'Desça o Estado regulador uma posição.', resposta: ['bemestar', 'regulador', 'crise'], efeito: 'O bem-estar passa a abrir o trilho.', porque: 'É o modelo cuja crise dá origem ao seguinte.' },
      { titulo: 'Resposta', acao: 'Troque o regulador com o reconhecimento da crise.', resposta: ['bemestar', 'crise', 'regulador'], efeito: 'As três posições ficam corretas.', porque: 'O regulador surge do reconhecimento da insustentabilidade.' },
    ],
    resumo: 'Na perspectiva histórica, cada modelo responde ao contexto e aos limites do anterior.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Uma linha do tempo de modelos de Estado ficou com três cartões trocados. Reordene-os do mais antigo ao mais recente.',
    etapas: [
      et('centralizador', 'Concentração do poder no governo central, como no absolutismo monárquico', [c(92), c(93)], 'O Estado centralizador tem no absolutismo monárquico o exemplo histórico da aula.'),
      et('liberal', 'Não interferência nos negócios privados, em meio à Revolução Industrial', [c(94), c(95)], 'O Estado liberal do laissez-faire se origina durante a Revolução Industrial.'),
      et('interventor', 'Regulamentação de setores, controle de estatais e políticas públicas, como no New Deal', [c(96), c(97), c(98)], 'O Estado interventor, associado a Keynes, tem no New Deal o exemplo notório.'),
    ],
    ordemCorreta: ['centralizador', 'liberal', 'interventor'],
    ordemInicial: ['interventor', 'centralizador', 'liberal'],
  },
});

// ---------- Tópico 8 · Elementos constitutivos do Estado ----------
const ELEMENTOS = [
  d('territorio', 'Território', 'Inclui a terra, as águas territoriais e o espaço aéreo.'),
  d('povo', 'Povo', 'Conceituado por Bonavides em três vertentes: política, jurídica e sociológica.'),
  d('governo', 'Governo', 'Pode assumir formas e ser estruturado por sistemas de governo.'),
  d('soberania', 'Soberania', 'Elemento acrescentado por Bobbio: poder que não depende de nenhum outro.'),
  d('legitimidade', 'Legitimidade', 'Elemento acrescentado por Bobbio: reconhecimento e apoio da população.'),
];
const r8 = pratica({
  nodeId: 'est-a01-r8',
  title: 'Elementos constitutivos do Estado',
  objetivo: 'Encaixar características no elemento constitutivo do Estado a que pertencem.',
  cartoesDoCaso: [c(104), c(105), c(112)],
  exemplo: {
    caso: 'Três fichas são encaixadas nas bandejas dos elementos.',
    modelo: {
      mecanica: 'classificar',
      categorias: ELEMENTOS,
      itens: [
        it('aguas', 'Águas territoriais', 'territorio', c(107), 'Além da terra, o território inclui as águas territoriais.'),
        it('nacao', 'Nação, na perspectiva sociológica', 'povo', c(111), 'Na perspectiva sociológica, o povo é equiparado à nação.'),
        it('forma', 'Monarquia ou república', 'governo', c(113), 'São as formas que o governo pode assumir.'),
      ],
    },
    passos: [
      { titulo: 'Espaço', acao: 'Encaixe as águas territoriais em Território.', resposta: { aguas: 'territorio' }, efeito: 'A bandeja do território recebe o bloco.', porque: 'O território não se limita à terra.' },
      { titulo: 'Pessoas', acao: 'Encaixe a nação sociológica em Povo.', resposta: { aguas: 'territorio', nacao: 'povo' }, efeito: 'A bandeja do povo recebe o bloco.', porque: 'É uma das três vertentes do conceito de povo.' },
      { titulo: 'Poder', acao: 'Encaixe monarquia ou república em Governo.', resposta: { aguas: 'territorio', nacao: 'povo', forma: 'governo' }, efeito: 'Três bandejas ocupadas; soberania e legitimidade seguem vazias.', porque: 'Forma de governo não é soberania nem legitimidade.' },
    ],
    resumo: 'Aos três elementos clássicos (território, povo, governo), Bobbio acrescenta soberania e legitimidade.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Um cartaz sobre os elementos do Estado, com os acréscimos de Bobbio no Dicionário de Política, tem cinco quadros vazios. Encaixe cada ficha no elemento a que pertence.',
    categorias: ELEMENTOS,
    itens: [
      it('aereo', 'Espaço aéreo sobre o país', 'territorio', c(107), 'O espaço aéreo integra o território, ao lado da terra e das águas.'),
      it('cidadania', 'Conjunto definido pela cidadania', 'povo', c(110), 'O conceito jurídico de povo se relaciona à cidadania.'),
      it('sistema', 'Presidencialismo, semipresidencialismo ou parlamentarismo', 'governo', c(114), 'São sistemas pelos quais o governo pode ser estruturado.'),
      it('summa', 'Summa potestas: poder exercido sem depender de nenhum outro', 'soberania', [c(115), c(116)], 'Os clássicos chamavam a soberania de summa potestas.'),
      it('apoio', 'Reconhecimento obtido por eleições e respeito aos direitos humanos', 'legitimidade', [c(117), c(118)], 'Esses são mecanismos de obtenção da legitimidade.'),
    ],
  },
});

// ---------- Tópico 9 · Critérios de estatalidade e titularidade ----------
const r9 = pratica({
  nodeId: KIT + '-r9',
  title: 'Critérios de estatalidade e titularidade',
  objetivo: 'Ligar cada atributo da soberania à descrição que o define.',
  exemplo: {
    caso: 'Três coletividades que a prova costuma confundir são ligadas aos seus critérios.',
    modelo: {
      mecanica: 'associar',
      alvos: [
        d('povo', 'Povo', 'Definido pelo vínculo jurídico da nacionalidade.'),
        d('populacao', 'População', 'Todos os que habitam o território, inclusive apátridas.'),
        d('nacao', 'Nação', 'Coletividade de cultura, história e identidade compartilhadas.'),
      ],
      itens: [
        it('vinculo', 'Definido pelo vínculo jurídico da nacionalidade', 'povo', k(128), 'A nacionalidade define quem integra o povo.'),
        it('apatridas', 'Inclui os apátridas que habitam o território', 'populacao', k(129), 'A população abrange quem habita o território, com ou sem nacionalidade.'),
        it('identidade', 'Cultura, história e identidade compartilhadas', 'nacao', k(130), 'A nação se caracteriza por esses traços, não por um vínculo jurídico.'),
      ],
    },
    passos: [
      { titulo: 'Vínculo jurídico', acao: 'Ligue a nacionalidade ao povo.', resposta: { vinculo: 'povo' }, efeito: 'O primeiro fio aparece.', porque: 'O povo é um conceito jurídico.' },
      { titulo: 'Presença', acao: 'Ligue os apátridas à população.', resposta: { vinculo: 'povo', apatridas: 'populacao' }, efeito: 'O segundo fio aparece.', porque: 'Apátridas não têm nacionalidade, mas habitam o território.' },
      { titulo: 'Identidade', acao: 'Ligue a identidade compartilhada à nação.', resposta: { vinculo: 'povo', apatridas: 'populacao', identidade: 'nacao' }, efeito: 'Três pares corretos.', porque: 'A nação é definida por traços culturais e históricos.' },
    ],
    resumo: 'Povo é vínculo jurídico, população é presença no território, nação é identidade compartilhada.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Uma banca discute uma questão sobre a soberania. Ligue cada descrição ao atributo que ela define. Cada atributo recebe uma só descrição.',
    alvos: [
      d('imprescritibilidade', 'Imprescritibilidade', 'Faz a soberania subsistir apesar do decurso do tempo.'),
      d('indelegabilidade', 'Indelegabilidade', 'Impede que o titular delegue a soberania.'),
      d('indivisibilidade', 'Indivisibilidade', 'Impede o fracionamento do poder soberano.'),
      d('irrepresentabilidade', 'Irrepresentabilidade', 'Em Rousseau, impede substituir a vontade do povo pela de um representante.'),
    ],
    itens: [
      it('tempo', 'O decurso do tempo não a extingue', 'imprescritibilidade', k(119), 'A soberania subsiste apesar do tempo: é imprescritível.'),
      it('titular', 'Seu titular não pode transferi-la a outro', 'indelegabilidade', k(120), 'A soberania não pode ser delegada pelo titular.'),
      it('fracao', 'O poder soberano não se reparte em frações', 'indivisibilidade', k(121), 'A indivisibilidade impede o fracionamento.'),
      it('representante', 'A vontade soberana do povo não cabe a um representante', 'irrepresentabilidade', k(126), 'Para Rousseau, a soberania é irrepresentável.'),
    ],
  },
});

// ---------- Tópico 10 · Origem do Estado e pacto ----------
const LADOS_PACTO = [
  d('hobbes', 'Pacto em Hobbes', 'Os indivíduos instituem um soberano absoluto.'),
  d('locke', 'Pacto em Locke', 'Os indivíduos instituem um governo para garantir direitos que já existiam.'),
];
const r10 = pratica({
  nodeId: KIT + '-r10',
  title: 'Origem do Estado e pacto',
  objetivo: 'Distinguir o pacto de Hobbes do pacto de Locke.',
  cartoesDoCaso: [k(131)],
  exemplo: {
    caso: 'Duas explicações da origem do Estado são comparadas.',
    modelo: {
      mecanica: 'comparar',
      lados: [
        d('forca', 'Teoria da força', 'O Estado surge da dominação de um grupo por outro.'),
        d('pacto', 'Teorias contratualistas', 'A autoridade política se funda num pacto entre indivíduos.'),
      ],
      itens: [
        it('dominio', 'Um grupo submete outro e organiza o mando', 'forca', k(133), 'A teoria da força explica o Estado pela dominação.'),
        it('acordo', 'A autoridade nasce de um acordo entre indivíduos', 'pacto', k(131), 'O pacto entre indivíduos fundamenta a autoridade nas teorias contratualistas.'),
      ],
    },
    passos: [
      { titulo: 'Imposição', acao: 'Envie a dominação ao lado da teoria da força.', resposta: { dominio: 'forca' }, efeito: 'Um prato recebe o bloco.', porque: 'Na teoria da força, o Estado é imposto.' },
      { titulo: 'Acordo', acao: 'Envie o acordo ao lado contratualista.', resposta: { dominio: 'forca', acordo: 'pacto' }, efeito: 'A balança se equilibra.', porque: 'No contratualismo, o Estado é instituído pelos próprios indivíduos.' },
    ],
    resumo: 'Imposição ou acordo: essa é a pergunta que separa as duas explicações.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Dois cadernos de estudo foram misturados: um sobre o pacto em Hobbes, outro sobre o pacto em Locke. Devolva cada anotação ao caderno certo.',
    lados: LADOS_PACTO,
    itens: [
      it('propriedade', 'O direito de propriedade já existe antes do governo', 'locke', k(132), 'Para Locke, a propriedade já existe no estado de natureza.'),
      it('legislativo', 'O Legislativo tem supremacia no governo instituído', 'locke', k(136), 'No governo instituído pelo pacto em Locke, o Legislativo é supremo.'),
      it('vida', 'Ao instituir o soberano, cada um conserva o direito de preservar a própria vida', 'hobbes', k(137), 'Em Hobbes, esse é o direito que cada indivíduo conserva.'),
      it('juiz', 'Antes do pacto, falta quem resolva disputas com isenção', 'locke', k(138), 'No estado de natureza de Locke, falta um juiz imparcial.'),
    ],
  },
});

// ---------- Tópico 11 · Guerra, tributação e absolutismo ----------
const r11 = pratica({
  nodeId: KIT + '-r11',
  title: 'Guerra, tributação e absolutismo',
  objetivo: 'Ligar cada explicação da formação estatal ao seu autor.',
  exemplo: {
    caso: 'Três traços da passagem do feudalismo ao Estado moderno são ligados às suas descrições.',
    modelo: {
      mecanica: 'associar',
      alvos: [
        d('vassalagem', 'Suserania e vassalagem', 'Vínculos pessoais da organização política feudal.'),
        d('exercito', 'Exército permanente', 'Estrutura militar estável da concentração do poder no monarca.'),
        d('igreja', 'Disputa com a Igreja', 'Disputa de poder associada à secularização.'),
      ],
      itens: [
        it('feudal', 'Vínculos pessoais da organização política feudal', 'vassalagem', k(139), 'O feudalismo se organizava por suserania e vassalagem.'),
        it('militar', 'Estrutura militar estável junto ao monarca', 'exercito', k(140), 'A concentração do poder no monarca veio com o exército permanente.'),
        it('secular', 'Processo associado à secularização', 'igreja', k(141), 'Na secularização, o Estado moderno disputou poder com a Igreja.'),
      ],
    },
    passos: [
      { titulo: 'Antes', acao: 'Ligue os vínculos pessoais à suserania e vassalagem.', resposta: { feudal: 'vassalagem' }, efeito: 'O primeiro fio aparece.', porque: 'É a forma feudal de organizar o poder.' },
      { titulo: 'Força', acao: 'Ligue a estrutura militar ao exército permanente.', resposta: { feudal: 'vassalagem', militar: 'exercito' }, efeito: 'O segundo fio aparece.', porque: 'O monarca deixa de depender dos vassalos para guerrear.' },
      { titulo: 'Religião', acao: 'Ligue a secularização à disputa com a Igreja.', resposta: { feudal: 'vassalagem', militar: 'exercito', secular: 'igreja' }, efeito: 'Três pares corretos.', porque: 'O Estado moderno afirma seu poder diante da Igreja.' },
    ],
    resumo: 'O Estado moderno troca vínculos pessoais por força permanente e afirma-se diante da Igreja.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Três resenhas sobre a formação dos Estados europeus perderam a autoria. Ligue cada tese ao autor. Cada autor recebe uma só tese.',
    alvos: [
      d('tilly', 'Charles Tilly', 'Relaciona guerra, receita e trajetórias de formação estatal.'),
      d('elias', 'Norbert Elias', 'Relaciona monopólios do Estado e mudança na conduta individual.'),
      d('anderson', 'Perry Anderson', 'Interpreta o absolutismo a partir da dominação feudal.'),
    ],
    itens: [
      it('guerra', 'A preparação para a guerra exigiu impostos; França e Inglaterra seguiram a coerção capitalizada', 'tilly', [k(142), k(143)], 'Tilly liga a guerra aos impostos e situa França e Inglaterra na coerção capitalizada.'),
      it('autocontrole', 'O monopólio da tributação soma-se ao da força, e cresce o autocontrole individual', 'elias', [k(144), k(145)], 'Elias combina os monopólios da força e da tributação e associa a pacificação ao autocontrole.'),
      it('nobreza', 'O absolutismo reorganizou a dominação feudal e manteve a nobreza no poder', 'anderson', [k(146), k(147)], 'Para Perry Anderson, o aparelho absolutista serviu à nobreza feudal.'),
    ],
  },
});

// ---------- Tópico 12 · Nação e cidadania social ----------
const r12 = pratica({
  nodeId: KIT + '-r12',
  title: 'Nação e cidadania social',
  objetivo: 'Ordenar a evolução dos modelos de Estado até o Estado democrático de direito.',
  exemplo: {
    caso: 'O exemplo ordena a afirmação dos direitos de cidadania na Inglaterra, segundo Marshall.',
    modelo: {
      mecanica: 'ordenar',
      etapas: [
        et('civis', 'Direitos civis', k(159), 'Para Marshall, os direitos civis se afirmaram primeiro.'),
        et('politicos', 'Direitos políticos', k(159), 'Os direitos políticos vêm em seguida.'),
        et('sociais', 'Direitos sociais', k(159), 'Os direitos sociais se afirmam por último.'),
      ],
      ordemCorreta: ['civis', 'politicos', 'sociais'],
      ordemInicial: ['sociais', 'civis', 'politicos'],
    },
    passos: [
      { titulo: 'Recebido', acao: 'Observe a ordem recebida.', resposta: ['sociais', 'civis', 'politicos'], efeito: 'Os direitos sociais aparecem primeiro.', porque: 'Essa é a ordem que a prova costuma inverter.' },
      { titulo: 'Base', acao: 'Desça os direitos sociais uma posição.', resposta: ['civis', 'sociais', 'politicos'], efeito: 'Os direitos civis abrem o trilho.', porque: 'Marshall situa os direitos civis primeiro.' },
      { titulo: 'Fecho', acao: 'Troque os sociais com os políticos.', resposta: ['civis', 'politicos', 'sociais'], efeito: 'As três posições ficam corretas.', porque: 'Os direitos sociais fecham a sequência inglesa.' },
    ],
    resumo: 'Civis, políticos e sociais: a cidadania social é a última camada.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Um painel sobre cidadania social precisa mostrar a evolução dos modelos de Estado. Ordene os quadros do mais antigo ao mais recente.',
    etapas: [
      et('liberal', 'Estado liberal, antes do destaque aos direitos sociais', k(158), 'Os direitos sociais ganham destaque na passagem do Estado liberal ao Estado de bem-estar.'),
      et('social', 'Constituições do México e de Weimar como marcos do Estado social', k(148), 'São os marcos do Estado social, de 1917 e 1919.'),
      et('democracia', 'A democracia soma-se à legalidade e aos direitos fundamentais', k(149), 'Essa soma situa-se no pós-1945.'),
      et('brasil', 'Uma Constituição brasileira reúne legalidade, democracia e direitos fundamentais', k(150), 'A aula associa a Constituição de 1988 ao Estado democrático de direito.'),
    ],
    ordemCorreta: ['liberal', 'social', 'democracia', 'brasil'],
    ordemInicial: ['democracia', 'brasil', 'liberal', 'social'],
  },
});

export const CP9_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12]);

export const recommendCp9Practice = criarValidador({
  topicId: CP9_TOPIC_ID, subjectId: 'cp', mapa: cp9Mapa, cartoes: cp9Cartoes,
  prefixosFonte: CP9_SOURCE_PREFIXES, rotulo: 'CP 9',
});

export const cp9Activities = () => criarAtividades({
  practices: CP9_PRACTICES, topicId: CP9_TOPIC_ID, subjectId: 'cp', kitTitulo: KIT_TITULO,
});
