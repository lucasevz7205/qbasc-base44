// Práticas visuais NEXO do RF 1.6 (desafios do ASR em português brasileiro, sotaques, vocabulário
// técnico e parlamentar). Um Tópico direto do Núcleo por prática, com cartões ativos do próprio
// Tópico. O validador recusa citação fora dele. Casos de treino são inéditos e não nomeiam a resposta.
import rf16Mapa from '../../data/kits/rf/rf-1-6/mapa.json' with { type: 'json' };
import rf16Cartoes from '../../data/kits/rf/rf-1-6/cartoes.json' with { type: 'json' };
import { recommendRfPractice, rfActivities } from './rf-practices-core.js';

const topicId = 'rf-1-6';

const r1 = {
  nodeId: 'rf-1-6-r1', ramoId: 'r1', title: 'Português brasileiro e dados', mecanica: 'simular',
  cartoes: ['rf-1-6-c01', 'rf-1-6-c02', 'rf-1-6-c03', 'rf-1-6-c04', 'rf-1-6-c05'],
  exemplo: {
    caso: 'Uma sessão parlamentar alterna discurso lido e debate improvisado. Antes de medir o reconhecedor, a equipe precisa decidir o que vai testar.',
    luzes: [{ id: 'lida', label: 'Só fala lida' }, { id: 'misto', label: 'Dois estilos cobertos' }, { id: 'referencia', label: 'Referência revisada' }],
    decisoes: [
      { id: 'conjunto', label: 'Conjunto de teste', options: [
        { value: 'lida', label: 'Só discursos lidos', efeito: { lida: true } },
        { value: 'misto', label: 'Lidos e improvisados', efeito: { misto: true } },
      ] },
      { id: 'referencia', label: 'Referência', options: [
        { value: 'revisada', label: 'Transcrição revisada', efeito: { referencia: true } },
        { value: 'automatica', label: 'Transcrição automática', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Só lido', acao: 'Teste apenas discursos lidos, com referência revisada.', ajustes: { conjunto: 'lida', referencia: 'revisada' },
        efeito: 'A taxa parece boa, mas o debate improvisado não foi testado.',
        porque: 'O desempenho em fala lida não prevê o desempenho em debate improvisado.' },
      { titulo: 'Dois estilos', acao: 'Inclua debates improvisados no conjunto.', ajustes: { conjunto: 'misto', referencia: 'revisada' },
        efeito: 'O teste passa a cobrir os dois estilos, e a taxa reflete a sessão inteira.',
        porque: 'Cada estilo tem dificuldade própria, e o conjunto precisa refletir o uso.' },
      { titulo: 'Referência errada', acao: 'Troque a referência por uma transcrição automática.', ajustes: { conjunto: 'misto', referencia: 'automatica' },
        efeito: 'A taxa passa a medir a concordância com outro sistema, e não o acerto.',
        porque: 'Só uma transcrição revisada serve de referência para conferir o texto produzido.' },
    ],
    resumo: 'O conjunto precisa cobrir os estilos de uso, e a referência precisa ser revisada para que a taxa signifique acerto.',
  },
  treino: {
    caso: 'Uma equipe vai avaliar um reconhecedor para uso em comissões. Dispõe de três bases: discursos lidos, debates improvisados e uma base catalogada como português brasileiro. Configure o conjunto do teste e a referência.',
    luzes: [{ id: 'lida', label: 'Só fala lida' }, { id: 'misto', label: 'Dois estilos cobertos' }, { id: 'catalogo', label: 'Escolhido pelo idioma' }, { id: 'referencia', label: 'Referência revisada' }],
    decisoes: [
      { id: 'conjunto', label: 'Conjunto de teste', expected: 'misto', options: [
        { value: 'lida', label: 'Só discursos lidos', why: 'Errado: o desempenho em fala lida não prevê o desempenho em debate improvisado. O teste fica incompleto.', efeito: { lida: true } },
        { value: 'misto', label: 'Discursos lidos e debates improvisados', why: 'Correto: a sessão alterna estilos com dificuldades diferentes, e o conjunto precisa cobrir os dois.', efeito: { misto: true } },
        { value: 'catalogo', label: 'A base catalogada como português brasileiro', why: 'Errado: o idioma da base não garante as condições acústicas e os estilos de fala de um plenário.', efeito: { catalogo: true } },
      ] },
      { id: 'referencia', label: 'Referência de cada gravação', expected: 'revisada', options: [
        { value: 'revisada', label: 'Transcrição revisada', why: 'Correto: a transcrição revisada serve para conferir o texto produzido a partir da gravação.', efeito: { referencia: true } },
        { value: 'automatica', label: 'Transcrição automática', why: 'Errado: uma referência automática mede a concordância com outro sistema, não o acerto.', efeito: {} },
        { value: 'nenhuma', label: 'Sem referência, comparando só o áudio', why: 'Errado: sem referência não há como calcular a taxa de erro de palavras.', efeito: {} },
      ] },
    ],
  },
};

const r2 = {
  nodeId: 'rf-1-6-r2', ramoId: 'r2', title: 'Sotaques e variação regional', mecanica: 'comparar',
  cartoes: ['rf-1-6-c06', 'rf-1-6-c07', 'rf-1-6-c08', 'rf-1-6-c09'],
  exemplo: {
    caso: 'Uma mesma sessão reúne deputados de várias regiões. A equipe precisa decidir como medir a qualidade e o que ajustar.',
    luzes: [{ id: 'porregiao', label: 'Taxa por região' }, { id: 'audio', label: 'Áudio do plenário' }],
    decisoes: [
      { id: 'taxa', label: 'Forma de divulgar a taxa', options: [
        { value: 'geral', label: 'Taxa geral', efeito: {} },
        { value: 'porregiao', label: 'Taxa por região', efeito: { porregiao: true } },
      ] },
      { id: 'dados', label: 'Dados para o ajuste', options: [
        { value: 'textos', label: 'Textos do regimento', efeito: {} },
        { value: 'audio', label: 'Áudio com notas revisadas', efeito: { audio: true } },
      ] },
    ],
    passos: [
      { titulo: 'Taxa geral', acao: 'Divulgue uma taxa única para a sessão.', ajustes: { taxa: 'geral', dados: 'textos' },
        efeito: 'Uma taxa única parece aceitável.',
        porque: 'A taxa geral pode esconder que alguns grupos concentram erros.' },
      { titulo: 'Por região', acao: 'Separe a taxa por região.', ajustes: { taxa: 'porregiao', dados: 'textos' },
        efeito: 'Uma região aparece com taxa visivelmente maior que as demais.',
        porque: 'A avaliação por grupo expõe diferenças que a média apaga.' },
      { titulo: 'Ajuste do ambiente', acao: 'Use áudio do plenário, com as notas revisadas, para o ajuste.', ajustes: { taxa: 'porregiao', dados: 'audio' },
        efeito: 'O modelo passa a ser ajustado com as pronúncias que a Casa realmente usa.',
        porque: 'Ajuste fino com fala do ambiente usa áudio e transcrição do próprio plenário.' },
    ],
    resumo: 'A taxa geral pode esconder grupos. Separar por grupo mostra onde medir, e o ajuste usa o áudio do próprio ambiente.',
  },
  treino: {
    caso: 'Dois grupos de falantes aparecem nas sessões. O grupo A tem pronúncias pouco presentes nos dados de treino do reconhecedor. O grupo B tem pronúncias bem presentes nesses dados. Configure o tratamento de cada grupo.',
    luzes: [{ id: 'adaptado', label: 'Ajuste com fala do plenário' }, { id: 'separado', label: 'Desempenho medido por grupo' }],
    decisoes: [
      { id: 'grupoA', label: 'Grupo A: pronúncias pouco presentes no treino', expected: 'adaptar', options: [
        { value: 'ignorar', label: 'Deixar como está', why: 'Errado: o reconhecedor erra mais com pronúncias pouco representadas. Não tratar o grupo mantém o problema.', efeito: {} },
        { value: 'adaptar', label: 'Ajustar com gravações do plenário', why: 'Correto: o ajuste fino com áudio e transcrição do próprio ambiente aproxima o modelo dessas pronúncias.', efeito: { adaptado: true } },
        { value: 'media', label: 'Confiar na taxa geral', why: 'Errado: a taxa geral esconde o grupo com mais erros. Ela não corrige o viés.', efeito: {} },
      ] },
      { id: 'grupoB', label: 'Grupo B: pronúncias bem presentes no treino', expected: 'avaliar', options: [
        { value: 'avaliar', label: 'Medir o desempenho desse grupo separadamente', why: 'Correto: a avaliação por grupo confirma se um bom resultado se repete nesse recorte.', efeito: { separado: true } },
        { value: 'generalizar', label: 'Estender o resultado aos demais grupos', why: 'Errado: supor que um grupo representa os outros é justamente o erro que a apostila alerta.', efeito: {} },
        { value: 'descartar', label: 'Descartar os dados desse grupo', why: 'Errado: descartar dados reduz a representatividade do treino e não resolve a comparação.', efeito: {} },
      ] },
    ],
  },
};

const r3 = {
  nodeId: 'rf-1-6-r3', ramoId: 'r3', title: 'Estilos de fala e acústica', mecanica: 'classificar',
  cartoes: ['rf-1-6-c10', 'rf-1-6-c11', 'rf-1-6-c12', 'rf-1-6-c13', 'rf-1-6-c14', 'rf-1-6-c15', 'rf-1-6-c16', 'rf-1-6-c17'],
  exemplo: {
    caso: 'Três trechos de uma mesma sessão são levados à equipe para que se reconheça o estilo de cada um.',
    luzes: [{ id: 'lida', label: 'Fala lida' }, { id: 'preparada', label: 'Fala preparada' }, { id: 'espontanea', label: 'Fala espontânea' }],
    decisoes: [
      { id: 'trecho', label: 'Estilo do trecho', options: [
        { value: 'lida', label: 'Fala lida', efeito: { lida: true } },
        { value: 'preparada', label: 'Fala preparada', efeito: { preparada: true } },
        { value: 'espontanea', label: 'Fala espontânea', efeito: { espontanea: true } },
      ] },
    ],
    passos: [
      { titulo: 'Discurso escrito', acao: 'Classifique o discurso escrito lido na tribuna.', ajustes: { trecho: 'lida' },
        efeito: 'O discurso mantém ritmo regular e frases completas.',
        porque: 'Texto pronto diante do orador é o que define a fala lida.' },
      { titulo: 'Exposição com anotações', acao: 'Classifique a exposição do relator, feita a partir de anotações.', ajustes: { trecho: 'preparada' },
        efeito: 'A fala segue um plano, com alguma hesitação e dificuldade intermediária.',
        porque: 'Um plano prévio dá forma à fala, sem texto pronto a ser lido.' },
      { titulo: 'Questão de ordem', acao: 'Classifique a questão de ordem levantada na hora.', ajustes: { trecho: 'espontanea' },
        efeito: 'A frase se forma durante a fala e pode trazer hesitações e reformulações.',
        porque: 'A fala espontânea é formulada na própria intervenção, e tende a ser a mais difícil.' },
    ],
    resumo: 'O estilo depende de como a fala é preparada, e não só de o orador ler ou não ler.',
  },
  treino: {
    caso: 'Um revisor separa três trechos gravados por estilo de fala. Classifique cada trecho na caixa do estilo que o descreve.',
    luzes: [{ id: 'lida', label: 'Fala lida' }, { id: 'preparada', label: 'Fala preparada' }, { id: 'espontanea', label: 'Fala espontânea' }],
    decisoes: [
      { id: 'A', label: 'Trecho A: discurso escrito lido na tribuna, com frases completas', expected: 'lida', options: [
        { value: 'lida', label: 'Fala lida', why: 'Correto: texto pronto e ritmo regular caracterizam a fala lida.', efeito: { lida: true } },
        { value: 'preparada', label: 'Fala preparada', why: 'Errado: a fala preparada segue um plano ou anotações, e este trecho tem texto pronto.', efeito: { preparada: true } },
        { value: 'espontanea', label: 'Fala espontânea', why: 'Errado: a espontânea se forma na intervenção. Aqui o texto já existia.', efeito: { espontanea: true } },
      ] },
      { id: 'B', label: 'Trecho B: relator fala sem ler, a partir de um plano escrito antes da sessão', expected: 'preparada', options: [
        { value: 'lida', label: 'Fala lida', why: 'Errado: não há texto pronto sendo lido. Há um plano e anotações.', efeito: { lida: true } },
        { value: 'preparada', label: 'Fala preparada', why: 'Correto: plano ou anotações definem a fala preparada, com dificuldade intermediária.', efeito: { preparada: true } },
        { value: 'espontanea', label: 'Fala espontânea', why: 'Errado: falar sem ler não torna a fala espontânea. O plano veio antes da intervenção.', efeito: { espontanea: true } },
      ] },
      { id: 'C', label: 'Trecho C: deputado levanta uma questão de ordem na hora, sem texto de apoio', expected: 'espontanea', options: [
        { value: 'lida', label: 'Fala lida', why: 'Errado: não há texto lido. A fala é formulada no momento.', efeito: { lida: true } },
        { value: 'preparada', label: 'Fala preparada', why: 'Errado: não há plano prévio nem anotação. A mensagem nasce na intervenção.', efeito: { preparada: true } },
        { value: 'espontanea', label: 'Fala espontânea', why: 'Correto: a fala espontânea se forma durante a própria intervenção, e tende a ser a mais difícil.', efeito: { espontanea: true } },
      ] },
    ],
  },
};

const r4 = {
  nodeId: 'rf-1-6-r4', ramoId: 'r4', title: 'Vocabulário técnico e contexto', mecanica: 'associar',
  cartoes: ['rf-1-6-c18', 'rf-1-6-c19', 'rf-1-6-c20', 'rf-1-6-c21', 'rf-1-6-c22', 'rf-1-6-c23', 'rf-1-6-c24'],
  exemplo: {
    caso: 'Três problemas de vocabulário aparecem na mesma transcrição de uma reunião técnica.',
    luzes: [],
    decisoes: [
      { id: 'e1', label: 'Palavra fora do léxico, como «táxi»', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', efeito: {} },
      ] },
      { id: 'e2', label: 'Termo raro que já consta do léxico, mas é pouco provável', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', efeito: {} },
      ] },
      { id: 'e3', label: 'Transcrição já gerada, com um termo técnico grafado de outra forma', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Fora do léxico', acao: 'Associe a palavra fora do léxico ao cadastro de pronúncia.', ajustes: { e1: 'lexico' },
        efeito: 'O sistema passa a saber como pronunciar «táxi» e pode escolhê-la.',
        porque: 'Sem pronúncia no léxico, a palavra não tem como ser reconhecida.' },
      { titulo: 'Termo raro', acao: 'Associe o termo raro à personalização do modelo de linguagem.', ajustes: { e1: 'lexico', e2: 'dominio' },
        efeito: 'Sequências típicas da área ganham probabilidade, e o termo deixa de perder para palavras comuns.',
        porque: 'Textos do domínio favorecem as sequências que a área usa.' },
      { titulo: 'Já transcrito', acao: 'Associe a transcrição pronta à revisão com glossário.', ajustes: { e1: 'lexico', e2: 'dominio', e3: 'pos' },
        efeito: 'Um modelo de linguagem revisa o texto com o glossário da sessão e corrige a grafia.',
        porque: 'A pós-correção atua sobre a transcrição já gerada, usando glossário e contexto.' },
    ],
    resumo: 'Cada problema pede uma medida diferente: pronúncia, probabilidade ou revisão do texto gerado.',
  },
  treino: {
    caso: 'Uma equipe recebe, no mesmo dia, três problemas com a transcrição de sessões. Associe cada problema à medida que deve ser aplicada.',
    decisoes: [
      { id: 'P1', label: 'Sigla nova, ausente da lista de pronúncia, que o sistema nunca escreve', expected: 'lexico', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', why: 'Correto: sem pronúncia no léxico, a palavra não pode ser reconhecida. É preciso incluí-la.', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', why: 'Errado: textos do domínio favorecem sequências conhecidas, mas a sigla continua sem pronúncia.', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', why: 'Errado: a pós-correção revisa o que já foi gerado. Uma palavra fora do léxico nem chega a ser escolhida.', efeito: {} },
      ] },
      { id: 'P2', label: 'Termo especializado, já no léxico, que o sistema troca por uma palavra comum de som parecido', expected: 'dominio', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', why: 'Errado: o termo já consta do léxico. O problema é a baixa probabilidade no modelo de linguagem.', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', why: 'Correto: textos da área favorecem as sequências típicas, e o termo passa a ter mais probabilidade.', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', why: 'Insuficiente: a pós-correção depende de glossário e atua depois. A probabilidade no modelo é o que está em jogo.', efeito: {} },
      ] },
      { id: 'P3', label: 'Transcrição já pronta, em que o nome de uma comissão foi grafado com outra palavra', expected: 'pos', options: [
        { value: 'lexico', label: 'Incluir no léxico de pronúncia', why: 'Errado: o léxico cuida da pronúncia. O erro aqui está numa grafia já escrita.', efeito: {} },
        { value: 'dominio', label: 'Personalizar o modelo de linguagem', why: 'Insuficiente: a personalização atua antes da geração, e a transcrição já existe.', efeito: {} },
        { value: 'pos', label: 'Revisar com LLM e glossário', why: 'Correto: um modelo de linguagem revisa a transcrição com o glossário e o contexto da sessão.', efeito: {} },
      ] },
    ],
  },
};

