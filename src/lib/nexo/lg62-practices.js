// Práticas visuais NEXO do LG 6.2 (Intertextualidade; processos de retextualização; reescritura e
// paráfrase). Uma prática por Tópico direto do Núcleo (r1 a r6), no motor comum
// (kit-practice-engine.js). Fonte: mapa e cartões do kit da Central (src/data/kits/lg/lg-6-2), com os
// identificadores encurtados para o sufixo do ramo (r1, r2.1…), como no LG 3.8.
// Exemplos da exploração: situações e trechos da apostila (Etapas 22 e 23 · Cap. 6.2), resumidos a partir
// do mapa e dos cartões. Casos do treino: frases inéditas, criadas para a prática (origem: inédito Fable);
// não descrevem regra regimental.
import mapaKit from '../../data/kits/lg/lg-6-2/mapa.json' with { type: 'json' };
import cartoesKit from '../../data/kits/lg/lg-6-2/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, criarValidador } from './kit-practice-engine.js';

export const LG62_TOPIC_ID = 'lg-6-2';
export const LG62_SOURCE_PREFIXES = Object.freeze(['Etapa 22 — Cap. 6.2-A', 'Etapa 23 — Cap. 6.2-B']);
const KIT_TITULO = 'LG 6.2 · Intertextualidade, retextualização e paráfrase';
const INEDITO = 'Frases inéditas do treino, sem valor de regra regimental.';

// Identificadores do kit encurtados: `kit-arr-lg-6.2-…-r2.1` → `r2.1`.
const curto = id => String(id).replace(/^.*-(r\d+(?:\.\d+)*)$/, '$1');
const encurtar = no => ({ ...no, id: curto(no.id), ...(no.f ? { f: no.f.map(encurtar) } : {}) });
export const LG62_MAPA = Object.freeze({ ...mapaKit, ramos: mapaKit.ramos.map(encurtar) });
export const LG62_CARTOES = Object.freeze(cartoesKit.map(card => ({ ...card, no: curto(card.no) })));

// `curto`: nome que cabe na etiqueta da margem da folha.
const d = (value, label, curtoNome, desc) => ({ value, label, curto: curtoNome, desc });
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });
const et = (id, label, cartao, why) => ({ id, label, cartao, why });
const c = n => 'lg-6-2-c' + String(n).padStart(2, '0');

function pratica(p) {
  const usados = new Set([...cartoesDoModelo(p.exemplo.modelo), ...cartoesDoModelo(p.treino)]);
  return Object.freeze({ ...p, mecanica: p.treino.mecanica, cartoes: [...usados] });
}

