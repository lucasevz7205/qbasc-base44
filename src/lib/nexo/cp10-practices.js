// Práticas visuais NEXO do CP 10 (Formação do Estado brasileiro).
// Uma prática por Tópico direto do Núcleo, com citações restritas ao próprio Tópico.
import cp10Mapa from '../../data/kits/cp/cp-10/mapa.json' with { type: 'json' };
import cp10Cartoes from '../../data/kits/cp/cp-10/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const CP10_TOPIC_ID = 'cp-10';
export const CP10_SOURCE_PREFIXES = Object.freeze(['Aula 05', 'Etapa 14']);
const KIT_TITULO = 'CP 10 · Formação do Estado brasileiro';
const KIT = 'kit-arr-cp-10-formacao-do-estado-brasileiro-2026-12-01';

const d = (value, label, desc) => ({ value, label, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const et = (id, label, cartao, why) => ({ id, label, cartao, why });
const c = n => 'cp-e05-c' + String(n).padStart(2, '0');
const k = n => 'cp-10-c' + n;

function pratica(p) {
  const usados = new Set([...(p.cartoesDoCaso ?? []), ...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  const { cartoesDoCaso: _caso, ...resto } = p;
  return Object.freeze({ ...resto, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- Tópico 1 · Império ----------
const r1 = pratica({
  nodeId: 'est-a05-r1',
  title: 'Império: formação do Estado brasileiro',
  objetivo: 'Ordenar os marcos institucionais do Império, da Independência ao parlamentarismo.',
  exemplo: {
    caso: 'Uma maquete da Carta de 1824 mostra o efeito do Poder Moderador sobre a Câmara.',
    modelo: {
      mecanica: 'simular',
      controles: [
        {
          id: 'origem', label: 'Modo de instituição da Carta', expected: 'outorgada', cartao: c(5),
          why: 'Sem constituintes eleitos, a Carta de 1824 foi outorgada pelo Imperador.',
          estados: [d('promulgada', 'Promulgada', 'Votada por constituintes eleitos.'), d('outorgada', 'Outorgada', 'Imposta pelo Imperador, sem constituintes eleitos.')],
        },
        {
          id: 'moderador', label: 'Poder Moderador', expected: 'previsto', cartao: c(6),
          why: 'A Carta previa o Poder Moderador como quarto poder, acima dos outros três.',
          estados: [d('ausente', 'Ausente', 'Só os três poderes clássicos.'), d('previsto', 'Previsto', 'Quarto poder, acima dos outros três.')],
        },
      ],
      saidas: [
        { id: 'eleitos', label: 'Texto votado por constituintes eleitos', acende: r => r.origem === 'promulgada' },
        { id: 'dissolve', label: 'Imperador pode dissolver a Câmara dos Deputados', acende: r => r.moderador === 'previsto', cartao: c(7) },
      ],
    },
    passos: [
      { titulo: 'Sem o quarto poder', acao: 'Deixe o Poder Moderador ausente.', resposta: { origem: 'promulgada', moderador: 'ausente' }, efeito: 'A lâmpada da dissolução fica apagada.', porque: 'Sem o Poder Moderador, o Imperador não tem esse instrumento sobre a Câmara.' },
      { titulo: 'Moderador', acao: 'Gire o controle para Previsto.', resposta: { origem: 'promulgada', moderador: 'previsto' }, efeito: 'Acende a lâmpada: o Imperador pode dissolver a Câmara dos Deputados.', porque: 'A dissolução da Câmara era exercida pelo Poder Moderador.' },
      { titulo: 'Origem', acao: 'Gire o modo de instituição para Outorgada.', resposta: { origem: 'outorgada', moderador: 'previsto' }, efeito: 'Apaga a lâmpada dos constituintes eleitos.', porque: 'A Carta de 1824 foi imposta pelo Imperador.' },
    ],
    resumo: 'Carta outorgada, Poder Moderador acima dos demais e Câmara dissolúvel pelo Imperador.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Cinco painéis de uma exposição sobre o Império ficaram fora de ordem. Reorganize-os do mais antigo ao mais recente.',
    etapas: [
      et('independencia', 'A elite econômica conduz a Independência, em aliança com o príncipe regente', [c(1), c(4)], 'O Estado brasileiro começa oficialmente com a Independência, em 1822.'),
      et('unitario', 'A primeira Constituição adota o Estado unitário', c(2), 'A primeira Constituição é a de 1824, posterior à Independência.'),
      et('assembleias', 'Os Conselhos Provinciais tornam-se Assembleias Legislativas Provinciais', c(8), 'É a mudança do Ato Adicional de 1834.'),
      et('maioridade', 'O Golpe da Maioridade encerra as Regências', c(9), 'O golpe é de 1840 e encerra o período regencial em que veio o Ato Adicional.'),
      et('conselho', 'Parlamentarismo em que o Imperador escolhe o Presidente do Conselho de Ministros', c(10), 'É o parlamentarismo de 1847, já no Segundo Reinado.'),
    ],
    ordemCorreta: ['independencia', 'unitario', 'assembleias', 'maioridade', 'conselho'],
    ordemInicial: ['maioridade', 'conselho', 'unitario', 'independencia', 'assembleias'],
  },
});

// ---------- Tópico 2 · República Velha ----------
const r3 = pratica({
  nodeId: 'est-a05-r3',
  title: 'República Velha (1889-1930): Constituição de 1891 e oligarquias',
  objetivo: 'Reproduzir numa maquete as regras e práticas eleitorais da Primeira República.',
  exemplo: {
    caso: 'Uma maquete da Constituição de 1891, elaborada principalmente por Rui Barbosa, é ajustada controle a controle.',
    modelo: {
      mecanica: 'simular',
      controles: [
        {
          id: 'inspiracao', label: 'Modelo do desenho federal', expected: 'eua', cartao: c(21),
          why: 'O desenho federal de 1891 se inspirou no federalismo norte-americano.',
          estados: [d('imperio', 'Estado unitário do Império', 'É o desenho que a República abandona.'), d('eua', 'Federalismo norte-americano', 'Constituição dos EUA de 1787.')],
        },
        {
          id: 'mandato', label: 'Mandato presidencial', expected: 'quatro', cartao: c(24),
          why: 'A Constituição de 1891 fixava o mandato presidencial em quatro anos.',
          estados: [d('seis', 'Seis anos', 'Duração diferente da fixada em 1891.'), d('quatro', 'Quatro anos', 'Duração fixada em 1891.')],
        },
      ],
      saidas: [
        { id: 'federal', label: 'Estados com autonomia federativa', acende: r => r.inspiracao === 'eua' },
        { id: 'quadrienal', label: 'Nova eleição presidencial a cada quatro anos', acende: r => r.mandato === 'quatro' },
      ],
    },
    passos: [
      { titulo: 'Desenho herdado', acao: 'Comece pelo desenho do Império.', resposta: { inspiracao: 'imperio', mandato: 'seis' }, efeito: 'As duas lâmpadas ficam apagadas.', porque: 'O Estado unitário não dá autonomia federativa aos estados.' },
      { titulo: 'Federação', acao: 'Gire o modelo para o federalismo norte-americano.', resposta: { inspiracao: 'eua', mandato: 'seis' }, efeito: 'Acende a autonomia federativa.', porque: 'Rui Barbosa tomou como modelo a Constituição dos EUA de 1787.' },
      { titulo: 'Mandato', acao: 'Gire o mandato para quatro anos.', resposta: { inspiracao: 'eua', mandato: 'quatro' }, efeito: 'Acendem as duas lâmpadas.', porque: 'Era a duração fixada pela Constituição de 1891.' },
    ],
    resumo: 'Federação inspirada nos EUA e mandato presidencial de quatro anos.',
  },
  treino: {
    mecanica: 'simular',
    caso: 'Uma maquete da Primeira República vai mostrar, numa eleição, como o eleitor votava, quem fazia o alistamento, o que acontecia a um opositor eleito e como o Presidente se relacionava com os governadores. Ajuste os quatro controles para reproduzir o período.',
    controles: [
      {
        id: 'voto', label: 'Sigilo do voto', expected: 'aberto', cartao: c(22),
        why: 'Na Constituição de 1891, o voto era aberto.',
        estados: [d('secreto', 'Secreto', 'A escolha do eleitor fica protegida; não era a regra de 1891.'), d('aberto', 'Aberto', 'A escolha do eleitor fica visível.')],
      },
      {
        id: 'alistamento', label: 'Alistamento eleitoral', expected: 'comissao', cartao: c(25),
        why: 'Na Primeira República, o alistamento cabia a uma comissão de cinco membros locais.',
        estados: [d('comissao', 'Comissão de membros locais', 'Comissão de alistamento composta por cinco membros locais.'), d('nacional', 'Órgão nacional independente', 'Não é o arranjo que a aula descreve para a Primeira República.')],
      },
      {
        id: 'diploma', label: 'Diploma de opositor eleito', expected: 'recusado', cartao: c(26),
        why: 'A Comissão de Verificação de Poderes podia recusar o diploma de opositores eleitos: era a degola.',
        estados: [d('reconhecido', 'Reconhecido', 'O opositor eleito toma posse.'), d('recusado', 'Recusado na verificação de poderes', 'O opositor eleito fica sem mandato.')],
      },
      {
        id: 'governadores', label: 'Presidente e governadores', expected: 'arranjo', cartao: c(27),
        why: 'Campos Sales promoveu o arranjo conhecido como Política dos Governadores.',
        estados: [d('arranjo', 'Arranjo de apoio mútuo', 'Política dos Governadores, promovida por Campos Sales.'), d('independentes', 'Sem arranjo entre eles', 'Não corresponde ao arranjo promovido por Campos Sales.')],
      },
    ],
    saidas: [
      { id: 'visivel', label: 'Escolha do eleitor visível', acende: r => r.voto === 'aberto' },
      { id: 'local', label: 'Alistamento controlado localmente', acende: r => r.alistamento === 'comissao' },
      { id: 'degola', label: 'Oposição eleita sem mandato', acende: r => r.diploma === 'recusado' },
      { id: 'apoio', label: 'Apoio mútuo Presidente–governadores', acende: r => r.governadores === 'arranjo' },
    ],
  },
});

// ---------- Tópico 3 · Crise de 1961-1964 ----------
const r5 = pratica({
  nodeId: 'est-a05-r5',
  title: 'Crise de 1961-1964 e o golpe',
  objetivo: 'Separar a solução parlamentarista, as Reformas de Base e o desfecho de 1964.',
  exemplo: {
    caso: 'Três momentos da crise são postos em ordem.',
    modelo: {
      mecanica: 'ordenar',
      etapas: [
        et('parlamentarismo', 'O Congresso adota o parlamentarismo para garantir a posse de Jango', c(42), 'É a solução de 1961, que reduz os poderes presidenciais.'),
        et('plebiscito', 'Quase 10 milhões de eleitores votam contra o parlamentarismo', c(43), 'O plebiscito de 1963 vem depois da adoção do sistema.'),
        et('comicio', 'Comício na Central do Brasil lança as Reformas de Base', c(41), 'O comício é de 13 de março de 1964.'),
      ],
      ordemCorreta: ['parlamentarismo', 'plebiscito', 'comicio'],
      ordemInicial: ['comicio', 'parlamentarismo', 'plebiscito'],
    },
    passos: [
      { titulo: 'Recebido', acao: 'Observe a ordem recebida.', resposta: ['comicio', 'parlamentarismo', 'plebiscito'], efeito: 'O comício de 1964 aparece primeiro.', porque: 'O fato mais lembrado nem sempre é o mais antigo.' },
      { titulo: 'Solução', acao: 'Desça o comício uma posição.', resposta: ['parlamentarismo', 'comicio', 'plebiscito'], efeito: 'O parlamentarismo abre o trilho.', porque: 'A solução de 1961 vem antes de qualquer consulta sobre ela.' },
      { titulo: 'Consulta', acao: 'Troque o comício com o plebiscito.', resposta: ['parlamentarismo', 'plebiscito', 'comicio'], efeito: 'As três posições ficam corretas.', porque: 'O plebiscito de 1963 antecede o comício de março de 1964.' },
    ],
    resumo: 'Parlamentarismo em 1961, rejeitado em 1963; comício das Reformas de Base em março de 1964.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Seis fichas sobre a crise de 1961-1964 precisam ir para três bandejas.',
    categorias: [
      d('solucao', 'Solução parlamentarista', 'Arranjo do Congresso para dar posse a Jango com poderes reduzidos.'),
      d('reformas', 'Reformas de Base', 'Programa lançado por Jango no comício da Central do Brasil.'),
      d('desfecho', 'Desfecho de 1964', 'Deposição de Jango e eleição indireta do novo presidente.'),
    ],
    itens: [
      it('ato', 'Ato Adicional de 2 de setembro', 'solucao', c(39), 'O Ato Adicional de 2 de setembro de 1961 instituiu o parlamentarismo.'),
      it('tancredo', 'Tancredo Neves (PSD) como Primeiro-Ministro', 'solucao', c(40), 'Tancredo foi o Primeiro-Ministro do parlamentarismo de 1961.'),
      it('analfabetos', 'Voto dos analfabetos, que incorporaria cerca de 60% dos adultos', 'reformas', c(45), 'O voto dos analfabetos integrava a reforma de Jango.'),
      it('propriedade', 'Medidas que não alteravam a propriedade privada', 'reformas', c(44), 'Por isso muitos estudiosos negam caráter comunista às Reformas de Base.'),
      it('castello', 'Eleição indireta do general Castello Branco pelo Congresso', 'desfecho', c(46), 'O Congresso o elegeu em 11 de abril de 1964.'),
      it('denominacao', 'Denominação usada por Daniel Aarão Reis pelo apoio de setores civis', 'desfecho', c(47), 'É a leitura da deposição de Jango como golpe civil-militar.'),
    ],
  },
});

// ---------- Tópico 4 · Interpretações do poder estatal ----------
const r6 = pratica({
  nodeId: KIT + '-r6',
  title: 'Interpretações do poder estatal',
  objetivo: 'Ligar cada conceito ao intérprete do Brasil que o formula.',
  exemplo: {
    caso: 'Duas leituras do Estado brasileiro são separadas em bandejas.',
    modelo: {
      mecanica: 'classificar',
      categorias: [
        d('marxista', 'Leitura marxista', 'O Estado expressa interesses de uma classe.'),
        d('patrimonialista', 'Leitura patrimonialista', 'O poder é exercido confundindo o público e o privado.'),
      ],
      itens: [
        it('burguesia', 'O Estado republicano expressa os interesses da burguesia', 'marxista', k(50), 'É a leitura marxista apresentada no capítulo.'),
        it('confusao', 'O público e o privado se confundem no exercício do poder', 'patrimonialista', k(49), 'Essa confusão é o que define o patrimonialismo.'),
      ],
    },
    passos: [
      { titulo: 'Classe', acao: 'Coloque a ficha da burguesia na leitura marxista.', resposta: { burguesia: 'marxista' }, efeito: 'A primeira bandeja recebe o bloco.', porque: 'A leitura marxista explica o Estado pelos interesses de classe.' },
      { titulo: 'Público e privado', acao: 'Coloque a confusão entre público e privado na leitura patrimonialista.', resposta: { burguesia: 'marxista', confusao: 'patrimonialista' }, efeito: 'Cada bandeja fica com um bloco correto.', porque: 'O patrimonialismo descreve o uso privado do poder público.' },
    ],
    resumo: 'Classe social se define pela posição econômica; o patrimonialismo, pela confusão entre público e privado.',
  },
  treino: {
    mecanica: 'associar',
    caso: 'Cinco citações de intérpretes do Brasil chegaram sem autor. Ligue cada conceito ao intérprete. Cada nome recebe uma só citação.',
    alvos: [
      d('faoro', 'Raymundo Faoro', 'Lê o Estado brasileiro a partir de um grupo de status.'),
      d('caio', 'Caio Prado Júnior', 'Lê a formação brasileira a partir da economia colonial.'),
      d('florestan', 'Florestan Fernandes', 'Lê a dominação de classe no Brasil.'),
      d('vianna', 'Oliveira Vianna', 'Critica o idealismo constitucional.'),
      d('schwartzman', 'Simon Schwartzman', 'Lê a tensão entre o centro político e São Paulo.'),
    ],
    itens: [
      it('estamento', 'Estamento burocrático, que vive do Estado e nele mantém sua posição', 'faoro', k(51), 'É o conceito de Raymundo Faoro.'),
      it('externo', 'Produção colonial orientada para o mercado externo', 'caio', k(52), 'Caio Prado Júnior explica a colônia pela orientação ao mercado externo.'),
      it('autocracia', 'Autocracia burguesa', 'florestan', k(53), 'O quadro associa a autocracia burguesa a Florestan Fernandes.'),
      it('forte', 'Estado forte em lugar de instituições idealizadas', 'vianna', k(54), 'Oliveira Vianna defende o Estado forte ao criticar o idealismo constitucional.'),
      it('neo', 'Neopatrimonialismo', 'schwartzman', k(55), 'Schwartzman associa o neopatrimonialismo à tensão com São Paulo.'),
    ],
  },
});

// ---------- Tópico 5 · Disputas imperiais e origens constitucionais ----------
const r7 = pratica({
  nodeId: KIT + '-r7',
  title: 'Disputas imperiais e origens constitucionais',
  objetivo: 'Distinguir a reforma regencial de 1834 da mudança de 1840 sobre a autonomia provincial.',
  exemplo: {
    caso: 'Duas Constituições são classificadas pela origem; uma delas é armadilha frequente.',
    modelo: {
      mecanica: 'classificar',
      categorias: [
        d('outorgada', 'Outorgada', 'Imposta, sem constituinte livremente eleita.'),
        d('promulgada', 'Promulgada', 'Votada por constituintes eleitos.'),
      ],
      itens: [
        it('c1937', 'Constituição de 1937', 'outorgada', k(58), 'A Constituição de 1937 é outorgada.'),
        it('c1967', 'Constituição de 1967, votada pelo Congresso convocado pelo AI-4', 'outorgada', k(63), 'Apesar da votação, costuma ser classificada como outorgada.'),
      ],
    },
    passos: [
      { titulo: 'Caso direto', acao: 'Coloque a Carta de 1937 em Outorgada.', resposta: { c1937: 'outorgada' }, efeito: 'A bandeja Outorgada recebe o bloco.', porque: 'A Carta de 1937 foi imposta.' },
      { titulo: 'Armadilha', acao: 'Coloque a de 1967 também em Outorgada.', resposta: { c1937: 'outorgada', c1967: 'outorgada' }, efeito: 'Os dois blocos ficam corretos; Promulgada segue vazia.', porque: 'Uma votação num Congresso convocado por ato institucional não basta para dizer que a Carta foi promulgada.' },
    ],
    resumo: 'Votação não é sinônimo de promulgação: veja quem convocou e em que condições.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Um quadro sobre a autonomia das províncias tem duas colunas, uma para cada mudança legislativa do período regencial ao início do Segundo Reinado. Envie cada ficha à coluna certa.',
    lados: [
      d('ato', 'Reforma de 1834', 'Reforma regencial que ampliou a autonomia provincial.'),
      d('interpretacao', 'Mudança de 1840', 'Mudança legislativa que restringiu a autonomia provincial.'),
    ],
    itens: [
      it('ampliou', 'Ampliou a margem de decisão das províncias', 'ato', k(59), 'O Ato Adicional de 1834 ampliou a autonomia provincial.'),
      it('restringiu', 'Restringiu a autonomia provincial', 'interpretacao', k(56), 'A mudança de 1840 restringiu a autonomia.'),
      it('lei', 'Lei de Interpretação do Ato Adicional', 'interpretacao', k(60), 'A Lei de Interpretação, de 1840, restringiu o que o Ato Adicional havia ampliado.'),
    ],
  },
});

// ---------- Tópico 6 · Era Vargas e administração pública ----------
const r8 = pratica({
  nodeId: KIT + '-r8',
  title: 'Era Vargas e modelos de administração pública',
  objetivo: 'Ordenar marcos da Era Vargas e da reforma administrativa.',
  exemplo: {
    caso: 'As entidades da administração indireta são separadas entre a lista original e o acréscimo posterior.',
    modelo: {
      mecanica: 'classificar',
      categorias: [
        d('original', 'Lista original do Decreto-Lei nº 200', 'Autarquias, empresas públicas e sociedades de economia mista.'),
        d('acrescimo', 'Acréscimo de 1987', 'Fundações públicas, incluídas pela Lei nº 7.596/1987.'),
      ],
      itens: [
        it('autarquias', 'Autarquias', 'original', k(72), 'Compunham a lista original de 1967.'),
        it('sem', 'Sociedades de economia mista', 'original', k(72), 'Também compunham a lista original.'),
        it('fundacoes', 'Fundações públicas', 'acrescimo', k(73), 'Foram acrescentadas em 1987.'),
      ],
    },
    passos: [
      { titulo: 'Original', acao: 'Coloque as autarquias na lista original.', resposta: { autarquias: 'original' }, efeito: 'A bandeja original recebe o bloco.', porque: 'Estavam no Decreto-Lei nº 200/1967.' },
      { titulo: 'Original', acao: 'Coloque as sociedades de economia mista na mesma lista.', resposta: { autarquias: 'original', sem: 'original' }, efeito: 'Dois blocos na lista original.', porque: 'Também estavam na redação de 1967.' },
      { titulo: 'Acréscimo', acao: 'Coloque as fundações públicas no acréscimo de 1987.', resposta: { autarquias: 'original', sem: 'original', fundacoes: 'acrescimo' }, efeito: 'Os três blocos ficam corretos.', porque: 'A Lei nº 7.596/1987 as acrescentou.' },
    ],
    resumo: 'Fundações públicas são o acréscimo de 1987; as outras três entidades vêm de 1967.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Cinco marcos da Era Vargas e da administração pública ficaram fora de ordem numa linha do tempo. Reordene do mais antigo ao mais recente.',
    etapas: [
      et('interventores', 'O governo federal designa interventores para governar os estados', k(64), 'É medida do início da Era Vargas.'),
      et('voto', 'O Código Eleitoral institui o voto secreto', k(68), 'O Código Eleitoral é de 1932.'),
      et('constituicao', 'Nova Constituição traz direitos sociais e representação classista', [k(67), k(69)], 'É a Constituição de 1934, posterior ao Código Eleitoral.'),
      et('partidos', 'A instauração do Estado Novo extingue os partidos', k(65), 'O Estado Novo é instaurado em 1937.'),
      et('eficiencia', 'Reforma constitucional acrescenta o princípio da eficiência', k(66), 'É a Emenda Constitucional nº 19, de 1998.'),
    ],
    ordemCorreta: ['interventores', 'voto', 'constituicao', 'partidos', 'eficiencia'],
    ordemInicial: ['constituicao', 'eficiencia', 'interventores', 'partidos', 'voto'],
  },
});

// ---------- Tópico 7 · Partidos, autoritarismo e redemocratização ----------
const r9 = pratica({
  nodeId: KIT + '-r9',
  title: 'Partidos, autoritarismo e redemocratização',
  objetivo: 'Situar partidos, conceitos e fatos no período a que pertencem.',
  exemplo: {
    caso: 'Quatro atos do regime militar e da redemocratização são postos em ordem.',
    modelo: {
      mecanica: 'ordenar',
      etapas: [
        et('ai2', 'O AI-2 extingue os partidos então existentes', k(76), 'O AI-2 é de 1965.'),
        et('ai5', 'O regime edita o AI-5', k(80), 'O AI-5 é de 1968.'),
        et('reforma', 'Reforma partidária durante a abertura', k(75), 'A reforma partidária é de 1979.'),
        et('anc', 'Instalação da Assembleia Nacional Constituinte', k(77), 'A Constituinte foi instalada em 1º de fevereiro de 1987.'),
      ],
      ordemCorreta: ['ai2', 'ai5', 'reforma', 'anc'],
      ordemInicial: ['reforma', 'ai2', 'anc', 'ai5'],
    },
    passos: [
      { titulo: 'Recebido', acao: 'Observe a ordem recebida.', resposta: ['reforma', 'ai2', 'anc', 'ai5'], efeito: 'A reforma de 1979 aparece antes dos atos institucionais.', porque: 'A abertura vem depois do endurecimento do regime.' },
      { titulo: 'Extinção', acao: 'Suba o AI-2 para a primeira posição.', resposta: ['ai2', 'reforma', 'anc', 'ai5'], efeito: 'O AI-2, de 1965, abre o trilho.', porque: 'É o ato mais antigo do conjunto.' },
      { titulo: 'Endurecimento', acao: 'Suba o AI-5 até a segunda posição.', resposta: ['ai2', 'ai5', 'reforma', 'anc'], efeito: 'As quatro posições ficam corretas.', porque: 'O AI-5 (1968) antecede a reforma de 1979 e a Constituinte de 1987.' },
    ],
    resumo: 'AI-2 (1965), AI-5 (1968), reforma partidária (1979), Constituinte (1987).',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Seis fichas de um seminário sobre partidos e regimes precisam ir para o período a que pertencem.',
    categorias: [
      d('republica46', 'Experiência de 1946-1964', 'Período constitucional iniciado em 1946.'),
      d('regime', 'Regime militar', 'Período autoritário iniciado em 1964.'),
      d('redemocratizacao', 'Redemocratização', 'Passagem para a democracia e nova Constituinte.'),
    ],
    itens: [
      it('partidos', 'PSD, UDN e PTB como partidos nacionais', 'republica46', k(74), 'O quadro destaca esses partidos na experiência iniciada em 1946.'),
      it('populismo', 'Populismo, conceito de Francisco Weffort', 'republica46', k(78), 'Weffort usa o conceito para a política entre 1946 e 1964.'),
      it('odonnell', "Autoritarismo burocrático, conceito de Guillermo O'Donnell", 'regime', k(79), 'O conceito aparece no quadro sobre o regime militar.'),
      it('pactuada', 'Transição pactuada', 'redemocratizacao', k(81), 'É a passagem negociada do regime militar para a democracia.'),
      it('indireta', 'Tancredo Neves escolhido por eleição indireta', 'redemocratizacao', k(82), 'Tancredo foi eleito indiretamente em 1985.'),
      it('senadores', 'Vinte e três senadores eleitos em 1982 integram a Constituinte', 'redemocratizacao', k(83), 'Integraram a Assembleia que elaborou a Constituição de 1988.'),
    ],
  },
});

export const CP10_PRACTICES = Object.freeze([r1, r3, r5, r6, r7, r8, r9]);

export const recommendCp10Practice = criarValidador({
  topicId: CP10_TOPIC_ID, subjectId: 'cp', mapa: cp10Mapa, cartoes: cp10Cartoes,
  prefixosFonte: CP10_SOURCE_PREFIXES, rotulo: 'CP 10',
});

export const cp10Activities = () => criarAtividades({
  practices: CP10_PRACTICES, topicId: CP10_TOPIC_ID, subjectId: 'cp', kitTitulo: KIT_TITULO,
});