const r5 = {
  nodeId: 'rf-1-6-r5', ramoId: 'r5', title: 'Vocabulário próprio da Casa', mecanica: 'ordenar',
  cartoes: ['rf-1-6-c25', 'rf-1-6-c26', 'rf-1-6-c27', 'rf-1-6-c28', 'rf-1-6-c29', 'rf-1-6-c30', 'rf-1-6-c31'],
  exemplo: {
    caso: 'Uma expressão do rito regimental aparece na transcrição de uma sessão, com uma forma parecida que tem outro sentido.',
    etapas: [
      { id: 'reconhecer', label: 'Reconhecer a expressão regimental no trecho', why: 'Primeiro, identifica-se a fórmula do rito no trecho.' },
      { id: 'comparar', label: 'Comparar com o glossário regimental da sessão', why: 'Depois, o glossário confirma qual fórmula é aquela, porque formas parecidas têm sentidos diferentes.' },
      { id: 'preservar', label: 'Manter a fórmula do glossário no texto', why: 'Por último, a forma do glossário é preservada, sem trocá-la por outra parecida.' },
    ],
    passos: [
      { titulo: 'Reconhecer', acao: 'Marque a primeira etapa.', ativas: 1,
        efeito: '«Questão de ordem» é identificada como expressão do rito.',
        porque: 'A fórmula precisa ser identificada antes de ser conferida.' },
      { titulo: 'Glossário', acao: 'Marque a segunda etapa.', ativas: 2,
        efeito: 'O glossário confirma que «pela ordem» é fórmula própria, e não outra expressão parecida.',
        porque: 'Fórmulas parecidas podem ter sentidos diferentes, e o glossário as relaciona.' },
      { titulo: 'Preservar', acao: 'Marque a terceira etapa.', ativas: 3,
        efeito: 'O texto mantém a fórmula do glossário, sem trocá-la na revisão.',
        porque: 'Tratar fórmulas parecidas como intercambiáveis faz perder o sentido regimental.' },
    ],
    resumo: 'Primeiro se reconhece a fórmula, depois se confere no glossário, por último se preserva a forma.',
  },
  treino: {
    caso: 'Um revisor encontrou o nome de um deputado grafado de outra forma numa ata. A correção precisa ser feita, e o erro não pode voltar nas próximas sessões. Coloque as etapas na ordem em que devem ocorrer.',
    etapas: [
      { id: 'localizar', label: 'Localizar o nome na transcrição', why: 'Primeiro, localiza-se a ocorrência para decidir o que conferir.' },
      { id: 'conferir', label: 'Conferir a grafia com a pessoa citada e a lista atualizada', why: 'Antes de corrigir, confirma-se a grafia correta, que depende da pessoa citada.' },
      { id: 'corrigir', label: 'Corrigir a grafia no texto da ata', why: 'Só depois de conferir é possível corrigir sem chutar.' },
      { id: 'atualizar', label: 'Atualizar a lista de nomes para as próximas sessões', why: 'Por último, a correção alimenta a lista, que precisa acompanhar as mudanças entre legislaturas.' },
    ],
    ordemCorreta: ['localizar', 'conferir', 'corrigir', 'atualizar'],
    ordemInicial: ['corrigir', 'atualizar', 'localizar', 'conferir'],
  },
};