// ---------- r1 · O que é intertextualidade ----------
const R1_RELACOES = [
  d('interdiscurso', 'Interdiscursividade', 'Interdiscurso', 'Relação dialógica de sentido entre discursos, sem que as palavras de outro texto sejam retomadas (Fiorin).'),
  d('intertexto', 'Intertextualidade', 'Intertexto', 'A relação se materializa em texto: um texto anterior identificável está presente no novo.'),
];
const r1 = pratica({
  nodeId: 'r1',
  title: 'O que é intertextualidade',
  objetivo: 'Decidir se a relação fica só no diálogo entre discursos ou se um texto anterior identificável está presente no novo.',
  exemplo: {
    caso: 'Exemplos da apostila: «No poema "Satélite", Bandeira recusa a visão romântica da lua»; quando retoma «astro dos loucos», de Raimundo Correia, a relação muda; e o Hino Nacional traz versos da «Canção do exílio».',
    modelo: {
      mecanica: 'comparar',
      lados: R1_RELACOES,
      itens: [
        it('recusa', '«Satélite» recusa a visão romântica da lua, sem retomar palavras de outro texto.', 'interdiscurso', c(5), 'Há diálogo de sentidos com o discurso romântico, mas nenhum texto é retomado: para Fiorin, é interdiscursividade.'),
        it('astro', '«Satélite» retoma a expressão «astro dos loucos», de Raimundo Correia.', 'intertexto', c(5), 'Agora a relação se materializa em texto: as palavras de um texto anterior identificável aparecem no poema.'),
        it('hino', 'O Hino Nacional incorpora versos da «Canção do exílio».', 'intertexto', c(1), 'É a definição concisa: presença de um texto em outro. Quem conhece o poema ouve duas vozes.'),
      ],
    },
    passos: [
      { titulo: 'Folha', acao: 'Leia as três linhas e pergunte: há palavras de outro texto aqui?', resposta: {}, efeito: 'As três linhas estão com a etiqueta vazia.', porque: 'O critério de Fiorin é a materialização: a relação aparece em texto ou fica só no sentido.' },
      { titulo: 'Só o sentido', acao: 'Etiquete a linha em que o poema responde a uma visão, sem retomar palavras.', resposta: { recusa: 'interdiscurso' }, efeito: 'A etiqueta «Interdiscurso» aparece na 1ª linha.', porque: 'Recusar a visão romântica é relação dialógica entre discursos; nenhum texto foi inserido.' },
      { titulo: 'Texto retomado', acao: 'Etiquete a linha em que a expressão de outro poeta reaparece.', resposta: { recusa: 'interdiscurso', astro: 'intertexto' }, efeito: 'A etiqueta «Intertexto» aparece na 2ª linha.', porque: 'Só quando «astro dos loucos» é retomado a relação se materializa em texto.' },
      { titulo: 'Duas vozes', acao: 'Etiquete a linha do Hino Nacional.', resposta: { recusa: 'interdiscurso', astro: 'intertexto', hino: 'intertexto' }, efeito: 'As três linhas ficam etiquetadas.', porque: 'Versos de um poema dentro do hino: presença de um texto em outro.' },
    ],
    resumo: 'Intertextualidade é a presença de um texto em outro. Toda intertextualidade pressupõe interdiscursividade, mas o diálogo de sentidos sem texto retomado não é intertextual.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Cinco passagens de discursos e pareceres fictícios. Em cada uma, verifique se um texto anterior identificável foi retomado ou se há apenas diálogo entre posições. ' + INEDITO,
    lados: R1_RELACOES,
    instrucao: 'Envie cada passagem à relação que ela mantém com o que veio antes.',
    itens: [
      it('pedra', '«Como escreveu Drummond, no meio do caminho tinha uma pedra.»', 'intertexto', [c(1), c(5)], 'O verso de um poema identificável está presente na fala: a relação se materializa em texto.'),
      it('estado', 'O orador defende o Estado enxuto, em resposta aos que pedem mais gasto, sem citar ninguém.', 'interdiscurso', c(5), 'Responde a outra posição, mas não retoma palavras de texto algum: a relação é só entre discursos.'),
      it('questao', '«Ser ou não ser relator: eis a questão que esta Comissão me impõe.»', 'intertexto', [c(1), c(4)], 'Retoma a fala célebre de uma peça guardada na memória dos ouvintes: texto anterior identificável inserido em outro.'),
      it('penas', 'O parecer rebate a ideia de que penas maiores reduzem o crime, sem retomar texto algum.', 'interdiscurso', c(5), 'Há confronto de sentidos com um discurso corrente, sem nenhum texto incorporado.'),
      it('bosques', '«Nossos bosques têm mais vida, mas nosso orçamento tem menos verba.»', 'intertexto', [c(1), c(41)], 'Palavras de um verso conhecido são absorvidas e transformadas na fala: há um texto dentro do outro.'),
    ],
  },
});

// ---------- r2 · Formas de intertextualidade ----------
const R2_GENETTE = [
  d('copresenca', 'Intertextualidade (copresença)', 'Copresença', 'Presença efetiva de um texto em outro: citação, plágio ou alusão.'),
  d('paratexto', 'Paratextualidade', 'Paratexto', 'Elementos limiares que rodeiam a obra: título, subtítulo, prefácio, posfácio, orelha, epígrafe.'),
  d('metatexto', 'Metatextualidade', 'Metatexto', 'Relação crítica: um texto comenta outro, sem precisar citá-lo.'),
  d('hipertexto', 'Hipertextualidade', 'Hipertexto', 'Um texto deriva de outro anterior, por transformação ou imitação, de forma que não é comentário.'),
];
const r2 = pratica({
  nodeId: 'r2',
  title: 'Formas de intertextualidade',
  objetivo: 'Decidir, na transtextualidade de Genette, se o texto alheio está presente, rodeia a obra, é comentado ou serve de origem a uma derivação.',
  exemplo: {
    caso: 'Quatro situações com que a apostila ilustra Genette: «tudo o que põe o texto em relação manifesta ou secreta com outros textos».',
    modelo: {
      mecanica: 'classificar',
      categorias: R2_GENETTE,
      itens: [
        it('citacao', 'Citação: o trecho alheio aparece no texto, literal e declarado.', 'copresenca', c(10), 'Em Genette, intertextualidade é só copresença; a citação é sua forma mais explícita e literal.'),
        it('orelha', 'Título, subtítulo, prefácio e orelha de um livro.', 'paratexto', c(42), 'São elementos limiares: rodeiam e enquadram a obra, sem ser copresença de outro texto.'),
        it('parecer', 'Parecer que comenta um projeto, sem necessariamente citá-lo.', 'metatexto', c(11), 'Comentar outro texto é a relação crítica; na leitura da apostila, o parecer aproxima-se dela.'),
        it('parodia', 'Paródia: texto que provém de outro por transformação lúdica.', 'hipertexto', [c(11), c(13)], 'Derivar de um texto anterior de forma que não é comentário é hipertextualidade; em Genette, a paródia é transformação lúdica.'),
      ],
    },
    passos: [
      { titulo: 'Folha', acao: 'Leia as quatro linhas: todas põem um texto em relação com outro.', resposta: {}, efeito: 'As quatro linhas estão sem etiqueta.', porque: 'Transtextualidade é o termo geral de Genette; falta dizer qual das relações é cada uma.' },
      { titulo: 'Está dentro?', acao: 'Etiquete a linha em que o texto alheio está efetivamente presente.', resposta: { citacao: 'copresenca' }, efeito: 'A etiqueta «Copresença» aparece na 1ª linha.', porque: 'Citação, plágio e alusão são as três formas de copresença.' },
      { titulo: 'Rodeia ou comenta?', acao: 'Etiquete os elementos que rodeiam a obra e o texto que comenta outro.', resposta: { citacao: 'copresenca', orelha: 'paratexto', parecer: 'metatexto' }, efeito: 'Aparecem «Paratexto» e «Metatexto».', porque: 'O paratexto enquadra a obra; o metatexto fala criticamente de outro texto, mesmo sem citá-lo.' },
      { titulo: 'Deriva?', acao: 'Etiquete o texto que nasce de outro sem comentá-lo.', resposta: { citacao: 'copresenca', orelha: 'paratexto', parecer: 'metatexto', parodia: 'hipertexto' }, efeito: 'As quatro linhas ficam etiquetadas.', porque: 'Hipertexto provém de um hipotexto por transformação ou imitação; nada tem a ver com links digitais.' },
    ],
    resumo: 'Em Genette, intertextualidade é só copresença (citação, plágio, alusão); o paratexto rodeia, o metatexto comenta e o hipertexto deriva.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Cinco situações em documentos e falas de uma comissão fictícia. Classifique cada uma pela tipologia de Genette. ' + INEDITO,
    categorias: R2_GENETTE,
    instrucao: 'Toque numa linha e depois na etiqueta.',
    itens: [
      it('epigrafe', 'Epígrafe do relatório: um verso de Cecília Meireles, posto antes do texto.', 'paratexto', c(42), 'A epígrafe é elemento limiar: rodeia e enquadra a obra, como o título e o prefácio.'),
      it('artigo', '«Diz o art. 5º da Constituição: todos são iguais perante a lei.»', 'copresenca', c(10), 'É citação: o texto alheio está efetivamente presente, de forma explícita e literal.'),
      it('nota', 'Nota técnica que avalia criticamente o substitutivo, sem transcrever nenhum trecho.', 'metatexto', c(11), 'Um texto comenta outro; a relação crítica dispensa a citação.'),
      it('festa', 'Versão humorística do Hino Nacional, reescrita para a festa dos servidores.', 'hipertexto', [c(11), c(13)], 'O novo texto deriva de um anterior por transformação, sem comentá-lo.'),
      it('alusao', 'O orador fala na «pedra no meio do caminho» da reforma, sem nomear o poeta.', 'copresenca', c(10), 'É alusão: o texto alheio está presente, na forma menos explícita e menos literal.'),
    ],
  },
});