const r6 = {
  nodeId: 'rf-1-6-r6', ramoId: 'r6', title: 'Desempenho desigual e avaliação', mecanica: 'simular',
  cartoes: ['rf-1-6-c32', 'rf-1-6-c33', 'rf-1-6-c34', 'rf-1-6-c35', 'rf-1-6-c36', 'rf-1-6-c37', 'rf-1-6-c38'],
  exemplo: {
    caso: 'A taxa geral de uma sessão parece boa, e a equipe precisa decidir o que mostrar antes de divulgar.',
    luzes: [{ id: 'grupos', label: 'Taxa por grupo' }, { id: 'mesma', label: 'Mesma normalização' }],
    decisoes: [
      { id: 'corte', label: 'Resumo da taxa', options: [
        { value: 'geral', label: 'Taxa geral', efeito: {} },
        { value: 'grupos', label: 'Taxa por grupo', efeito: { grupos: true } },
      ] },
      { id: 'preparo', label: 'Preparo dos textos', options: [
        { value: 'propria', label: 'Cada sistema com a sua regra', efeito: {} },
        { value: 'mesma', label: 'Mesma regra para todos', efeito: { mesma: true } },
      ] },
    ],
    passos: [
      { titulo: 'Taxa única', acao: 'Mostre a taxa geral e deixe cada sistema com a sua regra.', ajustes: { corte: 'geral', preparo: 'propria' },
        efeito: 'A taxa única parece aceitável e não mostra diferença alguma.',
        porque: 'A taxa geral pode encobrir grupos com mais erros.' },
      { titulo: 'Por grupo', acao: 'Separe a taxa por grupo, mantendo as regras de cada sistema.', ajustes: { corte: 'grupos', preparo: 'propria' },
        efeito: 'Uma região aparece com taxa maior, mas a comparação ainda não é justa.',
        porque: 'Taxas por grupo só se comparam quando o preparo dos textos é o mesmo.' },
      { titulo: 'Mesma regra', acao: 'Padronize o preparo dos textos para todos os sistemas.', ajustes: { corte: 'grupos', preparo: 'mesma' },
        efeito: 'Todos os sistemas são medidos com as mesmas regras e a mesma separação por grupo.',
        porque: 'Padronizar maiúsculas, pontuação e números antes do cálculo torna a comparação justa.' },
    ],
    resumo: 'Uma taxa geral pode esconder grupos. A comparação só é justa com o mesmo preparo dos textos.',
  },
  treino: {
    caso: 'Um laboratório vai avaliar a transcrição das sessões e precisa divulgar um resultado que não esconda diferenças entre grupos. Configure o resumo da taxa e o preparo dos textos.',
    luzes: [{ id: 'grupos', label: 'Taxa por grupo' }, { id: 'mesma', label: 'Mesma normalização' }],
    decisoes: [
      { id: 'resumo', label: 'Resumo da taxa de erro', expected: 'grupos', options: [
        { value: 'geral', label: 'Taxa geral', why: 'Errado: uma taxa única pode esconder grupos com mais erros.', efeito: {} },
        { value: 'grupos', label: 'Taxa separada por região, gênero e tipo de sessão', why: 'Correto: separar por esses critérios mostra onde os erros se concentram.', efeito: { grupos: true } },
        { value: 'fornecedor', label: 'Comparar com taxas publicadas por fornecedores', why: 'Errado: fornecedores usam bases e normalizações diferentes. As taxas não são comparáveis.', efeito: {} },
      ] },
      { id: 'preparo', label: 'Preparo dos textos antes do cálculo', expected: 'mesma', options: [
        { value: 'mesma', label: 'Mesma normalização para todos os sistemas', why: 'Correto: a mesma regra de maiúsculas, pontuação e números torna as taxas comparáveis.', efeito: { mesma: true } },
        { value: 'propria', label: 'Cada sistema com a sua regra', why: 'Errado: normalizações diferentes tornam as taxas incomparáveis.', efeito: {} },
        { value: 'nenhuma', label: 'Sem normalização', why: 'Errado: sem padronizar, diferenças de pontuação e caixa distorcem a comparação.', efeito: {} },
      ] },
    ],
  },
};

const PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

export const RF16 = Object.freeze({
  topicId,
  subjectId: 'rf',
  rotulo: 'RF 1.6 · Desafios do ASR em português brasileiro',
  mapa: rf16Mapa,
  cartoes: rf16Cartoes,
  practices: PRACTICES,
});

export const RF16_PRACTICES = PRACTICES;

export const recommendRf16Practice = activity => recommendRfPractice(activity, RF16);
export const rf16Activities = () => rfActivities(RF16);