// ---------- r3 · No texto oficial e no registro ----------
const R3_REGRA = [
  et('regra', 'Documento não lido integralmente: é só indicado na ata, com o objeto.', c(19), 'A regra vem primeiro: sem leitura integral, o registro apenas indica o documento e declara o objeto a que se refere.'),
  et('excecao', 'A requerimento do orador, a Mesa pode autorizar a publicação integral.', c(19), 'A ressalva depende da regra: a publicação integral ou a transcrição exige pedido do orador e autorização da Mesa.'),
  et('recurso', 'Indeferido o requerimento, cabe recurso ao Plenário.', c(19), 'O recurso só existe depois da decisão da Mesa: é o último passo.'),
];
const R3_CASO = [
  et('leu', 'O orador leu apenas o primeiro parágrafo do relatório do Ministério.', c(19), 'Tudo começa aqui: o documento de outro Poder não foi integralmente lido pelo Deputado.'),
  et('pediu', 'Em seguida, requereu à Mesa a publicação integral do relatório.', c(19), 'Como não leu tudo, a publicação integral depende de requerimento do orador à Mesa.'),
  et('negou', 'A Mesa indeferiu o requerimento.', c(19), 'A autorização é da Mesa; só depois de sua decisão se pode falar em recurso.'),
  et('recorreu', 'O orador recorreu ao Plenário.', c(19), 'Do indeferimento da Mesa cabe recurso ao Plenário; o § 3º remete ao parágrafo único do art. 115.'),
  et('indicou', 'Negado o recurso, a ata só indicou o relatório e declarou o seu objeto.', c(19), 'O § 3º não diz o que acontece depois do recurso; negado o recurso, a exceção não se aplica e vale a regra: o documento é só indicado na ata, com a declaração do objeto.'),
];
const r3 = pratica({
  nodeId: 'r3',
  title: 'No texto oficial e no registro',
  objetivo: 'Pôr em ordem o caminho de um documento não lido integralmente: indicação na ata, pedido à Mesa e recurso ao Plenário.',
  exemplo: {
    caso: 'Art. 98, § 3º, do RICD, no resumo da apostila: «somente indicados na ata, com a declaração do objeto a que se referirem, salvo se a publicação integral ou transcrição em discurso for autorizada pela Mesa, a requerimento do orador; havendo indeferimento, cabe recurso ao Plenário».',
    modelo: { mecanica: 'ordenar', etapas: R3_REGRA, ordemCorreta: ['regra', 'excecao', 'recurso'], ordemInicial: ['recurso', 'regra', 'excecao'] },
    passos: [
      { titulo: 'Fora de ordem', acao: 'Leia as três linhas como estão na folha.', resposta: ['recurso', 'regra', 'excecao'], efeito: 'As linhas ficam marcadas com ✕.', porque: 'Não há recurso antes de haver pedido, nem pedido antes de saber o que a regra já garante.' },
      { titulo: 'Regra', acao: 'Suba a linha da indicação na ata para a 1ª posição.', resposta: ['regra', 'recurso', 'excecao'], efeito: 'A 1ª linha ganha ✓.', porque: 'O ponto de partida é a regra: o que não foi integralmente lido é somente indicado, com a declaração do objeto.' },
      { titulo: 'Ressalva e recurso', acao: 'Ponha a autorização da Mesa antes do recurso ao Plenário.', resposta: ['regra', 'excecao', 'recurso'], efeito: 'As três linhas ganham ✓.', porque: 'A publicação integral depende de requerimento do orador e da Mesa; só o indeferimento abre o recurso.' },
    ],
    resumo: 'Não lido integralmente: só indicação na ata, com o objeto. Publicação integral: requerimento do orador e autorização da Mesa; do indeferimento, recurso ao Plenário.',
  },
  treino: {
    mecanica: 'ordenar',
    caso: 'Cinco frases de uma ata fictícia de sessão, embaralhadas. Reconstitua a sequência do que ocorreu com o relatório que o orador não leu por inteiro. ' + INEDITO,
    etapas: R3_CASO,
    ordemCorreta: ['leu', 'pediu', 'negou', 'recorreu', 'indicou'],
    ordemInicial: ['negou', 'indicou', 'leu', 'recorreu', 'pediu'],
    instrucao: 'Mova as frases até que a ata conte os fatos na ordem em que o Regimento os encadeia.',
  },
});

// ---------- r4 · Retextualização (Marcuschi) ----------
const R4_BLOCOS = [
  d('regulariza', '1ª a 4ª: regulariza', 'Regulariza', 'Limpa e idealiza a fala (tira hesitações, marcas interacionais e repetições; pontua e paragrafa) sem mexer na ordem dos tópicos.'),
  d('transforma', '5ª a 9ª: transforma', 'Transforma', 'Mexe em sintaxe, vocabulário ou organização: explicita dêiticos, reconstrói estruturas, reordena tópicos, agrupa argumentos.'),
];
const r4 = pratica({
  nodeId: 'r4',
  title: 'Retextualização (Marcuschi)',
  objetivo: 'Decidir se a operação feita na passagem da fala à escrita só regulariza o registro (1ª a 4ª) ou já transforma a fala (5ª a 9ª).',
  exemplo: {
    caso: 'Quatro das nove operações do modelo de Marcuschi, como a apostila as descreve; os marcadores «Olha» e «Bom, gente» são exemplos dela.',
    modelo: {
      mecanica: 'comparar',
      lados: R4_BLOCOS,
      itens: [
        it('marcas', 'Eliminar hesitações e marcas interacionais, como «Olha» e «Bom, gente».', 'regulariza', c(46), 'É a 1ª operação: saem marcas estritamente interacionais, hesitações e partes de palavras. Nada é reordenado.'),
        it('paragrafar', 'Introduzir paragrafação e pontuação detalhada, na mesma ordem dos tópicos.', 'regulariza', c(25), 'É a 4ª operação: como as três anteriores, mantém intacta a ordem dos tópicos; regulariza, não transforma.'),
        it('reordenar', 'Reordenar os tópicos e reorganizar a sequência dos argumentos.', 'transforma', c(47), 'É a 8ª operação: alterar a ordem tópica só acontece no segundo bloco.'),
        it('condensar', 'Agrupar argumentos, condensando ideias sem deixar nenhuma de fora.', 'transforma', [c(26), c(24)], 'É a 9ª operação. Condensar é agrupar; omitir argumento relevante seria supressão de conteúdo.'),
      ],
    },
    passos: [
      { titulo: 'Folha', acao: 'Leia as quatro operações, ainda sem etiqueta.', resposta: {}, efeito: 'As quatro linhas da folha estão com a etiqueta vazia.', porque: 'O modelo tem nove operações em dois blocos; a pergunta que os separa é se a ordem dos tópicos e a formulação da fala são mexidas.' },
      { titulo: 'Limpeza', acao: 'Etiquete a operação que só retira o que é próprio da interação falada.', resposta: { marcas: 'regulariza' }, efeito: 'A etiqueta «Regulariza» aparece na linha A.', porque: 'Tirar «Olha» e hesitações é a 1ª operação: limpa o registro e deixa o conteúdo onde estava.' },
      { titulo: 'Mesma ordem', acao: 'Etiquete a operação que pontua e paragrafa sem trocar tópicos de lugar.', resposta: { marcas: 'regulariza', paragrafar: 'regulariza' }, efeito: 'A etiqueta «Regulariza» aparece também na linha B.', porque: 'Da 1ª à 4ª operação a ordem dos tópicos fica intacta: é regularização e idealização.' },
      { titulo: 'Transformações', acao: 'Etiquete as duas operações que mexem na organização dos argumentos.', resposta: { marcas: 'regulariza', paragrafar: 'regulariza', reordenar: 'transforma', condensar: 'transforma' }, efeito: 'A etiqueta «Transforma» aparece nas linhas C e D.', porque: 'Reordenar (8ª) e agrupar condensando (9ª) pertencem ao bloco da 5ª à 9ª, o das transformações propriamente ditas.' },
    ],
    resumo: 'Da 1ª à 4ª operação a fala é regularizada sem trocar a ordem dos tópicos; da 5ª à 9ª ela é transformada. O gênero de chegada decide quantas se aplicam.',
  },
  treino: {
    mecanica: 'comparar',
    caso: 'Cinco trechos de uma fala em audiência pública fictícia, cada um seguido da versão escrita (fala → escrita). Diga o que a passagem fez. ' + INEDITO,
    lados: R4_BLOCOS,
    instrucao: 'Compare a fala com a versão escrita e envie cada linha ao bloco de operações que explica a mudança.',
    itens: [
      it('bomgente', '«Bom, gente, o... o relatório está pronto» → «O relatório está pronto.»', 'regulariza', c(46), 'Saíram a marca interacional («Bom, gente») e a hesitação: é a 1ª operação. O conteúdo ficou onde estava.'),
      it('euacho', '«Eu acho, eu acho que eu, eu votei a favor» → «Acho que votei a favor.»', 'regulariza', c(25), 'Saíram repetições e pronomes egóticos (3ª operação); a ordem do que foi dito não mudou.'),
      it('deitico', '«Isso aqui chegou ontem» → «O ofício chegou à comissão em 3 de maio.»', 'transforma', [c(24), c(25)], 'Verbalizar o que «isso», «aqui» e «ontem» apontavam é a 5ª operação: já está no segundo bloco, fora da simples limpeza.'),
      it('ordem', '«Voto contra. É caro e chega tarde.» → «Por ser caro e tardio, voto contra.»', 'transforma', c(47), 'A sequência dos argumentos foi reorganizada (razões antes da conclusão): reordenação é a 8ª operação.'),
      it('agrupa', '«É caro manter. É caro consertar.» → «Manutenção e conserto são caros.»', 'transforma', c(26), 'Os dois argumentos foram agrupados numa só frase, sem perder nenhum: é a condensação da 9ª operação, não supressão.'),
    ],
  },
});

// ---------- r5 · Reescritura e paráfrase ----------
const R5_JUIZOS = [
  d('mantem', 'Mantém correção e sentido', 'Mantém', 'A frase continua bem formada e afirma o mesmo que a original, com o mesmo foco.'),
  d('afeta', 'Correta, mas afeta o sentido', 'Afeta sentido', 'A gramática está preservada, mas mudam o sentido ou o foco: voz, conector, tempo verbal ou comparação invertida.'),
  d('fere', 'Fere a correção gramatical', 'Fere gramática', 'A frase deixa de estar bem formada; o primeiro juízo já falha.'),
];
const r5 = pratica({
  nodeId: 'r5',
  title: 'Reescritura e paráfrase',
  objetivo: 'Julgar se cada reescrita mantém a correção gramatical e o sentido do original, ou em qual dos dois juízos ela falha.',
  exemplo: {
    caso: 'Original da apostila: «A receita é maior que a despesa.» A inversão da comparação é o exemplo didático dela; as outras duas reescritas são adaptações que ilustram os mesmos critérios.',
    modelo: {
      mecanica: 'classificar',
      categorias: R5_JUIZOS,
      itens: [
        it('doque', 'A receita é maior do que a despesa.', 'mantem', c(33), 'Passa nos dois juízos: continua bem formada e afirma o mesmo, com o mesmo ponto de partida (a receita).'),
        it('invertida', 'A despesa é menor que a receita.', 'afeta', c(34), 'Gramática preservada, mas a comparação invertida muda a orientação argumentativa: a frase passa a orientar para a despesa.'),
        it('seria', 'A receita seria maior que a despesa.', 'afeta', c(33), 'O futuro do pretérito converte o fato em hipótese. A frase é correta, e o juízo de sentido falha sozinho.'),
      ],
    },
    passos: [
      { titulo: 'Primeiro juízo', acao: 'Confira se cada reescrita continua bem formada.', resposta: {}, efeito: 'Nenhuma linha recebe «Fere gramática»: as três frases estão corretas.', porque: 'O item clássico pede dois juízos independentes. A correção vem primeiro, mas passar nela ainda não decide nada.' },
      { titulo: 'Mesmo dizer', acao: 'Etiquete a reescrita que só troca «que» por «do que».', resposta: { doque: 'mantem' }, efeito: 'A etiqueta «Mantém» aparece na linha A.', porque: 'A comparação, o tempo verbal e o ponto de partida são os mesmos: os dois juízos se confirmam.' },
      { titulo: 'Comparação', acao: 'Etiquete a reescrita que inverte os termos comparados.', resposta: { doque: 'mantem', invertida: 'afeta' }, efeito: 'A etiqueta «Afeta sentido» aparece na linha B.', porque: 'Segundo Duarte, a inversão altera a orientação argumentativa: a primeira frase orienta para a receita; a segunda, para a despesa.' },
      { titulo: 'Tempo verbal', acao: 'Etiquete a reescrita que troca «é» por «seria».', resposta: { doque: 'mantem', invertida: 'afeta', seria: 'afeta' }, efeito: 'A etiqueta «Afeta sentido» aparece na linha C.', porque: 'O que era afirmado como fato vira hipótese. Mudança de sentido basta para tornar errado o item, mesmo com a gramática preservada.' },
    ],
    resumo: 'Item de reescrita pede dois juízos independentes: a frase continua correta? Afirma o mesmo? Voz, conector, tempo e comparação invertida costumam preservar a gramática e afetar o sentido.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Original: «A comissão ouvirá mais deputados que técnicos, embora o prazo seja curto.» Julgue cada reescrita como num item que afirma manter a correção gramatical e o sentido. ' + INEDITO,
    categorias: R5_JUIZOS,
    instrucao: 'Compare cada reescrita com o original: primeiro a correção, depois o sentido. Toque na linha e depois na etiqueta.',
    itens: [
      it('apesar', 'Apesar de o prazo ser curto, a comissão ouvirá mais deputados que técnicos.', 'mantem', [c(33), c(29)], 'Houve substituição do conector por outro também concessivo e deslocamento da oração; a frase segue correta e afirma o mesmo.'),
      it('ouviria', 'A comissão ouviria mais deputados que técnicos, embora o prazo fosse curto.', 'afeta', c(33), 'Tempo verbal: o futuro do pretérito e o imperfeito do subjuntivo convertem o fato anunciado em hipótese. A gramática está em ordem; o sentido, não.'),
      it('pois', 'A comissão ouvirá mais deputados que técnicos, pois o prazo é curto.', 'afeta', c(33), 'Conector: a concessão virou causa. A relação lógica entre as orações é outra, embora a frase esteja bem formada.'),
      it('passiva', 'Serão ouvidos mais deputados que técnicos, embora o prazo seja curto.', 'afeta', c(33), 'Voz: a passiva sem agente apaga quem ouvirá (a comissão) e redistribui o foco. Correta, mas não diz o mesmo.'),
      it('menos', 'A comissão ouvirá menos técnicos que deputados, embora o prazo seja curto.', 'afeta', c(34), 'Comparação invertida: a gramática se mantém, mas a orientação argumentativa passa dos deputados para os técnicos.'),
      it('indicativo', 'A comissão ouvirá mais deputados que técnicos, embora o prazo é curto.', 'fere', c(33), '«Embora» exige subjuntivo («seja»). O primeiro juízo já falha, e o item que afirma manter as duas coisas está errado.'),
    ],
  },
});

// ---------- r6 · Da fala parlamentar ao registro ----------
const R6_DESTINOS = [
  d('discurso', 'Texto do discurso', 'Discurso', 'Texto do orador: primeira pessoa, com o vocabulário, a pergunta retórica e a repetição enfática que ele escolheu.'),
  d('ata', 'Ata', 'Ata', 'Texto do órgão: terceira pessoa, discurso indireto, dêiticos trocados por lugar e data.'),
  d('sumario', 'Sumário', 'Sumário', 'Texto do órgão: só o núcleo da intervenção, condensado ao máximo por nominalização.'),
];
const r6 = pratica({
  nodeId: 'r6',
  title: 'Da fala parlamentar ao registro',
  objetivo: 'Reconhecer, pela forma do trecho, a que destino ele pertence: texto do discurso, ata ou sumário.',
  exemplo: {
    caso: 'Os traços que a apostila atribui a cada um dos três destinos da mesma fala; «Desde março!», «aqui» e «ontem» são exemplos dela.',
    modelo: {
      mecanica: 'classificar',
      categorias: R6_DESTINOS,
      itens: [
        it('enfase', 'Mantém a primeira pessoa e a repetição enfática «Desde março!».', 'discurso', c(37), 'A repetição enfática é escolha do orador e fica; só a repetição involuntária, marca do processo de fala, sai.'),
        it('indireto', 'Relata a intervenção e troca «aqui» e «ontem» pelo lugar e pela data.', 'ata', [c(38), c(50)], 'A ata é texto do órgão, em terceira pessoa; nela os dêiticos são explicitados.'),
        it('nucleo', 'Reduz a intervenção ao núcleo, em forma nominal e breve.', 'sumario', [c(36), c(35)], 'É o destino mais distante da voz do orador: quanto mais o texto pertence ao órgão, mais transformação.'),
      ],
    },
    passos: [
      { titulo: 'Três destinos', acao: 'Leia os três traços, ainda sem etiqueta.', resposta: {}, efeito: 'As três linhas da folha estão com a etiqueta vazia.', porque: 'A mesma fala gera textos diferentes; o gênero de chegada decide quanto ela se transforma.' },
      { titulo: 'Voz do orador', acao: 'Etiquete o traço que preserva as escolhas de quem falou.', resposta: { enfase: 'discurso' }, efeito: 'A etiqueta «Discurso» aparece na linha A.', porque: 'Texto do orador, fidelidade: primeira pessoa e repetição enfática ficam.' },
      { titulo: 'Relato do órgão', acao: 'Etiquete o traço que relata a fala e explicita «aqui» e «ontem».', resposta: { enfase: 'discurso', indireto: 'ata' }, efeito: 'A etiqueta «Ata» aparece na linha B.', porque: 'A ata registra a intervenção como parte dos trabalhos, em terceira pessoa.' },
      { titulo: 'Núcleo', acao: 'Etiquete o traço que condensa ao máximo.', resposta: { enfase: 'discurso', indireto: 'ata', nucleo: 'sumario' }, efeito: 'A etiqueta «Sumário» aparece na linha C.', porque: 'Texto do órgão, transformação: o sumário destaca só o núcleo da intervenção.' },
    ],
    resumo: 'Texto do orador, fidelidade; texto do órgão, transformação. O discurso fica em primeira pessoa, a ata relata em terceira e o sumário condensa o núcleo.',
  },
  treino: {
    mecanica: 'classificar',
    caso: 'Em sessão fictícia, um deputado cobrou a retomada das obras de uma escola e disse ter estado «aqui, ontem» com prefeitos. Cinco trechos escritos saíram dessa fala: diga de que texto é cada um. ' + INEDITO,
    categorias: R6_DESTINOS,
    instrucao: 'Observe a pessoa gramatical, o modo de relatar e o grau de condensação. Toque no trecho e depois na etiqueta.',
    itens: [
      it('atequando', 'Eu pergunto: até quando? As obras estão paradas desde 2019. Desde 2019!', 'discurso', c(37), 'Primeira pessoa, pergunta retórica e repetição enfática: são escolhas do orador, preservadas na publicação da fala.'),
      it('afirmou', 'O Deputado Ícaro Lemos afirmou que as obras da escola estão paradas desde 2019.', 'ata', c(38), 'Terceira pessoa e relato indireto («afirmou que»): é o órgão registrando o que ocorreu na sessão.'),
      it('esteve', 'Informou que esteve no Plenário, em 3 de maio, com prefeitos da região.', 'ata', [c(50), c(38)], '«Aqui» e «ontem» viraram lugar e dia: explicitação dos dêiticos, própria do relato em terceira pessoa.'),
      it('paralisacao', 'Paralisação das obras da escola desde 2019. Cobrança de providências.', 'sumario', [c(36), c(35)], 'Só o núcleo, em nominalizações («paralisação», «cobrança»), sem verbo de dizer: é a condensação máxima.'),
      it('visita', 'Reunião com prefeitos. Pedido de retomada imediata das obras.', 'sumario', c(36), 'Frases nominais e breves, sem a voz do orador: texto do órgão no grau mais alto de transformação.'),
    ],
  },
});

export const LG62_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6]);

export const recommendLg62Practice = criarValidador({
  topicId: LG62_TOPIC_ID, subjectId: 'lg', mapa: LG62_MAPA, cartoes: LG62_CARTOES,
  prefixosFonte: LG62_SOURCE_PREFIXES, rotulo: 'LG 6.2',
});

export const lg62Activities = () => criarAtividades({
  practices: LG62_PRACTICES, topicId: LG62_TOPIC_ID, subjectId: 'lg', kitTitulo: KIT_TITULO,
});
